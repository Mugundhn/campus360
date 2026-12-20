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
import { useClasses, useDeleteStudent, useSaveStudent, useStudents, StudentRow } from "@/services/queries";

const columns = [
  { key: 'rollNumber', header: 'Roll No.' },
  { key: 'name', header: 'Name' },
  { key: 'className', header: 'Class' },
  { key: 'section', header: 'Section' },
  { key: 'gender', header: 'Gender' },
  { key: 'phone', header: 'Contact' },
  { key: 'emergencyContact', header: 'Emergency Contact' },
  { key: 'actions', header: '' },
];

const empty = {
  name: '', rollNumber: '', classId: '', class: '', section: '', dateOfBirth: '',
  gender: 'Male', phone: '', emergencyContact: '', address: '',
};

const Students = () => {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('edit_students');
  const { data: students = [], isLoading, error } = useStudents();
  const { data: classes = [] } = useClasses();
  const save = useSaveStudent();
  const del = useDeleteStudent();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>(empty);

  const filtered = useMemo(() => students.filter((s) =>
    (classFilter === 'all' || String(s.classId) === classFilter) &&
    (`${s.name} ${s.rollNumber}`.toLowerCase().includes(search.toLowerCase()))), [students, search, classFilter]);

  const openAdd = () => { setEditingId(null); setForm(empty); setOpen(true); };
  const openEdit = (s: StudentRow) => {
    setEditingId(s.id);
    setForm({ ...empty, ...s, classId: s.classId ? String(s.classId) : '', phone: s.phone ?? '',
      emergencyContact: s.emergencyContact ?? '', address: s.address ?? '' });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cls = classes.find((c) => String(c.id) === String(form.classId));
    try {
      await save.mutateAsync({
        id: editingId ?? undefined,
        name: form.name, rollNumber: form.rollNumber,
        classId: cls ? cls.id : null,
        class: cls ? String(cls.grade) : form.class || '-',
        section: cls ? cls.section : form.section || '-',
        dateOfBirth: form.dateOfBirth, gender: form.gender,
        phone: form.phone || null, emergencyContact: form.emergencyContact || null, address: form.address || null,
      } as any);
      toast({ title: editingId ? 'Student updated' : 'Student added' });
      setOpen(false);
    } catch (err: any) {
      toast({ title: 'Could not save student', description: err.message, variant: 'destructive' });
    }
  };

  const remove = async (s: StudentRow) => {
    if (!window.confirm(`Delete ${s.name}? This also removes their attendance and grades.`)) return;
    try { await del.mutateAsync(s.id); toast({ title: 'Student deleted' }); }
    catch (err: any) { toast({ title: 'Could not delete', description: err.message, variant: 'destructive' }); }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Students</h1>
                <p className="text-gray-500">Manage all student records ({students.length})</p>
              </div>
              {canEdit && (
                <Button size="sm" onClick={openAdd}><Plus size={16} className="mr-1" />Add Student</Button>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
                <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                  <Search size={16} className="text-gray-400" />
                  <input type="text" placeholder="Search name or roll no..." value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-60" />
                </div>
                <select className="text-sm border rounded-md px-2 py-1.5" value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}>
                  <option value="all">All Classes</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {error && <p className="text-red-600 text-sm mb-2">Failed to load: {(error as Error).message}</p>}
              {isLoading ? <p className="text-gray-500 text-sm py-6">Loading students…</p> : (
                <DataTable columns={columns} data={filtered}
                  renderCell={(row, col) => col.key === 'actions' ? (
                    canEdit ? (
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(row as StudentRow)}><Pencil size={14} /></Button>
                        <Button variant="ghost" size="icon" onClick={() => remove(row as StudentRow)}><Trash2 size={14} className="text-red-600" /></Button>
                      </div>) : null
                  ) : (row[col.key] ?? '-')} />
              )}
              {!isLoading && !filtered.length && <p className="text-gray-500 text-sm py-4">No students found.</p>}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? 'Edit Student' : 'Add Student'}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Name</Label><Input required value={form.name} onChange={set('name')} /></div>
              <div><Label>Roll number</Label><Input required value={form.rollNumber} onChange={set('rollNumber')} /></div>
              <div><Label>Class</Label>
                <select className="w-full border rounded-md px-2 py-2 text-sm" value={form.classId} onChange={set('classId')}>
                  <option value="">— none —</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><Label>Gender</Label>
                <select className="w-full border rounded-md px-2 py-2 text-sm" value={form.gender} onChange={set('gender')}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select></div>
              <div><Label>Date of birth</Label><Input type="date" required value={form.dateOfBirth} onChange={set('dateOfBirth')} /></div>
              <div><Label>Phone</Label><Input value={form.phone} onChange={set('phone')} /></div>
              <div className="col-span-2"><Label>Emergency contact</Label><Input value={form.emergencyContact} onChange={set('emergencyContact')} /></div>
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

export default Students;
