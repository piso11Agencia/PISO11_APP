export const USER_ROLES = [
  "SUPERADMIN",
  "COLABORADOR",
  "COBRANZA",
  "VENTA",
  "COMMUNITY",
  "CLIENTE",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface Piso11CustomClaims {
  role: UserRole;
  isActive: boolean;
}

export interface UserProfileRecord {
  /** Same value as `uid` (Firebase Auth UID). */
  userId: string;
  /** Kept for read compatibility; always equals `userId`. */
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  assignedClientIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthenticatedServerUser {
  userId: string;
  uid: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  assignedClientIds: string[];
}

export interface CreateAdminUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  isActive?: boolean;
  assignedClientIds?: string[];
}

export interface UpdateAdminUserInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
  assignedClientIds?: string[];
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
