"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { useGoonStore, type Message } from "@/store/nexusStore";
import { Send, SmilePlus, AtSign, PaperclipIcon, Hash, Pencil, Trash2, Check, X } from "lucide-react";

// ── Bot sim ──────────────────────────────────────────────────────────────────
const BOT_USERS  = [
  { name: "giga_dev",    color: "#22C55E" },
  { name: "sigmaboy_99", color: "#F59E0B" },
  { name: "looksmaxxer", color: "#A855F7" },
  { name: "void_walker", color: "#6366F1" },
];
const BOT_REPLIES = [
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

const QUICK_EMOJIS = ["👍", "❤️", "😂", "🔥", "💀", "🫡", "⚡", "🗿"];

// ── Message row with edit / delete / reactions ────────────────────────────────
function MessageGroup({
  group,
  isMe,
  currentUser,
  channelId,
  accent,
}: {
  group: { user: string; color: string; time: string; messages: Message[] };
  isMe: boolean;
  currentUser: { username: string; color: string } | null;
  channelId: string;
  accent: string;
}) {
  const { editMessage, deleteMessage, addReaction, removeReaction } = useGoonStore();
  const [hoveredMsgId, setHoveredMsgId] = useState<string | null>(null);
  const [editingId, setEditingId]       = useState<string | null>(null);
  const [editText, setEditText]         = useState("");
  const [showEmojiFor, setShowEmojiFor] = useState<string | null>(null);

  const startEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditText(msg.text);
    setShowEmojiFor(null);
  };

  const saveEdit = (msgId: string) => {
    if (editText.trim()) editMessage(channelId, msgId, editText.trim());
    setEditingId(null);
  };

  const handleReaction = (msgId: string, emoji: string) => {
    if (!currentUser) return;
    const msg = group.messages.find((m) => m.id === msgId);
    const existing = msg?.reactions?.find((r) => r.emoji === emoji);
    if (existing?.users.includes(currentUser.username)) {
      removeReaction(channelId, msgId, emoji, currentUser.username);
    } else {
      addReaction(channelId, msgId, emoji, currentUser.username);
    }
    setShowEmojiFor(null);
  };

  return (
    <div
      className="group flex items-start gap-3 py-1 px-2 rounded-xl transition-all duration-150"
      onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"}
      onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
    >
      {/* Avatar */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5"
        style={{ background: group.color, boxShadow: `0 0 0 2px rgba(11,13,21,1), 0 0 0 3px ${group.color}40` }}
      >
        {group.user.slice(0, 2).toUpperCase()}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-0.5">
          <span className="text-sm font-semibold" style={{ color: isMe ? (currentUser?.color ?? group.color) : group.color }}>
            {group.user}
            {isMe && (
              <span className="ml-1.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full"
                style={{ background: `${currentUser?.color}20`, color: currentUser?.color }}>
                You
              </span>
            )}
          </span>
          <span className="text-[10px]" style={{ color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>{group.time}</span>
        </div>

        {group.messages.map((msg) => (
          <div
            key={msg.id}
            className="relative"
            onMouseEnter={() => setHoveredMsgId(msg.id)}
            onMouseLeave={() => { setHoveredMsgId(null); if (showEmojiFor === msg.id) setShowEmojiFor(null); }}
          >
            {editingId === msg.id ? (
              /* Edit mode */
              <div className="flex items-center gap-2 mt-0.5">
                <input
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit(msg.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  className="flex-1 bg-white/10 border border-white/20 rounded-lg px-2.5 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500/60"
                />
                <button onClick={() => saveEdit(msg.id)} className="p-1 rounded text-green-400 hover:bg-green-400/10 cursor-pointer"><Check size={13} /></button>
                <button onClick={() => setEditingId(null)} className="p-1 rounded text-red-400 hover:bg-red-400/10 cursor-pointer"><X size={13} /></button>
              </div>
            ) : (
              <>
                <p className="text-sm leading-relaxed break-words" style={{ color: "var(--text-secondary)" }}>
                  {msg.text}
                  {msg.edited && <span className="ml-1 text-[9px] text-white/25">(edited)</span>}
                </p>

                {/* Attachments */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {msg.attachments.map((att, i) => (
                      att.type.startsWith("image/") ? (
                        <img key={i} src={att.url} alt={att.name} className="max-w-[280px] max-h-[200px] rounded-xl object-cover border border-white/10" />
                      ) : (
                        <div key={i} className="px-3 py-2 rounded-xl text-xs flex items-center gap-2" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                          <PaperclipIcon size={12} style={{ color: "var(--text-muted)" }} />
                          <span style={{ color: "var(--text-secondary)" }}>{att.name}</span>
                        </div>
                      )
                    ))}
                  </div>
                )}

                {/* Reactions row */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {msg.reactions.map((r) => {
                      const reacted = currentUser ? r.users.includes(currentUser.username) : false;
                      return (
                        <button
                          key={r.emoji}
                          onClick={() => handleReaction(msg.id, r.emoji)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs transition-all duration-150 cursor-pointer"
                          style={{
                            background: reacted ? `${accent}20` : "rgba(255,255,255,0.05)",
                            border: `1px solid ${reacted ? `${accent}50` : "rgba(255,255,255,0.08)"}`,
                          }}
                        >
                          <span>{r.emoji}</span>
                          <span style={{ color: reacted ? accent : "var(--text-muted)" }}>{r.users.length}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Hover action bar */}
            {hoveredMsgId === msg.id && editingId !== msg.id && (
              <div
                className="absolute -top-7 right-0 flex items-center gap-0.5 px-1.5 py-1 rounded-lg z-10"
                style={{ background: "rgba(15,17,28,0.95)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 4px 16px rgba(0,0,0,0.4)" }}
              >
                {/* Emoji picker toggle */}
                <button
                  onClick={() => setShowEmojiFor(showEmojiFor === msg.id ? null : msg.id)}
                  className="p-1.5 rounded-md transition-colors cursor-pointer text-white/40 hover:text-white hover:bg-white/05"
                  title="Add reaction"
                >
                  <SmilePlus size={13} />
                </button>

                {/* Edit (own messages only) */}
                {isMe && (
                  <button onClick={() => startEdit(msg)} className="p-1.5 rounded-md transition-colors cursor-pointer text-white/40 hover:text-white hover:bg-white/05" title="Edit message">
                    <Pencil size={13} />
                  </button>
                )}

                {/* Delete (own messages only) */}
                {isMe && (
                  <button onClick={() => deleteMessage(channelId, msg.id)} className="p-1.5 rounded-md transition-colors cursor-pointer text-white/40 hover:text-red-400 hover:bg-red-400/10" title="Delete message">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            )}

            {/* Quick emoji picker popup */}
            {showEmojiFor === msg.id && (
              <div
                className="absolute -top-16 left-10 flex items-center gap-1 px-2 py-1.5 rounded-xl z-20"
                style={{ background: "rgba(15,17,28,0.97)", border: "1px solid rgba(255,255,255,0.10)", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}
              >
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(msg.id, emoji)}
                    className="w-8 h-8 flex items-center justify-center text-lg rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main text channel page ────────────────────────────────────────────────────
export default function TextChannelPage() {
  const params    = useParams();
  const serverId  = (params?.serverId  as string) || "rizz-hq";
  const channelId = (params?.channelId as string) || "rizz-general";

  const { channels, messages, addMessage, currentUser } = useGoonStore();
  const currentChannel = channels[serverId]?.find((c) => c.id === channelId) ?? {
    id: channelId, name: "general", serverId, type: "text" as const, description: "",
  };

  const channelMessages = messages[channelId] ?? [];
  const [inputText, setInputText]       = useState("");
  const [isTyping, setIsTyping]         = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const fileRef    = useRef<HTMLInputElement>(null);
  const accent     = SERVER_ACCENTS[serverId] ?? "#A855F7";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [channelMessages.length, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentUser) return;
    addMessage(channelId, currentUser.username, inputText.trim(), currentUser.color);
    setInputText("");
    triggerBotReply();
  };

  const triggerBotReply = useCallback(() => {
    setIsTyping(true);
    const delay = 900 + Math.random() * 700;
    setTimeout(() => {
      setIsTyping(false);
      const bot   = BOT_USERS[Math.floor(Math.random() * BOT_USERS.length)];
      const reply = BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];
      addMessage(channelId, bot.name, reply, bot.color);
    }, delay);
  }, [channelId, addMessage]);

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const url = reader.result as string;
      addMessage(channelId, currentUser.username, `📎 ${file.name}`, currentUser.color, [
        { url, name: file.name, type: file.type, size: file.size },
      ]);
      triggerBotReply();
    };
    reader.readAsDataURL(file);
    // Reset so same file can be re-attached
    e.target.value = "";
  };

  // Group messages by consecutive author
  type MsgGroup = { user: string; color: string; time: string; messages: Message[] };
  const grouped = channelMessages.reduce<MsgGroup[]>((acc, msg) => {
    const prev = acc[acc.length - 1];
    if (prev && prev.user === msg.user) {
      prev.messages.push(msg);
    } else {
      acc.push({ user: msg.user, color: msg.color, time: msg.timestamp, messages: [msg] });
    }
    return acc;
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: "var(--bg-base)" }}>

      {/* Messages feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-0.5 custom-scrollbar">

        {grouped.length === 0 && !isTyping && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-16">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: `${accent}15`, border: `1px solid ${accent}30` }}>
              <Hash size={28} style={{ color: accent }} />
            </div>
            <div>
              <div className="font-bold text-white text-xl" style={{ fontFamily: "var(--font-display)" }}>#{currentChannel.name}</div>
              <div className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                {currentChannel.description || "This is the beginning of the channel. Say hi! 👋"}
              </div>
            </div>
          </div>
        )}

        {grouped.map((group, i) => (
          <MessageGroup
            key={`${group.user}-${i}`}
            group={group}
            isMe={group.user === currentUser?.username}
            currentUser={currentUser}
            channelId={channelId}
            accent={accent}
          />
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-9 h-9 rounded-full shrink-0" style={{ background: "rgba(255,255,255,0.06)" }} />
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl rounded-tl-sm" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--text-muted)" }} />
              <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--text-muted)" }} />
              <span className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--text-muted)" }} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="px-4 pb-4 pt-2 shrink-0">
        <form
          onSubmit={handleSend}
          className="flex items-center gap-1 rounded-xl overflow-hidden transition-all duration-200"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: `1px solid ${inputFocused ? `${accent}50` : "rgba(255,255,255,0.08)"}`,
            boxShadow: inputFocused ? `0 0 0 2px ${accent}20` : "none",
          }}
        >
          {/* Attach */}
          <div className="flex items-center pl-2">
            <button
              type="button"
              id="btn-attach"
              className="p-2 rounded-lg transition-all duration-150 cursor-pointer"
              aria-label="Attach file"
              title="Attach file"
              style={{ color: "var(--text-muted)" }}
              onClick={() => fileRef.current?.click()}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
            >
              <PaperclipIcon size={16} />
            </button>
            <button
              type="button"
              id="btn-mention"
              className="p-2 rounded-lg transition-all duration-150 cursor-pointer"
              aria-label="Mention user"
              title="Mention user"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"}
            >
              <AtSign size={16} />
            </button>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept="image/*,.pdf,.txt,.md"
            onChange={handleFileAttach}
          />

          <input
            ref={inputRef}
            id="message-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            className="flex-1 bg-transparent py-3.5 text-sm placeholder-[var(--text-muted)] focus:outline-none"
            style={{ color: "var(--text-primary)" }}
            placeholder={`Message #${currentChannel.name}`}
            aria-label={`Message ${currentChannel.name}`}
            autoComplete="off"
          />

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
              onMouseEnter={(e) => { if (inputText.trim()) { (e.currentTarget as HTMLElement).style.background = `${accent}20`; (e.currentTarget as HTMLElement).style.transform = "scale(1.1)"; } }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
            >
              <Send size={16} />
            </button>
          </div>
        </form>
        <div className="text-[10px] mt-1.5 px-1" style={{ color: "var(--text-muted)" }}>
          <kbd className="text-[9px]">Enter</kbd> to send · hover a message to react, edit, or delete
        </div>
      </div>
    </div>
  );
}
