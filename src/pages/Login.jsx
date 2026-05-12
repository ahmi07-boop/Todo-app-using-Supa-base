import { useState } from 'react'
import { supabase } from '../supabase'
import { useNavigate } from 'react-router-dom'
import '../App.css'

export default function Login() {
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleAuth = async (e) => {
    e.preventDefault()

    const response = isSignup
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: 'admin',
            },
          },
        })
      : await supabase.auth.signInWithPassword({ email, password })

    if (response.error) {
      alert(response.error.message)
      return
    }

    navigate(isSignup ? '/admin' : '/dashboard')
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
        <p style={{ color: '#cbd5e1' }}>
          {isSignup
            ? 'First registered user automatically becomes admin.'
            : 'Login to manage your tasks and dashboard.'}
        </p>

        <form onSubmit={handleAuth}>
          <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="auth-button" type="submit">
            {isSignup ? 'Create Account' : 'Login'}
          </button>
        </form>

        <button className="switch-btn" onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? 'Already have an account? Login' : 'Need an account? Sign up'}
        </button>
      </div>
    </div>
  )
}
