const API_BASE = 'http://localhost/api';

// ── JWT 토큰 관리 ──
export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');
export const getUserId = () => localStorage.getItem('userId');
export const setUserId = (id) => localStorage.setItem('userId', id);

// ── API 호출 래퍼 ──
async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: '요청 실패' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── User Service ──
export async function register(email, username, password) {
  return request('/users/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  });
}

export async function login(email, password) {
  const data = await request('/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(data.access_token);
  return data;
}

export async function getUser(userId) {
  return request(`/users/${userId}`);
}

// ── Chat Service ──
export function createWebSocket(roomId) {
  const token = getToken();
  const wsBase = API_BASE.replace(/^http/, 'ws');
  return new WebSocket(`${wsBase}/chat/ws/${roomId}?token=${token}`);
}

export async function getMessages(roomId, before = null, limit = 50) {
  let path = `/chat/rooms/${roomId}/messages?limit=${limit}`;
  if (before) path += `&before=${before}`;
  return request(path);
}

export async function getOnlineUsers(roomId) {
  return request(`/chat/rooms/${roomId}/online`);
}

// ── Notification Service ──
export async function getNotifications(userId) {
  return request(`/notify/${userId}`);
}

export async function markAllRead(userId) {
  return request(`/notify/${userId}/read`, { method: 'POST' });
}
