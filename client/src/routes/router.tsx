import { createBrowserRouter, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import AuthLayout from "@/components/layouts/AuthLayout";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import {
  ProtectedRoute,
  PublicRoute,
} from "@/components/shared/ProtectedRoute";
import { ErrorPage } from "@/pages/error/ErrorPage";
import { PageSkeleton } from "@/components/shared/PageSkeleton";

// Lazy load all pages
const LoginPage = lazy(() =>
  import("@/pages/auth/LoginPage").then((module) => ({
    default: module.LoginPage,
  }))
);
const RegisterPage = lazy(() =>
  import("@/pages/auth/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  }))
);
const Asset = lazy(() =>
  import("@/pages/dashboard/asset").then((module) => ({
    default: module.Asset,
  }))
);
const Home = lazy(() =>
  import("@/pages/dashboard/home").then((module) => ({ default: module.Home }))
);
const Profile = lazy(() =>
  import("@/pages/dashboard/profile").then((module) => ({
    default: module.Profile,
  }))
);
const LoanPage = lazy(() => import("@/pages/dashboard/loans/LoanPage"));
const BorrowPage = lazy(() => import("@/pages/dashboard/loans/BorrowPage"));
const FinesPage = lazy(() => import("@/pages/dashboard/fines/FinesPage"));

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
          {
            path: "login",
            element: (
              <Suspense fallback={<PageSkeleton />}>
                <LoginPage />
              </Suspense>
            ),
          },
          {
            path: "register",
            element: (
              <Suspense fallback={<PageSkeleton />}>
                <RegisterPage />
              </Suspense>
            ),
          },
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
      {
        index: true,
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: "profile",
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <Profile />
          </Suspense>
        ),
      },
      {
        path: "asset",
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <Asset />
          </Suspense>
        ),
      },
      {
        path: "loans",
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <LoanPage />
          </Suspense>
        ),
      },
      {
        path: "borrow",
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <BorrowPage />
          </Suspense>
        ),
      },
      {
        path: "fines",
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <FinesPage />
          </Suspense>
        ),
      },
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
