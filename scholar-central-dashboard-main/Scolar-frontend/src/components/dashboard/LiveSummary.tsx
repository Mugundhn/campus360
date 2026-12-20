import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { useCounts, useGrades, useMyStudents, useNotices, useStudentAttendance } from '@/services/queries';

const Tile = ({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) => (
  <Card><CardContent className="p-4">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-2xl font-bold">{value}</p>
    {hint && <p className="text-xs text-gray-400">{hint}</p>}
  </CardContent></Card>
);

/** Live numbers from the database for the top of each role dashboard. */
const LiveSummary: React.FC<{ role: 'Admin' | 'Teacher' | 'Student' | 'Parent' }> = ({ role }) => {
  const staff = role === 'Admin' || role === 'Teacher';
  const { data: c } = useCounts();
  const { data: kids = [] } = useMyStudents();
  const kid = !staff ? kids[0] : undefined;
  const { data: grades = [] } = useGrades(kid?.id);
  const { data: att = [] } = useStudentAttendance(kid?.id);
  const { data: notices = [] } = useNotices();

  if (staff) {
    const attPct = c && c.markedToday ? `${Math.round((c.presentToday / c.markedToday) * 100)}%` : 'Not marked';
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Tile label="Students" value={c?.students ?? '…'} />
        <Tile label="Teachers" value={c?.teachers ?? '…'} />
        <Tile label="Today's attendance" value={c ? attPct : '…'} hint={c ? `${c.markedToday} marked` : undefined} />
        <Tile label="Published announcements" value={c?.notices ?? '…'} hint={`${c?.classes ?? 0} classes`} />
      </div>
    );
  }

  const avg = grades.length ? grades.reduce((a, g) => a + (Number(g.marks) / Number(g.maxMarks)) * 100, 0) / grades.length : null;
  const present = att.filter((a) => a.status !== 'Absent').length;
  const latest = notices.find((n) => n.isPublished);
  return (
    <div className="mb-6">
      {kid && <p className="text-sm text-gray-500 mb-2">{kid.name} · {kid.className || 'No class'}{kids.length > 1 ? ` (+${kids.length - 1} more)` : ''}</p>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Tile label="Average score" value={avg === null ? '—' : `${avg.toFixed(1)}%`} hint={`${grades.length} results`} />
        <Tile label="Attendance" value={att.length ? `${Math.round((present / att.length) * 100)}%` : '—'} hint={`${att.length} days recorded`} />
        <Tile label="Latest announcement" value={<span className="text-base font-medium">{latest?.title ?? 'None'}</span>} />
      </div>
    </div>
  );
};

export default LiveSummary;
