import { addApiDependencies } from '../templates/api/index.ts'
import { addRouterDependencies } from '../templates/router/index.ts'
import { addTailwindDependencies } from '../templates/tailwind/index.ts'
import type { DependencyMap, DependencyPlan } from './types.ts'
import { assertNever, type ResolvedOptions } from './validator.ts'

const runtime: Readonly<DependencyMap> = Object.freeze({
  react: '^19.3.1',
  'react-dom': '^19.3.1',
})

const development: Readonly<DependencyMap> = Object.freeze({
  '@vitejs/plugin-react': '^6.3.1',
  vite: '^8.4.4',
  typescript: '^7.1.2',
  '@types/react': '^19.3.4',
  '@types/react-dom': '^19.3.0',
})

function add(target: DependencyMap, values: Readonly<DependencyMap>): void {
  Object.assign(target, values)
}

export function createDependencyPlan(
  o: Readonly<ResolvedOptions>,
): DependencyPlan {
  const dependencies: DependencyMap = { ...runtime }
  const devDependencies: DependencyMap = { ...development }

  addRouterDependencies(dependencies, o)
  addTailwindDependencies(devDependencies, o)
  addApiDependencies(dependencies, o)

  switch (o.uiLibrary) {
    case 'shadcn':
      add(dependencies, {
        '@radix-ui/react-slot': '^1.5.4',
        'class-variance-authority': '^0.7.1',
        clsx: '^2.1.1',
        'tailwind-merge': '^3.7.3',
      })
      break
    case 'antd':
      dependencies['antd'] = '^6.7.4'
      break
    case 'mui':
      add(dependencies, {
        '@mui/material': '^9.6.0',
        '@emotion/react': '^11.14.0',
        '@emotion/styled': '^11.14.1',
      })
      break
    case 'none':
      break
    default:
      assertNever(o.uiLibrary)
  }

  switch (o.icons) {
    case 'lucide':
      dependencies['lucide-react'] = '^1.94.0'
      break
    case 'none':
      break
    default:
      assertNever(o.icons)
  }

  switch (o.dateTime) {
    case 'date-fns':
      dependencies['date-fns'] = '^4.4.0'
      break
    case 'dayjs':
      dependencies['dayjs'] = '^1.11.23'
      break
    case 'none':
      break
    default:
      assertNever(o.dateTime)
  }

  switch (o.utilities) {
    case 'lodash':
      dependencies['lodash'] = '^4.18.1'
      devDependencies['@types/lodash'] = '^4.17.28'
      break
    case 'standard':
    case 'none':
      break
    default:
      assertNever(o.utilities)
  }

  switch (o.state) {
    case 'zustand':
      dependencies['zustand'] = '^5.1.0'
      break
    case 'context':
    case 'none':
      break
    default:
      assertNever(o.state)
  }

  switch (o.realtime) {
    case 'signalr':
      dependencies['@microsoft/signalr'] = '^11.0.0'
      break
    case 'socketio':
      dependencies['socket.io-client'] = '^4.8.4'
      break
    case 'websocket':
    case 'none':
      break
    default:
      assertNever(o.realtime)
  }

  if (o.forms) {
    add(dependencies, {
      zod: '^4.6.7',
      'react-hook-form': '^7.94.0',
      '@hookform/resolvers': '^7.0.22',
    })
  }
  if (o.table) {
    dependencies['@tanstack/react-table'] = '^9.3.1'
  }
  if (o.localization) {
    add(dependencies, {
      i18next: '^27.2.15',
      'react-i18next': '^18.0.3',
    })
  }
  if (o.charts) {
    dependencies['recharts'] = '^3.11.3'
  }

  switch (o.testing) {
    case 'unit':
      add(devDependencies, {
        vitest: '^5.1.2',
        '@vitest/coverage-v8': '^5.1.2',
      })
      break
    case 'component':
      add(devDependencies, {
        vitest: '^5.1.2',
        '@vitest/coverage-v8': '^5.1.2',
        '@testing-library/react': '^16.3.3',
        '@testing-library/jest-dom': '^8.0.0',
        jsdom: '^31.3.0',
      })
      break
    case 'e2e':
      add(devDependencies, {
        vitest: '^5.1.2',
        '@vitest/coverage-v8': '^5.1.2',
        '@testing-library/react': '^16.3.3',
        '@testing-library/jest-dom': '^8.0.0',
        jsdom: '^31.3.0',
        '@playwright/test': '^1.66.1',
      })
      break
    case 'none':
      break
    default:
      assertNever(o.testing)
  }

  return { dependencies, devDependencies }
}
