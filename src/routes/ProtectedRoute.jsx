import { Navigate } from "react-router-dom"

export default function ProtectedRoute({
  user,
  children,
}) {
  // Wait for auth to load
  if (user === undefined) {
    return <p>Loading...</p>
  }

  if (!user) {
    return <Navigate to="/login" />
  }

  return children
}