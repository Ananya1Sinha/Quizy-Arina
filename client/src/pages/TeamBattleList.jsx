import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, UserPlus, ShieldAlert, Plus, ArrowRight } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import API from '../utils/api';

const TeamBattleList = () => {
  const [teamName, setTeamName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!teamName.trim()) return;

    try {
      setLoading(true);
      const res = await API.post('/teams', { name: teamName });
      navigate(`/battle/${res.data.code}`);
    } catch (err) {
      setErrorMsg(API.formatError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanCode = joinCode.trim().toUpperCase();
    if (!cleanCode || cleanCode.length !== 6) {
      setErrorMsg('Code must be exactly 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const res = await API.post('/teams/join', { code: cleanCode });
      navigate(`/battle/${res.data.code}`);
    } catch (err) {
      setErrorMsg(API.formatError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      <div className="pb-3 border-b border-white/5">
        <h1 className="text-2xl font-black text-slate-100">Multiplayer Battle Arena</h1>
        <p className="text-xs text-slate-400 mt-1">Challenge friends in real-time, side-by-side trivia battles</p>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-semibold text-red-400">
          <ShieldAlert size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 pt-4">
        
        {/* Create Team Lobby */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <GlassCard className="p-8 flex flex-col justify-between h-full border border-purple-500/10">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-600/10 text-purple-400 border border-purple-500/20 mb-6">
                <Plus size={24} />
              </div>
              <h2 className="text-xl font-bold text-slate-200">Host a Battle Room</h2>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Create a lobby room, receive a unique 6-character room code, share it with friends, and start synchronized matches when everyone is ready.
              </p>
            </div>

            <form onSubmit={handleCreateTeam} className="mt-8 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Lobby/Team Name</label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Trivia Titans"
                  className="w-full rounded-xl bg-slate-950 border border-white/5 py-3.5 px-4 text-xs text-slate-200 placeholder-slate-600 focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3.5 font-bold text-xs text-white shadow-lg shadow-purple-600/25 hover:from-purple-500 hover:to-indigo-500 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Create Battle Lobby</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </GlassCard>
        </motion.div>

        {/* Join Team Lobby */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <GlassCard className="p-8 flex flex-col justify-between h-full border border-pink-500/10">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-600/10 text-pink-400 border border-pink-500/20 mb-6">
                <UserPlus size={24} />
              </div>
              <h2 className="text-xl font-bold text-slate-200">Join a Battle Room</h2>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Have an invitation code? Enter the 6-character room code below to instantly join the multiplayer lobby and await the host's start trigger.
              </p>
            </div>

            <form onSubmit={handleJoinTeam} className="mt-8 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">6-Character Room Code</label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="e.g. QA84XK"
                  maxLength={6}
                  className="w-full rounded-xl bg-slate-950 border border-white/5 py-3.5 px-4 text-xs font-bold font-mono tracking-widest text-center text-slate-200 placeholder-slate-600 focus:border-pink-500 focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3.5 font-bold text-xs text-white shadow-lg shadow-pink-600/25 hover:from-pink-500 hover:to-rose-500 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Join Battle Lobby</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </GlassCard>
        </motion.div>

      </div>

    </div>
  );
};

export default TeamBattleList;
