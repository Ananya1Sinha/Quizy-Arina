const User = require('../models/User');
const Result = require('../models/Result');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('friends', 'name email avatar score level')
      .select('-password');

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.avatar = req.body.avatar || user.avatar;

      if (req.body.email) {
        // If email is being changed, check if it's already taken
        const emailExists = await User.findOne({ email: req.body.email.toLowerCase() });
        if (emailExists && emailExists._id.toString() !== user._id.toString()) {
          return res.status(400).json({ message: 'Email address already in use' });
        }
        user.email = req.body.email.toLowerCase();
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        score: updatedUser.score,
        xp: updatedUser.xp,
        level: updatedUser.level,
        gamesPlayed: updatedUser.gamesPlayed,
        wins: updatedUser.wins,
        badges: updatedUser.badges,
        streak: updatedUser.streak
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's game results
// @route   GET /api/users/results
// @access  Private
const getUserResults = async (req, res) => {
  try {
    const results = await Result.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search users by name or email
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const query = req.query.query;
    if (!query) {
      return res.status(400).json({ message: 'Please provide a search term' });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ],
      _id: { $ne: req.user._id } // exclude current user
    })
    .select('name email avatar score level')
    .limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a friend
// @route   POST /api/users/friends
// @access  Private
const addFriend = async (req, res) => {
  try {
    const { friendId } = req.body;
    if (!friendId) {
      return res.status(400).json({ message: 'Friend ID is required' });
    }

    const user = await User.findById(req.user._id);
    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({ message: 'Friend user not found' });
    }

    if (user.friends.includes(friendId)) {
      return res.status(400).json({ message: 'Already friends with this user' });
    }

    // Add friendship bidirectionally or simple list
    user.friends.push(friendId);
    await user.save();

    // Notify the friend
    friend.notifications.push({
      text: `${user.name} added you as a friend.`,
      type: 'friend_add',
      meta: {
        senderId: user._id.toString(),
        senderName: user.name
      }
    });
    await friend.save();

    res.json({ message: 'Friend added successfully', friends: user.friends });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove a friend
// @route   DELETE /api/users/friends/:id
// @access  Private
const removeFriend = async (req, res) => {
  try {
    const friendId = req.params.id;
    const user = await User.findById(req.user._id);

    if (!user.friends.includes(friendId)) {
      return res.status(400).json({ message: 'This user is not in your friends list' });
    }

    user.friends = user.friends.filter(id => id.toString() !== friendId);
    await user.save();

    res.json({ message: 'Friend removed successfully', friends: user.friends });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark user notifications as read
// @route   PUT /api/users/notifications
// @access  Private
const readNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.notifications.forEach(notification => {
      notification.read = true;
    });

    await user.save();
    res.json(user.notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserResults,
  searchUsers,
  addFriend,
  removeFriend,
  readNotifications
};
