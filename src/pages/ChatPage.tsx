import React, { useState, useRef, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { getNotifications, markAllRead } from '../services/api';
import type { User, Notification } from '../types/types';
import './ChatPage.css';

interface ChatPageProps {
    user: User;
    onLogout: () => void;
}

export default function ChatPage({ user, onLogout }: ChatPageProps) {
    const [roomId, setRoomId] = useState('general');
    const [roomInput, setRoomInput] = useState('');
    const [messageInput, setMessageInput] = useState('');
    const [rooms, setRooms] = useState<string[]>(['general', 'random', 'dev']);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showSidebar, setShowSidebar] = useState(true);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { messages, sendMessage, status } = useWebSocket(roomId, !!user);

    // 메시지 스크롤
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // 알림 주기적 조회
    useEffect(() => {
        if (!user) return;
        const fetchNotifications = async () => {
            try {
                const data = await getNotifications(user.id);
                setNotifications(data.notifications || []);
                setUnreadCount(data.unread_count || 0);
            } catch {
                // 알림 서비스 미연결 시 무시
            }
        };
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 15000);
        return () => clearInterval(interval);
    }, [user]);

    const handleSend = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!messageInput.trim()) return;
        sendMessage(messageInput.trim());
        setMessageInput('');
    };

    const handleJoinRoom = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!roomInput.trim()) return;
        const newRoom = roomInput.trim();
        if (!rooms.includes(newRoom)) {
            setRooms(prev => [...prev, newRoom]);
        }
        setRoomId(newRoom);
        setRoomInput('');
    };

    const handleMarkRead = async () => {
        try {
            await markAllRead(user.id);
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch (err) {
            console.error(err);
        }
    };

    const formatTime = (dateStr?: string): string => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="chat-layout">
            {/* ── 사이드바 ── */}
            <aside className={`sidebar ${showSidebar ? '' : 'sidebar-hidden'}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                        <span>Chat</span>
                    </div>
                    <button className="btn-icon" onClick={() => setShowSidebar(false)} title="사이드바 닫기">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                            <path d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
                        </svg>
                    </button>
                </div>

                {/* 방 목록 */}
                <div className="sidebar-section">
                    <div className="sidebar-section-title">채팅방</div>
                    <div className="room-list">
                        {rooms.map((r) => (
                            <button
                                key={r}
                                className={`room-item ${r === roomId ? 'room-active' : ''}`}
                                onClick={() => setRoomId(r)}
                            >
                                <span className="room-hash">#</span>
                                <span className="room-name">{r}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 방 추가 */}
                <form onSubmit={handleJoinRoom} className="room-join-form">
                    <input
                        type="text"
                        className="input room-input"
                        placeholder="방 이름 입력..."
                        value={roomInput}
                        onChange={(e) => setRoomInput(e.target.value)}
                    />
                </form>

                {/* 하단 유저 정보 */}
                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">
                            U
                        </div>
                        <div className="user-details">
                            <div className="user-name">User #{user?.id}</div>
                            <div className="user-status-dot">
                                <span className="status-dot online" />
                                <span>온라인</span>
                            </div>
                        </div>
                    </div>
                    <button className="btn-icon" onClick={onLogout} title="로그아웃">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                        </svg>
                    </button>
                </div>
            </aside>

            {/* ── 메인 채팅 영역 ── */}
            <main className="chat-main">
                {/* 상단 바 */}
                <header className="chat-header">
                    <div className="chat-header-left">
                        {!showSidebar && (
                            <button className="btn-icon" onClick={() => setShowSidebar(true)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                                    <path d="M3 12h18M3 6h18M3 18h18" />
                                </svg>
                            </button>
                        )}
                        <div className="chat-room-info">
                            <h2># {roomId}</h2>
                            <span className={`connection-badge ${status}`}>
                                {status === 'connected' ? '연결됨' : status === 'connecting' ? '연결 중...' : '연결 끊김'}
                            </span>
                        </div>
                    </div>

                    <div className="chat-header-right">
                        {/* 알림 버튼 */}
                        <div className="notification-wrapper">
                            <button
                                className="btn-icon notification-btn"
                                onClick={() => setShowNotifications(!showNotifications)}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
                                </svg>
                                {unreadCount > 0 && (
                                    <span className="notification-badge">{unreadCount}</span>
                                )}
                            </button>

                            {/* 알림 드롭다운 */}
                            {showNotifications && (
                                <div className="notification-dropdown">
                                    <div className="notification-header">
                                        <span>알림</span>
                                        {unreadCount > 0 && (
                                            <button className="notification-mark-read" onClick={handleMarkRead}>
                                                모두 읽음
                                            </button>
                                        )}
                                    </div>
                                    <div className="notification-list">
                                        {notifications.length === 0 ? (
                                            <div className="notification-empty">알림이 없습니다</div>
                                        ) : (
                                            notifications.map((n, i) => (
                                                <div key={i} className={`notification-item ${!n.is_read ? 'unread' : ''}`}>
                                                    <div className="notification-content">
                                                        <strong>{n.sender_username}</strong>
                                                        <span className="notification-room">#{n.room_id}</span>
                                                    </div>
                                                    <p className="notification-text">{n.content}</p>
                                                    <span className="notification-time">{formatTime(n.created_at)}</span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* 메시지 영역 */}
                <div className="messages-container">
                    <div className="messages-list">
                        {messages.length === 0 && (
                            <div className="messages-empty">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                                <h3>#{roomId}에 오신 것을 환영합니다</h3>
                                <p>이 채팅방의 첫 메시지를 보내보세요!</p>
                            </div>
                        )}

                        {messages.map((msg, i) => {
                            const isSystem = msg.type === 'join' || msg.type === 'leave';
                            const isMe = msg.sender_id === user?.id;

                            if (isSystem) {
                                return (
                                    <div key={i} className="message-system" style={{ animation: 'fadeIn 0.3s ease' }}>
                                        <span>{msg.content}</span>
                                    </div>
                                );
                            }

                            return (
                                <div
                                    key={i}
                                    className={`message ${isMe ? 'message-me' : ''}`}
                                    style={{ animation: 'fadeIn 0.3s ease' }}
                                >
                                    <div className="message-avatar">
                                        {(msg.sender_username || '?').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="message-body">
                                        <div className="message-meta">
                                            <span className="message-sender">{msg.sender_username || `User #${msg.sender_id}`}</span>
                                            <span className="message-time">{formatTime(msg.created_at)}</span>
                                        </div>
                                        <div className="message-content">{msg.content}</div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* 입력 영역 */}
                <form className="message-input-form" onSubmit={handleSend}>
                    <div className="message-input-wrapper">
                        <input
                            type="text"
                            className="input message-input"
                            placeholder={`#${roomId}에 메시지 보내기...`}
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            disabled={status !== 'connected'}
                        />
                        <button
                            type="submit"
                            className="send-btn"
                            disabled={status !== 'connected' || !messageInput.trim()}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                            </svg>
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
