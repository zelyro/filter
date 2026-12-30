import test from 'node:test'
import assert from 'node:assert/strict'
import {
  FILTER_CLASSES,
  createFilterClasses,
  getOperatorsForType,
  validateFilterNode,
  evaluateFilter,
  filterCollection,
  filterTree,
  formatFilterSummary,
  serializeFilter,
  deserializeFilter,
  createTanStackFilterFn,
} from '../dist/index.mjs'

const rows = [
  { id: 'p1', name: 'Discovery & Spec', kind: 'summary', progress: 0.9, deadline: null, active: true },
  { id: 't1', parentId: 'p1', name: 'Architecture Spec', kind: 'task', progress: 1, deadline: '2025-01-10', active: true },
  { id: 't2', parentId: 'p1', name: 'UI Wireframes', kind: 'task', progress: 0.4, deadline: '2025-01-20', active: false },
  { id: 'p2', name: 'Engineering', kind: 'summary', progress: 0.3, deadline: null, active: true },
  { id: 't3', parentId: 'p2', name: 'Core API', kind: 'task', progress: 0.65, deadline: '2025-01-25', active: true },
]

test('exports identical API from ESM and CJS', async () => {
  const cjs = await import('../dist/index.cjs')
  for (const name of ['evaluateFilter', 'filterCollection', 'filterTree', 'createTanStackFilterFn', 'createFilterClasses']) {
    assert.equal(typeof cjs[name], 'function')
  }
  assert.equal(cjs.FILTER_CLASSES.root, FILTER_CLASSES.root)
  const custom = createFilterClasses({ trigger: 'my-btn' })
  assert.equal(custom.trigger, 'my-btn')
  assert.equal(custom.popover, 'zf-popover')
})

test('supports text, number, date, boolean, and enum operators', () => {
  assert.equal(getOperatorsForType('number').some((o) => o.value === 'between'), true)
  assert.equal(evaluateFilter(rows[1], { field: 'name', type: 'text', operator: 'contains', value: 'spec' }), true)
  assert.equal(evaluateFilter(rows[1], { field: 'name', type: 'text', operator: 'notContains', value: 'spec' }), false)
  assert.equal(evaluateFilter(rows[1], { field: 'progress', type: 'number', operator: 'gte', value: 0.8 }), true)
  assert.equal(evaluateFilter(rows[4], { field: 'progress', type: 'number', operator: 'between', value: 0.5, valueTo: 0.7 }), true)
  assert.equal(evaluateFilter(rows[1], { field: 'deadline', type: 'date', operator: 'before', value: '2025-01-15' }), true)
  assert.equal(evaluateFilter(rows[0], { field: 'deadline', type: 'date', operator: 'isEmpty' }), true)
  assert.equal(evaluateFilter(rows[2], { field: 'active', type: 'boolean', operator: 'isFalse' }), true)
  assert.equal(evaluateFilter(rows[4], { field: 'kind', type: 'enum', operator: 'in', value: ['task', 'milestone'] }), true)
})

test('supports nested AND/OR/NOT AST groups, tree filtering, and serialization', () => {
  const ast = {
    combinator: 'and',
    rules: [
      { field: 'kind', type: 'enum', operator: 'equals', value: 'task' },
      {
        combinator: 'or',
        rules: [
          { field: 'name', type: 'text', operator: 'contains', value: 'API' },
          { field: 'progress', type: 'number', operator: 'eq', value: 1 },
        ],
      },
    ],
  }
  assert.deepEqual(validateFilterNode(ast), [])
  assert.deepEqual(filterCollection(rows, ast).map((r) => r.id), ['t1', 't3'])
  assert.deepEqual(filterTree(rows, ast, { keepParents: true }).map((r) => r.id), ['p1', 't1', 'p2', 't3'])
  const flat = filterTree(rows, ast, { keepParents: false })
  assert.deepEqual(flat.map((r) => r.id), ['t1', 't3'])
  assert.equal(flat[0].parentId, undefined)

  const round = deserializeFilter(serializeFilter(ast))
  assert.deepEqual(round, ast)
  assert.ok(formatFilterSummary(ast, { name: 'Name', kind: 'Kind', progress: 'Progress' }).includes('OR'))
})

test('createTanStackFilterFn adapts filter AST for @tanstack/table-core', () => {
  const fn = createTanStackFilterFn('number')
  const makeRow = (obj) => ({ original: obj, getValue: (id) => obj[id] })
  assert.equal(fn(makeRow(rows[4]), 'progress', { operator: 'gte', value: 0.6 }), true)
  assert.equal(fn(makeRow(rows[2]), 'progress', { operator: 'gte', value: 0.6 }), false)
  assert.equal(fn(makeRow(rows[1]), 'name', { type: 'text', operator: 'notContains', value: 'wire' }), true)
})
