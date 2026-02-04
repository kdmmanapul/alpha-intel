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
import {
  isAdmin as checkIsAdmin,
  isMexcVerified as checkIsMexcVerified,
  hasCoursesAccess as checkHasCoursesAccess,
} from "@/lib/types/roles";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roleLoading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  role: string | null;
  isAdmin: boolean;
  isMexcVerified: boolean;
  hasCoursesAccess: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (auth.user) {
        setRoleLoading(true);
        try {
          const response = await fetch("/api/auth/role");
          const data = await response.json();
          setRole(data.role);
        } catch {
          setRole(null);
        } finally {
          setRoleLoading(false);
        }
      } else {
        setRole(null);
        setRoleLoading(false);
      }
    };

    if (!auth.loading) {
      fetchRole();
    }
  }, [auth.user, auth.loading]);

  const value = {
    ...auth,
    role,
    roleLoading,
    isAdmin: checkIsAdmin(role),
    isMexcVerified: checkIsMexcVerified(role),
    hasCoursesAccess: checkHasCoursesAccess(role),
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
