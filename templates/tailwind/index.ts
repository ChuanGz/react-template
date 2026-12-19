import type { DependencyMap } from '../../generator/types.ts'
import type { ResolvedOptions } from '../../generator/validator.ts'

// Tailwind template fragments and dependency contribution.
export function addTailwindDependencies(
  devDependencies: DependencyMap,
  options: Readonly<ResolvedOptions>,
): void {
  if (!options.tailwind) return
  Object.assign(devDependencies, {
    tailwindcss: '^4.3.5',
    '@tailwindcss/vite': '^4.3.5',
  })
}

export function tailwindViteImport(
  options: Readonly<ResolvedOptions>,
): readonly string[] {
  return options.tailwind ? ["import tailwindcss from '@tailwindcss/vite'"] : []
}

export function tailwindVitePlugin(options: Readonly<ResolvedOptions>): string {
  return options.tailwind ? ', tailwindcss()' : ''
}

export function tailwindCssPrefix(options: Readonly<ResolvedOptions>): string {
  return options.tailwind ? '@import "tailwindcss";\n' : ''
}
