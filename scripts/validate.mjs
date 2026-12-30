import { access, readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const required = [
  'package.json',
  'README.md',
  'LICENSE',
  'specs/001-filter-core.md',
  '.github/workflows/ci.yml',
  '.github/workflows/publish.yml',
  'src/filter.mjs',
  'src/index.d.ts',
  'scripts/build.mjs',
  'scripts/validate.mjs',
  'test/filter.test.mjs',
]

for (const relative of required) {
  await access(resolve(root, relative))
}

const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
if (pkg.name !== '@zelyro/filter') throw new Error('Unexpected package name')
if (pkg.dependencies && Object.keys(pkg.dependencies).length > 0) {
  throw new Error('@zelyro/filter must have zero runtime dependencies')
}

const dts = await readFile(resolve(root, 'src/index.d.ts'), 'utf8')
const expectedFns = [
  'createFilterClasses',
  'getOperatorsForType',
  'operatorNeedsValue',
  'operatorNeedsSecondValue',
  'isFilterGroup',
  'validateFilterNode',
  'hasActiveFilter',
  'evaluateFilter',
  'filterCollection',
  'filterTree',
  'formatFilterSummary',
  'serializeFilter',
  'deserializeFilter',
  'createTanStackFilterFn',
]
for (const name of expectedFns) {
  if (!dts.includes(`export function ${name}(`) && !dts.includes(`export function ${name}<`)) {
    throw new Error(`Missing TypeScript declaration for export: ${name}`)
  }
}

console.log(`Validated ${pkg.name}@${pkg.version} (${expectedFns.length} declared fn exports)`)
