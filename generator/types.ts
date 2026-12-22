import type { ResolvedOptions } from './validator.ts'

export type FilePlan = Map<string, string>
export type DependencyMap = Record<string, string>

export interface DependencyPlan {
  readonly dependencies: DependencyMap
  readonly devDependencies: DependencyMap
}

export type CapabilityId =
  | 'authentication'
  | 'api'
  | 'strategies'
  | 'presentation'
  | 'resilience'
  | 'ui'
  | 'testing'
  | 'extended'

export interface Capability<Id extends string = string> {
  readonly id: Id
  readonly addFiles: (
    files: FilePlan,
    options: Readonly<ResolvedOptions>,
  ) => void
}

export interface GenerateResult {
  readonly files: readonly string[]
  readonly options: ResolvedOptions
  readonly warnings: readonly string[]
}
