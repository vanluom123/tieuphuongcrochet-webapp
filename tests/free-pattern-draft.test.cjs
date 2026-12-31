const assert = require('node:assert/strict')
const { test } = require('node:test')
const {
  hasContent,
  restoreFiles,
  snapshot,
} = require('../app/components/features/free-pattern-draft/freePatternDraftStorage.ts')

test('empty fields and default switches do not start a draft', () => {
  assert.equal(
    hasContent({ name: ' ', images: [], files: [], status: 'NONE', is_home: false }),
    false,
  )
})

test('incomplete drafts can start in the editor or with a single attachment', () => {
  for (const data of [
    { content: '<p>Hàng 1</p>' },
    { images: [{}] },
    { files: [{}] },
    { is_home: true },
  ]) {
    assert.equal(hasContent(data), true)
  }
})

test('text snapshots exclude upload state and keep all editable fields', () => {
  const fields = {
    name: 'Thỏ',
    author: 'A',
    content: '<b>Hàng 1</b>',
    status: 'PENDING',
    category_id: '1',
    is_home: false,
    description: 'D',
    link: 'L',
  }
  assert.deepEqual(snapshot({ ...fields, images: [{}], files: [{}], id: 'ignored' }), fields)
})

test('restoration preserves the actual File used by the upload service', async () => {
  const file = new File(['pattern'], 'chart.pdf', { type: 'application/pdf' })
  Object.defineProperty(file, 'lastModifiedDate', { get: () => new Date(file.lastModified) })
  const [item] = restoreFiles([{ uid: 'local', file }])
  try {
    assert.equal(item.name, file.name)
    assert.equal(item.fileContent, '')
    assert.ok(item.originFileObj instanceof File)
    assert.equal(await item.originFileObj.text(), 'pattern')
  } finally {
    URL.revokeObjectURL(item.url)
  }
})
