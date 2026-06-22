"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGoonStore, type Server, type Member } from "@/store/nexusStore";
import { SettingsModal } from "@/components/SettingsModal";
import {
  Hash,
  LayoutTemplate,
  Users,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
  Search,
  Bell,
  Pin,
  Crown,
  Shield,
  Compass,
  Zap,
} from "lucide-react";

// ─── Server accent colours ─────────────────────────────────────────────────────
const SERVER_ACCENTS: Record<string, string> = {
  "rizz-hq":   "#EF4444",
  "sigma-lab": "#22C55E",
  "the-void":  "#A855F7",
  "my-space":  "#F59E0B",
};
function serverAccent(id: string) {
  return SERVER_ACCENTS[id] ?? "#A855F7";
}

// ─── Main layout ──────────────────────────────────────────────────────────────
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname  = usePathname();
  const [membersSidebarOpen, setMembersSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const segs            = pathname.split("/").filter(Boolean);
  const activeServerId  = segs[1] || "rizz-hq";
  const activeChannelType = segs[2];
  const activeChannelId   = segs[3];

  const { servers, channels, members, currentUser, setCurrentUser } = useGoonStore();
  const currentServer  = servers.find((s) => s.id === activeServerId) ?? servers[0];
  const serverChannels = channels[activeServerId] ?? [];
  const serverMembers  = members[activeServerId]  ?? [];
  const textChannels   = serverChannels.filter((c) => c.type === "text");
  const canvasChannels = serverChannels.filter((c) => c.type === "canvas");
  const isCanvasActive = activeChannelType === "canvas";
  const accent         = serverAccent(activeServerId);

  const handleLogout = () => {
    setCurrentUser(null);
    window.location.href = "/login";
  };

  // ─── Server icon pill ───────────────────────────────────────────────────────
  const ServerPill = ({ server }: { server: Server }) => {
    const isActive = server.id === activeServerId;
    const col      = serverAccent(server.id);
    return (
      <div className="relative group flex items-center w-full justify-center">
        {/* Active bar */}
        <div
          className="absolute left-0 rounded-r-full transition-all duration-300"
          style={{
            width:           "3px",
            height:          isActive ? "36px" : "0px",
            backgroundColor: col,
            opacity:         isActive ? 1 : 0,
          }}
        />
        <Link
          href={`/app/${server.id}`}
          title={server.name}
          className="flex items-center justify-center text-xl font-black shrink-0 transition-all duration-200 overflow-hidden"
          style={{
            width:           "48px",
            height:          "48px",
            borderRadius:    isActive ? "14px" : "50%",
            background:      isActive ? `${col}22` : "rgba(255,255,255,0.05)",
            border:          `1.5px solid ${isActive ? col + "60" : "rgba(255,255,255,0.06)"}`,
            boxShadow:       isActive ? `0 0 16px ${col}30` : "none",
          }}
          onMouseEnter={(e) => {
            if (!isActive) (e.currentTarget as HTMLElement).style.borderRadius = "14px";
          }}
          onMouseLeave={(e) => {
            if (!isActive) (e.currentTarget as HTMLElement).style.borderRadius = "50%";
          }}
        >
          {server.icon.startsWith("data:image/") || server.icon.startsWith("http") || server.icon.startsWith("/") ? (
            <img 
              src={server.icon} 
              alt={server.name} 
              className="w-full h-full object-cover" 
              style={{ borderRadius: "inherit" }} 
            />
          ) : (
            server.icon
          )}
        </Link>
        {/* Tooltip */}
        <div
          className="absolute left-[60px] z-50 px-2.5 py-1.5 text-white text-xs font-semibold whitespace-nowrap rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          style={{
            background:   "rgba(15,17,28,0.95)",
            border:       "1px solid rgba(255,255,255,0.1)",
            boxShadow:    "0 4px 16px rgba(0,0,0,0.4)",
            backdropFilter: "blur(8px)",
          }}
        >
          {server.name}
          <div
            className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-[-45deg]"
            style={{ background: "rgba(15,17,28,0.95)", borderLeft: "1px solid rgba(255,255,255,0.1)", borderTop: "1px solid rgba(255,255,255,0.1)" }}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      className="h-screen w-screen flex overflow-hidden text-sm"
      style={{ background: "var(--bg-base)", color: "var(--text-primary)", fontFamily: "var(--font-sans)" }}
    >

      {/* ════ PANE 1 — SERVER RAIL (72px) ════════════════════════════════════ */}
      <nav
        className="flex flex-col items-center py-3 gap-2 shrink-0 overflow-y-auto custom-scrollbar"
        style={{
          width:      "72px",
          background: "var(--bg-rail)",
          zIndex:     "var(--z-rail)",
        }}
      >
        {/* Home button */}
        <Link
          href="/app"
          id="nav-home"
          className="flex items-center justify-center shrink-0 transition-all duration-200"
          title="Home"
          style={{
            width: "48px", height: "48px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.05)",
            border: "1.5px solid rgba(255,255,255,0.06)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderRadius = "14px";
            (e.currentTarget as HTMLElement).style.background = "rgba(124,58,237,0.25)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(124,58,237,0.4)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderRadius = "50%";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
          }}
        >
          <Zap size={18} style={{ color: "#A855F7" }} />
        </Link>

        <div className="w-8 h-px shrink-0" style={{ background: "rgba(255,255,255,0.06)" }} />

        {/* Server list */}
        <div className="flex flex-col items-center gap-2.5 flex-1 w-full px-3">
          {servers.map((s) => <ServerPill key={s.id} server={s} />)}
        </div>

        <div className="w-8 h-px shrink-0" style={{ background: "rgba(255,255,255,0.06)" }} />

        {/* Add server */}
        <button
          id="add-server"
          className="flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer"
          title="Add a server"
          style={{
            width: "48px", height: "48px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
            border: "1.5px dashed rgba(255,255,255,0.1)",
            color: "var(--text-muted)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderRadius = "14px";
            (e.currentTarget as HTMLElement).style.background = "rgba(34,197,94,0.12)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(34,197,94,0.4)";
            (e.currentTarget as HTMLElement).style.color = "#22C55E";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderRadius = "50%";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
          }}
        >
          <Plus size={18} />
        </button>

        {/* Discover */}
        <button
          id="discover-servers"
          className="flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer"
          title="Discover servers"
          style={{
            width: "48px", height: "48px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
            border: "1.5px solid rgba(255,255,255,0.06)",
            color: "var(--text-muted)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderRadius = "14px";
            (e.currentTarget as HTMLElement).style.background = "rgba(124,58,237,0.12)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(124,58,237,0.3)";
            (e.currentTarget as HTMLElement).style.color = "#A855F7";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderRadius = "50%";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
          }}
        >
          <Compass size={16} />
        </button>
      </nav>

      {/* ════ PANE 2 — CHANNEL LIST (240px) ══════════════════════════════════ */}
      <section
        className="flex flex-col shrink-0"
        style={{
          width:        "240px",
          background:   "rgba(11, 13, 21, 0.95)",
          borderRight:  "1px solid rgba(255,255,255,0.05)",
          zIndex:       "var(--z-sidebar)",
        }}
      >
        {/* Server name header */}
        <div
          className="h-12 px-4 flex items-center justify-between cursor-pointer transition-colors select-none shrink-0"
          style={{ borderBottom: `1px solid rgba(255,255,255,0.06)` }}
          role="button"
          aria-haspopup="true"
          onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"}
          onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
        >
          <span
            className="font-bold text-sm truncate"
            style={{ color: accent, fontFamily: "var(--font-display)" }}
          >
            {currentServer.name}
          </span>
          <ChevronDown size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        </div>

        {/* Search bar */}
        <div className="px-3 py-2 shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          <div
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.05)" }}
            role="search"
            onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)"}
            onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"}
          >
            <Search size={11} style={{ color: "var(--text-muted)" }} />
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>Find a channel…</span>
          </div>
        </div>

        {/* Channel list */}
        <div className="flex-1 overflow-y-auto px-2 py-3 flex flex-col gap-4 custom-scrollbar">

          {/* TEXT CHANNELS */}
          {textChannels.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-1.5 py-1 group">
                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                  Chat
                </span>
                <button
                  id="add-text-channel"
                  className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-sm p-0.5"
                  style={{ color: "var(--text-muted)" }}
                  title="Add channel"
                  aria-label="Add text channel"
                  onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
                  onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
                >
                  <Plus size={13} />
                </button>
              </div>
              <div className="flex flex-col gap-0.5">
                {textChannels.map((ch) => {
                  const isActive = ch.id === activeChannelId;
                  return (
                    <Link
                      key={ch.id}
                      id={`channel-${ch.id}`}
                      href={`/app/${activeServerId}/text/${ch.id}`}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                      style={{
                        background: isActive ? `${accent}18` : "transparent",
                        color:      isActive ? "#fff" : "var(--text-secondary)",
                        borderLeft: isActive ? `2px solid ${accent}` : "2px solid transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                          (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.background = "transparent";
                          (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                        }
                      }}
                    >
                      <Hash size={13} style={{ opacity: isActive ? 1 : 0.6, flexShrink: 0, color: isActive ? accent : "inherit" }} />
                      <span className="truncate">{ch.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* CANVAS / MOODBOARD CHANNELS */}
          {canvasChannels.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-1.5 py-1 group">
                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                  Moodboards
                </span>
                <button
                  id="add-canvas-channel"
                  className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-sm p-0.5"
                  style={{ color: "var(--text-muted)" }}
                  title="Add moodboard"
                  aria-label="Add canvas channel"
                  onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
                  onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
                >
                  <Plus size={13} />
                </button>
              </div>
              <div className="flex flex-col gap-0.5">
                {canvasChannels.map((ch) => {
                  const isActive = ch.id === activeChannelId;
                  return (
                    <Link
                      key={ch.id}
                      id={`channel-${ch.id}`}
                      href={`/app/${activeServerId}/canvas/${ch.id}`}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                      style={{
                        background: isActive ? `${accent}18` : "transparent",
                        color:      isActive ? "#fff" : "var(--text-secondary)",
                        borderLeft: isActive ? `2px solid ${accent}` : "2px solid transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                          (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.background = "transparent";
                          (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                        }
                      }}
                    >
                      <LayoutTemplate size={12} style={{ opacity: isActive ? 1 : 0.6, flexShrink: 0, color: isActive ? accent : "inherit" }} />
                      <span className="truncate">{ch.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* User profile bar */}
        {currentUser && (
          <div
            className="px-3 py-2.5 flex items-center justify-between shrink-0"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(7,9,16,0.6)" }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{
                    background: currentUser.color,
                    boxShadow: `0 0 0 2px rgba(7,9,16,1), 0 0 0 3.5px ${currentUser.color}60`,
                  }}
                >
                  {currentUser.username.slice(0, 2).toUpperCase()}
                </div>
                {/* Online dot */}
                <div
                  className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
                  style={{ background: "var(--status-online)", border: "2px solid var(--bg-rail)" }}
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate">{currentUser.username}</span>
                <span className="text-[9px] font-medium" style={{ color: "var(--status-online)" }}>● online</span>
              </div>
            </div>

            {/* Action icons */}
            <div className="flex items-center gap-0.5">
              <button
                id="btn-notif"
                className="p-1.5 rounded-md cursor-pointer transition-all duration-150"
                title="Notifications"
                aria-label="Notifications"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }}
              >
                <Bell size={14} />
              </button>
              
              <button
                id="btn-settings"
                onClick={() => setIsSettingsOpen(true)}
                className="p-1.5 rounded-md cursor-pointer transition-all duration-150"
                title="Settings"
                aria-label="Settings"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }}
              >
                <Settings size={14} />
              </button>
              <button
                id="btn-logout"
                onClick={handleLogout}
                className="p-1.5 rounded-md cursor-pointer transition-all duration-150"
                title="Sign out"
                aria-label="Sign out"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(237,66,69,0.12)";
                  (e.currentTarget as HTMLElement).style.color = "#F87171";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }}
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ════ PANE 3 — MAIN CONTENT ════════════════════════════════════════════ */}
      <main className="flex-1 flex flex-col relative overflow-hidden min-w-0" style={{ background: "var(--bg-base)" }}>

        {/* Channel topbar */}
        {activeChannelId && (
          <div
            className="h-12 px-4 flex items-center justify-between shrink-0"
            style={{
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              background:   "rgba(11,13,21,0.8)",
              backdropFilter: "blur(12px)",
              zIndex:       "var(--z-topbar)",
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {isCanvasActive
                ? <LayoutTemplate size={15} style={{ color: accent, flexShrink: 0 }} />
                : <Hash size={15} style={{ color: accent, flexShrink: 0 }} />
              }
              <span
                className="font-bold text-white text-sm truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {serverChannels.find((c) => c.id === activeChannelId)?.name ?? activeChannelId}
              </span>
              <span className="hidden sm:block text-xs ml-2 pl-3 truncate" style={{ color: "var(--text-muted)", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
                {serverChannels.find((c) => c.id === activeChannelId)?.description}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                id="btn-pinned"
                className="p-2 rounded-lg cursor-pointer transition-all duration-150"
                title="Pinned messages"
                aria-label="Pinned messages"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }}
              >
                <Pin size={14} />
              </button>

              <button
                id="btn-members"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-pointer text-xs font-semibold transition-all duration-150"
                onClick={() => setMembersSidebarOpen((v) => !v)}
                title="Toggle members list"
                aria-label="Toggle members list"
                aria-pressed={membersSidebarOpen}
                style={{
                  background: membersSidebarOpen ? `${accent}18` : "transparent",
                  color:      membersSidebarOpen ? accent : "var(--text-muted)",
                  border:     membersSidebarOpen ? `1px solid ${accent}30` : "1px solid transparent",
                }}
                onMouseEnter={(e) => {
                  if (!membersSidebarOpen) {
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
                    (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!membersSidebarOpen) {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                  }
                }}
              >
                <Users size={14} />
                <span className="hidden sm:inline">{serverMembers.length}</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-hidden">{children}</div>
      </main>

      {/* ════ PANE 4 — MEMBERS SIDEBAR (collapsible) ═══════════════════════════ */}
      {membersSidebarOpen && activeChannelId && (
        <aside
          className="flex flex-col shrink-0 overflow-hidden"
          style={{
            width:          "224px",
            background:     "rgba(11,13,21,0.9)",
            borderLeft:     "1px solid rgba(255,255,255,0.05)",
            animation:      "slide-in-right 0.2s ease-out",
          }}
        >
          <div
            className="h-12 px-4 flex items-center shrink-0"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Members — {serverMembers.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-0.5 custom-scrollbar">
            {(["online", "idle", "offline"] as const).map((status) => {
              const statusMembers = serverMembers.filter((m) => m.status === status);
              if (!statusMembers.length) return null;
              return (
                <React.Fragment key={status}>
                  <div className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 mt-1" style={{ color: "var(--text-muted)" }}>
                    {status} — {statusMembers.length}
                  </div>
                  {statusMembers.map((member) => (
                    <MemberRow key={member.id} member={member} />
                  ))}
                </React.Fragment>
              );
            })}
          </div>
        </aside>
      )}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        activeServerId={activeServerId} 
      />
    </div>
  );
}

// ─── Member row ───────────────────────────────────────────────────────────────
function MemberRow({ member }: { member: Member }) {
  const statusColor: Record<string, string> = {
    online: "var(--status-online)",
    idle:   "var(--status-idle)",
    offline:"var(--status-offline)",
  };

  return (
    <div
      className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer transition-all duration-150 group"
      style={{ color: member.status === "offline" ? "var(--text-muted)" : "var(--text-secondary)" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
        (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "transparent";
        (e.currentTarget as HTMLElement).style.color = member.status === "offline" ? "var(--text-muted)" : "var(--text-secondary)";
      }}
    >
      {/* Avatar */}
      <div className="relative shrink-0">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
          style={{
            background: member.color,
            opacity:    member.status === "offline" ? 0.5 : 1,
          }}
        >
          {member.username.slice(0, 2).toUpperCase()}
        </div>
        <div
          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
          style={{ background: statusColor[member.status], border: "2px solid rgb(11,13,21)" }}
        />
      </div>

      {/* Info */}
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-semibold truncate">{member.username}</span>
          {member.role === "admin" && <Crown size={9} style={{ color: "var(--status-idle)", flexShrink: 0 }} aria-label="Admin" />}
          {member.role === "mod"   && <Shield size={9} style={{ color: "#818CF8", flexShrink: 0 }} aria-label="Moderator" />}
        </div>
        {member.activity && member.status !== "offline" && (
          <span className="text-[9px] truncate" style={{ color: "var(--text-muted)" }}>{member.activity}</span>
        )}
      </div>
    </div>
  );
}
