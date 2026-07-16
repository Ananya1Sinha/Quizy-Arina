const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password, // Pre-save middleware will hash it
      avatar: `avatar-${Math.floor(Math.random() * 8) + 1}`,
      streak: 1,
      lastActive: new Date()
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        score: user.score,
        xp: user.xp,
        level: user.level,
        gamesPlayed: user.gamesPlayed,
        wins: user.wins,
        badges: user.badges,
        streak: user.streak,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (user.banned) {
        return res.status(403).json({ message: 'Your account is banned. Please contact administration.' });
      }

      // Daily streak logic
      const now = new Date();
      const lastActive = new Date(user.lastActive);
      
      const diffTime = Math.abs(now - lastActive);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      const isSameDay = now.toDateString() === lastActive.toDateString();
      const isNextDay = !isSameDay && (diffDays <= 1 || (diffDays <= 2 && now.getDate() !== lastActive.getDate()));

      if (isSameDay) {
        // Keep current streak
      } else if (isNextDay) {
        user.streak += 1;
        // Award badge for streaks
        if (user.streak === 3 && !user.badges.includes('Streak Starter')) {
          user.badges.push('Streak Starter');
          user.notifications.push({
            text: 'You earned a new badge: Streak Starter (3-day login streak)!',
            type: 'badge_unlock'
          });
        }
        if (user.streak === 7 && !user.badges.includes('Streak Master')) {
          user.badges.push('Streak Master');
          user.notifications.push({
            text: 'You earned a new badge: Streak Master (7-day login streak)!',
            type: 'badge_unlock'
          });
        }
      } else {
        user.streak = 1; // Reset streak
      }

      user.lastActive = now;
      await user.save();

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        score: user.score,
        xp: user.xp,
        level: user.level,
        gamesPlayed: user.gamesPlayed,
        wins: user.wins,
        badges: user.badges,
        streak: user.streak,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Forgot Password simulation (resets password to temporary one for user convenience)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Please provide email address' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User with this email does not exist' });
    }

    // Set a random temporary password
    const tempPassword = 'reset' + Math.floor(100000 + Math.random() * 900000);
    user.password = tempPassword; // Will be auto-hashed on save
    await user.save();

    res.json({
      message: `Password has been reset. Use temporary password to log in: ${tempPassword}`,
      tempPassword
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword
};
