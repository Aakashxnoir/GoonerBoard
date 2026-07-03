"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGoonStore } from "@/store/nexusStore";
import { ShieldAlert, Image as ImageIcon } from "lucide-react";

export default function OnboardPage() {
  const router = useRouter();
  const { currentUser, updateCurrentUser, completeOnboarding } = useGoonStore();

  const [bio, setBio]     = useState(currentUser?.bio    || "");
  const [avatar, setAvatar] = useState(currentUser?.avatar || "");
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const color = currentUser?.color || "#A855F7";

  // Redirect if not logged in
  useEffect(() => {
    if (!currentUser) {
      router.replace("/login");
      return;
    }
    // Skip onboard if already completed
    if (currentUser.isOnboarded) {
      router.replace("/chat/rizz-hq");
    }
  }, [currentUser, router]);

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    updateCurrentUser({ bio, avatar });
    completeOnboarding();

    setTimeout(() => {
      window.location.href = "/chat/rizz-hq";
    }, 400);
  };

  if (!currentUser || currentUser.isOnboarded) {
    return <div className="h-screen w-screen" style={{ background: "var(--bg-base)" }} />;
  }

  return (
    <main
      className="min-h-screen w-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: "var(--bg-base)" }}
    >
      {/* Mesh background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-[0.07]"
          style={{
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            top: "-10%", left: "-10%",
            animation: "mesh-drift 18s ease-in-out infinite",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full opacity-[0.05]"
          style={{
            background: "radial-gradient(circle, #3B82F6 0%, transparent 70%)",
            bottom: "-10%", right: "-10%",
            animation: "mesh-drift 24s ease-in-out infinite reverse",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Progress indicator */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: `${color}40`, border: `1px solid ${color}80` }}>✓</div>
        <div className="w-12 h-px" style={{ background: `${color}40` }} />
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: color }}>2</div>
        <div className="text-xs font-medium ml-1" style={{ color: "var(--text-muted)" }}>Profile Setup</div>
      </div>

      {/* Card */}
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: "rgba(15, 17, 28, 0.85)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: `0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)`,
        }}
      >
        <div className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />

        <div className="p-8">
          {/* Avatar preview */}
          <div className="flex items-center gap-4 mb-8">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-xl shrink-0 overflow-hidden"
              style={{
                background: avatar ? "transparent" : color,
                border: `2px solid ${color}60`,
                boxShadow: `0 0 20px ${color}30`,
              }}
            >
              {avatar
                ? <img src={avatar} alt="avatar" className="w-full h-full object-cover" onError={() => setAvatar("")} />
                : currentUser.username.slice(0, 2).toUpperCase()
              }
            </div>
            <div>
              <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                Set up your profile
              </h2>
              <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>
                Hey <strong style={{ color }}>{currentUser.username}</strong>, almost in!
              </p>
            </div>
          </div>

          {error && (
            <div
              className="mb-5 p-3 rounded-xl flex items-center gap-2.5 text-sm"
              style={{ background: "rgba(237,66,69,0.12)", border: "1px solid rgba(237,66,69,0.25)", color: "#F87171" }}
            >
              <ShieldAlert size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleFinish} className="flex flex-col gap-5">
            {/* Avatar URL */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="avatar"
                className="text-xs font-semibold uppercase tracking-widest flex items-center justify-between"
                style={{ color: "var(--text-secondary)" }}
              >
                Avatar URL
                <span className="text-[10px] normal-case font-normal" style={{ color: "var(--text-muted)" }}>Optional</span>
              </label>
              <div className="relative">
                <ImageIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
                <input
                  id="avatar"
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 rounded-xl text-sm text-white placeholder-[var(--text-muted)] focus:outline-none transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: avatar ? `0 0 0 2px ${color}30` : "none",
                  }}
                  placeholder="https://example.com/avatar.png"
                />
              </div>
            </div>

            {/* Bio */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="bio"
                className="text-xs font-semibold uppercase tracking-widest flex items-center justify-between"
                style={{ color: "var(--text-secondary)" }}
              >
                Bio
                <span className="text-[10px] normal-case font-normal" style={{ color: "var(--text-muted)" }}>Optional</span>
              </label>
              <textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                maxLength={180}
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-[var(--text-muted)] focus:outline-none transition-all duration-200 resize-none"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: bio ? `0 0 0 2px ${color}30` : "none",
                }}
                placeholder="Tell the goons a bit about yourself..."
              />
              <div className="text-right text-[10px]" style={{ color: "var(--text-muted)" }}>{bio.length}/180</div>
            </div>

            <div className="flex gap-3 mt-2">
              {/* Skip */}
              <button
                type="button"
                onClick={() => { completeOnboarding(); window.location.href = "/chat/rizz-hq"; }}
                className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "var(--text-secondary)",
                }}
              >
                Skip for now
              </button>

              {/* Finish */}
              <button
                id="onboard-submit"
                type="submit"
                disabled={loading}
                className="flex-[2] py-3 rounded-xl font-bold text-sm text-white transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: loading ? `${color}80` : `linear-gradient(135deg, ${color}, ${color}cc)`,
                  boxShadow: loading ? "none" : `0 0 24px ${color}40, 0 4px 12px rgba(0,0,0,0.3)`,
                }}
                onMouseEnter={(e) => { if (!loading) (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Entering…
                  </span>
                ) : (
                  "Enter Workspace →"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
