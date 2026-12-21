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
import { Coins, PauseCircle, Plus, Users, Wallet as WalletIcon } from 'lucide-react';
import { useLedger, useTopUp, useWallets } from '@/services/queries';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';

const when = (t: string) => new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const kindTone: Record<string, string> = { TopUp: 'bg-green-100 text-green-800', Purchase: 'bg-slate-100 text-slate-700', Refund: 'bg-sky-100 text-sky-800', Adjustment: 'bg-amber-100 text-amber-800' };

const WalletAdmin: React.FC = () => {
  const { data: wallets = [] } = useWallets();
  const { data: ledger = [] } = useLedger(150);
  const topUp = useTopUp();
  const [q, setQ] = useState('');
  const [dlg, setDlg] = useState<any>(null);
  const held = wallets.reduce((n, w) => n + w.balance, 0);
  const todayStr = new Date().toDateString();
  const today = ledger.filter((l) => new Date(l.createdAt).toDateString() === todayStr);
  const shown = wallets.filter((w) => !q || `${w.student?.name} ${w.student?.rollNumber}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Money in wallets" value={held} decimals={2} icon={<WalletIcon size={22} />} tone="indigo" />
        <StatCard index={1} label="Wallets" value={wallets.length} icon={<Users size={22} />} tone="sky" hint={`${wallets.filter((w) => w.balance < w.lowBalanceAt).length} low balance`} />
        <StatCard index={2} label="Added today" value={today.filter((l) => l.kind === 'TopUp').reduce((n, l) => n + l.amount, 0)} decimals={2} icon={<Coins size={22} />} tone="emerald" />
        <StatCard index={3} label="Spent today" value={-today.filter((l) => l.kind === 'Purchase' || l.kind === 'Refund').reduce((n, l) => n + l.amount, 0)} decimals={2} icon={<PauseCircle size={22} />} tone="amber" hint={`${wallets.filter((w) => w.isPaused).length} wallets paused`} />
      </div>
      <Tabs defaultValue="wallets">
        <TabsList><TabsTrigger value="wallets">Wallets</TabsTrigger><TabsTrigger value="ledger">Ledger</TabsTrigger></TabsList>
        <TabsContent value="wallets" className="space-y-3">
          <Input className="max-w-xs bg-white" placeholder="Search student or roll no." value={q} onChange={(e) => setQ(e.target.value)} />
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Balance</TableHead><TableHead>Daily limit</TableHead><TableHead>Per purchase</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!shown.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No wallets found.</TableCell></TableRow>}
              {shown.map((w) => (
                <TableRow key={w.studentId}><TableCell className="font-medium">{w.student?.name}<p className="text-xs text-gray-400">{w.student?.rollNumber}</p></TableCell>
                  <TableCell className={w.balance < w.lowBalanceAt ? 'text-amber-700 font-semibold' : 'font-semibold'}>{money(w.balance)}</TableCell>
                  <TableCell>{w.dailyLimit ? money(w.dailyLimit) : '—'}</TableCell><TableCell>{w.perTxnLimit ? money(w.perTxnLimit) : '—'}</TableCell>
                  <TableCell>{w.isPaused ? <Badge className="bg-red-100 text-red-800">Paused</Badge> : <Badge className="bg-green-100 text-green-800">Active</Badge>}</TableCell>
                  <TableCell><Button size="sm" onClick={() => setDlg({ studentId: w.studentId, name: w.student?.name, amount: '', note: 'Cash at office' })}><Plus size={13} className="mr-1" />Add money</Button></TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>
        <TabsContent value="ledger">
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Student</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Balance</TableHead><TableHead>Note</TableHead></TableRow></TableHeader>
            <TableBody>
              {!ledger.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No transactions yet.</TableCell></TableRow>}
              {ledger.map((l) => (
                <TableRow key={l.id}><TableCell className="text-xs">{when(l.createdAt)}</TableCell><TableCell>{l.student?.name}</TableCell>
                  <TableCell><Badge className={kindTone[l.kind]}>{l.kind}</Badge></TableCell>
                  <TableCell className={l.amount < 0 ? 'text-red-600' : 'text-green-700'}>{l.amount < 0 ? '−' : '+'}{money(Math.abs(l.amount))}</TableCell>
                  <TableCell>{money(l.balanceAfter)}</TableCell><TableCell className="text-xs text-gray-500">{l.note}</TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Add money for {dlg?.name}</DialogTitle><DialogDescription>Record cash or UPI received at the office. The family is notified. This cannot be edited later, only refunded or adjusted.</DialogDescription></DialogHeader>
        {dlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await topUp.mutateAsync({ studentId: dlg.studentId, amount: Number(dlg.amount), note: dlg.note }); toast({ title: 'Money added' }); setDlg(null); } catch (e2: any) { toast({ title: 'Could not add money', description: e2.message, variant: 'destructive' }); } }}>
          <div><Label>Amount</Label><Input required autoFocus type="number" min={0.01} max={10000} step="0.01" value={dlg.amount} onChange={(e) => setDlg({ ...dlg, amount: e.target.value })} /></div>
          <div><Label>Note</Label><Input value={dlg.note} onChange={(e) => setDlg({ ...dlg, note: e.target.value })} /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setDlg(null)}>Cancel</Button><Button type="submit" disabled={topUp.isPending}>Add money</Button></DialogFooter></form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default WalletAdmin;
