const pool = require('../db');

// Creates a new user in the database
const create = async ({ username, email, password }) => {
    try {
        console.log('Creating user with:', { username, email, password });
        const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
        const values = [username, email, password];
        const [result] = await pool.query(sql, values);
        return result.insertId;
    } catch (error) {
        throw error;
    }
};

// Finds a user by username or email
const findByUsernameOrEmail = async (username, email) => {
    try {
        const sql = 'SELECT id, username, email, password FROM users WHERE username = ? OR email = ?';
        const [rows] = await pool.query(sql, [username, email]);
        return rows[0];
    } catch (error) {
        throw error;
    }
};

// Finds a user by username
const findByUsername = async (username) => {
    try {
        const sql = 'SELECT id, username, email, password FROM users WHERE username = ?';
        const [rows] = await pool.query(sql, [username]);
        console.log('Found user:', rows[0]); // Log the user object
        return rows[0];
    } catch (error) {
        throw error;
    }
};

// Finds a user by email
const findByEmail = async (email) => {
    try {
        const sql = 'SELECT id, username, email FROM users WHERE email = ?';
        const [rows] = await pool.query(sql, [email]);
        return rows[0];
    } catch (error) {
        throw error;
    }
};

module.exports = {
    create,
    findByUsernameOrEmail,
    findByUsername,
    findByEmail,
};
