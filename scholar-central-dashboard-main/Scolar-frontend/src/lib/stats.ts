import { letterGrade } from '@/services/queries';

export const pct = (g: { marks: number; maxMarks: number }) => (Number(g.marks) / Number(g.maxMarks)) * 100;

/** Last `days` days, oldest first: { day: 'Mon', pct: 0-100 | null, present, total }. */
export const attendanceTrend = (rows: { date: string; status: string }[], days = 7) => {
  const out: { day: string; pct: number | null; present: number; total: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().split('T')[0];
    const day = rows.filter((r) => r.date === key);
    const present = day.filter((r) => r.status !== 'Absent').length;
    out.push({ day: d.toLocaleDateString(undefined, { weekday: 'short' }), pct: day.length ? Math.round((present / day.length) * 100) : null, present, total: day.length });
  }
  return out;
};

export const bySubject = (grades: { subject: string; marks: number; maxMarks: number }[]) => {
  const m = new Map<string, number[]>();
  grades.forEach((g) => m.set(g.subject, [...(m.get(g.subject) ?? []), pct(g)]));
  return [...m.entries()].map(([subject, v]) => ({ subject, avg: Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 }));
};

const BUCKETS: [string, string][] = [['A', '#10B981'], ['B', '#6366F1'], ['C', '#0EA5E9'], ['D', '#F59E0B'], ['F', '#EF4444']];
export const gradeDistribution = (grades: { marks: number; maxMarks: number }[]) =>
  BUCKETS.map(([b, color]) => ({ name: b, color, value: grades.filter((g) => letterGrade(pct(g)).startsWith(b)).length })).filter((x) => x.value > 0);

export const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
