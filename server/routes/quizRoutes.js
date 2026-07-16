const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  submitQuizResult,
  getLeaderboard
} = require('../controllers/quizController');

// All routes here require authentication
router.use(protect);

router.post('/result', submitQuizResult);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
