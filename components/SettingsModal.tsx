"use client";

import React, { useState, useEffect, useRef } from "react";
import { useGoonStore } from "@/store/nexusStore";
import { RolesModal } from "@/components/modals/RolesModal";
import { X, Upload, User, Settings, ShieldAlert, Smile, Image as ImageIcon, Shield } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeServerId: string;
}

const PROFILE_COLORS = [
  "#F59E0B", // amber
  "#EF4444", // red
  "#10B981", // green
  "#3B82F6", // blue
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#6366F1", // indigo
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  activeServerId,
}) => {
  const { currentUser, updateCurrentUser, servers, updateServer, members } = useGoonStore();
  const currentServer = servers.find((s) => s.id === activeServerId) || servers[0];
  
  // Tab control
  const [activeTab, setActiveTab] = useState<"profile" | "server" | "roles">("profile");
  const [isRolesOpen, setIsRolesOpen] = useState(false);

  // Profile Form State
  const [username, setUsername] = useState("");
  const [userColor, setUserColor] = useState("");
  const [userStatus, setUserStatus] = useState<"online" | "idle" | "offline">("online");

  // Server Form State
  const [serverName, setServerName] = useState("");
  const [serverDescription, setServerDescription] = useState("");
  const [serverIconType, setServerIconType] = useState<"emoji" | "image">("emoji");
  const [serverEmoji, setServerEmoji] = useState("");
  const [serverImageBase64, setServerImageBase64] = useState("");

  const serverFileInputRef = useRef<HTMLInputElement>(null);

  // Initialize values when modal opens
  useEffect(() => {
    if (isOpen) {
      if (currentUser) {
        setUsername(currentUser.username);
        setUserColor(currentUser.color);
        
        // Find current user status in active server members list
        const activeServerMembers = members[activeServerId] || [];
        const memberMe = activeServerMembers.find(m => m.username === currentUser.username);
        if (memberMe) {
          setUserStatus(memberMe.status);
        }
      }

      if (currentServer) {
        setServerName(currentServer.name);
        setServerDescription(currentServer.description || "");
        
        const isIconUrl = currentServer.icon.startsWith("data:image/") || 
                          currentServer.icon.startsWith("http") || 
                          currentServer.icon.startsWith("/");
        if (isIconUrl) {
          setServerIconType("image");
          setServerImageBase64(currentServer.icon);
          setServerEmoji("🔥"); // placeholder default for toggle back
        } else {
          setServerIconType("emoji");
          setServerEmoji(currentServer.icon);
          setServerImageBase64("");
        }
      }
    }
  }, [isOpen, currentUser, currentServer, activeServerId, members]);

  if (!isOpen) return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    // Update global current user
    updateCurrentUser({
      username: username.trim(),
      color: userColor,
    });

    // Also update this user's status/details in the servers members lists
    // Note: in a real backend this is computed, here we update local store states
    useGoonStore.setState((state) => {
      const updatedMembers = { ...state.members };
      Object.keys(updatedMembers).forEach((srvId) => {
        updatedMembers[srvId] = updatedMembers[srvId].map((m) => {
          if (m.username === currentUser?.username || m.id === "me") {
            return { ...m, username: username.trim(), color: userColor, status: userStatus };
          }
          return m;
        });
      });
      return { members: updatedMembers };
    });

    onClose();
  };

  const handleServerSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverName.trim()) return;

    const iconVal = serverIconType === "image" ? serverImageBase64 : serverEmoji;

    updateServer(activeServerId, {
      name: serverName.trim(),
      description: serverDescription.trim(),
      icon: iconVal,
    });

    onClose();
  };

  const handleServerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setServerImageBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in">
      <div 
        className="w-full max-w-3xl h-[560px] rounded-2xl flex overflow-hidden border border-white/10 shadow-[0_24px_50px_rgba(0,0,0,0.8)]"
        style={{
          background: "linear-gradient(135deg, rgba(17, 19, 31, 0.95), rgba(9, 11, 19, 0.98))",
          fontFamily: "var(--font-sans)",
        }}
      >
        {/* Left Side Navigation Sidebar */}
        <aside className="w-[200px] shrink-0 border-r border-white/5 p-4 flex flex-col gap-4 bg-black/20 select-none">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-2 mb-1">
              User Settings
            </span>
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "profile" 
                  ? "bg-purple-600/20 text-purple-300 border-l-2 border-purple-500 pl-2.5 shadow-[0_0_12px_rgba(168,85,247,0.15)]" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <User size={13} />
              My Profile
            </button>
          </div>

          <div className="w-full h-px bg-white/5" />

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-2 mb-1">
              Server Settings
            </span>
            <button
              onClick={() => setActiveTab("server")}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "server" 
                  ? "bg-purple-600/20 text-purple-300 border-l-2 border-purple-500 pl-2.5 shadow-[0_0_12px_rgba(168,85,247,0.15)]" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <Settings size={13} />
              Overview
            </button>
            <button
              onClick={() => setActiveTab("roles")}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "roles" 
                  ? "bg-purple-600/20 text-purple-300 border-l-2 border-purple-500 pl-2.5 shadow-[0_0_12px_rgba(168,85,247,0.15)]" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <Shield size={13} />
              Roles
            </button>
          </div>

          <div className="mt-auto p-2 bg-purple-950/20 rounded-xl border border-purple-500/10 flex items-start gap-2">
            <ShieldAlert size={12} className="text-purple-400 shrink-0 mt-0.5" />
            <span className="text-[9px] leading-normal text-white/50">
              Admin privileges granted. Changes will persist.
            </span>
          </div>
        </aside>

        {/* Right Side Settings Panel Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#0C0E16]/40 relative">
          {/* Modal Header */}
          <div className="h-14 px-6 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              {activeTab === "profile" ? "Profile Customization" : activeTab === "roles" ? `${currentServer?.name ?? ""} — Roles` : `${currentServer?.name ?? ""} Configuration`}
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/5 text-white/50 hover:text-white transition-colors cursor-pointer"
              aria-label="Close settings"
            >
              <X size={15} />
            </button>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {activeTab === "profile" ? (
              <form onSubmit={handleProfileSave} className="flex flex-col gap-5">
                {/* Username Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10 transition-all font-semibold"
                    placeholder="Enter username"
                    maxLength={20}
                  />
                </div>

                {/* Status Selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["online", "idle", "offline"] as const).map((status) => {
                      const isActive = userStatus === status;
                      const statusColorMap = {
                        online: "#22C55E",
                        idle: "#F59E0B",
                        offline: "#737373",
                      };
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setUserStatus(status)}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer capitalize ${
                            isActive
                              ? "bg-purple-600/15 border-purple-500/50 text-white"
                              : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.05]"
                          }`}
                        >
                          <span 
                            className="w-2 h-2 rounded-full inline-block" 
                            style={{ 
                              background: statusColorMap[status],
                              boxShadow: isActive ? `0 0 8px ${statusColorMap[status]}` : "none"
                            }} 
                          />
                          {status}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Profile Color Chooser */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    Avatar Theme Color
                  </label>
                  <div className="flex items-center gap-2.5">
                    {PROFILE_COLORS.map((color) => {
                      const isSelected = userColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setUserColor(color)}
                          className="w-7 h-7 rounded-full transition-transform hover:scale-110 active:scale-95 cursor-pointer relative flex items-center justify-center"
                          style={{
                            background: color,
                            boxShadow: isSelected ? `0 0 0 2px #0B0D14, 0 0 0 3.5px ${color}` : "none",
                          }}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preview Card */}
                <div className="mt-4 p-4 rounded-xl border border-white/5 bg-white/[0.02] flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-xs"
                    style={{ background: userColor || "#f59e0b" }}
                  >
                    {username ? username.slice(0, 2).toUpperCase() : "??"}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{username || "your_name"}</h4>
                    <p className="text-[10px] text-white/45 mt-0.5">Avatar preview on channels</p>
                  </div>
                </div>

                {/* Submit button bar */}
                <div className="mt-4 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(124,58,237,0.3)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.4)] cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : activeTab === "roles" ? (
              <RolesModal isOpen={true} onClose={onClose} serverId={activeServerId} embedded={true} />
            ) : (
              <form onSubmit={handleServerSave} className="flex flex-col gap-5">
                {/* Server Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    Server Name
                  </label>
                  <input
                    type="text"
                    value={serverName}
                    onChange={(e) => setServerName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10 transition-all font-semibold"
                    placeholder="E.g., RIZZ HQ"
                    maxLength={30}
                  />
                </div>

                {/* Server Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    Description
                  </label>
                  <textarea
                    value={serverDescription}
                    onChange={(e) => setServerDescription(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10 transition-all font-medium min-h-[70px] resize-y"
                    placeholder="What is this space about?"
                    maxLength={100}
                  />
                </div>

                {/* Server Icon settings */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    Server Avatar
                  </label>
                  
                  {/* Toggle Selector */}
                  <div className="flex items-center bg-white/5 border border-white/5 p-1 rounded-xl w-[200px]">
                    <button
                      type="button"
                      onClick={() => setServerIconType("emoji")}
                      className={`flex-1 py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        serverIconType === "emoji" 
                          ? "bg-white/10 text-white shadow-sm" 
                          : "text-white/50 hover:text-white"
                      }`}
                    >
                      <Smile size={10} />
                      Emoji
                    </button>
                    <button
                      type="button"
                      onClick={() => setServerIconType("image")}
                      className={`flex-1 py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        serverIconType === "image" 
                          ? "bg-white/10 text-white shadow-sm" 
                          : "text-white/50 hover:text-white"
                      }`}
                    >
                      <ImageIcon size={10} />
                      Image
                    </button>
                  </div>

                  {serverIconType === "emoji" ? (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl">
                        {serverEmoji || "🔥"}
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          value={serverEmoji}
                          onChange={(e) => setServerEmoji(e.target.value.trim().slice(0, 2))}
                          className="w-[80px] text-center bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10 transition-all"
                          placeholder="🔥"
                        />
                        <span className="text-[9px] text-white/30 ml-2 italic">Insert server emoji</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      {serverImageBase64 ? (
                        <div className="relative group/srvimg w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-black/20 shrink-0">
                          <img 
                            src={serverImageBase64} 
                            alt="Server avatar" 
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setServerImageBase64("")}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover/srvimg:opacity-100 transition-opacity flex items-center justify-center text-[8px] font-bold text-white cursor-pointer"
                          >
                            Reset
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => serverFileInputRef.current?.click()}
                          className="w-12 h-12 rounded-xl bg-white/5 border-2 border-dashed border-white/10 hover:border-purple-500/30 hover:bg-white/[0.08] transition-all flex items-center justify-center text-white/40 hover:text-white cursor-pointer"
                        >
                          <Upload size={14} />
                        </button>
                      )}
                      
                      <div className="flex-1">
                        <button
                          type="button"
                          onClick={() => serverFileInputRef.current?.click()}
                          className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[10px] font-semibold text-white hover:bg-white/10 transition-all cursor-pointer"
                        >
                          Choose Image File
                        </button>
                        <p className="text-[9px] text-white/30 mt-1">Recommended size: square image (PNG/JPG)</p>
                      </div>
                      
                      <input
                        type="file"
                        ref={serverFileInputRef}
                        onChange={handleServerImageUpload}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                  )}
                </div>

                {/* Submit button bar */}
                <div className="mt-auto pt-6 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(124,58,237,0.3)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.4)] cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
