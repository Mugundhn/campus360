import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Wallet } from 'lucide-react';
import { useAllocations, useHostelRequests, useMyStudents, useRaiseRequest } from '@/services/queries';
import { money } from '@/lib/format';
import Panel, { Empty } from '@/components/dashboard/Panel';
import { reqTone } from './HostelAdmin';

/** A student's (or a parent's child's) hostel room, history and service requests. */
const HostelFamily: React.FC = () => {
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: allocs = [] } = useAllocations();
  const { data: requests = [] } = useHostelRequests();
  const raise = useRaiseRequest();
  const [kidId, setKidId] = useState<number | undefined>();
  const [form, setForm] = useState({ category: 'Maintenance', description: '' });
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);

  const kid = kids.find((k) => k.id === kidId);
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid) return <Empty text="No student record is linked to this account yet." />;

  const mine = allocs.filter((a) => a.studentId === kid.id);
  const current = mine.find((a) => !a.toDate);
  const myReqs = requests.filter((r) => r.studentId === kid.id);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await raise.mutateAsync({ studentId: kid.id, ...form }); toast({ title: 'Request sent', description: 'The hostel office has been notified.' }); setForm({ ...form, description: '' }); }
    catch (e2: any) { toast({ title: 'Could not send', description: e2.message, variant: 'destructive' }); }
  };

  return (
    <div className="space-y-6">
      {kids.length > 1 && <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>}

      {current ? (
        <Panel title={`Block ${current.room?.block} · Room ${current.room?.roomNo}`} subtitle={`${kid.name} — since ${current.fromDate}`}>
          <div className="flex gap-6 flex-wrap text-sm"><span>Floor <b>{current.room?.floor}</b></span><span>Type <b>{current.room?.roomType}</b></span>
            <span className="flex items-center gap-1"><Wallet size={14} />Rent <b>{money(current.room?.monthlyRent ?? 0)}</b> / month</span></div>
        </Panel>
      ) : <Panel title="No hostel room"><Empty text={`${kid.name} has no hostel room allotted. Contact the hostel office to apply.`} /></Panel>}

      {current && (
        <Panel title="Raise a request" subtitle="Maintenance, cleaning, food or any other hostel issue" index={1}>
          <form className="grid gap-3 md:grid-cols-4" onSubmit={send}>
            <div><Label>Type</Label><select className="w-full border rounded-md px-2 py-2 text-sm bg-white" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{['Maintenance', 'Cleaning', 'Food', 'Safety', 'Other'].map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="md:col-span-2"><Label>What is the problem?</Label><Input required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="flex items-end"><Button type="submit" disabled={raise.isPending}>Send</Button></div>
          </form>
        </Panel>)}

      <Panel title="Requests" index={2}>
        {!myReqs.length ? <Empty text="No requests yet." /> : <div className="space-y-2">{myReqs.map((r) => (
          <div key={r.id} className="rounded-lg border p-3 flex justify-between gap-3 flex-wrap">
            <div><p className="font-medium">{r.category}</p><p className="text-sm text-slate-600">{r.description}</p>{r.response && <p className="text-sm text-emerald-800 mt-1">Reply: {r.response}</p>}</div>
            <Badge className={reqTone(r.status)}>{r.status}</Badge></div>))}</div>}
      </Panel>

      {mine.length > 1 && (
        <Panel title="Room history" index={3}><div className="space-y-1 text-sm">{mine.map((a) => <p key={a.id}>{a.room?.block}-{a.room?.roomNo} · {a.fromDate} → {a.toDate ?? 'present'}</p>)}</div></Panel>)}
    </div>
  );
};

export default HostelFamily;
