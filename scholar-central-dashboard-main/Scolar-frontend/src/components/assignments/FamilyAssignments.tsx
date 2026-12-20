import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import { Assignment, WorkState, useAssignments, useMyStudents, useSubmissions, useSubmitWork, workState } from '@/services/queries';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';

const tone: Record<WorkState, string> = {
  Graded: 'bg-green-100 text-green-800', Submitted: 'bg-blue-100 text-blue-800', Overdue: 'bg-red-100 text-red-800', Pending: 'bg-amber-100 text-amber-800',
};

/** Students submit work; parents see the same list read-only. */
const FamilyAssignments: React.FC = () => {
  const { user } = useAuth();
  const canSubmit = user?.role === 'Student';
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: assignments = [] } = useAssignments();
  const { data: subs = [] } = useSubmissions();
  const submit = useSubmitWork();
  const [kidId, setKidId] = useState<number | undefined>();
  const [dlg, setDlg] = useState<{ a: Assignment; answer: string; link: string } | null>(null);
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);

  const kid = kids.find((k) => k.id === kidId);
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid) return <Empty text="No student record is linked to this account yet." />;

  const list = assignments.filter((a) => a.classId === kid.classId);
  const subOf = (aid: number) => subs.find((s) => s.assignmentId === aid && s.studentId === kid.id);
  const states = list.map((a) => workState(a, subOf(a.id)));
  const count = (s: WorkState) => states.filter((x) => x === s).length;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dlg) return;
    if (!dlg.answer.trim() && !dlg.link.trim()) { toast({ title: 'Add an answer or a link', variant: 'destructive' }); return; }
    try {
      await submit.mutateAsync({ assignmentId: dlg.a.id, studentId: kid.id, answer: dlg.answer, link: dlg.link });
      toast({ title: 'Work submitted' }); setDlg(null);
    } catch (e2: any) { toast({ title: 'Could not submit', description: e2.message, variant: 'destructive' }); }
  };

  return (
    <div className="space-y-6">
      {kids.length > 1 && (
        <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>
          {kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>)}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard index={0} label="To do" value={count('Pending') + count('Overdue')} icon={<Clock size={22} />} tone={count('Overdue') ? 'rose' : 'amber'} hint={count('Overdue') ? `${count('Overdue')} overdue` : 'Nothing overdue'} />
        <StatCard index={1} label="Submitted" value={count('Submitted')} icon={<ClipboardList size={22} />} tone="sky" hint="Awaiting marks" />
        <StatCard index={2} label="Graded" value={count('Graded')} icon={<CheckCircle2 size={22} />} tone="emerald" />
      </div>

      <Panel title="Assignments" subtitle={`${kid.name} · Class ${kid.className ?? ''}`}>
        {!list.length ? <Empty text="No assignments yet." /> : (
          <div className="space-y-3">
            {list.map((a) => {
              const s = subOf(a.id); const st = workState(a, s);
              return (
                <div key={a.id} className="rounded-xl border border-slate-200 p-4 bg-white">
                  <div className="flex justify-between gap-3 flex-wrap">
                    <div><p className="font-semibold">{a.title}</p><p className="text-xs text-slate-500">{a.subject} · {a.teacher?.name ?? 'Teacher'} · Due {a.dueDate}</p></div>
                    <div className="text-right"><Badge className={tone[st]}>{st}</Badge>
                      {s?.gradedAt && <p className="text-sm font-semibold mt-1">{s.marks} / {a.maxMarks}</p>}</div>
                  </div>
                  {a.description && <p className="text-sm text-slate-600 mt-2">{a.description}</p>}
                  {s?.feedback && <p className="text-sm mt-2 rounded-md bg-emerald-50 text-emerald-900 p-2"><b>Feedback:</b> {s.feedback}</p>}
                  {canSubmit && !s?.gradedAt && (
                    <Button size="sm" className="mt-3" variant={s ? 'outline' : 'default'} onClick={() => setDlg({ a, answer: s?.answer ?? '', link: s?.link ?? '' })}>{s ? 'Edit submission' : 'Submit work'}</Button>)}
                </div>);
            })}
          </div>)}
      </Panel>

      <Dialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{dlg?.a.title}</DialogTitle></DialogHeader>
        {dlg && (
          <form className="space-y-3" onSubmit={send}>
            <div><Label>Your answer</Label><textarea className="w-full border rounded-md p-2 text-sm min-h-[110px]" value={dlg.answer} onChange={(e) => setDlg({ ...dlg, answer: e.target.value })} /></div>
            <div><Label>Link to your work (optional)</Label><Input placeholder="https://…" value={dlg.link} onChange={(e) => setDlg({ ...dlg, link: e.target.value })} /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setDlg(null)}>Cancel</Button><Button type="submit" disabled={submit.isPending}>Submit</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default FamilyAssignments;
