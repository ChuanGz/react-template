import { resolve } from 'node:path'
import { createBaseFilePlan } from '../templates/base/index.ts'
import { applyCapabilities, capabilities } from './capabilities/index.ts'
import type { Capability, FilePlan, GenerateResult } from './types.ts'
import {
  resolveOptions,
  type OptionInput,
  type RawOptionInput,
  type ResolvedOptions,
} from './validator.ts'
import { writeGeneratedFiles } from './writer.ts'

export function createFilePlan(
  target: string,
  options: Readonly<ResolvedOptions>,
  registry: readonly Capability[] = capabilities,
): FilePlan {
  const files = createBaseFilePlan(target, options)
  applyCapabilities(files, options, registry)
  return files
}

export async function generate(
  target: string,
  input: OptionInput | RawOptionInput = {},
): Promise<GenerateResult> {
  const root = resolve(target)
  const { options, warnings } = resolveOptions(input)
  const files = createFilePlan(target, options)
  await writeGeneratedFiles(root, files)
  return { files: [...files.keys()], options, warnings }
}
