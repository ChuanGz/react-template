import { addTableTemplate } from '../../templates/table/index.ts'
import type { FilePlan } from '../types.ts'
import type { ResolvedOptions } from '../validator.ts'

export function addTableCapability(
  files: FilePlan,
  options: Readonly<ResolvedOptions>,
): void {
  if (options.table) addTableTemplate(files)
}
