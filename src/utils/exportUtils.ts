import { SprintNote, SprintReminder, SprintTask, TrackType } from '../types/sprint';

interface ICSEventInput {
  uid: string;
  summary: string;
  dateStr: string;
  timeStr: string;
  description: string;
}

function escapeICS(str: string): string {
  return (str || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function getTrackLabel(track: TrackType): string {
  return track === 'paper' ? 'Paper Track' : 'Speaker Track';
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return 'TBD';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function buildICSLines(eventList: ICSEventInput[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AI Conference Sprint Dashboard//Dec 20//EN',
    'CALSCALE:GREGORIAN',
  ];

  eventList.forEach((ev) => {
    const cleanDate = (ev.dateStr || '2026-12-20').replace(/-/g, '');
    const cleanTime = (ev.timeStr || '22:00').replace(':', '') + '00';
    const dtStart = `${cleanDate}T${cleanTime}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}@aiconf2026`,
      'DTSTAMP:20261130T090000Z',
      `DTSTART:${dtStart}`,
      `SUMMARY:${escapeICS(ev.summary)}`,
      `DESCRIPTION:${escapeICS(ev.description)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeICS(ev.summary)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function generateFullICSString(tasks: SprintTask[], reminders: SprintReminder[]): string {
  const events: ICSEventInput[] = [
    {
      uid: 'conf-main',
      summary: 'International AI Conference Deadline (Dec 20)',
      dateStr: '2026-12-20',
      timeStr: '22:00',
      description: 'Paper submission and speaker track target deadline.',
    },
  ];

  reminders.forEach((r) => {
    events.push({
      uid: `rem-${r.id}`,
      summary: `Reminder: ${r.title}`,
      dateStr: r.date,
      timeStr: r.time,
      description: r.repeatDaily ? 'Daily accountability check-in' : 'Scheduled sprint reminder',
    });
  });

  tasks.forEach((t) => {
    if (t.due) {
      const trackName = getTrackLabel(t.track);
      events.push({
        uid: `task-${t.id}`,
        summary: `[${trackName}] ${t.title}`,
        dateStr: t.due,
        timeStr: t.time || '22:00',
        description: `Phase ${t.phase} · Assignee: ${t.assignee || 'Track Lead'} · Status: ${
          t.completed ? 'Completed' : 'Pending'
        }`,
      });
    }
  });

  return buildICSLines(events);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSingleTaskICS(task: SprintTask): void {
  const trackName = getTrackLabel(task.track);
  const ics = buildICSLines([
    {
      uid: `task-${task.id}`,
      summary: `[${trackName}] ${task.title}`,
      dateStr: task.due || '2026-12-20',
      timeStr: task.time || '22:00',
      description: `Phase ${task.phase} · Assignee: ${task.assignee || 'Track Lead'}`,
    },
  ]);
  downloadBlob(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), `Milestone-${task.id}.ics`);
}

export function downloadAllICS(tasks: SprintTask[], reminders: SprintReminder[]): void {
  const ics = generateFullICSString(tasks, reminders);
  downloadBlob(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), 'AI-Conference-Dec20-Sprint.ics');
}

interface ZipEntry {
  name: string;
  content: string | Uint8Array;
}

export function createZipBlob(files: ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[i] = c;
  }

  function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = typeof file.content === 'string' ? encoder.encode(file.content) : file.content;
    const checksum = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new ArrayBuffer(30 + nameBytes.length);
    const lv = new DataView(localHeader);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x599e, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    new Uint8Array(localHeader, 30).set(nameBytes);

    localParts.push(new Uint8Array(localHeader), dataBytes);

    const centralHeader = new ArrayBuffer(46 + nameBytes.length);
    const cv = new DataView(centralHeader);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x599e, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    new Uint8Array(centralHeader, 46).set(nameBytes);

    centralParts.push(new Uint8Array(centralHeader));
    offset += localHeader.byteLength + size;
  });

  const centralDirSize = centralParts.reduce((acc, part) => acc + part.length, 0);

  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...localParts.map((part) => new Uint8Array(part)),
    ...centralParts.map((part) => new Uint8Array(part)),
    new Uint8Array(eocd),
  ];

  return new Blob(blobParts, { type: 'application/zip' });
}

export function downloadProjectZipBundle(
  tasks: SprintTask[],
  reminders: SprintReminder[],
  notes: SprintNote[]
): void {
  const icsContent = generateFullICSString(tasks, reminders);
  const jsonState = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      deadline: '2026-12-20T23:59:59',
      tasks,
      reminders,
      notes,
    },
    null,
    2
  );

  const completedCount = tasks.filter((t) => t.completed).length;
  const pct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const summaryMarkdown = [
    '# International AI Conference Sprint Report (Target: Dec 20, 2026)',
    '',
    `Exported: ${new Date().toISOString()}`,
    `Completion: ${completedCount}/${tasks.length} milestones (${pct}%)`,
    '',
    '## Milestones',
    ...tasks.map(
      (t) =>
        `- [${t.completed ? 'x' : ' '}] [${getTrackLabel(t.track)} | Phase ${t.phase}] ${t.title} (Due ${t.due} ${t.time}, Assignee: ${t.assignee})`
    ),
    '',
    '## Scheduled Reminders',
    ...reminders.map(
      (r) => `- ${r.title} (${r.date} at ${r.time}${r.repeatDaily ? ', Daily' : ''}) [${r.active ? 'Active' : 'Paused'}]`
    ),
    '',
    '## Sprint Notes',
    ...notes.map((n) => `- **${n.author}** (${n.role}): ${n.content}`),
  ].join('\n');

  const readmeContent = [
    '# International AI Conference Sprint Dashboard (Target: Dec 20, 2026)',
    '',
    '## Included Files',
    '- `AI-Conference-Dec20-Sprint.ics` — Calendar file with all milestones and scheduled reminders ready to import into Google Calendar or Apple Calendar.',
    '- `sprint-backup.json` — JSON snapshot of your current tasks, assignees, reminders, and sprint notes.',
    '- `sprint-report.md` — Clean Markdown checklist and notes summary.',
  ].join('\n');

  const zipBlob = createZipBlob([
    { name: 'ai-conference-sprint/AI-Conference-Dec20-Sprint.ics', content: icsContent },
    { name: 'ai-conference-sprint/sprint-backup.json', content: jsonState },
    { name: 'ai-conference-sprint/sprint-report.md', content: summaryMarkdown },
    { name: 'ai-conference-sprint/README.md', content: readmeContent },
  ]);

  downloadBlob(zipBlob, 'ai-conference-sprint-bundle.zip');
}
