const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getUserProfile,
  updateUserProfile,
  getUserResults,
  searchUsers,
  addFriend,
  removeFriend,
  readNotifications
} = require('../controllers/userController');

// All routes here require authentication
router.use(protect);

router.route('/profile')
  .get(getUserProfile)
  .put(updateUserProfile);

router.get('/results', getUserResults);
router.get('/search', searchUsers);

router.route('/friends')
  .post(addFriend);

router.route('/friends/:id')
  .delete(removeFriend);

router.put('/notifications', readNotifications);

module.exports = router;
