import {
  createContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { getProfile } from "../features/auth/hooks/useAuth";
import type { User } from "@/features/auth/types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isInitialized: boolean; // Tambahan penting (lihat penjelasan di bawah)
}

export type { AuthContextType };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Tambahkan state loading awal agar tidak 'flicker' ke halaman login saat refresh
  const [isInitialized, setIsInitialized] = useState(false);

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token")
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("token", newToken);
  };

  // 1. Definisikan fetcher
  const fetchUserInfo = useCallback(async () => {
    try {
      // PENTING: Gunakan token yang dipassing, jangan ambil dari state (kadang state belum update)
      // Asumsi getProfile bisa menerima token atau axios sudah punya interceptor
      const response = await getProfile();
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        logout();
      }
    } catch (error) {
      console.error("Failed to fetch user info:", error);
      logout();
    } finally {
      setIsInitialized(true); // Selesai loading awal
    }
  }, [logout]);

  // 2. Effect hanya bergantung pada TOKEN
  useEffect(() => {
    if (token) {
      fetchUserInfo();
    } else {
      setUser(null);
      setIsInitialized(true); // Kalau tidak ada token, berarti inisialisasi selesai (sebagai tamu)
    }
  }, [token, fetchUserInfo]); // HAPUS 'user' dari sini

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isAuthenticated, isInitialized }}
    >
      {/* Opsional: Jangan render children sampai auth selesai dicek */}
      {/* Ini mencegah halaman Login muncul sekilas saat user sebenernya sudah login */}
      {isInitialized ? children : <div>Loading Auth...</div>}
    </AuthContext.Provider>
  );
}
