import type { SupabaseClient } from '@supabase/supabase-js'
import { executeMockQuery, type MockQueryRequest } from './query'
import {
  destroyMockSession,
  getMockUserByToken,
  mockUserPublic,
  signInMockUser,
  signUpMockUser,
} from './auth'
import { readStore } from './store'

type CookieAdapter = {
  getToken: () => string | null | Promise<string | null>
  setToken?: (token: string | null) => void | Promise<void>
}

class MockQueryBuilder implements PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }> {
  private request: MockQueryRequest

  constructor(table: string) {
    this.request = { table, action: 'select', filters: [], select: '*' }
  }

  select(columns = '*') {
    this.request.select = columns
    return this
  }

  insert(payload: Record<string, unknown> | Record<string, unknown>[]) {
    this.request.action = 'insert'
    this.request.payload = payload
    return this
  }

  update(payload: Record<string, unknown>) {
    this.request.action = 'update'
    this.request.payload = payload
    return this
  }

  delete() {
    this.request.action = 'delete'
    return this
  }

  eq(column: string, value: unknown) {
    this.request.filters.push({ type: 'eq', column, value })
    return this
  }

  neq(column: string, value: unknown) {
    this.request.filters.push({ type: 'neq', column, value })
    return this
  }

  ilike(column: string, value: string) {
    this.request.filters.push({ type: 'ilike', column, value })
    return this
  }

  in(column: string, value: unknown[]) {
    this.request.filters.push({ type: 'in', column, value })
    return this
  }

  gte(column: string, value: unknown) {
    this.request.filters.push({ type: 'gte', column, value })
    return this
  }

  lte(column: string, value: unknown) {
    this.request.filters.push({ type: 'lte', column, value })
    return this
  }

  lt(column: string, value: unknown) {
    this.request.filters.push({ type: 'lt', column, value })
    return this
  }

  gt(column: string, value: unknown) {
    this.request.filters.push({ type: 'gt', column, value })
    return this
  }

  is(column: string, value: unknown) {
    this.request.filters.push({ type: 'is', column, value })
    return this
  }

  not(column: string, operator: string, value: unknown) {
    this.request.filters.push({ type: 'not', column, operator, value })
    return this
  }

  contains(column: string, value: unknown) {
    this.request.filters.push({ type: 'contains', column, value })
    return this
  }

  or(value: string) {
    this.request.filters.push({ type: 'or', value })
    return this
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.request.order = this.request.order || []
    this.request.order.push({
      column,
      ascending: options?.ascending !== false,
      nullsFirst: options?.nullsFirst,
    })
    return this
  }

  limit(count: number) {
    this.request.limit = count
    return this
  }

  single() {
    this.request.single = true
    return this
  }

  maybeSingle() {
    this.request.maybeSingle = true
    return this
  }

  then<TResult1 = { data: unknown; error: { message: string; code?: string } | null }, TResult2 = never>(
    onfulfilled?: ((value: { data: unknown; error: { message: string; code?: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    return Promise.resolve(executeMockQuery(this.request)).then(onfulfilled, onrejected)
  }
}

export function createMockServerClient(adapter: CookieAdapter): SupabaseClient {
  const client = {
    from(table: string) {
      return new MockQueryBuilder(table)
    },
    auth: {
      async getUser() {
        const token = await adapter.getToken()
        const user = getMockUserByToken(token)
        return { data: { user: user ? mockUserPublic(user) : null }, error: null }
      },
      async getSession() {
        const { data } = await client.auth.getUser()
        return { data: { session: data.user ? { user: data.user } : null }, error: null }
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const result = signInMockUser(email, password)
        if (result.token && adapter.setToken) await adapter.setToken(result.token)
        return {
          data: {
            user: result.user ? mockUserPublic(result.user) : null,
            session: result.user ? { user: mockUserPublic(result.user) } : null,
          },
          error: result.error,
        }
      },
      async signUp({ email, password }: { email: string; password: string }) {
        const result = signUpMockUser(email, password)
        if (result.token && adapter.setToken) await adapter.setToken(result.token)
        return {
          data: {
            user: result.user ? mockUserPublic(result.user) : null,
            session: result.user ? { user: mockUserPublic(result.user) } : null,
          },
          error: result.error,
        }
      },
      async signOut() {
        const token = await adapter.getToken()
        destroyMockSession(token)
        if (adapter.setToken) await adapter.setToken(null)
        return { error: null }
      },
      admin: {
        async listUsers() {
          return { data: { users: readStore().users.map(mockUserPublic) }, error: null }
        },
        async createUser({ email, password }: { email: string; password: string; email_confirm?: boolean }) {
          const result = signUpMockUser(email, password)
          return { data: { user: result.user ? mockUserPublic(result.user) : null }, error: result.error }
        },
      },
    },
    storage: {
      from() {
        return {
          async upload(path: string) {
            return { data: { path }, error: null }
          },
          getPublicUrl(path: string) {
            return { data: { publicUrl: `/mock-uploads/${path}` } }
          },
        }
      },
    },
  }

  return client as unknown as SupabaseClient
}
