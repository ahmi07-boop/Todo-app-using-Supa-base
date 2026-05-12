import { useState } from "react"
import { supabase } from "../supabase"
import { useNavigate } from "react-router-dom"

export default function Signup() {
  const [email, setEmail] = useState("")
  const [password, setPassword] =
    useState("")

  const navigate = useNavigate()

  const handleSignup = async (e) => {
    e.preventDefault()

    const { data, error } =
      await supabase.auth.signUp({
        email,
        password,
      })

    if (error) {
      alert(error.message)
      return
    }

    // Insert profile
    if (data.user) {
      await supabase
        .from("profiles")
        .insert({
          id: data.user.id,
          email: data.user.email,
        })
    }

    navigate("/dashboard")
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>Signup</h1>

      <form onSubmit={handleSignup}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />

        <br />
        <br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <br />
        <br />

        <button type="submit">
          Signup
        </button>
      </form>
    </div>
  )
}