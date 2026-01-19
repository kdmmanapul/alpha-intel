"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { User, Session } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  role: string | null;
  isAdmin: boolean;
  isPremium: boolean;
  hasCoursesAccess: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchRole = async () => {
      if (auth.user) {
        try {
          const response = await fetch("/api/auth/role");
          const data = await response.json();

          setRole(data.role);
        } catch {
          setRole(null);
        }
      } else {
        setRole(null);
      }
    };

    if (!auth.loading) {
      fetchRole();
    }
  }, [auth.user, auth.loading]);

  const value = {
    ...auth,
    role,
    isAdmin: role === "admin",
    isPremium: role === "premium",
    hasCoursesAccess: role === "admin" || role === "premium",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}
