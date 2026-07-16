import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swords, Trophy, Zap, Users, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import API from '../utils/api';

const Landing = () => {
  const [topUsers, setTopUsers] = useState([]);

  useEffect(() => {
    // Attempt to load top users for leaderboard preview
    const fetchTopUsers = async () => {
      try {
        const res = await API.get('/quizzes/leaderboard?limit=3');
        setTopUsers(res.data.slice(0, 3));
      } catch (err) {
        // Fallback mock top users if db disconnected
        setTopUsers([
          { name: 'Alex Trivia', level: 12, score: 2450, rank: 1, avatar: 'avatar-2' },
          { name: 'Sammie Code', level: 9, score: 1980, rank: 2, avatar: 'avatar-5' },
          { name: 'Jordan Tech', level: 8, score: 1720, rank: 3, avatar: 'avatar-8' },
        ]);
      }
    };
    fetchTopUsers();
  }, []);

  const features = [
    {
      icon: Zap,
      title: 'Solo & Practice Modes',
      desc: 'Test your knowledge across 9 different trivia topics at your own pace, or play timed games to practice under pressure.',
      color: 'text-yellow-400 bg-yellow-400/10 border-yellow-500/20'
    },
    {
      icon: Swords,
      title: 'Real-time Team Battles',
      desc: 'Create room lobbies, invite friends, and challenge them to synchronized multi-player battles with live scoring updates.',
      color: 'text-purple-400 bg-purple-400/10 border-purple-500/20'
    },
    {
      icon: Trophy,
      title: 'Global Rankings',
      desc: 'Compete on Weekly, Monthly, and All-Time leaderboards. Earn bragging rights and filter stats by category strength.',
      color: 'text-emerald-400 bg-emerald-400/10 border-emerald-500/20'
    }
  ];

  return (
    <div className="relative min-h-screen bg-dark-bg bg-grid-pattern pb-20 pt-10 px-6">
      
      {/* Decorative background glows */}
      <div className="absolute top-20 left-1/4 -z-10 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-20 right-1/4 -z-10 h-[450px] w-[450px] rounded-full bg-indigo-600/10 blur-[150px] animate-pulse-slow"></div>

      <div className="mx-auto max-w-6xl">
        
        {/* HERO SECTION */}
        <section className="text-center py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/5 px-4 py-1.5 text-xs font-semibold text-purple-300 backdrop-blur-md mb-6"
          >
            <Sparkles size={14} className="text-pink-400 animate-spin" />
            <span>Real-time Gamified Quiz Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight"
          >
            Enter the Ultimate <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-indigo-400 bg-clip-text text-transparent neon-glow">
              Trivia Arena
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-base md:text-lg text-slate-400 leading-relaxed"
          >
            Challenge your mind, join forces with friends, and dominate the leaderboard in real-time quiz battles. Level up, earn achievement badges, and prove your intellect.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-4 font-bold text-white shadow-lg shadow-purple-600/30 hover:scale-105 hover:shadow-purple-500/45 hover:from-purple-500 hover:to-indigo-500 transition-all duration-300"
            >
              Start Playing Now
            </Link>
            <Link
              to="/login"
              className="rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-8 py-4 font-bold text-slate-200 hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              Log In
            </Link>
          </motion.div>
        </section>

        {/* FEATURES GRID */}
        <section className="py-12 border-t border-white/5">
          <h2 className="text-center text-2xl md:text-3xl font-extrabold text-slate-200 mb-12">
            Why Battle in QuizArena?
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <GlassCard className="h-full flex flex-col items-center text-center p-8">
                  <div className={`p-4 rounded-2xl border ${feat.color} mb-6`}>
                    <feat.icon size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-100 mb-3">{feat.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-16 border-t border-white/5">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-200 mb-6">
                How does it work?
              </h2>
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600/10 border border-purple-500/20 text-purple-400 font-bold">1</div>
                  <div>
                    <h4 className="font-bold text-slate-200 text-lg">Create an Account</h4>
                    <p className="text-sm text-slate-400 mt-1">Sign up in seconds, pick your custom pixel-art avatar, and initialize your profile streak.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-600/10 border border-pink-500/20 text-pink-400 font-bold">2</div>
                  <div>
                    <h4 className="font-bold text-slate-200 text-lg">Pick a Topic & Mode</h4>
                    <p className="text-sm text-slate-400 mt-1">Play solo across 9 categories (Science, Programming, Sports, etc.) or spawn a multiplayer room code.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 font-bold">3</div>
                  <div>
                    <h4 className="font-bold text-slate-200 text-lg">Earn XP & Badges</h4>
                    <p className="text-sm text-slate-400 mt-1">Submit correct answers quickly for time-based speed bonuses, level up, and unlock achievements.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* LEADERBOARD PREVIEW */}
            <div className="relative">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-purple-600 to-indigo-600 opacity-20 blur-xl"></div>
              <GlassCard className="relative p-8">
                <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
                  <h3 className="font-bold text-lg text-slate-200 flex items-center gap-2">
                    <Trophy size={20} className="text-yellow-500" />
                    <span>Arena Champions</span>
                  </h3>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Live Podium</span>
                </div>
                <div className="space-y-4">
                  {topUsers.map((user, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-xl bg-slate-900/50 p-4 border border-white/5">
                      <div className="flex items-center gap-4">
                        <span className={`text-lg font-black w-6 text-center ${
                          idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : 'text-amber-600'
                        }`}>
                          #{idx + 1}
                        </span>
                        <div className="h-10 w-10 rounded-full bg-slate-800 border border-white/10 overflow-hidden">
                          <img 
                            src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.avatar || 'avatar-2'}`}
                            alt="avatar" 
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-200">{user.name}</p>
                          <p className="text-[10px] text-purple-400 font-semibold uppercase">Lvl {user.level || 1}</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-sm text-slate-300">{user.score || user.totalScore} pts</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
};

export default Landing;
