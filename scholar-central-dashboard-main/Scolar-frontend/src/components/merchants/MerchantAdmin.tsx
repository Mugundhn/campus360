import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Plus, Store, Trash2 } from 'lucide-react';
import {
  useDeleteOffer, useMerchantPos, useMerchants, useMerchantTerms, useMerchantTxns, useReaders, useRefundMerchantTxn, useSaveMerchant, useSaveOffer,
  useSettleMerchant, useSettlements,
} from '@/services/queries';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
const when = (t: string) => new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
const CATS = ['Stationery', 'Food', 'Services', 'Shop', 'Health', 'Other'];

const MerchantAdmin: React.FC = () => {
  const { data: merchants = [] } = useMerchants();
  const { data: terms = [] } = useMerchantTerms();
  const { data: txns = [] } = useMerchantTxns(80);
  const { data: settlements = [] } = useSettlements();
  const { data: readers = [] } = useReaders();
  const saveM = useSaveMerchant(); const saveO = useSaveOffer(); const delO = useDeleteOffer(); const settle = useSettleMerchant(); const refund = useRefundMerchantTxn(); const pos = useMerchantPos();
  const [mDlg, setMDlg] = useState<any>(null); const [oDlg, setODlg] = useState<any>(null);
  const [terminal, setTerminal] = useState<number | ''>(''); const [uid, setUid] = useState(''); const [amount, setAmount] = useState(''); const [key, setKey] = useState(newKey());
  const [out, setOut] = useState<{ ok: boolean; text: string } | null>(null);

  const live = txns.filter((t) => !t.refunded);
  const unsettled = (id: number) => live.filter((t) => t.merchantId === id && !t.settlementId);
  const owed = (id: number) => unsettled(id).reduce((n, t) => n + t.charged - t.commission, 0);
  const terminals = readers.filter((r) => r.kind === 'Merchant' && r.isActive);
  const tid = terminal || terminals[0]?.id;
  const todayStr = new Date().toDateString();

  const charge = async () => {
    if (!tid) return err(new Error('Register a Merchant terminal first (Smart Card → Readers).'));
    try {
      const r = await pos.mutateAsync({ readerId: Number(tid), uid, amount: Number(amount), key });
      setOut({ ok: r.ok, text: r.ok ? `${r.message}. Balance ${money(r.balance ?? 0)}` : `${r.result}: ${r.message}` });
      if (r.ok) { setUid(''); setAmount(''); setKey(newKey()); }
    } catch (e: any) { setOut({ ok: false, text: `${e.message}. Safe to press Charge again; the same sale will not be charged twice.` }); }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Merchants" value={merchants.filter((m) => m.isActive).length} icon={<Store size={22} />} tone="indigo" hint={`${merchants.length} registered`} />
        <StatCard index={1} label="Sales today" value={live.filter((t) => new Date(t.createdAt).toDateString() === todayStr).reduce((n, t) => n + t.charged, 0)} decimals={2} icon={<Store size={22} />} tone="emerald" />
        <StatCard index={2} label="Student discounts given" value={live.reduce((n, t) => n + t.discount, 0)} decimals={2} icon={<Store size={22} />} tone="sky" />
        <StatCard index={3} label="Owed to merchants" value={merchants.reduce((n, m) => n + owed(m.id), 0)} decimals={2} icon={<Store size={22} />} tone="amber" hint="Unsettled, after commission" />
      </div>
      <Tabs defaultValue="merchants">
        <TabsList><TabsTrigger value="merchants">Merchants</TabsTrigger><TabsTrigger value="pos">Terminal</TabsTrigger><TabsTrigger value="payments">Payments</TabsTrigger><TabsTrigger value="settlements">Settlements</TabsTrigger></TabsList>

        <TabsContent value="merchants" className="space-y-3">
          <Button onClick={() => setMDlg({ name: '', category: 'Shop', address: '', description: '', isActive: true, commission: 2, contactName: '', contactPhone: '', payoutNote: '' })}><Plus size={14} className="mr-1" />Add merchant</Button>
          <div className="grid gap-4 lg:grid-cols-2">
            {merchants.map((m) => { const t = terms.find((x) => x.merchantId === m.id); return (
              <div key={m.id} className="rounded-xl border bg-white p-4">
                <div className="flex justify-between gap-2"><div><p className="font-semibold text-lg">{m.name}</p><p className="text-xs text-slate-500">{m.category}{m.address ? ` · ${m.address}` : ''}</p></div>
                  <Badge className={m.isActive ? 'bg-green-100 text-green-800 h-fit' : 'bg-slate-100 text-slate-700 h-fit'}>{m.isActive ? 'Active' : 'Inactive'}</Badge></div>
                <p className="text-xs text-slate-500 mt-1">Commission {t?.commissionPct ?? 0}% · Owed {money(owed(m.id))}{t?.contactName ? ` · ${t.contactName} ${t.contactPhone ?? ''}` : ''}</p>
                <ul className="mt-3 space-y-1 text-sm">{m.offers?.map((o) => (
                  <li key={o.id} className="flex items-center gap-2"><Badge className={o.isActive ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'}>{o.discountPct}% off</Badge><span className="flex-1">{o.title}<span className="text-xs text-slate-400"> · {o.startsOn}{o.endsOn ? ` to ${o.endsOn}` : ' onwards'}</span></span>
                    <button className="text-xs text-slate-400 hover:text-indigo-600" onClick={() => setODlg({ ...o, endsOn: o.endsOn ?? '' })}>Edit</button>
                    <button onClick={() => window.confirm('Delete this offer?') && delO.mutate(o.id, { onError: err })}><Trash2 size={12} className="text-red-500" /></button></li>))}
                  {!m.offers?.length && <li className="text-xs text-slate-400">No offers.</li>}</ul>
                <div className="mt-3 flex gap-2 flex-wrap">
                  <Button size="sm" variant="outline" onClick={() => setODlg({ merchantId: m.id, title: 'Student discount', discountPct: 10, startsOn: new Date().toISOString().slice(0, 10), endsOn: '', isActive: true })}>Add offer</Button>
                  <Button size="sm" variant="outline" onClick={() => setMDlg({ ...m, address: m.address ?? '', description: m.description ?? '', commission: t?.commissionPct ?? 2, contactName: t?.contactName ?? '', contactPhone: t?.contactPhone ?? '', payoutNote: t?.payoutNote ?? '' })}>Edit</Button>
                  <Button size="sm" disabled={!unsettled(m.id).length || settle.isPending} onClick={() => window.confirm(`Settle ${unsettled(m.id).length} payments, payout ${money(owed(m.id))}?`) && settle.mutate(m.id, { onSuccess: () => toast({ title: 'Settlement created' }), onError: err })}>Settle</Button>
                </div></div>); })}
          </div>
        </TabsContent>

        <TabsContent value="pos">
          <div className="max-w-md rounded-xl border bg-white p-5 space-y-3">
            <p className="text-sm text-slate-500">Web terminal for testing or a counter without a card machine. Real terminals use their reader key.</p>
            <div><Label>Terminal</Label><select className={sel} value={tid ?? ''} onChange={(e) => setTerminal(Number(e.target.value))}>{terminals.map((r) => <option key={r.id} value={r.id}>{r.name} — {merchants.find((m) => m.id === r.merchantId)?.name ?? ''}</option>)}{!terminals.length && <option value="">No merchant terminal</option>}</select></div>
            <div><Label>Amount (before discount)</Label><Input type="number" min={0.01} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div><Label>Student card</Label><Input className="font-mono" value={uid} onChange={(e) => setUid(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && uid && amount && charge()} placeholder="Scan card" /></div>
            <Button disabled={!uid || !amount || pos.isPending} onClick={charge}>Charge</Button>
            {out && <div className={`rounded-md p-3 text-sm ${out.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{out.text}</div>}
          </div>
        </TabsContent>

        <TabsContent value="payments">
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Merchant</TableHead><TableHead>Student</TableHead><TableHead>Charged</TableHead><TableHead>Discount</TableHead><TableHead>Commission</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!txns.length && <TableRow><TableCell colSpan={7} className="text-center text-gray-500">No payments yet.</TableCell></TableRow>}
              {txns.map((t) => (
                <TableRow key={t.id}><TableCell className="text-xs">{when(t.createdAt)}</TableCell><TableCell>{t.merchant?.name}</TableCell><TableCell>{t.student?.name}</TableCell>
                  <TableCell>{money(t.charged)}</TableCell><TableCell>{t.discount ? money(t.discount) : '—'}</TableCell><TableCell>{money(t.commission)}</TableCell>
                  <TableCell>{t.refunded ? <Badge className="bg-sky-100 text-sky-800">Refunded</Badge> : t.settlementId ? <Badge className="bg-slate-100 text-slate-700">Settled</Badge>
                    : <Button size="sm" variant="outline" onClick={() => window.confirm(`Refund ${money(t.charged)} to ${t.student?.name}?`) && refund.mutate(t.id, { onSuccess: () => toast({ title: 'Refunded' }), onError: err })}>Refund</Button>}</TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="settlements">
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Merchant</TableHead><TableHead>Payments</TableHead><TableHead>Charged</TableHead><TableHead>Commission</TableHead><TableHead>Payout</TableHead></TableRow></TableHeader>
            <TableBody>
              {!settlements.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No settlements yet.</TableCell></TableRow>}
              {settlements.map((s) => (
                <TableRow key={s.id}><TableCell className="text-xs">{when(s.createdAt)}</TableCell><TableCell>{s.merchant?.name}</TableCell><TableCell>{s.txnCount}</TableCell>
                  <TableCell>{money(s.grossCharged)}</TableCell><TableCell>{money(s.commission)}</TableCell><TableCell className="font-semibold">{money(s.payout)}</TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!mDlg} onOpenChange={(o) => !o && setMDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{mDlg?.id ? 'Edit merchant' : 'Add merchant'}</DialogTitle></DialogHeader>
        {mDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await saveM.mutateAsync({ id: mDlg.id, name: mDlg.name, category: mDlg.category, address: mDlg.address, description: mDlg.description, isActive: mDlg.isActive, commission: Number(mDlg.commission), contactName: mDlg.contactName, contactPhone: mDlg.contactPhone, payoutNote: mDlg.payoutNote }); toast({ title: 'Merchant saved' }); setMDlg(null); } catch (e2) { err(e2); } }}>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input required value={mDlg.name} onChange={(e) => setMDlg({ ...mDlg, name: e.target.value })} /></div>
            <div><Label>Category</Label><select className={sel} value={mDlg.category} onChange={(e) => setMDlg({ ...mDlg, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="col-span-2"><Label>Address</Label><Input value={mDlg.address} onChange={(e) => setMDlg({ ...mDlg, address: e.target.value })} /></div>
            <div className="col-span-2"><Label>Description</Label><Input value={mDlg.description} onChange={(e) => setMDlg({ ...mDlg, description: e.target.value })} /></div>
            <div><Label>Commission %</Label><Input type="number" min={0} max={30} step="0.1" value={mDlg.commission} onChange={(e) => setMDlg({ ...mDlg, commission: e.target.value })} /></div>
            <label className="flex items-end gap-2 text-sm pb-2"><input type="checkbox" checked={mDlg.isActive} onChange={(e) => setMDlg({ ...mDlg, isActive: e.target.checked })} />Accepting cards</label>
            <div><Label>Contact</Label><Input value={mDlg.contactName} onChange={(e) => setMDlg({ ...mDlg, contactName: e.target.value })} /></div>
            <div><Label>Phone</Label><Input value={mDlg.contactPhone} onChange={(e) => setMDlg({ ...mDlg, contactPhone: e.target.value })} /></div>
            <div className="col-span-2"><Label>Payout note (bank / UPI, office only)</Label><Input value={mDlg.payoutNote} onChange={(e) => setMDlg({ ...mDlg, payoutNote: e.target.value })} /></div></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setMDlg(null)}>Cancel</Button><Button type="submit" disabled={saveM.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!oDlg} onOpenChange={(o) => !o && setODlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{oDlg?.id ? 'Edit offer' : 'Add offer'}</DialogTitle></DialogHeader>
        {oDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await saveO.mutateAsync({ id: oDlg.id, merchantId: oDlg.merchantId, title: oDlg.title, discountPct: Number(oDlg.discountPct), startsOn: oDlg.startsOn, endsOn: oDlg.endsOn || null, isActive: oDlg.isActive }); toast({ title: 'Offer saved' }); setODlg(null); } catch (e2) { err(e2); } }}>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Label>Title</Label><Input required value={oDlg.title} onChange={(e) => setODlg({ ...oDlg, title: e.target.value })} /></div>
            <div><Label>Discount %</Label><Input required type="number" min={0.1} max={50} step="0.1" value={oDlg.discountPct} onChange={(e) => setODlg({ ...oDlg, discountPct: e.target.value })} /></div>
            <label className="flex items-end gap-2 text-sm pb-2"><input type="checkbox" checked={oDlg.isActive} onChange={(e) => setODlg({ ...oDlg, isActive: e.target.checked })} />Active</label>
            <div><Label>Starts</Label><Input required type="date" value={oDlg.startsOn} onChange={(e) => setODlg({ ...oDlg, startsOn: e.target.value })} /></div>
            <div><Label>Ends (optional)</Label><Input type="date" value={oDlg.endsOn} onChange={(e) => setODlg({ ...oDlg, endsOn: e.target.value })} /></div></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setODlg(null)}>Cancel</Button><Button type="submit" disabled={saveO.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default MerchantAdmin;
