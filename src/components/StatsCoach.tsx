import React, { useState } from 'react';
import { Award, RefreshCw, Sparkles, TrendingUp, Compass, Calendar, CheckCircle2, ShieldAlert, Heart, Activity } from 'lucide-react';
import { UserStats, UserChallenge } from '../types';

interface StatsCoachProps {
  stats: UserStats;
  challenges: UserChallenge[];
  addXp: (amount: number) => void;
}

export default function StatsCoach({ stats, challenges, addXp }: StatsCoachProps) {
  const [coachingReport, setCoachingReport] = useState<string | null>(null);
  const [loadingCoach, setLoadingCoach] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Request Behavior Coaching Report from Express -> Gemini
  const fetchCoachingReport = async () => {
    setLoadingCoach(true);
    setErrorMessage(null);
    setCoachingReport(null);
    
    try {
      const res = await fetch('/api/analyze-behavior', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ stats })
      });

      const data = await res.json();
      if (data.error) {
        setErrorMessage(data.error);
      } else {
        setCoachingReport(data.report);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Could not connect to the advisory portal. Please ensure GEMINI_API_KEY is active.");
    } finally {
      setLoadingCoach(false);
    }
  };

  // Convert raw string with headers to simple custom JSX styled nodes
  const renderSimpleMarkdown = (markdownText: string) => {
    return (
      <div className="space-y-4 font-sans text-xs leading-relaxed text-slate-300 select-text">
        {markdownText.split('\n\n').map((paragraph, index) => {
          let trimmed = paragraph.trim();
          if (trimmed.startsWith('###')) {
            return <h4 key={index} className="text-sm font-semibold text-white mt-4 font-display pr-2">{trimmed.replace('###', '')}</h4>;
          }
          if (trimmed.startsWith('##')) {
            return <h3 key={index} className="text-base font-bold text-indigo-400 mt-5 font-display pr-2">{trimmed.replace('##', '')}</h3>;
          }
          if (trimmed.startsWith('#')) {
            return <h2 key={index} className="text-lg font-bold text-white border-b border-slate-800 pb-2 font-display pr-2">{trimmed.replace('#', '')}</h2>;
          }
          if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
            return (
              <ul key={index} className="list-disc pl-5 space-y-2 mt-2">
                {trimmed.split('\n').map((li, liIdx) => (
                  <li key={liIdx}>{li.replace(/^[\s-*]+/, '')}</li>
                ))}
              </ul>
            );
          }
          if (trimmed.startsWith('1.') || trimmed.startsWith('2.') || trimmed.startsWith('3.')) {
            return (
              <ol key={index} className="list-decimal pl-5 space-y-2 mt-2">
                {trimmed.split('\n').map((li, liIdx) => (
                  <li key={liIdx}>{li.replace(/^\d+\.\s*/, '')}</li>
                ))}
              </ol>
            );
          }
          return <p key={index} className="text-slate-300 leading-relaxed font-sans mt-2">{trimmed}</p>;
        })}
      </div>
    );
  };

  // XP Progress calculate
  const xpNeeded = stats.level * 300; // e.g. Level 1 needs 300XP, Level 2 needs 600XP
  const xpProgress = Math.min(100, (stats.xp / xpNeeded) * 100);

  return (
    <div className="space-y-8" id="stats-coach-room">
      <div>
        <h3 className="text-xl font-bold font-display text-white">Attention Diagnostic Dashboard</h3>
        <p className="text-xs text-slate-400 mt-0.5">Track your neural discipline and consult your Stoic habits coach.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Level, XP Meter and Statistics cards */}
        <div className="md:col-span-6 space-y-6">
          
          {/* XP Progress Container */}
          <div className="bg-[#111111] border border-[#222222] rounded-3xl p-6 space-y-4 shadow-md">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Attention Tier</span>
                <h4 className="text-lg font-bold text-white font-display">Level {stats.level} Practitioner</h4>
              </div>
              <Award className="w-8 h-8 text-amber-400 font-bold shrink-0" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>{stats.xp} XP</span>
                <span>{xpNeeded} XP for Tier Up</span>
              </div>
              <div className="w-full bg-[#0A0A0A] h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${xpProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick numbers cards grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 space-y-1 shadow">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Completed Sessions</span>
              <div className="text-2xl font-bold font-mono text-white pt-1">{stats.totalFocusCount}</div>
            </div>

            <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 space-y-1 shadow">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Minutes Shielded</span>
              <div className="text-2xl font-bold font-mono text-white pt-1">{stats.focusMinutesTotal}m</div>
            </div>

            <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 space-y-1 shadow">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">AI Bypass Postures</span>
              <div className="text-2xl font-bold font-mono text-white pt-1">{stats.verifiedUnlockCount}</div>
            </div>

            <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 space-y-1 shadow">
              <span className="text-[9px] font-mono text-[#fca5a5] uppercase tracking-wider block">Bypasses Triggered</span>
              <div className="text-2xl font-bold font-mono text-rose-300 pt-1">{stats.bypassCount}</div>
            </div>
          </div>

          {/* Gamification Streak Tracker block */}
          <div className="bg-[#111111] border border-[#222222] rounded-3xl p-5 space-y-3 shadow">
            <h4 className="font-semibold text-sm text-white font-display flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-rose-500" /> Cognitive Stream Streak
            </h4>
            
            <div className="flex items-center gap-4">
              <div className="bg-[#0A0A0A] border border-[#222222] p-3 rounded-2xl flex items-center gap-2">
                <span className="text-2xl font-black font-display text-rose-500 mt-1">
                  {stats.activeStreakCount}
                </span>
                <span className="text-[10px] uppercase font-mono tracking-wider leading-none text-slate-400">
                  Daily <br/> Streak
                </span>
              </div>

              <div className="text-xs text-slate-400 leading-snug">
                Maximum streak recorded: <strong className="text-white">{stats.maxStreakCount} days</strong>  
                <p className="text-[10px] text-indigo-400 mt-1">🛡️ Streak Protection active (1 Monthly Free Freeze)</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Stoic Behavioral Coach and Daily Checklist */}
        <div className="md:col-span-6 space-y-6">
          
          {/* AI Advisor Panel */}
          <div className="bg-gradient-to-br from-indigo-950/15 via-[#111111]/60 to-[#0A0A0A]/40 border border-indigo-500/10 rounded-3xl p-6 space-y-5 shadow-xl">
            <div className="flex justify-between items-start gap-3">
              <div className="space-y-1">
                <h4 className="font-semibold text-base text-white font-display flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> AI Stoic Behaviors Coach
                </h4>
                <p className="text-xs text-slate-400">
                  Analyze active diagnostics of focus, locks, and task performance outputs.
                </p>
              </div>
              <button
                onClick={fetchCoachingReport}
                disabled={loadingCoach}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-3.5 rounded-xl text-xs transition active:scale-95 shrink-0 flex items-center gap-1 shadow shadow-indigo-500/10"
              >
                {loadingCoach ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Analyzing...</>
                ) : (
                  <><TrendingUp className="w-3.5 h-3.5" /> Diagnose</>
                )}
              </button>
            </div>

            {loadingCoach && (
              <div className="py-10 text-center space-y-2 flex flex-col items-center justify-center">
                <RefreshCw className="w-7 h-7 text-indigo-400 animate-spin" />
                <span className="text-xs text-slate-400 font-mono tracking-wider animate-pulse">
                  Consulting Aurelius and Seneca guidelines...
                </span>
              </div>
            )}

            {coachingReport && (
              <div className="bg-[#0A0A0A] border border-[#222222] rounded-2xl p-5 overflow-y-auto max-h-[350px] space-y-3 shadow-inner">
                {renderSimpleMarkdown(coachingReport)}
              </div>
            )}

            {errorMessage && (
              <div className="bg-rose-500/10 border border-rose-500/25 p-3 rounded-2xl text-rose-300 text-[10px] flex gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {!coachingReport && !loadingCoach && (
              <div className="text-center py-6 text-slate-500 text-xs">
                Tap **Diagnose** to query Gemini for personalized digital wellness coaching based on Focus streaks and bypasses.
              </div>
            )}
          </div>

          {/* Gamification challenges and rewards deck */}
          <div className="space-y-3.5">
            <h4 className="text-base font-bold font-display text-white">Attention Milestones</h4>
            
            <div className="space-y-3">
              {challenges.map(chall => (
                <div
                  key={chall.id}
                  className={`bg-[#111111] border rounded-2xl p-4 flex items-center justify-between gap-4 shadow ${
                    chall.completed 
                      ? 'border-emerald-500/20 bg-emerald-500/5' 
                      : 'border-[#222222] hover:border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <h5 className="font-semibold text-slate-100 font-display text-xs">
                      {chall.title}
                    </h5>
                    <p className="text-[10px] text-slate-400">
                      {chall.description}
                    </p>
                    
                    {/* Challenge fractional state bar */}
                    <div className="pt-2 flex items-center gap-2">
                      <div className="w-24 bg-[#0A0A0A] h-1 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, (chall.currentCount / chall.targetCount) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">
                        {chall.currentCount} / {chall.targetCount} Complete
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {chall.completed ? (
                      <span className="bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 font-mono text-[9px] tracking-wide font-bold uppercase px-2 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2Icon className="w-3.5 h-3.5 text-emerald-400" /> Done
                      </span>
                    ) : (
                      <span className="bg-indigo-500/10 border border-indigo-400/25 text-indigo-300 font-mono text-[9px] tracking-wide px-2 py-1 rounded-full font-semibold">
                        +{chall.xpReward} XP
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

function CheckCircle2Icon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
