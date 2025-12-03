import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthLayout from "@/components/layouts/AuthLayout";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { Asset } from "@/pages/dashboard/asset";
import { Home } from "@/pages/dashboard/home";
import { Profile } from "@/pages/dashboard/profile";
import {
  ProtectedRoute,
  PublicRoute,
} from "@/components/shared/ProtectedRoute";
import { ErrorPage } from "@/pages/error/ErrorPage";

export const router = createBrowserRouter([
  // --- A. PUBLIC ROUTES (Login, Register) ---
  {
    path: "/",
    // Bungkus dengan PublicRoute biar user login gak bisa kesini
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          // Index route (/) otomatis render Login
          { index: true, element: <Navigate to="/login" replace /> },
          { path: "login", element: <LoginPage /> },
          { path: "register", element: <RegisterPage /> },
        ],
      },
    ],
  },

  // --- B. PROTECTED ROUTES (Dashboard) ---
  {
    path: "/dashboard",
    // Bungkus langsung di sini, lebih ringkas daripada bikin function terpisah
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: "profile", element: <Profile /> },
      { path: "asset", element: <Asset /> },
    ],
  },

  // --- C. 404 NOT FOUND ---
  {
    path: "*",
    element: (
      <ErrorPage
        title="404"
        description="Halaman yang Anda cari tidak ditemukan."
      />
    ),
  },
]);
