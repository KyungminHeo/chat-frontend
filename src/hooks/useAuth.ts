import { useState, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, setUserId, removeToken, getToken, getUserId } from '../services/api';
import type { User, AuthState, LoginResponse, RegisterResponse } from '../types/types';

export function useAuth(): AuthState {
    const [user, setUser] = useState<User | null>(() => {
        const token = getToken();
        const userId = getUserId();
        if (token && userId) return { id: parseInt(userId), token };
        return null;
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const login = useCallback(async (email: string, password: string): Promise<LoginResponse> => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiLogin(email, password);
            // JWT에서 user_id 추출 (payload의 sub 필드)
            const payload = JSON.parse(atob(data.access_token.split('.')[1]));
            const userId = payload.sub;
            setUserId(userId);
            setUser({ id: parseInt(userId), token: data.access_token });
            return data;
        } catch (err) {
            const message = err instanceof Error ? err.message : '알 수 없는 오류';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const register = useCallback(async (email: string, username: string, password: string): Promise<RegisterResponse> => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiRegister(email, username, password);
            return data;
        } catch (err) {
            const message = err instanceof Error ? err.message : '알 수 없는 오류';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        removeToken();
        localStorage.removeItem('userId');
        setUser(null);
    }, []);

    return { user, login, register, logout, loading, error, setError };
}
