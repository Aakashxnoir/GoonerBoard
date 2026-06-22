"use client";

import React, { useState } from "react";
import { useGoonStore } from "@/store/nexusStore";
import { ShieldAlert, Zap } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [accent, setAccent] = useState<"purple" | "blue" | "green" | "red">("purple");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const setCurrentUser = useGoonStore((state) => state.setCurrentUser);

  const accentColors = {
    purple: { hex: "#A855F7", dim: "rgba(168,85,247,0.15)", label: "Violet" },
    blue:   { hex: "#3B82F6", dim: "rgba(59,130,246,0.15)",  label: "Sapphire" },
    green:  { hex: "#22C55E", dim: "rgba(34,197,94,0.15)",   label: "Emerald" },
    red:    { hex: "#EF4444", dim: "rgba(239,68,68,0.15)",   label: "Crimson" },
  };

  const color = accentColors[accent].hex;
  const dim   = accentColors[accent].dim;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter a username to continue.");
      return;
    }
    setError("");
    setLoading(true);
    setCurrentUser({ username: username.trim(), color });
    // Use window.location for guaranteed navigation (avoids async router.push issues)
    setTimeout(() => {
      window.location.href = "/app/rizz-hq";
    }, 300);
  };

  return (
    <main className="min-h-screen w-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: "var(--bg-base)" }}>

      {/* ── Animated mesh background ── */}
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
          className="absolute w-[300px] h-[300px] rounded-full opacity-[0.04]"
          style={{
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            top: "50%", left: "60%",
            animation: "mesh-drift 30s ease-in-out infinite",
          }}
        />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* ── Glass card ── */}
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: "rgba(15, 17, 28, 0.85)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: `0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.08)`,
        }}
      >
        {/* Top accent bar */}
        <div
          className="h-[3px] w-full transition-all duration-500"
          style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
        />

        <div className="p-8">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ background: `linear-gradient(135deg, ${color}, ${color}99)`, boxShadow: `0 0 20px ${color}40` }}
            >
              <Zap size={18} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-none" style={{ fontFamily: "var(--font-display)" }}>
                GoonerBoard
              </h1>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Your spatial workspace
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: "var(--font-display)" }}>
            Welcome back
          </h2>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            Enter your handle to connect to the network.
          </p>

          {/* Error alert */}
          {error && (
            <div
              className="mb-5 p-3 rounded-xl flex items-center gap-2.5 text-sm"
              style={{ background: "rgba(237,66,69,0.12)", border: "1px solid rgba(237,66,69,0.25)", color: "#F87171" }}
              role="alert"
              aria-live="polite"
            >
              <ShieldAlert size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            {/* Username */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="username"
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--text-secondary)" }}
              >
                Username <span className="text-red-400">*</span>
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-[var(--text-muted)] focus:outline-none transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${error ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)"}`,
                  boxShadow: username ? `0 0 0 2px ${color}30` : "none",
                }}
                placeholder="e.g. sigma_user"
                autoFocus
                autoComplete="username"
              />
            </div>

            {/* Accent color picker */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>
                Accent colour
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(Object.keys(accentColors) as (keyof typeof accentColors)[]).map((key) => {
                  const c = accentColors[key];
                  const isActive = accent === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      id={`accent-${key}`}
                      onClick={() => setAccent(key)}
                      className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer"
                      style={{
                        background: isActive ? c.dim : "rgba(255,255,255,0.04)",
                        border: `1px solid ${isActive ? c.hex + "60" : "rgba(255,255,255,0.06)"}`,
                        color: isActive ? c.hex : "var(--text-muted)",
                        boxShadow: isActive ? `0 0 12px ${c.hex}20` : "none",
                      }}
                      aria-pressed={isActive}
                      aria-label={`${c.label} accent`}
                    >
                      <div className="w-4 h-4 rounded-full" style={{ background: c.hex }} />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: loading
                  ? `${color}80`
                  : `linear-gradient(135deg, ${color}, ${color}cc)`,
                boxShadow: loading ? "none" : `0 0 24px ${color}40, 0 4px 12px rgba(0,0,0,0.3)`,
              }}
              onMouseEnter={(e) => {
                if (!loading) (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting…
                </span>
              ) : (
                "Connect to workspace →"
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div
          className="px-8 pb-6 text-center text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          By connecting you agree to our{" "}
          <span className="cursor-pointer hover:text-white transition-colors" style={{ color: color }}>
            Terms of Service
          </span>
        </div>
      </div>
    </main>
  );
}
