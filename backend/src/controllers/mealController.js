const mealModel = require('../models/mealModel');
const foodModel = require('../models/foodModel');

const logMeal = async (req, res) => {
  const { foodId, servingSize } = req.body;
  const userId = req.user.id;
  const logDate = new Date().toISOString().slice(0, 10);

  if (!foodId || !servingSize) {
    return res.status(400).json({ error: 'Food ID and serving size are required' });
  }

  try {
    await mealModel.logMeal(userId, foodId, servingSize, logDate);
    res.status(201).json({ message: 'Meal logged successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMealsByDate = async (req, res) => {
  const { date } = req.query;
  const userId = req.user.id;

  if (!date) {
    return res.status(400).json({ error: 'Date is required' });
  }

  try {
    const meals = await mealModel.getMealsByDate(userId, date);
    res.json(meals);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const searchFoods = async (req, res) => {
  const { query } = req.query;

  try {
    const foods = await foodModel.searchFoods(query);
    res.json(foods);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { logMeal, getMealsByDate, searchFoods };