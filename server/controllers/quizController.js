const Result = require('../models/Result');
const User = require('../models/User');

// Helper to check and award badges
const checkBadges = (user, result) => {
  const newBadges = [];
  const gamesPlayed = user.gamesPlayed;
  const wins = user.wins;
  const level = user.level;
  const totalQuestions = result.correct + result.wrong;
  const accuracy = totalQuestions > 0 ? (result.correct / totalQuestions) * 100 : 0;

  // 1. Rookie: First game played
  if (gamesPlayed >= 1 && !user.badges.includes('Rookie')) {
    newBadges.push('Rookie');
  }

  // 2. Veteran: 10 games played
  if (gamesPlayed >= 10 && !user.badges.includes('Veteran')) {
    newBadges.push('Veteran');
  }

  // 3. Trivia Champ: 5 wins
  if (wins >= 5 && !user.badges.includes('Trivia Champ')) {
    newBadges.push('Trivia Champ');
  }

  // 4. Perfect Brain: 100% accuracy in a quiz of at least 5 questions
  if (accuracy === 100 && totalQuestions >= 5 && !user.badges.includes('Perfect Brain')) {
    newBadges.push('Perfect Brain');
  }

  // 5. Speedster: Completed a quiz in under 30 seconds with >= 80% accuracy
  if (result.timeTaken < 30 && accuracy >= 80 && !user.badges.includes('Speed Demon')) {
    newBadges.push('Speed Demon');
  }

  // 6. Level badges
  if (level >= 5 && !user.badges.includes('Elite')) {
    newBadges.push('Elite');
  }
  if (level >= 10 && !user.badges.includes('Grandmaster')) {
    newBadges.push('Grandmaster');
  }

  return newBadges;
};

// @desc    Submit result of a completed quiz
// @route   POST /api/quizzes/result
// @access  Private
const submitQuizResult = async (req, res) => {
  try {
    const { score, correct, wrong, timeTaken, category, mode } = req.body;

    if (score === undefined || correct === undefined || wrong === undefined || !timeTaken || !category || !mode) {
      return res.status(400).json({ message: 'Please provide all result metrics' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate XP earned: 1 XP per point scored + 20 XP completion bonus + 30 XP perfect score bonus
    let xpEarned = Math.floor(score * 0.5); // scaling
    xpEarned += 20; // completion bonus
    
    const accuracy = (correct / (correct + wrong)) * 100;
    if (accuracy === 100) {
      xpEarned += 30; // perfect score bonus
    }

    // Create result record
    const result = await Result.create({
      user: req.user._id,
      score,
      correct,
      wrong,
      timeTaken,
      category,
      mode,
      xpEarned
    });

    // Update user stats
    user.gamesPlayed += 1;
    user.score += score;
    user.xp += xpEarned;

    // Define a "win" as accuracy >= 70%
    const isWin = accuracy >= 70;
    if (isWin) {
      user.wins += 1;
    }

    // Level formula: Level = Math.floor(Math.sqrt(XP / 100)) + 1
    const oldLevel = user.level;
    const newLevel = Math.floor(Math.sqrt(user.xp / 100)) + 1;
    user.level = newLevel;

    // Check level up notification
    if (newLevel > oldLevel) {
      user.notifications.push({
        text: `Level Up! You reached Level ${newLevel}!`,
        type: 'level_up'
      });
    }

    // Check for badge achievements
    const newlyUnlocked = checkBadges(user, result);
    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(badge => {
        user.badges.push(badge);
        user.notifications.push({
          text: `Achievement Unlocked: "${badge}" badge!`,
          type: 'badge_unlock'
        });
      });
    }

    await user.save();

    res.status(201).json({
      result,
      userUpdates: {
        score: user.score,
        xp: user.xp,
        level: user.level,
        gamesPlayed: user.gamesPlayed,
        wins: user.wins,
        badges: user.badges,
        unlockedBadges: newlyUnlocked,
        leveledUp: newLevel > oldLevel
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dynamic leaderboard rankings
// @route   GET /api/quizzes/leaderboard
// @access  Private
const getLeaderboard = async (req, res) => {
  try {
    const { timeRange = 'alltime', category } = req.query;
    
    // Default: All-Time leaderboards from User scores
    if (timeRange === 'alltime' && !category) {
      const allTimeUsers = await User.find({ banned: false })
        .sort({ score: -1 })
        .select('name email avatar score level xp')
        .limit(20);

      // Add relative rank dynamically
      const rankedUsers = allTimeUsers.map((u, idx) => ({
        _id: u._id,
        name: u.name,
        avatar: u.avatar,
        score: u.score,
        level: u.level,
        xp: u.xp,
        rank: idx + 1
      }));

      return res.json(rankedUsers);
    }

    // Filtered by TimeRange or Category requires aggregating from Results collection
    let dateFilter = {};
    const now = new Date();
    
    if (timeRange === 'weekly') {
      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter.createdAt = { $gte: lastWeek };
    } else if (timeRange === 'monthly') {
      const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateFilter.createdAt = { $gte: lastMonth };
    }

    if (category) {
      // Find category by slug
      dateFilter.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    const aggregationPipeline = [
      { $match: dateFilter },
      {
        $group: {
          _id: '$user',
          totalScore: { $sum: '$score' },
          correctCount: { $sum: '$correct' },
          gamesCount: { $sum: 1 }
        }
      },
      { $sort: { totalScore: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users', // Collection name in MongoDB
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      {
        $project: {
          _id: 1,
          score: '$totalScore',
          correct: '$correctCount',
          gamesPlayed: '$gamesCount',
          name: '$userDetails.name',
          avatar: '$userDetails.avatar',
          level: '$userDetails.level',
          banned: '$userDetails.banned'
        }
      },
      { $match: { banned: false } }
    ];

    const aggregatedLeaderboard = await Result.aggregate(aggregationPipeline);

    const rankedUsers = aggregatedLeaderboard.map((u, idx) => ({
      _id: u._id,
      name: u.name,
      avatar: u.avatar,
      score: u.score,
      level: u.level,
      gamesPlayed: u.gamesPlayed,
      rank: idx + 1
    }));

    res.json(rankedUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitQuizResult,
  getLeaderboard
};
