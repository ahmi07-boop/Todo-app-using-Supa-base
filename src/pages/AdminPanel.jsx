import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [todos, setTodos] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const userData = await supabase.from('todo_users').select('*')
    const todoData = await supabase.from('todos').select('*')

    setUsers(userData.data || [])
    setTodos(todoData.data || [])
  }

  return (
    <div style={{ padding: 32, color: 'white' }}>
      <h1>Admin Panel</h1>
      <p>Manage users and monitor all todos.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: 'rgba(255,255,255,0.08)', padding: 20, borderRadius: 20 }}>
          <h2>Users</h2>
          {users.map((u) => (
            <div key={u.id} style={{ marginBottom: 16 }}>
              <strong>{u.email}</strong>
              <p>Role: {u.role}</p>
            </div>
          ))}
        </div>

        <div style={{ background: 'rgba(255,255,255,0.08)', padding: 20, borderRadius: 20 }}>
          <h2>Todos</h2>
          {todos.map((t) => (
            <div key={t.id} style={{ marginBottom: 16 }}>
              <strong>{t.title}</strong>
              <p>{t.is_complete ? 'Completed' : 'Pending'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
