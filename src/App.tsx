import React, { useState, useEffect } from 'react';
import { FocusSession, UserStats, Book, UserChallenge, GeneratedWallpaper, QuoteReflection } from './types';
import { DEFAULT_BOOKS, DEFAULT_CHALLENGES, DEFAULT_QUOTES } from './data';
import FocusHome from './components/FocusHome';
import LibraryRoom from './components/LibraryRoom';
import TaskSandbox from './components/TaskSandbox';
import ArtStudio from './components/ArtStudio';
import StatsCoach from './components/StatsCoach';
import { 
  Shield, 
  BookOpen, 
  Dumbbell, 
  Sparkles, 
  LineChart, 
  Flame, 
  FlameKindling,
  Calendar, 
  Clock, 
  Feather, 
  AlertCircle, 
  CheckCircle,
  HelpCircle,
  Smartphone,
  Info
} from 'lucide-react';

export default function App() {
  // --- STATE DECLARATIONS (with local storage hooks for deep persistence) ---
  const [activeTab, setActiveTab] = useState<string>('home');
  
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('focuslock_stats');
    if (saved) return JSON.parse(saved);
    return {
      xp: 120,
      level: 1,
      totalFocusCount: 0,
      verifiedUnlockCount: 0,
      bypassCount: 0,
      activeStreakCount: 5, // pre-seed standard streak of 5
      maxStreakCount: 5,
      focusMinutesTotal: 0,
      treesPlanted: 0.0,
      co2SavedKg: 0.0
    };
  });

  const [session, setSession] = useState<FocusSession>(() => {
    return {
      active: false,
      durationMinutes: 25,
      timeLeftSeconds: 0,
      mode: 'Standard'
    };
  });

  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem('focuslock_books');
    if (saved) return JSON.parse(saved);
    return DEFAULT_BOOKS;
  });

  const [challenges, setChallenges] = useState<UserChallenge[]>(() => {
    const saved = localStorage.getItem('focuslock_challenges');
    if (saved) return JSON.parse(saved);
    return DEFAULT_CHALLENGES;
  });

  const [wallpapers, setWallpapers] = useState<GeneratedWallpaper[]>(() => {
    const saved = localStorage.getItem('focuslock_wallpapers');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'wall-1',
        prompt: 'Minimalist charcoal Stoic Marcus Aurelius marble statue with golden kintsugi cracks, cinematic sunset backdrop',
        imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80',
        createdAt: '2026-06-19'
      },
      {
        id: 'wall-2',
        prompt: 'Quiet tranquil Japanese green tea garden path surrounded by calming bamboo groves, cozy sepia lighting',
        imageUrl: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?auto=format&fit=crop&w=400&q=80',
        createdAt: '2026-06-18'
      }
    ];
  });

  const [reflections, setReflections] = useState<QuoteReflection[]>(() => {
    const saved = localStorage.getItem('focuslock_reflections');
    if (saved) return JSON.parse(saved);
    return [];
  });

  // --- 6:00 PM Quote Trigger Modal state ---
  const [showQuoteTrigger, setShowQuoteTrigger] = useState(false);
  const [dailyQuote, setDailyQuote] = useState(() => {
    return DEFAULT_QUOTES[Math.floor(Math.random() * DEFAULT_QUOTES.length)];
  });
  const [reflectionTextInput, setReflectionTextInput] = useState('');

  // Save states to local storage on changes
  useEffect(() => {
    localStorage.setItem('focuslock_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('focuslock_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('focuslock_challenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('focuslock_wallpapers', JSON.stringify(wallpapers));
  }, [wallpapers]);

  useEffect(() => {
    localStorage.setItem('focuslock_reflections', JSON.stringify(reflections));
  }, [reflections]);

  // Handle XP increments and level ups
  const addXp = (amount: number) => {
    setStats(prev => {
      const updatedXp = prev.xp + amount;
      const xpNeeded = prev.level * 300;
      
      if (updatedXp >= xpNeeded) {
        // Level up!
        const leftoverXp = updatedXp - xpNeeded;
        alert(`🎓 LEVEL UP! You reached Attention Tier Level ${prev.level + 1}! Your mental capacity expands.`);
        return {
          ...prev,
          level: prev.level + 1,
          xp: leftoverXp
        };
      }
      return { ...prev, xp: updatedXp };
    });
  };

  // Trigger gamification progress
  const triggerChallengeProgress = (challengeId: string, count: number) => {
    setChallenges(prev => 
      prev.map(c => {
        if (c.id === challengeId && !c.completed) {
          const currentCount = c.currentCount + count;
          const completed = currentCount >= c.targetCount;
          if (completed) {
            // Give XP award once
            setTimeout(() => {
              addXp(c.xpReward);
              alert(`🏆 Challenge Unlocked!\nCompleted: "${c.title}"! (+${c.xpReward} XP)`);
            }, 50);
          }
          return {
            ...c,
            currentCount: Math.min(c.targetCount, currentCount),
            completed
          };
        }
        return c;
      })
    );
  };

  // Submit Daily 6 PM quote reflection
  const handleSubmitReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (reflectionTextInput.trim().split(/\s+/).length < 6) {
      alert("Please write a meaningful reflection of at least 6 words.");
      return;
    }

    const item: QuoteReflection = {
      id: `ref-${Date.now()}`,
      quoteText: dailyQuote.quote,
      author: dailyQuote.author,
      reflectionText: reflectionTextInput,
      createdAt: new Date().toLocaleTimeString()
    };

    setReflections(prev => [item, ...prev]);
    addXp(15); // Give +15 reflection XP for journaling
    
    // reset info
    setReflectionTextInput('');
    setShowQuoteTrigger(false);
    alert("🧘 Stoic Reflection logged to history logs! Streak Protected (+15 Focus XP)");
  };

  const force6PmTrigger = () => {
    setDailyQuote(DEFAULT_QUOTES[Math.floor(Math.random() * DEFAULT_QUOTES.length)]);
    setReflectionTextInput('');
    setShowQuoteTrigger(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-slate-300 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* 1. Global Navigation Top Header */}
      <header className="border-b border-[#222222] bg-[#0A0A0A]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-700 to-violet-600 p-2 rounded-xl text-white shadow shadow-indigo-500/10">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight font-display text-white">FocusLock</span>
              <span className="text-[10px] font-mono tracking-wider font-semibold text-slate-500 block">Restoring attention discipline</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* 6 PM Quote trigger simulation button */}
            <button
              onClick={force6PmTrigger}
              className="bg-indigo-600/10 hover:bg-indigo-500/20 text-indigo-300 font-mono text-[10px] uppercase font-bold tracking-wider px-3.5 py-1.5 rounded-xl border border-indigo-500/20 transition-all flex items-center gap-1 active:scale-95"
              title="Simulate 6:00 PM Quote Prompt"
            >
              <Feather className="w-3.5 h-3.5" /> 6:00 PM Prompt
            </button>

            {/* User status capsule header */}
            <div className="bg-[#111111] border border-[#222222] rounded-xl px-3 py-1 flex items-center gap-2">
              <span className="text-rose-500 text-xs flex items-center gap-1 font-bold">
                <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> {stats.activeStreakCount}d
              </span>
              <div className="h-4 w-px bg-[#222222]" />
              <div className="text-right text-[10px] font-mono leading-none">
                <span className="text-indigo-400 font-bold block">{stats.xp} XP</span>
                <span className="text-slate-500">Tier {stats.level}</span>
              </div>
            </div>

          </div>

        </div>
      </header>

      {/* 2. Main content core router viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* If focus session is active and page is Reading mode, prevent tab locks */}
        {session.active && session.mode === 'Reading' && activeTab !== 'library' && activeTab !== 'home' ? (
          <div className="bg-amber-950/20 border border-amber-500/20 text-center p-12 rounded-3xl max-w-lg mx-auto space-y-4">
            <Info className="w-12 h-16 text-amber-500 mx-auto" />
            <h3 className="text-lg font-bold text-white font-display">Interface Locked during Reading Mode</h3>
            <p className="text-sm text-slate-400">
              You prioritized classical reading texts to kill screen stimulation! Only the **Focus Timer Home** and the **Library Philosophy text viewer** are access authorized.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setActiveTab('home')}
                className="bg-slate-900 border border-slate-800 text-xs px-4 py-2 rounded-xl text-slate-200"
              >
                Focus Room
              </button>
              <button
                onClick={() => setActiveTab('library')}
                className="bg-amber-500 text-slate-950 text-xs py-2 px-5 font-bold rounded-xl"
              >
                Reading Viewport
              </button>
            </div>
          </div>
        ) : (
          <div className="animate-fade-in duration-300">
            {activeTab === 'home' && (
              <FocusHome 
                session={session}
                setSession={setSession}
                stats={stats}
                setStats={setStats}
                addXp={addXp}
                setActiveTab={setActiveTab}
                triggerChallengeProgress={triggerChallengeProgress}
              />
            )}
            
            {activeTab === 'library' && (
              <LibraryRoom 
                books={books}
                setBooks={setBooks}
                addXp={addXp}
                triggerChallengeProgress={triggerChallengeProgress}
              />
            )}

            {activeTab === 'tasks' && (
              <TaskSandbox 
                addXp={addXp}
                triggerChallengeProgress={triggerChallengeProgress}
              />
            )}

            {activeTab === 'art' && (
              <ArtStudio 
                wallpapers={wallpapers}
                setWallpapers={setWallpapers}
              />
            )}

            {activeTab === 'stats' && (
              <StatsCoach 
                stats={stats}
                challenges={challenges}
                addXp={addXp}
              />
            )}
          </div>
        )}

      </main>

      {/* 3. Immersive Immersive 6:00 PM Daily Quote Dialog drawer */}
      {showQuoteTrigger && (
        <div className="fixed inset-0 bg-[#0A0A0A]/90 backdrop-blur-sm flex items-center justify-center p-4 z-55">
          <div className="bg-[#111111] border border-[#222222] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-fade-in">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-semibold">6:00 PM SHARP</span>
                <h4 className="text-lg font-bold text-white font-display flex items-center gap-1.5 mt-1">
                  <Feather className="w-4 h-4 text-indigo-400" /> Daily Attention Reflection
                </h4>
              </div>
              <button 
                onClick={() => setShowQuoteTrigger(false)}
                className="text-slate-500 hover:text-white font-semibold text-xs px-2.5 py-1 rounded hover:bg-[#222222] font-mono"
              >
                Close
              </button>
            </div>

            {/* Styled Quotes Frame */}
            <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-[#222222] relative shadow-inner">
              <span className="absolute top-2 left-2 text-3xl font-serif text-slate-800">“</span>
              <p className="text-slate-200 text-sm font-light italic leading-relaxed pl-4">
                {dailyQuote.quote}
              </p>
              <div className="text-right text-xs text-indigo-400 font-semibold font-sans mt-3">
                — {dailyQuote.author}
              </div>
              <span className="bg-[#111111] border border-[#222222] text-[9px] font-mono tracking-wide text-slate-400 px-2 py-0.5 rounded-full absolute bottom-2 left-2 uppercase">
                {dailyQuote.category}
              </span>
            </div>

            {/* Reflection Journal entry box */}
            <form onSubmit={handleSubmitReflection} className="space-y-3">
              <label className="text-xs text-slate-400 leading-snug">
                Write a 6+ word reflection to reinforce focus neuro-pathways and collect XP:
              </label>
              <textarea
                required
                rows={3}
                value={reflectionTextInput}
                onChange={(e) => setReflectionTextInput(e.target.value)}
                placeholder="I will use Seneca's quote to hold onto each hour and resist passive screen swipes..."
                className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
              />
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1 font-display"
              >
                Log Reflection & Safeguard Streak (+15 XP)
              </button>
            </form>

            {/* Reflections History Logs inside modal */}
            {reflections.length > 0 && (
              <div className="space-y-2.5 pt-3 border-t border-[#222222] max-h-[140px] overflow-y-auto">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">History Reflections</span>
                {reflections.map(ref => (
                  <div key={ref.id} className="bg-[#0A0A0A]/80 p-2.5 rounded-xl border border-[#222222] font-sans text-[11px] leading-snug space-y-1">
                    <span className="text-slate-500 font-mono text-[9px] block mb-0.5">{ref.createdAt}</span>
                    <p className="text-slate-200 font-medium">"{ref.reflectionText}"</p>
                    <p className="text-[10px] text-slate-500 italic block">Q: "{ref.quoteText}" — {ref.author}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Navigation tabs footer */}
      <footer className="border-t border-[#222222] bg-[#0A0A0A] pb-safe z-40 sticky bottom-0">
        <div className="max-w-md mx-auto h-16 flex items-center justify-between px-6">
          
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'home' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Smartphone className="w-5 h-5" />
            <span className="text-[10px] font-medium font-sans">Focus</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'library' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-medium font-sans">Library</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'tasks' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
            <span className="text-[10px] font-medium font-sans">Tasks</span>
          </button>

          <button
            onClick={() => setActiveTab('art')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'art' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span className="text-[10px] font-medium font-sans">Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'stats' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <LineChart className="w-5 h-5" />
            <span className="text-[10px] font-medium font-sans">Coach</span>
          </button>

        </div>
      </footer>

    </div>
  );
}
