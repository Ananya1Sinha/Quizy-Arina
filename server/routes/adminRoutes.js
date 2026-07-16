const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getAdminStats,
  getAllUsers,
  toggleBanUser,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  importQuestionsCSV
} = require('../controllers/adminController');

// Setup multer for temp uploads
const upload = multer({ 
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    const filetypes = /csv/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('Only CSV file uploads are allowed!'));
  }
});

// All routes require authentication and admin privileges
router.use(protect);
router.use(adminOnly);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.put('/users/:id/ban', toggleBanUser);

router.post('/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);
router.post('/questions/upload', upload.single('file'), importQuestionsCSV);

module.exports = router;
