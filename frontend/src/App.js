import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import ChatPage from './pages/ChatPage';
import './App.css';

function App() {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

    const handleLogin = (newToken, newUser) => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <Router>
            <Routes>
                <Route path="/" element={!token ? <AuthPage onLogin={handleLogin} /> : <Navigate to="/chat" />} />
                <Route path="/chat" element={token ? <ChatPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;