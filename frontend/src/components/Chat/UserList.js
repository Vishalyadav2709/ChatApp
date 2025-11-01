import React from 'react';

// A helper function to truncate long messages
const truncate = (str, num) => {
    if (!str) return "";
    if (str.length <= num) {
        return str;
    }
    return str.slice(0, num) + '...';
};

const UserList = ({ users, onUserSelect, selectedUserId, unreadCounts }) => {

    const sortedUsers = [...users].sort((a, b) => {
        const aDate = a.latestMessage?.createdAt ? new Date(a.latestMessage.createdAt) : 0;
        const bDate = b.latestMessage?.createdAt ? new Date(b.latestMessage.createdAt) : 0;
        return bDate - aDate;
    });
console.log("useronlineoff",  sortedUsers)
    return (
        <div className="user-list">
            <h3>Users</h3>
            <ul>
                {sortedUsers.map(user => (
                    <li
                        key={user.id}
                        onClick={() => onUserSelect(user)}
                        className={user.id === selectedUserId ? 'active' : ''}
                    >
                        <div className="status-container">
                            <span className={`status-indicator ${user.is_online ? 'online' : 'offline'}`}></span>
                        </div>
                        <div className="user-details">
                            <span className="username">{user.username}</span>
                            <span className="latest-message">
                                {truncate(user.latestMessage?.content, 25)}
                            </span>
                        </div>
                        {unreadCounts[user.id] > 0 && (
                            <div className="unread-badge">
                                {unreadCounts[user.id]}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default UserList;