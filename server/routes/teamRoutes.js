const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createTeam,
  getTeam,
  joinTeam,
  leaveTeam,
  removeMember,
  inviteUser,
  renameTeam
} = require('../controllers/teamController');

// All routes here require authentication
router.use(protect);

router.post('/', createTeam);
router.post('/join', joinTeam);

router.get('/:codeOrId', getTeam);
router.put('/:id', renameTeam);
router.post('/:id/leave', leaveTeam);
router.post('/:id/remove', removeMember);
router.post('/:id/invite', inviteUser);

module.exports = router;
