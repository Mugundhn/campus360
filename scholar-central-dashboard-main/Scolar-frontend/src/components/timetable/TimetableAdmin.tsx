import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';
import { useClasses, useDeleteSlot, useSaveSlot, useTeachers, useTimetable } from '@/services/queries';
import { DAYS } from '@/lib/format';
import Panel from '@/components/dashboard/Panel';
import TimetableGrid from './TimetableGrid';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const hm = (t: string) => t.slice(0, 5);

const TimetableAdmin: React.FC = () => {
  const { data: classes = [] } = useClasses();
  const { data: teachers = [] } = useTeachers();
  const { data: slots = [] } = useTimetable();
  const save = useSaveSlot();
  const del = useDeleteSlot();
  const [classId, setClassId] = useState<number | undefined>();
  const [dlg, setDlg] = useState<any>(null);
  useEffect(() => { if (!classId && classes[0]) setClassId(classes[0].id); }, [classes, classId]);

  const mine = slots.filter((s) => s.classId === classId);
  const blank = (day = 1, start = '09:00', end = '09:45') => ({ dayOfWeek: day, startTime: start, endTime: end, subject: '', teacherId: '', room: '' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({
        id: dlg.id, classId, dayOfWeek: Number(dlg.dayOfWeek), startTime: dlg.startTime, endTime: dlg.endTime,
        subject: dlg.subject, teacherId: dlg.teacherId ? Number(dlg.teacherId) : null, room: dlg.room || null,
      });
      toast({ title: dlg.id ? 'Period updated' : 'Period added' });
      setDlg(null);
    } catch (err: any) {
      const clash = /exclusion|overlap|conflicting/i.test(err.message);
      toast({ title: clash ? 'Time clash' : 'Could not save', description: clash ? 'This class — or the chosen teacher — already has a period at that time.' : err.message, variant: 'destructive' });
    }
  };

  return (
    <Panel title="Class timetable" subtitle="Click a period to edit, or an empty cell to add one"
      action={<div className="flex gap-2">
        <select className="border rounded-md px-2 py-1.5 text-sm bg-white" value={classId ?? ''} onChange={(e) => setClassId(Number(e.target.value))}>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <Button size="sm" disabled={!classId} onClick={() => setDlg(blank())}><Plus size={14} className="mr-1" />Add period</Button></div>}>
      {!classes.length ? <p className="py-8 text-center text-sm text-slate-400">Create a class first.</p> : (
        <TimetableGrid slots={mine} second="teacher"
          onSlot={(s) => setDlg({ id: s.id, dayOfWeek: s.dayOfWeek, startTime: hm(s.startTime), endTime: hm(s.endTime), subject: s.subject, teacherId: s.teacherId ?? '', room: s.room ?? '' })}
          onEmpty={(d, st, en) => setDlg(blank(d, st, en))} />)}

      <Dialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{dlg?.id ? 'Edit period' : 'Add period'}</DialogTitle></DialogHeader>
        {dlg && (
          <form className="space-y-3" onSubmit={submit}>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Day</Label><select className={sel} value={dlg.dayOfWeek} onChange={(e) => setDlg({ ...dlg, dayOfWeek: e.target.value })}>
                {DAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select></div>
              <div><Label>From</Label><Input type="time" required value={dlg.startTime} onChange={(e) => setDlg({ ...dlg, startTime: e.target.value })} /></div>
              <div><Label>To</Label><Input type="time" required value={dlg.endTime} onChange={(e) => setDlg({ ...dlg, endTime: e.target.value })} /></div>
            </div>
            <div><Label>Subject</Label><Input required value={dlg.subject} onChange={(e) => setDlg({ ...dlg, subject: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Teacher</Label><select className={sel} value={dlg.teacherId} onChange={(e) => setDlg({ ...dlg, teacherId: e.target.value })}>
                <option value="">— Not assigned —</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}</select></div>
              <div><Label>Room</Label><Input value={dlg.room} onChange={(e) => setDlg({ ...dlg, room: e.target.value })} /></div>
            </div>
            <DialogFooter className="gap-2">
              {dlg.id && <Button type="button" variant="outline" className="text-red-600 mr-auto" onClick={() => del.mutate(dlg.id, { onSuccess: () => { toast({ title: 'Period removed' }); setDlg(null); } })}>Delete</Button>}
              <Button type="button" variant="outline" onClick={() => setDlg(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>Save</Button>
            </DialogFooter>
          </form>)}
      </DialogContent></Dialog>
    </Panel>
  );
};

export default TimetableAdmin;
