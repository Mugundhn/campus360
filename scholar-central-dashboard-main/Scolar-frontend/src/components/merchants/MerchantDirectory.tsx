import React from 'react';
import { Badge } from '@/components/ui/badge';
import { MapPin, Store } from 'lucide-react';
import { useMerchants } from '@/services/queries';
import Panel, { Empty } from '@/components/dashboard/Panel';

const today = () => new Date().toISOString().slice(0, 10);

/** Student-facing directory of nearby merchants and their current student offers. */
const MerchantDirectory: React.FC = () => {
  const { data: merchants = [], isLoading } = useMerchants();
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  const list = merchants.filter((m) => m.isActive);
  if (!list.length) return <Panel title="Nearby merchants"><Empty text="No merchants are signed up yet." /></Panel>;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {list.map((m) => {
        const offers = (m.offers ?? []).filter((o) => o.isActive && o.startsOn <= today() && (!o.endsOn || o.endsOn >= today()));
        return (
          <div key={m.id} className="rounded-xl border bg-white p-4 shadow-sm hover-lift">
            <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-lg flex items-center gap-2"><Store size={16} className="text-indigo-600" />{m.name}</p><p className="text-xs text-slate-500">{m.category}</p></div>
              {offers.length > 0 && <Badge className="bg-emerald-100 text-emerald-800 h-fit">{Math.max(...offers.map((o) => o.discountPct))}% OFF</Badge>}</div>
            {m.description && <p className="text-sm mt-2 text-slate-600">{m.description}</p>}
            {m.address && <p className="text-xs mt-2 text-slate-500 flex items-center gap-1"><MapPin size={12} />{m.address}</p>}
            {offers.map((o) => <p key={o.id} className="text-xs mt-1 text-emerald-700">{o.title}: {o.discountPct}% off with your Campus360 card{o.endsOn ? ` until ${o.endsOn}` : ''}</p>)}
          </div>);
      })}
    </div>
  );
};

export default MerchantDirectory;
