import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Swords, HelpCircle, FileSpreadsheet, Trash2, UserMinus, Plus, Info, Upload } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import API from '../utils/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Manual Question Builder state
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    difficulty: 'medium',
    category: 'general-knowledge',
    explanation: '',
    points: 100
  });

  // CSV upload state
  const [csvFile, setCsvFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState({ type: '', text: '' });
  const [statusMsg, setStatusMsg] = useState('');

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuestions = async () => {
    try {
      // Fetch random mixed questions for list
      const res = await API.get('/questions/random?limit=30');
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadAdminData = async () => {
      setLoading(true);
      await fetchStats();
      if (activeTab === 'users') await fetchUsers();
      if (activeTab === 'questions') await fetchQuestions();
      setLoading(false);
    };
    loadAdminData();
  }, [activeTab]);

  const handleBanToggle = async (userId) => {
    try {
      const res = await API.put(`/admin/users/${userId}/ban`);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, banned: res.data.user.banned } : u));
    } catch (err) {
      alert(API.formatError(err));
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    setStatusMsg('');

    if (!newQuestion.question || !newQuestion.correctAnswer) {
      setStatusMsg('Please specify the question and the correct answer.');
      return;
    }

    try {
      await API.post('/admin/questions', newQuestion);
      setStatusMsg('Question created successfully!');
      setNewQuestion({
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        difficulty: 'medium',
        category: 'general-knowledge',
        explanation: '',
        points: 100
      });
      fetchStats();
    } catch (err) {
      setStatusMsg(API.formatError(err));
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      await API.delete(`/admin/questions/${id}`);
      setQuestions(prev => prev.filter(q => q._id !== id));
      fetchStats();
    } catch (err) {
      alert(API.formatError(err));
    }
  };

  const handleCsvSubmit = async (e) => {
    e.preventDefault();
    setUploadStatus({ type: '', text: '' });
    if (!csvFile) {
      setUploadStatus({ type: 'error', text: 'Please pick a CSV file first.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', csvFile);

    try {
      const res = await API.post('/admin/questions/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus({ type: 'success', text: res.data.message });
      setCsvFile(null);
      fetchStats();
    } catch (err) {
      setUploadStatus({ type: 'error', text: API.formatError(err) });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-3 border-b border-white/5">
        <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
          <ShieldAlert className="text-purple-500" />
          <span>Admin Control Suite</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage game parameters, user records, and question catalogs</p>
      </div>

      {/* Tabs list */}
      <div className="flex rounded-xl bg-slate-950 p-1 border border-white/5 self-start max-w-md">
        {[
          { id: 'stats', label: 'Analytics' },
          { id: 'users', label: 'Moderation' },
          { id: 'questions', label: 'Questions Editor' },
          { id: 'csv', label: 'CSV Ingestion' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === tab.id 
                ? 'bg-purple-600 text-white shadow' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="space-y-6">
          
          {/* STATS PANEL */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', val: stats.totalUsers, icon: Users },
                  { label: 'Total Teams', val: stats.totalTeams, icon: Swords },
                  { label: 'Total Questions', val: stats.totalQuestions, icon: HelpCircle },
                  { label: 'Matches Run', val: stats.totalGames, icon: Trophy }
                ].map((item, idx) => (
                  <GlassCard key={idx} className="p-5 flex items-center justify-between border">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</p>
                      <h4 className="text-xl md:text-2xl font-black text-slate-100 mt-1">{item.val}</h4>
                    </div>
                    <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900 text-purple-400">
                      <item.icon size={18} />
                    </div>
                  </GlassCard>
                ))}
              </div>

              {/* Category distribution */}
              <GlassCard className="p-6">
                <h3 className="font-bold text-slate-200 border-b border-white/5 pb-3 mb-4">Question Distribution by Category</h3>
                <div className="space-y-3.5">
                  {stats.categoryBreakdown?.map((cat) => (
                    <div key={cat._id} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-300">
                        <span className="uppercase">{cat._id}</span>
                        <span>{cat.count} Questions</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                        <div 
                          className="h-full bg-purple-600 rounded-full"
                          style={{ width: `${Math.min(100, (cat.count / stats.totalQuestions) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {/* USER MODERATION PANEL */}
          {activeTab === 'users' && (
            <GlassCard className="p-0 border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-400 border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-slate-950/40 text-slate-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-6">Name</th>
                      <th>Email</th>
                      <th className="text-center">Level</th>
                      <th className="text-center">Score</th>
                      <th className="text-right pr-6">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-900/10">
                        <td className="py-3.5 px-6 font-semibold text-slate-200">
                          <div className="flex items-center gap-2.5">
                            <img 
                              src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${item.avatar}`}
                              className="h-7 w-7 rounded-full border border-white/10"
                              alt=""
                            />
                            <span>{item.name}</span>
                          </div>
                        </td>
                        <td>{item.email}</td>
                        <td className="text-center text-purple-400 font-bold">Lvl {item.level || 1}</td>
                        <td className="text-center font-bold text-slate-300">{item.score}</td>
                        <td className="text-right pr-6">
                          {item.role !== 'admin' ? (
                            <button
                              onClick={() => handleBanToggle(item._id)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                item.banned 
                                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20' 
                                  : 'bg-red-500/10 border-red-500/25 text-red-400 hover:bg-red-500/20'
                              }`}
                            >
                              {item.banned ? 'Unban User' : 'Ban User'}
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {/* QUESTIONS EDITOR PANEL */}
          {activeTab === 'questions' && (
            <div className="grid md:grid-cols-2 gap-6 items-start">
              
              {/* Creator Form */}
              <GlassCard className="p-6">
                <h3 className="font-bold text-slate-200 border-b border-white/5 pb-2 mb-4">Manual Question Creator</h3>
                
                {statusMsg && (
                  <div className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-500/10 text-xs font-bold text-purple-300 mb-4">
                    {statusMsg}
                  </div>
                )}

                <form onSubmit={handleCreateQuestion} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Question text</label>
                    <input
                      type="text"
                      value={newQuestion.question}
                      onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                      placeholder="What is 10 + 20?"
                      className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 px-3 text-xs text-slate-300 focus:border-purple-500 focus:outline-none"
                      required
                    />
                  </div>

                  {/* Options */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Options (Provide exactly 4)</label>
                    <div className="grid grid-cols-2 gap-2">
                      {newQuestion.options.map((opt, idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...newQuestion.options];
                            newOpts[idx] = e.target.value;
                            setNewQuestion({ ...newQuestion, options: newOpts });
                          }}
                          placeholder={`Option ${idx + 1}`}
                          className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 px-3 text-xs text-slate-300 focus:border-purple-500"
                          required
                        />
                      ))}
                    </div>
                  </div>

                  {/* Correct Answer */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Correct Answer (Matches option text exactly)</label>
                    <input
                      type="text"
                      value={newQuestion.correctAnswer}
                      onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                      placeholder="e.g. 30"
                      className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 px-3 text-xs text-slate-300 focus:border-purple-500 focus:outline-none"
                      required
                    />
                  </div>

                  {/* Category, difficulty, points */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</label>
                      <input
                        type="text"
                        value={newQuestion.category}
                        onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                        className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 px-3 text-xs text-slate-300"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Difficulty</label>
                      <select
                        value={newQuestion.difficulty}
                        onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                        className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 px-2 text-xs text-slate-300"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Points</label>
                      <input
                        type="number"
                        value={newQuestion.points}
                        onChange={(e) => setNewQuestion({ ...newQuestion, points: parseInt(e.target.value) || 100 })}
                        className="w-full rounded-xl bg-slate-950 border border-white/5 py-2 px-3 text-xs text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Explanation</label>
                    <textarea
                      value={newQuestion.explanation}
                      onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                      placeholder="Explain correct answer detail here..."
                      className="w-full h-16 rounded-xl bg-slate-950 border border-white/5 py-2 px-3 text-xs text-slate-300"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white transition-colors"
                  >
                    Save Question
                  </button>
                </form>
              </GlassCard>

              {/* List Question Panel */}
              <GlassCard className="p-6">
                <h3 className="font-bold text-slate-200 border-b border-white/5 pb-2 mb-4">Question Bank Preview (Sample of 30)</h3>
                <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                  {questions.map((q) => (
                    <div key={q._id} className="p-3.5 rounded-xl bg-slate-900 border border-white/5 flex justify-between items-start gap-4">
                      <div>
                        <p className="text-xs font-bold text-slate-200">{q.question}</p>
                        <p className="text-[9px] font-bold text-purple-400 uppercase tracking-wider mt-1.5">
                          {q.category} • {q.difficulty} • {q.points} pts
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteQuestion(q._id)}
                        className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                        title="Delete Question"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </GlassCard>

            </div>
          )}

          {/* CSV INGESTION PANEL */}
          {activeTab === 'csv' && (
            <div className="grid md:grid-cols-2 gap-6 items-start">
              
              {/* CSV Upload form */}
              <GlassCard className="p-6">
                <h3 className="font-bold text-slate-200 border-b border-white/5 pb-2 mb-4">Bulk Question Importer</h3>
                
                {uploadStatus.text && (
                  <div className={`p-4 rounded-xl text-xs font-semibold border mb-4 ${
                    uploadStatus.type === 'success' 
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
                      : 'bg-red-500/10 border-red-500/25 text-red-400'
                  }`}>
                    {uploadStatus.text}
                  </div>
                )}

                <form onSubmit={handleCsvSubmit} className="space-y-4">
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 hover:border-purple-500/40 rounded-2xl p-8 bg-slate-950/40 transition-colors">
                    <Upload size={32} className="text-slate-500 mb-2" />
                    <span className="text-xs text-slate-400 font-bold mb-1">Pick a Question spreadsheet (.csv)</span>
                    <span className="text-[10px] text-slate-600">CSV file size must be under 5MB</span>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => setCsvFile(e.target.files[0])}
                      className="mt-4 text-xs text-slate-400 block w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-purple-600 file:text-white file:cursor-pointer"
                    />
                  </div>

                  {csvFile && (
                    <p className="text-[11px] font-bold text-purple-400">Selected file: {csvFile.name}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <FileSpreadsheet size={16} />
                    <span>Upload CSV Questions</span>
                  </button>
                </form>
              </GlassCard>

              {/* Instructions and templates */}
              <GlassCard className="p-6 space-y-4">
                <div className="flex gap-2.5 items-start">
                  <Info size={16} className="text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-200 text-sm">CSV Format Instructions</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Your CSV spreadsheet must include headers. You can provide comma separated options under the `options` header, or define separate option columns.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Example CSV Format (Headers + 1 Row)</span>
                  <pre className="rounded-xl bg-slate-950 border border-white/5 p-4 text-[10px] text-slate-400 font-mono overflow-x-auto leading-relaxed select-all">
{`question,option1,option2,option3,option4,correctAnswer,difficulty,category,explanation,points
What is the capital of Spain?,Barcelona,Madrid,Seville,Valencia,Madrid,easy,geography,Madrid is the capital city.,100`}
                  </pre>
                </div>
              </GlassCard>

            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
