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
  isSuperAdmin as checkIsSuperAdmin,
  hasCoursesAccess as checkHasCoursesAccess,
  hasVerifiedDiscordRole as checkHasVerifiedDiscordRole,
} from "@/lib/types/roles";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roleLoading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  role: string | null;
  discordRoles: string[];
  isAdmin: boolean;
  isSuperAdmin: boolean;
  hasVerifiedDiscordRole: boolean;
  hasCoursesAccess: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [discordRoles, setDiscordRoles] = useState<string[]>([]);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (auth.user) {
        setRoleLoading(true);
        try {
          const response = await fetch("/api/auth/role");
          const data = await response.json();
          setRole(data.role);
          setDiscordRoles(data.discordRoles || []);
        } catch {
          setRole(null);
          setDiscordRoles([]);
        } finally {
          setRoleLoading(false);
        }
      } else {
        setRole(null);
        setDiscordRoles([]);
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
    discordRoles,
    roleLoading,
    isAdmin: checkIsAdmin(role),
    isSuperAdmin: checkIsSuperAdmin(role),
    hasVerifiedDiscordRole: checkHasVerifiedDiscordRole(discordRoles),
    hasCoursesAccess: checkHasCoursesAccess(role, discordRoles),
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
