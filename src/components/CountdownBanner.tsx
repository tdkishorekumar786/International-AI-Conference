import { useEffect, useState } from 'react';
import { CONFERENCE_DEADLINE_ISO, PHASE_META } from '../data/defaultSprintData';
import { PhaseType, SprintTask } from '../types/sprint';

interface CountdownBannerProps {
  tasks: SprintTask[];
  activePhaseFilter: 'all' | PhaseType;
  onSelectPhase: (phase: 'all' | PhaseType) => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getTimeRemaining(): TimeRemaining {
  const target = new Date(CONFERENCE_DEADLINE_ISO).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export function CountdownBanner({
  tasks,
  activePhaseFilter,
  onSelectPhase,
}: CountdownBannerProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() => getTimeRemaining());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(getTimeRemaining());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const overallPct = total ? Math.round((completed / total) * 100) : 0;

  const paperTasks = tasks.filter((t) => t.track === 'paper');
  const paperDone = paperTasks.filter((t) => t.completed).length;
  const paperPct = paperTasks.length ? Math.round((paperDone / paperTasks.length) * 100) : 0;

  const speakerTasks = tasks.filter((t) => t.track === 'speaker');
  const speakerDone = speakerTasks.filter((t) => t.completed).length;
  const speakerPct = speakerTasks.length
    ? Math.round((speakerDone / speakerTasks.length) * 100)
    : 0;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="space-y-6">
      {/* Primary Sprint Hero Strip */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-cyan-400">
              International AI Conference · Target Deadline Dec 20, 2026
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 [text-wrap:balance]">
              Paper Submission &amp; Speaker Track Command Center
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Coordinate final experiments, camera-ready LaTeX reviews, and speaker track run-of-show across a 48-hour safety buffer.
            </p>
          </div>

          <div className="shrink-0">
            <div className="text-xs text-slate-400 mb-2">
              {remaining.isPast ? 'Deadline Reached' : 'Time Remaining to Dec 20, 23:59'}
            </div>
            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                { label: 'Days', value: pad(remaining.days) },
                { label: 'Hours', value: pad(remaining.hours) },
                { label: 'Mins', value: pad(remaining.minutes) },
                { label: 'Secs', value: pad(remaining.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 min-w-[68px]"
                >
                  <div className="text-xl sm:text-2xl font-mono font-bold text-slate-50 tabular-nums">
                    {unit.value}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{unit.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hairline Divider + 3 Track Metrics */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Overall */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs font-medium text-slate-300">Overall Sprint Progress</span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {completed} of {total} tasks · {overallPct}%
              </span>
            </div>
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          {/* Paper Track */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs font-medium text-cyan-300">Paper Submission Track</span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {paperDone}/{paperTasks.length} done · {paperPct}%
              </span>
            </div>
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-cyan-400 transition-all duration-300"
                style={{ width: `${paperPct}%` }}
              />
            </div>
          </div>

          {/* Speaker Track */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs font-medium text-indigo-300">Speaker Track Leadership</span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {speakerDone}/{speakerTasks.length} done · {speakerPct}%
              </span>
            </div>
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-indigo-400 transition-all duration-300"
                style={{ width: `${speakerPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Phase Breakdown Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['1', '2', '3'] as PhaseType[]).map((phaseKey) => {
          const pTasks = tasks.filter((t) => t.phase === phaseKey);
          const pDone = pTasks.filter((t) => t.completed).length;
          const pPct = pTasks.length ? Math.round((pDone / pTasks.length) * 100) : 0;
          const meta = PHASE_META[phaseKey];
          const isSelected = activePhaseFilter === phaseKey;

          return (
            <button
              key={phaseKey}
              type="button"
              onClick={() => onSelectPhase(isSelected ? 'all' : phaseKey)}
              className={`text-left p-4 rounded-xl border transition-colors ${
                isSelected
                  ? 'bg-slate-900 border-cyan-500/60'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-semibold text-slate-100">
                  {meta.label} · {meta.range}
                </span>
                <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                  {pDone}/{pTasks.length}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3 truncate">{meta.focus}</p>
              <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    pPct === 100 ? 'bg-emerald-500' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${pPct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
