import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';
import './index.css';

export default function App() {
  const auth = useAuth();

  if (!auth.user) {
    return <LoginPage onLogin={() => { }} auth={auth} />;
  }

  return <ChatPage user={auth.user} onLogout={auth.logout} />;
}
