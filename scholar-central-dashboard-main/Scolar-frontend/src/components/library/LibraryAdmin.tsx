import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { AlertTriangle, BookOpen, BookCheck, Library as LibIcon, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import { Book, loanFine, loanState, useBooks, useDeleteBook, useIssueBook, useLoans, useOverdueAlerts, useProfiles, useReturnBook, useSaveBook } from '@/services/queries';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import LibraryDesk from './LibraryDesk';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
const inDays = (d: number) => new Date(Date.now() + d * 86400000).toISOString().split('T')[0];
export const stateTone = (s: string) => (s === 'Overdue' ? 'bg-red-100 text-red-800' : s === 'Returned' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800');

const LibraryAdmin: React.FC = () => {
  const { user } = useAuth();
  const { data: books = [] } = useBooks();
  const { data: loans = [] } = useLoans();
  const { data: people = [] } = useProfiles();
  const save = useSaveBook(); const del = useDeleteBook(); const issue = useIssueBook(); const ret = useReturnBook(); const alerts = useOverdueAlerts();
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [lq, setLq] = useState('');
  const [bookDlg, setBookDlg] = useState<any>(null); const [issueDlg, setIssueDlg] = useState<any>(null);

  const cats = useMemo(() => ['All', ...Array.from(new Set(books.map((b) => b.category))).sort()], [books]);
  const shown = books.filter((b) => (cat === 'All' || b.category === cat) && `${b.title} ${b.author} ${b.isbn ?? ''}`.toLowerCase().includes(q.toLowerCase()));
  const active = loans.filter((l) => !l.returnedOn);
  const overdue = active.filter((l) => loanState(l) === 'Overdue');
  const shownLoans = loans.filter((l) => `${l.book?.title} ${l.borrower?.name}`.toLowerCase().includes(lq.toLowerCase()));
  const fines = loans.reduce((a, l) => a + loanFine(l), 0);

  const saveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({ id: bookDlg.id, title: bookDlg.title, author: bookDlg.author, isbn: bookDlg.isbn || null, category: bookDlg.category, shelf: bookDlg.shelf || null, copiesTotal: Number(bookDlg.copiesTotal) });
      toast({ title: bookDlg.id ? 'Book updated' : 'Book added' }); setBookDlg(null);
    } catch (e2) { err(e2); }
  };
  const doIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await issue.mutateAsync({ bookId: Number(issueDlg.bookId), borrowerId: issueDlg.borrowerId, dueDate: issueDlg.dueDate, issuedBy: String(user!.id) });
      toast({ title: 'Book issued', description: 'The borrower and family were notified.' }); setIssueDlg(null);
    } catch (e2) { err(e2); }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Titles" value={books.length} icon={<LibIcon size={22} />} tone="indigo" hint={`${books.reduce((a, b) => a + b.copiesTotal, 0)} copies`} />
        <StatCard index={1} label="Available copies" value={books.reduce((a, b) => a + b.copiesAvailable, 0)} icon={<BookOpen size={22} />} tone="emerald" />
        <StatCard index={2} label="On loan" value={active.length} icon={<BookCheck size={22} />} tone="sky" />
        <StatCard index={3} label="Overdue" value={overdue.length} icon={<AlertTriangle size={22} />} tone={overdue.length ? 'rose' : 'emerald'} hint={`${money(fines)} in fines`} />
      </div>

      <Tabs defaultValue="catalog">
        <TabsList><TabsTrigger value="catalog">Catalog</TabsTrigger><TabsTrigger value="loans">Loans</TabsTrigger><TabsTrigger value="desk">Card desk</TabsTrigger></TabsList>

        <TabsContent value="catalog" className="space-y-3">
          <div className="flex gap-3 flex-wrap">
            <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" /><Input className="pl-8 w-[250px]" placeholder="Search title, author, ISBN…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <select className="border rounded-md px-2 py-2 text-sm bg-white" value={cat} onChange={(e) => setCat(e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
            <Button onClick={() => setBookDlg({ title: '', author: '', isbn: '', category: 'General', shelf: '', copiesTotal: 1 })}><Plus size={14} className="mr-1" />Add book</Button>
            <Button variant="outline" onClick={() => setIssueDlg({ bookId: '', borrowerId: '', dueDate: inDays(14) })}>Issue a book</Button>
          </div>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Author</TableHead><TableHead>Category</TableHead><TableHead>Shelf</TableHead><TableHead>Available</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!shown.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No books found.</TableCell></TableRow>}
              {shown.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.title}<p className="text-xs text-gray-400">{b.isbn}</p></TableCell><TableCell>{b.author}</TableCell>
                  <TableCell><Badge variant="outline">{b.category}</Badge></TableCell><TableCell>{b.shelf}</TableCell>
                  <TableCell><Badge className={b.copiesAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{b.copiesAvailable} / {b.copiesTotal}</Badge></TableCell>
                  <TableCell><div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => setBookDlg({ ...b, isbn: b.isbn ?? '', shelf: b.shelf ?? '' })}>Edit</Button>
                    <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this book and its loan history?') && del.mutate(b.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button></div></TableCell>
                </TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="loans" className="space-y-3">
          <div className="flex gap-3 flex-wrap">
            <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" /><Input className="pl-8 w-[250px]" placeholder="Search book or borrower…" value={lq} onChange={(e) => setLq(e.target.value)} /></div>
            <Button onClick={() => setIssueDlg({ bookId: '', borrowerId: '', dueDate: inDays(14) })}><Plus size={14} className="mr-1" />Issue a book</Button>
            <Button variant="outline" disabled={alerts.isPending} onClick={() => alerts.mutate(undefined, { onSuccess: (n) => toast({ title: n ? `${n} overdue alert(s) sent` : 'No new overdue alerts', description: n ? undefined : 'Everyone overdue was already alerted today.' }), onError: err })}>Send overdue alerts</Button>
          </div>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Book</TableHead><TableHead>Borrower</TableHead><TableHead>Issued</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead>Fine</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!shownLoans.length && <TableRow><TableCell colSpan={7} className="text-center text-gray-500">No loans.</TableCell></TableRow>}
              {shownLoans.map((l) => { const st = loanState(l); return (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{l.book?.title}</TableCell><TableCell>{l.borrower?.name}<p className="text-xs text-gray-400">{l.borrower?.role}</p></TableCell>
                  <TableCell>{l.issuedOn}</TableCell><TableCell>{l.dueDate}</TableCell><TableCell><Badge className={stateTone(st)}>{st}</Badge></TableCell>
                  <TableCell>{loanFine(l) > 0 ? money(loanFine(l)) : '-'}</TableCell>
                  <TableCell>{!l.returnedOn && <Button size="sm" onClick={() => ret.mutate(l.id, { onSuccess: () => toast({ title: 'Returned' }), onError: err })}>Mark returned</Button>}</TableCell>
                </TableRow>); })}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="desk"><LibraryDesk /></TabsContent>
      </Tabs>

      <Dialog open={!!bookDlg} onOpenChange={(o) => !o && setBookDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{bookDlg?.id ? 'Edit book' : 'Add book'}</DialogTitle></DialogHeader>
        {bookDlg && (
          <form className="space-y-3" onSubmit={saveBook}>
            <div><Label>Title</Label><Input required value={bookDlg.title} onChange={(e) => setBookDlg({ ...bookDlg, title: e.target.value })} /></div>
            <div><Label>Author</Label><Input required value={bookDlg.author} onChange={(e) => setBookDlg({ ...bookDlg, author: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>ISBN</Label><Input value={bookDlg.isbn} onChange={(e) => setBookDlg({ ...bookDlg, isbn: e.target.value })} /></div>
              <div><Label>Category</Label><Input required value={bookDlg.category} onChange={(e) => setBookDlg({ ...bookDlg, category: e.target.value })} /></div>
              <div><Label>Shelf</Label><Input value={bookDlg.shelf} onChange={(e) => setBookDlg({ ...bookDlg, shelf: e.target.value })} /></div>
              <div><Label>Total copies</Label><Input type="number" min={0} required value={bookDlg.copiesTotal} onChange={(e) => setBookDlg({ ...bookDlg, copiesTotal: e.target.value })} /></div>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setBookDlg(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>Save</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>

      <Dialog open={!!issueDlg} onOpenChange={(o) => !o && setIssueDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Issue a book</DialogTitle></DialogHeader>
        {issueDlg && (
          <form className="space-y-3" onSubmit={doIssue}>
            <div><Label>Book</Label><select required className={sel} value={issueDlg.bookId} onChange={(e) => setIssueDlg({ ...issueDlg, bookId: e.target.value })}>
              <option value="">Select…</option>{books.map((b: Book) => <option key={b.id} value={b.id} disabled={!b.copiesAvailable}>{b.title} ({b.copiesAvailable} left)</option>)}</select></div>
            <div><Label>Borrower</Label><select required className={sel} value={issueDlg.borrowerId} onChange={(e) => setIssueDlg({ ...issueDlg, borrowerId: e.target.value })}>
              <option value="">Select…</option>{people.filter((p: any) => p.role === 'Student' || p.role === 'Teacher').map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.role})</option>)}</select></div>
            <div><Label>Due date</Label><Input type="date" required value={issueDlg.dueDate} onChange={(e) => setIssueDlg({ ...issueDlg, dueDate: e.target.value })} /></div>
            <p className="text-xs text-gray-500">A borrower can have at most 3 books out. Overdue books are fined {money(1)} per day.</p>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setIssueDlg(null)}>Cancel</Button><Button type="submit" disabled={issue.isPending}>Issue</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default LibraryAdmin;
