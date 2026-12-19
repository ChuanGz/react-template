import type { DependencyMap } from '../../generator/types.ts'
import type { ResolvedOptions } from '../../generator/validator.ts'

// Router template fragments and dependency contribution.
export function addRouterDependencies(
  dependencies: DependencyMap,
  options: Readonly<ResolvedOptions>,
): void {
  if (options.router) dependencies['react-router-dom'] = '^7.18.8'
}

export function routerBootstrapImports(
  options: Readonly<ResolvedOptions>,
): readonly string[] {
  return options.router
    ? ["import { BrowserRouter } from 'react-router-dom'"]
    : []
}

export function wrapWithRouter(
  tree: string,
  options: Readonly<ResolvedOptions>,
): string {
  return options.router ? `<BrowserRouter>${tree}</BrowserRouter>` : tree
}
