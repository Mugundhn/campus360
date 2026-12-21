import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Navbar from '@/components/ui/Navbar';
import { Button } from '@/components/ui/button';
import { CalendarCheck, CalendarOff, FlaskConical, GraduationCap, Megaphone, TriangleAlert, Users } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import { useAttendanceRange, useBookings, useCounts, useGrades, useInventory, useLeaves, useNotices, useStudents } from '@/services/queries';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';
import CampusLive from '@/components/dashboard/CampusLive';
import { Bars, Donut, Legend, TrendArea } from '@/components/dashboard/charts';
import { attendanceTrend, gradeDistribution, greeting } from '@/lib/stats';

const today = () => new Date().toISOString().split('T')[0];

const AdminDashboard = () => {
  const { user } = useAuth();
  const nav = useNavigate();
  const { data: counts } = useCounts();
  const { data: att = [] } = useAttendanceRange(7);
  const { data: students = [] } = useStudents();
  const { data: grades = [] } = useGrades();
  const { data: leaves = [] } = useLeaves();
  const { data: items = [] } = useInventory();
  const { data: bookings = [] } = useBookings();
  const { data: notices = [] } = useNotices();

  const trend = useMemo(() => attendanceTrend(att, 7), [att]);
  const todayPct = counts && counts.markedToday ? Math.round((counts.presentToday / counts.markedToday) * 100) : null;
  const byClass = useMemo(() => {
    const m = new Map<string, number>();
    students.forEach((s) => m.set(s.className || 'Unassigned', (m.get(s.className || 'Unassigned') ?? 0) + 1));
    return [...m.entries()].map(([name, students]) => ({ name, students }));
  }, [students]);
  const dist = useMemo(() => gradeDistribution(grades), [grades]);
  const pending = leaves.filter((l) => l.status === 'Pending');
  const low = items.filter((i) => i.minQuantity > 0 && i.quantity <= i.minQuantity);
  const upcoming = bookings.filter((b) => b.status === 'Scheduled' && b.bookingDate >= today()).slice(0, 4);
  const recent = notices.filter((n) => n.isPublished).slice(0, 4);
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Navbar title="Admin Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-fade-up">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{greeting()}, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'there'}</span></h1>
                <p className="text-slate-500">{dateLabel}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => nav('/students')}>Add student</Button>
                <Button size="sm" variant="outline" onClick={() => nav('/admin/leave')}>Review leave{pending.length ? ` (${pending.length})` : ''}</Button>
                <Button size="sm" variant="outline" onClick={() => nav('/lab-management')}>Labs &amp; inventory</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              <StatCard index={0} label="Students" value={counts?.students} icon={<GraduationCap size={22} />} tone="indigo" hint={`${counts?.classes ?? 0} classes`} onClick={() => nav('/students')} />
              <StatCard index={1} label="Teachers" value={counts?.teachers} icon={<Users size={22} />} tone="sky" hint={`${counts?.profiles ?? 0} user accounts`} onClick={() => nav('/teachers')} />
              <StatCard index={2} label="Attendance today" value={todayPct} suffix="%" icon={<CalendarCheck size={22} />} tone="emerald" emptyText="Not marked" hint={`${counts?.markedToday ?? 0} marked`} spark={trend.map((t) => t.pct)} onClick={() => nav('/attendance')} />
              <StatCard index={3} label="Pending leave" value={pending.length} icon={<CalendarOff size={22} />} tone={pending.length ? 'amber' : 'emerald'} hint={pending.length ? 'Waiting for review' : 'All caught up'} onClick={() => nav('/admin/leave')} />
            </div>

            <CampusLive />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <Panel className="lg:col-span-2" index={0} title="Attendance — last 7 days" subtitle="Share of students present each day">
                {trend.some((t) => t.pct != null) ? <TrendArea data={trend} xKey="day" yKey="pct" unit="%" color="#10B981" /> : <Empty text="No attendance recorded this week yet." />}
              </Panel>
              <Panel index={1} title="Results by grade" subtitle="All recorded exam results">
                {dist.length ? <><Donut data={dist} centerValue={grades.length} centerLabel="results" /><Legend data={dist} /></> : <Empty text="No results recorded yet." />}
              </Panel>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Panel index={2} title="Students per class">
                {byClass.length ? <Bars data={byClass} xKey="name" yKey="students" color="#6366F1" height={220} /> : <Empty text="No students yet." />}
              </Panel>
              <Panel index={3} title="Needs attention" subtitle="Stock, labs and announcements">
                <ul className="space-y-3 text-sm">
                  {low.map((i) => (
                    <li key={i.id} className="flex items-start gap-2 text-rose-700"><TriangleAlert size={16} className="mt-0.5 shrink-0" />
                      <span><b>{i.name}</b> low: {i.quantity}/{i.minQuantity} {i.unit}</span></li>))}
                  {upcoming.map((b) => (
                    <li key={b.id} className="flex items-start gap-2 text-slate-700"><FlaskConical size={16} className="mt-0.5 shrink-0 text-indigo-500" />
                      <span><b>{b.lab?.name}</b> · {b.bookingDate} {b.startTime.slice(0, 5)} — {b.purpose}</span></li>))}
                  {!low.length && !upcoming.length && <Empty text="Nothing needs attention." />}
                </ul>
              </Panel>
              <Panel index={4} title="Latest announcements" action={<Button size="sm" variant="ghost" onClick={() => nav('/communication')}>Manage</Button>}>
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

export default AdminDashboard;
