"use client";

import React, { useState, useEffect } from "react";
import { ReactFlowProvider } from "reactflow";
import { FlowEditor } from "../components/FlowEditor";
import { useCollaboration } from "../hooks/useCollaboration";

export default function CollaborationTestPage() {
  const [roomId, setRoomId] = useState("test-room");
  const [userId, setUserId] = useState("user-" + Date.now());
  const [userName, setUserName] = useState("Anonymous");
  const [enableCollaboration, setEnableCollaboration] = useState(true);

  const {
    isInitialized,
    isConnected,
    connectionStatus,
    users,
    error,
    connect,
    disconnect,
  } = useCollaboration({
    roomId,
    userId,
    userName,
    userColor: "#3b82f6",
    websocketUrl: "ws://localhost:1234",
    enableOffline: true,
    autoConnect: false, // Manual connect for testing
  });

  const handleConnect = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">
                Collaboration Test
              </h1>
              <div className="flex items-center space-x-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    connectionStatus === "connected"
                      ? "bg-green-500"
                      : connectionStatus === "connecting"
                        ? "bg-yellow-500"
                        : connectionStatus === "error"
                          ? "bg-red-500"
                          : "bg-gray-500"
                  }`}
                />
                <span className="text-sm text-gray-600">
                  {connectionStatus}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleConnect}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  isConnected
                    ? "bg-red-500 text-white hover:bg-red-600"
                    : "bg-green-500 text-white hover:bg-green-600"
                }`}
              >
                {isConnected ? "Disconnect" : "Connect"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Room ID
              </label>
              <input
                type="text"
                value={roomId}
                onChange={e => setRoomId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                User ID
              </label>
              <input
                type="text"
                value={userId}
                onChange={e => setUserId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                User Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={e => setUserName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={enableCollaboration}
                  onChange={e => setEnableCollaboration(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">
                  Enable Collaboration
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm font-medium text-gray-700">Status</div>
              <div className="text-sm text-gray-600">
                {isInitialized ? "Initialized" : "Not initialized"} /{" "}
                {isConnected ? "Connected" : "Disconnected"}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-gray-700">
                Users Online
              </div>
              <div className="text-sm text-gray-600">
                {users.length} user{users.length !== 1 ? "s" : ""}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-gray-700">Error</div>
              <div className="text-sm text-red-600">{error || "None"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Users List */}
      {users.length > 0 && (
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="text-sm font-medium text-gray-700 mb-2">
              Active Users
            </div>
            <div className="flex flex-wrap gap-2">
              {users.map(user => (
                <div
                  key={user.userId}
                  className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full"
                >
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: user.userColor }}
                  />
                  <span className="text-sm text-gray-700">{user.userName}</span>
                  {user.cursor && (
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Flow Editor */}
      <div className="h-screen">
        <ReactFlowProvider>
          <FlowEditor
            roomId={roomId}
            userId={userId}
            userName={userName}
            enableCollaboration={enableCollaboration}
          />
        </ReactFlowProvider>
      </div>
    </div>
  );
}
