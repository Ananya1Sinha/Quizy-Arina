const fs = require('fs');
const csv = require('csv-parser');
const User = require('../models/User');
const Team = require('../models/Team');
const Question = require('../models/Question');
const Result = require('../models/Result');
const Category = require('../models/Category');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalTeams = await Team.countDocuments({});
    const totalQuestions = await Question.countDocuments({});
    const totalGames = await Result.countDocuments({});

    // Question distribution by category
    const categoryBreakdown = await Question.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    // Average score and XP
    const scoreAgg = await User.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: '$score' },
          avgLevel: { $avg: '$level' }
        }
      }
    ]);

    // Latest results
    const recentResults = await Result.find({})
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalUsers,
      totalTeams,
      totalQuestions,
      totalGames,
      categoryBreakdown,
      avgScore: scoreAgg[0] ? Math.round(scoreAgg[0].avgScore) : 0,
      avgLevel: scoreAgg[0] ? Math.round(scoreAgg[0].avgLevel * 10) / 10 : 1,
      recentResults
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle Ban/Unban user
// @route   PUT /api/admin/users/:id/ban
// @access  Private/Admin
const toggleBanUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot ban an administrative user' });
    }

    user.banned = !user.banned;
    await user.save();

    res.json({ message: `User status updated. Banned: ${user.banned}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a question manually
// @route   POST /api/admin/questions
// @access  Private/Admin
const createQuestion = async (req, res) => {
  try {
    const { question, options, correctAnswer, difficulty, category, explanation, points } = req.body;

    if (!question || !options || options.length < 2 || !correctAnswer || !category) {
      return res.status(400).json({ message: 'Please add all required question fields' });
    }

    // Double check that category exists (or create a slug)
    const categoryLower = category.toLowerCase().trim();
    const categoryExists = await Category.findOne({ slug: categoryLower });
    if (!categoryExists) {
      // Create new category dynamically
      const cleanName = category.charAt(0).toUpperCase() + category.slice(1);
      await Category.create({
        name: cleanName,
        slug: categoryLower,
        description: `Questions relating to ${cleanName}`,
        icon: 'HelpCircle'
      });
    }

    const newQuestion = await Question.create({
      question,
      options: options.map(o => o.trim()),
      correctAnswer: correctAnswer.trim(),
      difficulty: difficulty || 'medium',
      category: categoryLower,
      explanation: explanation || '',
      points: points || 100
    });

    res.status(201).json(newQuestion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a question
// @route   PUT /api/admin/questions/:id
// @access  Private/Admin
const updateQuestion = async (req, res) => {
  try {
    const questionObj = await Question.findById(req.params.id);

    if (!questionObj) {
      return res.status(404).json({ message: 'Question not found' });
    }

    questionObj.question = req.body.question || questionObj.question;
    if (req.body.options) {
      questionObj.options = req.body.options.map(o => o.trim());
    }
    questionObj.correctAnswer = req.body.correctAnswer || questionObj.correctAnswer;
    questionObj.difficulty = req.body.difficulty || questionObj.difficulty;
    questionObj.category = req.body.category ? req.body.category.toLowerCase().trim() : questionObj.category;
    questionObj.explanation = req.body.explanation !== undefined ? req.body.explanation : questionObj.explanation;
    questionObj.points = req.body.points || questionObj.points;

    const updatedQuestion = await questionObj.save();
    res.json(updatedQuestion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a question
// @route   DELETE /api/admin/questions/:id
// @access  Private/Admin
const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk Upload questions via CSV
// @route   POST /api/admin/questions/upload
// @access  Private/Admin
const importQuestionsCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a CSV file' });
    }

    const results = [];
    const filePath = req.file.path;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // Collect options: check 'options' comma separated string or 'option1'-'option4' columns
        let options = [];
        if (data.options) {
          options = data.options.split(',').map(o => o.trim());
        } else {
          options = [data.option1, data.option2, data.option3, data.option4].filter(Boolean);
        }

        results.push({
          question: data.question,
          options,
          correctAnswer: data.correctAnswer || data.correct_answer || data.correctoption,
          difficulty: (data.difficulty || 'medium').toLowerCase(),
          category: (data.category || 'general-knowledge').toLowerCase().trim(),
          explanation: data.explanation || '',
          points: parseInt(data.points) || 100
        });
      })
      .on('end', async () => {
        try {
          // Delete temporary uploaded file
          fs.unlinkSync(filePath);

          if (results.length === 0) {
            return res.status(400).json({ message: 'CSV file is empty or formatted incorrectly' });
          }

          // Insert questions
          const inserted = await Question.insertMany(results);

          // Build dynamic categories list from upload if not exists
          const distinctCategories = [...new Set(results.map(r => r.category))];
          for (const catSlug of distinctCategories) {
            const catExists = await Category.findOne({ slug: catSlug });
            if (!catExists) {
              const capName = catSlug.charAt(0).toUpperCase() + catSlug.slice(1);
              await Category.create({
                name: capName,
                slug: catSlug,
                description: `Questions relating to ${capName}`,
                icon: 'HelpCircle'
              });
            }
          }

          res.json({
            message: `Successfully imported ${inserted.length} questions!`,
            count: inserted.length
          });
        } catch (dbErr) {
          console.error(dbErr);
          res.status(500).json({ message: 'Error saving CSV questions to database' });
        }
      })
      .on('error', (err) => {
        console.error(err);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ message: 'Error reading uploaded file' });
      });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  toggleBanUser,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  importQuestionsCSV
};
