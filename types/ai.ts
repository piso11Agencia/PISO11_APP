export type AiProvider = "openai" | "anthropic" | "gemini";

export type AiProviderType =
  | "openai"
  | "anthropic"
  | "gemini"
  | "openrouter"
  | "opencode"
  | "custom";

export type AiConnectionStatus = "connected" | "unconfigured" | "error";

export interface AiProviderModel {
  id: string;
  label: string;
  isEnabled: boolean;
}

export interface AiProviderRecord {
  id: string;
  name: string;
  type: AiProviderType;
  baseUrl?: string;
  apiKey?: string;
  isActive: boolean;
  connectionStatus: AiConnectionStatus;
  lastCheckedAt?: string;
  lastError?: string;
  models: AiProviderModel[];
  modelsSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaskedAiProvider {
  id: string;
  name: string;
  type: AiProviderType;
  baseUrl?: string;
  hasApiKey: boolean;
  maskedKey: string | null;
  isActive: boolean;
  connectionStatus: AiConnectionStatus;
  lastCheckedAt?: string;
  lastError?: string;
  models: AiProviderModel[];
  modelsSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiProvidersListResponse {
  ok: true;
  providers: MaskedAiProvider[];
}

export interface AiProviderMutationResponse {
  ok: true;
  provider: MaskedAiProvider;
}

export interface AiUsageLogRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole: string;
  clientId: string;
  sessionId: string;
  providerId: string;
  providerName: string;
  providerType: AiProviderType;
  modelId: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  isEstimated: boolean;
  createdAt: string;
}

export interface AiUsageSummary {
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  totalRequests: number;
  estimatedRequests: number;
}

export interface AiUsageByUser {
  userId: string;
  userEmail: string;
  userName: string;
  userRole: string;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  lastUsedAt: string;
}

export interface AiUsageByProvider {
  providerId: string;
  providerName: string;
  providerType: AiProviderType;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AiUsageFilters {
  users: Array<{
    userId: string;
    userName: string;
    userEmail: string;
  }>;
  providers: Array<{
    providerId: string;
    providerName: string;
    providerType: AiProviderType;
  }>;
}

export interface AiUsageResponse {
  ok: true;
  summary: AiUsageSummary;
  byUser: AiUsageByUser[];
  byProvider: AiUsageByProvider[];
  filters: AiUsageFilters;
}

export interface AiModelConfig {
  id: string;
  label: string;
  provider: AiProvider;
  isEnabled: boolean;
}

export interface AiProvidersSettingsDoc {
  openaiApiKey?: string;
  anthropicApiKey?: string;
  geminiApiKey?: string;
  enabledModels: AiModelConfig[];
  updatedAt: string;
}

export interface MaskedProviderStatus {
  configured: boolean;
  maskedKey: string | null;
}

export interface MaskedAiSettingsResponse {
  ok: true;
  configuredProviders: Record<AiProvider, MaskedProviderStatus>;
  enabledModels: AiModelConfig[];
  updatedAt: string;
}

export interface AvailableAiModel {
  id: string;
  label: string;
  providerId: string;
  providerName: string;
  providerType: AiProviderType;
  provider: AiProvider;
}

export interface ChatSessionRecord {
  userId: string;
  clientId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRecord {
  role: "user" | "assistant";
  content: string;
  model: string;
  provider: AiProviderType;
  providerId?: string;
  createdAt: string;
}

export interface ChatSessionItem extends ChatSessionRecord {
  id: string;
}

export interface ChatMessageItem extends ChatMessageRecord {
  id: string;
}

export interface AiModelsGetResponse {
  ok: true;
  models: AvailableAiModel[];
}

export interface AiApiError {
  ok?: false;
  error?: string;
}

export interface AiProvidersSettingsPanelProps {
  onSaved?: (settings: MaskedAiSettingsResponse) => void;
}

export interface BrandChatPanelProps {
  clientId: string;
  clientName?: string;
}
