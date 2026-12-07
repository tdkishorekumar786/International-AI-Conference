import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ASSIGNEE_SUGGESTIONS } from '../data/defaultSprintData';
import { PhaseType, SprintTask, TrackType } from '../types/sprint';
import { downloadSingleTaskICS, formatShortDate } from '../utils/exportUtils';

interface MilestoneTrackerProps {
  tasks: SprintTask[];
  trackFilter: 'all' | TrackType;
  phaseFilter: 'all' | PhaseType;
  assigneeFilter: string;
  currentUserName: string;
  showForm: boolean;
  onOpenForm: () => void;
  onCloseForm: () => void;
  onTrackFilterChange: (track: 'all' | TrackType) => void;
  onPhaseFilterChange: (phase: 'all' | PhaseType) => void;
  onAssigneeFilterChange: (assignee: string) => void;
  onSaveTask: (taskData: Omit<SprintTask, 'id' | 'completed'>, editId?: string) => void;
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onNotify: (title: string, message: string) => void;
}

export function MilestoneTracker({
  tasks,
  trackFilter,
  phaseFilter,
  assigneeFilter,
  currentUserName,
  showForm,
  onOpenForm,
  onCloseForm,
  onTrackFilterChange,
  onPhaseFilterChange,
  onAssigneeFilterChange,
  onSaveTask,
  onToggleComplete,
  onDeleteTask,
  onNotify,
}: MilestoneTrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [track, setTrack] = useState<TrackType>('paper');
  const [phase, setPhase] = useState<PhaseType>('2');
  const [assignee, setAssignee] = useState(currentUserName || 'Track Lead');
  const [due, setDue] = useState('2026-12-10');
  const [time, setTime] = useState('22:00');

  const uniqueAssignees = useMemo(() => {
    const set = new Set<string>(ASSIGNEE_SUGGESTIONS);
    tasks.forEach((t) => {
      if (t.assignee) set.add(t.assignee);
    });
    return Array.from(set);
  }, [tasks]);

  const counts = useMemo(() => {
    return {
      all: tasks.length,
      paper: tasks.filter((t) => t.track === 'paper').length,
      speaker: tasks.filter((t) => t.track === 'speaker').length,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const trackOk = trackFilter === 'all' || t.track === trackFilter;
      const phaseOk = phaseFilter === 'all' || t.phase === phaseFilter;
      const assigneeOk =
        assigneeFilter === 'all' || (t.assignee || 'Track Lead') === assigneeFilter;
      const searchOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.assignee || '').toLowerCase().includes(q);
      return trackOk && phaseOk && assigneeOk && searchOk;
    });
  }, [tasks, trackFilter, phaseFilter, assigneeFilter, searchQuery]);

  const startNewTask = () => {
    setEditId(null);
    setTitle('');
    setTrack('paper');
    setPhase(phaseFilter === 'all' ? '2' : phaseFilter);
    setAssignee(currentUserName || 'Track Lead');
    setDue('2026-12-10');
    setTime('22:00');
    onOpenForm();
  };

  const startEditTask = (task: SprintTask) => {
    setEditId(task.id);
    setTitle(task.title);
    setTrack(task.track);
    setPhase(task.phase);
    setAssignee(task.assignee || 'Track Lead');
    setDue(task.due || '2026-12-10');
    setTime(task.time || '22:00');
    onOpenForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSaveTask(
      {
        title: trimmed,
        track,
        phase,
        assignee: assignee.trim() || 'Track Lead',
        due,
        time,
      },
      editId || undefined
    );
    setEditId(null);
    setTitle('');
    onCloseForm();
  };

  const handleCancel = () => {
    setEditId(null);
    onCloseForm();
  };

  return (
    <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 sm:p-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-slate-50">Sprint Milestones</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track deliverables across Paper Submission and Speaker Leadership phases.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm ? handleCancel() : startNewTask())}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Close Form' : 'Add Milestone'}
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 py-4 border-b border-slate-800/80">
        {/* Track Segmented Controls */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg self-start">
          <button
            type="button"
            onClick={() => onTrackFilterChange('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              trackFilter === 'all'
                ? 'bg-slate-800 text-slate-50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Tracks ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => onTrackFilterChange('paper')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              trackFilter === 'paper'
                ? 'bg-cyan-500/20 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Paper ({counts.paper})
          </button>
          <button
            type="button"
            onClick={() => onTrackFilterChange('speaker')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              trackFilter === 'speaker'
                ? 'bg-indigo-500/20 text-indigo-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Speaker ({counts.speaker})
          </button>
        </div>

        {/* Phase, Assignee, and Search Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter milestones..."
              aria-label="Filter milestones"
              className="pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-44 sm:w-52"
            />
          </div>

          <select
            value={phaseFilter}
            onChange={(e) => onPhaseFilterChange(e.target.value as 'all' | PhaseType)}
            aria-label="Filter by phase"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Phases</option>
            <option value="1">Phase 1 (Nov 30–Dec 6)</option>
            <option value="2">Phase 2 (Dec 7–Dec 13)</option>
            <option value="3">Phase 3 (Dec 14–Dec 19)</option>
          </select>

          <select
            value={assigneeFilter}
            onChange={(e) => onAssigneeFilterChange(e.target.value)}
            aria-label="Filter by assignee"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Assignees</option>
            {uniqueAssignees.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Add / Edit Milestone Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="my-4 p-4 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-cyan-300">
              {editId ? 'Edit Milestone Task' : 'New Milestone Task'}
            </span>
            <button
              type="button"
              onClick={handleCancel}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
          </div>

          <div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Run final ablation table verification or confirm keynote AV check..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Track</label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as TrackType)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="paper">Paper Submission Track</option>
                <option value="speaker">Speaker Track Leadership</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Phase</label>
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value as PhaseType)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="1">Phase 1 (Nov 30–Dec 6)</option>
                <option value="2">Phase 2 (Dec 7–Dec 13)</option>
                <option value="3">Phase 3 (Dec 14–Dec 19)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Assignee
              </label>
              <input
                type="text"
                list="assignee-suggestions"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="e.g., Track Lead"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              />
              <datalist id="assignee-suggestions">
                {ASSIGNEE_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={due}
                min="2026-11-30"
                max="2026-12-20"
                onChange={(e) => setDue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Alert Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 text-xs font-semibold transition-colors"
            >
              {editId ? 'Update Milestone' : 'Save Milestone'}
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      <div className="divide-y divide-slate-800/80 mt-2">
        {filteredTasks.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3">
            <p className="text-sm text-slate-400">
              No milestones match the current track, phase, or assignee filters.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onTrackFilterChange('all');
                  onPhaseFilterChange('all');
                  onAssigneeFilterChange('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600"
              >
                Clear Filters
              </button>
              <button
                type="button"
                onClick={startNewTask}
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400"
              >
                Add Milestone
              </button>
            </div>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.due < '2026-12-07';

            return (
              <div
                key={task.id}
                className={`group py-3.5 px-2 -mx-2 rounded-lg hover:bg-slate-900/80 transition-colors flex items-start gap-3.5 ${
                  task.completed ? 'opacity-65' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleComplete(task.id)}
                  aria-label={`Mark "${task.title}" as ${
                    task.completed ? 'incomplete' : 'complete'
                  }`}
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'border-slate-600 hover:border-cyan-400 bg-slate-950'
                  }`}
                >
                  {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div
                    className={`text-sm font-medium leading-snug ${
                      task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </div>

                  {/* Zero-pill unboxed metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 text-xs text-slate-400">
                    <span
                      className={
                        task.track === 'paper' ? 'text-cyan-300 font-medium' : 'text-indigo-300 font-medium'
                      }
                    >
                      {task.track === 'paper' ? 'Paper Track' : 'Speaker Track'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Phase {task.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span>{task.assignee || 'Track Lead'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Due {formatShortDate(task.due)}
                      {task.time ? ` ${task.time}` : ''}
                    </span>
                    {isOverdue && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-400 font-medium">Review Due Date</span>
                      </>
                    )}
                    {task.completed && task.completedBy && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400">
                          Completed by {task.completedBy}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      downloadSingleTaskICS(task);
                      onNotify('Milestone Exported', 'Downloaded calendar event (.ics).');
                    }}
                    title="Download calendar reminder (.ics)"
                    aria-label="Download calendar reminder"
                    className="p-2 rounded-lg text-slate-400 hover:text-emerald-300 hover:bg-slate-800 transition-colors"
                  >
                    <CalendarPlus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditTask(task)}
                    title="Edit milestone"
                    aria-label="Edit milestone"
                    className="p-2 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    title="Delete milestone"
                    aria-label="Delete milestone"
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
