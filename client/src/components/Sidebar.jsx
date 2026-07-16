import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, Trophy, User, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/battle', label: 'Team Battle', icon: Users },
    { to: '/categories', label: 'Categories', icon: BookOpen },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  if (user && user.role === 'admin') {
    links.push({ to: '/admin', label: 'Admin Panel', icon: ShieldAlert });
  }

  const activeStyle = "flex items-center gap-3.5 px-4 py-3 rounded-xl bg-purple-600 text-white font-bold shadow-lg shadow-purple-600/10 border border-purple-500/20 transition-all duration-200";
  const inactiveStyle = "flex items-center gap-3.5 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent transition-all duration-200";

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed top-16 bottom-0 left-0 z-30 w-64 border-r border-white/5 bg-slate-950 p-4 transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <nav className="flex flex-col gap-2 h-full justify-between">
          <div className="space-y-1.5">
            {links.map((link) => (
              <NavLink 
                key={link.to} 
                to={link.to}
                onClick={onClose}
                className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
              >
                <link.icon size={20} />
                <span>{link.label}</span>
              </NavLink>
            ))}
          </div>

          {/* User Details Mini footer inside sidebar */}
          {user && (
            <div className="border-t border-white/5 pt-4 pb-2">
              <div className="flex items-center gap-3 rounded-xl bg-slate-900/40 p-3 border border-white/5">
                <div className="h-10 w-10 rounded-full bg-slate-800 border border-white/10 overflow-hidden">
                  <img 
                    src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.avatar || 'avatar-1'}`} 
                    alt="avatar" 
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-200">{user.name}</p>
                  <p className="truncate text-[10px] text-purple-400 font-semibold uppercase tracking-wider">Level {user.level || 1}</p>
                </div>
              </div>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
