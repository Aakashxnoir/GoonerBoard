"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useGoonStore } from "@/store/nexusStore";
import { Hash, LayoutTemplate, ArrowRight } from "lucide-react";

const SERVER_ACCENTS: Record<string, string> = {
  "rizz-hq":   "#EF4444",
  "sigma-lab": "#22C55E",
  "the-void":  "#A855F7",
  "my-space":  "#F59E0B",
};

export default function ServerPage() {
  const params   = useParams();
  const serverId = (params?.serverId as string) || "rizz-hq";

  const { servers, channels } = useGoonStore();
  const currentServer  = servers.find((s) => s.id === serverId) ?? servers[0];
  const serverChannels = channels[serverId] ?? [];
  const accent         = SERVER_ACCENTS[serverId] ?? "#A855F7";
  const textChannels   = serverChannels.filter((c) => c.type === "text");
  const canvasChannels = serverChannels.filter((c) => c.type === "canvas");

  return (
    <div className="flex-1 h-full overflow-y-auto custom-scrollbar" style={{ background: "var(--bg-base)" }}>

      {/* ── Hero banner ── */}
      <div
        className="relative px-10 py-14 overflow-hidden"
        style={{
          background:   `radial-gradient(ellipse at top left, ${accent}12, transparent 60%)`,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Big watermark icon */}
        <div
          className="absolute right-10 top-1/2 -translate-y-1/2 text-[120px] select-none pointer-events-none"
          style={{ opacity: 0.07, filter: "blur(1px)" }}
        >
          {currentServer.icon.startsWith("data:image/") || currentServer.icon.startsWith("http") || currentServer.icon.startsWith("/") ? (
            <img 
              src={currentServer.icon} 
              alt={currentServer.name} 
              className="w-[120px] h-[120px] object-cover rounded-2xl animate-pulse" 
              style={{ opacity: 0.07 }}
            />
          ) : (
            currentServer.icon
          )}
        </div>

        {/* Glow blob */}
        <div
          className="absolute top-0 left-0 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${accent}18, transparent 70%)`, transform: "translate(-30%, -30%)" }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: accent }} />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em]" style={{ color: accent }}>
              Server online
            </span>
          </div>
          <h1
            className="text-4xl font-bold text-white mb-2 leading-none"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {currentServer.name}
          </h1>
          {currentServer.description && (
            <p className="text-sm max-w-md" style={{ color: "var(--text-secondary)" }}>
              {currentServer.description}
            </p>
          )}
        </div>
      </div>

      {/* ── Channel grid ── */}
      <div className="px-8 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl">

        {/* Chat channels */}
        {textChannels.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Hash size={13} style={{ color: accent }} />
              <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                Chat Channels
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {textChannels.map((ch) => (
                <Link
                  key={ch.id}
                  href={`/chat/${serverId}/text/${ch.id}`}
                  className="group flex items-center justify-between p-4 rounded-xl transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border:     "1px solid rgba(255,255,255,0.07)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
                    (e.currentTarget as HTMLElement).style.borderColor = `${accent}30`;
                    (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 16px rgba(0,0,0,0.2)`;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)";
                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)";
                    (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${accent}15`, border: `1px solid ${accent}25` }}
                    >
                      <Hash size={15} style={{ color: accent }} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{ch.name}</div>
                      {ch.description && (
                        <div className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>{ch.description}</div>
                      )}
                    </div>
                  </div>
                  <ArrowRight size={14} className="transition-transform duration-150 group-hover:translate-x-1" style={{ color: "var(--text-muted)" }} />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Canvas / Moodboard channels */}
        {canvasChannels.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <LayoutTemplate size={13} style={{ color: accent }} />
              <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                Moodboards
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {canvasChannels.map((ch) => (
                <Link
                  key={ch.id}
                  href={`/chat/${serverId}/canvas/${ch.id}`}
                  className="group flex items-center justify-between p-4 rounded-xl transition-all duration-200"
                  style={{
                    background: `linear-gradient(135deg, ${accent}08, rgba(255,255,255,0.02))`,
                    border:     `1px solid ${accent}20`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = `linear-gradient(135deg, ${accent}15, rgba(255,255,255,0.04))`;
                    (e.currentTarget as HTMLElement).style.borderColor = `${accent}45`;
                    (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 20px ${accent}15`;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = `linear-gradient(135deg, ${accent}08, rgba(255,255,255,0.02))`;
                    (e.currentTarget as HTMLElement).style.borderColor = `${accent}20`;
                    (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${accent}20`, border: `1px solid ${accent}40` }}
                    >
                      <LayoutTemplate size={14} style={{ color: accent }} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{ch.name}</div>
                      {ch.description && (
                        <div className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>{ch.description}</div>
                      )}
                    </div>
                  </div>
                  <ArrowRight size={14} className="transition-transform duration-150 group-hover:translate-x-1" style={{ color: accent, opacity: 0.6 }} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
