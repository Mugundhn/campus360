import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { CreditCard, KeyRound, Nfc, Plus, Radio, Trash2, Zap } from 'lucide-react';
import {
  CardStatus, ReaderKind, useCards, useCreateReader, useDeleteReader, useIssueCard, useReaders, useReplaceCard, useRotateReaderKey,
  useMerchants, useSaveReader, useSetCardStatus, useSimulateTap, useStudents, useTapEvents, useVehicles,
} from '@/services/queries';
import StatCard from '@/components/dashboard/AnimatedStatCard';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
const KINDS: ReaderKind[] = ['Gate', 'Bus', 'Canteen', 'Library', 'Merchant'];
const statusTone: Record<string, string> = { Active: 'bg-green-100 text-green-800', Blocked: 'bg-amber-100 text-amber-800', Lost: 'bg-red-100 text-red-800', Retired: 'bg-slate-100 text-slate-700' };
const when = (t?: string | null) => (t ? new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Never');
const online = (t?: string | null) => !!t && Date.now() - new Date(t).getTime() < 10 * 60 * 1000;

const CardsAdmin: React.FC = () => {
  const { data: cards = [] } = useCards();
  const { data: readers = [] } = useReaders();
  const { data: taps = [] } = useTapEvents(100);
  const { data: students = [] } = useStudents();
  const { data: vehicles = [] } = useVehicles();
  const { data: merchants = [] } = useMerchants();
  const issue = useIssueCard(); const replace = useReplaceCard(); const setStatus = useSetCardStatus();
  const createReader = useCreateReader(); const saveReader = useSaveReader(); const delReader = useDeleteReader(); const rotate = useRotateReaderKey(); const sim = useSimulateTap();
  const [iDlg, setIDlg] = useState<any>(null); const [rpDlg, setRpDlg] = useState<any>(null); const [rdDlg, setRdDlg] = useState<any>(null);
  const [keyDlg, setKeyDlg] = useState<{ name: string; key: string } | null>(null); const [simDlg, setSimDlg] = useState<any>(null);
  const [simOut, setSimOut] = useState<{ result: string; ok: boolean; message: string } | null>(null);

  const active = cards.filter((c) => c.status === 'Active');
  const without = students.filter((s) => !active.some((c) => c.studentId === s.id));
  const today = taps.filter((t) => new Date(t.tappedAt).toDateString() === new Date().toDateString());

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Active cards" value={active.length} icon={<CreditCard size={22} />} tone="indigo" hint={`${cards.length - active.length} blocked, lost or retired`} />
        <StatCard index={1} label="Students without a card" value={without.length} icon={<Nfc size={22} />} tone="amber" />
        <StatCard index={2} label="Readers online" value={readers.filter((r) => r.isActive && online(r.lastSeenAt)).length} icon={<Radio size={22} />} tone="emerald" hint={`${readers.length} registered`} />
        <StatCard index={3} label="Taps today" value={today.length} icon={<Zap size={22} />} tone="sky" hint={`${today.filter((t) => t.result !== 'Accepted').length} rejected`} />
      </div>

      <Tabs defaultValue="cards">
        <TabsList><TabsTrigger value="cards">Cards</TabsTrigger><TabsTrigger value="readers">Readers</TabsTrigger><TabsTrigger value="taps">Tap log</TabsTrigger></TabsList>

        <TabsContent value="cards" className="space-y-3">
          <Button onClick={() => setIDlg({ studentId: '', uid: '' })}><Plus size={14} className="mr-1" />Issue card</Button>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Card no.</TableHead><TableHead>Status</TableHead><TableHead>Issued</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!cards.length && <TableRow><TableCell colSpan={5} className="text-center text-gray-500">No cards issued yet.</TableCell></TableRow>}
              {cards.map((c) => (
                <TableRow key={c.id}><TableCell className="font-medium">{c.student?.name}<p className="text-xs text-gray-400">{c.student?.rollNumber}</p></TableCell>
                  <TableCell className="font-mono text-xs">{c.uid}</TableCell>
                  <TableCell><Badge className={statusTone[c.status]}>{c.status}</Badge></TableCell>
                  <TableCell className="text-xs">{when(c.issuedAt)}</TableCell>
                  <TableCell><div className="flex gap-1 flex-wrap">
                    {c.status === 'Active' && <Button size="sm" variant="outline" onClick={() => window.confirm('Block this card? It stops working at every reader.') && setStatus.mutate({ id: c.id, status: 'Blocked' }, { onSuccess: () => toast({ title: 'Card blocked' }), onError: err })}>Block</Button>}
                    {c.status === 'Blocked' && <Button size="sm" variant="outline" onClick={() => setStatus.mutate({ id: c.id, status: 'Active' }, { onSuccess: () => toast({ title: 'Card re-activated' }), onError: err })}>Re-activate</Button>}
                    {c.status !== 'Retired' && c.status !== 'Lost' && <Button size="sm" variant="outline" onClick={() => setRpDlg({ cardId: c.id, name: c.student?.name, uid: '', oldStatus: 'Lost' })}>Replace</Button>}
                  </div></TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="readers" className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <Button onClick={() => setRdDlg({ name: '', kind: 'Gate', location: '', vehicleId: '', merchantId: '' })}><Plus size={14} className="mr-1" />Register reader</Button>
            <Button variant="outline" disabled={!readers.length} onClick={() => { setSimOut(null); setSimDlg({ readerId: readers[0]?.id ?? '', uid: '' }); }}><Zap size={14} className="mr-1" />Simulate a tap</Button>
          </div>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Reader</TableHead><TableHead>Kind</TableHead><TableHead>Location / vehicle</TableHead><TableHead>Last seen</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!readers.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No readers registered.</TableCell></TableRow>}
              {readers.map((r) => (
                <TableRow key={r.id}><TableCell className="font-medium">{r.name}</TableCell><TableCell>{r.kind}</TableCell><TableCell>{r.kind === 'Bus' ? vehicles.find((v) => v.id === r.vehicleId)?.regNo ?? 'No vehicle' : r.kind === 'Merchant' ? merchants.find((m) => m.id === r.merchantId)?.name ?? 'No merchant' : r.location}</TableCell>
                  <TableCell className="text-xs">{when(r.lastSeenAt)}</TableCell>
                  <TableCell><Badge className={!r.isActive ? 'bg-slate-100 text-slate-700' : online(r.lastSeenAt) ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>{!r.isActive ? 'Off' : online(r.lastSeenAt) ? 'Online' : 'Idle'}</Badge></TableCell>
                  <TableCell><div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => setRdDlg({ ...r, location: r.location ?? '', vehicleId: r.vehicleId ?? '', merchantId: r.merchantId ?? '' })}>Edit</Button>
                    <Button size="sm" variant="outline" title="Issue a new key; the old one stops working" onClick={() => window.confirm('Rotate the key? The reader stops working until it is updated with the new key.') && rotate.mutate(r.id, { onSuccess: (key) => setKeyDlg({ name: r.name, key }), onError: err })}><KeyRound size={13} /></Button>
                    <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this reader? Its tap history is kept.') && delReader.mutate(r.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button></div></TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="taps">
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Reader</TableHead><TableHead>Student</TableHead><TableHead>Card</TableHead><TableHead>Result</TableHead></TableRow></TableHeader>
            <TableBody>
              {!taps.length && <TableRow><TableCell colSpan={5} className="text-center text-gray-500">No taps recorded yet.</TableCell></TableRow>}
              {taps.map((t) => (
                <TableRow key={t.id}><TableCell className="text-xs">{when(t.tappedAt)}</TableCell><TableCell>{t.reader?.name ?? '—'}<p className="text-xs text-gray-400">{t.reader?.kind}</p></TableCell>
                  <TableCell>{t.student?.name ?? '—'}</TableCell><TableCell className="font-mono text-xs">{t.cardUid}</TableCell>
                  <TableCell><Badge className={t.result === 'Accepted' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{t.result}</Badge></TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!iDlg} onOpenChange={(o) => !o && setIDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Issue card</DialogTitle><DialogDescription>Scan the card with a reader or type the number printed on it.</DialogDescription></DialogHeader>
        {iDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await issue.mutateAsync({ studentId: Number(iDlg.studentId), uid: iDlg.uid }); toast({ title: 'Card issued' }); setIDlg(null); } catch (e2) { err(e2); } }}>
          <div><Label>Student (without an active card)</Label><select required className={sel} value={iDlg.studentId} onChange={(e) => setIDlg({ ...iDlg, studentId: e.target.value })}><option value="">Select…</option>{without.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.rollNumber}</option>)}</select></div>
          <div><Label>Card number (hex)</Label><Input required className="font-mono" placeholder="04A1B2C3D4" value={iDlg.uid} onChange={(e) => setIDlg({ ...iDlg, uid: e.target.value })} /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setIDlg(null)}>Cancel</Button><Button type="submit" disabled={issue.isPending}>Issue</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!rpDlg} onOpenChange={(o) => !o && setRpDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Replace card for {rpDlg?.name}</DialogTitle><DialogDescription>The old card stops working immediately and the family is notified.</DialogDescription></DialogHeader>
        {rpDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await replace.mutateAsync({ cardId: rpDlg.cardId, newUid: rpDlg.uid, oldStatus: rpDlg.oldStatus }); toast({ title: 'Card replaced' }); setRpDlg(null); } catch (e2) { err(e2); } }}>
          <div><Label>Old card is</Label><select className={sel} value={rpDlg.oldStatus} onChange={(e) => setRpDlg({ ...rpDlg, oldStatus: e.target.value })}><option value="Lost">Lost</option><option value="Retired">Damaged / retired</option><option value="Blocked">Blocked</option></select></div>
          <div><Label>New card number (hex)</Label><Input required className="font-mono" value={rpDlg.uid} onChange={(e) => setRpDlg({ ...rpDlg, uid: e.target.value })} /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setRpDlg(null)}>Cancel</Button><Button type="submit" disabled={replace.isPending}>Replace</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!rdDlg} onOpenChange={(o) => !o && setRdDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{rdDlg?.id ? 'Edit reader' : 'Register reader'}</DialogTitle></DialogHeader>
        {rdDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try {
          if (rdDlg.id) { if (rdDlg.kind === 'Bus' && !rdDlg.vehicleId) throw new Error('Choose the vehicle this bus reader is fitted in'); if (rdDlg.kind === 'Merchant' && !rdDlg.merchantId) throw new Error('Choose the merchant this terminal belongs to'); await saveReader.mutateAsync({ id: rdDlg.id, name: rdDlg.name, kind: rdDlg.kind, location: rdDlg.location || null, vehicleId: rdDlg.kind === 'Bus' ? Number(rdDlg.vehicleId) : null, merchantId: rdDlg.kind === 'Merchant' ? Number(rdDlg.merchantId) : null, isActive: rdDlg.isActive }); toast({ title: 'Reader saved' }); }
          else { const key = await createReader.mutateAsync({ name: rdDlg.name, kind: rdDlg.kind, location: rdDlg.location, vehicleId: rdDlg.vehicleId ? Number(rdDlg.vehicleId) : null, merchantId: rdDlg.merchantId ? Number(rdDlg.merchantId) : null }); setKeyDlg({ name: rdDlg.name, key }); }
          setRdDlg(null); } catch (e2) { err(e2); } }}>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input required value={rdDlg.name} onChange={(e) => setRdDlg({ ...rdDlg, name: e.target.value })} /></div>
            <div><Label>Kind</Label><select className={sel} value={rdDlg.kind} onChange={(e) => setRdDlg({ ...rdDlg, kind: e.target.value })}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></div>
            {rdDlg.kind === 'Bus' && <div className="col-span-2"><Label>Vehicle this reader is fitted in</Label><select required className={sel} value={rdDlg.vehicleId} onChange={(e) => setRdDlg({ ...rdDlg, vehicleId: e.target.value })}><option value="">Select…</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.regNo} ({v.vehicleType})</option>)}</select></div>}
            {rdDlg.kind === 'Merchant' && <div className="col-span-2"><Label>Merchant this terminal belongs to</Label><select required className={sel} value={rdDlg.merchantId} onChange={(e) => setRdDlg({ ...rdDlg, merchantId: e.target.value })}><option value="">Select…</option>{merchants.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>}
            <div className="col-span-2"><Label>Location</Label><Input value={rdDlg.location} onChange={(e) => setRdDlg({ ...rdDlg, location: e.target.value })} /></div>
            {rdDlg.id && <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={rdDlg.isActive} onChange={(e) => setRdDlg({ ...rdDlg, isActive: e.target.checked })} />Reader is switched on</label>}
          </div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setRdDlg(null)}>Cancel</Button><Button type="submit" disabled={saveReader.isPending || createReader.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!keyDlg} onOpenChange={(o) => !o && setKeyDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Reader key for {keyDlg?.name}</DialogTitle><DialogDescription>Copy it now into the reader's settings. For security it is shown only once and cannot be viewed again.</DialogDescription></DialogHeader>
        <Input readOnly className="font-mono text-xs" value={keyDlg?.key ?? ''} onFocus={(e) => e.currentTarget.select()} />
        <DialogFooter><Button variant="outline" onClick={() => { navigator.clipboard?.writeText(keyDlg?.key ?? ''); toast({ title: 'Copied' }); }}>Copy</Button><Button onClick={() => setKeyDlg(null)}>Done</Button></DialogFooter>
      </DialogContent></Dialog>

      <Dialog open={!!simDlg} onOpenChange={(o) => !o && setSimDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Simulate a tap</DialogTitle><DialogDescription>Acts as the chosen reader, with no hardware, and records a real tap event.</DialogDescription></DialogHeader>
        {simDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { setSimOut(await sim.mutateAsync({ readerId: Number(simDlg.readerId), uid: simDlg.uid })); } catch (e2) { err(e2); } }}>
          <div><Label>Reader</Label><select className={sel} value={simDlg.readerId} onChange={(e) => setSimDlg({ ...simDlg, readerId: e.target.value })}>{readers.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.kind})</option>)}</select></div>
          <div><Label>Card number</Label><select className={sel} value={simDlg.uid} onChange={(e) => setSimDlg({ ...simDlg, uid: e.target.value })}><option value="">Pick a card or type below…</option>{cards.map((c) => <option key={c.id} value={c.uid}>{c.student?.name} — {c.status}</option>)}</select>
            <Input className="font-mono mt-2" placeholder="or type any card number" value={simDlg.uid} onChange={(e) => setSimDlg({ ...simDlg, uid: e.target.value })} /></div>
          {simOut && <div className={`rounded-md p-3 text-sm ${simOut.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}><b>{simOut.result}</b> — {simOut.message}</div>}
          <DialogFooter><Button type="button" variant="outline" onClick={() => setSimDlg(null)}>Close</Button><Button type="submit" disabled={sim.isPending || !simDlg.uid}>Tap</Button></DialogFooter></form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default CardsAdmin;
