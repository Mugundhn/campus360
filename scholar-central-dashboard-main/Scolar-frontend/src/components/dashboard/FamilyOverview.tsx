import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarOff, ClipboardCheck, GraduationCap, Megaphone, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAttendanceRange, useGrades, useMyStudents, useNotices, useNotifications, letterGrade } from '@/services/queries';
import StatCard from './AnimatedStatCard';
import Panel, { Empty } from './Panel';
import { Bars, Gauge } from './charts';
import { attendanceTrend, average, bySubject, pct } from '@/lib/stats';
import { iconFor, timeAgo } from '@/components/notifications/NotificationBell';

/** Animated results/attendance overview for a student or a parent's children. */
const FamilyOverview: React.FC<{ role: 'Student' | 'Parent' }> = ({ role }) => {
  const nav = useNavigate();
  const { data: kids = [], isLoading } = useMyStudents();
  const [kidId, setKidId] = useState<number | undefined>();
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);
  const kid = kids.find((k) => k.id === kidId);

  const { data: grades = [] } = useGrades(kidId);
  const { data: att = [] } = useAttendanceRange(30);
  const { data: alerts = [] } = useNotifications(5);
  const { data: notices = [] } = useNotices();

  const mineAtt = useMemo(() => att.filter((a) => a.studentId === kidId), [att, kidId]);
  const trend = useMemo(() => attendanceTrend(mineAtt, 7), [mineAtt]);
  const present = mineAtt.filter((a) => a.status !== 'Absent').length;
  const attPct = mineAtt.length ? (present / mineAtt.length) * 100 : null;
  const avg = grades.length ? average(grades.map(pct)) : null;
  const subj = useMemo(() => bySubject(grades), [grades]);
  const unread = alerts.filter((a) => !a.isRead).length;
  const audience = role === 'Parent' ? 'Parents' : 'Students';
  const feed = notices.filter((n) => n.isPublished && (n.targetAudience === 'All' || n.targetAudience === audience)).slice(0, 3);
  const base = role === 'Parent' ? '/parent' : '/student';

  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid) return <Empty text="No student record is linked to this account yet." />;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3 animate-fade-in">
        {kids.length > 1 ? (
          <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>
            {kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        ) : <span className="font-medium text-slate-700">{kid.name}</span>}
        <span className="text-sm text-slate-500">{kid.className || 'No class'} · Roll {kid.rollNumber}</span>
        <div className="ml-auto flex gap-2">
          <Button size="sm" onClick={() => nav(`${base}/leave`)}><CalendarOff size={14} className="mr-1" />Apply for leave</Button>
          <Button size="sm" variant="outline" onClick={() => nav(role === 'Parent' ? '/parent/results' : '/student/exams')}>All results</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard index={0} label="Average score" value={avg == null ? null : Math.round(avg * 10) / 10} decimals={1} suffix="%" icon={<GraduationCap size={22} />} tone="indigo" hint={avg == null ? 'No results yet' : `Grade ${letterGrade(avg)}`} />
        <StatCard index={1} label="Attendance (30 days)" value={attPct == null ? null : Math.round(attPct)} suffix="%" icon={<Percent size={22} />} tone="emerald" hint={`${mineAtt.length} days recorded`} spark={trend.map((t) => t.pct)} />
        <StatCard index={2} label="Results recorded" value={grades.length} icon={<ClipboardCheck size={22} />} tone="sky" hint={`${subj.length} subjects`} />
        <StatCard index={3} label="Unread alerts" value={unread} icon={<Bell size={22} />} tone={unread ? 'rose' : 'emerald'} hint={unread ? 'See notifications' : 'All caught up'} onClick={() => nav(`${base}/notifications`)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Panel className="lg:col-span-2" index={0} title="Marks by subject" subtitle="Average percentage">
          {subj.length ? <Bars data={subj} xKey="subject" yKey="avg" unit="%" color="#6366F1" domain={[0, 100]} height={250} /> : <Empty text="No results recorded yet." />}
        </Panel>
        <Panel index={1} title="Attendance" subtitle="Last 30 days">
          {attPct == null ? <Empty text="No attendance recorded yet." /> : <Gauge value={Math.round(attPct)} label="present" color={attPct >= 85 ? '#10B981' : attPct >= 70 ? '#F59E0B' : '#EF4444'} height={230} />}
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel index={2} title="Recent alerts" action={<Button size="sm" variant="ghost" onClick={() => nav(`${base}/notifications`)}>View all</Button>}>
          <ul className="space-y-3">
            {alerts.map((a) => (
              <li key={a.id} className="flex gap-2 text-sm"><div className="mt-0.5">{iconFor(a.type)}</div>
                <div><p className="font-medium text-slate-800">{a.title}</p><p className="text-xs text-slate-400">{timeAgo(a.createdAt)}</p></div></li>))}
            {!alerts.length && <Empty text="No alerts." />}
          </ul>
        </Panel>
        <Panel index={3} title="School announcements">
          <ul className="space-y-3">
            {feed.map((n) => (
              <li key={n.id} className="flex gap-2 text-sm"><Megaphone size={16} className="mt-0.5 shrink-0 text-violet-500" />
                <div><p className="font-medium text-slate-800">{n.title}</p><p className="text-xs text-slate-500 line-clamp-2">{n.description}</p></div></li>))}
            {!feed.length && <Empty text="No announcements." />}
          </ul>
        </Panel>
      </div>
    </>
  );
};

export default FamilyOverview;
