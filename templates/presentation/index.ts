import type { FilePlan } from '../../generator/types.ts'
import { assertNever, type ResolvedOptions } from '../../generator/validator.ts'

// Shared presentation templates.
export function addPresentationCapabilityFiles(
  files: FilePlan,
  o: Readonly<ResolvedOptions>,
): void {
  if (o.notifications) {
    files.set(
      'src/components/notifications.ts',
      "export type NotificationKind='success'|'warning'|'info'|'error'\nexport interface NotificationMessage{id:string;kind:NotificationKind;message:string}\nexport const createNotification=(kind:NotificationKind,message:string):NotificationMessage=>({id:crypto.randomUUID(),kind,message})\n",
    )
  }

  switch (o.icons) {
    case 'lucide':
      files.set(
        'src/components/Icon.tsx',
        "export { Check,Info,TriangleAlert,XCircle } from 'lucide-react'\n",
      )
      break
    case 'none':
      break
    default:
      assertNever(o.icons)
  }
}
