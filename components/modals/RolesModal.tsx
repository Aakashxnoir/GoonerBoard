"use client";

import React, { useState } from "react";
import { X, Plus, Trash2, Shield } from "lucide-react";
import { useGoonStore, type Role } from "@/store/nexusStore";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
  /** When true, renders without the outer backdrop + card frame (used inside SettingsModal) */
  embedded?: boolean;
}

const ROLE_COLORS = [
  "#EF4444", "#F97316", "#F59E0B", "#22C55E",
  "#3B82F6", "#8B5CF6", "#A855F7", "#EC4899",
  "#6366F1", "#14B8A6", "#737373", "#FFFFFF",
];

const PERMISSIONS = [
  { label: "View Channels",   bit: 0x00000400, desc: "Can see channels" },
  { label: "Send Messages",   bit: 0x00000800, desc: "Can send messages" },
  { label: "Manage Messages", bit: 0x00002000, desc: "Can delete others' messages" },
  { label: "Kick Members",    bit: 0x00000002, desc: "Can kick members from server" },
  { label: "Ban Members",     bit: 0x00000004, desc: "Can ban members" },
  { label: "Manage Channels", bit: 0x00000010, desc: "Can create and edit channels" },
  { label: "Manage Server",   bit: 0x00000020, desc: "Can edit server settings" },
  { label: "Administrator",   bit: 0x00000008, desc: "All permissions, cannot be restricted" },
];

export function RolesModal({ isOpen, onClose, serverId, embedded = false }: Props) {
  const { roles, addRole, removeRole } = useGoonStore();
  const serverRoles = roles[serverId] ?? [];

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(serverRoles[0]?.id ?? null);
  const [newRoleName, setNewRoleName]        = useState("");
  const [newRoleColor, setNewRoleColor]      = useState("#8B5CF6");
  const [showCreate, setShowCreate]          = useState(false);

  if (!isOpen) return null;

  const selectedRole = serverRoles.find((r) => r.id === selectedRoleId) ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    const role: Role = {
      id:          `role-${Date.now()}`,
      serverId,
      name:        newRoleName.trim(),
      color:       newRoleColor,
      permissions: 0x00000c01,
    };
    addRole(serverId, role);
    setSelectedRoleId(role.id);
    setNewRoleName("");
    setShowCreate(false);
  };

  const hasPermission = (role: Role, bit: number) => (role.permissions & bit) === bit;

  const togglePermission = (bit: number) => {
    if (!selectedRole) return;
    const updated = hasPermission(selectedRole, bit)
      ? selectedRole.permissions & ~bit
      : selectedRole.permissions | bit;
    useGoonStore.setState((state) => ({
      roles: {
        ...state.roles,
        [serverId]: (state.roles[serverId] ?? []).map((r) =>
          r.id === selectedRole.id ? { ...r, permissions: updated } : r
        ),
      },
    }));
  };

  const inner = (
    <div className="w-full flex" style={{ minHeight: embedded ? "360px" : "520px", height: embedded ? "100%" : undefined }}>

      {/* ── Left: Role list ── */}
      <aside className="w-44 shrink-0 flex flex-col border-r border-white/5 bg-black/20">
        {!embedded && (
          <div className="h-12 px-4 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-2">
              <Shield size={13} style={{ color: "#A855F7" }} />
              <span className="text-xs font-bold text-white tracking-wide">Roles</span>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors cursor-pointer">
              <X size={13} />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-2 px-2 custom-scrollbar">
          {serverRoles.map((role) => (
            <button
              key={role.id}
              onClick={() => { setSelectedRoleId(role.id); setShowCreate(false); }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs font-semibold transition-all cursor-pointer mb-0.5"
              style={{
                background: selectedRoleId === role.id ? "rgba(168,85,247,0.15)" : "transparent",
                color:      selectedRoleId === role.id ? "#fff" : "rgba(255,255,255,0.5)",
                borderLeft: `2px solid ${selectedRoleId === role.id ? role.color : "transparent"}`,
              }}
              onMouseEnter={(e) => { if (selectedRoleId !== role.id) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
              onMouseLeave={(e) => { if (selectedRoleId !== role.id) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: role.color }} />
              <span className="truncate">{role.name}</span>
            </button>
          ))}
        </div>

        <div className="p-2 border-t border-white/5">
          <button
            onClick={() => { setShowCreate(true); setSelectedRoleId(null); }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-white/50 hover:text-white transition-all cursor-pointer"
            style={{ background: showCreate ? "rgba(168,85,247,0.12)" : "rgba(255,255,255,0.03)", border: "1px dashed rgba(255,255,255,0.08)" }}
          >
            <Plus size={12} />
            New Role
          </button>
        </div>
      </aside>

      {/* ── Right: Edit panel ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {!embedded && (
          <div className="h-12 px-5 flex items-center border-b border-white/5">
            <h2 className="text-sm font-bold text-white">
              {showCreate ? "Create New Role" : selectedRole ? `Edit — ${selectedRole.name}` : "Select a role"}
            </h2>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {showCreate ? (
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Role Name *</label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/60 transition-all"
                  placeholder="e.g. Moderator"
                  maxLength={30}
                  autoFocus
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Role Color</label>
                <div className="flex flex-wrap gap-2">
                  {ROLE_COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => setNewRoleColor(c)}
                      className="w-7 h-7 rounded-full transition-transform hover:scale-110 cursor-pointer flex items-center justify-center"
                      style={{ background: c, boxShadow: newRoleColor === c ? `0 0 0 2px #0B0D14, 0 0 0 4px ${c}` : "none" }}
                    >
                      {newRoleColor === c && <div className="w-2 h-2 rounded-full bg-white" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 mt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-2 rounded-xl text-xs font-semibold text-white/50 hover:text-white border border-white/5 hover:bg-white/5 transition-all cursor-pointer">Cancel</button>
                <button type="submit" className="flex-[2] py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all cursor-pointer">Create Role</button>
              </div>
            </form>
          ) : selectedRole ? (
            <div className="flex flex-col gap-5">
              {/* Color picker */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Role Color</label>
                <div className="flex flex-wrap gap-2">
                  {ROLE_COLORS.map((c) => (
                    <button key={c} type="button"
                      onClick={() => useGoonStore.setState((state) => ({ roles: { ...state.roles, [serverId]: (state.roles[serverId] ?? []).map((r) => r.id === selectedRole.id ? { ...r, color: c } : r) } }))}
                      className="w-7 h-7 rounded-full transition-transform hover:scale-110 cursor-pointer flex items-center justify-center"
                      style={{ background: c, boxShadow: selectedRole.color === c ? `0 0 0 2px #0B0D14, 0 0 0 4px ${c}` : "none" }}
                    >
                      {selectedRole.color === c && <div className="w-2 h-2 rounded-full bg-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Permissions */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Permissions</label>
                <div className="flex flex-col gap-1.5">
                  {PERMISSIONS.map((perm) => {
                    const active = hasPermission(selectedRole, perm.bit);
                    return (
                      <div key={perm.bit} className="flex items-center justify-between px-3 py-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div>
                          <div className="text-xs font-semibold text-white">{perm.label}</div>
                          <div className="text-[10px] text-white/30 mt-0.5">{perm.desc}</div>
                        </div>
                        <button
                          onClick={() => togglePermission(perm.bit)}
                          className="relative w-9 h-5 rounded-full transition-all duration-200 cursor-pointer shrink-0"
                          style={{ background: active ? "#A855F7" : "rgba(255,255,255,0.1)" }}
                        >
                          <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-200" style={{ left: active ? "calc(100% - 18px)" : "2px" }} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Delete */}
              {!["role-admin", "role-mod", "role-member"].includes(selectedRole.id) && (
                <button
                  onClick={() => { removeRole(serverId, selectedRole.id); setSelectedRoleId(serverRoles[0]?.id ?? null); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-white hover:bg-red-500/20 border border-red-500/20 transition-all cursor-pointer w-fit"
                >
                  <Trash2 size={12} />
                  Delete Role
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-white/20 text-sm">Select a role to edit</div>
          )}
        </div>
      </main>
    </div>
  );

  if (embedded) return inner;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-2xl h-[520px] rounded-2xl overflow-hidden"
        style={{ background: "rgba(15,17,28,0.97)", border: "1px solid rgba(255,255,255,0.10)", boxShadow: "0 32px 80px rgba(0,0,0,0.7)" }}
      >
        <div className="h-12 px-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
            <Shield size={13} style={{ color: "#A855F7" }} />
            <span className="text-xs font-bold text-white tracking-wide">Roles</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors cursor-pointer">
            <X size={13} />
          </button>
        </div>
        {inner}
      </div>
    </div>
  );
}
