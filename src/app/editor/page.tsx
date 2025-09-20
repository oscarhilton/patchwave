"use client";

import { useRouter } from "next/navigation";
import { TransportControlsWrapper } from "@/components/client/TransportControlsWrapper";
import { AuthClientWrapper } from "@/components/server/AuthClientWrapper";
import { FlowEditorWrapper } from "@/components/client/FlowEditorWrapper";
import { NodeLibrary } from "@/components/NodeLibrary";
import { useFlowStore } from "@/lib/stores/flow-store";

export default function EditorPage() {
  return (
    <AuthClientWrapper
      requireAuth
      redirectTo="/auth/signin?callbackUrl=/editor"
    >
      <EditorContent />
    </AuthClientWrapper>
  );
}

function EditorContent() {
  const router = useRouter();
  const { nodes } = useFlowStore();

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Editor Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push("/projects")}
              className="text-gray-400 hover:text-white px-3 py-1 rounded hover:bg-gray-700"
            >
              ← Back to Projects
            </button>
            <div>
              <h1 className="text-lg font-semibold text-white">
                Untitled Project
              </h1>
              <p className="text-sm text-gray-400">Auto-saved 2 minutes ago</p>
              <p className="text-xs text-green-400">
                Debug: {nodes.length} nodes in flow
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 border border-gray-600 rounded text-white hover:bg-gray-700">
              Collaborate
            </button>
            <button className="px-3 py-1 border border-gray-600 rounded text-white hover:bg-gray-700">
              Settings
            </button>
            <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white">
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Transport Controls */}
      <TransportControlsWrapper showAdvanced={true} />

      {/* Main Editor Area */}
      <div className="flex-1 flex">
        {/* Node Library Sidebar */}
        <NodeLibrary />

        {/* Canvas Area */}
        <div className="flex-1 bg-gray-900 relative">
          <FlowEditorWrapper
            roomId="editor-room"
            userId="user-123"
            userName="Current User"
            enableCollaboration={false}
          />
        </div>
      </div>
    </div>
  );
}
