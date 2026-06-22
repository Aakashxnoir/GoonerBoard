"use client";

import React, { useRef } from "react";
import { NodeProps } from "@xyflow/react";
import { Image as ImageIcon, Upload, Link2, AlertCircle } from "lucide-react";
import { NexusNodeWrapper } from "../NexusNodeWrapper";
import { useUpdateNodeData, useDeleteNode } from "@/lib/liveblocks";
import { type CustomNode } from "@/store/canvasStore";

export const NexusImageNode: React.FC<NodeProps<CustomNode>> = ({ id, data, selected }) => {
  const updateNodeData = useUpdateNodeData();
  const deleteNode = useDeleteNode();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const title = data.title || "IMAGE FRAME";
  const url = data.url || "";
  const description = data.description || "";

  const handleTitleChange = (newTitle: string) => {
    updateNodeData(id, { title: newTitle });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Verify it is an image file
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        updateNodeData(id, { url: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <NexusNodeWrapper
      id={id}
      title={title}
      onTitleChange={handleTitleChange}
      onDelete={() => deleteNode(id)}
      selected={selected}
      icon={<ImageIcon size={14} className="text-[#a855f7]" />}
    >
      <div className="flex flex-col gap-3 min-w-[260px]">
        {url ? (
          <div className="relative group/img overflow-hidden rounded-xl border border-white/5 bg-black/20">
            {/* Image display */}
            <img
              src={url}
              alt={title}
              className="w-full h-auto max-h-[300px] object-cover transition-transform duration-300 group-hover/img:scale-[1.02]"
              onError={(e) => {
                // If it fails to load, reset URL
                console.error("Failed to load image");
              }}
            />
            {/* Change image hover overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
              <button
                onClick={() => updateNodeData(id, { url: "" })}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg text-[10px] font-semibold text-white transition-all backdrop-blur-md cursor-pointer"
              >
                Change Image
              </button>
            </div>
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-purple-500/40 transition-all duration-200 group/upload"
          >
            <Upload
              size={24}
              className="text-white/40 group-hover/upload:text-purple-400 group-hover/upload:scale-110 transition-all duration-200 mb-2 cursor-pointer"
              onClick={triggerUpload}
            />
            
            <button
              onClick={triggerUpload}
              className="text-xs font-semibold text-white hover:text-purple-300 bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/30 px-3 py-1.5 rounded-lg mb-3 transition-all cursor-pointer"
            >
              Upload Image File
            </button>

            <span className="text-[9px] text-white/30 uppercase tracking-wider mb-2">Or paste URL</span>
            
            <div className="w-full relative">
              <Link2 size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                className="w-full bg-white/5 border border-white/8 rounded-lg pl-6 pr-2.5 py-1.5 text-[10px] text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const val = e.currentTarget.value.trim();
                    if (val) updateNodeData(id, { url: val });
                  }
                }}
              />
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>
        )}

        {/* Caption */}
        <textarea
          value={description}
          onChange={(e) => updateNodeData(id, { description: e.target.value })}
          placeholder="Add image caption..."
          className="w-full min-h-[36px] bg-transparent border-none text-[11px] text-white/50 resize-none focus:outline-none focus:ring-0 leading-relaxed placeholder-white/20 text-center italic"
        />
      </div>
    </NexusNodeWrapper>
  );
};
