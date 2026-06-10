"use client";

import { ReactNode } from "react";
import { ClientSideSuspense } from "@liveblocks/react";
import { RoomProvider } from "../liveblocks.config";

const ROOM_ID = "realpath-infinite-canvas";

export function Room({ children }: { children: ReactNode }) {
  return (
    <RoomProvider
      id={ROOM_ID}
      initialPresence={{ cursor: null }}
      initialStorage={{ tldrawDocument: "" }}
    >
      <ClientSideSuspense
        fallback={
          <div className="loading-screen">
            <div className="loading-spinner" />
            <p>Connecting to canvas…</p>
          </div>
        }
      >
        {children}
      </ClientSideSuspense>
    </RoomProvider>
  );
}
