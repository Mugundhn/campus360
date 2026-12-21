import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useDeleteMenuItem, useMenu, useOrders, usePosCheckout, useReaders, useRefundOrder, useSaveMenuItem } from '@/services/queries';
import { money } from '@/lib/format';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

const QKEY = 'campus360.pos.queue';
type Queued = { readerId: number; uid: string; items: { item_id: number; qty: number }[]; key: string; total: number; at: string };
const loadQ = (): Queued[] => { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch { return []; } };
const saveQ = (q: Queued[]) => localStorage.setItem(QKEY, JSON.stringify(q));
const isNetwork = (m: string) => /fetch|network|failed to|offline|timeout/i.test(m);

const CanteenAdmin: React.FC = () => {
  const { data: menu = [] } = useMenu();
  const { data: readers = [] } = useReaders();
  const { data: orders = [] } = useOrders(60);
  const checkout = usePosCheckout(); const saveItem = useSaveMenuItem(); const delItem = useDeleteMenuItem(); const refund = useRefundOrder();
  const canteens = readers.filter((r) => r.kind === 'Canteen' && r.isActive);
  const [readerId, setReaderId] = useState<number | ''>('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [uid, setUid] = useState('');
  const [key, setKey] = useState(newKey());
  const [out, setOut] = useState<{ ok: boolean; text: string } | null>(null);
  const [iDlg, setIDlg] = useState<any>(null);
  const [queue, setQueue] = useState<Queued[]>(loadQ);
  const busy = useRef(false);

  // Sales taken while offline wait here and are sent with their original key, so a resend can never double-charge.
  const flush = useCallback(async () => {
    if (busy.current) return; busy.current = true;
    let q = loadQ(); const declined: string[] = [];
    for (const sale of [...q]) {
      try {
        const r = await checkout.mutateAsync({ readerId: sale.readerId, uid: sale.uid, items: sale.items, key: sale.key });
        if (!r.ok) declined.push(`${money(sale.total)}: ${r.result}`);
        q = q.filter((x) => x.key !== sale.key); saveQ(q); setQueue(q);
      } catch (e: any) { if (isNetwork(e.message)) break; q = q.filter((x) => x.key !== sale.key); saveQ(q); setQueue(q); declined.push(`${money(sale.total)}: ${e.message}`); }
    }
    busy.current = false;
    if (declined.length) toast({ title: 'Some offline sales were declined', description: declined.join(' · '), variant: 'destructive' });
  }, [checkout]);
  useEffect(() => { const t = setInterval(() => { if (loadQ().length) flush(); }, 30000); window.addEventListener('online', flush); return () => { clearInterval(t); window.removeEventListener('online', flush); }; }, [flush]);

  const lines = useMemo(() => menu.filter((m) => cart[m.id]).map((m) => ({ m, qty: cart[m.id] })), [menu, cart]);
  const total = lines.reduce((n, l) => n + l.m.price * l.qty, 0);
  const rid = readerId || canteens[0]?.id;
  const add = (id: number, d: number) => setCart((c) => { const q = Math.max(0, Math.min(20, (c[id] ?? 0) + d)); const n = { ...c }; if (q) n[id] = q; else delete n[id]; return n; });

  const charge = async () => {
    if (!rid) return err(new Error('Register a Canteen reader first (Smart Card → Readers).'));
    try {
      const r = await checkout.mutateAsync({ readerId: Number(rid), uid, items: lines.map((l) => ({ item_id: l.m.id, qty: l.qty })), key });
      setOut({ ok: r.ok, text: r.ok ? `${r.message}. Balance ${money(r.balance ?? 0)}` : `${r.result}: ${r.message}` });
      if (r.ok) { setCart({}); setUid(''); setKey(newKey()); }
    } catch (e: any) {
      if (isNetwork(e.message)) {
        const q = [...loadQ(), { readerId: Number(rid), uid, items: lines.map((l) => ({ item_id: l.m.id, qty: l.qty })), key, total, at: new Date().toISOString() }];
        saveQ(q); setQueue(q); setOut({ ok: true, text: `No connection. Sale of ${money(total)} saved and will be charged automatically when back online. The student's balance is not checked until then.` });
        setCart({}); setUid(''); setKey(newKey());
      } else setOut({ ok: false, text: e.message });
    }
  };

  return (
    <Tabs defaultValue="pos">
      <TabsList><TabsTrigger value="pos">POS</TabsTrigger><TabsTrigger value="menu">Menu</TabsTrigger><TabsTrigger value="orders">Orders</TabsTrigger></TabsList>

      <TabsContent value="pos" className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
            {menu.filter((m) => m.isAvailable).map((m) => (
              <button key={m.id} onClick={() => add(m.id, 1)} className="rounded-xl border bg-white p-3 text-left hover-lift">
                <p className="font-medium">{m.name}</p><p className="text-xs text-slate-500">{m.category}</p><p className="mt-1 font-semibold text-indigo-700">{money(m.price)}</p></button>))}
            {!menu.length && <p className="text-sm text-slate-500 col-span-full">No menu items. Add some in the Menu tab.</p>}
          </div>
          <div className="rounded-xl border bg-white p-4 space-y-3 h-fit">
            {queue.length > 0 && <div className="rounded-md bg-amber-50 text-amber-900 p-2 text-xs flex items-center justify-between gap-2"><span>{queue.length} offline sale{queue.length > 1 ? 's' : ''} waiting to be charged</span><button className="underline" onClick={flush}>Send now</button></div>}
            <div><Label>Counter</Label><select className={sel} value={rid ?? ''} onChange={(e) => setReaderId(Number(e.target.value))}>{canteens.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}{!canteens.length && <option value="">No canteen reader</option>}</select></div>
            <ul className="space-y-1 text-sm">{lines.map((l) => (
              <li key={l.m.id} className="flex items-center justify-between gap-2"><span className="flex-1 truncate">{l.m.name}</span>
                <button onClick={() => add(l.m.id, -1)}><Minus size={14} /></button><span className="w-5 text-center">{l.qty}</span><button onClick={() => add(l.m.id, 1)}><Plus size={14} /></button>
                <span className="w-16 text-right">{money(l.m.price * l.qty)}</span></li>))}
              {!lines.length && <li className="text-slate-400">Cart is empty</li>}</ul>
            <p className="flex justify-between font-semibold border-t pt-2"><span>Total</span><span>{money(total)}</span></p>
            <div><Label>Tap card (or type card number)</Label><Input className="font-mono" value={uid} onChange={(e) => setUid(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && uid && lines.length && charge()} placeholder="Scan here" /></div>
            <Button className="w-full" disabled={!lines.length || !uid || checkout.isPending} onClick={charge}>Charge {money(total)}</Button>
            {out && <div className={`rounded-md p-3 text-sm ${out.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{out.text}</div>}
          </div>
        </div>
      </TabsContent>

      <TabsContent value="menu" className="space-y-3">
        <Button onClick={() => setIDlg({ name: '', category: 'Snacks', price: '', isAvailable: true })}><Plus size={14} className="mr-1" />Add item</Button>
        <Card><CardContent className="p-2 overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {menu.map((m) => (
              <TableRow key={m.id}><TableCell className="font-medium">{m.name}</TableCell><TableCell>{m.category}</TableCell><TableCell>{money(m.price)}</TableCell>
                <TableCell><Badge className={m.isAvailable ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}>{m.isAvailable ? 'On sale' : 'Hidden'}</Badge></TableCell>
                <TableCell><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setIDlg({ ...m })}>Edit</Button>
                  <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this item? Past orders keep its name.') && delItem.mutate(m.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button></div></TableCell></TableRow>))}
          </TableBody></Table></CardContent></Card>
      </TabsContent>

      <TabsContent value="orders">
        <Card><CardContent className="p-2 overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Student</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {!orders.length && <TableRow><TableCell colSpan={5} className="text-center text-gray-500">No orders yet.</TableCell></TableRow>}
            {orders.map((o) => (
              <TableRow key={o.id}><TableCell className="text-xs">{new Date(o.createdAt).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</TableCell>
                <TableCell>{o.student?.name}</TableCell><TableCell className="text-xs">{o.items?.map((i) => `${i.qty}× ${i.name}`).join(', ')}</TableCell>
                <TableCell>{money(o.total)}</TableCell>
                <TableCell>{o.refunded ? <Badge className="bg-sky-100 text-sky-800">Refunded</Badge> : <Button size="sm" variant="outline" onClick={() => window.confirm(`Refund ${money(o.total)} to ${o.student?.name}'s wallet?`) && refund.mutate(o.id, { onSuccess: () => toast({ title: 'Refunded' }), onError: err })}>Refund</Button>}</TableCell></TableRow>))}
          </TableBody></Table></CardContent></Card>
      </TabsContent>

      <Dialog open={!!iDlg} onOpenChange={(o) => !o && setIDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{iDlg?.id ? 'Edit item' : 'Add item'}</DialogTitle></DialogHeader>
        {iDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await saveItem.mutateAsync({ id: iDlg.id, name: iDlg.name, category: iDlg.category, price: Number(iDlg.price), isAvailable: iDlg.isAvailable }); toast({ title: 'Item saved' }); setIDlg(null); } catch (e2) { err(e2); } }}>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input required value={iDlg.name} onChange={(e) => setIDlg({ ...iDlg, name: e.target.value })} /></div>
            <div><Label>Category</Label><Input required value={iDlg.category} onChange={(e) => setIDlg({ ...iDlg, category: e.target.value })} /></div>
            <div><Label>Price</Label><Input required type="number" min={0.01} step="0.01" value={iDlg.price} onChange={(e) => setIDlg({ ...iDlg, price: e.target.value })} /></div>
            <label className="flex items-end gap-2 text-sm pb-2"><input type="checkbox" checked={iDlg.isAvailable} onChange={(e) => setIDlg({ ...iDlg, isAvailable: e.target.checked })} />On sale</label></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setIDlg(null)}>Cancel</Button><Button type="submit" disabled={saveItem.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>
    </Tabs>
  );
};

export default CanteenAdmin;
