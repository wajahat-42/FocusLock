import React, { useState, useEffect } from 'react';
import { Play, Square, AlertCircle, Dumbbell, Zap, Heart, Compass, ShieldAlert, Award, Droplets, BookOpen, TreePine } from 'lucide-react';
import { VERIFICATION_TASKS } from '../data';
import { FocusSession, UserStats, VerificationTask } from '../types';
import TaskVerifier from './TaskVerifier';

interface FocusHomeProps {
  session: FocusSession;
  setSession: React.Dispatch<React.SetStateAction<FocusSession>>;
  stats: UserStats;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  addXp: (amount: number) => void;
  setActiveTab: (tab: string) => void;
  triggerChallengeProgress: (challengeId: string, count: number) => void;
}

export default function FocusHome({
  session,
  setSession,
  stats,
  setStats,
  addXp,
  setActiveTab,
  triggerChallengeProgress
}: FocusHomeProps) {
  const [minutesInput, setMinutesInput] = useState<number>(25);
  const [selectedMode, setSelectedMode] = useState<FocusSession['mode']>('Standard');
  const [showUnlockGate, setShowUnlockGate] = useState(false);
  const [selectedTask, setSelectedTask] = useState<VerificationTask | null>(null);

  // Quick preset timers
  const presets = [15, 25, 45, 60, 120];

  // Tick timer
  useEffect(() => {
    let timerId: any = null;
    if (session.active && session.timeLeftSeconds > 0) {
      timerId = setInterval(() => {
        setSession(prev => {
          if (prev.timeLeftSeconds <= 1) {
            clearInterval(timerId);
            // Handle complete focus
            handleFocusSessionComplete(prev.durationMinutes, prev.mode);
            return { ...prev, active: false, timeLeftSeconds: 0 };
          }
          return { ...prev, timeLeftSeconds: prev.timeLeftSeconds - 1 };
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [session.active, session.timeLeftSeconds]);

  // Synchronize CSS Grayscale Mode to body
  useEffect(() => {
    const isGrayscaleActive = session.active && session.mode === 'Grayscale';
    if (isGrayscaleActive) {
      document.body.classList.add('grayscale-mode');
    } else {
      document.body.classList.remove('grayscale-mode');
    }
    return () => {
      document.body.classList.remove('grayscale-mode');
    };
  }, [session.active, session.mode]);

  // Handle successful normal completion
  const handleFocusSessionComplete = (minutes: number, mode: FocusSession['mode']) => {
    alert(`🧘 Excellent job! You successfully completed your ${minutes}-minute focus session in ${mode} mode!`);
    
    // Earn XP: 2 XP per minute + bonuses
    const baseReward = minutes * 2;
    const modeBonus = mode !== 'Standard' ? 15 : 0;
    const finalXp = baseReward + modeBonus;

    addXp(finalXp);
    
    // Update stats
    setStats(prev => ({
      ...prev,
      totalFocusCount: prev.totalFocusCount + 1,
      focusMinutesTotal: prev.focusMinutesTotal + minutes,
      treesPlanted: prev.treesPlanted + (minutes / 120), // 1 tree every 120 mins
      co2SavedKg: prev.co2SavedKg + (minutes * 0.05)    // 0.05kg saved per minute
    }));

    // Trigger challenge progress
    triggerChallengeProgress('chall-meditate-habit', 1);
  };

  const startFocus = () => {
    setSession({
      active: true,
      durationMinutes: minutesInput,
      timeLeftSeconds: minutesInput * 60,
      mode: selectedMode
    });
  };

  // Skip task and verify early
  const handleVerifySuccess = (feedback: string, xp: number) => {
    alert(`🔓 AI Verified: Focus session unlocked! ${feedback}`);
    
    const minutesCompleted = Math.floor((session.durationMinutes * 60 - session.timeLeftSeconds) / 60);
    
    // Update stats
    setStats(prev => ({
      ...prev,
      verifiedUnlockCount: prev.verifiedUnlockCount + 1,
      bypassCount: prev.bypassCount + 1,
      focusMinutesTotal: prev.focusMinutesTotal + minutesCompleted,
      treesPlanted: prev.treesPlanted + (minutesCompleted / 120),
      co2SavedKg: prev.co2SavedKg + (minutesCompleted * 0.05)
    }));

    addXp(xp); // Earn task XP (+50 XP)
    
    // Complete session
    setSession(prev => ({ ...prev, active: false, timeLeftSeconds: 0 }));
    setShowUnlockGate(false);
    setSelectedTask(null);

    // Track exercise challenges
    if (selectedTask?.category === 'Physical') {
      triggerChallengeProgress('chall-exercise-unlock', 1);
    }
    if (selectedTask?.id === 'task-grass') {
      triggerChallengeProgress('chall-nature-touch', 1);
    }
  };

  // Convert seconds to HH:MM:SS
  const formatTime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hours > 0 ? hours + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Stats calculation while ticking
  const totalSecs = session.durationMinutes * 60;
  const elapsedSecs = totalSecs - session.timeLeftSeconds;
  const currentFractionsPlanted = (elapsedSecs / 7200).toFixed(4); // 2 hours = 7200 secs
  const currentFractionsCo2 = (elapsedSecs * 0.00083).toFixed(4); // 0.05kg per minute = 0.00083kg per sec

  return (
    <div className="space-y-8" id="home-dashboard">
      {/* 1. Header Hero Banner */}
      <div className="bg-gradient-to-br from-indigo-950/20 via-[#111111]/40 to-[#0A0A0A]/60 border border-indigo-500/10 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 max-w-lg">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 font-mono text-[10px] tracking-widest uppercase font-semibold px-2.5 py-1 rounded-full">
              Combat Brain Rot
            </span>
            {session.active && (
              <span className="bg-red-500/10 border border-red-400/25 text-red-400 font-mono text-[10px] tracking-wide uppercase px-2 py-0.5 rounded-full animate-pulse">
                DEVICE SECURED
              </span>
            )}
          </div>
          <h2 className="text-3xl font-bold font-display tracking-tight text-white leading-tight">
            Restore Attention, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-indigo-400 to-purple-400">
              Lock Distractions.
            </span>
          </h2>
          <p className="text-sm text-slate-400 font-sans leading-relaxed">
            Protect your cognitive reserves from passive media traps. Lock down your attention, upload Seneca books in Locked Reader, or complete AI physical rep verification to bypass.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0 w-full md:w-auto">
          <div className="bg-[#111111]/80 border border-[#222222]/80 rounded-2xl p-4 flex flex-col items-center text-center shadow-lg">
            <TreePine className="w-6 h-6 text-emerald-400 mb-1.5" />
            <div className="text-xs text-slate-400">Trees Planted</div>
            <div className="text-xl font-bold font-display text-emerald-300">
              {stats.treesPlanted.toFixed(2)}
            </div>
          </div>
          <div className="bg-[#111111]/80 border border-[#222222]/80 rounded-2xl p-4 flex flex-col items-center text-center shadow-lg">
            <Droplets className="w-6 h-6 text-cyan-400 mb-1.5" />
            <div className="text-xs text-slate-400">CO₂ Offsets</div>
            <div className="text-xl font-bold font-display text-cyan-300">
              {stats.co2SavedKg.toFixed(2)} kg
            </div>
          </div>
        </div>
      </div>

      {session.active ? (
        /* --- ACTIVE FOCUS SESSION SCREEN --- */
        <div className="flex flex-col items-center space-y-8 py-4">
          {/* pulsating attention ring */}
          <div className="relative flex items-center justify-center w-72 h-72">
            <div className="absolute inset-0 border-[6px] border-indigo-500/10 rounded-full" />
            {/* progress indicator circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="144"
                cy="144"
                r="134"
                className="stroke-indigo-500 stroke-[5px] fill-transparent transition-all duration-1000"
                strokeDasharray={2 * Math.PI * 134}
                strokeDashoffset={2 * Math.PI * 134 * (1 - (session.timeLeftSeconds / (session.durationMinutes * 60)))}
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute flex flex-col items-center text-center space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
                {session.mode} TIMER
              </span>
              <h3 className="text-5xl font-bold font-mono tracking-tight text-white drop-shadow-md">
                {formatTime(session.timeLeftSeconds)}
              </h3>
              <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Focus Active
              </div>
            </div>
          </div>

          <div className="max-w-md w-full grid grid-cols-2 gap-4">
            <div className="bg-[#111111] border border-[#222222] p-4 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Tree Growth</div>
              <div className="text-xl font-bold text-emerald-400 font-mono mt-1">+{currentFractionsPlanted}</div>
              <p className="text-[10px] text-slate-400 mt-1">1 Tree planted per 2 Focus Hours</p>
            </div>
            
            <div className="bg-[#111111] border border-[#222222] p-4 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Atmosphere Offset</div>
              <div className="text-xl font-bold text-cyan-400 font-mono mt-1">+{currentFractionsCo2} kg</div>
              <p className="text-[10px] text-slate-400 mt-1">CO₂ reduced via low smartphone use</p>
            </div>
          </div>

          {session.mode === 'Reading' ? (
            <div className="bg-amber-500/5 text-amber-200 border border-amber-500/10 rounded-2xl p-5 max-w-sm text-center flex flex-col items-center space-y-3">
              <BookOpen className="w-8 h-8 text-amber-400 animate-bounce" />
              <h4 className="text-sm font-semibold">Reading Mode Activated</h4>
              <p className="text-xs text-slate-400">
                All interfaces are blocked. You have authorized Seneca & Aurelius classic texts inside the Library. Use this locked time to read!
              </p>
              <button
                onClick={() => setActiveTab('library')}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold py-2 px-4 rounded-xl shadow transition active:scale-95"
              >
                Go to Stoic Library
              </button>
            </div>
          ) : (
            <div className="text-slate-400 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-indigo-400" />
              Mindless screen scroll triggers are disabled. Take a peaceful cognitive break.
            </div>
          )}

          {/* Escape / Verification Gate */}
          <div className="max-w-md w-full pt-4 border-t border-[#222222] flex flex-col items-center space-y-3">
            {!showUnlockGate ? (
              <button
                onClick={() => setShowUnlockGate(true)}
                className="bg-rose-950/40 hover:bg-rose-950/60 text-rose-300 hover:text-rose-100 border border-rose-500/20 py-3 px-6 rounded-2xl text-sm font-medium transition active:scale-95 flex items-center gap-2"
              >
                <Square className="w-4 h-4" /> Bypassing Alert (Requires AI Verification)
              </button>
            ) : (
              <div className="bg-[#111111] border border-[#222222] p-5 rounded-3xl w-full space-y-4">
                <div className="text-center space-y-1">
                  <h4 className="font-semibold text-white">AI Physiological Override</h4>
                  <p className="text-xs text-slate-400">
                    Choose an exercise snapshot to prove physical effort to Gemini or wait out the clock.
                  </p>
                </div>

                {selectedTask ? (
                  <TaskVerifier 
                    task={selectedTask}
                    onSuccess={handleVerifySuccess}
                    onClose={() => setSelectedTask(null)}
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {VERIFICATION_TASKS.map(task => (
                      <button
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className="bg-[#0A0A0A] hover:bg-[#222222] text-slate-300 text-xs p-3 rounded-2xl border border-[#222222] flex flex-col items-center text-center gap-1.5 transition active:scale-95"
                      >
                        <Zap className="w-4 h-4 text-indigo-400" />
                        <span className="font-medium">{task.name}</span>
                        <span className="text-[9px] text-slate-400">{task.baseRequirement}</span>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => setShowUnlockGate(false)}
                  className="w-full text-slate-400 hover:text-white text-xs font-mono"
                >
                  Cancel Override
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* --- CONFIGURE NEW SESSION --- */
        <div className="bg-[#111111]/90 border border-[#222222] rounded-3xl p-6 md:p-8 space-y-8">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold font-display text-white">Configure Focus Session</h3>
            
            {/* Presets and duration slider */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-300">Set Duration:</span>
                <span className="text-3xl font-bold font-mono text-indigo-400">{minutesInput} <span className="text-sm">Minutes</span></span>
              </div>
              
              <input 
                type="range" 
                min="5" 
                max="480" 
                value={minutesInput} 
                onChange={(e) => setMinutesInput(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />

              <div className="flex gap-2 justify-between">
                {presets.map(min => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setMinutesInput(min)}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold tracking-wide transition active:scale-95 ${
                      minutesInput === min 
                        ? 'bg-indigo-600 border-indigo-500 text-white' 
                        : 'bg-[#0A0A0A] border-[#222222] text-slate-400 hover:text-white'
                    }`}
                  >
                    {min}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Attention modes */}
          <div className="space-y-4">
            <span className="text-sm font-medium text-slate-300">Attention Block Mode:</span>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => setSelectedMode('Standard')}
                className={`p-4 rounded-2xl border text-left flex flex-col space-y-2 transition relative overflow-hidden group ${
                  selectedMode === 'Standard'
                    ? 'bg-indigo-950/30 border-indigo-500 text-indigo-200'
                    : 'bg-[#111111]/60 border-[#222222] hover:border-slate-700 text-slate-400'
                }`}
              >
                <Compass className={`w-5 h-5 ${selectedMode === 'Standard' ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span className="font-semibold text-sm text-white font-display">Standard</span>
                <span className="text-[11px] leading-snug">Silence notifications, logs focus XP, and prevents app tab change.</span>
              </button>

              <button
                onClick={() => setSelectedMode('Reading')}
                className={`p-4 rounded-2xl border text-left flex flex-col space-y-2 transition relative overflow-hidden group ${
                  selectedMode === 'Reading'
                    ? 'bg-amber-950/20 border-amber-500/70 text-amber-200'
                    : 'bg-[#111111]/60 border-[#222222] hover:border-slate-700 text-slate-400'
                }`}
              >
                <BookOpen className={`w-5 h-5 ${selectedMode === 'Reading' ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="font-semibold text-sm text-white font-display">Reading Mode</span>
                <span className="text-[11px] leading-snug">Restricts apps completely. Only the Classic Philosophy reader is allowed.</span>
              </button>

              <button
                onClick={() => setSelectedMode('Grayscale')}
                className={`p-4 rounded-2xl border text-left flex flex-col space-y-2 transition relative overflow-hidden group ${
                  selectedMode === 'Grayscale'
                    ? 'bg-emerald-950/20 border-emerald-500/70 text-emerald-200'
                    : 'bg-[#111111]/60 border-[#222222] hover:border-[#333333] text-slate-400'
                }`}
              >
                <Zap className={`w-5 h-5 ${selectedMode === 'Grayscale' ? 'text-emerald-400' : 'text-slate-500'}`} />
                <span className="font-semibold text-sm text-white font-display">stimulation Killer</span>
                <span className="text-[11px] leading-snug">Applies custom CSS-level desaturation to the app body. Pure monochrome.</span>
              </button>

              <button
                onClick={() => setSelectedMode('Hardcore')}
                className={`p-4 rounded-2xl border text-left flex flex-col space-y-2 transition relative overflow-hidden group ${
                  selectedMode === 'Hardcore'
                    ? 'bg-rose-950/20 border-rose-500/70 text-rose-200'
                    : 'bg-[#111111]/60 border-[#222222] hover:border-slate-700 text-slate-400'
                }`}
              >
                <ShieldAlert className={`w-5 h-5 ${selectedMode === 'Hardcore' ? 'text-rose-400' : 'text-slate-500'}`} />
                <span className="font-semibold text-sm text-white font-display">Hardcore Mode</span>
                <span className="text-[11px] leading-snug">Extreme difficulty. Demands 2 consecutive verified AI muscle checks to unlock.</span>
              </button>
            </div>
          </div>

          <button
            onClick={startFocus}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold py-4 pr-6 pl-4 rounded-2xl shadow-xl transition-all shadow-indigo-600/10 flex items-center justify-center gap-2 text-base font-display hover:shadow-indigo-500/20 active:scale-95"
          >
            <Play className="fill-white w-4 h-4 text-white" /> Activate Attention Shield (Lock Screen)
          </button>
        </div>
      )}
    </div>
  );
}
