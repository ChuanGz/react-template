import { addLocalizationTemplate } from '../../templates/localization/index.ts'
import type { FilePlan } from '../types.ts'
import type { ResolvedOptions } from '../validator.ts'

export function addLocalizationCapability(
  files: FilePlan,
  options: Readonly<ResolvedOptions>,
): void {
  if (options.localization) addLocalizationTemplate(files)
}
