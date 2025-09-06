const pool = require('../db.js');

const logMeal = async (userId, foodId, servingSize, logDate) => {
  const [result] = await pool.query('INSERT INTO meals (user_id, food_id, serving_size_g, log_date) VALUES (?, ?, ?, ?)', [userId, foodId, servingSize, logDate]);
  return result.insertId;
};

const getMealsByDate = async (userId, date) => {
  const [rows] = await pool.query(`
    SELECT m.*, f.name, f.calories, f.protein, f.carbs, f.fats
    FROM meals m
    JOIN foods f ON m.food_id = f.id
    WHERE m.user_id = ? AND m.log_date = ?
  `, [userId, date]);
  return rows;
};

module.exports = { logMeal, getMealsByDate };