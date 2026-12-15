const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { test } = require('node:test')
const { compileFunction } = require('node:vm')
const ts = require('typescript')

const filename = resolve(__dirname, '../app/api/auth/[...nextauth]/options.ts')
const refreshSessionFilename = resolve(__dirname, '../app/lib/auth/refreshSession.ts')

function transpileTs(file) {
  return ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText
}

const source = transpileTs(filename)
const refreshSessionSource = transpileTs(refreshSessionFilename)

class ApiError extends Error {
  constructor(statusCode, code) {
    super('Refresh failed')
    this.statusCode = statusCode
    this.code = code
  }
}

function evaluateModule(code, file, mocks) {
  const module = { exports: {} }
  const requireMock = (name) => {
    assert.ok(mocks.has(name), `Unexpected dependency ${name}`)
    return mocks.get(name)
  }
  compileFunction(code, ['require', 'exports', 'process', 'console'], { filename: file })(
    requireMock, module.exports, { env: {} }, { error() {} },
  )
  return module.exports
}

function loadOptions(refreshAccessToken, encodeJwtMock) {
  const refreshSession = evaluateModule(
    refreshSessionSource,
    refreshSessionFilename,
    new Map([
      ['../api/httpClient', { ApiError }],
      ['../services/refreshTokenService', refreshAccessToken],
      ['./jwt', { isAccessTokenExpired: () => true }],
    ]),
  )
  return evaluateModule(
    source,
    filename,
    new Map([
      ['next-auth/jwt', { encode: encodeJwtMock ?? (async (params) => params) }],
      ['@/app/lib/api/httpClient', () => Promise.resolve()],
      ['@/app/lib/constants', { ROUTE_PATH: {}, API_ROUTES: {} }],
      ['@/app/lib/auth/credentialsProviders', { emailPasswordProvider: {}, customOAuth2Provider: {} }],
      ['@/app/lib/auth/refreshSession', refreshSession],
    ]),
  )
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

test('default and OAuth2 sessions expire after 30 days while rememberMe expires after 90 days', async () => {
  const encodedParams = []
  const { options } = loadOptions(
    () => assert.fail('Unexpected refresh'),
    async (params) => {
      encodedParams.push(params)
      return 'encoded-jwt'
    },
  )

  const thirtyDaysSeconds = 2592000
  const ninetyDaysSeconds = 7776000
  assert.equal(options.session.maxAge, ninetyDaysSeconds)

  const before = Math.floor(Date.now() / 1000)
  const credentialsToken = await options.callbacks.jwt({
    token: {},
    user: { id: 'u1', rememberMe: false },
  })
  const oauthToken = await options.callbacks.jwt({
    token: {},
    user: { id: 'u2' },
  })
  const rememberMeToken = await options.callbacks.jwt({
    token: {},
    user: { id: 'u3', rememberMe: true },
  })

  assert.ok(Math.abs(credentialsToken.sessionExpiresAt - (before + thirtyDaysSeconds)) <= 5)
  assert.ok(Math.abs(oauthToken.sessionExpiresAt - (before + thirtyDaysSeconds)) <= 5)
  assert.ok(Math.abs(rememberMeToken.sessionExpiresAt - (before + ninetyDaysSeconds)) <= 5)

  await options.jwt.encode({ token: credentialsToken, maxAge: ninetyDaysSeconds })
  await options.jwt.encode({ token: oauthToken, maxAge: ninetyDaysSeconds })
  await options.jwt.encode({ token: rememberMeToken, maxAge: ninetyDaysSeconds })
  assert.equal(encodedParams.length, 3)
  assert.ok(Math.abs(encodedParams[0].maxAge - thirtyDaysSeconds) <= 5)
  assert.ok(Math.abs(encodedParams[1].maxAge - thirtyDaysSeconds) <= 5)
  assert.ok(Math.abs(encodedParams[2].maxAge - ninetyDaysSeconds) <= 5)
})
