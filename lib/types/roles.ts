export enum UserRole {
  USER = "user",
  MODERATOR = "moderator",
  MEXC_VERIFIED = "mexc_verified",
  ADMIN = "admin",
}

export const ROLE_HIERARCHY: UserRole[] = [
  UserRole.USER,
  UserRole.MODERATOR,
  UserRole.MEXC_VERIFIED,
  UserRole.ADMIN,
];

export function hasCoursesAccess(role: UserRole | string | null): boolean {
  return role === UserRole.ADMIN || role === UserRole.MEXC_VERIFIED;
}

export function isAdmin(role: UserRole | string | null): boolean {
  return role === UserRole.ADMIN;
}

export function isMexcVerified(role: UserRole | string | null): boolean {
  return role === UserRole.MEXC_VERIFIED;
}
