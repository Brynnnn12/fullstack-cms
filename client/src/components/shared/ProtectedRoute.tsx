import { useAuthContext } from "@/hooks/useAuthContext";
import { Navigate, Outlet } from "react-router-dom";
import type { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isInitialized } = useAuthContext();

  // Tunggu inisialisasi selesai
  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Memuat...</p>
        </div>
      </div>
    );
  }

  // Jika belum login, redirect ke login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Jika sudah login, render children
  return <>{children}</>;
}

// Komponen penjaga tamu (guest only)
export function PublicRoute() {
  const { isAuthenticated, isInitialized } = useAuthContext();

  // Tunggu cek token selesai biar gak flicker
  if (!isInitialized) return null;

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
