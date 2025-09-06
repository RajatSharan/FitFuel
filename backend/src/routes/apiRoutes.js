// routes/apiRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const mealController = require('../controllers/mealController');
const progressController = require('../controllers/progressController');
const profileController = require('../controllers/profileController');

router.use(authMiddleware);

// Profile Routes
router.get('/profile', profileController.getProfile);
router.put('/profile', profileController.updateProfile);
router.put('/profile/password', profileController.changePassword);
router.delete('/profile', profileController.deleteAccount);

router.get('/foods', mealController.searchFoods);
router.post('/meals', mealController.logMeal);
router.get('/meals', mealController.getMealsByDate);
router.post('/progress', progressController.logProgress);
router.get('/progress', progressController.getProgressByRange);

module.exports = router;
