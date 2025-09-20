"use client";

import React, { useEffect, useState } from "react";
import { UserPresence as UserPresenceType } from "../lib/collaboration/YjsProvider";

export interface UserPresenceProps {
  className?: string;
  users: UserPresenceType[];
  viewport: { x: number; y: number; zoom: number };
  onUserClick?: (user: UserPresenceType) => void;
}

export function UserPresence({
  className,
  users,
  viewport,
  onUserClick,
}: UserPresenceProps) {
  const [visibleUsers, setVisibleUsers] = useState<UserPresenceType[]>([]);

  useEffect(() => {
    // Filter users that have cursor or selection data
    const usersWithPresence = users.filter(
      user => user.cursor || user.selection
    );
    setVisibleUsers(usersWithPresence);
  }, [users]);

  const transformPosition = (x: number, y: number) => {
    return {
      x: (x - viewport.x) * viewport.zoom,
      y: (y - viewport.y) * viewport.zoom,
    };
  };

  return (
    <div className={className}>
      {/* User Cursors */}
      {visibleUsers.map(user => {
        if (!user.cursor) return null;

        const position = transformPosition(user.cursor.x, user.cursor.y);

        return (
          <div
            key={`cursor-${user.userId}`}
            className="absolute pointer-events-none z-50"
            style={{
              left: position.x,
              top: position.y,
              transform: "translate(-2px, -2px)",
            }}
          >
            {/* Cursor */}
            <div
              className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
              style={{ backgroundColor: user.userColor }}
            />

            {/* Cursor Tail */}
            <div
              className="absolute w-0 h-0 border-l-4 border-r-0 border-t-4 border-b-0"
              style={{
                borderLeftColor: user.userColor,
                borderTopColor: "transparent",
                left: "12px",
                top: "8px",
              }}
            />

            {/* User Name */}
            <div
              className="absolute left-6 top-0 px-2 py-1 text-xs text-white rounded shadow-lg"
              style={{ backgroundColor: user.userColor }}
            >
              {user.userName}
            </div>
          </div>
        );
      })}

      {/* User Selections */}
      {visibleUsers.map(user => {
        if (!user.selection) return null;

        const startPos = transformPosition(
          user.selection.start.x,
          user.selection.start.y
        );
        const endPos = transformPosition(
          user.selection.end.x,
          user.selection.end.y
        );

        const left = Math.min(startPos.x, endPos.x);
        const top = Math.min(startPos.y, endPos.y);
        const width = Math.abs(endPos.x - startPos.x);
        const height = Math.abs(endPos.y - startPos.y);

        return (
          <div
            key={`selection-${user.userId}`}
            className="absolute pointer-events-none z-40"
            style={{
              left,
              top,
              width,
              height,
            }}
          >
            {/* Selection Rectangle */}
            <div
              className="w-full h-full border-2 border-dashed rounded"
              style={{
                borderColor: user.userColor,
                backgroundColor: `${user.userColor}20`,
              }}
            />

            {/* Selection Label */}
            <div
              className="absolute -top-6 left-0 px-2 py-1 text-xs text-white rounded shadow-lg"
              style={{ backgroundColor: user.userColor }}
            >
              {user.userName} - Selection
            </div>
          </div>
        );
      })}
    </div>
  );
}
