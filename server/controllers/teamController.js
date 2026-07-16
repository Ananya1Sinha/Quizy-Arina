const Team = require('../models/Team');
const User = require('../models/User');

// Helper to generate 6-character unique code (QA + 4 random characters)
const generateCode = async () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let isUnique = false;
  let code = '';
  
  while (!isUnique) {
    code = 'QA';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    // Check db
    const existingTeam = await Team.findOne({ code });
    if (!existingTeam) {
      isUnique = true;
    }
  }
  return code;
};

// @desc    Create a new team
// @route   POST /api/teams
// @access  Private
const createTeam = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const code = await generateCode();

    const team = await Team.create({
      name,
      code,
      owner: req.user._id,
      members: [req.user._id]
    });

    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar score level')
      .populate('members', 'name email avatar score level');

    res.status(201).json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get team details by code or ID
// @route   GET /api/teams/:codeOrId
// @access  Private
const getTeam = async (req, res) => {
  try {
    const { codeOrId } = req.params;
    let team;

    // Try finding by code first, then by ID
    if (codeOrId.startsWith('QA') && codeOrId.length === 6) {
      team = await Team.findOne({ code: codeOrId.toUpperCase() });
    } else if (codeOrId.match(/^[0-9a-fA-F]{24}$/)) {
      team = await Team.findById(codeOrId);
    }

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar score level')
      .populate('members', 'name email avatar score level');

    res.json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Join a team using 6-character code
// @route   POST /api/teams/join
// @access  Private
const joinTeam = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Team code is required' });
    }

    const team = await Team.findOne({ code: code.toUpperCase() });
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already a member of this team' });
    }

    if (team.members.length >= team.maxMembers) {
      return res.status(400).json({ message: 'Team is full' });
    }

    team.members.push(req.user._id);
    await team.save();

    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar score level')
      .populate('members', 'name email avatar score level');

    res.json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Leave a team
// @route   POST /api/teams/:id/leave
// @access  Private
const leaveTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (!team.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are not a member of this team' });
    }

    // If owner leaves
    if (team.owner.toString() === req.user._id.toString()) {
      if (team.members.length > 1) {
        // Elect a new owner (first remaining member)
        const remainingMembers = team.members.filter(m => m.toString() !== req.user._id.toString());
        team.owner = remainingMembers[0];
        team.members = remainingMembers;
      } else {
        // Delete team if only owner was left
        await Team.findByIdAndDelete(req.params.id);
        return res.json({ message: 'Team disbanded successfully', disbanded: true });
      }
    } else {
      // Just remove the member
      team.members = team.members.filter(m => m.toString() !== req.user._id.toString());
    }

    await team.save();
    res.json({ message: 'Left team successfully', left: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove a member (Owner only)
// @route   POST /api/teams/:id/remove
// @access  Private
const removeMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team owner can remove members' });
    }

    if (userId.toString() === team.owner.toString()) {
      return res.status(400).json({ message: 'Owner cannot be removed. You must leave the team instead.' });
    }

    team.members = team.members.filter(m => m.toString() !== userId.toString());
    await team.save();

    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar score level')
      .populate('members', 'name email avatar score level');

    res.json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Invite a user to a team
// @route   POST /api/teams/:id/invite
// @access  Private
const inviteUser = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Invited user email is required' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team owner can invite users' });
    }

    const invitedUser = await User.findOne({ email: email.toLowerCase() });
    if (!invitedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (team.members.includes(invitedUser._id)) {
      return res.status(400).json({ message: 'User is already in the team' });
    }

    // Add notification to invited user
    invitedUser.notifications.push({
      text: `${req.user.name} invited you to join the team "${team.name}" (Code: ${team.code})`,
      type: 'team_invite',
      meta: {
        teamCode: team.code,
        senderId: req.user._id.toString(),
        senderName: req.user.name
      }
    });

    await invitedUser.save();
    res.json({ message: 'Invitation sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rename a team (Owner only)
// @route   PUT /api/teams/:id
// @access  Private
const renameTeam = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team owner can rename the team' });
    }

    team.name = name;
    await team.save();

    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar score level')
      .populate('members', 'name email avatar score level');

    res.json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTeam,
  getTeam,
  joinTeam,
  leaveTeam,
  removeMember,
  inviteUser,
  renameTeam
};
