import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { ClipboardList, FileCheck2, Plus, Trash2, Users } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import {
  Assignment, useAssignments, useClasses, useDeleteAssignment, useGradeSubmission, useMyTeacher, useSaveAssignment, useStudents, useSubmissions,
} from '@/services/queries';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const today = () => new Date().toISOString().split('T')[0];
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });

/** Teachers manage their own assignments; admins see and manage all. */
const TeacherAssignmentsView: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const { data: me } = useMyTeacher(user?.id ? String(user.id) : undefined);
  const { data: all = [], isLoading } = useAssignments();
  const { data: classes = [] } = useClasses();
  const { data: students = [] } = useStudents();
  const { data: subs = [] } = useSubmissions();
  const save = useSaveAssignment();
  const del = useDeleteAssignment();
  const grade = useGradeSubmission();
  const [dlg, setDlg] = useState<any>(null);
  const [review, setReview] = useState<Assignment | null>(null);
  const [marks, setMarks] = useState<Record<number, { marks: string; feedback: string }>>({});

  const mine = isAdmin ? all : all.filter((a) => a.teacherId === me?.id);
  const classSize = (cid: number) => students.filter((s) => s.classId === cid).length;
  const subsOf = (aid: number) => subs.filter((s) => s.assignmentId === aid);
  const toGrade = mine.reduce((n, a) => n + subsOf(a.id).filter((s) => !s.gradedAt).length, 0);
  const blank = () => ({ classId: classes[0]?.id ?? '', subject: me?.subject ?? '', title: '', description: '', dueDate: today(), maxMarks: 100 });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me && !isAdmin) return;
    try {
      await save.mutateAsync({
        id: dlg.id, classId: Number(dlg.classId), teacherId: dlg.teacherId ?? me?.id, subject: dlg.subject, title: dlg.title,
        description: dlg.description || null, dueDate: dlg.dueDate, maxMarks: Number(dlg.maxMarks),
      });
      toast({ title: dlg.id ? 'Assignment updated' : 'Assignment posted', description: dlg.id ? undefined : 'Students and parents were notified.' });
      setDlg(null);
    } catch (e2) { err(e2); }
  };

  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!me && !isAdmin) return <Empty text="Your account has no teacher record yet." />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard index={0} label="Assignments" value={mine.length} icon={<ClipboardList size={22} />} tone="indigo" hint={`${mine.filter((a) => a.dueDate >= today()).length} still open`} />
        <StatCard index={1} label="Submissions" value={mine.reduce((n, a) => n + subsOf(a.id).length, 0)} icon={<Users size={22} />} tone="sky" />
        <StatCard index={2} label="To grade" value={toGrade} icon={<FileCheck2 size={22} />} tone={toGrade ? 'amber' : 'emerald'} hint={toGrade ? 'Waiting for marks' : 'All caught up'} />
      </div>

      <Panel title="Assignments" subtitle="Posting one notifies the class's students and parents"
        action={<Button size="sm" disabled={!classes.length} onClick={() => setDlg(blank())}><Plus size={14} className="mr-1" />New assignment</Button>}>
        {!mine.length ? <Empty text="No assignments yet." /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {mine.map((a) => {
              const ss = subsOf(a.id); const done = ss.filter((s) => s.gradedAt).length; const size = classSize(a.classId);
              return (
                <div key={a.id} className="rounded-xl border border-slate-200 p-4 hover-lift bg-white">
                  <div className="flex justify-between gap-2">
                    <div><p className="font-semibold">{a.title}</p><p className="text-xs text-slate-500">{a.subject} · Class {a.classInfo?.name} · {a.maxMarks} marks</p></div>
                    <Badge className={a.dueDate < today() ? 'bg-slate-100 text-slate-700' : 'bg-blue-100 text-blue-800'}>Due {a.dueDate}</Badge>
                  </div>
                  {a.description && <p className="text-sm text-slate-600 mt-2 line-clamp-2">{a.description}</p>}
                  <div className="mt-3 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-1000" style={{ width: `${size ? (ss.length / size) * 100 : 0}%` }} /></div>
                  <p className="text-xs text-slate-500 mt-1">{ss.length} of {size} submitted · {done} graded</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" onClick={() => { setReview(a); setMarks({}); }}>Review & grade</Button>
                    <Button size="sm" variant="outline" onClick={() => setDlg({ ...a, description: a.description ?? '' })}>Edit</Button>
                    <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this assignment and its submissions?') && del.mutate(a.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button>
                  </div>
                </div>);
            })}
          </div>)}
      </Panel>

      <Dialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{dlg?.id ? 'Edit assignment' : 'New assignment'}</DialogTitle></DialogHeader>
        {dlg && (
          <form className="space-y-3" onSubmit={submit}>
            <div><Label>Title</Label><Input required value={dlg.title} onChange={(e) => setDlg({ ...dlg, title: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Class</Label><select required className={sel} value={dlg.classId} onChange={(e) => setDlg({ ...dlg, classId: e.target.value })}>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><Label>Subject</Label><Input required value={dlg.subject} onChange={(e) => setDlg({ ...dlg, subject: e.target.value })} /></div>
              <div><Label>Due date</Label><Input type="date" required value={dlg.dueDate} onChange={(e) => setDlg({ ...dlg, dueDate: e.target.value })} /></div>
              <div><Label>Maximum marks</Label><Input type="number" min={1} required value={dlg.maxMarks} onChange={(e) => setDlg({ ...dlg, maxMarks: e.target.value })} /></div>
            </div>
            <div><Label>Instructions</Label><textarea className="w-full border rounded-md p-2 text-sm min-h-[90px]" value={dlg.description} onChange={(e) => setDlg({ ...dlg, description: e.target.value })} /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setDlg(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>Save</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>

      <Dialog open={!!review} onOpenChange={(o) => !o && setReview(null)}><DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{review?.title} — out of {review?.maxMarks}</DialogTitle></DialogHeader>
        {review && (
          <div className="space-y-3">
            {students.filter((s) => s.classId === review.classId).map((st) => {
              const sub = subsOf(review.id).find((x) => x.studentId === st.id);
              const draft = marks[st.id] ?? { marks: sub?.marks != null ? String(sub.marks) : '', feedback: sub?.feedback ?? '' };
              return (
                <div key={st.id} className="rounded-lg border p-3">
                  <div className="flex justify-between"><p className="font-medium">{st.name} <span className="text-xs text-slate-400">{st.rollNumber}</span></p>
                    <Badge className={sub ? (sub.gradedAt ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800') : 'bg-slate-100 text-slate-600'}>{sub ? (sub.gradedAt ? 'Graded' : 'Submitted') : 'Not submitted'}</Badge></div>
                  {sub && (<>
                    {sub.answer && <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">{sub.answer}</p>}
                    {sub.link && <a className="text-sm text-indigo-600 underline break-all" href={sub.link} target="_blank" rel="noreferrer">{sub.link}</a>}
                    <div className="mt-2 flex gap-2 items-end">
                      <div className="w-24"><Label className="text-xs">Marks</Label><Input type="number" min={0} max={review.maxMarks} step="0.5" value={draft.marks} onChange={(e) => setMarks({ ...marks, [st.id]: { ...draft, marks: e.target.value } })} /></div>
                      <div className="flex-1"><Label className="text-xs">Feedback</Label><Input value={draft.feedback} onChange={(e) => setMarks({ ...marks, [st.id]: { ...draft, feedback: e.target.value } })} /></div>
                      <Button size="sm" disabled={draft.marks === '' || grade.isPending}
                        onClick={() => grade.mutate({ id: sub.id, marks: Number(draft.marks), feedback: draft.feedback }, { onSuccess: () => toast({ title: `Graded ${st.name}`, description: 'The family was notified.' }), onError: err })}>Save</Button>
                    </div></>)}
                </div>);
            })}
            {!students.some((s) => s.classId === review.classId) && <p className="text-sm text-slate-500">No students in this class.</p>}
          </div>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default TeacherAssignmentsView;
