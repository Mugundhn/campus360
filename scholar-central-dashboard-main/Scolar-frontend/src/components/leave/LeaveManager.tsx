import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { CalendarOff, Check, X } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import { LeaveRequest, useCancelLeave, useCreateLeave, useLeaves, useMyStudents, useReviewLeave } from '@/services/queries';

const tone = (s: LeaveRequest['status']) =>
  s === 'Approved' ? 'bg-green-100 text-green-800' : s === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800';
const today = () => new Date().toISOString().split('T')[0];
const days = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000) + 1;

/** Families apply for leave; admins and teachers review it. */
const LeaveManager: React.FC = () => {
  const { user } = useAuth();
  const staff = user?.role === 'Admin' || user?.role === 'Teacher';
  const { data: leaves = [], isLoading } = useLeaves();
  const { data: kids = [] } = useMyStudents();
  const create = useCreateLeave();
  const review = useReviewLeave();
  const cancel = useCancelLeave();

  const [form, setForm] = useState({ studentId: '', fromDate: today(), toDate: today(), reason: '' });
  const [filter, setFilter] = useState<'Pending' | 'all'>('Pending');
  const [notes, setNotes] = useState<Record<number, string>>({});

  const shown = useMemo(() => (staff && filter === 'Pending' ? leaves.filter((l) => l.status === 'Pending') : leaves), [leaves, staff, filter]);
  const pending = leaves.filter((l) => l.status === 'Pending').length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sid = Number(form.studentId || kids[0]?.id);
    if (!sid || !user) return;
    try {
      await create.mutateAsync({ studentId: sid, requestedBy: String(user.id), fromDate: form.fromDate, toDate: form.toDate, reason: form.reason });
      toast({ title: 'Leave request sent', description: 'The school has been notified.' });
      setForm((f) => ({ ...f, reason: '' }));
    } catch (err: any) { toast({ title: 'Could not send request', description: err.message, variant: 'destructive' }); }
  };

  const decide = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      await review.mutateAsync({ id, status, reviewedBy: String(user!.id), note: notes[id] });
      toast({ title: `Leave ${status.toLowerCase()}`, description: 'The family has been notified.' });
    } catch (err: any) { toast({ title: 'Could not update', description: err.message, variant: 'destructive' }); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {!staff && (
        <Card className="lg:col-span-1 h-fit animate-fade-up">
          <CardHeader><CardTitle className="flex items-center gap-2"><CalendarOff size={18} />Apply for leave</CardTitle></CardHeader>
          <CardContent>
            {!kids.length ? <p className="text-sm text-gray-500">No student is linked to this account yet.</p> : (
              <form onSubmit={submit} className="space-y-3">
                {kids.length > 1 && (
                  <div><Label>Student</Label>
                    <select className="w-full border rounded-md px-2 py-2 text-sm" value={form.studentId || kids[0].id}
                      onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                      {kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                    </select></div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>From</Label><Input type="date" required min={today()} value={form.fromDate}
                    onChange={(e) => setForm({ ...form, fromDate: e.target.value, toDate: e.target.value > form.toDate ? e.target.value : form.toDate })} /></div>
                  <div><Label>To</Label><Input type="date" required min={form.fromDate} value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} /></div>
                </div>
                <p className="text-xs text-gray-500">{days(form.fromDate, form.toDate)} day(s)</p>
                <div><Label>Reason</Label><Textarea required rows={3} placeholder="e.g. Medical appointment, family function" value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
                <Button type="submit" className="w-full" disabled={create.isPending}>{create.isPending ? 'Sending…' : 'Submit request'}</Button>
                <p className="text-xs text-gray-500">An absence without approved leave alerts the parent automatically.</p>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      <div className={staff ? 'lg:col-span-3' : 'lg:col-span-2'}>
        {staff && (
          <div className="flex gap-2 mb-4 items-center">
            <Button size="sm" variant={filter === 'Pending' ? 'default' : 'outline'} onClick={() => setFilter('Pending')}>Pending ({pending})</Button>
            <Button size="sm" variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All requests</Button>
          </div>
        )}
        {isLoading && <p className="text-gray-500">Loading…</p>}
        {!isLoading && !shown.length && <p className="text-gray-500">{staff ? 'No leave requests to review.' : 'You have not requested any leave yet.'}</p>}
        <div className="space-y-3">
          {shown.map((l, i) => (
            <Card key={l.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              <CardContent className="p-4">
                <div className="flex justify-between gap-3 flex-wrap">
                  <div>
                    <p className="font-semibold">{l.student?.name ?? 'Student'} <span className="text-sm font-normal text-gray-500">{l.student?.classLabel ?? ''}</span></p>
                    <p className="text-sm text-gray-600">{l.fromDate} → {l.toDate} · {days(l.fromDate, l.toDate)} day(s)</p>
                  </div>
                  <Badge className={tone(l.status)}>{l.status}</Badge>
                </div>
                <p className="text-sm mt-2">{l.reason}</p>
                {l.reviewNote && <p className="text-xs text-gray-500 mt-1">Note: {l.reviewNote}</p>}
                {staff && l.status === 'Pending' && (
                  <div className="flex gap-2 mt-3 items-center flex-wrap">
                    <Input className="max-w-xs h-9" placeholder="Optional note" value={notes[l.id] ?? ''} onChange={(e) => setNotes({ ...notes, [l.id]: e.target.value })} />
                    <Button size="sm" onClick={() => decide(l.id, 'Approved')}><Check size={14} className="mr-1" />Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => decide(l.id, 'Rejected')}><X size={14} className="mr-1" />Reject</Button>
                  </div>
                )}
                {!staff && l.status === 'Pending' && (
                  <Button size="sm" variant="ghost" className="mt-2 text-red-600" onClick={() => cancel.mutate(l.id)}>Cancel request</Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LeaveManager;
