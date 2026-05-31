import { create, type StateCreator } from "zustand";
import type { IUser, IMessage, IOnlineUser } from "../types/index.js";
import { connectSocket, disconnectSocket } from "../lib/socket-client.js";
import { Socket } from "socket.io-client";

interface IAuthStore {
  token: string | null;
  user: IUser | null;
  is_authenticated: boolean;
  setAuth: (token: string, user: IUser) => void;
  clearAuth: () => void;
}

interface IChatStore {
  messages: IMessage[];
  online_users: IOnlineUser[];
  typing_users: string[];
  socket: Socket | null;
  is_socket_connected: boolean;
  setMessages: (messages: IMessage[]) => void;
  addMessage: (message: IMessage) => void;
  setOnlineUsers: (users: IOnlineUser[]) => void;
  setTypingUser: (username: string, is_typing: boolean) => void;
  connectChatSocket: (token: string) => void;
  disconnectChatSocket: () => void;
}

interface IGeneralStore extends IAuthStore, IChatStore {}

const general_store_creator: StateCreator<IGeneralStore> = (set, get) => ({
  // Auth state
  token: localStorage.getItem("pulsechat_token"),
  user: (() => {
    const stored = localStorage.getItem("pulsechat_user");
    return stored ? (JSON.parse(stored) as IUser) : null;
  })(),
  is_authenticated: !!localStorage.getItem("pulsechat_token"),

  setAuth: (token, user) => {
    localStorage.setItem("pulsechat_token", token);
    localStorage.setItem("pulsechat_user", JSON.stringify(user));
    set({ token, user, is_authenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem("pulsechat_token");
    localStorage.removeItem("pulsechat_user");
    get().disconnectChatSocket();
    set({ token: null, user: null, is_authenticated: false });
  },

  // Chat state
  messages: [],
  online_users: [],
  typing_users: [],
  socket: null,
  is_socket_connected: false,

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  setOnlineUsers: (users) => set({ online_users: users }),

  setTypingUser: (username, is_typing) =>
    set((state) => ({
      typing_users: is_typing
        ? [...state.typing_users.filter((u) => u !== username), username]
        : state.typing_users.filter((u) => u !== username),
    })),

  connectChatSocket: (token) => {
    // If a socket already exists and is connected, do not create a new one
    const existing_socket = get().socket;
    if (existing_socket?.connected) return;

    const socket = connectSocket(token);

    // Remove any stale listeners before registering new ones
    // This prevents duplicate handlers when called more than once
    // (e.g. React StrictMode double-mount in development)
    socket.off("connect");
    socket.off("disconnect");
    socket.off("chat:message");
    socket.off("user:online");
    socket.off("chat:typing");

    socket.on("connect", () => {
      set({ is_socket_connected: true });
    });

    socket.on("disconnect", () => {
      set({ is_socket_connected: false });
    });

    socket.on("chat:message", (message: IMessage) => {
      get().addMessage(message);
    });

    socket.on("user:online", (users: IOnlineUser[]) => {
      get().setOnlineUsers(users);
    });

    socket.on("chat:typing", ({ username, is_typing }: { username: string; is_typing: boolean }) => {
      const current_user = get().user;
      if (current_user && username !== current_user.username) {
        get().setTypingUser(username, is_typing);
      }
    });

    set({ socket });
  },

  disconnectChatSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.removeAllListeners();
    }
    disconnectSocket();
    set({ socket: null, is_socket_connected: false, online_users: [], typing_users: [] });
  },
});

export const useGeneralStore = create<IGeneralStore>()(general_store_creator);
