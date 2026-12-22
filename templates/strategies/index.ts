import type { FilePlan } from '../../generator/types.ts'
import { assertNever, type ResolvedOptions } from '../../generator/validator.ts'

type StrategyFileEntry = readonly [path: string, content: string]
type StrategyGenerator = (
  options: Readonly<ResolvedOptions>,
) => StrategyFileEntry | null

function stateStrategy(o: Readonly<ResolvedOptions>): StrategyFileEntry | null {
  switch (o.state) {
    case 'context':
      return [
        'src/state/AppState.tsx',
        "import { createContext,useContext,useState,type ReactNode } from 'react'\ntype AppState={ready:boolean;setReady:(ready:boolean)=>void}\nconst Context=createContext<AppState|null>(null)\nexport function AppStateProvider({children}:{children:ReactNode}){const [ready,setReady]=useState(false);return <Context value={{ready,setReady}}>{children}</Context>}\nexport function useAppState(){const value=useContext(Context);if(!value)throw new Error('useAppState requires AppStateProvider');return value}\n",
      ]
    case 'zustand':
      return [
        'src/state/appStore.ts',
        "import { create } from 'zustand'\ntype AppState={ready:boolean;setReady:(ready:boolean)=>void}\nexport const useAppStore=create<AppState>(set=>({ready:false,setReady:ready=>set({ready})}))\n",
      ]
    case 'none':
      return null
    default:
      return assertNever(o.state)
  }
}

function dateTimeStrategy(
  o: Readonly<ResolvedOptions>,
): StrategyFileEntry | null {
  switch (o.dateTime) {
    case 'date-fns':
      return [
        'src/lib/dateTime.ts',
        "import { format,formatDuration as formatParts,intervalToDuration,parseISO } from 'date-fns'\nexport const parseDate=(value:string)=>parseISO(value)\nexport const formatDate=(value:Date,pattern='yyyy-MM-dd')=>format(value,pattern)\nexport const formatDuration=(milliseconds:number)=>formatParts(intervalToDuration({start:0,end:milliseconds}))\n",
      ]
    case 'dayjs':
      return [
        'src/lib/dateTime.ts',
        "import dayjs from 'dayjs'\nimport duration from 'dayjs/plugin/duration'\nimport relativeTime from 'dayjs/plugin/relativeTime'\ndayjs.extend(duration)\ndayjs.extend(relativeTime)\nexport const parseDate=(value:string)=>dayjs(value)\nexport const formatDate=(value:Date,pattern='YYYY-MM-DD')=>dayjs(value).format(pattern)\nexport const formatDuration=(milliseconds:number)=>dayjs.duration(milliseconds).humanize()\n",
      ]
    case 'none':
      return null
    default:
      return assertNever(o.dateTime)
  }
}

function utilitiesStrategy(
  o: Readonly<ResolvedOptions>,
): StrategyFileEntry | null {
  switch (o.utilities) {
    case 'standard':
      return [
        'src/lib/utilities.ts',
        'export const capitalize=(value:string)=>value.length?value[0].toUpperCase()+value.slice(1):value\nexport const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value))\nexport const pick=<T extends object,K extends keyof T>(value:T,keys:K[])=>Object.fromEntries(keys.map(key=>[key,value[key]])) as Pick<T,K>\n',
      ]
    case 'lodash':
      return [
        'src/lib/utilities.ts',
        "export { default as camelCase } from 'lodash/camelCase'\nexport { default as clamp } from 'lodash/clamp'\nexport { default as get } from 'lodash/get'\n",
      ]
    case 'none':
      return null
    default:
      return assertNever(o.utilities)
  }
}

function realtimeStrategy(
  o: Readonly<ResolvedOptions>,
): StrategyFileEntry | null {
  switch (o.realtime) {
    case 'websocket':
      return [
        'src/lib/realtime.ts',
        'export const createRealtimeClient=(url:string)=>new WebSocket(url)\n',
      ]
    case 'signalr':
      return [
        'src/lib/realtime.ts',
        "import { HubConnectionBuilder } from '@microsoft/signalr'\nexport const createRealtimeClient=(url:string)=>new HubConnectionBuilder().withUrl(url).withAutomaticReconnect().build()\n",
      ]
    case 'socketio':
      return [
        'src/lib/realtime.ts',
        "import { io } from 'socket.io-client'\nexport const createRealtimeClient=(url:string)=>io(url,{autoConnect:false})\n",
      ]
    case 'none':
      return null
    default:
      return assertNever(o.realtime)
  }
}

// Mutually exclusive strategy templates.
const strategyGenerators: readonly StrategyGenerator[] = [
  stateStrategy,
  dateTimeStrategy,
  utilitiesStrategy,
  realtimeStrategy,
]

export function addStrategyCapabilityFiles(
  files: FilePlan,
  options: Readonly<ResolvedOptions>,
): void {
  for (const generate of strategyGenerators) {
    const output = generate(options)
    if (output) files.set(output[0], output[1])
  }
}
