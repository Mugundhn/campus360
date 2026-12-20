import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import TeacherSidebar from '@/components/teacher/TeacherSidebar';
import Navbar from '@/components/ui/Navbar';
import { Button } from '@/components/ui/button';
import { BookOpen, CalendarCheck, CalendarOff, FlaskConical, GraduationCap, Megaphone, Users } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import { useAttendanceRange, useBookings, useClasses, useGrades, useLeaves, useMyTeacher, useNotices, useStudents } from '@/services/queries';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';
import { Bars, TrendArea } from '@/components/dashboard/charts';
import { attendanceTrend, bySubject, greeting } from '@/lib/stats';

const today = () => new Date().toISOString().split('T')[0];

const TeacherDashboard = () => {
  const { user } = useAuth();
  const nav = useNavigate();
  const { data: teacher } = useMyTeacher(user?.id ? String(user.id) : undefined);
  const { data: classes = [] } = useClasses();
  const { data: students = [] } = useStudents();
  const { data: att = [] } = useAttendanceRange(7);
  const { data: grades = [] } = useGrades();
  const { data: leaves = [] } = useLeaves();
  const { data: bookings = [] } = useBookings();
  const { data: notices = [] } = useNotices();

  const mine = classes.filter((c) => c.teacherId && c.teacherId === teacher?.id);
  const myClassIds = new Set(mine.map((c) => c.id));
  const myStudents = students.filter((s) => s.classId && myClassIds.has(s.classId));
  const scopeStudents = mine.length ? myStudents : students;
  const scopeIds = new Set(scopeStudents.map((s) => s.id));
  const scopedAtt = att.filter((a) => scopeIds.has(a.studentId));
  const trend = useMemo(() => attendanceTrend(scopedAtt, 7), [scopedAtt]);
  const todayRow = trend[trend.length - 1];
  const myGrades = grades.filter((g) => (teacher ? g.teacherId === teacher.id : true));
  const subj = useMemo(() => bySubject(myGrades), [myGrades]);
  const pending = leaves.filter((l) => l.status === 'Pending' && scopeIds.has(l.studentId));
  const upcoming = bookings.filter((b) => b.status === 'Scheduled' && b.bookingDate >= today() && b.bookedBy === String(user?.id)).slice(0, 4);
  const recent = notices.filter((n) => n.isPublished).slice(0, 3);
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Navbar title="Teacher Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-fade-up">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{greeting()}, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'there'}</span></h1>
                <p className="text-slate-500">{dateLabel}{teacher?.subject ? ` · ${teacher.subject}` : ''}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => nav('/teacher/attendance')}>Mark attendance</Button>
                <Button size="sm" variant="outline" onClick={() => nav('/teacher/exams')}>Add results</Button>
                <Button size="sm" variant="outline" onClick={() => nav('/teacher/labs')}>Book a lab</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              <StatCard index={0} label="My classes" value={mine.length} icon={<BookOpen size={22} />} tone="indigo" hint={mine.map((c) => c.name).join(', ') || 'No class assigned yet'} />
              <StatCard index={1} label="Students" value={scopeStudents.length} icon={<GraduationCap size={22} />} tone="sky" hint={mine.length ? 'In my classes' : 'All students'} />
              <StatCard index={2} label="Present today" value={todayRow?.pct ?? null} suffix="%" icon={<CalendarCheck size={22} />} tone="emerald" emptyText="Not marked" hint={todayRow?.total ? `${todayRow.present}/${todayRow.total}` : undefined} spark={trend.map((t) => t.pct)} onClick={() => nav('/teacher/attendance')} />
              <StatCard index={3} label="Pending leave" value={pending.length} icon={<CalendarOff size={22} />} tone={pending.length ? 'amber' : 'emerald'} hint={pending.length ? 'Needs your review' : 'All caught up'} onClick={() => nav('/teacher/leave')} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <Panel className="lg:col-span-2" index={0} title="Attendance — last 7 days" subtitle={mine.length ? 'My classes' : 'All students'}>
                {trend.some((t) => t.pct != null) ? <TrendArea data={trend} xKey="day" yKey="pct" unit="%" color="#10B981" /> : <Empty text="No attendance recorded this week yet." />}
              </Panel>
              <Panel index={1} title="Average marks by subject" subtitle="Results I recorded">
                {subj.length ? <Bars data={subj} xKey="subject" yKey="avg" unit="%" color="#6366F1" domain={[0, 100]} height={240} /> : <Empty text="No results recorded yet." />}
              </Panel>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Panel index={2} title="My upcoming lab bookings" action={<Button size="sm" variant="ghost" onClick={() => nav('/teacher/labs')}>Open</Button>}>
                <ul className="space-y-3 text-sm">
                  {upcoming.map((b) => (
                    <li key={b.id} className="flex gap-2"><FlaskConical size={16} className="mt-0.5 shrink-0 text-indigo-500" />
                      <span><b>{b.lab?.name}</b> · {b.bookingDate} {b.startTime.slice(0, 5)}–{b.endTime.slice(0, 5)} — {b.purpose}</span></li>))}
                  {!upcoming.length && <Empty text="No upcoming bookings." />}
                </ul>
              </Panel>
              <Panel index={3} title="Latest announcements">
                <ul className="space-y-3">
                  {recent.map((n) => (
                    <li key={n.id} className="flex gap-2 text-sm"><Megaphone size={16} className="mt-0.5 shrink-0 text-violet-500" />
                      <div><p className="font-medium text-slate-800">{n.title}</p><p className="text-xs text-slate-500 line-clamp-2">{n.description}</p></div></li>))}
                  {!recent.length && <Empty text="No announcements published." />}
                </ul>
              </Panel>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default TeacherDashboard;
