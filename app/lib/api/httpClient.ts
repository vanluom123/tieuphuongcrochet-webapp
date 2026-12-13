export interface ApiRequestConfig {
  baseUrl?: string
  endpoint?: string
  method?: string
  data?: unknown
  headers?: Record<string, string>
  next?: NextFetchRequestConfig
  queryParams?: Record<string, string>
  formData?: FormData
  timeoutMs?: number
  retry?: number
}

interface ApiErrorDetail {
  statusCode?: number
  code?: number
  data?: unknown
}

export class ApiError extends Error {
  statusCode?: number
  code?: number
  data?: unknown

  constructor(message: string, detail: ApiErrorDetail = {}) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = detail.statusCode
    this.code = detail.code
    this.data = detail.data
  }
}

const DEFAULT_TIMEOUT_MS = 15_000
const UPLOAD_TIMEOUT_MS = 30_000
const DEFAULT_GET_RETRIES = 2
const RETRYABLE_STATUS_CODES = new Set([502, 503, 504])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text()
  let payload: unknown = null
  try {
    payload = text ? (JSON.parse(text) as unknown) : null
  } catch {
    payload = null
  }

  if (!response.ok) {
    const envelope = isRecord(payload) ? payload : null
    const message =
      envelope && typeof envelope.message === 'string'
        ? envelope.message
        : `Request failed with status ${response.status}`
    const code = envelope && typeof envelope.code === 'number' ? envelope.code : undefined

    throw new ApiError(message, {
      statusCode: response.status,
      code,
      data: envelope,
    })
  }

  return payload
}

function isRetryable(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.statusCode !== undefined && RETRYABLE_STATUS_CODES.has(error.statusCode)
  }
  if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return true
  }
  return error instanceof TypeError
}

export async function apiRequest<TResponse = unknown>({
  baseUrl = process.env.NEXT_PUBLIC_API_URL,
  endpoint = '',
  method = 'GET',
  data = null,
  headers = {},
  next,
  queryParams = {},
  formData,
  timeoutMs,
  retry,
}: ApiRequestConfig): Promise<TResponse> {
  const url = new URL(endpoint, baseUrl)

  Object.entries(queryParams).forEach(([key, value]) => {
    url.searchParams.append(key, value)
  })

  const upperMethod = method.toUpperCase()
  const timeout = timeoutMs ?? (formData ? UPLOAD_TIMEOUT_MS : DEFAULT_TIMEOUT_MS)
  const maxRetries = retry ?? (upperMethod === 'GET' ? DEFAULT_GET_RETRIES : 0)
  const requestHeaders = formData
    ? { ...headers }
    : {
        'Content-Type': 'application/json',
        ...headers,
      }
  const body = formData ?? (data !== null && data !== undefined ? JSON.stringify(data) : undefined)

  let lastError: unknown

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await fetch(url.toString(), {
        method: upperMethod,
        headers: requestHeaders,
        body,
        next,
        signal: AbortSignal.timeout(timeout),
      })
      return (await parseResponse(response)) as TResponse
    } catch (error: unknown) {
      lastError = error
      if (!isRetryable(error) || attempt === maxRetries) break
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)))
    }
  }

  throw lastError
}

export default apiRequest
