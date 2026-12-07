import { SprintNote, SprintReminder, SprintTask, UserProfile } from '../types/sprint';

export const CONFERENCE_DEADLINE_ISO = '2026-12-20T23:59:59';

export const PHASE_META: Record<'1' | '2' | '3', { label: string; range: string; focus: string }> = {
  '1': {
    label: 'Phase 1',
    range: 'Nov 30 – Dec 6',
    focus: 'Experiments, Outlines & Speaker Lineup Lock',
  },
  '2': {
    label: 'Phase 2',
    range: 'Dec 7 – Dec 13',
    focus: 'Full Draft Review & Slide Deck Alignment',
  },
  '3': {
    label: 'Phase 3',
    range: 'Dec 14 – Dec 19',
    focus: 'Camera-Ready Submission & Final Tech Briefing',
  },
};

export const ASSIGNEE_SUGGESTIONS = [
  'Track Lead',
  'Paper Co-Author',
  'Track Speaker',
  'AV / Moderator',
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Track Lead',
  role: 'Conference Chair & Lead Author',
};

export const DEFAULT_TASKS: SprintTask[] = [
  // Phase 1: Nov 30 - Dec 6
  {
    id: 't1',
    track: 'paper',
    phase: '1',
    due: '2026-12-04',
    time: '22:00',
    assignee: 'Paper Co-Author',
    title: 'Finalize experiments, benchmarks, and ablation tables',
    completed: false,
  },
  {
    id: 't2',
    track: 'paper',
    phase: '1',
    due: '2026-12-06',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Lock paper outline and draft Methodology & Results sections',
    completed: false,
  },
  {
    id: 't3',
    track: 'paper',
    phase: '1',
    due: '2026-12-06',
    time: '22:00',
    assignee: 'Paper Co-Author',
    title: 'Generate high-res figures and architecture diagrams',
    completed: false,
  },
  {
    id: 't4',
    track: 'speaker',
    phase: '1',
    due: '2026-12-04',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Confirm final speaker lineup, talk titles, and abstracts',
    completed: false,
  },
  {
    id: 't5',
    track: 'speaker',
    phase: '1',
    due: '2026-12-05',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Send slide deck guidelines, timing limits, and AV requirements',
    completed: false,
  },
  {
    id: 't6',
    track: 'speaker',
    phase: '1',
    due: '2026-12-06',
    time: '22:00',
    assignee: 'AV / Moderator',
    title: 'Lock the speaker track run-of-show schedule',
    completed: false,
  },

  // Phase 2: Dec 7 - Dec 13
  {
    id: 't7',
    track: 'paper',
    phase: '2',
    due: '2026-12-10',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Complete full draft (Abstract, Intro, Related Work, Conclusion)',
    completed: false,
  },
  {
    id: 't8',
    track: 'paper',
    phase: '2',
    due: '2026-12-11',
    time: '22:00',
    assignee: 'Paper Co-Author',
    title: 'Send draft to co-authors/peers for technical review',
    completed: false,
  },
  {
    id: 't9',
    track: 'paper',
    phase: '2',
    due: '2026-12-13',
    time: '22:00',
    assignee: 'Paper Co-Author',
    title: 'Check LaTeX formatting, page limits, and anonymization rules',
    completed: false,
  },
  {
    id: 't10',
    track: 'speaker',
    phase: '2',
    due: '2026-12-11',
    time: '22:00',
    assignee: 'Track Speaker',
    title: 'Collect draft slide decks from all track speakers',
    completed: false,
  },
  {
    id: 't11',
    track: 'speaker',
    phase: '2',
    due: '2026-12-12',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Review flow across talks to eliminate topic overlap',
    completed: false,
  },
  {
    id: 't12',
    track: 'speaker',
    phase: '2',
    due: '2026-12-13',
    time: '22:00',
    assignee: 'AV / Moderator',
    title: 'Prepare track intro/outro remarks and Q&A backup questions',
    completed: false,
  },

  // Phase 3: Dec 14 - Dec 19
  {
    id: 't13',
    track: 'paper',
    phase: '3',
    due: '2026-12-16',
    time: '22:00',
    assignee: 'Paper Co-Author',
    title: 'Incorporate review feedback and proofread equations/citations',
    completed: false,
  },
  {
    id: 't14',
    track: 'paper',
    phase: '3',
    due: '2026-12-18',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Submit camera-ready/final PDF + supplementary code (48h buffer)',
    completed: false,
  },
  {
    id: 't15',
    track: 'speaker',
    phase: '3',
    due: '2026-12-17',
    time: '22:00',
    assignee: 'Track Speaker',
    title: 'Collect final decks and confirm tech/mic check slots',
    completed: false,
  },
  {
    id: 't16',
    track: 'speaker',
    phase: '3',
    due: '2026-12-18',
    time: '22:00',
    assignee: 'Track Lead',
    title: 'Run final briefing with speakers and moderators',
    completed: false,
  },
  {
    id: 't17',
    track: 'speaker',
    phase: '3',
    due: '2026-12-19',
    time: '22:00',
    assignee: 'AV / Moderator',
    title: 'Save offline run-of-show & speaker bios for conference day',
    completed: false,
  },
];

export const DEFAULT_REMINDERS: SprintReminder[] = [
  {
    id: 'r1',
    title: 'Daily 10:00 PM Sprint Accountability Check-in',
    date: '2026-12-07',
    time: '22:00',
    repeatDaily: true,
    active: true,
  },
  {
    id: 'r2',
    title: 'Paper Peer Review Cutoff & LaTeX Audit',
    date: '2026-12-13',
    time: '18:00',
    repeatDaily: false,
    active: true,
  },
  {
    id: 'r3',
    title: '48-Hour Buffer: Final Camera-Ready & Speaker Briefing',
    date: '2026-12-18',
    time: '20:00',
    repeatDaily: false,
    active: true,
  },
];

export const DEFAULT_NOTES: SprintNote[] = [
  {
    id: 'n1',
    author: 'Track Lead',
    role: 'Conference Chair & Lead Author',
    content:
      'Keep a strict 48-hour submission buffer before Dec 20. Final PDF, supplementary zip, and offline speaker decks should all be locked by Dec 18 at 22:00.',
    createdAt: '2026-12-07T09:00:00Z',
  },
  {
    id: 'n2',
    author: 'AV / Moderator',
    role: 'Session Operations',
    content:
      'Confirm HDMI/USB-C adapters and backup local PDF exports for every keynote speaker prior to the Dec 18 tech rehearsal.',
    createdAt: '2026-12-07T09:15:00Z',
  },
];
