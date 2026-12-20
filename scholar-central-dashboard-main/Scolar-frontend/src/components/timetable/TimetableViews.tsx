import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { useMyStudents, useMyTeacher, useTimetable } from '@/services/queries';
import Panel, { Empty } from '@/components/dashboard/Panel';
import TimetableGrid from './TimetableGrid';

/** A student's (or a parent's child's) class timetable. */
export const FamilyTimetable: React.FC = () => {
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: slots = [] } = useTimetable();
  const [kidId, setKidId] = useState<number | undefined>();
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);
  const kid = kids.find((k) => k.id === kidId);
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid) return <Empty text="No student record is linked to this account yet." />;
  return (
    <Panel title={kid.className ? `Class ${kid.className}` : 'Timetable'} subtitle={kid.name}
      action={kids.length > 1 ? <select className="border rounded-md px-2 py-1.5 text-sm bg-white" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>
        {kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select> : undefined}>
      <TimetableGrid slots={slots.filter((s) => s.classId === kid.classId)} second="teacher" />
    </Panel>
  );
};

/** A teacher's own periods across all classes. */
export const TeacherTimetableView: React.FC = () => {
  const { user } = useAuth();
  const { data: me, isLoading } = useMyTeacher(user?.id ? String(user.id) : undefined);
  const { data: slots = [] } = useTimetable();
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!me) return <Empty text="Your account has no teacher record yet." />;
  const mine = slots.filter((s) => s.teacherId === me.id);
  return (
    <Panel title="My timetable" subtitle={`${mine.length} periods a week`}>
      <TimetableGrid slots={mine} second="class" />
    </Panel>
  );
};
