"use client";

import React, { useState } from "react";
import { X, Copy, CheckCheck, Link2 } from "lucide-react";
import { useGoonStore } from "@/store/nexusStore";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
}

export function InviteModal({ isOpen, onClose, serverId }: Props) {
  const servers = useGoonStore((s) => s.servers);
  const server  = servers.find((s) => s.id === serverId);
  const [copied, setCopied] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");

  if (!isOpen || !server) return null;

  const inviteLink = `https://goonerboard.app/invite/${server.inviteCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const el = document.createElement("textarea");
      el.value = inviteLink;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) { setJoinError("Enter an invite code."); return; }
    // Stub: in production this hits POST /servers/{inviteCode}/join
    setJoinError("Invite system is currently in Supabase-pending mode.");
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        style={{
          background: "rgba(15,17,28,0.97)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
        }}
      >
        {/* Header */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
            <Link2 size={14} style={{ color: "#A855F7" }} />
            <h2 className="text-sm font-bold text-white tracking-wide">Invite People</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 text-white/50 hover:text-white transition-colors cursor-pointer">
            <X size={15} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Server badge */}
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.15)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: "rgba(168,85,247,0.2)" }}>
              {server.icon}
            </div>
            <div>
              <div className="text-sm font-bold text-white">{server.name}</div>
              <div className="text-[10px] text-white/40">Invite code: <span className="font-mono font-bold text-purple-400">{server.inviteCode}</span></div>
            </div>
          </div>

          {/* Share link */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Server Invite Link</label>
            <div className="flex items-center gap-2">
              <div
                className="flex-1 px-3 py-2 rounded-xl text-xs font-mono truncate"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-secondary)" }}
              >
                {inviteLink}
              </div>
              <button
                onClick={handleCopy}
                className="shrink-0 px-3 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
                style={{
                  background: copied ? "rgba(34,197,94,0.20)" : "rgba(168,85,247,0.20)",
                  border: `1px solid ${copied ? "rgba(34,197,94,0.4)" : "rgba(168,85,247,0.4)"}`,
                  color: copied ? "#22C55E" : "#A855F7",
                }}
              >
                {copied ? <><CheckCheck size={12} />Copied!</> : <><Copy size={12} />Copy</>}
              </button>
            </div>
            <p className="text-[10px] text-white/30">Your invite link expires in 7 days.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
            <span className="text-[10px] text-white/30 uppercase tracking-widest">or join via code</span>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
          </div>

          {/* Join by code */}
          <form onSubmit={handleJoin} className="flex flex-col gap-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => { setJoinCode(e.target.value.toUpperCase()); setJoinError(""); }}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-mono text-white placeholder-white/20 focus:outline-none focus:border-purple-500/60 transition-all tracking-widest"
                placeholder="XXXXXX"
                maxLength={8}
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer"
                style={{ background: "rgba(168,85,247,0.20)", border: "1px solid rgba(168,85,247,0.4)", color: "#A855F7" }}
              >
                Join
              </button>
            </div>
            {joinError && <p className="text-[10px] text-amber-400">{joinError}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
