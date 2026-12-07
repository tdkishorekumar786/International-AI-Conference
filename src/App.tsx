import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Copy,
  FileArchive,
  LayoutDashboard,
  ListChecks,
  Menu,
  Plus,
  RotateCcw,
  Smartphone,
  User,
  Users,
  X,
} from 'lucide-react';
import { CountdownBanner } from './components/CountdownBanner';
import { LockScreenStudio } from './components/LockScreenStudio';
import { MilestoneTracker } from './components/MilestoneTracker';
import { RemindersPanel } from './components/RemindersPanel';
import { SprintNotesPanel } from './components/SprintNotesPanel';
import { ProfileModal, ResetModal } from './components/WorkspaceModals';
import {
  DEFAULT_NOTES,
  DEFAULT_REMINDERS,
  DEFAULT_TASKS,
  DEFAULT_USER_PROFILE,
} from './data/defaultSprintData';
import {
  MainView,
  PhaseType,
  SprintNote,
  SprintReminder,
  SprintTask,
  ToastMessage,
  TrackType,
  UserProfile,
  WorkspaceMode,
} from './types/sprint';
import { playAlertChime } from './utils/audioAlert';
import { downloadAllICS, downloadProjectZipBundle } from './utils/exportUtils';

const STORAGE_PREFIX = 'ai_conf_sprint_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialRoom = (() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '';
  })();

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(
    initialRoom ? 'room' : 'solo'
  );
  const [roomCode, setRoomCode] = useState<string>(initialRoom || 'AICONF-DEC20');
  const [roomInput, setRoomInput] = useState<string>(initialRoom || 'AICONF-DEC20');

  const activeStorageKey =
    workspaceMode === 'room' ? `${STORAGE_PREFIX}_room_${roomCode}` : `${STORAGE_PREFIX}_solo`;

  const [tasks, setTasks] = useState<SprintTask[]>(() =>
    readStorage(`${activeStorageKey}_tasks`, DEFAULT_TASKS)
  );
  const [reminders, setReminders] = useState<SprintReminder[]>(() =>
    readStorage(`${activeStorageKey}_reminders`, DEFAULT_REMINDERS)
  );
  const [notes, setNotes] = useState<SprintNote[]>(() =>
    readStorage(`${activeStorageKey}_notes`, DEFAULT_NOTES)
  );
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    readStorage(`${STORAGE_PREFIX}_profile`, DEFAULT_USER_PROFILE)
  );

  const [mainView, setMainView] = useState<MainView>('dashboard');
  const [trackFilter, setTrackFilter] = useState<'all' | TrackType>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | PhaseType>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const [chimeEnabled, setChimeEnabled] = useState<boolean>(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const channelRef = useRef<BroadcastChannel | null>(null);

  const showToast = useCallback(
    (title: string, message: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  // Sync workspace data when switching between Solo and Room
  useEffect(() => {
    setTasks(readStorage(`${activeStorageKey}_tasks`, DEFAULT_TASKS));
    setReminders(readStorage(`${activeStorageKey}_reminders`, DEFAULT_REMINDERS));
    setNotes(readStorage(`${activeStorageKey}_notes`, DEFAULT_NOTES));
  }, [activeStorageKey]);

  // Persist to localStorage & broadcast to same-room tabs
  useEffect(() => {
    try {
      localStorage.setItem(`${activeStorageKey}_tasks`, JSON.stringify(tasks));
      channelRef.current?.postMessage({ type: 'tasks', payload: tasks });
    } catch {
      // ignore storage quota errors
    }
  }, [activeStorageKey, tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(`${activeStorageKey}_reminders`, JSON.stringify(reminders));
      channelRef.current?.postMessage({ type: 'reminders', payload: reminders });
    } catch {
      // ignore
    }
  }, [activeStorageKey, reminders]);

  useEffect(() => {
    try {
      localStorage.setItem(`${activeStorageKey}_notes`, JSON.stringify(notes));
      channelRef.current?.postMessage({ type: 'notes', payload: notes });
    } catch {
      // ignore
    }
  }, [activeStorageKey, notes]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}_profile`, JSON.stringify(userProfile));
    } catch {
      // ignore
    }
  }, [userProfile]);

  // Multi-tab BroadcastChannel sync for Room mode
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(activeStorageKey);
    channelRef.current = channel;
    channel.onmessage = (event) => {
      if (!event.data) return;
      if (event.data.type === 'tasks') setTasks(event.data.payload);
      if (event.data.type === 'reminders') setReminders(event.data.payload);
      if (event.data.type === 'notes') setNotes(event.data.payload);
    };
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [activeStorageKey]);

  // Scheduled reminder checker (every 15 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const todayStr = now.toISOString().slice(0, 10);
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      setReminders((prev) => {
        let changed = false;
        const next = prev.map((rem) => {
          if (!rem.active) return rem;
          const dateMatches = rem.repeatDaily || rem.date === todayStr;
          if (dateMatches && rem.time === hhmm && rem.lastTriggeredDate !== todayStr) {
            changed = true;
            if (chimeEnabled) playAlertChime();
            showToast('Sprint Reminder', rem.title, 'info');
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
              try {
                new Notification('AI Conference Sprint Reminder', { body: rem.title });
              } catch {
                // ignore notification errors in sandbox
              }
            }
            return { ...rem, lastTriggeredDate: todayStr };
          }
          return rem;
        });
        return changed ? next : prev;
      });
    };

    const timer = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(timer);
  }, [chimeEnabled, showToast]);

  // Handlers
  const handleSaveTask = (
    data: Omit<SprintTask, 'id' | 'completed'>,
    editId?: string
  ) => {
    if (editId) {
      setTasks((prev) =>
        prev.map((t) => (t.id === editId ? { ...t, ...data } : t))
      );
      showToast('Milestone Updated', 'Saved task details.');
    } else {
      const newTask: SprintTask = {
        id: `t_${Date.now()}`,
        ...data,
        completed: false,
      };
      setTasks((prev) => [newTask, ...prev]);
      showToast('Milestone Added', `Added to ${data.track.toUpperCase()} track.`);
    }
  };

  const handleToggleComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextDone = !t.completed;
        return {
          ...t,
          completed: nextDone,
          completedBy: nextDone ? userProfile.name : undefined,
          completedAt: nextDone ? new Date().toISOString() : undefined,
        };
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast('Milestone Removed', 'Removed milestone from workspace.', 'info');
  };

  const handleAddReminder = (rem: Omit<SprintReminder, 'id' | 'active'>) => {
    const item: SprintReminder = {
      id: `r_${Date.now()}`,
      ...rem,
      active: true,
    };
    setReminders((prev) => [item, ...prev]);
    showToast('Reminder Scheduled', `${rem.title} at ${rem.time}.`);
  };

  const handleToggleReminderActive = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      showToast(
        'Notifications Unavailable',
        'Browser notifications are not supported in this frame.',
        'warning'
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      const granted = perm === 'granted';
      setNotificationsEnabled(granted);
      showToast(
        granted ? 'Alerts Enabled' : 'Alerts Blocked',
        granted
          ? 'Desktop alerts will appear for scheduled reminders.'
          : 'Enable notifications in browser settings to receive desktop popups.',
        granted ? 'success' : 'warning'
      );
    } catch {
      showToast('Notification Prompt Blocked', 'Using in-app toast and chime alerts.', 'info');
    }
  };

  const handleTestAlert = () => {
    if (chimeEnabled) playAlertChime();
    showToast(
      'Test Sprint Alert',
      'Countdown & reminder alerts are active for Dec 20.',
      'info'
    );
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification('AI Conference Sprint Check', {
          body: 'Paper & Speaker track alerts are working.',
        });
      } catch {
        // ignore
      }
    }
  };

  const handleAddNote = (content: string) => {
    const newNote: SprintNote = {
      id: `n_${Date.now()}`,
      author: userProfile.name,
      role: userProfile.role,
      content,
      createdAt: new Date().toISOString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    showToast('Note Added', 'Saved operational note to workspace.');
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleaned) return;
    setRoomCode(cleaned);
    setRoomInput(cleaned);
    setWorkspaceMode('room');
    showToast('Joined Shared Room', `Synced with room ${cleaned}.`, 'info');
  };

  const handleCopyRoomInvite = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
      roomCode
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Invite Link Copied', `Share room ${roomCode} link with co-authors.`);
    } catch {
      showToast('Room Code Ready', `Share room code: ${roomCode}`, 'info');
    }
  };

  const handleResetDefaults = () => {
    setTasks(DEFAULT_TASKS);
    setReminders(DEFAULT_REMINDERS);
    setNotes(DEFAULT_NOTES);
    setTrackFilter('all');
    setPhaseFilter('all');
    setAssigneeFilter('all');
    showToast('Workspace Reset', 'Restored all 17 default milestones and reminders.', 'info');
  };

  const navItems: { id: MainView; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Sprint Overview', icon: LayoutDashboard },
    { id: 'milestones', label: 'Milestones', icon: ListChecks },
    { id: 'reminders', label: 'Reminders & Notes', icon: Bell },
    { id: 'lockscreen', label: 'Lock Screen Studio', icon: Smartphone },
  ];

  const handleNavClick = (view: MainView) => {
    setMainView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-800 bg-slate-950/80 p-5 justify-between">
        <div className="space-y-8">
          <div className="px-2">
            <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap">
              AI Conf Sprint
            </span>
          </div>

          <nav className="space-y-1" aria-label="Workspace Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = mainView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-800/90 text-slate-50'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Workspace Sync Mode */}
          <div className="pt-6 border-t border-slate-800/80 space-y-3">
            <div className="text-xs font-medium text-slate-400 px-1">Workspace Mode</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setWorkspaceMode('solo')}
                className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                  workspaceMode === 'solo'
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Solo
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode('room')}
                className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                  workspaceMode === 'room'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Team Room
              </button>
            </div>

            {workspaceMode === 'room' && (
              <form onSubmit={handleJoinRoom} className="space-y-2">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value)}
                    placeholder="ROOM CODE"
                    aria-label="Room code"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 shrink-0"
                  >
                    Join
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRoomInvite}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  Copy Room Invite
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Export & Profile */}
        <div className="space-y-2 pt-6 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              downloadProjectZipBundle(tasks, reminders, notes);
              showToast('Bundle Exported', 'Downloaded .ics, JSON backup, and Markdown report.');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
          >
            <FileArchive className="w-4 h-4 shrink-0" />
            <span>Export .ZIP Bundle</span>
          </button>

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-slate-900 transition-colors"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="w-full flex items-center gap-3 p-2.5 mt-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-left transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-cyan-300 shrink-0">
              {workspaceMode === 'room' ? (
                <Users className="w-4 h-4" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-100 truncate">
                {userProfile.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {userProfile.role}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1-2 primary actions on right */}
        <header className="h-16 border-b border-slate-800 bg-slate-950/70 backdrop-blur-sm sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-400 hidden sm:inline">International AI Conference</span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-100 truncate">
                {navItems.find((n) => n.id === mainView)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                downloadAllICS(tasks, reminders);
                showToast('Calendar Exported', 'Downloaded AI-Conference-Dec20-Sprint.ics.');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export .ICS</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMainView('milestones');
                setShowTaskForm(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Milestone</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-800 bg-slate-950 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = mainView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    active
                      ? 'bg-slate-800 text-slate-50'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setProfileModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
              >
                Profile: {userProfile.name}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadProjectZipBundle(tasks, reminders, notes);
                  showToast('Bundle Exported', 'Downloaded .ZIP sprint backup.');
                }}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
              >
                Export .ZIP
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-rose-300"
              >
                Reset Defaults
              </button>
            </div>
          </div>
        )}

        {/* Viewport Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-8">
          {mainView === 'dashboard' && (
            <>
              <CountdownBanner
                tasks={tasks}
                activePhaseFilter={phaseFilter}
                onSelectPhase={(p) => setPhaseFilter(p)}
              />

              <MilestoneTracker
                tasks={tasks}
                trackFilter={trackFilter}
                phaseFilter={phaseFilter}
                assigneeFilter={assigneeFilter}
                currentUserName={userProfile.name}
                showForm={showTaskForm}
                onOpenForm={() => setShowTaskForm(true)}
                onCloseForm={() => setShowTaskForm(false)}
                onTrackFilterChange={setTrackFilter}
                onPhaseFilterChange={setPhaseFilter}
                onAssigneeFilterChange={setAssigneeFilter}
                onSaveTask={handleSaveTask}
                onToggleComplete={handleToggleComplete}
                onDeleteTask={handleDeleteTask}
                onNotify={(title, msg) => showToast(title, msg)}
              />

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                <RemindersPanel
                  reminders={reminders}
                  chimeEnabled={chimeEnabled}
                  notificationsEnabled={notificationsEnabled}
                  onToggleChime={() => setChimeEnabled((v) => !v)}
                  onRequestNotifications={handleRequestNotifications}
                  onTestAlert={handleTestAlert}
                  onAddReminder={handleAddReminder}
                  onToggleReminderActive={handleToggleReminderActive}
                  onDeleteReminder={handleDeleteReminder}
                />

                <SprintNotesPanel
                  notes={notes}
                  userProfile={userProfile}
                  onAddNote={handleAddNote}
                  onDeleteNote={handleDeleteNote}
                />
              </div>
            </>
          )}

          {mainView === 'milestones' && (
            <MilestoneTracker
              tasks={tasks}
              trackFilter={trackFilter}
              phaseFilter={phaseFilter}
              assigneeFilter={assigneeFilter}
              currentUserName={userProfile.name}
              showForm={showTaskForm}
              onOpenForm={() => setShowTaskForm(true)}
              onCloseForm={() => setShowTaskForm(false)}
              onTrackFilterChange={setTrackFilter}
              onPhaseFilterChange={setPhaseFilter}
              onAssigneeFilterChange={setAssigneeFilter}
              onSaveTask={handleSaveTask}
              onToggleComplete={handleToggleComplete}
              onDeleteTask={handleDeleteTask}
              onNotify={(title, msg) => showToast(title, msg)}
            />
          )}

          {mainView === 'reminders' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <RemindersPanel
                reminders={reminders}
                chimeEnabled={chimeEnabled}
                notificationsEnabled={notificationsEnabled}
                onToggleChime={() => setChimeEnabled((v) => !v)}
                onRequestNotifications={handleRequestNotifications}
                onTestAlert={handleTestAlert}
                onAddReminder={handleAddReminder}
                onToggleReminderActive={handleToggleReminderActive}
                onDeleteReminder={handleDeleteReminder}
              />

              <SprintNotesPanel
                notes={notes}
                userProfile={userProfile}
                onAddNote={handleAddNote}
                onDeleteNote={handleDeleteNote}
              />
            </div>
          )}

          {mainView === 'lockscreen' && (
            <LockScreenStudio
              tasks={tasks}
              onNotify={(title, msg) => showToast(title, msg)}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ProfileModal
        isOpen={profileModalOpen}
        profile={userProfile}
        onClose={() => setProfileModalOpen(false)}
        onSave={(nextProfile) => {
          setUserProfile(nextProfile);
          showToast('Profile Saved', `Active identity: ${nextProfile.name}.`);
        }}
      />

      <ResetModal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleResetDefaults}
      />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto bg-slate-900 border border-slate-700 rounded-xl p-3.5 shadow-xl flex items-start gap-3"
            >
              <CheckCircle2
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  toast.variant === 'warning'
                    ? 'text-amber-400'
                    : toast.variant === 'info'
                    ? 'text-cyan-400'
                    : 'text-emerald-400'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-100">{toast.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">{toast.message}</div>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Dismiss alert"
                className="text-slate-500 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
