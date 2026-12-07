import React, { useState } from 'react';
import { Bell, BellRing, Plus, Trash2, Volume2, VolumeX } from 'lucide-react';
import { SprintReminder } from '../types/sprint';
import { formatShortDate } from '../utils/exportUtils';

interface RemindersPanelProps {
  reminders: SprintReminder[];
  chimeEnabled: boolean;
  notificationsEnabled: boolean;
  onToggleChime: () => void;
  onRequestNotifications: () => void;
  onTestAlert: () => void;
  onAddReminder: (reminder: Omit<SprintReminder, 'id' | 'active'>) => void;
  onToggleReminderActive: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export function RemindersPanel({
  reminders,
  chimeEnabled,
  notificationsEnabled,
  onToggleChime,
  onRequestNotifications,
  onTestAlert,
  onAddReminder,
  onToggleReminderActive,
  onDeleteReminder,
}: RemindersPanelProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-08');
  const [time, setTime] = useState('22:00');
  const [repeatDaily, setRepeatDaily] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddReminder({ title: trimmed, date, time, repeatDaily });
    setTitle('');
    setRepeatDaily(false);
  };

  return (
    <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-slate-50">Reminders &amp; Alerts</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated check-in alerts and browser notifications while the sprint tab is open.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRequestNotifications}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              notificationsEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            {notificationsEnabled ? 'Alerts Enabled' : 'Enable Browser Alerts'}
          </button>

          <button
            type="button"
            onClick={onToggleChime}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              chimeEnabled
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {chimeEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {chimeEnabled ? 'Chime On' : 'Chime Off'}
          </button>

          <button
            type="button"
            onClick={onTestAlert}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <BellRing className="w-3.5 h-3.5" />
            Test Alert
          </button>
        </div>
      </div>

      {/* Add Reminder Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-5">
          <label className="block text-[11px] font-medium text-slate-400 mb-1">
            Reminder Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Check co-author LaTeX comments"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-medium text-slate-400 mb-1">Date</label>
          <input
            type="date"
            value={date}
            min="2026-11-30"
            max="2026-12-20"
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-medium text-slate-400 mb-1">Time</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
        <div className="sm:col-span-12">
          <label className="inline-flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={repeatDaily}
              onChange={(e) => setRepeatDaily(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-cyan-500"
            />
            Repeat daily at this time until Dec 20
          </label>
        </div>
      </form>

      {/* Reminder List */}
      <div className="divide-y divide-slate-800/80">
        {reminders.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            No scheduled reminders yet. Add a check-in above.
          </p>
        ) : (
          reminders.map((rem) => (
            <div
              key={rem.id}
              className={`py-3 flex items-center justify-between gap-3 ${
                rem.active ? '' : 'opacity-55'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-100 truncate">{rem.title}</div>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400 font-mono tabular-nums">
                  <span>{rem.repeatDaily ? 'Daily' : formatShortDate(rem.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{rem.time}</span>
                  <span aria-hidden="true">·</span>
                  <span className={rem.active ? 'text-emerald-400 font-sans' : 'text-slate-500 font-sans'}>
                    {rem.active ? 'Active' : 'Paused'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleReminderActive(rem.id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
                >
                  {rem.active ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteReminder(rem.id)}
                  aria-label="Delete reminder"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
