import type { DependencyMap, FilePlan } from '../../generator/types.ts'
import type { ResolvedOptions } from '../../generator/validator.ts'

// API capability templates and dependency contribution.
export function addApiDependencies(
  dependencies: DependencyMap,
  o: Readonly<ResolvedOptions>,
): void {
  if (o.mockApi) dependencies['msw'] = '^3.0.12'
  if (o.envValidation) dependencies['zod'] = '^4.6.7'
  if (o.query) dependencies['@tanstack/react-query'] = '^5.108.9'
}

export function addApiCapabilityFiles(
  files: FilePlan,
  o: Readonly<ResolvedOptions>,
): void {
  if (o.mockApi) {
    files.set(
      'src/mocks/handlers.ts',
      "import { http,HttpResponse } from 'msw'\nexport const handlers=[http.get('/api/health',()=>HttpResponse.json({status:'ok'}))]\n",
    )
    files.set(
      'src/mocks/browser.ts',
      "import { setupWorker } from 'msw/browser'\nimport { handlers } from './handlers'\nexport const mockWorker=setupWorker(...handlers)\n",
    )
  }
  if (o.apiClient) {
    files.set(
      'src/lib/apiClient.ts',
      "export async function apiRequest<T>(path:string, init?:RequestInit):Promise<T>{const response=await fetch(`${import.meta.env.VITE_API_URL ?? ''}${path}`,init);if(!response.ok)throw new Error(`API request failed: ${response.status}`);return response.json() as Promise<T>}\n",
    )
  }
  if (o.envValidation) {
    files.set(
      'src/lib/env.ts',
      "import { object, optional, url } from 'zod/mini'\nconst schema=object({VITE_API_URL:optional(url())})\nexport const env=schema.parse(import.meta.env)\n",
    )
  }
  if (o.apiModels) {
    files.set(
      'src/lib/apiModels.ts',
      'export interface BaseResponse<T>{data:T;message?:string;requestId?:string}\nexport interface PageResponse<T> extends BaseResponse<T[]>{page:number;pageSize:number;total:number}\nexport interface ApiError{code:string;message:string;fieldErrors?:Record<string,string[]>}\n',
    )
  }
  if (o.query) {
    files.set(
      'src/lib/queryClient.ts',
      "import { QueryClient } from '@tanstack/react-query'\nexport const queryClient=new QueryClient({defaultOptions:{queries:{staleTime:30_000,retry:1}}})\n",
    )
  }
}
