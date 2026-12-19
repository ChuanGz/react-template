import { addApiCapabilityFiles } from '../../templates/api/index.ts'
import { addAuthCapabilityFiles } from '../../templates/auth/index.ts'
import { addExtendedCapabilityFiles } from '../../templates/extended/index.ts'
import { addPresentationCapabilityFiles } from '../../templates/presentation/index.ts'
import { addResilienceCapabilityFiles } from '../../templates/resilience/index.ts'
import { addStrategyCapabilityFiles } from '../../templates/strategies/index.ts'
import { addTestingCapabilityFiles } from '../../templates/testing/index.ts'
import { addUiCapabilityFiles } from '../../templates/ui/index.ts'
import type { Capability, CapabilityId, FilePlan } from '../types.ts'
import type { ResolvedOptions } from '../validator.ts'

function defineCapability<Id extends CapabilityId>(
  id: Id,
  addFiles: Capability<Id>['addFiles'],
): Capability<Id> {
  return Object.freeze({ id, addFiles })
}

// The ordered registry is the only place where independently owned capability
// groups are composed. Keep base application files out of this registry.
export const capabilities: readonly Capability<CapabilityId>[] = Object.freeze([
  defineCapability('authentication', addAuthCapabilityFiles),
  defineCapability('api', addApiCapabilityFiles),
  defineCapability('strategies', addStrategyCapabilityFiles),
  defineCapability('presentation', addPresentationCapabilityFiles),
  defineCapability('resilience', addResilienceCapabilityFiles),
  defineCapability('ui', addUiCapabilityFiles),
  defineCapability('testing', addTestingCapabilityFiles),
  defineCapability('extended', addExtendedCapabilityFiles),
])

export function applyCapabilities(
  files: FilePlan,
  options: Readonly<ResolvedOptions>,
  registry: readonly Capability[] = capabilities,
): void {
  for (const capability of registry) capability.addFiles(files, options)
}
