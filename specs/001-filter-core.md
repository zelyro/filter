# Spec 001: `@zelyro/filter` Shared AST Filter Core

- **Status:** Accepted
- **Applies to:** `@zelyro/filter` v0.1.0 (and mirrored subpath `@zelyro/gantt/filter`)

## 1. Objective

Provide one tiny, zero-dependency, JSON-serializable AST filter engine usable identically across:
- `@zelyro/gantt` (tree/task filtering preserving ancestor summaries)
- `@zelyro/table` (wrapping `@tanstack/table-core` via `createTanStackFilterFn`)
- REST/SQL backend serializers in future packages.

## 2. Schema

- `FieldType`: `'text' | 'number' | 'date' | 'boolean' | 'enum'`
- `FilterCondition`: `{ id?, field, type, operator, value?, valueTo?, caseSensitive? }`
- `FilterGroup`: `{ id?, combinator: 'and' | 'or', not?: boolean, rules: FilterNode[] }`

## 3. Operators by Type

- `text`: `contains`, `notContains`, `equals`, `notEquals`, `startsWith`, `endsWith`, `isEmpty`, `isNotEmpty`
- `number`: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `between`, `isEmpty`, `isNotEmpty`
- `date`: `on`, `before`, `after`, `between`, `isEmpty`, `isNotEmpty`
- `boolean`: `isTrue`, `isFalse`, `isEmpty`, `isNotEmpty`
- `enum`: `equals`, `notEquals`, `in`, `notIn`, `isEmpty`, `isNotEmpty`

## 4. Invariants

- Pure functions; never mutate inputs.
- Zero runtime dependencies.
- Styling class contract (`FILTER_CLASSES`, `createFilterClasses`) uses stable `zf-*` prefixes and supports user overrides (e.g. Tailwind or CSS Modules).
