import { useState, useEffect, useRef, useCallback } from 'react';
import { createWebSocket } from '../services/api';

export function useWebSocket(roomId, isConnected) {
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState('disconnected'); // connecting | connected | disconnected
    const wsRef = useRef(null);

    // 연결
    useEffect(() => {
        if (!roomId || !isConnected) return;

        setStatus('connecting');
        const ws = createWebSocket(roomId);
        wsRef.current = ws;

        ws.onopen = () => {
            setStatus('connected');
            console.log(`[WS] Connected to room: ${roomId}`);
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'history') {
                // 입장 시 이전 메시지
                setMessages(data.messages || []);
            } else if (data.type === 'message' || data.type === 'join' || data.type === 'leave') {
                // 실시간 메시지 / 입장·퇴장 이벤트
                setMessages(prev => [...prev, data]);
            }
        };

        ws.onclose = () => {
            setStatus('disconnected');
            console.log(`[WS] Disconnected from room: ${roomId}`);
        };

        ws.onerror = (err) => {
            console.error('[WS] Error:', err);
            setStatus('disconnected');
        };

        return () => {
            ws.close();
            wsRef.current = null;
        };
    }, [roomId, isConnected]);

    // 메시지 전송
    const sendMessage = useCallback((content) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ content }));
        }
    }, []);

    return { messages, sendMessage, status, setMessages };
}
