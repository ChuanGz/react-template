import { addChartsTemplate } from '../../templates/charts/index.ts'
import type { FilePlan } from '../types.ts'
import type { ResolvedOptions } from '../validator.ts'

export function addChartsCapability(
  files: FilePlan,
  options: Readonly<ResolvedOptions>,
): void {
  if (options.charts) addChartsTemplate(files)
}
