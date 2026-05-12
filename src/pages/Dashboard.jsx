import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import { useNavigate } from "react-router-dom"

import Card from "@mui/material/Card"
import Typography from "@mui/material/Typography"
import Button from "@mui/material/Button"
import TextField from "@mui/material/TextField"

export default function Dashboard() {
  const [todo, setTodo] = useState("")
  const [todos, setTodos] = useState([])
  const [user, setUser] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    getUser()
    fetchTodos()
  }, [])

  // Get logged-in user
  const getUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      navigate("/login")
      return
    }

    setUser(user)
  }

  // Fetch todos
  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .order("created_at", {
        ascending: false,
      })

    if (error) {
      alert(error.message)
    } else {
      setTodos(data)
    }
  }

  // Create todo
  const createTodo = async () => {
    if (!todo || !user) return

    const { error } = await supabase
      .from("todos")
      .insert({
        user_id: user.id,
        title: todo,
      })

    if (error) {
      alert(error.message)
    } else {
      setTodo("")
      fetchTodos()
    }
  }

  // Toggle complete
  const toggleComplete = async (
    id,
    value
  ) => {
    const { error } = await supabase
      .from("todos")
      .update({
        is_complete: value,
      })
      .eq("id", id)

    if (error) {
      alert(error.message)
    } else {
      fetchTodos()
    }
  }

  // Delete todo
  const deleteTodo = async (id) => {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id)

    if (error) {
      alert(error.message)
    } else {
      fetchTodos()
    }
  }

  // Sign out
  const handleLogout = async () => {
    await supabase.auth.signOut()

    navigate("/login")
  }

  return (
    <div style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Dashboard</h1>

        <Button
          variant="contained"
          color="error"
          onClick={handleLogout}
        >
          Sign Out
        </Button>
      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <TextField
          label="Enter Todo"
          variant="outlined"
          value={todo}
          onChange={(e) =>
            setTodo(e.target.value)
          }
          fullWidth
          sx={{
            input: { color: "white" },
            label: { color: "#cbd5e1" },
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: 'rgba(255,255,255,0.25)',
              },
              '&:hover fieldset': {
                borderColor: 'rgba(255,255,255,0.45)',
              },
            },
          }}
        />

        <Button
          variant="contained"
          onClick={createTodo}
        >
          Add Todo
        </Button>
      </div>

      <h2>Your Todos</h2>

      {todos.map((item) => (
        <Card
          key={item.id}
          sx={{
            p: 2,
            mb: 2,
          }}
        >
          <Typography variant="h6">
            {item.title}
          </Typography>

          <Typography sx={{ mb: 2 }}>
            Status:
            {" "}
            {item.is_complete
              ? "Completed ✅"
              : "Pending ❌"}
          </Typography>

          <div
            style={{
              display: "flex",
              gap: "10px",
            }}
          >
            <Button
              variant="contained"
              onClick={() =>
                toggleComplete(
                  item.id,
                  !item.is_complete
                )
              }
            >
              Toggle Complete
            </Button>

            <Button
              variant="outlined"
              color="error"
              onClick={() =>
                deleteTodo(item.id)
              }
            >
              Delete
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}