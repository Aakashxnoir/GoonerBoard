"use client";

import React, { useState } from "react";
import { X, Plus, Hash, Volume2 } from "lucide-react";
import { useGoonStore, type Server, type Channel } from "@/store/nexusStore";
import { useRouter } from "next/navigation";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const EMOJIS = ["🚀", "🔥", "⚡", "🎯", "🧠", "💎", "🌊", "🎮", "🛸", "🦾", "🌌", "⚗️"];

export function CreateServerModal({ isOpen, onClose }: Props) {
  const router  = useRouter();
  const addServer = useGoonStore((s) => s.addServer);

  const [step, setStep]         = useState<"template" | "config">("template");
  const [name, setName]         = useState("");
  const [selectedEmoji, setEmoji] = useState("🚀");
  const [error, setError]       = useState("");

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Server name can't be empty."); return; }

    const id = name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const uniqueId = `${id}-${Math.random().toString(36).slice(2, 6)}`;

    const server: Server = {
      id: uniqueId,
      name: name.trim().toUpperCase(),
      icon: selectedEmoji,
      color: "purple",
      description: "A fresh new space.",
      inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
    };

    const defaultChannels: Channel[] = [
      { id: `${uniqueId}-general`, serverId: uniqueId, name: "general",      type: "text",   description: "General chat",  position: 0 },
      { id: `${uniqueId}-voice`,   serverId: uniqueId, name: "General Voice", type: "voice",  description: "Voice room",    position: 1 },
      { id: `${uniqueId}-canvas`,  serverId: uniqueId, name: "moodboard",    type: "canvas", description: "Your canvas",   position: 2 },
    ];

    addServer(server, defaultChannels);
    setName("");
    setEmoji("🚀");
    setStep("template");
    onClose();
    router.push(`/chat/${uniqueId}`);
  };

  const handleReset = () => { setStep("template"); setName(""); setError(""); };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: "rgba(15,17,28,0.97)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
        }}
      >
        {/* Header */}
        <div className="h-14 px-6 flex items-center justify-between border-b border-white/5">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
            {step === "template" ? "Create a Server" : "Customize Your Server"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 text-white/50 hover:text-white transition-colors cursor-pointer">
            <X size={15} />
          </button>
        </div>

        {step === "template" ? (
          <div className="p-6 flex flex-col gap-3">
            <p className="text-xs text-white/50 mb-2">Your server is where you and your people hang out. Make yours and start talking.</p>
            {[
              { label: "Create My Own",    desc: "Start from scratch",            icon: <Plus size={18} /> },
              { label: "Gaming Server",    desc: "With voice + text channels",     icon: "🎮" },
              { label: "Study Group",      desc: "Focused grind environment",       icon: "📚" },
              { label: "Creative Studio",  desc: "Moodboards and canvas flows",     icon: "🎨" },
            ].map((t) => (
              <button
                key={t.label}
                onClick={() => setStep("config")}
                className="w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-150 text-left cursor-pointer group"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.10)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.3)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)"; }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ background: "rgba(168,85,247,0.15)" }}>
                  {t.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white">{t.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{t.desc}</div>
                </div>
                <span className="text-white/30 group-hover:text-white/70 transition-colors">›</span>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleCreate} className="p-6 flex flex-col gap-5">
            {/* Emoji picker */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Server Icon</label>
              <div className="grid grid-cols-6 gap-2">
                {EMOJIS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setEmoji(e)}
                    className="w-full aspect-square rounded-xl flex items-center justify-center text-xl transition-all duration-150 cursor-pointer"
                    style={{
                      background: selectedEmoji === e ? "rgba(168,85,247,0.20)" : "rgba(255,255,255,0.04)",
                      border: `1px solid ${selectedEmoji === e ? "rgba(168,85,247,0.5)" : "rgba(255,255,255,0.06)"}`,
                      boxShadow: selectedEmoji === e ? "0 0 12px rgba(168,85,247,0.2)" : "none",
                    }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Server Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10 transition-all"
                placeholder="My Awesome Server"
                maxLength={30}
                autoFocus
              />
              {error && <p className="text-xs text-red-400">{error}</p>}
            </div>

            {/* Default channels preview */}
            <div className="p-3 rounded-xl text-xs space-y-1.5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/30 mb-2">Auto-created channels</p>
              {[{ icon: <Hash size={11} />, name: "general" }, { icon: <Volume2 size={11} />, name: "General Voice" }].map((ch) => (
                <div key={ch.name} className="flex items-center gap-2 text-white/40">
                  {ch.icon}<span>{ch.name}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-1">
              <button type="button" onClick={handleReset} className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-colors cursor-pointer border border-white/5">
                ← Back
              </button>
              <button type="submit" className="flex-[2] py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-[0_4px_12px_rgba(124,58,237,0.3)] cursor-pointer">
                Create Server
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
