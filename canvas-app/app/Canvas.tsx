"use client";

import { useCallback, useEffect, useRef } from "react";
import { Tldraw, Editor, TLEditorSnapshot, loadSnapshot, getSnapshot, createShapeId, toRichText } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import { useStorage, useMutation } from "../liveblocks.config";
import { VoiceToolbar } from "@/components/VoiceToolbar";

interface Thought {
  topic: string;
  content: string;
  color: any; // tldraw internal color type mapped to our string
}

export function Canvas() {
  const editorRef = useRef<Editor | null>(null);
  const isSyncingFromRemoteRef = useRef(false);

  // Subscribe to Liveblocks stored document
  const tldrawDocument = useStorage((root) => root.tldrawDocument);

  // Write local changes back to Liveblocks
  const persistDocument = useMutation(({ storage }, snapshot: string) => {
    storage.set("tldrawDocument", snapshot);
  }, []);

  // When remote storage changes, load it into the local editor
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !tldrawDocument || isSyncingFromRemoteRef.current) return;
    try {
      const snapshot = JSON.parse(tldrawDocument) as TLEditorSnapshot;
      isSyncingFromRemoteRef.current = true;
      loadSnapshot(editor.store, snapshot);
      setTimeout(() => {
        isSyncingFromRemoteRef.current = false;
      }, 50);
    } catch {
      // Empty or invalid snapshot — skip
    }
  }, [tldrawDocument]);

  const handleMount = useCallback(
    (editor: Editor) => {
      editorRef.current = editor;

      // Load any existing document from Liveblocks on first mount
      if (tldrawDocument) {
        try {
          const snapshot = JSON.parse(tldrawDocument) as TLEditorSnapshot;
          loadSnapshot(editor.store, snapshot);
        } catch {
          // Fresh canvas
        }
      }

      // Listen to user changes and push to Liveblocks
      const unsub = editor.store.listen(
        () => {
          if (isSyncingFromRemoteRef.current) return;
          const snapshot = JSON.stringify(getSnapshot(editor.store));
          persistDocument(snapshot);
        },
        { source: "user", scope: "document" }
      );

      return () => unsub();
    },
    [persistDocument, tldrawDocument]
  );

  const handleAIThoughts = useCallback((thoughts: Thought[]) => {
    const editor = editorRef.current;
    if (!editor) return;

    // Clustering Logic: Group by topic
    const topics: Record<string, Thought[]> = {};
    thoughts.forEach(t => {
      if (!topics[t.topic]) topics[t.topic] = [];
      topics[t.topic].push(t);
    });

    const sessionCenter = editor.getViewportPageBounds().center;
    let topicXIdx = 0;

    Object.entries(topics).forEach(([topicName, topicThoughts]) => {
      const topicX = sessionCenter.x + (topicXIdx * 350) - (Object.keys(topics).length * 175);
      
      // Topic Header (Label)
      editor.createShape({
        type: "text",
        x: topicX,
        y: sessionCenter.y - 150,
        props: {
          richText: toRichText(topicName.toUpperCase()),
          size: "l",
          font: "draw",
        }
      });

      // Sticky Notes for thoughts
      topicThoughts.forEach((thought, thoughtIdx) => {
        editor.createShape({
          id: createShapeId(),
          type: "note",
          x: topicX,
          y: sessionCenter.y + (thoughtIdx * 250),
          props: {
            richText: toRichText(thought.content),
            color: (thought.color || "yellow") as any,
            size: "m",
          }
        });
      });

      topicXIdx++;
    });

    // Zoom to fit the new session
    editor.zoomToFit();
  }, []);

  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <Tldraw onMount={handleMount} />
      <VoiceToolbar onThoughts={handleAIThoughts} />
    </div>
  );
}
