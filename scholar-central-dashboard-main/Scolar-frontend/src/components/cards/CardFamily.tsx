import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { ShieldAlert } from 'lucide-react';
import { useBlockMyCard, useCards, useMyStudents, useTapEvents } from '@/services/queries';
import Panel, { Empty } from '@/components/dashboard/Panel';
import CardVisual from './CardVisual';

const resultTone = (r: string) => (r === 'Accepted' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800');
const when = (t: string) => new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** A student's (or a parent's child's) card, with a one-tap block and recent activity. */
const CardFamily: React.FC = () => {
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: cards = [] } = useCards();
  const { data: taps = [] } = useTapEvents(30);
  const block = useBlockMyCard();
  const [kidId, setKidId] = useState<number | undefined>();
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);

  const kid = kids.find((k) => k.id === kidId);
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid) return <Empty text="No student record is linked to this account yet." />;

  const mine = cards.filter((c) => c.studentId === kid.id);
  const card = mine.find((c) => c.status === 'Active') ?? mine[0];
  const activity = taps.filter((t) => t.studentId === kid.id).slice(0, 10);

  return (
    <div className="space-y-6">
      {kids.length > 1 && <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>}
      {!card ? <Panel title="No smart card yet"><Empty text={`${kid.name} has not been issued a card. Please contact the school office.`} /></Panel> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Smart card" subtitle="One secure card for every campus service" index={0}>
            <div className="space-y-4">
              <CardVisual name={kid.name} uid={card.uid} status={card.status} sub={`Roll ${kid.rollNumber}`} />
              {card.status === 'Active' ? (
                <Button variant="outline" className="border-red-300 text-red-700" disabled={block.isPending}
                  onClick={() => window.confirm('Block this card now? It will stop working everywhere until the school office re-activates it.') &&
                    block.mutate(card.id, { onSuccess: () => toast({ title: 'Card blocked' }), onError: (e: any) => toast({ title: 'Could not block card', description: e.message, variant: 'destructive' }) })}>
                  <ShieldAlert size={15} className="mr-1" />Lost it? Block card
                </Button>
              ) : <p className="text-sm text-slate-500">This card is {card.status.toLowerCase()}. Contact the school office for a replacement or to re-activate it.</p>}
            </div>
          </Panel>
          <Panel title="Recent taps" subtitle="Where the card was used" index={1}>
            {!activity.length ? <Empty text="No taps yet." /> : (
              <ul className="divide-y">{activity.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                  <span><span className="font-medium">{t.reader?.name ?? 'Reader'}</span> <span className="text-xs text-slate-400">{t.reader?.kind}</span></span>
                  <span className="flex items-center gap-2"><Badge className={resultTone(t.result)}>{t.result}</Badge><span className="text-xs text-slate-500">{when(t.tappedAt)}</span></span>
                </li>))}</ul>)}
          </Panel>
        </div>)}
    </div>
  );
};

export default CardFamily;
