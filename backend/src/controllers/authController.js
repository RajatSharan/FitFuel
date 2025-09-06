const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const register = async (req, res) => {
    const { username, email, password } = req.body;

    // Server-side validation
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format.' });
    }

    try {
        const existingUser = await userModel.findByUsernameOrEmail(username, email);
        if (existingUser) {
            return res.status(409).json({ message: 'Username or email already in use.' });
        }
        
        const passwordHash = await bcrypt.hash(password, 10);
        await userModel.create({ username, email, password: passwordHash });
        
        res.status(201).json({ message: 'User registered successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
};

const login = async (req, res) => {
    const { username, password } = req.body;
    console.log('Login attempt for username or email:', username);
    try {
        // Use findByUsernameOrEmail to allow login with either credential
        const user = await userModel.findByUsernameOrEmail(username, username);

        if (!user) {
            console.log('User not found in database:', username);
            return res.status(401).json({ message: 'Invalid username or password.' });
        }
        
        console.log('User found. Comparing passwords...');
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            console.log('Password comparison failed for user:', username);
            return res.status(401).json({ message: 'Invalid username or password.' });
        }
        
        console.log('Password matched. Generating token...');
        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' });
        
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' });
        res.status(200).json({ message: 'Login successful.', user: { username: user.username } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
};

const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await userModel.findByEmail(email);
        if (!user) {
            return res.status(404).json({ message: 'Email not found.' });
        }
        // In a real application, you would generate a password reset token and email it to the user.
        res.status(200).json({ message: 'Password reset link sent to your email.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
};

const getDashboard = (req, res) => {
    // This function is now correctly protected by the authMiddleware
    res.status(200).json({ message: 'Welcome to the dashboard!', user: req.user });
};

module.exports = {
    register,
    login,
    forgotPassword,
    getDashboard,
};
