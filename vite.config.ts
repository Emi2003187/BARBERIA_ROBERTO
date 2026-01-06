import { defineConfig, transformWithEsbuild } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import fs from 'node:fs'
import path from 'node:path'

const packageJsonPath = path.resolve(__dirname, 'package.json')
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8')) as {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

// Barbershop-main is outside this package, so Node resolution from those files
// won't find BarbershopReact/node_modules. Map our installed deps explicitly.
const shouldAlias = (dep: string) => {
  // Do not alias Vite internals (it injects `vite/modulepreload-polyfill` during build).
  if (dep === 'vite') return false
  if (dep === 'rollup') return false
  if (dep.startsWith('@vitejs/')) return false
  if (dep.startsWith('vite-')) return false
  return true
}

const hoistedAliases = Object.fromEntries(
  Object.keys({
    ...(packageJson.dependencies ?? {}),
    ...(packageJson.devDependencies ?? {}),
  })
    .filter(shouldAlias)
    .map((dep) => [dep, path.resolve(__dirname, 'node_modules', dep)])
)

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    {
      name: 'svg-reactcomponent-export',
      enforce: 'pre',
      load(id) {
        // Allow CRA-style: `import { ReactComponent as Icon } from './icon.svg'`
        // while keeping default import as URL.
        if (!id.endsWith('.svg')) return null;
        if (id.includes('?')) return null;

        const reactRequest = `${id}?react`;
        const urlRequest = `${id}?url`;

        return [
          `import ReactComponent from ${JSON.stringify(reactRequest)};`,
          `export { ReactComponent };`,
          `import url from ${JSON.stringify(urlRequest)};`,
          `export default url;`,
          ``
        ].join('\n');
      },
    },
    svgr(),
    {
      name: 'barbershop-main-jsx-in-js',
      enforce: 'pre',
      async transform(code, id) {
        // Barbershop-main has many .js files containing JSX.
        // Vite's import-analysis needs valid JS, so we transpile them early.
        if (id.includes('Barbershop-main') && id.endsWith('.js')) {
          return transformWithEsbuild(code, id, {
            loader: 'jsx',
            jsx: 'automatic',
          });
        }
        return null;
      },
    },
    react({
      include: [/\.[jt]sx?$/],
    }),
  ],
  resolve: {
    alias: {
      'barbershop-main': path.resolve(__dirname, '../Barbershop-main'),
      ...hoistedAliases,
    },
    dedupe: ['react', 'react-dom', 'react-router-dom'],
  },
  optimizeDeps: {
    esbuildOptions: {
      // During dev, Vite scans dependencies with esbuild.
      // Barbershop-main contains JSX inside many `.js` files, so we need to
      // allow esbuild to parse `.js` as JSX at scan time too.
      loader: {
        '.js': 'jsx',
      },
    },
  },
  server: {
    port: 3000,
    fs: {
      // Allow importing files from the sibling Barbershop-main project
      allow: [
        '.',
        '../Barbershop-main'
      ]
    }
  },
})
