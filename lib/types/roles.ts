// Discord role IDs that grant access to premium content (Trade Logs, Courses)
export const VERIFIED_DISCORD_ROLE_IDS = [
  "1393448464884699248", // Verified
];

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin",
}

// Role hierarchy: higher index = higher privilege
export const ROLE_HIERARCHY: UserRole[] = [
  UserRole.USER,
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
];

/**
 * Check if user has access to premium content (Trade Logs, Courses)
 * Access granted if:
 * - User is admin or super_admin
 * - User has a verified Discord role
 */
export function hasCoursesAccess(
  role: UserRole | string | null,
  discordRoles: string[] = [],
): boolean {
  // Admins always have access
  if (role === UserRole.ADMIN || role === UserRole.SUPER_ADMIN) {
    return true;
  }

  // Check if user has any verified Discord role
  return discordRoles.some((discordRole) =>
    VERIFIED_DISCORD_ROLE_IDS.includes(discordRole),
  );
}

export function isAdmin(role: UserRole | string | null): boolean {
  return role === UserRole.ADMIN || role === UserRole.SUPER_ADMIN;
}

export function isSuperAdmin(role: UserRole | string | null): boolean {
  return role === UserRole.SUPER_ADMIN;
}

/**
 * Check if user has a verified Discord role
 */
export function hasVerifiedDiscordRole(discordRoles: string[] = []): boolean {
  return discordRoles.some((discordRole) =>
    VERIFIED_DISCORD_ROLE_IDS.includes(discordRole),
  );
}
