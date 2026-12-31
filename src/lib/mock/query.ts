import { randomUUID } from 'crypto'
import { getTableRows, readStore, setTableRows, updateStore, type MockStore } from './store'

export type MockFilter =
  | { type: 'eq'; column: string; value: unknown }
  | { type: 'neq'; column: string; value: unknown }
  | { type: 'ilike'; column: string; value: string }
  | { type: 'in'; column: string; value: unknown[] }
  | { type: 'gte'; column: string; value: unknown }
  | { type: 'lte'; column: string; value: unknown }
  | { type: 'lt'; column: string; value: unknown }
  | { type: 'gt'; column: string; value: unknown }
  | { type: 'is'; column: string; value: unknown }
  | { type: 'not'; column: string; operator: string; value: unknown }
  | { type: 'contains'; column: string; value: unknown }
  | { type: 'or'; value: string }

export interface MockQueryRequest {
  table: string
  action: 'select' | 'insert' | 'update' | 'delete'
  select?: string
  filters: MockFilter[]
  payload?: Record<string, unknown> | Record<string, unknown>[]
  order?: { column: string; ascending: boolean; nullsFirst?: boolean }[]
  limit?: number
  single?: boolean
  maybeSingle?: boolean
}

function likeMatch(value: unknown, pattern: string): boolean {
  const source = String(value ?? '').toLowerCase()
  const escaped = pattern
    .toLowerCase()
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/%/g, '.*')
    .replace(/_/g, '.')
  return new RegExp(`^${escaped}$`).test(source)
}

function compare(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0
  if (a == null) return -1
  if (b == null) return 1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b))
}

function applyOr(row: Record<string, unknown>, expression: string): boolean {
  return expression.split(',').some((part) => {
    const match = part.match(/^([^.]+)\.(eq|ilike|is)\.(.*)$/)
    if (!match) return false
    const [, column, op, raw] = match
    if (op === 'eq') return String(row[column] ?? '') === raw
    if (op === 'is') return raw === 'null' ? row[column] == null : String(row[column]) === raw
    return likeMatch(row[column], raw)
  })
}

function matches(row: Record<string, unknown>, filters: MockFilter[]): boolean {
  return filters.every((filter) => {
    if (filter.type === 'or') return applyOr(row, filter.value)
    const value = row[filter.column]
    switch (filter.type) {
      case 'eq':
        return value === filter.value
      case 'neq':
        return value !== filter.value
      case 'ilike':
        return likeMatch(value, filter.value)
      case 'in':
        return filter.value.includes(value)
      case 'gte':
        return compare(value, filter.value) >= 0
      case 'lte':
        return compare(value, filter.value) <= 0
      case 'lt':
        return compare(value, filter.value) < 0
      case 'gt':
        return compare(value, filter.value) > 0
      case 'is':
        return filter.value === null ? value == null : value === filter.value
      case 'not':
        if (filter.operator === 'is' && filter.value === null) return value != null
        return value !== filter.value
      case 'contains':
        return Array.isArray(value) && Array.isArray(filter.value)
          ? filter.value.every((item) => (value as unknown[]).includes(item))
          : false
      default:
        return true
    }
  })
}

function attachJoins(
  store: MockStore,
  table: string,
  rows: Record<string, unknown>[],
  select: string | undefined
): Record<string, unknown>[] {
  if (!select) return rows
  return rows.map((row) => {
    const next = { ...row }
    if (select.includes('gallery:galleries') && row.gallery_id) {
      const gallery = getTableRows(store, 'galleries').find((g) => g.id === row.gallery_id) || null
      next.gallery = gallery
    }
    if (select.includes('artist:artists') && row.artist_id) {
      next.artist = getTableRows(store, 'artists').find((a) => a.id === row.artist_id) || null
    }
    if (select.includes('related_artist:artists') && row.related_artist_id) {
      next.related_artist = getTableRows(store, 'artists').find((a) => a.id === row.related_artist_id) || null
    }
    if (select.includes('related_gallery:galleries') && row.related_gallery_id) {
      next.related_gallery = getTableRows(store, 'galleries').find((g) => g.id === row.related_gallery_id) || null
    }
    if (select.includes('related_collaboration:collaborations') && row.related_collaboration_id) {
      next.related_collaboration =
        getTableRows(store, 'collaborations').find((c) => c.id === row.related_collaboration_id) || null
    }
    if (select.includes('event_artists') && table === 'events') {
      next.event_artists = getTableRows(store, 'event_artists')
        .filter((link) => link.event_id === row.id)
        .map((link) => ({
          artist: getTableRows(store, 'artists').find((a) => a.id === link.artist_id) || null,
        }))
    }
    return next
  })
}

function project(row: Record<string, unknown>, select: string | undefined): Record<string, unknown> {
  if (!select || select.trim() === '*' || select.includes('*')) return row
  const fields = select.split(',').map((part) => part.trim().split(':')[0].split('(')[0].trim()).filter(Boolean)
  if (fields.length === 0) return row
  const next: Record<string, unknown> = {}
  for (const field of fields) {
    if (field in row) next[field] = row[field]
  }
  if (row.gallery) next.gallery = row.gallery
  if (row.artist) next.artist = row.artist
  return Object.keys(next).length ? next : row
}

export function executeMockQuery(request: MockQueryRequest) {
  try {
    if (request.action === 'select') {
      const store = readStore()
      let rows = getTableRows(store, request.table).filter((row) => matches(row, request.filters))
      for (const order of [...(request.order || [])].reverse()) {
        rows = [...rows].sort((a, b) => {
          const result = compare(a[order.column], b[order.column])
          return order.ascending ? result : -result
        })
      }
      if (typeof request.limit === 'number') rows = rows.slice(0, request.limit)
      rows = attachJoins(store, request.table, rows, request.select).map((row) => project(row, request.select))
      if (request.single) {
        if (rows.length !== 1) {
          return { data: null, error: { message: 'JSON object requested, multiple (or no) rows returned', code: 'PGRST116' } }
        }
        return { data: rows[0], error: null }
      }
      if (request.maybeSingle) {
        return { data: rows[0] || null, error: null }
      }
      return { data: rows, error: null }
    }

    const store = updateStore((draft) => {
      const rows = getTableRows(draft, request.table)
      if (request.action === 'insert') {
        const incoming = Array.isArray(request.payload) ? request.payload : [request.payload || {}]
        const inserted = incoming.map((item) => ({
          id: (item.id as string) || randomUUID(),
          created_at: (item.created_at as string) || new Date().toISOString(),
          ...item,
        }))
        setTableRows(draft, request.table, [...rows, ...inserted])
        ;(draft as MockStore & { __result?: unknown }).__result = inserted
      } else if (request.action === 'update') {
        const updated: Record<string, unknown>[] = []
        const next = rows.map((row) => {
          if (!matches(row, request.filters)) return row
          const merged = { ...row, ...(request.payload as Record<string, unknown>) }
          updated.push(merged)
          return merged
        })
        setTableRows(draft, request.table, next)
        ;(draft as MockStore & { __result?: unknown }).__result = updated
      } else if (request.action === 'delete') {
        const kept = rows.filter((row) => !matches(row, request.filters))
        setTableRows(draft, request.table, kept)
      }
    })

    const result = (store as MockStore & { __result?: Record<string, unknown>[] }).__result || []
    if (request.single || request.maybeSingle) {
      return { data: result[0] || null, error: null }
    }
    return { data: result, error: null }
  } catch (error) {
    return { data: null, error: { message: error instanceof Error ? error.message : 'Mock query failed' } }
  }
}
