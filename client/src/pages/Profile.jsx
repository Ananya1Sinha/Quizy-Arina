import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Flame, Shield, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'avatar-1');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const avatars = [
    'avatar-1', 'avatar-2', 'avatar-3', 'avatar-4',
    'avatar-5', 'avatar-6', 'avatar-7', 'avatar-8', 'avatar-admin'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!name.trim()) {
      setStatusMsg({ type: 'error', text: 'Name cannot be blank.' });
      return;
    }

    try {
      setLoading(true);
      const updateData = { name, avatar: selectedAvatar };
      if (password) {
        if (password.length < 6) {
          setStatusMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
          setLoading(false);
          return;
        }
        updateData.password = password;
      }
      await updateProfile(updateData);
      setStatusMsg({ type: 'success', text: 'Profile updated successfully!' });
      setPassword('');
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      <div className="flex items-center justify-between pb-3 border-b border-white/5">
        <h1 className="text-2xl font-black text-slate-100">My Profile Settings</h1>
        <div className="flex items-center gap-1.5 rounded-xl bg-purple-500/10 px-3.5 py-1.5 text-xs font-bold text-purple-400 border border-purple-500/20">
          <Shield size={14} />
          <span className="uppercase tracking-wider">Role: {user?.role}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Profile Card Summary & Avatar Grid */}
        <div className="md:col-span-2 space-y-6">
          <GlassCard className="p-6">
            <h3 className="font-bold text-slate-200 mb-4 border-b border-white/5 pb-2">Select Avatar</h3>
            <div className="grid grid-cols-5 gap-3">
              {avatars.map((av) => (
                <button
                  key={av}
                  onClick={() => setSelectedAvatar(av)}
                  className={`relative aspect-square rounded-2xl bg-slate-900 border-2 overflow-hidden hover:scale-105 transition-all ${
                    selectedAvatar === av ? 'border-purple-500 ring-2 ring-purple-500/30' : 'border-white/5 hover:border-white/10'
                  }`}
                >
                  <img 
                    src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${av}`} 
                    alt={av}
                    className="h-full w-full object-cover"
                  />
                  {selectedAvatar === av && (
                    <div className="absolute inset-0 bg-purple-500/10 backdrop-blur-[1px]"></div>
                  )}
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-bold text-slate-200 mb-4 border-b border-white/5 pb-2">Profile Details</h3>
            
            {statusMsg.text && (
              <div className={`p-4 rounded-xl text-xs font-semibold border mb-4 ${
                statusMsg.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Display Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Display Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-white/5 py-3 pl-12 pr-4 text-xs text-slate-200 focus:border-purple-500 focus:outline-none"
                    placeholder="Arena Champ"
                    required
                  />
                </div>
              </div>

              {/* Email Address (ReadOnly) */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input
                    type="email"
                    value={email}
                    className="w-full rounded-xl bg-slate-950/40 border border-white/5 py-3 pl-12 pr-4 text-xs text-slate-500 cursor-not-allowed"
                    disabled
                  />
                </div>
              </div>

              {/* Change Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">New Password (Leave blank to keep current)</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-white/5 py-3 pl-12 pr-4 text-xs text-slate-200 focus:border-purple-500 focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-purple-600 py-3 font-bold text-xs text-white shadow-lg hover:bg-purple-500 transition-all disabled:opacity-50"
              >
                {loading ? 'Saving Changes...' : 'Save Profile'}
              </button>

            </form>
          </GlassCard>
        </div>

        {/* User Badges and streak overview */}
        <div className="space-y-6">
          
          {/* Avatar Profile Preview */}
          <GlassCard className="p-6 text-center flex flex-col items-center">
            <div className="h-24 w-24 rounded-full bg-slate-900 border-4 border-purple-500/20 overflow-hidden shadow-inner">
              <img 
                src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${selectedAvatar}`} 
                alt="preview"
                className="h-full w-full object-cover"
              />
            </div>
            <h2 className="mt-4 font-bold text-slate-200 text-lg">{user?.name}</h2>
            <div className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-500 border border-orange-500/20">
              <Flame size={14} className="fill-orange-500" />
              <span>{user?.streak} Day Login Streak</span>
            </div>
          </GlassCard>

          {/* Badges Display list */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 pb-3 border-b border-white/5 mb-4">
              <Trophy size={18} className="text-yellow-500" />
              <h3 className="font-bold text-slate-200">Badges List</h3>
            </div>
            
            <div className="space-y-3">
              {[
                { name: 'Rookie', desc: 'Completed your first trivia arena contest.' },
                { name: 'Veteran', desc: 'Fought bravely in 10 different quizzes.' },
                { name: 'Perfect Brain', desc: 'Answered 100% of questions correct in a round.' },
                { name: 'Speed Demon', desc: 'Completed a quiz in under 30s with >= 80% accuracy.' },
                { name: 'Trivia Champ', desc: 'Achieved 5 victories in the arena.' },
                { name: 'Grandmaster', desc: 'Reached player level 10.' }
              ].map((badge) => {
                const unlocked = user?.badges?.includes(badge.name);
                return (
                  <div 
                    key={badge.name} 
                    className={`p-3 rounded-xl border flex gap-3 items-start transition-all ${
                      unlocked 
                        ? 'bg-purple-950/10 border-purple-500/20 opacity-100' 
                        : 'bg-slate-950/20 border-white/5 opacity-50'
                    }`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 border border-white/5 text-sm">
                      {unlocked ? '🌟' : '🔒'}
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${unlocked ? 'text-purple-300' : 'text-slate-500'}`}>{badge.name}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{badge.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>

        </div>

      </div>

    </div>
  );
};

export default Profile;
