import assert from 'node:assert/strict'
import { test } from 'node:test' // Public option validation contract.
import { parseOptionFlags } from '../src/cli/parse-options.ts'
import { createDependencyPlan } from '../src/generator/dependencies.ts'
import {
  booleanOptions,
  conflictRules,
  defaults,
  enumOptions,
  resolveOptions,
  type EnumOptionKey,
  type RawOptionInput,
} from '../src/options.ts'

void test('every public option has one validator', () => {
  const validated = [...booleanOptions, ...Object.keys(enumOptions)].sort()
  assert.deepEqual(validated, Object.keys(defaults).sort())
})

const enumEntries: readonly [EnumOptionKey, readonly string[]][] = [
  ['state', enumOptions.state],
  ['uiLibrary', enumOptions.uiLibrary],
  ['icons', enumOptions.icons],
  ['dateTime', enumOptions.dateTime],
  ['utilities', enumOptions.utilities],
  ['theme', enumOptions.theme],
  ['authentication', enumOptions.authentication],
  ['authorization', enumOptions.authorization],
  ['layout', enumOptions.layout],
  ['testing', enumOptions.testing],
  ['realtime', enumOptions.realtime],
]

for (const [option, values] of enumEntries) {
  void test(`${option} accepts every documented value and rejects other values`, () => {
    for (const value of values) {
      const prerequisites: RawOptionInput =
        option === 'authorization' && value !== 'none'
          ? { authentication: 'jwt' }
          : {}
      assert.equal(
        resolveOptions({ ...prerequisites, [option]: value }).options[option],
        value,
      )
    }
    assert.throws(() => resolveOptions({ [option]: '__invalid__' }), option)
  })
}

for (const option of booleanOptions) {
  void test(`${option} accepts booleans and CLI boolean strings`, () => {
    for (const value of [true, false, 'true', 'false'] as const) {
      assert.equal(
        typeof resolveOptions({ [option]: value }).options[option],
        'boolean',
      )
    }
    assert.throws(() => resolveOptions({ [option]: 'yes' }), option)
  })
}

void test('every declared conflict produces its actionable error', () => {
  const inputs: readonly RawOptionInput[] = [
    { authorization: 'permission' },
    { authentication: 'jwt', authorization: 'route', router: false },
    { router: false, layout: 'app-shell' },
  ]
  assert.equal(inputs.length, conflictRules.length)
  inputs.forEach((input, index) => {
    const rule = conflictRules[index]
    assert.ok(rule)
    assert.throws(() => resolveOptions(input), new RegExp(rule.message))
  })
})

void test('CLI parser rejects malformed and duplicate flags', () => {
  assert.deepEqual(parseOptionFlags(['--testing=e2e', '--router=false']), {
    testing: 'e2e',
    router: 'false',
  })
  assert.throws(() => parseOptionFlags(['testing=e2e']), /expected/)
  assert.throws(
    () => parseOptionFlags(['--testing=unit', '--testing=e2e']),
    /Duplicate/,
  )
})

void test('dependency plan separates runtime and development ownership', () => {
  const minimal = createDependencyPlan(
    resolveOptions({
      router: false,
      apiClient: false,
      icons: 'none',
      dateTime: 'none',
      utilities: 'none',
      layout: 'none',
      errorBoundary: false,
      loadingState: false,
      envValidation: false,
      testing: 'none',
    }).options,
  )
  assert.deepEqual(Object.keys(minimal.dependencies).sort(), [
    'react',
    'react-dom',
  ])
  assert.equal(minimal.devDependencies['vitest'], undefined)

  const max = createDependencyPlan(
    resolveOptions({
      state: 'zustand',
      uiLibrary: 'shadcn',
      dateTime: 'dayjs',
      utilities: 'lodash',
      testing: 'e2e',
      mockApi: true,
      realtime: 'signalr',
      query: true,
      table: true,
      forms: true,
      localization: true,
      charts: true,
    }).options,
  )
  for (const dependency of [
    'zustand',
    'dayjs',
    'lodash',
    'msw',
    '@microsoft/signalr',
    '@tanstack/react-query',
    '@tanstack/react-table',
    'react-hook-form',
    'i18next',
    'recharts',
  ]) {
    assert.ok(max.dependencies[dependency], dependency)
  }
  for (const dependency of [
    'typescript',
    'tailwindcss',
    'vitest',
    '@playwright/test',
    '@types/lodash',
  ]) {
    assert.ok(max.devDependencies[dependency], dependency)
  }
})
