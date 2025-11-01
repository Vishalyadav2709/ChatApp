import React, { useState } from 'react';
import axios from 'axios';

// Import MUI components
import { TextField, Button, Box, Typography } from '@mui/material';

const Login = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5001/api/auth/login', { username, password });
            onLogin(res.data.token, res.data.user);
        } catch (err) {
            console.error('Login failed', err);
            alert('Login failed');
        }
    };

    return (
        // Using Box for layout and styling
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2, // Spacing between items
            }}
        >
            <Typography variant="h4" component="h2" sx={{ mb: 2 }}>
                Login
            </Typography>
            <TextField
                label="Username"
                variant="outlined"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                fullWidth
            />
            <TextField
                label="Password"
                type="password"
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
            />
            <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2 }}>
                Login
            </Button>
        </Box>
    );
};

export default Login;