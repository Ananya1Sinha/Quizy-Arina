import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Trophy, Swords, Flame, Sparkles, UserCheck, UserPlus, Search, UserMinus, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import API from '../utils/api';

const Dashboard = () => {
  const { user, setUser } = useAuth();
  const [results, setResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loadingGraph, setLoadingGraph] = useState(true);

  // Formulas for Level XP Progress
  const currentLevel = user?.level || 1;
  const currentXp = user?.xp || 0;
  const prevLevelXp = Math.pow(currentLevel - 1, 2) * 100;
  const nextLevelXp = Math.pow(currentLevel, 2) * 100;
  const xpNeededForThisLevel = nextLevelXp - prevLevelXp;
  const xpEarnedInThisLevel = currentXp - prevLevelXp;
  const xpProgressPercent = Math.max(0, Math.min(100, (xpEarnedInThisLevel / xpNeededForThisLevel) * 100));

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoadingGraph(true);
        // Get user quiz results
        const resResults = await API.get('/users/results');
        setResults(resResults.data);

        // Populate friends list
        if (user?._id) {
          const resProfile = await API.get('/users/profile');
          setFriends(resProfile.data.friends || []);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoadingGraph(false);
      }
    };

    fetchDashboardData();
  }, [user?._id]);

  // Format Recharts data (last 7 games)
  const chartData = results.length > 0
    ? [...results].reverse().slice(-7).map((r, idx) => ({
        name: `Game ${idx + 1}`,
        score: r.score,
        xp: r.xpEarned
      }))
    : [
        { name: 'Game 1', score: 100, xp: 70 },
        { name: 'Game 2', score: 300, xp: 170 },
        { name: 'Game 3', score: 200, xp: 120 },
        { name: 'Game 4', score: 500, xp: 270 },
        { name: 'Game 5', score: 400, xp: 220 },
        { name: 'Game 6', score: 600, xp: 320 },
        { name: 'Game 7', score: 800, xp: 430 }
      ];

  // Search players to add as friends
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setSearching(true);
      const res = await API.get(`/users/search?query=${searchQuery}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const handleAddFriend = async (friendId) => {
    try {
      const res = await API.post('/users/friends', { friendId });
      // Reload profile
      const resProfile = await API.get('/users/profile');
      setFriends(resProfile.data.friends || []);
      // Clear search result
      setSearchResults(prev => prev.filter(u => u._id !== friendId));
      
      // Update local state notifications trigger
      if (setUser) {
        setUser(prev => {
          if (!prev) return null;
          return { ...prev, friends: resProfile.data.friends };
        });
      }
    } catch (err) {
      alert(API.formatError(err));
    }
  };

  const handleRemoveFriend = async (friendId) => {
    try {
      await API.delete(`/users/friends/${friendId}`);
      setFriends(prev => prev.filter(f => f._id !== friendId));
      if (setUser) {
        setUser(prev => {
          if (!prev) return null;
          return { ...prev, friends: prev.friends.filter(id => id.toString() !== friendId) };
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const winRatio = user?.gamesPlayed > 0 
    ? Math.round((user.wins / user.gamesPlayed) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      
      {/* 1. WELCOME BANNER & LEVEL CARD */}
      <div className="grid gap-6 md:grid-cols-3">
        <GlassCard className="md:col-span-2 p-6 flex flex-col justify-between bg-gradient-to-r from-slate-900/60 to-purple-950/20 relative">
          <div className="absolute top-4 right-4 text-purple-500/20"><Sparkles size={120} /></div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 flex items-center gap-2">
              Welcome back, <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{user?.name}</span>!
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-md">
              Ready to take on another challenge? Jump into Solo category games or spawn a Lobby for a multiplayer battle.
            </p>
          </div>
          
          {/* XP Progress Bar */}
          <div className="mt-8 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Level Progress</span>
              <span>{xpEarnedInThisLevel} / {xpNeededForThisLevel} XP (Total: {currentXp} XP)</span>
            </div>
            <div className="relative h-3 w-full rounded-full bg-slate-950 overflow-hidden border border-white/5">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_10px_rgba(124,58,237,0.4)] transition-all duration-500"
                style={{ width: `${xpProgressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
              <span>Level {currentLevel}</span>
              <span>Level {currentLevel + 1}</span>
            </div>
          </div>
        </GlassCard>

        {/* Level Emblem Card */}
        <GlassCard className="flex flex-col items-center justify-center p-6 text-center border-purple-500/10">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 text-white font-extrabold text-3xl shadow-xl shadow-purple-600/20 border border-purple-400/30">
            <span className="neon-glow">{currentLevel}</span>
            <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 border border-purple-500/40 text-purple-400 text-xs">
              <Flame size={14} className="fill-purple-400" />
            </div>
          </div>
          <h3 className="mt-4 font-bold text-slate-200">Arena Level</h3>
          <p className="text-xs text-slate-500 mt-1">Unlock badges by playing matches and scoring points.</p>
        </GlassCard>
      </div>

      {/* 2. STATS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Score', val: user?.score || 0, icon: Trophy, color: 'text-yellow-400 bg-yellow-400/5 border-yellow-500/10' },
          { label: 'Games Played', val: user?.gamesPlayed || 0, icon: Swords, color: 'text-purple-400 bg-purple-400/5 border-purple-500/10' },
          { label: 'Total Wins', val: user?.wins || 0, icon: Sparkles, color: 'text-pink-400 bg-pink-400/5 border-pink-500/10' },
          { label: 'Win Ratio', val: `${winRatio}%`, icon: UserCheck, color: 'text-emerald-400 bg-emerald-400/5 border-emerald-500/10' }
        ].map((stat, idx) => (
          <GlassCard key={idx} className="p-4 flex items-center justify-between border">
            <div>
              <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <h4 className="text-xl md:text-2xl font-black text-slate-100 mt-1">{stat.val}</h4>
            </div>
            <div className={`p-2.5 rounded-xl border ${stat.color}`}>
              <stat.icon size={18} />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* 3. PERFORMANCE CHART & QUIZ HISTORY */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Graph (2 Columns) */}
        <GlassCard className="md:col-span-2 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
            <div>
              <h3 className="font-bold text-slate-200">Performance Over Time</h3>
              <p className="text-xs text-slate-500">Points scored in your last 7 matches</p>
            </div>
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider border border-purple-500/20 bg-purple-500/5 px-2.5 py-1 rounded-full">Progress</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Unlocked Badges (1 Column) */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
            <h3 className="font-bold text-slate-200">My Badges</h3>
            <span className="text-xs font-bold text-slate-500">{user?.badges?.length || 0} Unlocked</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {user?.badges && user.badges.length > 0 ? (
              user.badges.map((badge, idx) => (
                <div key={idx} className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900 border border-white/5 hover:border-purple-500/35 transition-all text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 text-white font-extrabold text-sm mb-2 shadow-lg shadow-purple-500/10">
                    🏆
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 leading-tight truncate w-full">{badge}</span>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-8 text-slate-500 text-xs">
                No badges earned yet. Complete quizzes to unlock them!
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* 4. FRIENDS SECTION & QUIZ HISTORY */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Friends Manager (1 Column) */}
        <GlassCard className="p-6">
          <h3 className="font-bold text-slate-200 pb-3 border-b border-white/5">Arena Friends</h3>
          
          {/* Friend Search */}
          <form onSubmit={handleSearch} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name/email"
                className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-600 focus:border-purple-500 focus:outline-none"
              />
            </div>
            <button 
              type="submit"
              className="rounded-xl bg-purple-600 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-500"
            >
              Search
            </button>
          </form>

          {/* Search results popup/overlay list */}
          {searchResults.length > 0 && (
            <div className="mt-3 rounded-xl bg-slate-950 border border-white/10 p-3 space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Search Results</p>
              {searchResults.map((u) => (
                <div key={u._id} className="flex items-center justify-between text-xs py-1">
                  <div className="flex items-center gap-2">
                    <img 
                      src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${u.avatar || 'avatar-2'}`}
                      alt="avatar"
                      className="h-6 w-6 rounded-full border border-white/10"
                    />
                    <span className="font-semibold text-slate-300">{u.name}</span>
                  </div>
                  <button 
                    onClick={() => handleAddFriend(u._id)}
                    className="p-1 rounded bg-purple-600 text-white hover:bg-purple-500 flex items-center"
                    title="Add Friend"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Friends List */}
          <div className="mt-4 space-y-3 max-h-60 overflow-y-auto pr-1">
            {friends.length > 0 ? (
              friends.map((f) => (
                <div key={f._id} className="flex items-center justify-between rounded-xl bg-slate-900/40 p-3 border border-white/5">
                  <div className="flex items-center gap-3">
                    <img 
                      src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${f.avatar || 'avatar-1'}`}
                      alt="avatar"
                      className="h-8 w-8 rounded-full border border-white/10"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-200">{f.name}</p>
                      <p className="text-[9px] text-purple-400 font-semibold uppercase">Lvl {f.level || 1} • {f.score || 0} pts</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRemoveFriend(f._id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    title="Remove Friend"
                  >
                    <UserMinus size={14} />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-8 text-xs">Search and add players to build your friends list!</p>
            )}
          </div>
        </GlassCard>

        {/* History Table (2 Columns) */}
        <GlassCard className="md:col-span-2 p-6">
          <h3 className="font-bold text-slate-200 pb-3 border-b border-white/5">Recent Quizzes</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-400 border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-2.5">Category</th>
                  <th>Mode</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {results.length > 0 ? (
                  results.slice(0, 5).map((res) => {
                    const accuracy = Math.round((res.correct / (res.correct + res.wrong)) * 100);
                    return (
                      <tr key={res._id} className="hover:bg-slate-900/20">
                        <td className="py-3 font-semibold text-slate-300 uppercase">{res.category}</td>
                        <td className="uppercase font-medium text-[10px] text-slate-500">{res.mode}</td>
                        <td className="font-bold text-slate-200">+{res.score}</td>
                        <td className="text-purple-400 font-bold">{accuracy}%</td>
                        <td>{new Date(res.date).toLocaleDateString()}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-slate-500">No match records found. Play a quiz to see stats.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

    </div>
  );
};

export default Dashboard;
