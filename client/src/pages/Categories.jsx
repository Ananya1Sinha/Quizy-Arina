import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import GlassCard from '../components/GlassCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import API from '../utils/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  // Quiz Options state
  const [mode, setMode] = useState('solo');
  const [difficulty, setDifficulty] = useState('medium');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await API.get('/questions/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Error fetching categories, falling back to static ones:', err);
        // Fallback default categories
        setCategories([
          { name: 'Science', slug: 'science', description: 'Explore the mysteries of the universe, physics, chemistry, and biology.', icon: 'Atom' },
          { name: 'Technology', slug: 'technology', description: 'Gadgets, hardware, software, and history of technological marvels.', icon: 'Cpu' },
          { name: 'Programming', slug: 'programming', description: 'Javascript, Python, Web Development, Databases, and algorithms.', icon: 'Code' },
          { name: 'Sports', slug: 'sports', description: 'Olympics, Football, Basketball, Tennis, and famous sporting icons.', icon: 'Trophy' },
          { name: 'History', slug: 'history', description: 'Ancient civilizations, world wars, and major milestones of humanity.', icon: 'Compass' },
          { name: 'Geography', slug: 'geography', description: 'Continents, capitals, mountains, oceans, and country maps.', icon: 'Globe' },
          { name: 'Movies', slug: 'movies', description: 'Hollywood, Oscars, directors, movie quotes, and cinema trivia.', icon: 'Film' },
          { name: 'Music', slug: 'music', description: 'Rock bands, pop stars, classical instruments, and music history.', icon: 'Music' },
          { name: 'General Knowledge', slug: 'general-knowledge', description: 'A diverse mix of trivia across random and fun facts.', icon: 'HelpCircle' }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleStartQuiz = () => {
    if (!selectedCategory) return;
    navigate(`/quiz/${selectedCategory.slug}?mode=${mode}&difficulty=${difficulty}`);
  };

  const getDynamicIcon = (iconName) => {
    // Dynamic mapping from Lucide package
    const IconComp = Icons[iconName] || Icons.HelpCircle;
    return <IconComp size={24} />;
  };

  return (
    <div className="space-y-6 relative">
      
      <div className="pb-3 border-b border-white/5">
        <h1 className="text-2xl font-black text-slate-100">Quiz Categories</h1>
        <p className="text-xs text-slate-400 mt-1">Select a category below to test your skills in the arena</p>
      </div>

      {loading ? (
        <LoadingSkeleton count={6} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 space-y-0" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <button
              key={cat._id || cat.slug}
              onClick={() => setSelectedCategory(cat)}
              className="group text-left"
            >
              <GlassCard className="h-full p-6 hover:border-purple-500/40 hover:shadow-purple-500/5 hover:-translate-y-1 transition-all">
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600/10 border border-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                    {getDynamicIcon(cat.icon)}
                  </div>
                  <h3 className="font-bold text-slate-200 group-hover:text-white transition-colors">{cat.name}</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{cat.description}</p>
              </GlassCard>
            </button>
          ))}
        </div>
      )}

      {/* QUIZ OPTIONS DIALOG MODAL */}
      {selectedCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm">
          <div 
            onClick={() => setSelectedCategory(null)}
            className="absolute inset-0"
          />
          <GlassCard className="relative w-full max-w-lg p-8 border border-white/10 z-10 animate-float-none">
            
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600/10 text-purple-400">
                {getDynamicIcon(selectedCategory.icon)}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-200">{selectedCategory.name} Match Setup</h3>
                <p className="text-xs text-slate-500">Configure your trivia arena details</p>
              </div>
            </div>

            <div className="space-y-6">
              
              {/* Mode Selection */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quiz Mode</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'solo', label: 'Solo Mode', desc: 'Standard 10-Q game' },
                    { id: 'timed', label: 'Timed Quiz', desc: 'Fast arpeggios' },
                    { id: 'practice', label: 'Practice', desc: 'Untimed + Hints' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.id)}
                      className={`p-3 rounded-xl border text-left flex flex-col gap-1 hover:border-purple-500/40 transition-all ${
                        mode === m.id 
                          ? 'bg-purple-950/20 border-purple-500/40 text-purple-300' 
                          : 'bg-slate-950 border-white/5 text-slate-400'
                      }`}
                    >
                      <span className="text-xs font-bold">{m.label}</span>
                      <span className="text-[9px] opacity-75">{m.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty Selection */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Difficulty Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {['easy', 'medium', 'hard'].map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setDifficulty(diff)}
                      className={`py-2.5 rounded-xl border text-xs font-bold capitalize text-center hover:border-purple-500/40 transition-all ${
                        difficulty === diff 
                          ? 'bg-purple-950/20 border-purple-500/40 text-purple-300' 
                          : 'bg-slate-950 border-white/5 text-slate-400'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Buttons */}
              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-xs font-bold text-slate-300 hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStartQuiz}
                  className="flex-1 py-3 rounded-xl bg-purple-600 text-xs font-bold text-white shadow-lg hover:bg-purple-500 transition-colors"
                >
                  Start Arena
                </button>
              </div>

            </div>

          </GlassCard>
        </div>
      )}

    </div>
  );
};

export default Categories;
