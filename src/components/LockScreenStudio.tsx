import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { CONFERENCE_DEADLINE_ISO } from '../data/defaultSprintData';
import { LockScreenConfig, LockScreenTheme, SprintTask } from '../types/sprint';
import { formatShortDate } from '../utils/exportUtils';

interface LockScreenStudioProps {
  tasks: SprintTask[];
  onNotify: (title: string, message: string) => void;
}

const THEME_PALETTES: Record<
  LockScreenTheme,
  {
    name: string;
    bgTop: string;
    bgBottom: string;
    cardBg: string;
    border: string;
    title: string;
    muted: string;
    accent: string;
    accentSecondary: string;
  }
> = {
  midnight: {
    name: 'Midnight Slate',
    bgTop: '#090d16',
    bgBottom: '#111827',
    cardBg: 'rgba(15, 23, 42, 0.85)',
    border: '#1e293b',
    title: '#f8fafc',
    muted: '#94a3b8',
    accent: '#22d3ee',
    accentSecondary: '#818cf8',
  },
  obsidian: {
    name: 'Obsidian Mono',
    bgTop: '#050507',
    bgBottom: '#121318',
    cardBg: 'rgba(20, 22, 29, 0.9)',
    border: '#27272a',
    title: '#fafafa',
    muted: '#a1a1aa',
    accent: '#34d399',
    accentSecondary: '#cbd5e1',
  },
  cobalt: {
    name: 'Deep Cobalt',
    bgTop: '#071126',
    bgBottom: '#0f2147',
    cardBg: 'rgba(11, 27, 61, 0.88)',
    border: '#1e3a8a',
    title: '#f0f9ff',
    muted: '#93c5fd',
    accent: '#38bdf8',
    accentSecondary: '#a5b4fc',
  },
  ivory: {
    name: 'Academic Ivory',
    bgTop: '#f8fafc',
    bgBottom: '#e2e8f0',
    cardBg: 'rgba(255, 255, 255, 0.92)',
    border: '#cbd5e1',
    title: '#0f172a',
    muted: '#475569',
    accent: '#0284c7',
    accentSecondary: '#4f46e5',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line}...`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function LockScreenStudio({ tasks, onNotify }: LockScreenStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [config, setConfig] = useState<LockScreenConfig>({
    theme: 'midnight',
    headline: 'International AI Conference',
    subline: 'Dec 20 Sprint · 48h Safety Buffer',
    showCountdown: true,
    showNextMilestones: true,
    showTrackBars: true,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    const p = THEME_PALETTES[config.theme];

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, p.bgTop);
    grad.addColorStop(1, p.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle geometric grid
    ctx.strokeStyle = p.border;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    for (let x = 90; x < W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Reserve top space for phone OS clock (y: 0..420)
    let cursorY = 460;

    // Header
    ctx.fillStyle = p.accent;
    ctx.font = '600 30px "JetBrains Mono", monospace';
    ctx.fillText('DEC 20, 2026 TARGET', 84, cursorY);
    cursorY += 62;

    ctx.fillStyle = p.title;
    ctx.font = '700 62px "Plus Jakarta Sans", sans-serif';
    cursorY = wrapCanvasText(ctx, config.headline || 'AI Conference Sprint', 84, cursorY, W - 168, 76, 2);

    ctx.fillStyle = p.muted;
    ctx.font = '500 32px "DM Sans", sans-serif';
    ctx.fillText(config.subline || 'Paper & Speaker Leadership', 84, cursorY + 8);
    cursorY += 86;

    // Countdown Card
    if (config.showCountdown) {
      const diffMs = Math.max(0, new Date(CONFERENCE_DEADLINE_ISO).getTime() - Date.now());
      const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hoursLeft = Math.floor((diffMs / (1000 * 60 * 60)) % 24);

      ctx.fillStyle = p.cardBg;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(84, cursorY, W - 168, 220, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.muted;
      ctx.font = '500 28px "DM Sans", sans-serif';
      ctx.fillText('TIME TO DEADLINE', 124, cursorY + 62);

      ctx.fillStyle = p.title;
      ctx.font = '700 84px "JetBrains Mono", monospace';
      ctx.fillText(`${daysLeft}d ${String(hoursLeft).padStart(2, '0')}h`, 124, cursorY + 162);

      cursorY += 264;
    }

    // Track Bars Card
    if (config.showTrackBars) {
      const paperTasks = tasks.filter((t) => t.track === 'paper');
      const paperDone = paperTasks.filter((t) => t.completed).length;
      const paperPct = paperTasks.length ? Math.round((paperDone / paperTasks.length) * 100) : 0;

      const speakerTasks = tasks.filter((t) => t.track === 'speaker');
      const speakerDone = speakerTasks.filter((t) => t.completed).length;
      const speakerPct = speakerTasks.length
        ? Math.round((speakerDone / speakerTasks.length) * 100)
        : 0;

      ctx.fillStyle = p.cardBg;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(84, cursorY, W - 168, 250, 24);
      ctx.fill();
      ctx.stroke();

      // Paper bar
      ctx.fillStyle = p.title;
      ctx.font = '600 30px "DM Sans", sans-serif';
      ctx.fillText('Paper Submission Track', 124, cursorY + 66);
      ctx.fillStyle = p.muted;
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.fillText(`${paperDone}/${paperTasks.length} (${paperPct}%)`, W - 320, cursorY + 66);

      ctx.fillStyle = p.border;
      ctx.beginPath();
      ctx.roundRect(124, cursorY + 86, W - 248, 18, 9);
      ctx.fill();

      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.roundRect(124, cursorY + 86, Math.max(18, ((W - 248) * paperPct) / 100), 18, 9);
      ctx.fill();

      // Speaker bar
      ctx.fillStyle = p.title;
      ctx.font = '600 30px "DM Sans", sans-serif';
      ctx.fillText('Speaker Track Leadership', 124, cursorY + 168);
      ctx.fillStyle = p.muted;
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.fillText(`${speakerDone}/${speakerTasks.length} (${speakerPct}%)`, W - 320, cursorY + 168);

      ctx.fillStyle = p.border;
      ctx.beginPath();
      ctx.roundRect(124, cursorY + 188, W - 248, 18, 9);
      ctx.fill();

      ctx.fillStyle = p.accentSecondary;
      ctx.beginPath();
      ctx.roundRect(124, cursorY + 188, Math.max(18, ((W - 248) * speakerPct) / 100), 18, 9);
      ctx.fill();

      cursorY += 294;
    }

    // Next Pending Milestones
    if (config.showNextMilestones) {
      const pending = tasks.filter((t) => !t.completed).slice(0, 4);

      ctx.fillStyle = p.cardBg;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(84, cursorY, W - 168, 520, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.accent;
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.fillText('NEXT MILESTONES', 124, cursorY + 62);

      let itemY = cursorY + 118;
      if (pending.length === 0) {
        ctx.fillStyle = p.title;
        ctx.font = '600 34px "DM Sans", sans-serif';
        ctx.fillText('All milestones complete. Ready for conference!', 124, itemY);
      } else {
        pending.forEach((task) => {
          ctx.fillStyle = task.track === 'paper' ? p.accent : p.accentSecondary;
          ctx.font = '600 24px "JetBrains Mono", monospace';
          ctx.fillText(
            `${task.track === 'paper' ? 'PAPER' : 'SPEAKER'} · DUE ${formatShortDate(task.due).toUpperCase()}`,
            124,
            itemY
          );

          ctx.fillStyle = p.title;
          ctx.font = '500 30px "DM Sans", sans-serif';
          const nextY = wrapCanvasText(ctx, task.title, 124, itemY + 38, W - 248, 36, 1);
          itemY = nextY + 26;
        });
      }
    }
  }, [config, tasks]);

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'ai-conference-lockscreen.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify('Lock Screen Downloaded', 'Saved 1080×1920 PNG wallpaper.');
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls */}
      <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="pb-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-slate-50">Lock Screen Wallpaper Studio</h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate a high-resolution 1080×1920 phone lock screen summarizing your live countdown and next milestones.
          </p>
        </div>

        {/* Theme Selector */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-2.5">
            Color Theme
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(Object.keys(THEME_PALETTES) as LockScreenTheme[]).map((themeKey) => {
              const palette = THEME_PALETTES[themeKey];
              const active = config.theme === themeKey;
              return (
                <button
                  key={themeKey}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, theme: themeKey }))}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-slate-800 border-cyan-400 text-slate-50'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div
                    className="w-full h-5 rounded mb-2 border border-white/10"
                    style={{
                      background: `linear-gradient(90deg, ${palette.bgTop}, ${palette.accent})`,
                    }}
                  />
                  <div className="text-xs font-medium truncate">{palette.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Copy Customization */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Headline
            </label>
            <input
              type="text"
              value={config.headline}
              onChange={(e) => setConfig((prev) => ({ ...prev, headline: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Subtitle
            </label>
            <input
              type="text"
              value={config.subline}
              onChange={(e) => setConfig((prev) => ({ ...prev, subline: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Toggle Modules */}
        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <span className="block text-xs font-medium text-slate-300">Visible Widgets</span>
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showCountdown}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, showCountdown: e.target.checked }))
              }
              className="rounded border-slate-700 bg-slate-950 text-cyan-500"
            />
            Show Dec 20 countdown card
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showTrackBars}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, showTrackBars: e.target.checked }))
              }
              className="rounded border-slate-700 bg-slate-950 text-cyan-500"
            />
            Show Paper &amp; Speaker track progress bars
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showNextMilestones}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, showNextMilestones: e.target.checked }))
              }
              className="rounded border-slate-700 bg-slate-950 text-cyan-500"
            />
            Show next 4 pending milestones
          </label>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleDownloadPNG}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 text-sm font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Download 1080×1920 PNG
          </button>
        </div>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-xl p-6 flex flex-col items-center">
        <div className="text-xs font-medium text-slate-400 mb-3 self-start">
          Live Device Preview (9:16)
        </div>
        <div className="w-full max-w-[290px] aspect-[9/16] rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-lg">
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain block"
          />
        </div>
      </div>
    </section>
  );
}
