const pool = require('../db.js');

const searchFoods = async (query) => {
  const [rows] = await pool.query('SELECT * FROM foods WHERE name LIKE ? LIMIT 10', [`%${query}%`]);
  return rows;
};

module.exports = { searchFoods };