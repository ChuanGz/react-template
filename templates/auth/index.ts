import type { FilePlan } from '../../generator/types.ts'
import { assertNever, type ResolvedOptions } from '../../generator/validator.ts'

// Authentication and authorization templates.
export function addAuthCapabilityFiles(
  files: FilePlan,
  o: Readonly<ResolvedOptions>,
): void {
  switch (o.authentication) {
    case 'jwt':
    case 'oidc':
      files.set(
        'src/features/auth/auth.ts',
        `export type AuthStrategy='${o.authentication}'\nexport interface Identity { subject:string; permissions:string[] }\nexport const authStrategy:AuthStrategy='${o.authentication}'\n`,
      )
      break
    case 'none':
      break
    default:
      assertNever(o.authentication)
  }

  switch (o.authorization) {
    case 'permission':
      files.set(
        'src/features/auth/can.ts',
        "import type { Identity } from './auth'\nexport const can=(identity:Identity,permission:string)=>identity.permissions.includes(permission)\n",
      )
      break
    case 'route':
      files.set(
        'src/features/auth/ProtectedRoute.tsx',
        "import type { ReactNode } from 'react'\nimport { Navigate } from 'react-router-dom'\nexport function ProtectedRoute({authenticated,children}:{authenticated:boolean;children:ReactNode}){return authenticated?children:<Navigate to=\"/\" replace/>}\n",
      )
      break
    case 'none':
      break
    default:
      assertNever(o.authorization)
  }
}
