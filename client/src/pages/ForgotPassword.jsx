import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, KeyRound, AlertCircle, Copy, Check } from 'lucide-react';
import API from '../utils/api';
import GlassCard from '../components/GlassCard';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [tempPassword, setTempPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTempPassword('');

    if (!email) {
      setError('Please provide your email address.');
      return;
    }

    try {
      setLoading(true);
      const res = await API.post('/auth/forgot-password', { email });
      setTempPassword(res.data.tempPassword);
    } catch (err) {
      setError(API.formatError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(tempPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-[calc(screen-16)] items-center justify-center bg-dark-bg bg-grid-pattern px-6 py-16 relative">
      <div className="absolute top-1/4 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-purple-600/10 blur-[100px]"></div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <GlassCard className="p-8 border border-white/5 shadow-2xl">
          <div className="mb-6">
            <Link to="/login" className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </Link>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-slate-100">Reset Password</h2>
            <p className="text-sm text-slate-400 mt-2">Enter your email to retrieve access credentials</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-semibold text-red-400 mb-6">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {tempPassword ? (
            <div className="space-y-6">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs text-emerald-400">
                <p className="font-bold text-sm mb-1">Temporary Password Generated!</p>
                <p>Use the credentials below to log in and update your password in settings.</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Temporary Password</label>
                <div className="flex items-center justify-between rounded-xl bg-slate-950 border border-white/10 px-4 py-3 text-slate-200 font-mono text-sm">
                  <span>{tempPassword}</span>
                  <button onClick={handleCopy} className="text-slate-400 hover:text-white transition-colors">
                    {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                  </button>
                </div>
              </div>

              <Link
                to="/login"
                className="w-full rounded-xl bg-purple-600 py-3.5 font-bold text-white text-center shadow-lg hover:bg-purple-500 transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Login</span>
                <ArrowLeft size={16} className="rotate-180" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-slate-950/80 border border-white/5 py-3.5 pl-12 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-all"
                    placeholder="name@domain.com"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3.5 font-bold text-white shadow-lg shadow-purple-600/20 hover:from-purple-500 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <span>Requesting Reset...</span>
                ) : (
                  <>
                    <KeyRound size={16} />
                    <span>Generate Temp Password</span>
                  </>
                )}
              </button>
            </form>
          )}
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
