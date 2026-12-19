import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import type { FilePlan } from './types.ts'

// The only generator module allowed to write to the filesystem.
export async function writeGeneratedFiles(
  root: string,
  files: ReadonlyMap<string, string>,
): Promise<void> {
  for (const [name, content] of files) {
    const path = resolve(root, name)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, content)
  }
}

export type { FilePlan }
