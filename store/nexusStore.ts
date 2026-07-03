import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Server {
  id: string;
  name: string;
  icon: string;
  color: "red" | "green" | "purple" | "amber" | "grey";
  description?: string;
  inviteCode: string;
  ownerId?: string;
}

export interface Channel {
  id: string;
  serverId: string;
  name: string;
  type: "text" | "canvas" | "voice";
  description?: string;
  position?: number;
  bitrate?: number;
  userLimit?: number;
}

export interface Reaction {
  emoji: string;
  users: string[]; // usernames
}

export interface Attachment {
  url: string;      // base64 or remote URL
  name: string;
  type: string;     // MIME type
  size?: number;
}

export interface Message {
  id: string;
  channelId: string;
  user: string;
  text: string;
  timestamp: string;
  color: string;
  edited?: boolean;
  reactions?: Reaction[];
  attachments?: Attachment[];
}

export interface Member {
  id: string;
  username: string;
  status: "online" | "offline" | "idle";
  color: string;
  activity?: string;
  role?: "admin" | "mod" | "member";
}

export interface DmChannel {
  id: string;
  userOneId: string;   // username
  userTwoId: string;   // username
}

export interface Role {
  id: string;
  serverId: string;
  name: string;
  color: string;
  permissions: number; // bitfield (simplified — BigInt for Supabase later)
}

export type RelationshipType = "friend" | "pending_in" | "pending_out" | "blocked";
export interface Relationship {
  userId: string;       // current user
  targetUsername: string;
  type: RelationshipType;
}

export interface VoiceState {
  userId: string;
  channelId: string;
  muted: boolean;
  deafened: boolean;
}

export interface CurrentUser {
  username: string;
  color: string;
  bio?: string;
  avatar?: string;
  isOnboarded?: boolean;
}

// ─── Store interface ──────────────────────────────────────────────────────────

interface GoonState {
  // Core data
  servers: Server[];
  channels: Record<string, Channel[]>;
  messages: Record<string, Message[]>;
  members: Record<string, Member[]>;
  currentUser: CurrentUser | null;

  // DMs
  dmChannels: DmChannel[];
  dmMessages: Record<string, Message[]>;

  // Roles
  roles: Record<string, Role[]>; // serverId → roles

  // Relationships (friend system)
  relationships: Relationship[];

  // Voice
  voiceStates: VoiceState[];

  // ── Auth actions ──
  setCurrentUser: (user: CurrentUser | null) => void;
  updateCurrentUser: (updates: Partial<CurrentUser>) => void;
  completeOnboarding: () => void;

  // ── Message actions ──
  addMessage: (channelId: string, user: string, text: string, color: string, attachments?: Attachment[]) => void;
  editMessage: (channelId: string, messageId: string, newText: string) => void;
  deleteMessage: (channelId: string, messageId: string) => void;
  addReaction: (channelId: string, messageId: string, emoji: string, username: string) => void;
  removeReaction: (channelId: string, messageId: string, emoji: string, username: string) => void;

  // ── Server actions ──
  addServer: (server: Server, defaultChannels: Channel[]) => void;
  updateServer: (serverId: string, updates: Partial<Server>) => void;

  // ── DM actions ──
  openDm: (targetUsername: string, currentUsername: string) => string;
  addDmMessage: (dmId: string, user: string, text: string, color: string) => void;

  // ── Role actions ──
  addRole: (serverId: string, role: Role) => void;
  removeRole: (serverId: string, roleId: string) => void;

  // ── Friend actions ──
  sendFriendRequest: (targetUsername: string) => void;
  acceptFriendRequest: (targetUsername: string) => void;
  removeFriend: (targetUsername: string) => void;

  // ── Voice actions ──
  joinVoice: (channelId: string) => void;
  leaveVoice: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

function makeInvite() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useGoonStore = create<GoonState>()(
  persist(
    (set, get) => ({
      servers: [
        { id: "rizz-hq",   name: "RIZZ HQ",   icon: "🔥", color: "red",    description: "The main server. Full send.", inviteCode: "RIZZHQ" },
        { id: "sigma-lab", name: "SIGMA LAB", icon: "⚗️", color: "green",  description: "Grind, experiment, level up.", inviteCode: "SIGLAB" },
        { id: "the-void",  name: "THE VOID",  icon: "🌌", color: "purple", description: "No rules. Pure chaos canvas.", inviteCode: "VOID99" },
        { id: "my-space",  name: "MY SPACE",  icon: "🧠", color: "amber",  description: "Your private moodboard & notes.", inviteCode: "MYSPCE" },
      ],

      channels: {
        "rizz-hq": [
          { id: "rizz-general",       serverId: "rizz-hq",   name: "general",          type: "text",   description: "Main chat",           position: 0 },
          { id: "rizz-announcements", serverId: "rizz-hq",   name: "announcements",    type: "text",   description: "Big moves only",      position: 1 },
          { id: "rizz-shitpost",      serverId: "rizz-hq",   name: "shitpost",         type: "text",   description: "Zero filter zone",    position: 2 },
          { id: "rizz-voice-main",    serverId: "rizz-hq",   name: "General Voice",    type: "voice",  description: "Chill room",          position: 3, bitrate: 64000, userLimit: 10 },
          { id: "rizz-voice-grind",   serverId: "rizz-hq",   name: "Grind Room",       type: "voice",  description: "Focus mode",          position: 4, bitrate: 64000, userLimit: 5  },
          { id: "rizz-moodboard",     serverId: "rizz-hq",   name: "moodboard",        type: "canvas", description: "Shared vision board", position: 5 },
          { id: "rizz-roadmap",       serverId: "rizz-hq",   name: "roadmap",          type: "canvas", description: "Where are we going",  position: 6 },
        ],
        "sigma-lab": [
          { id: "lab-grind",          serverId: "sigma-lab", name: "grind-log",        type: "text",   description: "Daily grind updates", position: 0 },
          { id: "lab-strats",         serverId: "sigma-lab", name: "strats",           type: "text",   description: "Alpha only",          position: 1 },
          { id: "lab-voice",          serverId: "sigma-lab", name: "Lab Voice",        type: "voice",  description: "Experiment room",     position: 2, bitrate: 64000 },
          { id: "lab-canvas",         serverId: "sigma-lab", name: "experiment-board", type: "canvas", description: "R&D moodboard",       position: 3 },
        ],
        "the-void": [
          { id: "void-chat",          serverId: "the-void",  name: "speak-to-void",   type: "text",   description: "It listens.",         position: 0 },
          { id: "void-voice",         serverId: "the-void",  name: "The Abyss",       type: "voice",  description: "Silent room",         position: 1, bitrate: 64000 },
          { id: "void-canvas",        serverId: "the-void",  name: "void-canvas",     type: "canvas", description: "Infinite dark space", position: 2 },
        ],
        "my-space": [
          { id: "private-journal",    serverId: "my-space",  name: "journal",         type: "text",   description: "Private thoughts",    position: 0 },
          { id: "private-canvas",     serverId: "my-space",  name: "my-moodboard",    type: "canvas", description: "Personal workspace",  position: 1 },
          { id: "private-ideas",      serverId: "my-space",  name: "ideas-dump",      type: "canvas", description: "Unfiltered ideas",    position: 2 },
        ],
      },

      messages: {
        "rizz-general": [
          { id: "1", channelId: "rizz-general", user: "system",      text: "🔥 RIZZ HQ IS LIVE. WELCOME TO THE SPACE.",                timestamp: "00:00", color: "#ff0033", reactions: [{ emoji: "🔥", users: ["giga_dev", "sigmaboy_99"] }] },
          { id: "2", channelId: "rizz-general", user: "giga_dev",    text: "what's the vibe today?",                                  timestamp: "09:14", color: "#00ff66" },
          { id: "3", channelId: "rizz-general", user: "looksmaxxer", text: "built different fr fr. check the moodboard channel",      timestamp: "09:16", color: "#a855f7" },
          { id: "4", channelId: "rizz-general", user: "sigmaboy_99", text: "bro the canvas is actually fire. dragged like 10 nodes already", timestamp: "09:20", color: "#f59e0b", reactions: [{ emoji: "💀", users: ["looksmaxxer"] }] },
          { id: "5", channelId: "rizz-general", user: "giga_dev",    text: "yes you can see other people's cursors move in real time too", timestamp: "09:21", color: "#00ff66" },
        ],
        "rizz-announcements": [
          { id: "a1", channelId: "rizz-announcements", user: "ADMIN",      text: "🚨 GoonBoard v2 dropped. Brutalist aesthetic locked in. Canvas is spatial. Chat is fire.", timestamp: "08:00", color: "#ff0033" },
        ],
        "rizz-shitpost": [
          { id: "s1", channelId: "rizz-shitpost", user: "sigmaboy_99", text: "mewing so hard my jaw is a separate entity", timestamp: "02:45", color: "#f59e0b" },
          { id: "s2", channelId: "rizz-shitpost", user: "looksmaxxer", text: "💀💀💀",                                               timestamp: "02:46", color: "#a855f7" },
        ],
        "lab-grind": [
          { id: "g1", channelId: "lab-grind",     user: "grinder_x",  text: "Day 47 of no distractions. Canvas nodes organized. Mind clear.", timestamp: "06:00", color: "#00ff66" },
        ],
        "void-chat": [
          { id: "v1", channelId: "void-chat",     user: "void_walker", text: "...",                                                  timestamp: "??:??", color: "#6366f1" },
        ],
        "private-journal": [
          { id: "j1", channelId: "private-journal", user: "you",     text: "This is your private space. No one else can read this.", timestamp: "now",   color: "#f59e0b" },
        ],
      },

      members: {
        "rizz-hq": [
          { id: "m-1", username: "giga_dev",    status: "online",  color: "#00ff66", activity: "Building the canvas",  role: "admin"  },
          { id: "m-2", username: "looksmaxxer", status: "online",  color: "#a855f7", activity: "Mewing",               role: "mod"    },
          { id: "m-3", username: "sigmaboy_99", status: "online",  color: "#f59e0b", activity: "Shitposting",          role: "member" },
          { id: "m-4", username: "void_walker", status: "idle",    color: "#6366f1", activity: "Staring at the void",  role: "member" },
          { id: "m-5", username: "grinder_x",   status: "offline", color: "#737373",                                   role: "member" },
        ],
        "sigma-lab": [
          { id: "m-1", username: "giga_dev",    status: "online",  color: "#00ff66", activity: "Experimenting",        role: "admin"  },
          { id: "m-2", username: "looksmaxxer", status: "online",  color: "#a855f7", activity: "Optimizing jaw angle", role: "member" },
          { id: "m-3", username: "grinder_x",   status: "online",  color: "#737373", activity: "Day 47 grind",         role: "member" },
        ],
        "the-void": [
          { id: "m-4", username: "void_walker", status: "online",  color: "#6366f1", activity: "Existing",             role: "admin"  },
        ],
        "my-space": [
          { id: "me",  username: "you",          status: "online",  color: "#f59e0b", activity: "Creating",             role: "admin"  },
        ],
      },

      // DMs
      dmChannels: [],
      dmMessages: {},

      // Roles
      roles: {
        "rizz-hq": [
          { id: "role-admin", serverId: "rizz-hq", name: "Admin",  color: "#EF4444", permissions: 0xFFFFFFFF },
          { id: "role-mod",   serverId: "rizz-hq", name: "Mod",    color: "#A855F7", permissions: 0x00000008 },
          { id: "role-member",serverId: "rizz-hq", name: "Member", color: "#737373", permissions: 0x00000001 },
        ],
      },

      // Relationships
      relationships: [
        { userId: "you", targetUsername: "giga_dev",    type: "friend"      },
        { userId: "you", targetUsername: "looksmaxxer", type: "pending_in"  },
        { userId: "you", targetUsername: "grinder_x",   type: "pending_out" },
      ],

      // Voice
      voiceStates: [],

      // Current user — note: null means logged out
      currentUser: null,

      // ── Auth ──────────────────────────────────────────────────────────────

      setCurrentUser: (user) => set({ currentUser: user }),

      updateCurrentUser: (updates) =>
        set((state) => ({
          currentUser: state.currentUser ? { ...state.currentUser, ...updates } : null,
        })),

      completeOnboarding: () =>
        set((state) => ({
          currentUser: state.currentUser
            ? { ...state.currentUser, isOnboarded: true }
            : null,
        })),

      // ── Messages ──────────────────────────────────────────────────────────

      addMessage: (channelId, user, text, color, attachments) =>
        set((state) => {
          const prev = state.messages[channelId] || [];
          const newMsg: Message = {
            id: `msg-${Date.now()}-${genId()}`,
            channelId,
            user,
            text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            color,
            reactions: [],
            attachments: attachments || [],
          };
          return { messages: { ...state.messages, [channelId]: [...prev, newMsg] } };
        }),

      editMessage: (channelId, messageId, newText) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [channelId]: (state.messages[channelId] || []).map((m) =>
              m.id === messageId ? { ...m, text: newText, edited: true } : m
            ),
          },
        })),

      deleteMessage: (channelId, messageId) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [channelId]: (state.messages[channelId] || []).filter((m) => m.id !== messageId),
          },
        })),

      addReaction: (channelId, messageId, emoji, username) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [channelId]: (state.messages[channelId] || []).map((m) => {
              if (m.id !== messageId) return m;
              const reactions = m.reactions || [];
              const existing = reactions.find((r) => r.emoji === emoji);
              if (existing) {
                if (existing.users.includes(username)) return m; // already reacted
                return { ...m, reactions: reactions.map((r) => r.emoji === emoji ? { ...r, users: [...r.users, username] } : r) };
              }
              return { ...m, reactions: [...reactions, { emoji, users: [username] }] };
            }),
          },
        })),

      removeReaction: (channelId, messageId, emoji, username) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [channelId]: (state.messages[channelId] || []).map((m) => {
              if (m.id !== messageId) return m;
              const reactions = (m.reactions || [])
                .map((r) => r.emoji === emoji ? { ...r, users: r.users.filter((u) => u !== username) } : r)
                .filter((r) => r.users.length > 0);
              return { ...m, reactions };
            }),
          },
        })),

      // ── Servers ───────────────────────────────────────────────────────────

      addServer: (server, defaultChannels) =>
        set((state) => ({
          servers: [...state.servers, server],
          channels: { ...state.channels, [server.id]: defaultChannels },
          messages: { ...state.messages },
          members: { ...state.members, [server.id]: state.currentUser ? [{ id: "me", username: state.currentUser.username, status: "online", color: state.currentUser.color, role: "admin" }] : [] },
          roles: { ...state.roles, [server.id]: [{ id: `${server.id}-admin`, serverId: server.id, name: "Admin", color: "#A855F7", permissions: 0xFFFFFFFF }] },
        })),

      updateServer: (serverId, updates) =>
        set((state) => ({
          servers: state.servers.map((s) => s.id === serverId ? { ...s, ...updates } : s),
        })),

      // ── DMs ───────────────────────────────────────────────────────────────

      openDm: (targetUsername, currentUsername) => {
        const state = get();
        const existing = state.dmChannels.find(
          (d) =>
            (d.userOneId === currentUsername && d.userTwoId === targetUsername) ||
            (d.userOneId === targetUsername  && d.userTwoId === currentUsername)
        );
        if (existing) return existing.id;

        const id = `dm-${genId()}`;
        const newDm: DmChannel = { id, userOneId: currentUsername, userTwoId: targetUsername };
        set((s) => ({ dmChannels: [...s.dmChannels, newDm], dmMessages: { ...s.dmMessages, [id]: [] } }));
        return id;
      },

      addDmMessage: (dmId, user, text, color) =>
        set((state) => {
          const prev = state.dmMessages[dmId] || [];
          const newMsg: Message = {
            id: `dm-msg-${Date.now()}`,
            channelId: dmId,
            user,
            text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            color,
            reactions: [],
          };
          return { dmMessages: { ...state.dmMessages, [dmId]: [...prev, newMsg] } };
        }),

      // ── Roles ─────────────────────────────────────────────────────────────

      addRole: (serverId, role) =>
        set((state) => ({
          roles: { ...state.roles, [serverId]: [...(state.roles[serverId] || []), role] },
        })),

      removeRole: (serverId, roleId) =>
        set((state) => ({
          roles: { ...state.roles, [serverId]: (state.roles[serverId] || []).filter((r) => r.id !== roleId) },
        })),

      // ── Friends ───────────────────────────────────────────────────────────

      sendFriendRequest: (targetUsername) =>
        set((state) => {
          const me = state.currentUser?.username;
          if (!me) return {};
          const exists = state.relationships.find((r) => r.targetUsername === targetUsername);
          if (exists) return {};
          return { relationships: [...state.relationships, { userId: me, targetUsername, type: "pending_out" }] };
        }),

      acceptFriendRequest: (targetUsername) =>
        set((state) => ({
          relationships: state.relationships.map((r) =>
            r.targetUsername === targetUsername ? { ...r, type: "friend" } : r
          ),
        })),

      removeFriend: (targetUsername) =>
        set((state) => ({
          relationships: state.relationships.filter((r) => r.targetUsername !== targetUsername),
        })),

      // ── Voice ─────────────────────────────────────────────────────────────

      joinVoice: (channelId) =>
        set((state) => {
          const me = state.currentUser?.username;
          if (!me) return {};
          const filtered = state.voiceStates.filter((v) => v.userId !== me);
          return { voiceStates: [...filtered, { userId: me, channelId, muted: false, deafened: false }] };
        }),

      leaveVoice: () =>
        set((state) => {
          const me = state.currentUser?.username;
          return { voiceStates: state.voiceStates.filter((v) => v.userId !== me) };
        }),

      toggleMute: () =>
        set((state) => {
          const me = state.currentUser?.username;
          return { voiceStates: state.voiceStates.map((v) => v.userId === me ? { ...v, muted: !v.muted } : v) };
        }),

      toggleDeafen: () =>
        set((state) => {
          const me = state.currentUser?.username;
          return { voiceStates: state.voiceStates.map((v) => v.userId === me ? { ...v, deafened: !v.deafened } : v) };
        }),
    }),
    {
      name: "goonboard-store",
      partialize: (state) => ({
        messages:      state.messages,
        currentUser:   state.currentUser,
        dmChannels:    state.dmChannels,
        dmMessages:    state.dmMessages,
        relationships: state.relationships,
      }),
    }
  )
);

// Backwards compat alias
export const useNexusStore = useGoonStore;
