"use client";

import React, { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import { useGoonStore } from "@/store/nexusStore";
import { Send, SmilePlus, AtSign, PaperclipIcon, Hash } from "lucide-react";

const botUsers = [
  { name: "giga_dev",    color: "#22C55E" },
  { name: "sigmaboy_99", color: "#F59E0B" },
  { name: "looksmaxxer", color: "#A855F7" },
  { name: "void_walker", color: "#6366F1" },
];

const botReplies = [
  "based", "fr fr no cap", "💀", "bro really said that",
  "on god", "sheesh", "ngl that slaps", "W move", "ratio + L",
  "actual behavior", "respectfully, skill issue",
  "let him cook", "bruh", "LMAO", "cope harder",
  "no way bro actually said this 😭", "real talk though",
];

const SERVER_ACCENTS: Record<string, string> = {
  "rizz-hq":   "#EF4444",
  "sigma-lab": "#22C55E",
  "the-void":  "#A855F7",
  "my-space":  "#F59E0B",
};

export default function TextChannelPage() {
  const params    = useParams();
  const serverId  = (params?.serverId  as string) || "rizz-hq";
  const channelId = (params?.channelId as string) || "rizz-general";

  const { channels, messages, addMessage, currentUser } = useGoonStore();
  const currentChannel = channels[serverId]?.find((c) => c.id === channelId) ?? {
    id: channelId, name: "general", serverId, type: "text" as const, description: "",
  };

  const channelMessages = messages[channelId] ?? [];
  const [inputText, setInputText]   = useState("");
  const [isTyping, setIsTyping]     = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const accent     = SERVER_ACCENTS[serverId] ?? "#A855F7";

  // Smooth scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [channelMessages.length, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentUser) return;

    addMessage(channelId, currentUser.username, inputText.trim(), currentUser.color);
    setInputText("");

    // Show typing indicator then bot reply
    setIsTyping(true);
    const delay = 900 + Math.random() * 700;
    setTimeout(() => {
      setIsTyping(false);
      const bot   = botUsers[Math.floor(Math.random() * botUsers.length)];
      const reply = botReplies[Math.floor(Math.random() * botReplies.length)];
      addMessage(channelId, bot.name, reply, bot.color);
    }, delay);
  };

  // Group consecutive messages from same author
  const grouped = channelMessages.reduce<Array<{
    user: string; color: string; time: string; texts: string[]; id: string;
  }>>((acc, msg) => {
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

      {/* ── Messages feed ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-0.5 custom-scrollbar">

        {/* Empty state */}
        {grouped.length === 0 && !isTyping && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-16">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: `${accent}15`, border: `1px solid ${accent}30` }}
            >
              <Hash size={28} style={{ color: accent }} />
            </div>
            <div>
              <div className="font-bold text-white text-xl" style={{ fontFamily: "var(--font-display)" }}>
                #{currentChannel.name}
              </div>
              <div className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                {currentChannel.description || "This is the beginning of the channel. Say hi! 👋"}
              </div>
            </div>
          </div>
        )}

        {/* Message groups */}
        {grouped.map((group) => {
          const isMe = group.user === currentUser?.username;
          return (
            <div
              key={group.id}
              className="group flex items-start gap-3 py-1 px-2 rounded-xl transition-all duration-150 msg-enter"
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
            >
              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5"
                style={{
                  background: group.color,
                  boxShadow:  `0 0 0 2px rgba(11,13,21,1), 0 0 0 3px ${group.color}40`,
                  opacity:    1,
                }}
                aria-label={`${group.user}'s avatar`}
              >
                {group.user.slice(0, 2).toUpperCase()}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: isMe ? (currentUser?.color ?? group.color) : group.color }}
                  >
                    {group.user}
                    {isMe && (
                      <span className="ml-1.5 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full"
                        style={{ background: `${currentUser?.color}20`, color: currentUser?.color }}>
                        You
                      </span>
                    )}
                  </span>
                  <span className="text-[10px]" style={{ color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>
                    {group.time}
                  </span>
                </div>
                {group.texts.map((text, i) => (
                  <p key={i} className="text-sm leading-relaxed break-words" style={{ color: "var(--text-secondary)" }}>
                    {text}
                  </p>
                ))}
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-3 px-2 py-1 msg-enter">
            <div className="w-9 h-9 rounded-full shrink-0" style={{ background: "rgba(255,255,255,0.06)" }} />
            <div
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl rounded-tl-sm"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--text-muted)" }} />
              <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--text-muted)" }} />
              <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--text-muted)" }} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ── */}
      <div className="px-4 pb-4 pt-2 shrink-0">
        <form
          onSubmit={handleSend}
          className="flex items-center gap-1 rounded-xl overflow-hidden transition-all duration-200"
          style={{
            background: "rgba(255,255,255,0.06)",
            border:     `1px solid ${inputFocused ? `${accent}50` : "rgba(255,255,255,0.08)"}`,
            boxShadow:  inputFocused ? `0 0 0 2px ${accent}20` : "none",
          }}
        >
          {/* Action icons left */}
          <div className="flex items-center gap-0 pl-2">
            {[
              { icon: PaperclipIcon, label: "Attach file", id: "btn-attach" },
              { icon: AtSign,        label: "Mention user", id: "btn-mention" },
            ].map(({ icon: Icon, label, id }) => (
              <button
                key={id}
                id={id}
                type="button"
                className="p-2 rounded-lg transition-all duration-150 cursor-pointer"
                aria-label={label}
                title={label}
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>

          {/* Text input */}
          <input
            ref={inputRef}
            id="message-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={()  => setInputFocused(false)}
            className="flex-1 bg-transparent py-3.5 text-sm placeholder-[var(--text-muted)] focus:outline-none"
            style={{ color: "var(--text-primary)" }}
            placeholder={`Message #${currentChannel.name}`}
            aria-label={`Message ${currentChannel.name}`}
            autoComplete="off"
          />

          {/* Action icons right */}
          <div className="flex items-center gap-0 pr-2">
            <button
              id="btn-emoji"
              type="button"
              className="p-2 rounded-lg transition-all duration-150 cursor-pointer"
              aria-label="Add emoji"
              title="Add emoji"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
            >
              <SmilePlus size={16} />
            </button>

            <button
              id="btn-send"
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Send message"
              title="Send message"
              style={{ color: inputText.trim() ? accent : "var(--text-muted)" }}
              onMouseEnter={(e) => {
                if (inputText.trim()) {
                  (e.currentTarget as HTMLElement).style.background = `${accent}20`;
                  (e.currentTarget as HTMLElement).style.transform = "scale(1.1)";
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
            >
              <Send size={16} />
            </button>
          </div>
        </form>

        <div className="text-[10px] mt-1.5 px-1" style={{ color: "var(--text-muted)" }}>
          <kbd className="text-[9px]">Enter</kbd> to send · <kbd className="text-[9px]">Shift+Enter</kbd> for new line
        </div>
      </div>
    </div>
  );
}
