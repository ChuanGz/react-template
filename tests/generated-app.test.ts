import assert from 'node:assert/strict'
import { test } from 'node:test'
import { capabilities } from '../generator/capabilities/index.ts'
import { createFilePlan } from '../generator/index.ts'
import { resolveOptions } from '../generator/validator.ts'

interface GeneratedManifest {
  readonly name: string
  readonly dependencies: Readonly<Record<string, string>>
  readonly devDependencies: Readonly<Record<string, string>>
}

function isStringRecord(value: unknown): value is Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }
  return Object.values(value).every((entry) => typeof entry === 'string')
}

function parseGeneratedManifest(raw: string | undefined): GeneratedManifest {
  assert.equal(typeof raw, 'string')
  const parsed: unknown = JSON.parse(raw ?? '')
  assert.ok(typeof parsed === 'object' && parsed !== null)
  assert.ok('name' in parsed && typeof parsed.name === 'string')
  assert.ok('dependencies' in parsed && isStringRecord(parsed.dependencies))
  assert.ok(
    'devDependencies' in parsed && isStringRecord(parsed.devDependencies),
  )
  return {
    name: parsed.name,
    dependencies: parsed.dependencies,
    devDependencies: parsed.devDependencies,
  }
}

void test('generated application manifest matches selected capabilities', () => {
  const { options } = resolveOptions({
    forms: true,
    table: false,
    charts: true,
    localization: false,
  })
  const files = createFilePlan('my-app', options)
  const manifest = parseGeneratedManifest(files.get('package.json'))

  assert.equal(manifest.name, 'my-app')
  assert.equal(manifest.dependencies['react-hook-form'], '^7.94.0')
  assert.equal(manifest.dependencies['recharts'], '^3.11.3')
  assert.equal(manifest.dependencies['@tanstack/react-table'], undefined)
  assert.equal(manifest.dependencies['i18next'], undefined)
  assert.ok(files.has('src/components/ExampleForm.tsx'))
  assert.ok(files.has('src/components/SimpleChart.tsx'))
  assert.ok(!files.has('src/components/DataTable.tsx'))
  assert.ok(!files.has('src/lib/i18n.ts'))
})

void test('capability registry has stable unique identities', () => {
  const ids = capabilities.map(({ id }) => id)
  assert.deepEqual(ids, [...new Set(ids)])
  assert.ok(Object.isFrozen(capabilities))
  assert.ok(capabilities.every((capability) => Object.isFrozen(capability)))
})

void test('file planning accepts an isolated capability registry', () => {
  const { options } = resolveOptions()
  const files = createFilePlan('my-app', options, [
    {
      id: 'example',
      addFiles(plan) {
        plan.set('src/example.ts', 'export const example = true\n')
      },
    },
  ])

  assert.ok(files.has('src/example.ts'))
  assert.ok(!files.has('src/lib/apiClient.ts'))
})
