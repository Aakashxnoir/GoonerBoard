"use client";

import React from "react";
import { Handle, Position } from "@xyflow/react";
import { Trash2 } from "lucide-react";
import { usePathname } from "next/navigation";

const SERVER_ACCENTS: Record<string, string> = {
  "rizz-hq":   "#EF4444",
  "sigma-lab": "#22C55E",
  "the-void":  "#A855F7",
  "my-space":  "#F59E0B",
};

interface NexusNodeWrapperProps {
  id: string;
  title: string;
  onTitleChange: (newTitle: string) => void;
  onDelete: () => void;
  children: React.ReactNode;
  selected?: boolean;
  icon?: React.ReactNode;
}

export const NexusNodeWrapper: React.FC<NexusNodeWrapperProps> = ({
  title,
  onTitleChange,
  onDelete,
  children,
  selected,
  icon,
}) => {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const serverId = segments[1] || "the-void";
  const accent   = SERVER_ACCENTS[serverId] ?? "#A855F7";

  return (
    <div
      className="relative flex flex-col transition-all duration-200 group"
      style={{
        minWidth:       "280px",
        background:     "rgba(15, 17, 28, 0.92)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border:         selected
          ? `1.5px solid ${accent}60`
          : "1.5px solid rgba(255,255,255,0.09)",
        borderRadius:   "16px",
        boxShadow:      selected
          ? `0 0 0 1px ${accent}20, 0 8px 32px rgba(0,0,0,0.5), 0 0 24px ${accent}15`
          : "0 8px 32px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3)",
        overflow:       "hidden",
      }}
    >
      {/* Top accent bar when selected */}
      {selected && (
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: `linear-gradient(90deg, ${accent}, ${accent}00)` }}
        />
      )}

      {/* React Flow Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="transition-all duration-150"
        style={{
          width:        "12px",
          height:       "12px",
          background:   "#A855F7",
          border:       "2px solid rgba(15,17,28,0.9)",
          borderRadius: "50%",
          left:         "-7px",
          boxShadow:    "0 0 8px rgba(168,85,247,0.5)",
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        className="transition-all duration-150"
        style={{
          width:        "12px",
          height:       "12px",
          background:   accent,
          border:       "2px solid rgba(15,17,28,0.9)",
          borderRadius: "50%",
          right:        "-7px",
          boxShadow:    `0 0 8px ${accent}80`,
        }}
      />

      {/* Header — drag handle */}
      <div
        className="flex items-center justify-between px-4 py-3 select-none cursor-grab active:cursor-grabbing"
        style={{
          background:   "rgba(255,255,255,0.04)",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div className="flex items-center gap-2 flex-1 mr-2 min-w-0">
          {icon && (
            <div className="shrink-0" style={{ color: accent }}>
              {icon}
            </div>
          )}
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="bg-transparent border-none text-white text-xs font-semibold focus:outline-none w-full"
            style={{
              fontFamily: "var(--font-display)",
              letterSpacing: "0.02em",
            }}
            placeholder="Untitled Node"
            aria-label="Node title"
          />
        </div>
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all duration-150 cursor-pointer shrink-0"
          title="Delete node"
          aria-label="Delete node"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(237,66,69,0.15)";
            (e.currentTarget as HTMLElement).style.color = "#F87171";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "transparent";
            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
          }}
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Content body */}
      <div className="p-4 flex-1 flex flex-col gap-3" style={{ color: "var(--text-secondary)" }}>
        {children}
      </div>
    </div>
  );
};
