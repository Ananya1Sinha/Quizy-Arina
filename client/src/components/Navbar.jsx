import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Flame, LogOut, Menu, X, Check, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const Navbar = ({ onMenuToggle, isMobileMenuOpen }) => {
  const { user, logout, readNotifications, setUser } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && user?.notifications?.some(n => !n.read)) {
      readNotifications();
    }
  };

  const handleJoinTeam = async (code) => {
    try {
      await API.post('/teams/join', { code });
      setShowNotifications(false);
      navigate(`/battle/${code}`);
    } catch (err) {
      alert(API.formatError(err));
    }
  };

  const unreadCount = user?.notifications?.filter(n => !n.read).length || 0;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-dark-bg/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-6">
        
        {/* Left: Branding & Mobile Toggle */}
        <div className="flex items-center gap-4">
          {user && (
            <button 
              onClick={onMenuToggle}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800/50 hover:text-white md:hidden"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
          <Link to="/" className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 bg-clip-text text-2xl font-black tracking-wider text-transparent neon-glow">
              QuizArena
            </span>
          </Link>
        </div>

        {/* Right: User Stats & Info */}
        {user ? (
          <div className="flex items-center gap-4 md:gap-6">
            
            {/* Streak Indicator */}
            <div className="flex items-center gap-1 rounded-full bg-orange-500/10 px-3 py-1 text-sm font-semibold text-orange-500 border border-orange-500/20">
              <Flame size={16} className="fill-orange-500" />
              <span>{user.streak || 0}</span>
            </div>

            {/* Level Badge */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1 text-sm font-bold text-purple-400 border border-purple-500/20">
              <span>Lvl {user.level || 1}</span>
            </div>

            {/* Notifications Dropdown Container */}
            <div className="relative">
              <button 
                onClick={handleBellClick}
                className="relative rounded-full p-2 text-slate-400 hover:bg-slate-800/50 hover:text-white"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popup Card */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-white/10 bg-slate-900 shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <h3 className="font-bold text-sm text-slate-200">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="text-[11px] text-purple-400 font-semibold">Marked read</span>
                    )}
                  </div>
                  <div className="mt-2 max-h-64 overflow-y-auto space-y-2 py-1 pr-1">
                    {user.notifications && user.notifications.length > 0 ? (
                      [...user.notifications].reverse().map((notif) => (
                        <div 
                          key={notif._id} 
                          className={`p-2.5 rounded-xl text-xs flex flex-col gap-1.5 border ${
                            notif.read ? 'bg-slate-950/40 border-transparent text-slate-400' : 'bg-purple-950/20 border-purple-500/20 text-slate-200 font-medium'
                          }`}
                        >
                          <p>{notif.text}</p>
                          {notif.type === 'team_invite' && notif.meta?.teamCode && (
                            <button
                              onClick={() => handleJoinTeam(notif.meta.teamCode)}
                              className="mt-1 flex items-center justify-center gap-1 rounded-lg bg-purple-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-purple-500 transition-all self-start"
                            >
                              <span>Join Battle</span>
                              <ArrowRight size={12} />
                            </button>
                          )}
                          <span className="text-[9px] text-slate-500 self-end">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 text-center py-6 text-xs">No notifications yet.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Avatar */}
            <Link to="/profile" className="flex items-center gap-2 group">
              <div className="h-9 w-9 rounded-full bg-slate-800 border border-white/10 overflow-hidden group-hover:border-purple-500 transition-all">
                <img 
                  src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.avatar || 'avatar-1'}`} 
                  alt="avatar" 
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="hidden md:block text-sm font-semibold text-slate-300 group-hover:text-white transition-all">
                {user.name}
              </span>
            </Link>

            {/* Logout button */}
            <button 
              onClick={handleLogout}
              className="rounded-full p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>

          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link 
              to="/login" 
              className="text-sm font-semibold text-slate-300 hover:text-white"
            >
              Login
            </Link>
            <Link 
              to="/register" 
              className="rounded-full bg-purple-600 px-4 py-2 text-sm font-bold text-white hover:bg-purple-500 hover:shadow-lg hover:shadow-purple-500/20 transition-all"
            >
              Get Started
            </Link>
          </div>
        )}

      </div>
    </header>
  );
};

export default Navbar;
