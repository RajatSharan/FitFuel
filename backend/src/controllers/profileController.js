// controllers/profileController.js
const db = require('../db');
const bcrypt = require('bcryptjs');

// Function to get user profile data
exports.getProfile = async (req, res) => {
    try {
        const [rows] = await db.query(
            // ✅ Updated query to fetch a basic set of profile data
            'SELECT username, email FROM users WHERE id = ?', 
            [req.user.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        const user = rows[0];

        // ✅ Format data to match frontend expectations
        const profileData = {
            username: user.username,
            email: user.email,
        };

        res.json({ success: true, ...profileData });
    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Function to update user details
exports.updateProfile = async (req, res) => {
    const { first_name, last_name, bio } = req.body;
    try {
        await db.query(
            'UPDATE users SET first_name = ?, last_name = ?, bio = ? WHERE id = ?',
            [first_name, last_name, bio, req.user.id]
        );
        res.json({ success: true, message: 'Profile updated successfully' });
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Function to change user password
exports.changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    try {
        const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        const user = rows[0];

        if (!user || !(await bcrypt.compare(oldPassword, user.password))) {
            return res.status(401).json({ success: false, message: 'Invalid old password' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, req.user.id]);
        res.json({ success: true, message: 'Password changed successfully' });
    } catch (err) {
        console.error('Error changing password:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Function to delete the user account
exports.deleteAccount = async (req, res) => {
    try {
        await db.query('DELETE FROM users WHERE id = ?', [req.user.id]);
        res.json({ success: true, message: 'Account deleted successfully' });
    } catch (err) {
        console.error('Error deleting account:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
