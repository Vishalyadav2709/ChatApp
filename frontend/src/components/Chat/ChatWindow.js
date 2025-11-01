import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Message from './Message';
import MessageInput from './MessageInput';

const ChatWindow = ({ selectedUser, currentUser, socket, onLogout }) => {
    const [messages, setMessages] = useState([]);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchHistory = async () => {
            if (selectedUser) {
                const token = localStorage.getItem('token');
                const res = await axios.get(`http://localhost:5001/api/messages/history/${selectedUser.id}`, {
                    headers: { 'x-auth-token': token }
                });
                setMessages(res.data);
            }
        };
        fetchHistory();
    }, [selectedUser]);
    
    useEffect(scrollToBottom, [messages]);


    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (newMessage) => {
            if (selectedUser && newMessage.sender_id === selectedUser.id) {
                setMessages(prev => [...prev, newMessage]);
                // Acknowledge delivery
                socket.emit('message_delivered', { messageId: newMessage.id });
            }
        };
        
        const handleMessageSent = (sentMessage) => {
             if (selectedUser && sentMessage.receiver_id === selectedUser.id) {
                setMessages(prev => [...prev, sentMessage]);
            }
        };

        const handleMessageStatusUpdate = (updatedMessage) => {
            setMessages(prevMessages => prevMessages.map(msg => 
                msg.id === updatedMessage.id ? { ...msg, status: updatedMessage.status } : msg
            ));
        };

        const handleMessagesSeen = ({ messageIds, receiverId }) => {
            if (selectedUser && receiverId === selectedUser.id) {
                 setMessages(prevMessages => prevMessages.map(msg =>
                    messageIds.includes(msg.id) ? { ...msg, status: 'seen' } : msg
                ));
            }
        }
        
        socket.on('receive_message', handleReceiveMessage);
        socket.on('message_sent', handleMessageSent);
        socket.on('message_status_update', handleMessageStatusUpdate);
        socket.on('messages_status_seen', handleMessagesSeen);

        return () => {
            socket.off('receive_message', handleReceiveMessage);
            socket.off('message_sent', handleMessageSent);
            socket.off('message_status_update', handleMessageStatusUpdate);
            socket.off('messages_status_seen', handleMessagesSeen);
        };
    }, [socket, selectedUser]);
    
    useEffect(() => {
        // Mark messages as 'seen'
        if (selectedUser && messages.length > 0) {
            const unseenMessageIds = messages
                .filter(m => m.receiver_id === currentUser.id && m.status !== 'seen')
                .map(m => m.id);
            
            if (unseenMessageIds.length > 0) {
                socket.emit('messages_seen', { senderId: selectedUser.id, messageIds: unseenMessageIds });
                // Optimistically update UI
                setMessages(prev => prev.map(m => unseenMessageIds.includes(m.id) ? {...m, status: 'seen'} : m));
            }
        }
    }, [messages, selectedUser, currentUser, socket]);

console.log("selecteduser", selectedUser )
    return (
        <div className="chat-window">
            {selectedUser ? (
                <>
                    <div className="chat-header" style={{ 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: '10px', 
    borderBottom: '1px solid #ddd' 
}}>
    <div>
        <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
            {selectedUser.username}
        </div>
        <div style={{ 
            fontSize: '13px', 
            color: selectedUser.is_online ? 'green' : 'gray' 
        }}>
            {selectedUser.is_online 
                ? 'Online' 
                : `Last seen: ${new Date(selectedUser.last_seen).toLocaleString()}`}
        </div>
    </div>
    <button 
        onClick={onLogout} 
        className="btn btn-outline-danger btn-sm"
    >
        Logout
    </button>
</div>

                    <div className="messages-container">
                        {messages.map(msg => (
                            <Message key={msg.id} message={msg} isSent={msg.sender_id === currentUser.id} />
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <MessageInput receiverId={selectedUser.id} socket={socket} />
                </>
            ) : (
                <div className="chat-header">
                    Select a user to start chatting
                    <button onClick={onLogout} style={{float: 'right'}}>Logout</button>
                </div>
            )}
        </div>
    );
};

export default ChatWindow;