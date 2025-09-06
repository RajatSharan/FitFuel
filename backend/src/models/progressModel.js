const pool = require('../db.js');

const logProgress = async (userId, weight, logDate) => {
  const [result] = await pool.query('INSERT INTO progress (user_id, weight_kg, log_date) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE weight_kg = ?', [userId, weight, logDate, weight]);
  return result.insertId;
};

const getProgressByRange = async (userId, days) => {
  const [rows] = await pool.query('SELECT log_date, weight_kg FROM progress WHERE user_id = ? AND log_date >= CURDATE() - INTERVAL ? DAY ORDER BY log_date ASC', [userId, days]);
  return rows;
};

module.exports = { logProgress, getProgressByRange };