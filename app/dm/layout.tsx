"use client";

// DM pages reuse the full chat shell layout — redirect to chat layout
// by placing the dm/[dmId]/page inside the chat layout via a shared wrapper.
// For now we render a minimal shell that holds the same feel.

import React from "react";

export default function DmLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-screen flex overflow-hidden" style={{ background: "var(--bg-base)" }}>
      {children}
    </div>
  );
}
