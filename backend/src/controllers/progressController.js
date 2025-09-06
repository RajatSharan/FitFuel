const progressModel = require('../models/progressModel');

const logProgress = async (req, res) => {
  const { weight } = req.body;
  const userId = req.user.id;
  const logDate = new Date().toISOString().slice(0, 10);

  if (!weight || isNaN(weight)) {
    return res.status(400).json({ error: 'A valid weight is required' });
  }

  try {
    await progressModel.logProgress(userId, weight, logDate);
    res.status(201).json({ message: 'Weight progress logged successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getProgressByRange = async (req, res) => {
  const { range } = req.query;
  const userId = req.user.id;

  if (range !== '7' && range !== '30') {
    return res.status(400).json({ error: 'Invalid range. Use 7 or 30' });
  }

  try {
    const progressData = await progressModel.getProgressByRange(userId, range);
    res.json(progressData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { logProgress, getProgressByRange };