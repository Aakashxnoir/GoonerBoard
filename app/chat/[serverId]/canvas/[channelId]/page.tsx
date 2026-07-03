"use client";

import React from "react";
import { useParams } from "next/navigation";
import { LiveblocksRoomProvider } from "@/lib/liveblocks";
import { NexusCanvas } from "@/components/nexus/NexusCanvas";
import { useGoonStore } from "@/store/nexusStore";
import { LayoutTemplate } from "lucide-react";

export default function CanvasChannelPage() {
  const params = useParams();
  const serverId  = (params?.serverId  as string) || "rizz-hq";
  const channelId = (params?.channelId as string) || "rizz-moodboard";

  const { channels } = useGoonStore();
  const currentChannel = channels[serverId]?.find((c) => c.id === channelId) ?? {
    id: channelId, name: "moodboard", serverId, type: "canvas" as const, description: "",
  };

  const SERVER_ACCENTS: Record<string, string> = {
    "rizz-hq":   "#EF4444",
    "sigma-lab": "#22C55E",
    "the-void":  "#A855F7",
    "my-space":  "#F59E0B",
  };
  const color = SERVER_ACCENTS[serverId] ?? "#A855F7";

  return (
    <LiveblocksRoomProvider id={channelId}>
      <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: "var(--bg-base)" }}>
        {/* Sub-header for canvas-specific info */}
        <div
          className="h-9 px-4 flex items-center gap-3 shrink-0"
          style={{
            borderBottom:   "1px solid rgba(255,255,255,0.05)",
            background:     "rgba(11,13,21,0.8)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
            <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color }}>
              Live Canvas
            </span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.1)" }}>|</div>
          <span className="text-[9px] font-medium" style={{ color: "var(--text-muted)" }}>
            {currentChannel.description || "Spatial moodboard workspace"}
          </span>
          <div className="ml-auto flex items-center gap-2 text-[9px] font-semibold" style={{ color: "var(--text-muted)" }}>
            <LayoutTemplate size={9} style={{ color }} />
            {channelId}
          </div>
        </div>

        {/* Spatial Canvas */}
        <div className="flex-1 w-full relative">
          <NexusCanvas />
        </div>
      </div>
    </LiveblocksRoomProvider>
  );
}
