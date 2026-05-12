import { Navigate } from "react-router-dom"

export default function AdminRoute({
  role,
  children,
}) {
  const normalizedRole = String(role || '').toLowerCase()

  if (normalizedRole !== "admin") {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
