const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const ts = require('typescript')
test('storefront provides the session user to the draft modal', () => {
  const path = join(__dirname, '../app/(storefront)/free-patterns/FreePatterns.tsx')
  const source = ts.createSourceFile(
    path,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  let owner
  let modal
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === 'currentUserId')
      owner = node.initializer?.getText(source)
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(source) === 'FreePatternFormModal')
      modal = node
    ts.forEachChild(node, visit)
  }
  visit(source)
  assert.equal(owner, 'session?.user?.id')
  assert.ok(modal)
  const prop = modal.attributes.properties.find(
    (p) => ts.isJsxAttribute(p) && p.name.getText(source) === 'draftOwnerId',
  )
  assert.equal(prop?.initializer?.expression?.getText(source), 'currentUserId')
})
