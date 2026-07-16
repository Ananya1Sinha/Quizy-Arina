import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Swords, Trophy, Clock, CheckCircle2, ChevronRight, HelpCircle, Volume2, VolumeX, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useAudio } from '../hooks/useAudio';
import GlassCard from '../components/GlassCard';
import API from '../utils/api';

const TeamBattleRoom = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinRoom, leaveRoom, startGame, submitAnswer } = useSocket();
  const { playTick, playCorrect, playIncorrect, playStart, playVictory } = useAudio();

  const [team, setTeam] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Game states
  const [gameStarted, setGameStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [answeredPlayers, setAnsweredPlayers] = useState([]); // players who submitted in the current round
  const [myAnswer, setMyAnswer] = useState(null);

  // Round review state (between questions)
  const [roundEnded, setRoundEnded] = useState(false);
  const [roundReview, setRoundReview] = useState({ correctAnswer: '', explanation: '', leaderboard: [] });

  // Game over state
  const [gameOver, setGameOver] = useState(false);
  const [podium, setPodium] = useState([]);

  // Admin select configs for starting quiz
  const [selectedCategory, setSelectedCategory] = useState('programming');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Fetch Team Details from REST
  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/teams/${code}`);
        setTeam(res.data);
      } catch (err) {
        alert(API.formatError(err));
        navigate('/battle');
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [code]);

  // Handle Socket Subscriptions
  useEffect(() => {
    if (!socket || !user) return;

    // Join socket room
    joinRoom(code, user);

    // Bind listeners
    socket.on('room_updated', (updatedPlayers) => {
      setPlayers(updatedPlayers);
    });

    socket.on('game_started', ({ totalQuestions, category }) => {
      setGameStarted(true);
      setGameOver(false);
      setRoundEnded(false);
      if (soundEnabled) playStart();
    });

    socket.on('new_question', (questionData) => {
      setCurrentQuestion(questionData);
      setMyAnswer(null);
      setRoundEnded(false);
      setAnsweredPlayers([]);
      setTimeLeft(30);
    });

    socket.on('timer_tick', (seconds) => {
      setTimeLeft(seconds);
      if (soundEnabled && seconds <= 5 && seconds > 0) {
        playTick();
      }
    });

    socket.on('player_answered', ({ userId }) => {
      setAnsweredPlayers((prev) => [...new Set([...prev, userId])]);
    });

    socket.on('question_ended', ({ correctAnswer, explanation, leaderboard }) => {
      setRoundEnded(true);
      setRoundReview({ correctAnswer, explanation, leaderboard });
      
      // Update local score indicators
      if (myAnswer) {
        const isCorrect = myAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
        if (soundEnabled) {
          isCorrect ? playCorrect() : playIncorrect();
        }
      } else {
        if (soundEnabled) playIncorrect();
      }
    });

    socket.on('game_over', ({ podium: finalPodium }) => {
      setGameOver(true);
      setPodium(finalPodium);
      if (soundEnabled) playVictory();
    });

    socket.on('game_error', (msg) => {
      alert(msg);
    });

    // Cleanup listeners
    return () => {
      socket.off('room_updated');
      socket.off('game_started');
      socket.off('new_question');
      socket.off('timer_tick');
      socket.off('player_answered');
      socket.off('question_ended');
      socket.off('game_over');
      socket.off('game_error');
      leaveRoom(code, user._id);
    };
  }, [socket, user, code]);

  const handleStartGame = () => {
    startGame(code, selectedCategory);
  };

  const handleOptionClick = (option) => {
    if (myAnswer) return;
    setMyAnswer(option);
    submitAnswer(code, user._id, option, timeLeft);
  };

  const isOwner = team?.owner?._id === user?._id;

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-sm text-slate-400">Loading lobby details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Lobby Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-4 gap-4">
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Multiplayer Lobby</span>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <span>{team?.name}</span>
            <span className="rounded-lg bg-purple-600/10 px-3 py-1 font-mono text-sm font-semibold tracking-wider text-purple-400 border border-purple-500/25">
              Code: {team?.code}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-lg bg-slate-900 border border-white/5 text-slate-400 hover:text-white"
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            onClick={() => navigate('/battle')}
            className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all flex items-center gap-1.5"
          >
            <LogOut size={14} />
            <span>Leave Lobby</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* GAME OVER podium screen */}
        {gameOver ? (
          <motion.div
            key="game-over-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 max-w-lg mx-auto text-center"
          >
            <GlassCard className="p-8 border-purple-500/10">
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-500 to-amber-600 text-white font-extrabold text-2xl shadow-xl shadow-yellow-500/10 mb-6">
                👑
              </div>
              <h2 className="text-3xl font-black text-slate-100">Battle Complete!</h2>
              <p className="text-xs text-slate-400 mt-1.5">Here are the final standings</p>

              {/* Podium display */}
              <div className="mt-8 space-y-4">
                {podium.map((p, idx) => (
                  <div 
                    key={p.userId} 
                    className={`flex items-center justify-between p-4 rounded-xl border ${
                      idx === 0 
                        ? 'bg-yellow-500/10 border-yellow-500/25 shadow-[0_0_15px_rgba(234,179,8,0.05)]' 
                        : idx === 1 
                        ? 'bg-slate-300/10 border-slate-300/20' 
                        : 'bg-slate-900/50 border-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`text-base font-black w-6 text-center ${
                        idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : 'text-amber-600'
                      }`}>
                        #{idx + 1}
                      </span>
                      <img 
                        src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${p.avatar || 'avatar-1'}`}
                        alt="avatar"
                        className="h-8 w-8 rounded-full border border-white/10"
                      />
                      <span className="font-bold text-sm text-slate-200">{p.name}</span>
                    </div>
                    <span className="font-black text-sm text-slate-300">{p.score} pts</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => navigate('/battle')}
                className="w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-lg mt-8 transition-colors"
              >
                Back to Battle Hub
              </button>
            </GlassCard>
          </motion.div>
        ) : gameStarted ? (
          
          /* ACTIVE MATCH PLAY SCREEN */
          <motion.div
            key="game-arena"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            
            {/* Round Status Panel */}
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Team Battle Match</span>
                <h3 className="font-bold text-slate-300 text-xs mt-1">
                  Question {currentQuestion?.questionNumber} of {currentQuestion?.totalQuestions}
                </h3>
              </div>
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-1.5 font-black text-sm px-3.5 py-1.5 rounded-xl border ${
                  timeLeft <= 5 ? 'text-red-500 bg-red-500/10 border-red-500/25 animate-pulse' : 'text-slate-300 bg-slate-900 border-white/5'
                }`}>
                  <Clock size={16} />
                  <span>{timeLeft}s</span>
                </div>
              </div>
            </div>

            {/* Question Text */}
            <GlassCard className="p-8 border border-white/10">
              <h2 className="text-xl font-bold text-slate-100">{currentQuestion?.question}</h2>
            </GlassCard>

            <AnimatePresence mode="wait">
              {roundEnded ? (
                
                /* ROUND END SUMMARY (REVEAL CORRECT ANSWER & SCORES) */
                <motion.div
                  key="round-end"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="rounded-2xl bg-purple-500/5 border border-purple-500/25 p-6 space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">Correct Answer</span>
                      <p className="text-sm font-bold text-slate-200 mt-1">{roundReview.correctAnswer}</p>
                    </div>
                    {roundReview.explanation && (
                      <div>
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">Explanation</span>
                        <p className="text-xs text-slate-400 leading-relaxed mt-1">{roundReview.explanation}</p>
                      </div>
                    )}
                  </div>

                  {/* Leaderboard scorecard */}
                  <GlassCard className="p-6">
                    <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider pb-3 border-b border-white/5 mb-4">Round Scoreboard</h3>
                    <div className="space-y-3">
                      {roundReview.leaderboard.map((item) => (
                        <div key={item.userId} className="flex items-center justify-between text-xs py-1">
                          <div className="flex items-center gap-3">
                            <img 
                              src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${item.avatar}`}
                              className="h-7 w-7 rounded-full border border-white/10"
                              alt="avatar"
                            />
                            <span className="font-bold text-slate-300">{item.name}</span>
                            {item.lastAnswerCorrect ? (
                              <span className="text-[9px] font-bold text-emerald-400 border border-emerald-500/25 bg-emerald-500/5 px-2 py-0.5 rounded">Correct</span>
                            ) : (
                              <span className="text-[9px] font-bold text-red-400 border border-red-500/25 bg-red-500/5 px-2 py-0.5 rounded">Wrong</span>
                            )}
                          </div>
                          <span className="font-black text-slate-300">{item.score} pts</span>
                        </div>
                      ))}
                    </div>
                  </GlassCard>

                  <div className="text-center text-xs text-slate-500 py-3 animate-pulse">
                    Preparing next round...
                  </div>
                </motion.div>
              ) : (
                
                /* ACTIVE OPTIONS GRID */
                <motion.div
                  key="options-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid md:grid-cols-2 gap-4"
                >
                  {currentQuestion?.options.map((option, idx) => {
                    const isSelected = myAnswer === option;
                    let btnStyle = 'bg-slate-900 border-white/5 hover:border-purple-500/30 text-slate-300';
                    
                    if (isSelected) {
                      btnStyle = 'bg-purple-600/10 border-purple-500 text-purple-400 font-bold';
                    } else if (myAnswer) {
                      btnStyle = 'bg-slate-900/40 border-white/5 text-slate-600 opacity-50 cursor-not-allowed';
                    }

                    return (
                      <button
                        key={idx}
                        disabled={!!myAnswer}
                        onClick={() => handleOptionClick(option)}
                        className={`rounded-2xl border p-5 text-left text-sm flex items-center justify-between transition-all hover:scale-[1.01] ${btnStyle}`}
                      >
                        <span>{option}</span>
                        {isSelected && <CheckCircle2 size={16} className="text-purple-500" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Answer Tracker bottom indicator */}
            {!roundEnded && (
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Answered Status:</span>
                {players.map((p) => {
                  const answered = answeredPlayers.includes(p.userId);
                  return (
                    <div 
                      key={p.userId} 
                      className={`flex items-center gap-1 text-[10px] font-bold border rounded-full px-3 py-1 transition-all ${
                        answered 
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-500' 
                          : 'bg-slate-900 border-white/5 text-slate-500'
                      }`}
                    >
                      <img 
                        src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${p.avatar}`}
                        className="h-4 w-4 rounded-full"
                        alt=""
                      />
                      <span>{p.name}</span>
                    </div>
                  );
                })}
              </div>
            )}

          </motion.div>
        ) : (
          
          /* LOBBY ROOM SCREEN */
          <motion.div
            key="lobby-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-6 md:grid-cols-3"
          >
            
            {/* LOBBY CONTROLS & CONFIGS (2 Columns) */}
            <div className="md:col-span-2 space-y-6">
              
              <GlassCard className="p-6">
                <h3 className="font-bold text-slate-200 mb-4 border-b border-white/5 pb-2">Match Configuration</h3>
                
                {isOwner ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full rounded-xl bg-slate-950 border border-white/5 py-3.5 px-4 text-xs font-semibold text-slate-300 focus:border-purple-500 focus:outline-none"
                      >
                        <option value="programming">Programming</option>
                        <option value="science">Science</option>
                        <option value="technology">Technology</option>
                        <option value="sports">Sports</option>
                        <option value="history">History</option>
                        <option value="geography">Geography</option>
                        <option value="movies">Movies</option>
                        <option value="music">Music</option>
                        <option value="general-knowledge">General Knowledge</option>
                      </select>
                    </div>

                    <button
                      onClick={handleStartGame}
                      disabled={players.length < 1} // Can play solo inside lobby if they want, but usually wait
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-bold text-xs text-white shadow-lg hover:from-purple-500 hover:to-indigo-500 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Swords size={16} />
                      <span>Start Synchronized Battle</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                    <h4 className="mt-4 font-bold text-sm text-slate-300">Waiting for Host...</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                      Only the team leader ({team?.owner?.name}) can configure and launch the battle round. Sit tight!
                    </p>
                  </div>
                )}
              </GlassCard>

              {/* Share details card */}
              <GlassCard className="p-6">
                <h3 className="font-bold text-slate-200 mb-2 text-sm">How to Invite Players</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Provide your friends with the 6-character room code <strong className="text-slate-300 font-mono select-all bg-slate-900 border border-white/5 px-2 py-0.5 rounded">{team?.code}</strong>. They can input this code under the "Join Battle Room" section of their dashboard to instantly enter this lobby.
                </p>
              </GlassCard>

            </div>

            {/* CONNECTED PLAYERS LIST (1 Column) */}
            <div className="space-y-6">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                  <h3 className="font-bold text-slate-200 flex items-center gap-2">
                    <Users size={16} className="text-purple-400" />
                    <span>Lobby Players</span>
                  </h3>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-900 border border-white/5 px-2 py-0.5 rounded">
                    {players.length} / 8
                  </span>
                </div>

                <div className="space-y-3">
                  {players.map((player) => (
                    <div key={player.userId} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-white/5">
                      <div className="flex items-center gap-3">
                        <img 
                          src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${player.avatar}`}
                          alt="avatar"
                          className="h-8 w-8 rounded-full border border-white/10"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                            <span>{player.name}</span>
                            {team?.owner?._id === player.userId && (
                              <span className="text-[8px] font-extrabold uppercase bg-purple-500/10 border border-purple-500/25 px-1.5 py-0.5 rounded text-purple-400">Host</span>
                            )}
                          </p>
                          <p className="text-[9px] text-purple-400 font-semibold uppercase">Lvl {player.level || 1}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};

export default TeamBattleRoom;
