import React, { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { BellRing, Plus, Receipt, Search, Trash2, Wallet } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import {
  Invoice, invoiceState, useClasses, useCreateInvoices, useDeleteInvoice, useInvoices, usePayments, useRecordPayment, useSendReminders, useStudents,
} from '@/services/queries';
import { CURRENCY_SYMBOL, money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import { Donut, Legend } from '@/components/dashboard/charts';
import Panel from '@/components/dashboard/Panel';

const today = () => new Date().toISOString().split('T')[0];
const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
export const stateTone = (s: string) =>
  s === 'Paid' ? 'bg-green-100 text-green-800' : s === 'Overdue' ? 'bg-red-100 text-red-800' : s === 'Partial' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
const METHODS = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Cheque'];

const FeesAdmin: React.FC = () => {
  const { user } = useAuth();
  const { data: invoices = [] } = useInvoices();
  const { data: payments = [] } = usePayments();
  const { data: students = [] } = useStudents();
  const { data: classes = [] } = useClasses();
  const create = useCreateInvoices();
  const pay = useRecordPayment();
  const del = useDeleteInvoice();
  const remind = useSendReminders();

  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'All' | 'Overdue' | 'Due' | 'Partial' | 'Paid'>('All');
  const [invDlg, setInvDlg] = useState<any>(null);
  const [payDlg, setPayDlg] = useState<any>(null);
  const [historyOf, setHistoryOf] = useState<Invoice | null>(null);

  const nameOf = (id: number) => students.find((s) => s.id === id);
  const billed = invoices.reduce((a, i) => a + Number(i.amount), 0);
  const collected = invoices.reduce((a, i) => a + Number(i.paid), 0);
  const overdue = invoices.filter((i) => invoiceState(i) === 'Overdue');
  const overdueAmt = overdue.reduce((a, i) => a + Number(i.balance), 0);
  const split = [
    { name: 'Paid', value: invoices.filter((i) => invoiceState(i) === 'Paid').length, color: '#10B981' },
    { name: 'Partial', value: invoices.filter((i) => invoiceState(i) === 'Partial').length, color: '#F59E0B' },
    { name: 'Due', value: invoices.filter((i) => invoiceState(i) === 'Due').length, color: '#6366F1' },
    { name: 'Overdue', value: overdue.length, color: '#EF4444' },
  ].filter((x) => x.value > 0);

  const rows = useMemo(() => invoices.filter((i) => {
    const s = nameOf(i.studentId);
    return (filter === 'All' || invoiceState(i) === filter) && `${i.title} ${s?.name ?? ''} ${s?.rollNumber ?? ''}`.toLowerCase().includes(q.toLowerCase());
  }), [invoices, students, q, filter]);

  const run = async (fn: () => Promise<unknown>, ok: string, close: () => void) => {
    try { await fn(); toast({ title: ok }); close(); } catch (e) { err(e); }
  };

  const targetStudents = (d: any) =>
    d.target === 'all' ? students : d.target === 'class' ? students.filter((s) => String(s.classId) === d.classId) : students.filter((s) => String(s.id) === d.studentId);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Total billed" value={billed} decimals={0} prefix={CURRENCY_SYMBOL} icon={<Wallet size={22} />} tone="indigo" hint={`${invoices.length} invoices`} />
        <StatCard index={1} label="Collected" value={collected} decimals={0} prefix={CURRENCY_SYMBOL} icon={<Receipt size={22} />} tone="emerald" hint={billed ? `${Math.round((collected / billed) * 100)}% of billed` : undefined} />
        <StatCard index={2} label="Outstanding" value={billed - collected} decimals={0} prefix={CURRENCY_SYMBOL} icon={<Wallet size={22} />} tone="amber" hint="Still to collect" />
        <StatCard index={3} label="Overdue" value={overdueAmt} decimals={0} prefix={CURRENCY_SYMBOL} icon={<BellRing size={22} />} tone={overdue.length ? 'rose' : 'emerald'} hint={`${overdue.length} invoices`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel index={0} title="Invoice status" className="lg:order-2">
          {split.length ? <><Donut data={split} centerValue={invoices.length} centerLabel="invoices" height={190} /><Legend data={split} /></> : <p className="text-sm text-slate-400">No invoices yet.</p>}
        </Panel>
        <div className="lg:col-span-2 lg:order-1">
          <div className="flex gap-3 mb-3 flex-wrap items-center">
            <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input className="pl-8 w-[230px]" placeholder="Search student or fee…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <select className="border rounded-md px-2 py-2 text-sm bg-white" value={filter} onChange={(e) => setFilter(e.target.value as any)}>
              {['All', 'Overdue', 'Due', 'Partial', 'Paid'].map((f) => <option key={f}>{f}</option>)}</select>
            <Button onClick={() => setInvDlg({ title: '', amount: '', dueDate: today(), target: 'all', classId: '', studentId: '' })}><Plus size={14} className="mr-1" />Create invoices</Button>
            <Button variant="outline" disabled={remind.isPending} onClick={() => remind.mutate(undefined, {
              onSuccess: (n) => toast({ title: n ? `${n} reminder(s) sent` : 'No new reminders to send', description: n ? 'Families were notified of overdue fees.' : 'Everyone overdue was already reminded today.' }),
              onError: err })}><BellRing size={14} className="mr-1" />Send reminders</Button>
          </div>
          <Card><CardContent className="p-2 overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Fee</TableHead><TableHead>Due</TableHead><TableHead>Amount</TableHead><TableHead>Paid</TableHead><TableHead>Balance</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {!rows.length && <TableRow><TableCell colSpan={8} className="text-center text-gray-500">No invoices.</TableCell></TableRow>}
                {rows.map((i) => {
                  const st = invoiceState(i); const s = nameOf(i.studentId);
                  return (
                    <TableRow key={i.id}>
                      <TableCell><p className="font-medium">{s?.name ?? '-'}</p><p className="text-xs text-gray-400">{s?.className}</p></TableCell>
                      <TableCell>{i.title}</TableCell><TableCell>{i.dueDate}</TableCell>
                      <TableCell>{money(i.amount)}</TableCell><TableCell>{money(i.paid)}</TableCell><TableCell className="font-medium">{money(i.balance)}</TableCell>
                      <TableCell><Badge className={stateTone(st)}>{st}</Badge></TableCell>
                      <TableCell><div className="flex gap-1">
                        {st !== 'Paid' && <Button size="sm" onClick={() => setPayDlg({ invoice: i, amount: String(i.balance), method: 'Cash', paidOn: today(), note: '' })}>Record payment</Button>}
                        <Button size="icon" variant="ghost" onClick={() => setHistoryOf(i)}><Receipt size={14} /></Button>
                        <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this invoice and its payments?') && del.mutate(i.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button>
                      </div></TableCell>
                    </TableRow>);
                })}
              </TableBody>
            </Table>
          </CardContent></Card>
        </div>
      </div>

      {/* Create invoices */}
      <Dialog open={!!invDlg} onOpenChange={(o) => !o && setInvDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Create invoices</DialogTitle></DialogHeader>
        {invDlg && (
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const ids = targetStudents(invDlg).map((s) => s.id);
            if (!ids.length) { toast({ title: 'No students match', variant: 'destructive' }); return; }
            run(() => create.mutateAsync({ studentIds: ids, title: invDlg.title, amount: Number(invDlg.amount), dueDate: invDlg.dueDate, createdBy: String(user!.id) }),
              `${ids.length} invoice(s) created`, () => setInvDlg(null));
          }}>
            <div><Label>Fee name</Label><Input required placeholder="e.g. Tuition Fee - Term 2" value={invDlg.title} onChange={(e) => setInvDlg({ ...invDlg, title: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Amount per student</Label><Input type="number" min={1} step="0.01" required value={invDlg.amount} onChange={(e) => setInvDlg({ ...invDlg, amount: e.target.value })} /></div>
              <div><Label>Due date</Label><Input type="date" required value={invDlg.dueDate} onChange={(e) => setInvDlg({ ...invDlg, dueDate: e.target.value })} /></div>
            </div>
            <div><Label>Bill</Label>
              <select className={sel} value={invDlg.target} onChange={(e) => setInvDlg({ ...invDlg, target: e.target.value })}>
                <option value="all">All students</option><option value="class">A whole class</option><option value="student">One student</option></select></div>
            {invDlg.target === 'class' && <div><Label>Class</Label><select required className={sel} value={invDlg.classId} onChange={(e) => setInvDlg({ ...invDlg, classId: e.target.value })}>
              <option value="">Select…</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>}
            {invDlg.target === 'student' && <div><Label>Student</Label><select required className={sel} value={invDlg.studentId} onChange={(e) => setInvDlg({ ...invDlg, studentId: e.target.value })}>
              <option value="">Select…</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>)}</select></div>}
            <p className="text-xs text-gray-500">{targetStudents(invDlg).length} student(s) will be billed and their families notified.</p>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setInvDlg(null)}>Cancel</Button><Button type="submit" disabled={create.isPending}>Create</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>

      {/* Record payment */}
      <Dialog open={!!payDlg} onOpenChange={(o) => !o && setPayDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Record payment — {payDlg?.invoice.title}</DialogTitle></DialogHeader>
        {payDlg && (
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            run(() => pay.mutateAsync({ invoiceId: payDlg.invoice.id, amount: Number(payDlg.amount), method: payDlg.method, paidOn: payDlg.paidOn, note: payDlg.note, recordedBy: String(user!.id) }),
              'Payment recorded', () => setPayDlg(null));
          }}>
            <p className="text-sm text-gray-600">{nameOf(payDlg.invoice.studentId)?.name} · balance {money(payDlg.invoice.balance)}</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Amount</Label><Input type="number" min={0.01} step="0.01" max={payDlg.invoice.balance} required value={payDlg.amount} onChange={(e) => setPayDlg({ ...payDlg, amount: e.target.value })} /></div>
              <div><Label>Method</Label><select className={sel} value={payDlg.method} onChange={(e) => setPayDlg({ ...payDlg, method: e.target.value })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></div>
              <div><Label>Date</Label><Input type="date" required value={payDlg.paidOn} onChange={(e) => setPayDlg({ ...payDlg, paidOn: e.target.value })} /></div>
              <div><Label>Note</Label><Input value={payDlg.note} onChange={(e) => setPayDlg({ ...payDlg, note: e.target.value })} /></div>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setPayDlg(null)}>Cancel</Button><Button type="submit" disabled={pay.isPending}>Record</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>

      {/* Payment history */}
      <Dialog open={!!historyOf} onOpenChange={(o) => !o && setHistoryOf(null)}><DialogContent>
        <DialogHeader><DialogTitle>Payments — {historyOf?.title}</DialogTitle></DialogHeader>
        {historyOf && (
          <div className="space-y-2 text-sm">
            {payments.filter((p) => p.invoiceId === historyOf.id).map((p) => (
              <div key={p.id} className="flex justify-between border rounded-md p-2">
                <span><b>{p.receiptNo}</b> · {p.paidOn} · {p.method}</span><span className="font-medium">{money(p.amount)}</span>
              </div>))}
            {!payments.some((p) => p.invoiceId === historyOf.id) && <p className="text-gray-500">No payments yet.</p>}
          </div>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default FeesAdmin;
