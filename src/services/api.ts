import type { LoginResponse, RegisterResponse, NotificationResponse } from '../types/types';

const API_BASE = 'http://localhost/api';

// ── JWT 토큰 관리 ──
export const getToken = (): string | null => localStorage.getItem('token');
export const setToken = (token: string): void => { localStorage.setItem('token', token); };
export const removeToken = (): void => { localStorage.removeItem('token'); };
export const getUserId = (): string | null => localStorage.getItem('userId');
export const setUserId = (id: string | number): void => { localStorage.setItem('userId', String(id)); };

// ── API 호출 래퍼 ──
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
    };

    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: '요청 실패' }));
        throw new Error(err.detail || `HTTP ${res.status}`);
    }
    return res.json() as Promise<T>;
}

// ── User Service ──
export async function register(email: string, username: string, password: string): Promise<RegisterResponse> {
    return request<RegisterResponse>('/users/register', {
        method: 'POST',
        body: JSON.stringify({ email, username, password }),
    });
}

export async function login(email: string, password: string): Promise<LoginResponse> {
    const data = await request<LoginResponse>('/users/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    setToken(data.access_token);
    return data;
}

export async function getUser(userId: number): Promise<{ id: number; email: string; username: string }> {
    return request(`/users/${userId}`);
}

// ── Chat Service ──
export function createWebSocket(roomId: string): WebSocket {
    const token = getToken();
    const wsBase = API_BASE.replace(/^http/, 'ws');
    return new WebSocket(`${wsBase}/chat/ws/${roomId}?token=${token}`);
}

export async function getMessages(roomId: string, before: string | null = null, limit: number = 50) {
    let path = `/chat/rooms/${roomId}/messages?limit=${limit}`;
    if (before) path += `&before=${before}`;
    return request(path);
}

export async function getOnlineUsers(roomId: string) {
    return request(`/chat/rooms/${roomId}/online`);
}

// ── Notification Service ──
export async function getNotifications(userId: number): Promise<NotificationResponse> {
    return request<NotificationResponse>(`/notify/${userId}`);
}

export async function markAllRead(userId: number): Promise<void> {
    return request<void>(`/notify/${userId}/read`, { method: 'POST' });
}
