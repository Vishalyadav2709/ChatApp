import React, { useState } from 'react';
import Login from '../components/Auth/Login';
import Signup from '../components/Auth/Signup';

const AuthPage = ({ onLogin }) => {
    const [showLogin, setShowLogin] = useState(true);

    return (
        <div className="auth-page">
            <div className="auth-container">
                {showLogin ? (
                    <>
                        <Login onLogin={onLogin} />
                        <p>
                            Don't have an account?{' '}
                            <a href="#" onClick={() => setShowLogin(false)}>Sign Up</a>
                        </p>
                    </>
                ) : (
                    <>
                        <Signup onLogin={onLogin} />
                        <p>
                            Already have an account?{' '}
                            <a href="#" onClick={() => setShowLogin(true)}>Log In</a>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

export default AuthPage;