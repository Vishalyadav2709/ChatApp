require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/messages', require('./routes/messages'));

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL,
        methods: ['GET', 'POST'],
    },
});

const userSockets = {}; // { userId: socketId }

io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return next(new Error('Authentication error'));
        socket.user = decoded.user;
        next();
    });
});

io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.id}, UserID: ${socket.user.id}`);
    userSockets[socket.user.id] = socket.id;

    // Set user as online
    await db.query("UPDATE users SET is_online = TRUE WHERE id = $1", [socket.user.id]);
    socket.broadcast.emit('user_online', { userId: socket.user.id });

    // Handle private messages
    socket.on('private_message', async ({ receiverId, content }) => {
        const senderId = socket.user.id;
        try {
            const result = await db.query(
                "INSERT INTO messages (sender_id, receiver_id, content) VALUES ($1, $2, $3) RETURNING *",
                [senderId, receiverId, content]
            );
            const newMessage = result.rows[0];

            // Send message to receiver if they are online
            const receiverSocketId = userSockets[receiverId];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('receive_message', newMessage);
            }
            
            // Send message back to sender for confirmation (single tick)
            socket.emit('message_sent', newMessage);

        } catch (err) {
            console.error("Error sending message:", err);
        }
    });
    
    // Handle message delivered acknowledgement
    socket.on('message_delivered', async ({ messageId }) => {
        try {
            const result = await db.query(
                "UPDATE messages SET status = 'delivered' WHERE id = $1 RETURNING *",
                [messageId]
            );
            const updatedMessage = result.rows[0];
            const senderSocketId = userSockets[updatedMessage.sender_id];
            if (senderSocketId) {
                io.to(senderSocketId).emit('message_status_update', updatedMessage);
            }
        } catch (err) {
            console.error("Error updating message status to delivered:", err);
        }
    });

    // Handle messages seen
    socket.on('messages_seen', async ({ senderId, messageIds }) => {
        try {
            await db.query("UPDATE messages SET status = 'seen' WHERE id = ANY($1)", [messageIds]);
            const senderSocketId = userSockets[senderId];
            if (senderSocketId) {
                io.to(senderSocketId).emit('messages_status_seen', { messageIds, receiverId: socket.user.id });
            }
        } catch (err) {
            console.error("Error updating messages to seen:", err);
        }
    });


    socket.on('disconnect', async () => {
        console.log(`User disconnected: ${socket.id}, UserID: ${socket.user.id}`);
        delete userSockets[socket.user.id];
        
        // Set user as offline and update last_seen
        await db.query("UPDATE users SET is_online = FALSE, last_seen = NOW() WHERE id = $1", [socket.user.id]);
        socket.broadcast.emit('user_offline', { userId: socket.user.id, last_seen: new Date() });
    });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));