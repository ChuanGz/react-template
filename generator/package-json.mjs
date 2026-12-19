import { addApiDependencies } from '../templates/api/index.mjs'
import { addRouterDependencies } from '../templates/router/index.mjs'
import { addTailwindDependencies } from '../templates/tailwind/index.mjs'

const runtime = Object.freeze({
  react: '^19.3.1',
  'react-dom': '^19.3.1',
})

const development = Object.freeze({
  '@vitejs/plugin-react': '^6.3.1',
  vite: '^8.4.4',
  typescript: '^7.1.2',
  '@types/react': '^19.3.4',
  '@types/react-dom': '^19.3.0',
})

function add(target, values) {
  Object.assign(target, values)
}

export function createDependencyPlan(o) {
  const dependencies = { ...runtime }
  const devDependencies = { ...development }

  addRouterDependencies(dependencies, o)
  addTailwindDependencies(devDependencies, o)
  addApiDependencies(dependencies, o)
  if (o.uiLibrary === 'shadcn')
    add(dependencies, {
      '@radix-ui/react-slot': '^1.5.4',
      'class-variance-authority': '^0.7.1',
      clsx: '^2.1.1',
      'tailwind-merge': '^3.7.3',
    })
  if (o.uiLibrary === 'antd') dependencies.antd = '^6.7.4'
  if (o.uiLibrary === 'mui')
    add(dependencies, {
      '@mui/material': '^9.6.0',
      '@emotion/react': '^11.14.0',
      '@emotion/styled': '^11.14.1',
    })
  if (o.icons === 'lucide') dependencies['lucide-react'] = '^1.94.0'
  if (o.dateTime === 'date-fns') dependencies['date-fns'] = '^4.4.0'
  if (o.dateTime === 'dayjs') dependencies.dayjs = '^1.11.23'
  if (o.utilities === 'lodash') {
    dependencies.lodash = '^4.18.1'
    devDependencies['@types/lodash'] = '^4.17.28'
  }
  if (o.state === 'zustand') dependencies.zustand = '^5.1.0'
  if (o.realtime === 'signalr') dependencies['@microsoft/signalr'] = '^11.0.0'
  if (o.realtime === 'socketio') dependencies['socket.io-client'] = '^4.8.4'
  if (o.forms) dependencies.zod = '^4.6.7'
  if (o.table) dependencies['@tanstack/react-table'] = '^9.3.1'
  if (o.forms)
    add(dependencies, {
      'react-hook-form': '^7.94.0',
      '@hookform/resolvers': '^7.0.22',
    })
  if (o.localization)
    add(dependencies, {
      i18next: '^27.2.15',
      'react-i18next': '^18.0.3',
    })
  if (o.charts) dependencies.recharts = '^3.11.3'
  if (o.testing !== 'none')
    add(devDependencies, {
      vitest: '^5.1.2',
      '@vitest/coverage-v8': '^5.1.2',
    })
  if (['component', 'e2e'].includes(o.testing))
    add(devDependencies, {
      '@testing-library/react': '^16.3.3',
      '@testing-library/jest-dom': '^8.0.0',
      jsdom: '^31.3.0',
    })
  if (o.testing === 'e2e') devDependencies['@playwright/test'] = '^1.66.1'

  return { dependencies, devDependencies }
}
