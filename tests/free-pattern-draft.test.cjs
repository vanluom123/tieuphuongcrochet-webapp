const assert = require('node:assert/strict')
const { readFileSync, existsSync, statSync } = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { compileFunction } = require('node:vm')
const ts = require('typescript')

const ROOT = path.resolve(__dirname, '..')
const DRAFT_UTILS = 'app/components/features/patterns/draft/freePatternDraft.utils.ts'
const DRAFT_STORAGE = 'app/components/features/patterns/draft/freePatternDraftStorage.ts'
const AUTH_CLIENT = 'app/lib/api/authHttpClient.ts'

function loadModule(file, options = {}) {
  const cache = new Map()
  const mocks = new Map(Object.entries(options.mocks ?? {}))

  function resolveAndLoad(targetFile) {
    const filename = path.resolve(ROOT, targetFile)
    if (mocks.has(filename)) return mocks.get(filename)
    if (cache.has(filename)) return cache.get(filename).exports

    const mod = { exports: {} }
    cache.set(filename, mod)

    const source = ts.transpileModule(readFileSync(filename, 'utf8'), {
      fileName: filename,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText

    const localRequire = (specifier) => {
      if (mocks.has(specifier)) return mocks.get(specifier)
      if (specifier.startsWith('.') || specifier.startsWith('@/')) {
        const base = specifier.startsWith('@/')
          ? path.resolve(ROOT, specifier.slice(2))
          : path.resolve(path.dirname(filename), specifier)
        const resolved = [
          base,
          `${base}.ts`,
          `${base}.tsx`,
          `${base}.js`,
          path.join(base, 'index.ts'),
        ].find((candidate) => existsSync(candidate) && statSync(candidate).isFile())
        assert.ok(resolved, `Cannot resolve ${specifier} from ${filename}`)
        return resolveAndLoad(resolved)
      }
      assert.fail(`Unexpected dependency: ${specifier}`)
    }

    const globals = options.globals ?? {}
    compileFunction(
      source,
      ['require', 'module', 'exports', 'process', 'console', 'window', 'URL', 'indexedDB'],
      { filename },
    )(
      localRequire,
      mod,
      mod.exports,
      { env: options.env ?? {} },
      console,
      globals.window,
      globals.URL ?? globalThis.URL,
      globals.indexedDB,
    )

    return mod.exports
  }

  return resolveAndLoad(file)
}

test('buildFreePatternDraftKey isolates drafts by scope and userId', () => {
  const utils = loadModule(DRAFT_UTILS)
  assert.equal(
    utils.buildFreePatternDraftKey('dashboard', 'user-1'),
    'free-pattern-create:v1:dashboard:user-1',
  )
  assert.equal(
    utils.buildFreePatternDraftKey('profile', 'user-1'),
    'free-pattern-create:v1:profile:user-1',
  )
  assert.equal(
    utils.buildFreePatternDraftKey('dashboard', '  '),
    'free-pattern-create:v1:dashboard:anonymous',
  )
})

test('hasMeaningfulHtmlContent and isFreePatternDraftEmpty distinguish blank editor HTML from content', () => {
  const utils = loadModule(DRAFT_UTILS)

  assert.equal(utils.hasMeaningfulHtmlContent(''), false)
  assert.equal(utils.hasMeaningfulHtmlContent('<p>&nbsp;</p>'), false)
  assert.equal(utils.hasMeaningfulHtmlContent('<p>  <br>  </p>'), false)
  assert.equal(utils.hasMeaningfulHtmlContent('<p>R1: 6x</p>'), true)
  assert.equal(
    utils.hasMeaningfulHtmlContent(
      '<figure class="image"><img src="https://cdn.invalid/a.png"></figure>',
    ),
    true,
  )
  assert.equal(
    utils.hasMeaningfulHtmlContent('<table><tbody><tr><td>1</td></tr></tbody></table>'),
    true,
  )

  assert.equal(
    utils.isFreePatternDraftEmpty(
      { status: 'NONE', is_home: false, content: '<p>&nbsp;</p>', name: '   ' },
      [],
      [],
    ),
    true,
  )
  assert.equal(utils.isFreePatternDraftEmpty({ name: 'Bunny' }, [], []), false)
  assert.equal(utils.isFreePatternDraftEmpty({ is_home: true }, [], []), false)
  assert.equal(utils.isFreePatternDraftEmpty({ status: 'PENDING' }, [], []), false)
  assert.equal(
    utils.isFreePatternDraftEmpty({}, [{ uid: '1', name: 'a.png', fileContent: '' }], []),
    false,
  )
})

test('serializeDraftFiles and deserializeDraftFiles preserve File instances and remote references', async () => {
  const revoked = []
  let seq = 0
  const utils = loadModule(DRAFT_UTILS, {
    globals: {
      URL: {
        createObjectURL: () => `blob:test/${++seq}`,
        revokeObjectURL: (url) => revoked.push(url),
      },
    },
  })

  const localImage = new File(['hello-png'], 'cover.png', {
    type: 'image/png',
    lastModified: 1700000000000,
  })
  const remotePdf = {
    uid: 'remote-1',
    name: 'chart.pdf',
    fileName: 'free-pattern/chart.pdf',
    url: 'https://cdn.invalid/chart.pdf',
    fileContent: 'https://cdn.invalid/chart.pdf',
  }

  const serialized = utils.serializeDraftFiles([
    { uid: 'local-1', name: localImage.name, originFileObj: localImage, fileContent: '' },
    remotePdf,
  ])

  assert.equal(serialized.length, 2)
  assert.equal(serialized[0].kind, 'local')
  assert.ok(serialized[0].blob instanceof Blob)
  assert.equal(serialized[1].kind, 'remote')
  assert.equal(serialized[1].fileContent, 'https://cdn.invalid/chart.pdf')

  const { files: restored, objectUrls } = utils.deserializeDraftFiles(serialized)
  assert.equal(restored.length, 2)
  assert.deepEqual(objectUrls, ['blob:test/1'])

  assert.equal(restored[0].uid, 'local-1')
  assert.equal(restored[0].name, 'cover.png')
  assert.equal(restored[0].url, 'blob:test/1')
  assert.equal(restored[0].fileContent, '')
  assert.ok(restored[0].originFileObj instanceof File)
  assert.equal(restored[0].originFileObj.type, 'image/png')
  assert.equal(restored[0].originFileObj.lastModified, 1700000000000)
  assert.equal(await restored[0].originFileObj.text(), 'hello-png')

  assert.deepEqual(restored[1], remotePdf)

  utils.revokeObjectUrls(objectUrls)
  assert.deepEqual(revoked, ['blob:test/1'])
})

test('isValidDraftRecord enforces schema version, scope, stored file shape, and 30-day TTL', () => {
  const utils = loadModule(DRAFT_UTILS)
  const now = 1_800_000_000_000
  const valid = {
    key: 'free-pattern-create:v1:dashboard:u1',
    version: utils.FREE_PATTERN_DRAFT_SCHEMA_VERSION,
    scope: 'dashboard',
    updatedAt: now - 60_000,
    fields: { name: 'Bear' },
    images: [
      {
        kind: 'local',
        uid: '1',
        name: 'bear.png',
        mimeType: 'image/png',
        lastModified: 1700000000000,
        blob: new Blob(['img'], { type: 'image/png' }),
      },
    ],
    files: [],
  }

  assert.equal(utils.isValidDraftRecord(valid, now), true)
  assert.equal(utils.isValidDraftRecord({ ...valid, version: 99 }, now), false)
  assert.equal(utils.isValidDraftRecord({ ...valid, scope: 'other' }, now), false)
  assert.equal(
    utils.isValidDraftRecord(
      { ...valid, updatedAt: now - utils.FREE_PATTERN_DRAFT_TTL_MS - 1 },
      now,
    ),
    false,
  )
  assert.equal(utils.isValidDraftRecord({ ...valid, updatedAt: now + 10_000 }, now), false)
  assert.equal(
    utils.isValidDraftRecord(
      {
        ...valid,
        images: [
          {
            kind: 'local',
            uid: '1',
            name: 'x.png',
            mimeType: 'image/png',
            lastModified: 1,
            blob: 'not-a-blob',
          },
        ],
      },
      now,
    ),
    false,
  )
  assert.equal(utils.isValidDraftRecord(null, now), false)
})

test('readFreePatternDraftRecord degrades safely when IndexedDB is unavailable', async () => {
  const storage = loadModule(DRAFT_STORAGE, { globals: { indexedDB: undefined } })
  assert.equal(await storage.readFreePatternDraftRecord('missing-key'), null)
  await storage.deleteFreePatternDraftRecord('missing-key')
})

test('signOutOnAuthFailure flushes registered handlers before signOut and preserves safe callbackUrl', async () => {
  const events = []
  let signOutCalls = 0
  let releaseFlush

  const authClient = loadModule(AUTH_CLIENT, {
    globals: {
      window: {
        location: {
          pathname: '/dashboard/free-patterns/create',
          search: '?ref=sidebar',
        },
      },
    },
    mocks: {
      'next-auth/react': {
        getSession: async () => null,
        signOut: async (args) => {
          signOutCalls += 1
          events.push({ type: 'signOut', args })
        },
      },
      '@/app/lib/auth/jwt': {
        isAccessTokenFresh: () => false,
      },
      [path.resolve(ROOT, 'app/lib/constants/routes.ts')]: {
        ROUTE_PATH: { LOGIN: '/login' },
      },
      [path.resolve(ROOT, 'app/lib/api/httpClient.ts')]: {
        __esModule: true,
        default: async () => ({}),
        apiRequest: async () => ({}),
      },
    },
  })

  assert.equal(authClient.isSafeInternalCallbackPath('/dashboard/free-patterns/create'), true)
  assert.equal(authClient.isSafeInternalCallbackPath('/login'), false)
  assert.equal(authClient.isSafeInternalCallbackPath('/login?callbackUrl=%2Fprofile'), false)
  assert.equal(authClient.isSafeInternalCallbackPath('//evil.example/steal'), false)

  const unregister = authClient.registerBeforeAuthSignOut(
    () =>
      new Promise((resolve) => {
        events.push({ type: 'flush-start' })
        releaseFlush = () => {
          events.push({ type: 'flush-done' })
          resolve()
        }
      }),
  )
  const unregisterThrowing = authClient.registerBeforeAuthSignOut(() => {
    events.push({ type: 'flush-error' })
    throw new Error('storage error')
  })

  const p1 = authClient.signOutOnAuthFailure()
  const p2 = authClient.signOutOnAuthFailure()

  await Promise.resolve()
  assert.equal(signOutCalls, 0)
  releaseFlush()
  await Promise.all([p1, p2])
  unregister()
  unregisterThrowing()

  assert.equal(signOutCalls, 1)
  assert.deepEqual(
    events.map((event) => event.type),
    ['flush-start', 'flush-error', 'flush-done', 'signOut'],
  )
  assert.deepEqual(events[3].args, {
    redirect: true,
    callbackUrl: '/login?callbackUrl=%2Fdashboard%2Ffree-patterns%2Fcreate%3Fref%3Dsidebar',
  })
})
