// Public option defaults, type-narrowing guards, and compatibility rules.

export const enumOptions = Object.freeze({
  state: Object.freeze(['none', 'context', 'zustand'] as const),
  uiLibrary: Object.freeze(['none', 'shadcn', 'antd', 'mui'] as const),
  icons: Object.freeze(['lucide', 'none'] as const),
  dateTime: Object.freeze(['none', 'date-fns', 'dayjs'] as const),
  utilities: Object.freeze(['none', 'standard', 'lodash'] as const),
  theme: Object.freeze(['none', 'light-dark'] as const),
  authentication: Object.freeze(['none', 'jwt', 'oidc'] as const),
  authorization: Object.freeze(['none', 'route', 'permission'] as const),
  layout: Object.freeze(['none', 'basic', 'app-shell'] as const),
  testing: Object.freeze(['none', 'unit', 'component', 'e2e'] as const),
  realtime: Object.freeze([
    'none',
    'websocket',
    'signalr',
    'socketio',
  ] as const),
})

export const booleanOptions = Object.freeze([
  'router',
  'apiClient',
  'tailwind',
  'notifications',
  'errorBoundary',
  'loadingState',
  'envValidation',
  'query',
  'mockApi',
  'table',
  'forms',
  'localization',
  'charts',
  'fileUpload',
  'reusableComponents',
  'pageTemplates',
  'apiModels',
] as const)

export type EnumOptionMap = typeof enumOptions
export type EnumOptionKey = keyof EnumOptionMap
export type EnumOptionValue<K extends EnumOptionKey> = EnumOptionMap[K][number]
export type BooleanOptionKey = (typeof booleanOptions)[number]
export type OptionKey = BooleanOptionKey | EnumOptionKey

export type ResolvedOptions = Record<BooleanOptionKey, boolean> & {
  [K in EnumOptionKey]: EnumOptionValue<K>
}

export type BooleanInput = boolean | 'true' | 'false'

export type OptionInput = Partial<
  Record<BooleanOptionKey, BooleanInput> & {
    [K in EnumOptionKey]: EnumOptionValue<K>
  } & {
    shadcn: BooleanInput
  }
>

export type RawOptionInput = Readonly<Record<string, unknown>>

export interface ConflictRule {
  readonly message: string
  readonly conflicts: (value: Readonly<ResolvedOptions>) => boolean
}

export interface ResolveOptionsResult {
  readonly options: ResolvedOptions
  readonly warnings: readonly string[]
}

export const defaults: Readonly<ResolvedOptions> = Object.freeze({
  router: true,
  apiClient: true,
  state: 'none',
  tailwind: false,
  uiLibrary: 'none',
  icons: 'lucide',
  notifications: false,
  dateTime: 'date-fns',
  utilities: 'standard',
  theme: 'none',
  authentication: 'none',
  authorization: 'none',
  layout: 'basic',
  errorBoundary: true,
  loadingState: true,
  envValidation: true,
  testing: 'unit',
  query: false,
  mockApi: false,
  realtime: 'none',
  table: false,
  forms: false,
  localization: false,
  charts: false,
  fileUpload: false,
  reusableComponents: false,
  pageTemplates: false,
  apiModels: false,
} satisfies ResolvedOptions)

export const conflictRules: readonly ConflictRule[] = Object.freeze([
  Object.freeze({
    message: 'authorization requires authentication',
    conflicts: (value: Readonly<ResolvedOptions>): boolean =>
      value.authorization !== 'none' && value.authentication === 'none',
  }),
  Object.freeze({
    message: 'route authorization requires router',
    conflicts: (value: Readonly<ResolvedOptions>): boolean =>
      value.authorization === 'route' && !value.router,
  }),
  Object.freeze({
    message: 'app-shell requires router',
    conflicts: (value: Readonly<ResolvedOptions>): boolean =>
      !value.router && value.layout === 'app-shell',
  }),
])

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`)
}

export function isOptionKey(key: string): key is OptionKey {
  return Object.prototype.hasOwnProperty.call(defaults, key)
}

export function isBooleanInput(value: unknown): value is BooleanInput {
  return typeof value === 'boolean' || value === 'true' || value === 'false'
}

export function isEnumValue<K extends EnumOptionKey>(
  key: K,
  value: unknown,
): value is EnumOptionValue<K> {
  const allowed: readonly string[] = enumOptions[key]
  return typeof value === 'string' && allowed.includes(value)
}

function parseBooleanInput(name: string, value: unknown): boolean {
  if (!isBooleanInput(value)) {
    throw new Error(`${name} must be true or false`)
  }
  return value === true || value === 'true'
}

function parseEnumOption<K extends EnumOptionKey>(
  key: K,
  normalized: Readonly<Record<string, unknown>>,
): EnumOptionValue<K> {
  if (!Object.prototype.hasOwnProperty.call(normalized, key)) {
    return defaults[key]
  }
  const raw = normalized[key]
  if (!isEnumValue(key, raw)) {
    throw new Error(`${key} must be one of: ${enumOptions[key].join(', ')}`)
  }
  return raw
}

export function resolveOptions(
  input: OptionInput | RawOptionInput = {},
): ResolveOptionsResult {
  const normalized: Record<string, unknown> = { ...input }
  let usedLegacyShadcn = false

  if (Object.prototype.hasOwnProperty.call(normalized, 'shadcn')) {
    if (Object.prototype.hasOwnProperty.call(normalized, 'uiLibrary')) {
      throw new Error('shadcn cannot be combined with uiLibrary')
    }
    const enabled = parseBooleanInput('shadcn', normalized['shadcn'])
    normalized['uiLibrary'] = enabled ? 'shadcn' : 'none'
    delete normalized['shadcn']
    usedLegacyShadcn = true
  }

  for (const key of Object.keys(normalized)) {
    if (!isOptionKey(key)) {
      throw new Error(`Unknown option: ${key}`)
    }
  }

  const value: ResolvedOptions = {
    ...defaults,
    state: parseEnumOption('state', normalized),
    uiLibrary: parseEnumOption('uiLibrary', normalized),
    icons: parseEnumOption('icons', normalized),
    dateTime: parseEnumOption('dateTime', normalized),
    utilities: parseEnumOption('utilities', normalized),
    theme: parseEnumOption('theme', normalized),
    authentication: parseEnumOption('authentication', normalized),
    authorization: parseEnumOption('authorization', normalized),
    layout: parseEnumOption('layout', normalized),
    testing: parseEnumOption('testing', normalized),
    realtime: parseEnumOption('realtime', normalized),
  }

  for (const key of booleanOptions) {
    if (Object.prototype.hasOwnProperty.call(normalized, key)) {
      value[key] = parseBooleanInput(key, normalized[key])
    }
  }

  if (value.uiLibrary === 'shadcn') {
    value.tailwind = true
  }

  for (const rule of conflictRules) {
    if (rule.conflicts(value)) {
      throw new Error(rule.message)
    }
  }

  const warnings: string[] = []
  if (value.authentication !== 'none' && !value.apiClient) {
    warnings.push('authentication normally requires apiClient')
  }
  if (usedLegacyShadcn) {
    warnings.push('shadcn is deprecated; use uiLibrary=shadcn')
  }

  return { options: value, warnings }
}
