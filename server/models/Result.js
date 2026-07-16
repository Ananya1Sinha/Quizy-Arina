const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  score: {
    type: Number,
    required: true
  },
  correct: {
    type: Number,
    required: true
  },
  wrong: {
    type: Number,
    required: true
  },
  timeTaken: {
    type: Number,
    required: true // in seconds
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  mode: {
    type: String,
    enum: ['solo', 'team', 'practice', 'timed', 'random'],
    required: true
  },
  xpEarned: {
    type: Number,
    default: 0
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Result', ResultSchema);
