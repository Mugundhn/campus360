import React, { useMemo, useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import TeacherSidebar from '../../components/teacher/TeacherSidebar';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth/AuthContext";
import { useDeleteGrade, useGrades, useMyTeacher, useSaveGrade, useStudents, letterGrade } from "@/services/queries";

const EXAM_TYPES = ['Unit Test', 'Mid Term', 'Final Term', 'Assignment', 'Project'];
const today = () => new Date().toISOString().split('T')[0];
const blank = () => ({ studentId: '', subject: '', marks: '', maxMarks: '100', examType: 'Unit Test', examDate: today(), remarks: '' });

const TeacherExams = () => {
  const { user } = useAuth();
  const { data: teacher } = useMyTeacher(user?.id);
  const { data: grades = [], isLoading, error } = useGrades();
  const { data: students = [] } = useStudents();
  const save = useSaveGrade();
  const del = useDeleteGrade();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<any>(blank());

  const rows = useMemo(() => grades.filter((g) =>
    (typeFilter === 'all' || g.examType === typeFilter) &&
    `${g.student?.name ?? ''} ${g.subject}`.toLowerCase().includes(search.toLowerCase())), [grades, search, typeFilter]);

  const avg = rows.length
    ? rows.reduce((a, g) => a + (Number(g.marks) / Number(g.maxMarks)) * 100, 0) / rows.length : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher) { toast({ title: 'No teacher profile', description: 'Your account has no teacher record yet.', variant: 'destructive' }); return; }
    if (Number(form.marks) > Number(form.maxMarks)) { toast({ title: 'Marks exceed maximum', variant: 'destructive' }); return; }
    try {
      await save.mutateAsync({
        id: editing ?? undefined, studentId: Number(form.studentId), teacherId: teacher.id,
        subject: form.subject, marks: Number(form.marks), maxMarks: Number(form.maxMarks),
        examType: form.examType, examDate: form.examDate, remarks: form.remarks || null,
      } as any);
      toast({ title: editing ? 'Result updated' : 'Result saved' });
      setOpen(false);
    } catch (err: any) {
      toast({ title: 'Could not save result', description: err.message, variant: 'destructive' });
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this result?')) return;
    try { await del.mutateAsync(id); toast({ title: 'Result deleted' }); }
    catch (err: any) { toast({ title: 'Could not delete', description: err.message, variant: 'destructive' }); }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Exams & Results" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Exams &amp; Results</h1>
                <p className="text-gray-500">Record and review student marks</p>
              </div>
              <Button onClick={() => { setEditing(null); setForm(blank()); setOpen(true); }}>
                <Plus className="h-4 w-4 mr-1" />Add Result
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card><CardContent className="p-4"><p className="text-sm text-gray-500">Results recorded</p><p className="text-2xl font-semibold">{rows.length}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-sm text-gray-500">Average score</p><p className="text-2xl font-semibold">{avg.toFixed(1)}%</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-sm text-gray-500">Students</p><p className="text-2xl font-semibold">{students.length}</p></CardContent></Card>
            </div>

            <Card>
              <CardContent className="p-4">
                <div className="flex gap-3 mb-4 flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input className="pl-8 w-[250px]" placeholder="Search student or subject..." value={search} onChange={(e) => setSearch(e.target.value)} />
                  </div>
                  <select className="border rounded-md px-2 text-sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="all">All types</option>
                    {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                {error && <p className="text-red-600 text-sm mb-2">Failed to load: {(error as Error).message}</p>}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead><TableHead>Subject</TableHead><TableHead>Type</TableHead>
                        <TableHead>Date</TableHead><TableHead>Marks</TableHead><TableHead>Grade</TableHead><TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading && <TableRow><TableCell colSpan={7} className="text-center text-gray-500">Loading…</TableCell></TableRow>}
                      {!isLoading && !rows.length && <TableRow><TableCell colSpan={7} className="text-center text-gray-500">No results yet.</TableCell></TableRow>}
                      {rows.map((g) => {
                        const pct = (Number(g.marks) / Number(g.maxMarks)) * 100;
                        return (
                          <TableRow key={g.id}>
                            <TableCell className="font-medium">{g.student?.name ?? '-'}</TableCell>
                            <TableCell>{g.subject}</TableCell>
                            <TableCell><Badge variant="outline">{g.examType}</Badge></TableCell>
                            <TableCell>{g.examDate}</TableCell>
                            <TableCell>{g.marks}/{g.maxMarks}</TableCell>
                            <TableCell><Badge className="bg-blue-100 text-blue-800">{letterGrade(pct)}</Badge></TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" onClick={() => {
                                  setEditing(g.id);
                                  setForm({ studentId: String(g.studentId), subject: g.subject, marks: String(g.marks), maxMarks: String(g.maxMarks),
                                    examType: g.examType, examDate: g.examDate, remarks: g.remarks ?? '' });
                                  setOpen(true);
                                }}><Pencil size={14} /></Button>
                                <Button variant="ghost" size="icon" onClick={() => remove(g.id)}><Trash2 size={14} className="text-red-600" /></Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Result' : 'Add Result'}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><Label>Student</Label>
                <select required className="w-full border rounded-md px-2 py-2 text-sm" value={form.studentId} onChange={set('studentId')} disabled={!!editing}>
                  <option value="">Select student…</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>)}
                </select></div>
              <div><Label>Subject</Label><Input required value={form.subject} onChange={set('subject')} /></div>
              <div><Label>Exam type</Label>
                <select className="w-full border rounded-md px-2 py-2 text-sm" value={form.examType} onChange={set('examType')}>
                  {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select></div>
              <div><Label>Marks</Label><Input required type="number" min={0} step="0.01" value={form.marks} onChange={set('marks')} /></div>
              <div><Label>Out of</Label><Input required type="number" min={1} step="0.01" value={form.maxMarks} onChange={set('maxMarks')} /></div>
              <div><Label>Date</Label><Input required type="date" value={form.examDate} onChange={set('examDate')} /></div>
              <div className="col-span-2"><Label>Remarks</Label><Textarea rows={2} value={form.remarks} onChange={set('remarks')} /></div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
};

export default TeacherExams;
