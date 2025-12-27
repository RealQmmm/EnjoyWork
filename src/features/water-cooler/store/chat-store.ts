import { create } from "zustand";

export interface Message {
    id: string;
    userId: string;
    username: string;
    content: string;
    type?: 'text' | 'file' | 'image';
    fileUrl?: string;
    fileName?: string;
    fileSize?: number;
    timestamp: number;
    avatar?: string;
}

export interface User {
    id: string;
    username: string;
    avatar?: string;
    online: boolean;
}

interface ChatState {
    messages: Message[];
    users: User[];
    currentUser: User | null;
    isConnected: boolean;
    isTyping: Record<string, boolean>;

    // Actions
    addMessage: (message: Message) => void;
    setMessages: (messages: Message[]) => void;
    addUser: (user: User) => void;
    removeUser: (userId: string) => void;
    setUsers: (users: User[]) => void;
    setCurrentUser: (user: User | null) => void;
    setConnected: (connected: boolean) => void;
    setUserTyping: (userId: string, typing: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
    messages: [],
    users: [],
    currentUser: null,
    isConnected: false,
    isTyping: {},

    addMessage: (message) =>
        set((state) => ({
            messages: [...state.messages, message],
        })),

    setMessages: (messages) => set({ messages }),

    addUser: (user) =>
        set((state) => ({
            users: [...state.users.filter((u) => u.id !== user.id), user],
        })),

    removeUser: (userId) =>
        set((state) => ({
            users: state.users.filter((u) => u.id !== userId),
        })),

    setUsers: (users) => set({ users }),

    setCurrentUser: (user) => set({ currentUser: user }),

    setConnected: (connected) => set({ isConnected: connected }),

    setUserTyping: (userId, typing) =>
        set((state) => ({
            isTyping: { ...state.isTyping, [userId]: typing },
        })),
}));
