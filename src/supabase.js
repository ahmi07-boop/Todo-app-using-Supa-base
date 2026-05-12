import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const hasSupabase = supabaseUrl && supabaseAnonKey

const listeners = []

const getStore = (key, fallback) => {
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : fallback
}

const setStore = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value))
}

const notify = (user) => {
  listeners.forEach((cb) => cb('SIGNED_IN', { user }))
}

const localClient = {
  auth: {
    async getUser() {
      return { data: { user: getStore('todo_user', null) } }
    },
    async signUp({ email, password, options }) {
      const users = getStore('todo_users', [])
      const exists = users.find((u) => u.email === email)
      if (exists) return { error: { message: 'User already exists' } }

      const user = {
        id: crypto.randomUUID(),
        email,
        password,
        role: options?.data?.role || (users.length === 0 ? 'admin' : 'user'),
      }

      users.push(user)
      setStore('todo_users', users)
      setStore('todo_user', user)
      notify(user)
      return { data: { user }, error: null }
    },
    async signInWithPassword({ email, password }) {
      const users = getStore('todo_users', [])
      const user = users.find((u) => u.email === email && u.password === password)
      if (!user) return { error: { message: 'Invalid credentials' } }
      setStore('todo_user', user)
      notify(user)
      return { error: null }
    },
    async signOut() {
      localStorage.removeItem('todo_user')
      notify(null)
    },
    onAuthStateChange(callback) {
      listeners.push(callback)
      return {
        data: {
          authListener: callback,
          subscription: {
            unsubscribe() {},
          },
        },
      }
    },
  },
  from(table) {
    const chain = {
      filters: [],
      orderBy: null,
      select() {
        return this
      },
      eq(field, value) {
        this.filters.push({ field, value })
        return this
      },
      order(field, options) {
        this.orderBy = { field, ascending: options?.ascending }
        return this
      },
      async single() {
        const result = await this._get()
        return { data: result[0] || null, error: null }
      },
      async insert(payload) {
        const rows = getStore(table, [])
        const item = Array.isArray(payload) ? payload[0] : payload
        rows.push({ id: crypto.randomUUID(), created_at: new Date().toISOString(), is_complete: false, ...item })
        setStore(table, rows)
        return { error: null }
      },
      async update(payload) {
        const rows = getStore(table, [])
        const filtered = rows.map((r) => {
          const match = this.filters.every((f) => r[f.field] === f.value)
          return match ? { ...r, ...payload } : r
        })
        setStore(table, filtered)
        return { error: null }
      },
      delete() {
        this._delete = true
        return this
      },
      async _get() {
        let rows = getStore(table, [])
        this.filters.forEach((f) => {
          rows = rows.filter((r) => r[f.field] === f.value)
        })
        if (this.orderBy) {
          rows.sort((a, b) => this.orderBy.ascending ? a[this.orderBy.field] > b[this.orderBy.field] : a[this.orderBy.field] < b[this.orderBy.field])
        }
        return rows
      },
      then(resolve) {
        if (this._delete) {
          let rows = getStore(table, [])
          rows = rows.filter((r) => !this.filters.every((f) => r[f.field] === f.value))
          setStore(table, rows)
          resolve({ error: null })
          return
        }
        this._get().then((data) => resolve({ data, error: null }))
      },
    }
    return chain
  },
}

export const supabase = hasSupabase
  ? createClient(supabaseUrl, supabaseAnonKey)
  : localClient
