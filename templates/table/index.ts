import type { FilePlan } from '../../generator/types.ts'

export function addTableTemplate(files: FilePlan): void {
  files.set(
    'src/components/DataTable.tsx',
    "import { tableFeatures,useTable,type ColumnDef,type RowData } from '@tanstack/react-table'\nconst features=tableFeatures({})\nexport function DataTable<T extends RowData>({data,columns}:{data:T[];columns:ColumnDef<typeof features,T>[]}){\nconst table=useTable({features,data,columns});return <table><thead>{table.getHeaderGroups().map(group=><tr key={group.id}>{group.headers.map(header=><th key={header.id}>{header.isPlaceholder?null:<table.FlexRender header={header}/>}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map(row=><tr key={row.id}>{row.getAllCells().map(cell=><td key={cell.id}><table.FlexRender cell={cell}/></td>)}</tr>)}</tbody></table>}\n",
  )
}
