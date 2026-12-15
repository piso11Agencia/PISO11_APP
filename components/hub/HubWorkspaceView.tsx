"use client";

import { AiChatWindow } from "@/components/hub/AiChatWindow";
import { BrandSelector } from "@/components/hub/BrandSelector";
import { BrandWorkspaceModal } from "@/components/hub/BrandWorkspaceModal";
import { ChangePasswordModal } from "@/components/hub/ChangePasswordModal";
import { PrivateChatSidebar } from "@/components/hub/PrivateChatSidebar";
import { HUB_COPY } from "@/constants/hub";
import { useAiChatStream } from "@/hooks/useAiChatStream";
import { useHubWorkspace } from "@/hooks/useHubWorkspace";
import { usePrivateChatSessions } from "@/hooks/usePrivateChatSessions";

function HubChatArea({
  clientId,
  clientName,
}: {
  clientId: string;
  clientName: string;
}) {
  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    sessionsError,
    startNewChat,
    selectSession,
    renameSession,
    deleteSession,
  } = usePrivateChatSessions(clientId);

  const {
    models,
    modelsLoading,
    selectedModelId,
    setSelectedModelId,
    messages,
    input,
    setInput,
    streaming,
    streamingContent,
    pendingUserMessage,
    error,
    sendMessage,
  } = useAiChatStream(clientId, activeSessionId, (newSessionId) => {
    setActiveSessionId(newSessionId);
  });

  return (
    <div className="grid flex-1 lg:grid-cols-[270px_minmax(0,1fr)]">
      <PrivateChatSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        disabled={streaming}
        onNewChat={startNewChat}
        onSelectSession={selectSession}
        onRenameSession={renameSession}
        onDeleteSession={deleteSession}
      />

      <AiChatWindow
        clientId={clientId}
        clientName={clientName}
        models={models}
        modelsLoading={modelsLoading}
        selectedModelId={selectedModelId}
        onSelectModel={setSelectedModelId}
        messages={messages}
        input={input}
        onInputChange={setInput}
        streaming={streaming}
        streamingContent={streamingContent}
        pendingUserMessage={pendingUserMessage}
        error={error ?? sessionsError}
        onSendMessage={sendMessage}
      />
    </div>
  );
}

export function HubWorkspaceView() {
  const {
    profile,
    clients,
    selectedClientId,
    selectedClient,
    setSelectedClientId,
    loading,
    error,
    brandModalOpen,
    openBrandModal,
    closeBrandModal,
    passwordModalOpen,
    openPasswordModal,
    closePasswordModal,
    handleSignOut,
  } = useHubWorkspace();

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <p className="text-sm text-slate-500">{HUB_COPY.loadingWorkspace}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <BrandSelector
        clients={clients}
        selectedClientId={selectedClientId}
        onSelectClient={setSelectedClientId}
        onOpenBrandModal={openBrandModal}
        onOpenPasswordModal={openPasswordModal}
        onSignOut={handleSignOut}
        profile={profile}
      />

      {error && (
        <div
          role="alert"
          className="m-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {selectedClient ? (
        <HubChatArea
          key={selectedClient.id}
          clientId={selectedClient.id}
          clientName={selectedClient.name}
        />
      ) : (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
            <p className="text-sm text-slate-600">
              {HUB_COPY.noBrandsAvailable}
            </p>
          </div>
        </div>
      )}

      <BrandWorkspaceModal
        open={brandModalOpen}
        clientId={selectedClientId}
        onClose={closeBrandModal}
      />

      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={closePasswordModal}
      />
    </div>
  );
}
