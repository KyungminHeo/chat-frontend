import { useState, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, setUserId, removeToken, getToken, getUserId } from '../services/api';

export function useAuth() {
    const [user, setUser] = useState(() => {
        const token = getToken();
        const userId = getUserId();
        if (token && userId) return { id: parseInt(userId), token };
        return null;
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const login = useCallback(async (email, password) => {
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
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const register = useCallback(async (email, username, password) => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiRegister(email, username, password);
            return data;
        } catch (err) {
            setError(err.message);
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
