import React, { useMemo, useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth/AuthContext";
import { useDeleteTeacher, useSaveTeacher, useTeachers } from "@/services/queries";
import type { Teacher } from "@/services/api";

const columns = [
  { key: 'employeeId', header: 'Employee ID' },
  { key: 'name', header: 'Name' },
  { key: 'subject', header: 'Subject' },
  { key: 'qualification', header: 'Qualification' },
  { key: 'phone', header: 'Contact' },
  { key: 'experienceLabel', header: 'Experience' },
  { key: 'actions', header: '' },
];

const empty = { name: '', employeeId: '', subject: '', qualification: '', experience: '0', phone: '', address: '' };

const Teachers = () => {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('edit_teachers');
  const { data: teachers = [], isLoading, error } = useTeachers();
  const save = useSaveTeacher();
  const del = useDeleteTeacher();
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('all');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>(empty);

  const subjects = useMemo(() => Array.from(new Set(teachers.map((t) => t.subject))).sort(), [teachers]);
  const rows = useMemo(() => teachers
    .filter((t) => (subject === 'all' || t.subject === subject) &&
      `${t.name} ${t.employeeId}`.toLowerCase().includes(search.toLowerCase()))
    .map((t) => ({ ...t, experienceLabel: `${t.experience} yr${t.experience === 1 ? '' : 's'}` })), [teachers, search, subject]);

  const openAdd = () => { setEditingId(null); setForm(empty); setOpen(true); };
  const openEdit = (t: Teacher) => {
    setEditingId(t.id);
    setForm({ ...empty, ...t, experience: String(t.experience ?? 0), qualification: t.qualification ?? '', phone: t.phone ?? '', address: t.address ?? '' });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({
        id: editingId ?? undefined, name: form.name, employeeId: form.employeeId, subject: form.subject,
        qualification: form.qualification || null, experience: Number(form.experience) || 0,
        phone: form.phone || null, address: form.address || null,
      } as any);
      toast({ title: editingId ? 'Teacher updated' : 'Teacher added' });
      setOpen(false);
    } catch (err: any) {
      toast({ title: 'Could not save teacher', description: err.message, variant: 'destructive' });
    }
  };

  const remove = async (t: Teacher) => {
    if (!window.confirm(`Delete ${t.name}?`)) return;
    try { await del.mutateAsync(t.id); toast({ title: 'Teacher deleted' }); }
    catch (err: any) { toast({ title: 'Could not delete', description: err.message, variant: 'destructive' }); }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f: any) => ({ ...f, [k]: e.target.value }));

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Teachers</h1>
                <p className="text-gray-500">Manage all teaching staff ({teachers.length})</p>
              </div>
              {canEdit && <Button size="sm" onClick={openAdd}><Plus size={16} className="mr-1" />Add Teacher</Button>}
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
                <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                  <Search size={16} className="text-gray-400" />
                  <input type="text" placeholder="Search name or ID..." value={search} onChange={(e) => setSearch(e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-60" />
                </div>
                <select className="text-sm border rounded-md px-2 py-1.5" value={subject} onChange={(e) => setSubject(e.target.value)}>
                  <option value="all">All Subjects</option>
                  {subjects.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {error && <p className="text-red-600 text-sm mb-2">Failed to load: {(error as Error).message}</p>}
              {isLoading ? <p className="text-gray-500 text-sm py-6">Loading teachers…</p> : (
                <DataTable columns={columns} data={rows}
                  renderCell={(row, col) => col.key === 'actions' ? (
                    canEdit ? (
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(row as Teacher)}><Pencil size={14} /></Button>
                        <Button variant="ghost" size="icon" onClick={() => remove(row as Teacher)}><Trash2 size={14} className="text-red-600" /></Button>
                      </div>) : null
                  ) : (row[col.key] ?? '-')} />
              )}
              {!isLoading && !rows.length && <p className="text-gray-500 text-sm py-4">No teachers found.</p>}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? 'Edit Teacher' : 'Add Teacher'}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Name</Label><Input required value={form.name} onChange={set('name')} /></div>
              <div><Label>Employee ID</Label><Input required value={form.employeeId} onChange={set('employeeId')} /></div>
              <div><Label>Subject</Label><Input required value={form.subject} onChange={set('subject')} /></div>
              <div><Label>Experience (years)</Label><Input type="number" min={0} value={form.experience} onChange={set('experience')} /></div>
              <div><Label>Qualification</Label><Input value={form.qualification} onChange={set('qualification')} /></div>
              <div><Label>Phone</Label><Input value={form.phone} onChange={set('phone')} /></div>
              <div className="col-span-2"><Label>Address</Label><Input value={form.address} onChange={set('address')} /></div>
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

export default Teachers;
