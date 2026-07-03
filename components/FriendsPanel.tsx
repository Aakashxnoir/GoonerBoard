"use client";

import React, { useState } from "react";
import { useGoonStore, type RelationshipType } from "@/store/nexusStore";
import { UserPlus, Users, Clock, CheckCheck, X, MessageSquare, UserMinus } from "lucide-react";
import { useRouter } from "next/navigation";

type FriendTab = "all" | "pending" | "add";

const STATUS_COLORS: Record<string, string> = {
  online:  "var(--status-online)",
  idle:    "var(--status-idle)",
  offline: "var(--status-offline)",
};

// Fake presence for friends — real impl hooks into Supabase Realtime
const ONLINE_FRIENDS = new Set(["giga_dev", "sigmaboy_99"]);

export function FriendsPanel() {
  const router = useRouter();
  const { relationships, sendFriendRequest, acceptFriendRequest, removeFriend, openDm, currentUser } = useGoonStore();
  const [activeTab, setActiveTab] = useState<FriendTab>("all");
  const [addInput, setAddInput]   = useState("");
  const [addMsg, setAddMsg]       = useState<{ text: string; ok: boolean } | null>(null);

  const myRelationships = relationships.filter((r) => r.userId === (currentUser?.username ?? ""));

  const friends      = myRelationships.filter((r) => r.type === "friend");
  const pendingIn    = myRelationships.filter((r) => r.type === "pending_in");
  const pendingOut   = myRelationships.filter((r) => r.type === "pending_out");
  const pendingAll   = [...pendingIn, ...pendingOut];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addInput.trim()) return;
    sendFriendRequest(addInput.trim());
    setAddMsg({ text: `Friend request sent to ${addInput.trim()}!`, ok: true });
    setAddInput("");
    setTimeout(() => setAddMsg(null), 3000);
  };

  const handleDm = (targetUsername: string) => {
    if (!currentUser) return;
    const dmId = openDm(targetUsername, currentUser.username);
    router.push(`/dm/${dmId}`);
  };

  const tabs: { id: FriendTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "all",     label: "All Friends",  icon: <Users size={13} />,    count: friends.length },
    { id: "pending", label: "Pending",      icon: <Clock size={13} />,    count: pendingAll.length },
    { id: "add",     label: "Add Friend",   icon: <UserPlus size={13} />  },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: "var(--bg-base)" }}>
      {/* Tab bar */}
      <div
        className="h-12 px-4 flex items-center gap-1 shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(11,13,21,0.8)" }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer"
              style={{
                background: isActive ? "rgba(168,85,247,0.18)" : "transparent",
                color:      isActive ? "#A855F7" : "var(--text-muted)",
                border:     isActive ? "1px solid rgba(168,85,247,0.3)" : "1px solid transparent",
              }}
              onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
              onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              {tab.icon}
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px] font-black"
                  style={{
                    background: tab.id === "pending" ? "rgba(239,68,68,0.20)" : "rgba(168,85,247,0.20)",
                    color:      tab.id === "pending" ? "#EF4444" : "#A855F7",
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">

        {/* ── All Friends ── */}
        {activeTab === "all" && (
          <div className="flex flex-col gap-1">
            {friends.length === 0 ? (
              <EmptyState icon={<Users size={32} />} title="No friends yet" desc="Add some people with the Add Friend tab." />
            ) : (
              <>
                <div className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 px-1">
                  Friends — {friends.length}
                </div>
                {friends.map((rel) => {
                  const isOnline = ONLINE_FRIENDS.has(rel.targetUsername);
                  return (
                    <FriendRow
                      key={rel.targetUsername}
                      username={rel.targetUsername}
                      status={isOnline ? "online" : "offline"}
                      actions={[
                        { icon: <MessageSquare size={14} />, label: "Message", onClick: () => handleDm(rel.targetUsername) },
                        { icon: <UserMinus size={14} />,    label: "Unfriend", danger: true, onClick: () => removeFriend(rel.targetUsername) },
                      ]}
                    />
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ── Pending ── */}
        {activeTab === "pending" && (
          <div className="flex flex-col gap-4">
            {pendingAll.length === 0 ? (
              <EmptyState icon={<Clock size={32} />} title="No pending requests" desc="When someone sends you a friend request, it'll show here." />
            ) : (
              <>
                {pendingIn.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 px-1">
                      Incoming — {pendingIn.length}
                    </div>
                    {pendingIn.map((rel) => (
                      <FriendRow
                        key={rel.targetUsername}
                        username={rel.targetUsername}
                        status="offline"
                        badge="Incoming"
                        badgeColor="#22C55E"
                        actions={[
                          { icon: <CheckCheck size={14} />, label: "Accept",  onClick: () => acceptFriendRequest(rel.targetUsername) },
                          { icon: <X size={14} />,           label: "Decline", danger: true, onClick: () => removeFriend(rel.targetUsername) },
                        ]}
                      />
                    ))}
                  </div>
                )}
                {pendingOut.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 px-1">
                      Sent — {pendingOut.length}
                    </div>
                    {pendingOut.map((rel) => (
                      <FriendRow
                        key={rel.targetUsername}
                        username={rel.targetUsername}
                        status="offline"
                        badge="Pending"
                        badgeColor="#F59E0B"
                        actions={[
                          { icon: <X size={14} />, label: "Cancel", danger: true, onClick: () => removeFriend(rel.targetUsername) },
                        ]}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Add Friend ── */}
        {activeTab === "add" && (
          <div className="flex flex-col gap-6 max-w-lg">
            <div>
              <h3 className="text-lg font-bold text-white mb-1" style={{ fontFamily: "var(--font-display)" }}>Add a Friend</h3>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Enter their username exactly as it appears in their profile.
              </p>
            </div>

            <form onSubmit={handleAdd} className="flex flex-col gap-3">
              <div
                className="flex items-center gap-1 rounded-xl overflow-hidden"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)" }}
              >
                <input
                  type="text"
                  value={addInput}
                  onChange={(e) => setAddInput(e.target.value)}
                  className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none"
                  placeholder="Username e.g. giga_dev"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!addInput.trim()}
                  className="px-4 py-2.5 rounded-lg text-xs font-bold text-white mr-1.5 transition-all cursor-pointer disabled:opacity-30"
                  style={{ background: "rgba(168,85,247,0.25)", border: "1px solid rgba(168,85,247,0.4)", color: "#A855F7" }}
                  onMouseEnter={(e) => { if (addInput.trim()) (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.4)"; }}
                  onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.25)"}
                >
                  Send
                </button>
              </div>
              {addMsg && (
                <p
                  className="text-xs px-3 py-2 rounded-lg"
                  style={{
                    background: addMsg.ok ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
                    color:      addMsg.ok ? "#22C55E" : "#EF4444",
                    border:     `1px solid ${addMsg.ok ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`,
                  }}
                >
                  {addMsg.text}
                </p>
              )}
            </form>

            <div className="p-4 rounded-xl text-xs space-y-1" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <p className="font-semibold text-white/60">How it works</p>
              <p className="text-white/30">Friend requests are stored locally until Supabase sync goes live. When accepted, both users can DM each other directly.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function FriendRow({
  username,
  status,
  badge,
  badgeColor,
  actions,
}: {
  username: string;
  status: "online" | "idle" | "offline";
  badge?: string;
  badgeColor?: string;
  actions: { icon: React.ReactNode; label: string; danger?: boolean; onClick: () => void }[];
}) {
  return (
    <div
      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 cursor-default"
      style={{ border: "1px solid transparent" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "transparent";
        (e.currentTarget as HTMLElement).style.borderColor = "transparent";
      }}
    >
      {/* Avatar */}
      <div className="relative shrink-0">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ background: "#A855F7", opacity: status === "offline" ? 0.5 : 1 }}
        >
          {username.slice(0, 2).toUpperCase()}
        </div>
        <div
          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full"
          style={{ background: STATUS_COLORS[status], border: "2px solid var(--bg-base)" }}
        />
      </div>

      {/* Name + status */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">{username}</span>
          {badge && (
            <span
              className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full"
              style={{ background: `${badgeColor}20`, color: badgeColor }}
            >
              {badge}
            </span>
          )}
        </div>
        <span className="text-[10px] capitalize" style={{ color: STATUS_COLORS[status] }}>
          {status === "online" ? "● Online" : status === "idle" ? "◑ Idle" : "○ Offline"}
        </span>
      </div>

      {/* Actions — shown on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {actions.map((action, i) => (
          <button
            key={i}
            onClick={action.onClick}
            title={action.label}
            className="p-2 rounded-lg transition-all cursor-pointer"
            style={{ color: action.danger ? "#EF4444" : "var(--text-muted)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = action.danger ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.07)";
              (e.currentTarget as HTMLElement).style.color = action.danger ? "#EF4444" : "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = action.danger ? "#EF4444" : "var(--text-muted)";
            }}
          >
            {action.icon}
          </button>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 text-center py-16">
      <div className="text-white/10">{icon}</div>
      <div>
        <div className="font-bold text-white/40 text-base">{title}</div>
        <div className="text-sm mt-1 max-w-xs" style={{ color: "var(--text-muted)" }}>{desc}</div>
      </div>
    </div>
  );
}
