import { useState, useEffect } from 'react';
import { Dumbbell, Zap, Heart, Leaf, BookOpen, Clock, Play, Square, Trophy, CheckCircle, Droplets, Compass } from 'lucide-react';
import { VERIFICATION_TASKS } from '../data';
import { VerificationTask } from '../types';
import TaskVerifier from './TaskVerifier';

interface TaskSandboxProps {
  addXp: (amount: number) => void;
  triggerChallengeProgress: (challengeId: string, count: number) => void;
}

export default function TaskSandbox({ addXp, triggerChallengeProgress }: TaskSandboxProps) {
  const [activePracticeTask, setActivePracticeTask] = useState<VerificationTask | null>(null);
  
  // Meditation breath guide states
  const [breatheMode, setBreatheMode] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const [breathCounter, setBreathCounter] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);

  // Breath controller cycle
  useEffect(() => {
    let interval: any = null;
    if (breatheMode !== 'idle') {
      interval = setInterval(() => {
        setBreathCounter(prev => {
          if (prev <= 1) {
            // State transition
            if (breatheMode === 'inhale') {
              setBreatheMode('hold');
              return 4; // hold 4s
            } else if (breatheMode === 'hold') {
              setBreatheMode('exhale');
              return 4; // exhale 4s
            } else {
              setBreatheMode('inhale');
              setCompletedCycles(c => {
                const updated = c + 1;
                if (updated % 2 === 0) {
                  // Every 2 cycles award cognitive rest XP (+15 XP)
                  addXp(15);
                  alert("🧘 Mindfulness bonus: Deep lung oxygenation cycle verified! (+15 XP)");
                }
                return updated;
              });
              return 4; // inhale 4s
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathCounter(4);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [breatheMode]);

  const toggleBreathGuide = () => {
    if (breatheMode === 'idle') {
      setBreatheMode('inhale');
      setCompletedCycles(0);
    } else {
      setBreatheMode('idle');
    }
  };

  const handlePracticeSuccess = (feedback: string, xp: number) => {
    alert(`💪 Practice completed! ${feedback}. Earned +25 Practice XP!`);
    addXp(25); // Practice awards slightly less than full locks to prevent gaming the system
    setActivePracticeTask(null);
  };

  return (
    <div className="space-y-8" id="task-sandbox">
      {activePracticeTask ? (
        /* --- TASK VERIFICATION LIVE PORT --- */
        <div className="space-y-4">
          <button
            onClick={() => setActivePracticeTask(null)}
            className="text-xs bg-[#111111] border border-[#222222] text-slate-400 hover:text-white px-3 py-1.5 rounded-xl transition"
          >
            ← Back to Practice Board
          </button>
          <TaskVerifier 
            task={activePracticeTask}
            onSuccess={handlePracticeSuccess}
            onClose={() => setActivePracticeTask(null)}
          />
        </div>
      ) : (
        /* --- TASK DIRECTORY AND RESPIRATION GUIDE --- */
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Attention Pattern Interrupts</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Practice physical or mindfulness tasks to shake off phone addiction fog and align body and cognitive centers.
            </p>
          </div>

          {/* 1. Immersive Diaphragmatic Breath Controller */}
          <div className="bg-gradient-to-br from-[#0c1f19]/80 via-[#0A0A0A]/60 to-[#0c1f19]/40 border border-emerald-500/10 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-3 max-w-sm">
              <span className="bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 font-mono text-[9px] tracking-widest uppercase font-semibold px-2 px-1 rounded-full">
                Prana Mindfulness
              </span>
              <h4 className="text-lg font-bold font-display text-white">Stoic Diaphragmatic Lung Controller</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Reset dopamine spikes by following the slow 4-4-4 expander loop. Holding oxygen inside the blood lowers systemic cortisol and clears fogginess.
              </p>
              
              <div className="flex gap-4 items-center pt-2">
                <button
                  onClick={toggleBreathGuide}
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-display transition shadow flex items-center gap-1.5 active:scale-95 ${
                    breatheMode !== 'idle'
                      ? 'bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  {breatheMode !== 'idle' ? (
                    <><Square className="w-3.5 h-3.5" /> Stop Guide</>
                  ) : (
                    <><Play className="fill-slate-950 w-3.5 h-3.5" /> Start Breath Guide</>
                  )}
                </button>
                
                {breatheMode !== 'idle' && (
                  <div className="text-[11px] font-mono text-slate-400">
                    Cycles verified: <span className="text-emerald-400 font-bold">{completedCycles}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Breathing dynamic animation wheel */}
            <div className="flex items-center justify-center shrink-0 w-44 h-44 bg-[#0A0A0A] rounded-full relative border border-[#222222] overflow-hidden">
              {/* Radial expanding gradient backdrop */}
              <div 
                className={`absolute rounded-full bg-emerald-500/20 transition-all duration-[4000ms] ${
                  breatheMode === 'inhale' ? 'w-36 h-36 scale-110 opacity-70 blur-md' :
                  breatheMode === 'hold' ? 'w-36 h-36 scale-100 opacity-90 blur-lg' :
                  breatheMode === 'exhale' ? 'w-16 h-16 scale-75 opacity-20 blur-sm' : 'w-24 h-24 opacity-30 blur-xs'
                }`}
              />

              <div className="z-10 text-center space-y-1">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {breatheMode === 'idle' ? 'LUNGS IDLE' : breatheMode}
                </div>
                <div className="text-3xl font-bold font-mono text-white">
                  {breatheMode === 'idle' ? '0' : breathCounter}
                </div>
                <p className="text-[10px] text-emerald-400/80 font-sans">
                  {breatheMode === 'inhale' ? 'Expand chest...' :
                   breatheMode === 'hold' ? 'Consolidate oxygen...' :
                   breatheMode === 'exhale' ? 'Release tension...' : 'Begin cycle'}
                </p>
              </div>
            </div>
          </div>

          {/* 2. Tasks Catalog Gallery */}
          <div className="space-y-4">
            <h4 className="text-base font-bold font-display text-white">Baseline Routine Challenges</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {VERIFICATION_TASKS.map(task => {
                const iconMap: { [key: string]: any } = {
                  dumbbell: Dumbbell,
                  zap: Zap,
                  gauge: Heart,
                  leaf: Leaf,
                  'cloud-rain': Droplets,
                  'book-open': BookOpen,
                  heart: Heart,
                  'pen-tool': Compass
                };
                const IconComponent = iconMap[task.icon] || Dumbbell;

                return (
                  <div
                    key={task.id}
                    onClick={() => setActivePracticeTask(task)}
                    className="bg-[#111111] border border-[#222222] hover:border-[#333333] rounded-2xl p-5 cursor-pointer block group text-left transition relative overflow-hidden shadow"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="p-3 bg-[#0A0A0A] border border-[#222222]/80 rounded-xl group-hover:bg-indigo-950/20 group-hover:border-indigo-400/20 transition-all">
                        <IconComponent className="w-5 h-5 text-indigo-400 group-hover:text-indigo-300" />
                      </div>
                      <span className="bg-[#0A0A0A] border border-[#222222] font-mono text-[9px] tracking-wide text-slate-400 px-2 py-0.5 rounded-full uppercase">
                        {task.category}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <h5 className="font-semibold text-white group-hover:text-indigo-400 transition font-display text-sm">
                        {task.name}
                      </h5>
                      <p className="text-[11px] text-slate-400 leading-snug">
                        {task.action}
                      </p>
                    </div>

                    <div className="border-t border-[#222222]/60 mt-4 pt-3 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                      <span>Requirement: <strong className="text-slate-300">{task.baseRequirement}</strong></span>
                      <span className="text-indigo-400 font-bold group-hover:underline flex items-center gap-0.5">
                        Test snapshot →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
