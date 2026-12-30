# @zelyro/filter

Zero-dependency, JSON-serializable AST filter engine and styling class contract shared across **`@zelyro/gantt`** and **`@zelyro/table`** (compatible with **`@tanstack/table-core`**).

## Features

- **5 column types:** `text`, `number`, `date`, `boolean`, `enum`.
- **Nested AST groups:** `and` / `or` / `not`, JSON-serializable (`serializeFilter` / `deserializeFilter`).
- **Tree-aware filtering:** `filterTree` preserves ancestor rows when `keepParents: true` and strips orphan `parentId` when `keepParents: false`.
- **TanStack Table bridge:** `createTanStackFilterFn(defaultType)` plugs directly into `@tanstack/table-core`.
- **Styling class contract:** `FILTER_CLASSES` (`zf-*`) and `createFilterClasses(overrides)`.

## Test

```bash
npm test
```
