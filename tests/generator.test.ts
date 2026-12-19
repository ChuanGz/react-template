import assert from 'node:assert/strict'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test' // Generator output contract tests.
import { generate } from '../src/generate.ts'
import { resolveOptions } from '../src/options.ts'

interface PackageJson {
  readonly scripts: Readonly<Record<string, string>>
  readonly dependencies: Readonly<Record<string, string>>
  readonly devDependencies: Readonly<Record<string, string>>
}

function isStringRecord(value: unknown): value is Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }
  return Object.values(value).every((entry) => typeof entry === 'string')
}

async function readPackageJson(root: string): Promise<PackageJson> {
  const parsed: unknown = JSON.parse(
    await readFile(join(root, 'package.json'), 'utf8'),
  )
  assert.ok(typeof parsed === 'object' && parsed !== null)
  assert.ok('scripts' in parsed && isStringRecord(parsed.scripts))
  assert.ok('dependencies' in parsed && isStringRecord(parsed.dependencies))
  assert.ok(
    'devDependencies' in parsed && isStringRecord(parsed.devDependencies),
  )
  return {
    scripts: parsed.scripts,
    dependencies: parsed.dependencies,
    devDependencies: parsed.devDependencies,
  }
}

void test('default output includes defaults and omits optional styling', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root)
  assert(result.files.includes('src/lib/apiClient.ts'))
  assert(!result.files.includes('src/components/ui/Button.tsx'))
  const pkg = await readPackageJson(root)
  assert.equal(pkg.devDependencies['tailwindcss'], undefined)
})

void test('disabled capabilities leave no owned files', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root, {
    router: false,
    apiClient: false,
    layout: 'none',
    errorBoundary: false,
    loadingState: false,
    envValidation: false,
    testing: 'none',
  })
  assert(
    !result.files.some((file) =>
      /apiClient|ErrorBoundary|LoadingState|env|test/.test(file),
    ),
  )
})

void test('shadcn enables tailwind and invalid authorization fails', () => {
  assert.equal(resolveOptions({ uiLibrary: 'shadcn' }).options.tailwind, true)
  assert.throws(
    () => resolveOptions({ authorization: 'permission' }),
    /requires authentication/,
  )
})

void test('legacy shadcn option remains compatible with a warning', () => {
  const result = resolveOptions({ shadcn: true })
  assert.equal(result.options.uiLibrary, 'shadcn')
  assert.equal(result.options.tailwind, true)
  const firstWarning = result.warnings[0]
  assert.equal(typeof firstWarning, 'string')
  assert.match(firstWarning ?? '', /deprecated/)
})

void test('new application capabilities are isolated and selectable', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root, {
    state: 'zustand',
    uiLibrary: 'mui',
    icons: 'none',
    notifications: true,
    mockApi: true,
  })
  const pkg = await readPackageJson(root)
  assert.equal(pkg.dependencies['zustand'] !== undefined, true)
  assert.equal(pkg.dependencies['@mui/material'] !== undefined, true)
  assert.equal(pkg.dependencies['lucide-react'], undefined)
  for (const file of [
    'src/state/appStore.ts',
    'src/components/notifications.ts',
    'src/mocks/browser.ts',
    'src/components/ui/Button.tsx',
  ]) {
    assert(result.files.includes(file))
  }
})

void test('component test output configures Vitest and router context', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  await generate(root, { testing: 'component' })
  const testFile = await readFile(join(root, 'src/App.test.tsx'), 'utf8')
  assert.match(testFile, /jest-dom\/vitest/)
  assert.match(testFile, /MemoryRouter/)
  assert.match(testFile, /import \{ expect,test \} from 'vitest'/)
})

void test('e2e testing includes component tests and Playwright', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root, { testing: 'e2e' })
  const pkg = await readPackageJson(root)
  assert(result.files.includes('src/App.test.tsx'))
  assert(result.files.includes('playwright.config.ts'))
  assert(result.files.includes('e2e/app.spec.ts'))
  assert.equal(pkg.scripts['test:e2e'], 'playwright test')
})

void test('date, utilities, and realtime strategies stay isolated', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root, {
    dateTime: 'dayjs',
    utilities: 'lodash',
    realtime: 'signalr',
  })
  const pkg = await readPackageJson(root)
  assert.ok(pkg.dependencies['dayjs'])
  assert.ok(pkg.dependencies['lodash'])
  assert.ok(pkg.dependencies['@microsoft/signalr'])
  assert.equal(pkg.dependencies['date-fns'], undefined)
  for (const file of [
    'src/lib/dateTime.ts',
    'src/lib/utilities.ts',
    'src/lib/realtime.ts',
  ]) {
    assert(result.files.includes(file))
  }
})

void test('disabled options do not add owned dependencies', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  await generate(root, {
    router: false,
    apiClient: false,
    tailwind: false,
    layout: 'none',
    envValidation: false,
    testing: 'none',
  })
  const pkg = await readPackageJson(root)
  const dependencies: Record<string, string> = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  }
  for (const name of ['react-router-dom', 'tailwindcss', 'zod', 'vitest']) {
    assert.equal(dependencies[name], undefined)
  }
})

void test('environment validation runs during bootstrap', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  await generate(root)
  const main = await readFile(join(root, 'src/main.tsx'), 'utf8')
  assert.match(main, /import '\.\/lib\/env'/)
})

void test('application layouts provide a main landmark', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  await generate(root, { layout: 'app-shell' })
  const layout = await readFile(join(root, 'src/app/Layout.tsx'), 'utf8')
  assert.match(layout, /<main id="main-content" className="app-shell">/)
})

void test('base UI includes responsive and accessible interaction states', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  await generate(root, { theme: 'light-dark' })
  const css = await readFile(join(root, 'src/index.css'), 'utf8')
  const layout = await readFile(join(root, 'src/app/Layout.tsx'), 'utf8')
  assert.match(css, /prefers-reduced-motion/)
  assert.match(css, /:focus-visible/)
  assert.match(layout, /Skip to Content/)
})

void test('M6 capabilities remain absent by default', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root)
  assert(
    !result.files.some((file) =>
      /DataTable|ExampleForm|SimpleChart|FileUpload|ListPage|apiModels/.test(
        file,
      ),
    ),
  )
})

void test('M6 capabilities emit only when selected', async () => {
  const root = await mkdtemp(join(tmpdir(), 'react-template-'))
  const result = await generate(root, {
    query: true,
    table: true,
    forms: true,
    localization: true,
    charts: true,
    fileUpload: true,
    reusableComponents: true,
    pageTemplates: true,
    apiModels: true,
  })
  for (const file of [
    'src/lib/queryClient.ts',
    'src/components/DataTable.tsx',
    'src/components/ExampleForm.tsx',
    'src/components/SimpleChart.tsx',
    'src/components/FileUpload.tsx',
    'src/components/EmptyState.tsx',
    'src/pages/ListPage.tsx',
    'src/lib/apiModels.ts',
  ]) {
    assert(result.files.includes(file))
  }
})
