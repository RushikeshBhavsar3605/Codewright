import { RequireAuth } from "@/components/providers/require-auth";
import { ChatWorkspace } from "@/components/features/chat/chat-workspace";
import { Suspense } from "react";

type ChatRepoPageProps = {
  params: Promise<{
    repoId: string;
  }>;
};

export default function ChatRepoPage({ params }: ChatRepoPageProps) {
  return (
    <Suspense fallback={<div>Loading chat...</div>}>
      <ChatRepoContent params={params} />
    </Suspense>
  );
}

async function ChatRepoContent({ params }: ChatRepoPageProps) {
  const { repoId } = await params;

  return (
    <RequireAuth>
      <ChatWorkspace repoId={repoId} />
    </RequireAuth>
  );
}
