"use client";

import React, { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGoonStore } from "@/store/nexusStore";
import { Send, SmilePlus, ArrowLeft } from "lucide-react";

export default function DmPage() {
  const params   = useParams();
  const router   = useRouter();
  const dmId     = params?.dmId as string;

  const { currentUser, dmChannels, dmMessages, addDmMessage } = useGoonStore();

  const dm = dmChannels.find((d) => d.id === dmId);
  const otherUser = dm
    ? dm.userOneId === currentUser?.username
      ? dm.userTwoId
      : dm.userOneId
    : "Unknown";

  const msgs     = dmMessages[dmId] ?? [];
  const [text, setText]         = useState("");
  const [focused, setFocused]   = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length]);

  if (!currentUser) {
    return null;
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addDmMessage(dmId, currentUser.username, text.trim(), currentUser.color);
    setText("");
  };

  // Group messages
  const grouped = msgs.reduce<Array<{ user: string; color: string; time: string; texts: string[]; id: string }>>((acc, msg) => {
    const prev = acc[acc.length - 1];
    if (prev && prev.user === msg.user) {
      prev.texts.push(msg.text);
    } else {
      acc.push({ user: msg.user, color: msg.color, time: msg.timestamp, texts: [msg.text], id: msg.id });
    }
    return acc;
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: "var(--bg-base)" }}>
      {/* DM topbar */}
      <div
        className="h-12 px-4 flex items-center gap-3 shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(11,13,21,0.8)", backdropFilter: "blur(12px)" }}
      >
        <button
          onClick={() => router.back()}
          className="p-1.5 rounded-lg transition-colors cursor-pointer"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "white"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
        >
          <ArrowLeft size={14} />
        </button>
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
          style={{ background: "#A855F7" }}
        >
          {otherUser.slice(0, 2).toUpperCase()}
        </div>
        <span className="font-bold text-white text-sm">{otherUser}</span>
        <span className="text-xs ml-1 px-2 py-0.5 rounded-full" style={{ background: "rgba(34,197,94,0.12)", color: "#22C55E", fontSize: "10px" }}>● online</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-0.5 custom-scrollbar">
        {grouped.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-16">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black text-white" style={{ background: "#A855F7" }}>
              {otherUser.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-white text-lg">{otherUser}</div>
              <div className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>This is the beginning of your direct message history.</div>
            </div>
          </div>
        )}

        {grouped.map((group) => {
          const isMe = group.user === currentUser.username;
          return (
            <div
              key={group.id}
              className="group flex items-start gap-3 py-1 px-2 rounded-xl transition-all duration-150"
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5"
                style={{ background: group.color, boxShadow: `0 0 0 2px rgba(11,13,21,1), 0 0 0 3px ${group.color}40` }}
              >
                {group.user.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-sm font-semibold" style={{ color: group.color }}>
                    {group.user}
                    {isMe && <span className="ml-1.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full" style={{ background: `${currentUser.color}20`, color: currentUser.color }}>You</span>}
                  </span>
                  <span className="text-[10px]" style={{ color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>{group.time}</span>
                </div>
                {group.texts.map((t, i) => (
                  <p key={i} className="text-sm leading-relaxed break-words" style={{ color: "var(--text-secondary)" }}>{t}</p>
                ))}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 shrink-0">
        <form
          onSubmit={handleSend}
          className="flex items-center gap-1 rounded-xl overflow-hidden transition-all duration-200"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: `1px solid ${focused ? "rgba(168,85,247,0.5)" : "rgba(255,255,255,0.08)"}`,
            boxShadow: focused ? "0 0 0 2px rgba(168,85,247,0.20)" : "none",
          }}
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="flex-1 bg-transparent px-4 py-3.5 text-sm placeholder-[var(--text-muted)] focus:outline-none"
            style={{ color: "var(--text-primary)" }}
            placeholder={`Message ${otherUser}`}
            autoComplete="off"
          />
          <button
            type="button"
            className="p-2.5 cursor-pointer transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
            onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
          >
            <SmilePlus size={16} />
          </button>
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-2.5 mr-1 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
            style={{ color: text.trim() ? "#A855F7" : "var(--text-muted)" }}
            onMouseEnter={(e) => { if (text.trim()) { (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.20)"; (e.currentTarget as HTMLElement).style.borderRadius = "8px"; } }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
