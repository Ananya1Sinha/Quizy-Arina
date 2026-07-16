const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCategories,
  getQuestionsByCategory,
  getRandomQuestions
} = require('../controllers/questionController');

// All routes here require authentication
router.use(protect);

router.get('/categories', getCategories);
router.get('/category/:slug', getQuestionsByCategory);
router.get('/random', getRandomQuestions);

module.exports = router;
