import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { PauseCircle, Wallet as WalletIcon } from 'lucide-react';
import { useLedger, useMyStudents, usePauseMyWallet, useSetMerchantSpending, useSetWalletControls, useWallets } from '@/services/queries';
import { useAuth } from '@/components/auth/AuthContext';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';

const when = (t: string) => new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const fail = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });

/** Wallet balance, activity and spending controls. Parents can change limits; students can only pause. */
const WalletFamily: React.FC = () => {
  const { user } = useAuth();
  const isParent = user?.role === 'Parent';
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: wallets = [] } = useWallets();
  const { data: ledger = [] } = useLedger(100);
  const setControls = useSetWalletControls(); const pause = usePauseMyWallet(); const setMerch = useSetMerchantSpending();
  const [kidId, setKidId] = useState<number | undefined>();
  const [f, setF] = useState<{ daily: string; perTxn: string; low: string } | null>(null);
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);
  const kid = kids.find((k) => k.id === kidId);
  const w = wallets.find((x) => x.studentId === kid?.id);
  useEffect(() => { if (w) setF({ daily: String(w.dailyLimit ?? ''), perTxn: String(w.perTxnLimit ?? ''), low: String(w.lowBalanceAt) }); }, [w?.studentId, w?.dailyLimit, w?.perTxnLimit, w?.lowBalanceAt]);

  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid || !w) return <Empty text="No wallet is linked to this account yet." />;
  const mine = ledger.filter((l) => l.studentId === kid.id);
  const spentToday = -mine.filter((l) => (l.kind === 'Purchase' || l.kind === 'Refund') && new Date(l.createdAt).toDateString() === new Date().toDateString()).reduce((n, l) => n + l.amount, 0);
  const save = (paused: boolean) => setControls.mutate({ studentId: kid.id, daily: Number(f?.daily) || 0, perTxn: Number(f?.perTxn) || 0, low: Number(f?.low) || 0, paused },
    { onSuccess: () => toast({ title: paused !== w.isPaused ? (paused ? 'Wallet paused' : 'Wallet resumed') : 'Limits saved' }), onError: fail });

  return (
    <div className="space-y-6">
      {kids.length > 1 && <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard index={0} label="Balance" value={w.balance} decimals={2} icon={<WalletIcon size={22} />} tone={w.balance < w.lowBalanceAt ? 'amber' : 'emerald'} hint={w.balance < w.lowBalanceAt ? 'Running low. Add money at the school office.' : undefined} />
        <StatCard index={1} label="Spent today" value={spentToday} decimals={2} icon={<WalletIcon size={22} />} tone="indigo" hint={w.dailyLimit ? `Daily limit ${money(w.dailyLimit)}` : 'No daily limit'} />
        <div className="rounded-xl border bg-white p-5 shadow-sm flex flex-col justify-between"><div><p className="text-sm text-slate-500">Wallet status</p>
          <p className="mt-1">{w.isPaused ? <Badge className="bg-red-100 text-red-800">Paused</Badge> : <Badge className="bg-green-100 text-green-800">Active</Badge>}</p></div>
          {isParent ? <Button size="sm" variant="outline" className="mt-3" disabled={setControls.isPending} onClick={() => save(!w.isPaused)}><PauseCircle size={14} className="mr-1" />{w.isPaused ? 'Resume wallet' : 'Pause wallet'}</Button>
            : !w.isPaused && <Button size="sm" variant="outline" className="mt-3 border-red-300 text-red-700" disabled={pause.isPending} onClick={() => window.confirm('Pause your wallet? Only a parent or the school office can resume it.') && pause.mutate(kid.id, { onSuccess: () => toast({ title: 'Wallet paused' }), onError: fail })}>Pause my wallet</Button>}</div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Spending controls" subtitle={isParent ? 'Applies at the canteen' : 'Set by your parents'} index={0}>
          {f && (<form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save(w.isPaused); }}>
            <div><Label>Daily limit (blank = none)</Label><Input disabled={!isParent} type="number" min={0} step="0.01" value={f.daily} onChange={(e) => setF({ ...f, daily: e.target.value })} /></div>
            <div><Label>Per-purchase limit (blank = none)</Label><Input disabled={!isParent} type="number" min={0} step="0.01" value={f.perTxn} onChange={(e) => setF({ ...f, perTxn: e.target.value })} /></div>
            <div><Label>Alert me when balance falls below</Label><Input disabled={!isParent} type="number" min={0} step="0.01" value={f.low} onChange={(e) => setF({ ...f, low: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={!isParent || setMerch.isPending} checked={w.allowMerchants} onChange={(e) => setMerch.mutate({ studentId: kid.id, allowed: e.target.checked }, { onSuccess: () => toast({ title: e.target.checked ? 'Merchant spending on' : 'Merchant spending off' }), onError: fail })} />Allow spending at nearby merchants</label>
            {isParent && <Button type="submit" disabled={setControls.isPending}>Save limits</Button>}</form>)}
        </Panel>
        <Panel title="Recent activity" subtitle="Every payment in and out" index={1}>
          {!mine.length ? <Empty text="No transactions yet." /> : (
            <ul className="divide-y">{mine.slice(0, 12).map((l) => (
              <li key={l.id} className="flex items-center justify-between py-2 text-sm"><span><span className="font-medium">{l.kind}</span><span className="block text-xs text-slate-400">{when(l.createdAt)}{l.note ? ` · ${l.note}` : ''}</span></span>
                <span className="text-right"><span className={l.amount < 0 ? 'text-red-600' : 'text-green-700'}>{l.amount < 0 ? '−' : '+'}{money(Math.abs(l.amount))}</span><span className="block text-xs text-slate-400">Bal {money(l.balanceAfter)}</span></span></li>))}</ul>)}
        </Panel>
      </div>
    </div>
  );
};

export default WalletFamily;
