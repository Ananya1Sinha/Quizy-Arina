const Question = require('../models/Question');
const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/questions/categories
// @access  Private
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({});
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get questions by category (optional difficulty filter)
// @route   GET /api/questions/category/:slug
// @access  Private
const getQuestionsByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { difficulty, limit = 10 } = req.query;

    const query = { category: slug };
    if (difficulty) {
      query.difficulty = difficulty;
    }

    // Get random questions using mongoose aggregation
    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: parseInt(limit) } }
    ]);

    // If aggregation fails or is empty, fallback to simple find
    if (questions.length === 0) {
      const fallbackQuestions = await Question.find(query).limit(parseInt(limit));
      return res.json(fallbackQuestions);
    }

    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get random mixed questions
// @route   GET /api/questions/random
// @access  Private
const getRandomQuestions = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const questions = await Question.aggregate([
      { $sample: { size: limit } }
    ]);

    if (questions.length === 0) {
      const fallbackQuestions = await Question.find({}).limit(limit);
      return res.json(fallbackQuestions);
    }

    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCategories,
  getQuestionsByCategory,
  getRandomQuestions
};
