import { addFormsTemplate } from '../../templates/forms/index.ts'
import type { FilePlan } from '../types.ts'
import type { ResolvedOptions } from '../validator.ts'

export function addFormsCapability(
  files: FilePlan,
  options: Readonly<ResolvedOptions>,
): void {
  if (options.forms) addFormsTemplate(files)
}
