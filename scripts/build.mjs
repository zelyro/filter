import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(root, 'dist')

const EXPORTS = [
  'FILTER_FIELD_TYPES',
  'FILTER_OPERATORS_BY_TYPE',
  'FILTER_CLASSES',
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

const [src, types] = await Promise.all([
  fs.readFile(path.resolve(root, 'src/filter.mjs'), 'utf8'),
  fs.readFile(path.resolve(root, 'src/index.d.ts'), 'utf8'),
])

const body = src.replace(/\r\n/g, '\n').replace(/\nexport\s*\{[\s\S]*?\}\s*;?\s*$/, '\n').trim()
const exportList = EXPORTS.map((n) => `  ${n},`).join('\n')

await fs.mkdir(dist, { recursive: true })
await Promise.all([
  fs.writeFile(path.resolve(dist, 'index.mjs'), `${body}\n\nexport {\n${exportList}\n}\n`, 'utf8'),
  fs.writeFile(path.resolve(dist, 'index.cjs'), `'use strict'\n\n${body}\n\nmodule.exports = {\n${exportList}\n}\n`, 'utf8'),
  fs.writeFile(path.resolve(dist, 'index.d.ts'), types.replace(/\r\n/g, '\n'), 'utf8'),
])
console.log(`Built @zelyro/filter (${EXPORTS.length} exports) to ${dist}`)
