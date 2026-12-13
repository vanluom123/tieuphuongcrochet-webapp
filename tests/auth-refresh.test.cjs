const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { test } = require('node:test')
const { compileFunction } = require('node:vm')
const ts = require('typescript')

const filename = resolve(__dirname, '../app/api/auth/[...nextauth]/options.ts')
const source = ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText

class ApiError extends Error {
  constructor(statusCode, code) {
    super('Refresh failed')
    this.statusCode = statusCode
    this.code = code
  }
}

function loadOptions(refreshAccessToken) {
  const mocks = new Map([
    ['next-auth/providers/credentials', (config) => config],
    ['next-auth/jwt', {}],
    ['@/app/lib/constants', { ROUTE_PATH: {}, API_ROUTES: {} }],
    ['@/app/lib/api/httpClient', { ApiError }],
    ['@/app/lib/services/refreshTokenService', refreshAccessToken],
    ['@/app/lib/auth/jwt', { isAccessTokenExpired: () => true }],
    ['@/app/lib/auth/emailVerification', {}],
  ])
  const module = { exports: {} }
  const requireMock = (name) => {
    assert.ok(mocks.has(name), `Unexpected dependency ${name}`)
    return mocks.get(name)
  }
  compileFunction(source, ['require', 'exports', 'process', 'console'], { filename })(
    requireMock, module.exports, { env: {} }, { error() {} },
  )
  return module.exports
}

const stale = () => ({ accessToken: 'expired', refreshToken: 'original' })

test('a read-only session never consumes an expired access token’s refresh token', async () => {
  const { readOnlySessionOptions } = loadOptions(() => assert.fail('Unexpected refresh'))
  const token = stale()
  assert.equal(await readOnlySessionOptions.callbacks.jwt({ token }), token)
})

test('overlapping writable sessions share a refresh and both receive the rotated pair', async () => {
  let calls = 0
  let finishRefresh
  const result = new Promise((resolveRefresh) => { finishRefresh = resolveRefresh })
  const { options } = loadOptions((refreshToken) => {
    assert.equal(refreshToken, 'original')
    calls += 1
    return result
  })
  const first = options.callbacks.jwt({ token: stale() })
  const second = options.callbacks.jwt({ token: stale() })
  const pair = { accessToken: 'fresh', refreshToken: 'replacement' }
  finishRefresh(pair)

  assert.deepEqual(await Promise.all([first, second]), [pair, pair])
  assert.equal(calls, 1)
})

test('a temporary backend failure leaves the session eligible for the next refresh', async () => {
  const { options } = loadOptions(async () => { throw new ApiError(503) })
  assert.deepEqual(await options.callbacks.jwt({ token: stale() }), stale())
})

test('a definitive refresh rejection is propagated to the browser session', async () => {
  const { options } = loadOptions(async () => { throw new ApiError(401, 64) })
  const token = await options.callbacks.jwt({ token: stale() })
  const session = await options.callbacks.session({ session: {}, token })
  assert.equal(session.error, 'RefreshAccessTokenError')
})
