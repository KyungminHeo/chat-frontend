import React from 'react';

// ── User ──
export interface User {
    id: number;
    token: string;
}

// ── Auth Hook ──
export interface AuthState {
    user: User | null;
    login: (email: string, password: string) => Promise<LoginResponse>;
    register: (email: string, username: string, password: string) => Promise<RegisterResponse>;
    logout: () => void;
    loading: boolean;
    error: string | null;
    setError: React.Dispatch<React.SetStateAction<string | null>>;
}

// ── Chat ──
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

export interface ChatMessage {
    type: 'message' | 'join' | 'leave' | 'history';
    content: string;
    sender_id?: number;
    sender_username?: string;
    room_id?: string;
    created_at?: string;
    messages?: ChatMessage[];
}

export interface WebSocketHookReturn {
    messages: ChatMessage[];
    sendMessage: (content: string) => void;
    status: ConnectionStatus;
    setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

// ── Notification ──
export interface Notification {
    sender_username: string;
    room_id: string;
    content: string;
    created_at: string;
    is_read: boolean;
}

// ── API Responses ──
export interface LoginResponse {
    access_token: string;
}

export interface RegisterResponse {
    id: number;
    email: string;
    username: string;
}

export interface NotificationResponse {
    notifications: Notification[];
    unread_count: number;
}
