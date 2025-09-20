"use client";

import React, { useState, useEffect } from "react";
import { cn } from "../lib/utils";
import { UserPresence } from "../lib/collaboration/YjsProvider";

export interface CollaborationToolbarProps {
  className?: string;
  isConnected: boolean;
  connectionStatus: "connecting" | "connected" | "disconnected" | "error";
  users: UserPresence[];
  onConnect: () => void;
  onDisconnect: () => void;
  onUserClick?: (user: UserPresence) => void;
}

export function CollaborationToolbar({
  className,
  isConnected,
  connectionStatus,
  users,
  onConnect,
  onDisconnect,
  onUserClick,
}: CollaborationToolbarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showUsers, setShowUsers] = useState(false);

  const getStatusColor = () => {
    switch (connectionStatus) {
      case "connected":
        return "bg-green-500";
      case "connecting":
        return "bg-yellow-500";
      case "disconnected":
        return "bg-gray-500";
      case "error":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case "connected":
        return "Connected";
      case "connecting":
        return "Connecting...";
      case "disconnected":
        return "Disconnected";
      case "error":
        return "Error";
      default:
        return "Unknown";
    }
  };

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      {/* Connection Status */}
      <div className="flex items-center space-x-2">
        <div className={cn("w-2 h-2 rounded-full", getStatusColor())} />
        <span className="text-sm text-gray-600">{getStatusText()}</span>
      </div>

      {/* User Count */}
      <div className="flex items-center space-x-1">
        <span className="text-sm text-gray-600">
          {users.length} user{users.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={() => setShowUsers(!showUsers)}
          className="text-sm text-blue-600 hover:text-blue-800 underline"
        >
          {showUsers ? "Hide" : "Show"}
        </button>
      </div>

      {/* Connection Controls */}
      <div className="flex items-center space-x-2">
        {isConnected ? (
          <button
            onClick={onDisconnect}
            className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            Disconnect
          </button>
        ) : (
          <button
            onClick={onConnect}
            className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
          >
            Connect
          </button>
        )}
      </div>

      {/* Users List */}
      {showUsers && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-gray-200">
            <h3 className="text-sm font-medium text-gray-900">Active Users</h3>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {users.length === 0 ? (
              <div className="p-3 text-sm text-gray-500 text-center">
                No other users online
              </div>
            ) : (
              users.map(user => (
                <div
                  key={user.userId}
                  className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer"
                  onClick={() => onUserClick?.(user)}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                    style={{ backgroundColor: user.userColor }}
                  >
                    {user.userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {user.userName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {user.cursor ? "Active" : "Idle"}
                    </div>
                  </div>
                  {user.cursor && (
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
