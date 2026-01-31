export enum UserRole {
  USER = "user",
  MODERATOR = "moderator",
  MEXC_VERIFIED = "mexc_verified",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin",
}

export const ROLE_HIERARCHY: UserRole[] = [
  UserRole.USER,
  UserRole.MODERATOR,
  UserRole.MEXC_VERIFIED,
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
];

export function hasCoursesAccess(role: UserRole | string | null): boolean {
  return (
    role === UserRole.ADMIN ||
    role === UserRole.SUPER_ADMIN ||
    role === UserRole.MEXC_VERIFIED
  );
}

export function isAdmin(role: UserRole | string | null): boolean {
  return role === UserRole.ADMIN;
}

export function isSuperAdmin(role: UserRole | string | null): boolean {
  return role === UserRole.SUPER_ADMIN;
}

export function isAdminOrSuper(role: UserRole | string | null): boolean {
  return role === UserRole.ADMIN || role === UserRole.SUPER_ADMIN;
}

export function canAccessKOL(role: UserRole | string | null): boolean {
  return role === UserRole.SUPER_ADMIN;
}

export function isMexcVerified(role: UserRole | string | null): boolean {
  return role === UserRole.MEXC_VERIFIED;
}
