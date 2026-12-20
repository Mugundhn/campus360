import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Receipt, Wallet } from 'lucide-react';
import { Invoice, invoiceState, useInvoices, useMyStudents, usePayments } from '@/services/queries';
import { CURRENCY_SYMBOL, money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';
import { stateTone } from './FeesAdmin';

/** Read-only fees for a student, or for each of a parent's children. */
const FeesFamily: React.FC = () => {
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: invoices = [] } = useInvoices();
  const { data: payments = [] } = usePayments();
  const [kidId, setKidId] = useState<number | undefined>();
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);

  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kids.length) return <Empty text="No student record is linked to this account yet." />;

  const mine: Invoice[] = invoices.filter((i) => i.studentId === kidId);
  const total = mine.reduce((a, i) => a + Number(i.amount), 0);
  const paid = mine.reduce((a, i) => a + Number(i.paid), 0);
  const overdue = mine.filter((i) => invoiceState(i) === 'Overdue');
  const myPayments = payments.filter((p) => mine.some((i) => i.id === p.invoiceId));
  const titleOf = (id: number) => mine.find((i) => i.id === id)?.title ?? '';

  return (
    <div className="space-y-6">
      {kids.length > 1 && (
        <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>
          {kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
        </select>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard index={0} label="Total fees" value={total} decimals={0} prefix={CURRENCY_SYMBOL} icon={<Wallet size={22} />} tone="indigo" hint={`${mine.length} invoices`} />
        <StatCard index={1} label="Paid" value={paid} decimals={0} prefix={CURRENCY_SYMBOL} icon={<Receipt size={22} />} tone="emerald" />
        <StatCard index={2} label="Balance due" value={total - paid} decimals={0} prefix={CURRENCY_SYMBOL} icon={<Wallet size={22} />} tone={overdue.length ? 'rose' : 'amber'} hint={overdue.length ? `${overdue.length} overdue` : 'Nothing overdue'} />
      </div>

      <Panel title="Invoices" index={0}>
        <div className="space-y-3">
          {!mine.length && <Empty text="No invoices yet." />}
          {mine.map((i) => {
            const st = invoiceState(i); const pct = Math.min(100, (Number(i.paid) / Number(i.amount)) * 100);
            return (
              <Card key={i.id}><CardContent className="p-4">
                <div className="flex justify-between gap-3 flex-wrap">
                  <div><p className="font-semibold">{i.title}</p><p className="text-xs text-slate-500">Due {i.dueDate}</p></div>
                  <div className="text-right"><Badge className={stateTone(st)}>{st}</Badge>
                    <p className="text-sm mt-1">{money(i.paid)} of {money(i.amount)}</p></div>
                </div>
                <div className="h-2 bg-slate-100 rounded mt-3"><div className="h-2 rounded bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-1000" style={{ width: `${pct}%` }} /></div>
                {Number(i.balance) > 0 && <p className="text-xs text-slate-500 mt-2">Balance {money(i.balance)} — pay at the school office.</p>}
              </CardContent></Card>);
          })}
        </div>
      </Panel>

      <Panel title="Payment history" subtitle="Receipts" index={1}>
        {!myPayments.length ? <Empty text="No payments recorded yet." /> : (
          <div className="space-y-2 text-sm">
            {myPayments.map((p) => (
              <div key={p.id} className="flex justify-between border rounded-md p-3">
                <span><b>{p.receiptNo}</b> · {p.paidOn} · {p.method}<span className="text-slate-500"> — {titleOf(p.invoiceId)}</span></span>
                <span className="font-medium">{money(p.amount)}</span>
              </div>))}
          </div>)}
      </Panel>
    </div>
  );
};

export default FeesFamily;
