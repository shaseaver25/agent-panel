import { createClient } from "@liveblocks/client";
import { createRoomContext } from "@liveblocks/react";

const client = createClient({
  authEndpoint: "/api/liveblocks-auth",
});

// Presence: shared cursor / user state visible to other clients
type Presence = {
  cursor: { x: number; y: number } | null;
};

// Storage: persisted canvas state (tldraw records stored as JSON strings)
type Storage = {
  // We store tldraw document as a stringified snapshot
  tldrawDocument: string;
};

type UserMeta = {
  id?: string;
  info?: {
    name?: string;
    color?: string;
  };
};

type RoomEvent = Record<string, never>;

export const {
  suspense: {
    RoomProvider,
    useRoom,
    useMyPresence,
    useStorage,
    useMutation,
    useOthers,
    useSelf,
    useStatus,
  },
} = createRoomContext<Presence, Storage, UserMeta, RoomEvent>(client);
