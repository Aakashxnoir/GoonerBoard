"use client";

import React, { useState, useRef, useMemo } from "react";
import { NodeProps } from "@xyflow/react";
import { Notebook, Check, Edit3, X, Bold, Italic, Underline, List, Heading1, Heading2 } from "lucide-react";
import { NexusNodeWrapper } from "../NexusNodeWrapper";
import { useUpdateNodeData, useDeleteNode } from "@/lib/liveblocks";
import { type CustomNode } from "@/store/canvasStore";

export const NexusDocNode: React.FC<NodeProps<CustomNode>> = ({ id, data, selected }) => {
  const updateNodeData = useUpdateNodeData();
  const deleteNode = useDeleteNode();

  const title = data.title || "Untitled Document";
  const content = data.content || "<h1>Start typing here...</h1>";
  const lastSaved = data.lastSaved || "Never";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState(title);
  const editorRef = useRef<HTMLDivElement>(null);

  // Derived stats from content prop (no effects, safe from cascading renders)
  const cardStats = useMemo(() => {
    if (typeof window === "undefined") {
      return { wordCount: 0, snippetText: "" };
    }
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = content;
    const text = tempDiv.textContent || tempDiv.innerText || "";
    return {
      wordCount: text.trim() === "" ? 0 : text.trim().split(/\s+/).length,
      snippetText: text.slice(0, 160) + (text.length > 160 ? "..." : ""),
    };
  }, [content]);

  // Modal active editor statistics
  const [editorWordCount, setEditorWordCount] = useState(0);
  const [editorCharCount, setEditorCharCount] = useState(0);

  const calculateEditorStats = (html: string) => {
    if (typeof window === "undefined") return;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    const text = tempDiv.textContent || tempDiv.innerText || "";
    setEditorCharCount(text.length);
    setEditorWordCount(text.trim() === "" ? 0 : text.trim().split(/\s+/).length);
  };

  const handleTitleChange = (newTitle: string) => {
    updateNodeData(id, { title: newTitle });
    setModalTitle(newTitle);
  };

  const handleOpenEditor = () => {
    setModalTitle(title);
    calculateEditorStats(content);
    setIsModalOpen(true);
  };

  const handleSaveDocument = () => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      updateNodeData(id, {
        title: modalTitle,
        content: newContent,
        lastSaved: now,
      });
    }
    setIsModalOpen(false);
  };

  // Browser format exec commands
  const formatText = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
  };

  return (
    <>
      <NexusNodeWrapper
        id={id}
        title={title}
        onTitleChange={handleTitleChange}
        onDelete={() => deleteNode(id)}
        selected={selected}
        icon={<Notebook size={14} className="text-[#00ff66]" />}
      >
        <div className="flex flex-col gap-3 font-mono">
          <div className="bg-neutral-950 border border-neutral-900 p-3 flex flex-col gap-2 rounded-none">
            <p className="text-[10px] text-neutral-400 leading-relaxed max-h-16 overflow-hidden uppercase line-clamp-3 select-none">
              {cardStats.snippetText || "NO CONTENTS YET. INITIALIZE STREAM FEED."}
            </p>
            <div className="border-t border-neutral-900 pt-2 flex items-center justify-between text-[9px] text-neutral-500 font-bold select-none">
              <span>WORDS: {cardStats.wordCount}</span>
              <span>SAVED: {lastSaved}</span>
            </div>
          </div>
          <button
            onClick={handleOpenEditor}
            className="w-full py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
            style={{
              background: "rgba(168,85,247,0.12)",
              border:     "1px solid rgba(168,85,247,0.25)",
              color:      "#A855F7",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.22)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.45)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.12)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.25)";
            }}
          >
            <Edit3 size={13} />
            Edit Document
          </button>
        </div>
      </NexusNodeWrapper>

      {/* Brutalist Editor Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-6"
          style={{ background: "rgba(7,9,16,0.85)", backdropFilter: "blur(20px)" }}
        >
          <div
            className="w-full max-w-4xl flex flex-col h-[82vh] rounded-2xl overflow-hidden"
            style={{
              background:     "rgba(15,17,28,0.97)",
              backdropFilter: "blur(24px)",
              border:         "1px solid rgba(255,255,255,0.1)",
              boxShadow:      "0 32px 80px rgba(0,0,0,0.6), 0 0 40px rgba(168,85,247,0.08)",
            }}
          >
            {/* Modal Header */}
            <div
              className="h-14 px-5 flex items-center justify-between shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}
            >
              <div className="flex items-center gap-3 flex-1 mr-4 min-w-0">
                <Notebook size={15} style={{ color: "#A855F7", flexShrink: 0 }} />
                <input
                  type="text"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  className="bg-transparent border-none text-sm font-semibold text-white focus:outline-none w-full"
                  style={{ fontFamily: "var(--font-display)" }}
                  placeholder="Rename Document…"
                />
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl transition-all cursor-pointer shrink-0"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close editor"
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(237,66,69,0.15)";
                  (e.currentTarget as HTMLElement).style.color = "#F87171";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Toolbar */}
            <div
              className="px-4 py-2 flex flex-wrap gap-1 items-center shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}
            >
              {[
                { cmd: "bold",                  Icon: Bold,      label: "Bold" },
                { cmd: "italic",                Icon: Italic,    label: "Italic" },
                { cmd: "underline",             Icon: Underline, label: "Underline" },
              ].map(({ cmd, Icon, label }) => (
                <button
                  key={cmd}
                  onClick={() => formatText(cmd)}
                  className="p-2 rounded-lg transition-all cursor-pointer"
                  style={{ color: "var(--text-secondary)" }}
                  title={label}
                  aria-label={label}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.12)";
                    (e.currentTarget as HTMLElement).style.color = "#A855F7";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                  }}
                >
                  <Icon size={13} />
                </button>
              ))}
              <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />
              {[
                { cmd: "insertUnorderedList", Icon: List,      label: "Bullet list" },
                { cmd: "formatBlock",         val: "<h1>",     Icon: Heading1, label: "Heading 1" },
                { cmd: "formatBlock",         val: "<h2>",     Icon: Heading2, label: "Heading 2" },
                { cmd: "formatBlock",         val: "<p>",      Icon: null,     label: "Paragraph", txt: "P" },
              ].map(({ cmd, val, Icon, label, txt }) => (
                <button
                  key={label}
                  onClick={() => formatText(cmd, val)}
                  className="p-2 rounded-lg transition-all cursor-pointer text-[10px] font-bold"
                  style={{ color: "var(--text-secondary)" }}
                  title={label}
                  aria-label={label}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.12)";
                    (e.currentTarget as HTMLElement).style.color = "#A855F7";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                  }}
                >
                  {Icon ? <Icon size={13} /> : txt}
                </button>
              ))}
            </div>

            {/* Editable Content Workspace */}
            <div className="flex-1 p-8 overflow-y-auto bg-black border-none select-text focus:outline-none">
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: content }}
                className="prose prose-invert max-w-none text-neutral-200 text-sm focus:outline-none font-mono min-h-full leading-relaxed uppercase"
                onInput={(e) => calculateEditorStats((e.target as HTMLDivElement).innerHTML)}
              />
            </div>

            {/* Save / Footer */}
            <div
              className="h-12 px-5 flex items-center justify-between shrink-0"
              style={{ borderTop: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}
            >
              <div className="flex gap-4 text-[10px]" style={{ color: "var(--text-muted)" }}>
                <span>Words: {editorWordCount}</span>
                <span>Chars: {editorCharCount}</span>
              </div>
              <button
                onClick={handleSaveDocument}
                className="px-5 py-2 rounded-xl font-bold text-sm text-white transition-all cursor-pointer flex items-center gap-2"
                style={{
                  background: "linear-gradient(135deg, #7C3AED, #A855F7)",
                  boxShadow:  "0 0 20px rgba(168,85,247,0.3)",
                }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.transform = "translateY(0)"}
              >
                <Check size={13} />
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
