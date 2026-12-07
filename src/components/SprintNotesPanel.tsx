import React, { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { SprintNote, UserProfile } from '../types/sprint';

interface SprintNotesPanelProps {
  notes: SprintNote[];
  userProfile: UserProfile;
  onAddNote: (content: string) => void;
  onDeleteNote: (id: string) => void;
}

export function SprintNotesPanel({
  notes,
  userProfile,
  onAddNote,
  onDeleteNote,
}: SprintNotesPanelProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setContent('');
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="pb-4 border-b border-slate-800">
        <h2 className="text-lg font-semibold text-slate-50">Sprint Notes &amp; Handoffs</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Shared operational notes posted as {userProfile.name} ({userProfile.role}).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Log experiment results, co-author review updates, or speaker AV notes..."
          className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-y"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Post Note
          </button>
        </div>
      </form>

      <div className="divide-y divide-slate-800/80">
        {notes.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            No sprint notes recorded yet.
          </p>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="py-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">{note.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{note.role}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{formatTimestamp(note.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{note.content}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteNote(note.id)}
                aria-label="Delete note"
                className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
