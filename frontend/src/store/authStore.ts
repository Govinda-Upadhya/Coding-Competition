import { create } from "zustand";
import { io, Socket } from "socket.io-client";

type SocketState = {
  socket: Socket | null;
  connected: boolean;

  connect: () => void;
  disconnect: () => void;
};

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  connected: false,

  connect: () => {
    const existing = get().socket;

    // 🛑 prevent duplicate connections
    if (existing && existing.connected) {
      return;
    }

    const socket = io("http://localhost:3000", {
      auth: {
        token: localStorage.getItem("token"),
      },
    });

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
      set({ connected: true });
    });

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
      set({ connected: false });
    });

    set({ socket });
  },

  disconnect: () => {
    const socket = get().socket;

    if (socket) {
      socket.disconnect();
      set({ socket: null, connected: false });
    }
  },
}));
type Admin = {
  id: string;
  username: string;
  email: string;
  profile?: string;
};

type AuthState = {
  admin: Admin | null;
  setAdmin: (admin: Admin) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  admin: null,

  setAdmin: (admin) => set({ admin }),

  logout: () => set({ admin: null }),
}));
type Participant = {
  id: string;
  username: string;
  email: string;
  profile?: string;
};

type ParticipantAuthState = {
  participant: Participant | null;
  setParticipant: (participant: Participant) => void;
  logout: () => void;
};

export const useParticipantAuthStore = create<ParticipantAuthState>((set) => ({
  participant: null,

  setParticipant: (participant) => set({ participant }),

  logout: () => set({ participant: null }),
}));
