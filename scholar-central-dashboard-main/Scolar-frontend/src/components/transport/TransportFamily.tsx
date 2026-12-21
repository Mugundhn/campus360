import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Bus, Clock, Phone, Wallet } from 'lucide-react';
import { useBoardings, useMyStudents, useRoutes, useStops, useTransportAssignments, useVehicleLatest } from '@/services/queries';
import BusMap from './BusMap';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';

const hm = (t?: string | null) => (t ? t.slice(0, 5) : '-');

/** A student's (or a parent's child's) bus route, stop timings and driver. */
const TransportFamily: React.FC = () => {
  const { data: kids = [], isLoading } = useMyStudents();
  const { data: assigns = [] } = useTransportAssignments();
  const { data: routes = [] } = useRoutes();
  const { data: stops = [] } = useStops();
  const { data: fixes = [] } = useVehicleLatest();
  const { data: boardings = [] } = useBoardings(40);
  const [kidId, setKidId] = useState<number | undefined>();
  useEffect(() => { if (!kidId && kids[0]) setKidId(kids[0].id); }, [kids, kidId]);

  const kid = kids.find((k) => k.id === kidId);
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (!kid) return <Empty text="No student record is linked to this account yet." />;

  const mine = assigns.find((a) => a.studentId === kid.id && !a.toDate);
  const route = routes.find((r) => r.id === mine?.routeId);
  const rs = stops.filter((s) => s.routeId === mine?.routeId);
  const todays = boardings.filter((b) => b.studentId === kid.id && new Date(b.tappedAt).toDateString() === new Date().toDateString()).slice(0, 4);

  return (
    <div className="space-y-6">
      {kids.length > 1 && <select className="border rounded-lg px-3 py-2 text-sm bg-white shadow-sm" value={kidId} onChange={(e) => setKidId(Number(e.target.value))}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>}
      {!mine || !route ? <Panel title="No school transport"><Empty text={`${kid.name} is not assigned to a school bus. Contact the transport office to apply.`} /></Panel> : (<>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[{ k: 'Morning pickup', t: mine.stop?.pickupTime, c: 'from-indigo-500 to-violet-500', i: <Clock size={22} /> }, { k: 'Afternoon drop', t: mine.stop?.dropTime, c: 'from-emerald-500 to-teal-500', i: <Bus size={22} /> }].map((x, n) => (
            <div key={x.k} style={{ animationDelay: `${n * 90}ms` }} className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-sm animate-fade-up hover-lift">
              <div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{x.k}</p><p className="text-3xl font-bold tracking-tight text-slate-900">{hm(x.t)}</p><p className="text-xs text-slate-500 mt-1">{mine.stop?.name}</p></div>
                <span className={`rounded-xl bg-gradient-to-br ${x.c} p-3 text-white shadow`}>{x.i}</span></div></div>))}
          <StatCard index={2} label="Monthly fee" value={Number(route.monthlyFee)} decimals={2} icon={<Wallet size={22} />} tone="amber" />
        </div>
        <Panel title="Live bus" subtitle="Where the bus is now and today's boarding" index={0}>
          <BusMap fix={fixes.find((f) => f.vehicleId === route.vehicleId)} />
          <ul className="mt-3 space-y-1 text-sm">{todays.map((b) => <li key={b.id} className="flex justify-between"><span>{b.event === 'Boarded' ? 'Boarded the bus' : 'Got off the bus'}</span><span className="text-slate-500">{new Date(b.tappedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></li>)}
            {!todays.length && <li className="text-slate-400">No boarding recorded today.</li>}</ul>
        </Panel>
        <Panel title={route.name} subtitle={route.notes ?? undefined} index={0}
          action={route.vehicle ? <Badge variant="outline">{route.vehicle.regNo} · {route.vehicle.vehicleType}</Badge> : undefined}>
          {route.vehicle?.driverName && <p className="text-sm mb-4 flex items-center gap-2"><Phone size={14} />Driver <b>{route.vehicle.driverName}</b>{route.vehicle.driverPhone ? ` · ${route.vehicle.driverPhone}` : ''}</p>}
          <ol className="relative border-l-2 border-indigo-100 ml-2 space-y-4">
            {rs.map((s) => { const me = s.id === mine.stopId; return (
              <li key={s.id} className="ml-5"><span className={`absolute -left-[7px] h-3 w-3 rounded-full ${me ? 'bg-indigo-600 ring-4 ring-indigo-100' : 'bg-slate-300'}`} />
                <p className={me ? 'font-semibold text-indigo-700' : 'text-slate-700'}>{s.name}{me && <Badge className="ml-2 bg-indigo-100 text-indigo-800">{kid.name.split(' ')[0]}'s stop</Badge>}</p>
                <p className="text-xs text-slate-500">Pickup {hm(s.pickupTime)} · Drop {hm(s.dropTime)}</p></li>); })}
          </ol>
        </Panel>
      </>)}
    </div>
  );
};

export default TransportFamily;
