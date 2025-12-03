import { useContext } from "react";
import { AuthContext } from "../providers/AuthContext";
import type { AuthContextType } from "../providers/AuthContext";

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}
