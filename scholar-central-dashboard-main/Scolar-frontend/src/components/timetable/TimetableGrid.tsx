import React, { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { Slot } from '@/services/queries';
import { DAYS } from '@/lib/format';

const PALETTE = [
  'bg-indigo-50 border-indigo-200 text-indigo-900', 'bg-emerald-50 border-emerald-200 text-emerald-900',
  'bg-sky-50 border-sky-200 text-sky-900', 'bg-amber-50 border-amber-200 text-amber-900',
  'bg-rose-50 border-rose-200 text-rose-900', 'bg-violet-50 border-violet-200 text-violet-900',
];
const tone = (subject: string) => PALETTE[[...subject].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];
const hm = (t: string) => t.slice(0, 5);

interface Props {
  slots: Slot[];
  /** What to show as the second line of a cell. */
  second: 'teacher' | 'class';
  onSlot?: (s: Slot) => void;
  onEmpty?: (day: number, start: string, end: string) => void;
}

const TimetableGrid: React.FC<Props> = ({ slots, second, onSlot, onEmpty }) => {
  const days = useMemo(() => {
    const used = new Set(slots.map((s) => s.dayOfWeek));
    return [1, 2, 3, 4, 5, 6].filter((d) => d <= 5 || used.has(d));
  }, [slots]);
  const rows = useMemo(() => {
    const m = new Map<string, { start: string; end: string }>();
    slots.forEach((s) => m.set(`${hm(s.startTime)}-${hm(s.endTime)}`, { start: hm(s.startTime), end: hm(s.endTime) }));
    return [...m.values()].sort((a, b) => a.start.localeCompare(b.start));
  }, [slots]);
  const todayDow = ((new Date().getDay() + 6) % 7) + 1;

  if (!rows.length && !onEmpty) return <p className="py-10 text-center text-sm text-slate-400">No timetable has been set up yet.</p>;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[640px] grid gap-2" style={{ gridTemplateColumns: `90px repeat(${days.length}, minmax(0, 1fr))` }}>
        <div />
        {days.map((d) => (
          <div key={d} className={`rounded-lg py-2 text-center text-sm font-semibold ${d === todayDow ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-600'}`}>{DAYS[d - 1]}</div>
        ))}
        {rows.map((r, ri) => (
          <React.Fragment key={`${r.start}-${r.end}`}>
            <div className="flex flex-col justify-center text-xs text-slate-500"><b className="text-slate-700">{r.start}</b>{r.end}</div>
            {days.map((d, di) => {
              const s = slots.find((x) => x.dayOfWeek === d && hm(x.startTime) === r.start && hm(x.endTime) === r.end);
              return s ? (
                <button key={d} type="button" disabled={!onSlot} onClick={() => onSlot?.(s)} style={{ animationDelay: `${(ri * days.length + di) * 25}ms` }}
                  className={`animate-scale-in rounded-lg border p-2 text-left text-xs transition-shadow ${tone(s.subject)} ${onSlot ? 'hover:shadow-md cursor-pointer' : 'cursor-default'}`}>
                  <p className="font-semibold text-sm leading-tight">{s.subject}</p>
                  <p className="opacity-75 mt-0.5">{second === 'teacher' ? s.teacher?.name ?? 'Teacher TBA' : s.classInfo?.name}</p>
                  {s.room && <p className="opacity-60">{s.room}</p>}
                </button>
              ) : (
                <button key={d} type="button" disabled={!onEmpty} onClick={() => onEmpty?.(d, r.start, r.end)}
                  className={`rounded-lg border border-dashed border-slate-200 min-h-[56px] flex items-center justify-center text-slate-300 ${onEmpty ? 'hover:border-indigo-300 hover:text-indigo-400' : ''}`}>
                  {onEmpty && <Plus size={16} />}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default TimetableGrid;
