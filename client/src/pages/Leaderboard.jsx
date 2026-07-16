import React, { useState, useEffect } from 'react';
import { Trophy, RefreshCw, Star, Globe } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import API from '../utils/api';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('alltime');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        let url = `/quizzes/leaderboard?timeRange=${timeRange}`;
        if (category) {
          url += `&category=${category}`;
        }
        const res = await API.get(url);
        setLeaderboard(res.data);
      } catch (err) {
        console.error('Leaderboard error, using static fallback:', err);
        // Fallback data
        setLeaderboard([
          { name: 'Arthur Dent', avatar: 'avatar-1', score: 3200, level: 12, rank: 1, gamesPlayed: 24 },
          { name: 'Ford Prefect', avatar: 'avatar-4', score: 2850, level: 10, rank: 2, gamesPlayed: 20 },
          { name: 'Tricia McMillan', avatar: 'avatar-6', score: 2500, level: 9, rank: 3, gamesPlayed: 18 },
          { name: 'Zaphod Beeblebrox', avatar: 'avatar-3', score: 2100, level: 8, rank: 4, gamesPlayed: 15 },
          { name: 'Marvin Android', avatar: 'avatar-7', score: 1800, level: 7, rank: 5, gamesPlayed: 12 }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [timeRange, category]);

  // Extract top 3 podium users and the rest
  const podiumUsers = leaderboard.slice(0, 3);
  const listUsers = leaderboard.slice(3);

  // Rearrange top 3 for aesthetic podium display: [Silver (#2), Gold (#1), Bronze (#3)]
  const displayPodium = [];
  if (podiumUsers[1]) displayPodium.push({ ...podiumUsers[1], type: 'silver', h: 'h-36', bg: 'bg-slate-400/10 border-slate-300/30' });
  if (podiumUsers[0]) displayPodium.push({ ...podiumUsers[0], type: 'gold', h: 'h-48', bg: 'bg-yellow-500/10 border-yellow-500/30 ring-4 ring-yellow-500/20' });
  if (podiumUsers[2]) displayPodium.push({ ...podiumUsers[2], type: 'bronze', h: 'h-32', bg: 'bg-amber-600/10 border-amber-500/30' });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-white/5 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <Trophy className="text-yellow-500" />
            <span>Leaderboard Standings</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Review the top trivia contestants in the arena</p>
        </div>

        {/* Time filters */}
        <div className="flex rounded-xl bg-slate-950 p-1 border border-white/5 self-start">
          {[
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'alltime', label: 'All-Time' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTimeRange(t.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                timeRange === t.id 
                  ? 'bg-purple-600 text-white shadow' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category selector row */}
      <div className="flex flex-wrap gap-2 py-2">
        <button
          onClick={() => setCategory('')}
          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${
            category === '' 
              ? 'bg-purple-600/10 border-purple-500/40 text-purple-300' 
              : 'bg-slate-900 border-white/5 text-slate-500 hover:text-slate-300'
          }`}
        >
          Global
        </button>
        {['programming', 'science', 'technology', 'sports', 'history', 'geography', 'movies', 'music', 'general-knowledge'].map((slug) => (
          <button
            key={slug}
            onClick={() => setCategory(slug)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${
              category === slug 
                ? 'bg-purple-600/10 border-purple-500/40 text-purple-300' 
                : 'bg-slate-900 border-white/5 text-slate-500 hover:text-slate-300'
            }`}
          >
            {slug.replace('-', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton count={5} />
      ) : (
        <div className="space-y-8 pt-4">
          
          {/* PODIUM STANDINGS DISPLAY */}
          {podiumUsers.length > 0 && (
            <div className="flex items-end justify-center gap-4 sm:gap-6 pt-10 pb-4 max-w-2xl mx-auto">
              
              {displayPodium.map((p) => (
                <div key={p._id || p.name} className="flex flex-col items-center flex-1 max-w-[180px]">
                  
                  {/* Avatar & Crown */}
                  <div className="relative mb-3 group">
                    {p.type === 'gold' && (
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-2xl animate-bounce">👑</div>
                    )}
                    <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-xl">
                      <img 
                        src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${p.avatar}`}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className={`absolute -bottom-2 -right-1 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black text-slate-900 ${
                      p.type === 'gold' ? 'bg-yellow-500' : p.type === 'silver' ? 'bg-slate-300' : 'bg-amber-600'
                    }`}>
                      {p.type === 'gold' ? '1' : p.type === 'silver' ? '2' : '3'}
                    </div>
                  </div>

                  {/* Name and Level */}
                  <p className="text-xs font-bold text-slate-200 text-center truncate w-full">{p.name}</p>
                  <p className="text-[9px] text-purple-400 font-bold uppercase tracking-wider mb-2">Level {p.level || 1}</p>

                  {/* Podium Column block */}
                  <div className={`w-full rounded-t-2xl border border-b-0 flex flex-col justify-end items-center p-4 ${p.h} ${p.bg}`}>
                    <span className="font-black text-sm text-slate-200 tracking-wide">{p.score}</span>
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">pts</span>
                  </div>
                </div>
              ))}
              
            </div>
          )}

          {/* LIST OF THE REMAINDER PLAYERS */}
          {listUsers.length > 0 && (
            <GlassCard className="p-0 border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-400 border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-slate-950/40 text-slate-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-6 w-16 text-center">Rank</th>
                      <th>Contestant</th>
                      <th className="text-center">Level</th>
                      <th className="text-center">Matches</th>
                      <th className="text-right pr-8">Arena Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {listUsers.map((item) => (
                      <tr key={item._id || item.name} className="hover:bg-slate-900/10">
                        <td className="py-4 text-center font-bold text-slate-400 px-6">
                          #{item.rank}
                        </td>
                        <td className="py-4 font-semibold text-slate-200">
                          <div className="flex items-center gap-3">
                            <img 
                              src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${item.avatar}`}
                              className="h-7 w-7 rounded-full border border-white/10"
                              alt="avatar"
                            />
                            <span>{item.name}</span>
                          </div>
                        </td>
                        <td className="text-center text-purple-400 font-bold">Lvl {item.level || 1}</td>
                        <td className="text-center text-slate-500 font-medium">{item.gamesPlayed || 0} matches</td>
                        <td className="text-right font-black text-slate-200 pr-8">{item.score} pts</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

        </div>
      )}

    </div>
  );
};

export default Leaderboard;
