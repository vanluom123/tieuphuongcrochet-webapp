import { after, NextRequest, NextResponse } from 'next/server'

import { API_ROUTES } from '@/app/lib/api/endpoints'
import { apiRequest } from '@/app/lib/api/httpClient'
import { redis } from '@/app/lib/redis'

const SALT = process.env.UPSTASH_REDIS_VIEW_SALT || 'default-salt'
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL
const DEFAULT_VIEW_TYPE = 'FREE_PATTERN'
const RATE_LIMIT_WINDOW_SECONDS = 60
const RATE_LIMIT_MAX_REQUESTS = 10
const DEDUP_TTL_SECONDS = 60 * 60
const BOT_USER_AGENT_REGEX = /bot|crawl|spider|slurp|lynx|wget|headless/i
const TEXT_ENCODER = new TextEncoder()
const RATE_LIMIT_SCRIPT = `local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
return current`

interface ViewPayload {
  id: string | number
  type: string
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Cheap synchronous bot detection before parsing request body
    const userAgent = request.headers.get('user-agent') ?? ''
    if (BOT_USER_AGENT_REGEX.test(userAgent)) {
      return NextResponse.json({ success: true, bot: true }, { status: 200 })
    }

    // 2. Parse payload and hash visitor identity concurrently
    const ip = extractClientIp(request)
    const [rawBody, hash] = await Promise.all([
      request.json() as Promise<unknown>,
      createVisitorHash(ip, userAgent),
    ])

    const payload = parseViewPayload(rawBody)
    if (!payload) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    const { id, type } = payload

    // 3. Rate limit (max 10 requests per minute per visitor)
    const rateKey = `ratelimit:views:${hash}`
    const current = await redis.eval<[number], number>(
      RATE_LIMIT_SCRIPT,
      [rateKey],
      [RATE_LIMIT_WINDOW_SECONDS],
    )
    if (current > RATE_LIMIT_MAX_REQUESTS) {
      return NextResponse.json({ error: 'Rate limited' }, { status: 429 })
    }

    // 4. Deduplicate per visitor + target
    const dedupKey = `dedup:views:${type}:${id}:${hash}`
    const isNew = await redis.set(dedupKey, '1', { nx: true, ex: DEDUP_TTL_SECONDS })
    if (!isNew) {
      return viewResponse(type, id, true)
    }

    // 5. Call backend API to increment view count in DB
    const javaApiUrl = `${NEXT_PUBLIC_API_URL}/api/v1/interactions/view/${type}/${id}`
    try {
      const res = await fetch(javaApiUrl, { method: 'POST', cache: 'no-store' })
      if (!res.ok) {
        scheduleDedupCleanup(dedupKey)
        console.error('Java API returned non-OK status:', res.status)
        return NextResponse.json({ error: 'Backend error' }, { status: 502 })
      }
    } catch (error: unknown) {
      scheduleDedupCleanup(dedupKey)
      console.error('Failed to call Java API:', error)
      return NextResponse.json({ error: 'Backend unreachable' }, { status: 503 })
    }

    return viewResponse(type, id, false)
  } catch (error: unknown) {
    console.error('View tracking error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

async function viewResponse(
  type: string,
  id: string | number,
  dedup: boolean,
): Promise<NextResponse> {
  const status = dedup ? { success: true, dedup: true } : { success: true }
  if (type !== DEFAULT_VIEW_TYPE) return NextResponse.json(status)

  try {
    const response = await apiRequest({
      endpoint: `${API_ROUTES.FREE_PATTERNS}/${encodeURIComponent(id)}`,
      next: { revalidate: 0 },
      retry: 0,
    })
    if (
      typeof response === 'object' &&
      response !== null &&
      'data' in response &&
      typeof response.data === 'object' &&
      response.data !== null &&
      'viewCount' in response.data &&
      typeof response.data.viewCount === 'number'
    ) {
      return NextResponse.json({ ...status, viewCount: response.data.viewCount })
    }
    console.error('Free pattern response is missing its view count')
  } catch (error: unknown) {
    console.error('Failed to read the current view count:', error)
  }

  return NextResponse.json(status)
}

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  return forwarded?.split(',')[0]?.trim() || realIp || 'unknown'
}

async function createVisitorHash(ip: string, userAgent: string): Promise<string> {
  const hashInput = `${ip}:${SALT}:${userAgent}`
  const buffer = await crypto.subtle.digest('SHA-256', TEXT_ENCODER.encode(hashInput))
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function parseViewPayload(body: unknown): ViewPayload | null {
  if (typeof body !== 'object' || body === null) {
    return null
  }
  const { id, type } = body as Record<string, unknown>
  const hasValidId =
    (typeof id === 'string' && id.length > 0) ||
    (typeof id === 'number' && id !== 0 && Number.isFinite(id))
  if (!hasValidId) {
    return null
  }
  const normalizedType = typeof type === 'string' && type.length > 0 ? type : DEFAULT_VIEW_TYPE
  return { id, type: normalizedType }
}

function scheduleDedupCleanup(dedupKey: string): void {
  after(async () => {
    try {
      await redis.del(dedupKey)
    } catch (error: unknown) {
      console.error('Failed to release view dedup key:', error)
    }
  })
}
