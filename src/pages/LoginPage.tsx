import React, { useState } from 'react';
import type { AuthState } from '../types/types';
import './LoginPage.css';

interface LoginPageProps {
    onLogin: () => void;
    auth: AuthState;
}

export default function LoginPage({ onLogin, auth }: LoginPageProps) {
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        auth.setError(null);
        setSuccess('');

        try {
            if (isRegister) {
                await auth.register(email, username, password);
                setSuccess('회원가입 성공! 로그인해주세요.');
                setIsRegister(false);
                setPassword('');
            } else {
                await auth.login(email, password);
                onLogin();
            }
        } catch {
            // error는 auth hook에서 관리
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg">
                <div className="login-bg-orb login-bg-orb-1" />
                <div className="login-bg-orb login-bg-orb-2" />
                <div className="login-bg-orb login-bg-orb-3" />
            </div>

            <div className="login-card">
                <div className="login-header">
                    <div className="login-logo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                    </div>
                    <h1>Chat Platform</h1>
                    <p className="login-subtitle">
                        {isRegister ? '새 계정을 만드세요' : '계속하려면 로그인하세요'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label>이메일</label>
                        <input
                            type="email"
                            className="input"
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {isRegister && (
                        <div className="form-group" style={{ animation: 'fadeIn 0.3s ease' }}>
                            <label>사용자 이름</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="홍길동"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>비밀번호</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {auth.error && (
                        <div className="login-error">{auth.error}</div>
                    )}
                    {success && (
                        <div className="login-success">{success}</div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary login-btn"
                        disabled={auth.loading}
                    >
                        {auth.loading ? '처리 중...' : isRegister ? '회원가입' : '로그인'}
                    </button>
                </form>

                <div className="login-footer">
                    <span className="text-muted">
                        {isRegister ? '이미 계정이 있나요?' : '계정이 없나요?'}
                    </span>
                    <button
                        className="login-toggle"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            auth.setError(null);
                            setSuccess('');
                        }}
                    >
                        {isRegister ? '로그인' : '회원가입'}
                    </button>
                </div>
            </div>
        </div>
    );
}
