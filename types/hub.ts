import type { ReactNode } from "react";
import type { DashboardAccessProfile } from "@/lib/firebase/firestore";
import type { ClientRecord } from "@/lib/schemas/domain";
import type { AvailableAiModel, ChatMessageItem, ChatSessionItem } from "@/types/ai";
import type { UserRole } from "@/types/auth";

export interface RoleGuardProps {
  requiredRole?: UserRole;
  redirectToLogin?: string;
  redirectToHub?: string;
  children: ReactNode;
}

export interface BrandSelectorProps {
  clients: ClientRecord[];
  selectedClientId: string;
  onSelectClient: (clientId: string) => void;
  onOpenBrandModal: () => void;
  onOpenPasswordModal: () => void;
  onSignOut: () => void;
  profile: DashboardAccessProfile;
}

export interface PrivateChatSidebarProps {
  sessions: ChatSessionItem[];
  activeSessionId: string | null;
  disabled: boolean;
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  onRenameSession: (sessionId: string, title: string) => Promise<void>;
  onDeleteSession: (sessionId: string) => Promise<void>;
}

export interface AiChatWindowProps {
  clientId: string;
  clientName: string;
  models: AvailableAiModel[];
  modelsLoading: boolean;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  messages: ChatMessageItem[];
  input: string;
  onInputChange: (value: string) => void;
  streaming: boolean;
  streamingContent: string;
  pendingUserMessage: string | null;
  error: string | null;
  onSendMessage: () => Promise<void>;
}

export interface BrandWorkspaceModalProps {
  open: boolean;
  clientId: string;
  onClose: () => void;
}

export interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
}
