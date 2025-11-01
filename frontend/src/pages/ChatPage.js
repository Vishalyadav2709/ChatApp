// frontend/src/pages/ChatPage.js

import React, { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import UserList from '../components/Chat/UserList';
import ChatWindow from '../components/Chat/ChatWindow';
import axios from 'axios';

const ChatPage = ({ user, onLogout }) => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [unreadCounts, setUnreadCounts] = useState({});
    const socketRef = useRef();

    const fetchUsers = useCallback(async () => {
        // ... (This function remains unchanged)
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5001/api/messages/users', {
            headers: { 'x-auth-token': token }
        });
        const usersWithLatestMessage = res.data.map(u => ({
            ...u,
            latestMessage: u.latestMessageContent ? {
                content: u.latestMessageContent,
                createdAt: u.latestMessageCreatedAt,
                senderId: u.latestMessageSenderId
            } : null
        }));
        setUsers(usersWithLatestMessage);
    }, []);

    // THIS IS THE CORRECTED useEffect HOOK
    useEffect(() => {
        fetchUsers();
        
        socketRef.current = io('http://localhost:5001', {
            auth: {
                token: localStorage.getItem('token')
            }
        });

        // --- RE-ADDED LOGIC STARTS HERE ---
        socketRef.current.on('user_online', ({ userId }) => {
            console.log(userId, "is online");
            setUsers(prevUsers => 
                prevUsers.map(u => u.id === userId ? { ...u, is_online: true } : u)
            );
        });

        socketRef.current.on('user_offline', ({ userId, last_seen }) => {
            console.log(userId, "is offline");
            setUsers(prevUsers => 
                prevUsers.map(u => u.id === userId ? { ...u, is_online: false, last_seen } : u)
            );
        });
        // --- RE-ADDED LOGIC ENDS HERE ---

        socketRef.current.on('receive_message', (newMessage) => {
            setUsers(prevUsers => prevUsers.map(u => {
                if (u.id === newMessage.sender_id) {
                    return {
                        ...u,
                        latestMessage: {
                            content: newMessage.content,
                            createdAt: newMessage.created_at,
                            senderId: newMessage.sender_id
                        }
                    };
                }
                return u;
            }));

            if (newMessage.sender_id !== selectedUser?.id) {
                setUnreadCounts(prevCounts => ({
                    ...prevCounts,
                    [newMessage.sender_id]: (prevCounts[newMessage.sender_id] || 0) + 1
                }));
            }
        });

        return () => {
            socketRef.current.disconnect();
        };
    }, [fetchUsers, selectedUser]);
    

    const handleUserSelect = (user) => {
        // ... (This function remains unchanged)
        setSelectedUser(user);
        if (unreadCounts[user.id]) {
            setUnreadCounts(prevCounts => {
                const newCounts = { ...prevCounts };
                delete newCounts[user.id];
                return newCounts;
            });
        }
    };


    return (
        <div className="chat-page">
            <UserList
                users={users}
                onUserSelect={handleUserSelect}
                selectedUserId={selectedUser?.id}
                unreadCounts={unreadCounts}
            />
            <ChatWindow
                selectedUser={selectedUser}
                currentUser={user}
                socket={socketRef.current}
                onLogout={onLogout}
            />
        </div>
    );
};

export default ChatPage;