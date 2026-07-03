"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useGoonStore } from "@/store/nexusStore";
import { Mic, MicOff, Headphones, HeadphoneOff, PhoneOff, Volume2, Users, Wifi } from "lucide-react";

const SERVER_ACCENTS: Record<string, string> = {
  "rizz-hq":   "#EF4444",
  "sigma-lab": "#22C55E",
  "the-void":  "#A855F7",
  "my-space":  "#F59E0B",
};

// Demo participants for UI illustration
const DEMO_PARTICIPANTS = [
  { username: "giga_dev",    color: "#22C55E", muted: false, speaking: true  },
  { username: "looksmaxxer", color: "#A855F7", muted: true,  speaking: false },
  { username: "sigmaboy_99", color: "#F59E0B", muted: false, speaking: false },
];

export default function VoiceChannelPage() {
  const params    = useParams();
  const serverId  = (params?.serverId  as string) || "rizz-hq";
  const channelId = (params?.channelId as string) || "";

  const { channels, currentUser, voiceStates, joinVoice, leaveVoice, toggleMute, toggleDeafen } = useGoonStore();
  const accent = SERVER_ACCENTS[serverId] ?? "#A855F7";

  const channel = channels[serverId]?.find((c) => c.id === channelId);
  const myVoiceState = voiceStates.find((v) => v.userId === currentUser?.username);
  const isConnected  = myVoiceState?.channelId === channelId;

  const [joining, setJoining] = useState(false);

  const handleJoin = () => {
    setJoining(true);
    setTimeout(() => {
      joinVoice(channelId);
      setJoining(false);
    }, 600);
  };

  const handleLeave = () => {
    leaveVoice();
  };

  const participants = isConnected
    ? [...DEMO_PARTICIPANTS, { username: currentUser!.username, color: currentUser!.color, muted: myVoiceState!.muted, speaking: false }]
    : DEMO_PARTICIPANTS;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: "var(--bg-base)" }}>

      {/* Voice room header */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 p-8">

        {/* Channel identity */}
        <div className="text-center">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: `${accent}15`, border: `1px solid ${accent}30` }}
          >
            <Volume2 size={36} style={{ color: accent }} />
          </div>
          <h2 className="text-2xl font-black text-white" style={{ fontFamily: "var(--font-display)" }}>
            {channel?.name ?? channelId}
          </h2>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {channel?.description ?? "Voice Channel"}
          </p>
          {channel?.userLimit && (
            <div className="flex items-center justify-center gap-1.5 mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <Users size={11} />
              <span>{participants.length} / {channel.userLimit}</span>
            </div>
          )}
        </div>

        {/* Participants grid */}
        <div className="flex flex-wrap gap-4 justify-center max-w-xl">
          {participants.map((p) => (
            <div key={p.username} className="flex flex-col items-center gap-2">
              <div className="relative">
                {/* Speaking ring */}
                <div
                  className="absolute inset-0 rounded-full transition-all duration-150"
                  style={{
                    boxShadow: p.speaking ? `0 0 0 3px ${p.color}` : "none",
                    borderRadius: "50%",
                  }}
                />
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-base font-black text-white relative"
                  style={{ background: p.color, opacity: p.muted ? 0.5 : 1 }}
                >
                  {p.username.slice(0, 2).toUpperCase()}
                </div>
                {/* Muted icon */}
                {p.muted && (
                  <div
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: "#EF4444", border: "2px solid var(--bg-base)" }}
                  >
                    <MicOff size={10} className="text-white" />
                  </div>
                )}
              </div>
              <span className="text-[11px] font-semibold" style={{ color: p.speaking ? p.color : "var(--text-secondary)" }}>
                {p.username}
                {p.username === currentUser?.username && " (you)"}
              </span>
            </div>
          ))}
        </div>

        {/* Connection status badge */}
        {isConnected && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold" style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", color: "#22C55E" }}>
            <Wifi size={12} />
            Connected · Low latency
          </div>
        )}

        {/* Controls */}
        {isConnected ? (
          <div className="flex items-center gap-3">
            {/* Mute */}
            <button
              onClick={toggleMute}
              title={myVoiceState?.muted ? "Unmute" : "Mute"}
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
              style={{
                background: myVoiceState?.muted ? "rgba(239,68,68,0.20)" : "rgba(255,255,255,0.08)",
                border: `1px solid ${myVoiceState?.muted ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.12)"}`,
                color: myVoiceState?.muted ? "#EF4444" : "white",
              }}
            >
              {myVoiceState?.muted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>

            {/* Deafen */}
            <button
              onClick={toggleDeafen}
              title={myVoiceState?.deafened ? "Undeafen" : "Deafen"}
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
              style={{
                background: myVoiceState?.deafened ? "rgba(239,68,68,0.20)" : "rgba(255,255,255,0.08)",
                border: `1px solid ${myVoiceState?.deafened ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.12)"}`,
                color: myVoiceState?.deafened ? "#EF4444" : "white",
              }}
            >
              {myVoiceState?.deafened ? <HeadphoneOff size={22} /> : <Headphones size={22} />}
            </button>

            {/* Leave */}
            <button
              onClick={handleLeave}
              title="Disconnect"
              className="w-16 h-14 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer text-white"
              style={{ background: "rgba(239,68,68,0.80)", border: "1px solid rgba(239,68,68,0.6)" }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,1)"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.80)"}
            >
              <PhoneOff size={22} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleJoin}
            disabled={joining}
            className="px-8 py-3.5 rounded-2xl font-bold text-white text-sm transition-all duration-200 cursor-pointer disabled:opacity-60"
            style={{
              background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
              boxShadow: `0 0 24px ${accent}40, 0 4px 12px rgba(0,0,0,0.3)`,
            }}
            onMouseEnter={(e) => { if (!joining) (e.currentTarget as HTMLElement).style.transform = "scale(1.03)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
          >
            {joining ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Joining…
              </span>
            ) : (
              "Join Voice"
            )}
          </button>
        )}

        {/* WebRTC note */}
        <p className="text-[11px] text-center max-w-xs" style={{ color: "var(--text-muted)" }}>
          🔧 Live audio via WebRTC (SFU) is coming soon. UI is fully wired — connection logic hooks in with LiveKit/mediasoup on the backend.
        </p>
      </div>
    </div>
  );
}
