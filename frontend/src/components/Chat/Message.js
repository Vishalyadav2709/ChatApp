import React from 'react';

const Message = ({ message, isSent }) => {
    const renderTicks = () => {
        if (!isSent) return null;
        if (message.status === 'seen') {
            return <span style={{color: '#4fc3f7'}}>✓✓</span>; // Blue ticks
        }
        if (message.status === 'delivered') {
            return <span>✓✓</span>; // Grey ticks
        }
        return <span>✓</span>; // Single tick
    };

    return (
        <div className={`message ${isSent ? 'sent' : 'received'}`}>
            <p className="message-content">{message.content}</p>
            <div className="message-meta">
                <span>{new Date(message.created_at).toLocaleTimeString()}</span>
                {isSent && <span style={{marginLeft: '5px'}}>{renderTicks()}</span>}
            </div>
        </div>
    );
};

export default Message;