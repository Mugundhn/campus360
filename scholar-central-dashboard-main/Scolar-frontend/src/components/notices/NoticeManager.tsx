import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/components/auth/AuthContext';
import { useDeleteNotice, useNotices, useSaveNotice } from '@/services/queries';

const priorityColor: Record<string, string> = {
  Low: 'bg-gray-100 text-gray-800', Medium: 'bg-blue-100 text-blue-800',
  High: 'bg-orange-100 text-orange-800', Urgent: 'bg-red-100 text-red-800',
};
const empty = { title: '', description: '', priority: 'Medium', targetAudience: 'All', isPublished: true };

/** Admin/teacher notice board: list, create, edit, publish and delete notices. */
const NoticeManager: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const canWrite = hasPermission('create_announcements');
  const { data: notices = [], isLoading, error } = useNotices();
  const save = useSaveNotice();
  const del = useDeleteNotice();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<any>(empty);

  const rows = useMemo(() => notices.filter((n) =>
    `${n.title} ${n.description}`.toLowerCase().includes(search.toLowerCase())), [notices, search]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await save.mutateAsync({
        id: editing ?? undefined, title: form.title, description: form.description,
        priority: form.priority, targetAudience: form.targetAudience, isPublished: form.isPublished,
        ...(editing ? {} : { createdBy: user.id }),
      } as any);
      toast({ title: editing ? 'Announcement updated' : 'Announcement created' });
      setOpen(false);
    } catch (err: any) {
      toast({ title: 'Could not save announcement', description: err.message, variant: 'destructive' });
    }
  };

  const remove = async (id: number, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try { await del.mutateAsync(id); toast({ title: 'Announcement deleted' }); }
    catch (err: any) { toast({ title: 'Could not delete', description: err.message, variant: 'destructive' }); }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
        <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search announcements..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-60" />
        </div>
        {canWrite && (
          <Button size="sm" onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}>
            <Plus size={16} className="mr-1" />New Announcement
          </Button>
        )}
      </div>

      {error && <p className="text-red-600 text-sm">Failed to load: {(error as Error).message}</p>}
      {isLoading && <p className="text-sm text-gray-500 py-4">Loading…</p>}
      {!isLoading && !rows.length && <p className="text-sm text-gray-500 py-4">No announcements yet.</p>}

      <div className="space-y-3">
        {rows.map((n) => (
          <div key={n.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium">{n.title}</h3>
                  <Badge className={priorityColor[n.priority] ?? ''}>{n.priority}</Badge>
                  <Badge variant="outline">{n.targetAudience}</Badge>
                  {!n.isPublished && <Badge variant="secondary">Draft</Badge>}
                </div>
                <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{n.description}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {n.creator?.name ?? 'Unknown'} · {new Date(n.publishedAt ?? (n as any).createdAt).toLocaleString()}
                </p>
              </div>
              {canWrite && (
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => {
                    setEditing(n.id);
                    setForm({ title: n.title, description: n.description, priority: n.priority,
                      targetAudience: n.targetAudience, isPublished: n.isPublished });
                    setOpen(true);
                  }}><Pencil size={14} /></Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(n.id, n.title)}><Trash2 size={14} className="text-red-600" /></Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Announcement' : 'New Announcement'}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div><Label>Title</Label>
              <Input required minLength={5} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><Label>Message</Label>
              <Textarea required rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Priority</Label>
                <select className="w-full border rounded-md px-2 py-2 text-sm" value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {['Low', 'Medium', 'High', 'Urgent'].map((p) => <option key={p}>{p}</option>)}
                </select></div>
              <div><Label>Audience</Label>
                <select className="w-full border rounded-md px-2 py-2 text-sm" value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}>
                  {['All', 'Students', 'Teachers', 'Parents', 'Admin'].map((p) => <option key={p}>{p}</option>)}
                </select></div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              Publish now (visible to the audience)
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NoticeManager;

/** Read-only list of published notices for students and parents. */
export const NoticeFeed: React.FC<{ audience: 'Students' | 'Parents' }> = ({ audience }) => {
  const { data: notices = [], isLoading, error } = useNotices();
  const rows = notices.filter((n) => n.isPublished && (n.targetAudience === 'All' || n.targetAudience === audience));
  return (
    <div className="space-y-3">
      {error && <p className="text-red-600 text-sm">Failed to load: {(error as Error).message}</p>}
      {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {!isLoading && !rows.length && <p className="text-sm text-gray-500">No announcements.</p>}
      {rows.map((n) => (
        <div key={n.id} className="bg-white border rounded-lg p-4">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium">{n.title}</h3>
            <Badge className={priorityColor[n.priority] ?? ''}>{n.priority}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{n.description}</p>
          <p className="text-xs text-gray-400 mt-2">{n.creator?.name ?? 'School'} · {new Date(n.publishedAt ?? (n as any).createdAt).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
};
