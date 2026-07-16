require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

// Import Database Models for Socket transactions
const Question = require('./models/Question');
const User = require('./models/User');
const Result = require('./models/Result');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const teamRoutes = require('./routes/teamRoutes');
const questionRoutes = require('./routes/questionRoutes');
const quizRoutes = require('./routes/quizRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Initialize app
const app = express();
const server = http.createServer(app);

// Connect to Database
connectDB();

// 1. Security Middlewares
app.use(helmet());
app.use(mongoSanitize());

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

// CORS config allowing local network IPs in development
app.use(cors({
  origin: (origin, callback) => {
    // In development mode, allow any local/network origin
    if (process.env.NODE_ENV === 'development' || !origin) {
      return callback(null, true);
    }
    if (origin === clientUrl || origin === 'http://quizy.localhost:5173') {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Rate limiter (Allow max 100 requests per 15 minutes from an IP)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/admin', adminRoutes);

// Base route
app.get('/', (req, res) => {
  res.send('QuizArena API is running successfully...');
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// 3. Socket.io Config & Lobby Management
const io = new Server(server, {
  cors: {
    origin: clientUrl,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// In-memory state for active multiplayer battle rooms
const activeRooms = {};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Event: Join Room
  socket.on('join_room', ({ teamCode, userId, name, avatar }) => {
    if (!teamCode || !userId) return;

    socket.join(teamCode);

    // Initialize room state if it doesn't exist
    if (!activeRooms[teamCode]) {
      activeRooms[teamCode] = {
        teamCode,
        players: [],
        started: false,
        questions: [],
        currentQuestionIndex: 0,
        timer: 30,
        timerInterval: null
      };
    }

    const room = activeRooms[teamCode];

    // Check if player is already in room
    const playerExists = room.players.find(p => p.userId === userId);
    if (!playerExists) {
      room.players.push({
        socketId: socket.id,
        userId,
        name,
        avatar,
        score: 0,
        currentAnswer: null,
        answeredThisRound: false,
        streak: 0
      });
    } else {
      // Update socket ID on reconnect
      playerExists.socketId = socket.id;
    }

    console.log(`User ${name} joined room ${teamCode}`);
    io.to(teamCode).emit('room_updated', room.players);
  });

  // Event: Leave Room
  socket.on('leave_room', ({ teamCode, userId }) => {
    if (!teamCode || !activeRooms[teamCode]) return;

    const room = activeRooms[teamCode];
    room.players = room.players.filter(p => p.userId !== userId);

    socket.leave(teamCode);
    console.log(`User ${userId} left room ${teamCode}`);

    if (room.players.length === 0) {
      if (room.timerInterval) clearInterval(room.timerInterval);
      delete activeRooms[teamCode];
    } else {
      io.to(teamCode).emit('room_updated', room.players);
    }
  });

  // Event: Host Starts Game
  socket.on('start_game', async ({ teamCode, category }) => {
    if (!teamCode || !activeRooms[teamCode]) return;

    const room = activeRooms[teamCode];
    if (room.started) return;

    try {
      // Fetch 10 random questions in the category
      const dbQuestions = await Question.aggregate([
        { $match: { category: category.toLowerCase() } },
        { $sample: { size: 10 } }
      ]);

      if (dbQuestions.length === 0) {
        return socket.emit('game_error', 'Not enough questions in this category.');
      }

      room.questions = dbQuestions;
      room.started = true;
      room.currentQuestionIndex = 0;

      // Notify all players in room
      io.to(teamCode).emit('game_started', {
        totalQuestions: room.questions.length,
        category
      });

      // Start delivering first question
      sendQuestion(teamCode);

    } catch (error) {
      console.error('Error starting socket quiz:', error);
      socket.emit('game_error', 'An error occurred while initiating the quiz.');
    }
  });

  // Event: Submit Answer
  socket.on('submit_answer', ({ teamCode, userId, answer, timeLeft }) => {
    if (!teamCode || !activeRooms[teamCode]) return;

    const room = activeRooms[teamCode];
    if (!room.started) return;

    const player = room.players.find(p => p.userId === userId);
    if (!player || player.answeredThisRound) return;

    const question = room.questions[room.currentQuestionIndex];
    const isCorrect = question.correctAnswer.trim().toLowerCase() === answer.trim().toLowerCase();

    player.currentAnswer = answer;
    player.answeredThisRound = true;

    if (isCorrect) {
      // Base score 100 + speed bonus up to 50 points based on time left (out of 30 seconds)
      const speedBonus = Math.round((timeLeft / 30) * 50);
      player.score += (question.points || 100) + speedBonus;
      player.streak += 1;
    } else {
      player.streak = 0;
    }

    // Notify room that this player has answered (so UI shows a "Done" checkbox)
    io.to(teamCode).emit('player_answered', { userId });

    // Check if everyone has submitted answers
    const allAnswered = room.players.every(p => p.answeredThisRound);
    if (allAnswered) {
      // End the question round immediately
      endQuestionRound(teamCode);
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Find room the user belonged to
    for (const teamCode in activeRooms) {
      const room = activeRooms[teamCode];
      const playerIndex = room.players.findIndex(p => p.socketId === socket.id);

      if (playerIndex !== -1) {
        const player = room.players[playerIndex];
        room.players.splice(playerIndex, 1);
        console.log(`User ${player.name} removed from room ${teamCode} due to disconnect`);

        if (room.players.length === 0) {
          if (room.timerInterval) clearInterval(room.timerInterval);
          delete activeRooms[teamCode];
        } else {
          io.to(teamCode).emit('room_updated', room.players);
        }
        break;
      }
    }
  });
});

// Helper: Deliver question to room
function sendQuestion(teamCode) {
  const room = activeRooms[teamCode];
  if (!room) return;

  const question = room.questions[room.currentQuestionIndex];
  
  // Clear answers state for the new round
  room.players.forEach(p => {
    p.currentAnswer = null;
    p.answeredThisRound = false;
  });

  // Emit current question metadata (exclude correct answer for security)
  io.to(teamCode).emit('new_question', {
    questionNumber: room.currentQuestionIndex + 1,
    totalQuestions: room.questions.length,
    question: question.question,
    options: question.options,
    points: question.points,
    difficulty: question.difficulty
  });

  room.timer = 30;
  io.to(teamCode).emit('timer_tick', room.timer);

  // Start countdown interval
  if (room.timerInterval) clearInterval(room.timerInterval);
  room.timerInterval = setInterval(() => {
    room.timer -= 1;
    io.to(teamCode).emit('timer_tick', room.timer);

    if (room.timer <= 0) {
      endQuestionRound(teamCode);
    }
  }, 1000);
}

// Helper: End the question round, reveal answer, send scores
function endQuestionRound(teamCode) {
  const room = activeRooms[teamCode];
  if (!room) return;

  if (room.timerInterval) clearInterval(room.timerInterval);

  const question = room.questions[room.currentQuestionIndex];

  // Send round results (correct answer details and player scores)
  io.to(teamCode).emit('question_ended', {
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
    leaderboard: room.players.map(p => ({
      userId: p.userId,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      lastAnswerCorrect: p.currentAnswer ? p.currentAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase() : false
    })).sort((a, b) => b.score - a.score)
  });

  // Set timeout to transition to next question after 6 seconds
  setTimeout(async () => {
    room.currentQuestionIndex += 1;

    if (room.currentQuestionIndex < room.questions.length) {
      sendQuestion(teamCode);
    } else {
      // Game Over: Calculate winners and persist results to DB
      try {
        const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
        
        // Persist game details to Database for each player
        for (let i = 0; i < sortedPlayers.length; i++) {
          const p = sortedPlayers[i];
          
          // Fetch user
          const user = await User.findById(p.userId);
          if (user) {
            // XP scale
            const xpEarned = Math.floor(p.score * 0.5) + 30; // base completion XP
            user.xp += xpEarned;
            user.score += p.score;
            user.gamesPlayed += 1;
            
            // First place is a win
            if (i === 0) {
              user.wins += 1;
            }

            // Save Result
            await Result.create({
              user: p.userId,
              score: p.score,
              correct: Math.round(p.score / 110), // approximate
              wrong: 10 - Math.round(p.score / 110), // approximate
              timeTaken: 120, // average multiplayer time
              category: room.questions[0].category,
              mode: 'team',
              xpEarned
            });

            // Calculate Level
            const oldLevel = user.level;
            const newLevel = Math.floor(Math.sqrt(user.xp / 100)) + 1;
            user.level = newLevel;

            if (newLevel > oldLevel) {
              user.notifications.push({
                text: `Multiplayer Battle complete! Leveled up to Level ${newLevel}!`,
                type: 'level_up'
              });
            }

            await user.save();
          }
        }
        
        // Emit final game results
        io.to(teamCode).emit('game_over', {
          podium: sortedPlayers.map((p, idx) => ({
            userId: p.userId,
            name: p.name,
            avatar: p.avatar,
            score: p.score,
            rank: idx + 1
          }))
        });

      } catch (err) {
        console.error('Error saving multiplayer scores:', err);
      } finally {
        // Clean room from active memory
        delete activeRooms[teamCode];
      }
    }
  }, 6000);
}

// Start Server
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
