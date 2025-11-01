// backend/routes/messages.js

const router = require('express').Router();
const auth = require('../middleware/auth');
const db = require('../db');

// Get all users and the last message for each
router.get('/users', auth, async (req, res) => {
    try {
        // This advanced query gets each user, and joins the LATEST message between them and the logged-in user.
        const usersQuery = await db.query(
            `SELECT 
                u.id, 
                u.username, 
                u.is_online, 
                u.last_seen,
                lm.content as "latestMessageContent",
                lm.created_at as "latestMessageCreatedAt",
                lm.sender_id as "latestMessageSenderId"
            FROM users u
            LEFT JOIN LATERAL (
                SELECT content, created_at, sender_id
                FROM messages
                WHERE (sender_id = u.id AND receiver_id = $1) OR (sender_id = $1 AND receiver_id = u.id)
                ORDER BY created_at DESC
                LIMIT 1
            ) lm ON true
            WHERE u.id != $1
            ORDER BY lm.created_at DESC NULLS LAST, u.username ASC;`,
            [req.user.id]
        );

        res.json(usersQuery.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get chat history with a specific user (this route remains the same)
router.get('/history/:userId', auth, async (req, res) => {
    // ... no changes needed here
    try {
        const { userId } = req.params;
        const result = await db.query(
            "SELECT * FROM messages WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1) ORDER BY created_at ASC",
            [req.user.id, userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;