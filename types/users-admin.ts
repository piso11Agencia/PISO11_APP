import type { UserProfileRecord, UserRole } from "@/types/auth";

export interface AdminUsersListResponse {
  ok: true;
  users: UserProfileRecord[];
}

export interface AdminUserMutationResponse {
  ok: true;
  user: UserProfileRecord;
}

export interface AdminUserApiError {
  ok?: false;
  error?: string;
}

export interface UserFormModalProps {
  user: UserProfileRecord | null;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    assignedClientIds: string[];
  }) => Promise<void>;
}
