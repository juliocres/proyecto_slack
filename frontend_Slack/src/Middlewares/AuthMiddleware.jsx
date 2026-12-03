import React from "react"
import { Outlet, Navigate } from "react-router"
import { hasValidAuthToken } from "../utils/authToken"

export default function AuthMiddleware() {
    if (hasValidAuthToken()) {
        return <Outlet />
    }

    return <Navigate to="/login" replace />
}
