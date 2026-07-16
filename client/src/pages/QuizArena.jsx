import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Clock, ArrowRight, BookOpen, Download, AlertCircle, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

import { useAuth } from '../context/AuthContext';
import { useTimer } from '../hooks/useTimer';
import { useAudio } from '../hooks/useAudio';
import GlassCard from '../components/GlassCard';
import API from '../utils/api';

const QuizArena = () => {
  const { categorySlug } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'solo';
  const difficulty = searchParams.get('difficulty') || 'medium';
  
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playTick, playCorrect, playIncorrect, playStart, playVictory } = useAudio();

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [startTime] = useState(Date.now());
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Result display state
  const [quizFinished, setQuizFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [submittingResult, setSubmittingResult] = useState(false);
  const certificateRef = useRef(null);

  // Fallback questions cache for offline/db-free testing
  const fallbackQuestions = [
    {
      question: 'What is the speed of light in a vacuum?',
      options: ['300,000 km/s', '150,000 km/s', '50,000 km/s', '1,000,000 km/s'],
      correctAnswer: '300,000 km/s',
      explanation: 'The speed of light in a vacuum is approximately 300,000 kilometers per second.',
      points: 100
    },
    {
      question: 'Which HTML tag is used to define an internal style sheet?',
      options: ['<script>', '<css>', '<style>', '<link>'],
      correctAnswer: '<style>',
      explanation: 'The <style> tag is used to define internal CSS rules within the HTML head.',
      points: 100
    },
    {
      question: 'In JavaScript, how do you write a comment?',
      options: ['// comment', '/* comment */', '# comment', ' दोनों A और B'],
      correctAnswer: 'दोनों A और B',
      explanation: 'In JavaScript, double slashes // are used for single-line comments, and /* */ is used for multi-line comments.',
      points: 100
    },
    {
      question: 'Which planet is known as the red planet?',
      options: ['Mars', 'Venus', 'Saturn', 'Mercury'],
      correctAnswer: 'Mars',
      explanation: 'Mars is red due to iron oxide deposits on its surface.',
      points: 100
    },
    {
      question: 'Who co-founded Microsoft with Bill Gates?',
      options: ['Paul Allen', 'Steve Jobs', 'Steve Wozniak', 'Larry Page'],
      correctAnswer: 'Paul Allen',
      explanation: 'Paul Allen co-founded Microsoft in 1975.',
      points: 100
    }
  ];

  // Initialize Quiz Timer
  const timeLimit = mode === 'timed' ? 15 : 30;

  const handleTimeExpire = () => {
    if (isAnswered) return;
    if (soundEnabled) playIncorrect();
    setIsAnswered(true);
    setSelectedAnswer(''); // skipped/expired
  };

  const handleTimeTick = (timeLeft) => {
    if (soundEnabled && timeLeft <= 5) {
      playTick();
    }
  };

  const { timeLeft, start: startTimer, pause: pauseTimer, reset: resetTimer, setTimeLeft } = useTimer(
    timeLimit,
    handleTimeExpire,
    handleTimeTick
  );

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/questions/category/${categorySlug}?difficulty=${difficulty}`);
        if (res.data && res.data.length > 0) {
          setQuestions(res.data);
        } else {
          setQuestions(fallbackQuestions);
        }
      } catch (err) {
        console.warn('DB disconnected or empty questions. Loading offline backup.');
        setQuestions(fallbackQuestions);
      } finally {
        setLoading(false);
        if (soundEnabled) playStart();
      }
    };
    fetchQuestions();
  }, [categorySlug, difficulty]);

  // Start timer once questions loaded
  useEffect(() => {
    if (questions.length > 0 && !quizFinished) {
      resetTimer(timeLimit);
      if (mode !== 'practice') {
        startTimer();
      }
    }
  }, [questions, currentIdx, quizFinished]);

  const handleAnswerSelect = (option) => {
    if (isAnswered) return;
    pauseTimer();
    setIsAnswered(true);
    setSelectedAnswer(option);

    const question = questions[currentIdx];
    const isCorrect = option.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();

    if (isCorrect) {
      if (soundEnabled) playCorrect();
      setCorrectCount(prev => prev + 1);
      // Speed bonus points
      const speedBonus = mode === 'practice' ? 0 : Math.round((timeLeft / timeLimit) * 50);
      setScore(prev => prev + (question.points || 100) + speedBonus);
    } else {
      if (soundEnabled) playIncorrect();
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setIsAnswered(false);
      setSelectedAnswer(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    pauseTimer();
    setQuizFinished(true);
    if (soundEnabled) playVictory();
    triggerConfetti();

    // Submit results
    try {
      setSubmittingResult(true);
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      
      const payload = {
        score,
        correct: correctCount,
        wrong: questions.length - correctCount,
        timeTaken: totalTime,
        category: categorySlug,
        mode
      };

      const res = await API.post('/quizzes/result', payload);
      setXpEarned(res.data.result.xpEarned);
      setUnlockedBadges(res.data.userUpdates.unlockedBadges || []);

      // Refresh credentials in background
      const profileRes = await API.get('/users/profile');
      if (user && profileRes.data) {
        Object.assign(user, profileRes.data);
      }
    } catch (err) {
      console.error('Failed to submit results:', err);
      // Fallback calculations for offline
      setXpEarned(Math.floor(score * 0.5) + 20);
    } finally {
      setSubmittingResult(false);
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  // Certificate PDF download trigger
  const handleDownloadCertificate = async () => {
    const element = certificateRef.current;
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a5'); // Landscape certificate
      const width = pdf.internal.pageSize.getWidth();
      const height = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`QuizArena_Certificate_${categorySlug}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center space-y-4">
          <RefreshCw className="mx-auto animate-spin text-purple-500" size={40} />
          <p className="text-sm text-slate-400">Loading arena questions...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="relative max-w-3xl mx-auto px-4 py-8">
      
      {/* Sound Settings Indicator */}
      <div className="absolute top-0 right-4">
        <button 
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 rounded-lg bg-slate-900 border border-white/5 text-slate-400 hover:text-white"
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!quizFinished ? (
          <motion.div
            key="game-screen"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Header info */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 border border-purple-500/25 px-3 py-1 rounded-full">
                  {categorySlug} • {mode}
                </span>
                <h2 className="text-sm font-bold text-slate-400 mt-2">
                  Question {currentIdx + 1} of {questions.length}
                </h2>
              </div>
              
              {/* Timer & Score Display */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-1.5 text-slate-300 font-bold text-sm">
                  <Trophy size={16} className="text-yellow-500" />
                  <span>{score} pts</span>
                </div>
                {mode !== 'practice' && (
                  <div className={`flex items-center gap-1.5 font-black text-sm px-3.5 py-1.5 rounded-xl border ${
                    timeLeft <= 5 ? 'text-red-500 bg-red-500/10 border-red-500/25 animate-pulse' : 'text-slate-300 bg-slate-900 border-white/5'
                  }`}>
                    <Clock size={16} />
                    <span>{timeLeft}s</span>
                  </div>
                )}
              </div>
            </div>

            {/* Timer visual progress bar */}
            {mode !== 'practice' && (
              <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-white/5">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    timeLeft <= 5 ? 'bg-red-500' : 'bg-purple-600'
                  }`}
                  style={{ width: `${(timeLeft / timeLimit) * 100}%` }}
                ></div>
              </div>
            )}

            {/* Question Card */}
            <GlassCard className="p-8 border border-white/10 relative">
              <h1 className="text-xl md:text-2xl font-bold text-slate-100 leading-snug">
                {currentQuestion?.question}
              </h1>
            </GlassCard>

            {/* Answer Options Grid */}
            <div className="grid md:grid-cols-2 gap-4">
              {currentQuestion?.options.map((option, idx) => {
                const cleanOption = option.trim();
                const isSelected = selectedAnswer === option;
                const isCorrectAns = cleanOption.toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();
                
                let btnStyle = 'bg-slate-900 border-white/5 hover:border-purple-500/30 text-slate-300';
                
                if (isAnswered) {
                  if (isCorrectAns) {
                    btnStyle = 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold shadow-[0_0_15px_rgba(16,185,129,0.15)]';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-500/10 border-rose-500/50 text-rose-400 font-bold shadow-[0_0_15px_rgba(244,63,94,0.15)]';
                  } else {
                    btnStyle = 'bg-slate-900/40 border-white/5 text-slate-500 opacity-60';
                  }
                }

                const keyboardLetters = ['A', 'B', 'C', 'D'];

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleAnswerSelect(option)}
                    className={`rounded-2xl border p-5 text-left text-sm flex items-center justify-between transition-all duration-200 hover:scale-[1.01] ${btnStyle}`}
                  >
                    <span>{cleanOption}</span>
                    <span className="text-[10px] font-bold uppercase border px-2 py-0.5 rounded border-white/10 text-slate-500">
                      {keyboardLetters[idx]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Explanation & Progress Controls */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Explanation Box */}
                {currentQuestion.explanation && (
                  <div className="rounded-2xl bg-purple-500/5 border border-purple-500/25 p-6 flex gap-3.5 items-start">
                    <BookOpen size={20} className="text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-1">Explanation</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{currentQuestion.explanation}</p>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleNext}
                  className="w-full py-4 rounded-2xl bg-purple-600 hover:bg-purple-500 text-sm font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform"
                >
                  <span>{currentIdx + 1 === questions.length ? 'Show Results' : 'Next Question'}</span>
                  <ArrowRight size={16} />
                </button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="results-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {/* Stat Summary Cards */}
            <GlassCard className="p-8 text-center border-purple-500/10">
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-500 to-amber-600 text-white font-extrabold text-2xl shadow-xl shadow-yellow-500/10 mb-6">
                🏆
              </div>
              <h1 className="text-3xl font-black text-slate-100">Quiz Completed!</h1>
              <p className="text-sm text-slate-400 mt-2 uppercase tracking-widest font-semibold">{categorySlug} Arena</p>

              <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/5">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Score</p>
                  <p className="text-2xl font-black text-purple-400 mt-1">{score} pts</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Correct</p>
                  <p className="text-2xl font-black text-emerald-400 mt-1">{correctCount} / {questions.length}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">XP Earned</p>
                  <p className="text-2xl font-black text-pink-400 mt-1">+{xpEarned} XP</p>
                </div>
              </div>

              {/* Achievements banner */}
              {unlockedBadges.length > 0 && (
                <div className="mt-8 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 flex items-center justify-center gap-2">
                  <span>🏆 Unlocked Badges: {unlockedBadges.join(', ')}!</span>
                </div>
              )}
            </GlassCard>

            {/* Options Row */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/categories')}
                className="flex-1 py-4 rounded-2xl border border-white/10 hover:bg-white/5 font-bold text-xs text-slate-300 transition-colors"
              >
                Back to Categories
              </button>
              <button
                onClick={handleDownloadCertificate}
                className="flex-1 py-4 rounded-2xl bg-purple-600 text-xs font-bold text-white shadow-lg hover:bg-purple-500 transition-colors flex items-center justify-center gap-2"
              >
                <Download size={14} />
                <span>Download Certificate</span>
              </button>
            </div>

            {/* DIPLOMA EXPORT TEMPLATE (POSITIONED OFF SCREEN OR HIDDEN SENSITIVELY) */}
            <div className="overflow-hidden h-0 w-0 absolute -z-50">
              <div 
                ref={certificateRef}
                className="w-[800px] h-[565px] bg-[#0f172a] text-slate-200 p-12 border-8 border-purple-600/40 relative flex flex-col justify-between"
                style={{ fontFamily: 'Outfit, sans-serif' }}
              >
                {/* Background watermarks */}
                <div className="absolute top-10 right-10 opacity-[0.03] text-purple-500 pointer-events-none"><Trophy size={300} /></div>
                
                <div className="text-center">
                  <span className="text-[10px] font-bold tracking-widest text-purple-400 uppercase">QUIZARENA COMPETITION CERTIFICATE</span>
                  <h1 className="text-3xl font-black text-slate-100 mt-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent inline-block">
                    Certificate of Achievement
                  </h1>
                  <div className="h-0.5 w-24 bg-purple-500/30 mx-auto mt-4"></div>
                </div>

                <div className="text-center space-y-3.5 my-8">
                  <p className="text-xs text-slate-400">This certifies that player</p>
                  <p className="text-2xl font-black text-slate-100 tracking-wide underline decoration-purple-600/50 decoration-2 underline-offset-8">
                    {user?.name || 'Guest Arena Player'}
                  </p>
                  <p className="text-xs text-slate-400 max-w-lg mx-auto">
                    has successfully competed in the <strong className="text-slate-200 uppercase">{categorySlug}</strong> category in <strong className="text-slate-200 capitalize">{mode} Mode</strong> with an outstanding score of
                  </p>
                  <p className="text-3xl font-black text-purple-400 tracking-wider">
                    {score} POINTS
                  </p>
                </div>

                <div className="flex items-end justify-between text-[10px] text-slate-500 font-semibold border-t border-white/5 pt-4">
                  <div>
                    <p>DATE OF ISSUANCE</p>
                    <p className="text-slate-300 mt-1 font-mono">{new Date().toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-right">ARENA ID VALIDATION</p>
                    <p className="text-slate-300 mt-1 font-mono uppercase">QA-AUTH-{Math.floor(100000 + Math.random() * 900000)}</p>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default QuizArena;
