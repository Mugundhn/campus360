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
import { Bus, Gauge, MapPin, Megaphone, Plus, Trash2, Users } from 'lucide-react';
import {
  useAssignTransport, useDeleteRoute, useDeleteStop, useDeleteVehicle, useEndTransport, useRouteAlert, useRoutes, useSaveRoute, useSaveStop, useSaveVehicle,
  useStops, useStudents, useTransportAssignments, useVehicles,
} from '@/services/queries';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import LiveFleet from './LiveFleet';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
const hm = (t?: string | null) => (t ? t.slice(0, 5) : '');

const TransportAdmin: React.FC = () => {
  const { data: vehicles = [] } = useVehicles();
  const { data: routes = [] } = useRoutes();
  const { data: stops = [] } = useStops();
  const { data: riders = [] } = useTransportAssignments();
  const { data: students = [] } = useStudents();
  const saveVeh = useSaveVehicle(); const delVeh = useDeleteVehicle(); const saveRoute = useSaveRoute(); const delRoute = useDeleteRoute();
  const saveStop = useSaveStop(); const delStop = useDeleteStop(); const assign = useAssignTransport(); const end = useEndTransport(); const alertRoute = useRouteAlert();
  const [vDlg, setVDlg] = useState<any>(null); const [rDlg, setRDlg] = useState<any>(null); const [sDlg, setSDlg] = useState<any>(null);
  const [aDlg, setADlg] = useState<any>(null); const [alDlg, setAlDlg] = useState<any>(null);

  const active = riders.filter((r) => !r.toDate);
  const ridersOn = (rid: number) => active.filter((a) => a.routeId === rid).length;
  const seats = routes.reduce((n, r) => n + (r.vehicle?.status === 'Active' ? r.vehicle.capacity : 0), 0);
  const unassigned = students.filter((s) => !active.some((a) => a.studentId === s.id));
  const done = (msg: string, close: () => void) => () => { toast({ title: msg }); close(); };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Vehicles" value={vehicles.length} icon={<Bus size={22} />} tone="indigo" hint={`${vehicles.filter((v) => v.status !== 'Active').length} in maintenance`} />
        <StatCard index={1} label="Routes" value={routes.length} icon={<MapPin size={22} />} tone="sky" hint={`${stops.length} stops`} />
        <StatCard index={2} label="Students riding" value={active.length} icon={<Users size={22} />} tone="emerald" />
        <StatCard index={3} label="Seat usage" value={seats ? Math.round((active.length / seats) * 100) : 0} suffix="%" icon={<Gauge size={22} />} tone="amber" hint={`${active.length} of ${seats} seats`} />
      </div>

      <Tabs defaultValue="routes">
        <TabsList><TabsTrigger value="routes">Routes</TabsTrigger><TabsTrigger value="vehicles">Vehicles</TabsTrigger><TabsTrigger value="riders">Riders</TabsTrigger><TabsTrigger value="live">Live</TabsTrigger></TabsList>

        <TabsContent value="routes" className="space-y-3">
          <Button onClick={() => setRDlg({ name: '', vehicleId: '', monthlyFee: 0, notes: '' })}><Plus size={14} className="mr-1" />Add route</Button>
          <div className="grid gap-4 lg:grid-cols-2">
            {routes.map((r) => {
              const rs = stops.filter((s) => s.routeId === r.id); const cap = r.vehicle?.capacity ?? 0; const used = ridersOn(r.id);
              return (
                <div key={r.id} className="rounded-xl border bg-white p-4 hover-lift">
                  <div className="flex justify-between gap-2"><div><p className="font-semibold text-lg">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.vehicle ? `${r.vehicle.regNo} · ${r.vehicle.vehicleType} · ${r.vehicle.driverName ?? 'No driver'}` : 'No vehicle assigned'} · {money(r.monthlyFee)}/month</p></div>
                    {r.vehicle?.status === 'Maintenance' && <Badge className="bg-amber-100 text-amber-800 h-fit">Maintenance</Badge>}</div>
                  <div className="mt-3 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-1000" style={{ width: `${cap ? Math.min(100, (used / cap) * 100) : 0}%` }} /></div>
                  <p className="text-xs text-slate-500 mt-1">{used} / {cap} seats taken</p>
                  <ol className="mt-3 space-y-1">{rs.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-sm">
                      <span className="w-12 text-xs font-semibold text-indigo-700">{hm(s.pickupTime)}</span><span className="flex-1">{s.name}</span>
                      <button className="text-xs text-slate-400 hover:text-indigo-600" onClick={() => setSDlg({ ...s, pickupTime: hm(s.pickupTime), dropTime: hm(s.dropTime) })}>Edit</button>
                      <button onClick={() => window.confirm('Remove this stop? Riders using it will be removed.') && delStop.mutate(s.id, { onError: err })}><Trash2 size={12} className="text-red-500" /></button></li>))}
                    {!rs.length && <li className="text-xs text-slate-400">No stops yet.</li>}</ol>
                  <div className="mt-3 flex gap-2 flex-wrap">
                    <Button size="sm" onClick={() => setSDlg({ routeId: r.id, name: '', seq: (rs[rs.length - 1]?.seq ?? 0) + 1, pickupTime: '07:00', dropTime: '16:00' })}>Add stop</Button>
                    <Button size="sm" variant="outline" onClick={() => setAlDlg({ routeId: r.id, name: r.name, message: '' })}><Megaphone size={13} className="mr-1" />Alert families</Button>
                    <Button size="sm" variant="outline" onClick={() => setRDlg({ ...r, vehicleId: r.vehicleId ?? '', notes: r.notes ?? '' })}>Edit</Button>
                    <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this route, its stops and riders?') && delRoute.mutate(r.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button>
                  </div>
                </div>); })}
          </div>
        </TabsContent>

        <TabsContent value="vehicles" className="space-y-3">
          <Button onClick={() => setVDlg({ regNo: '', vehicleType: 'Bus', capacity: 40, driverName: '', driverPhone: '', status: 'Active' })}><Plus size={14} className="mr-1" />Add vehicle</Button>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Reg. no</TableHead><TableHead>Type</TableHead><TableHead>Seats</TableHead><TableHead>Driver</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!vehicles.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No vehicles.</TableCell></TableRow>}
              {vehicles.map((v) => (
                <TableRow key={v.id}><TableCell className="font-medium">{v.regNo}</TableCell><TableCell>{v.vehicleType}</TableCell><TableCell>{v.capacity}</TableCell>
                  <TableCell>{v.driverName}<p className="text-xs text-gray-400">{v.driverPhone}</p></TableCell>
                  <TableCell><Badge className={v.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>{v.status}</Badge></TableCell>
                  <TableCell><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setVDlg({ ...v, driverName: v.driverName ?? '', driverPhone: v.driverPhone ?? '' })}>Edit</Button>
                    <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this vehicle?') && delVeh.mutate(v.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button></div></TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="riders" className="space-y-3">
          <Button onClick={() => setADlg({ studentId: '', routeId: '', stopId: '' })}><Plus size={14} className="mr-1" />Assign a student</Button>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Route</TableHead><TableHead>Stop</TableHead><TableHead>Pickup</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!active.length && <TableRow><TableCell colSpan={5} className="text-center text-gray-500">No riders.</TableCell></TableRow>}
              {active.map((a) => (
                <TableRow key={a.id}><TableCell className="font-medium">{a.student?.name}<p className="text-xs text-gray-400">{a.student?.rollNumber}</p></TableCell>
                  <TableCell>{a.route?.name}</TableCell><TableCell>{a.stop?.name}</TableCell><TableCell>{hm(a.stop?.pickupTime)}</TableCell>
                  <TableCell><Button size="sm" variant="outline" onClick={() => window.confirm('End transport for this student?') && end.mutate(a.id, { onSuccess: () => toast({ title: 'Transport ended' }), onError: err })}>End</Button></TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>
        <TabsContent value="live"><LiveFleet /></TabsContent>
      </Tabs>

      <Dialog open={!!vDlg} onOpenChange={(o) => !o && setVDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{vDlg?.id ? 'Edit vehicle' : 'Add vehicle'}</DialogTitle></DialogHeader>
        {vDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await saveVeh.mutateAsync({ id: vDlg.id, regNo: vDlg.regNo, vehicleType: vDlg.vehicleType, capacity: Number(vDlg.capacity), driverName: vDlg.driverName || null, driverPhone: vDlg.driverPhone || null, status: vDlg.status }); done('Vehicle saved', () => setVDlg(null))(); } catch (e2) { err(e2); } }}>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Registration no.</Label><Input required value={vDlg.regNo} onChange={(e) => setVDlg({ ...vDlg, regNo: e.target.value })} /></div>
            <div><Label>Type</Label><select className={sel} value={vDlg.vehicleType} onChange={(e) => setVDlg({ ...vDlg, vehicleType: e.target.value })}>{['Bus', 'Mini Bus', 'Van'].map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><Label>Seats</Label><Input type="number" min={1} required value={vDlg.capacity} onChange={(e) => setVDlg({ ...vDlg, capacity: e.target.value })} /></div>
            <div><Label>Status</Label><select className={sel} value={vDlg.status} onChange={(e) => setVDlg({ ...vDlg, status: e.target.value })}><option>Active</option><option>Maintenance</option></select></div>
            <div><Label>Driver</Label><Input value={vDlg.driverName} onChange={(e) => setVDlg({ ...vDlg, driverName: e.target.value })} /></div>
            <div><Label>Driver phone</Label><Input value={vDlg.driverPhone} onChange={(e) => setVDlg({ ...vDlg, driverPhone: e.target.value })} /></div></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setVDlg(null)}>Cancel</Button><Button type="submit" disabled={saveVeh.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!rDlg} onOpenChange={(o) => !o && setRDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{rDlg?.id ? 'Edit route' : 'Add route'}</DialogTitle></DialogHeader>
        {rDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await saveRoute.mutateAsync({ id: rDlg.id, name: rDlg.name, vehicleId: rDlg.vehicleId ? Number(rDlg.vehicleId) : null, monthlyFee: Number(rDlg.monthlyFee), notes: rDlg.notes || null }); done('Route saved', () => setRDlg(null))(); } catch (e2) { err(e2); } }}>
          <div><Label>Route name</Label><Input required value={rDlg.name} onChange={(e) => setRDlg({ ...rDlg, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Vehicle</Label><select className={sel} value={rDlg.vehicleId} onChange={(e) => setRDlg({ ...rDlg, vehicleId: e.target.value })}><option value="">— None —</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.regNo} ({v.capacity} seats)</option>)}</select></div>
            <div><Label>Fee / month</Label><Input type="number" min={0} step="0.01" value={rDlg.monthlyFee} onChange={(e) => setRDlg({ ...rDlg, monthlyFee: e.target.value })} /></div></div>
          <div><Label>Notes</Label><Input value={rDlg.notes} onChange={(e) => setRDlg({ ...rDlg, notes: e.target.value })} /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setRDlg(null)}>Cancel</Button><Button type="submit" disabled={saveRoute.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!sDlg} onOpenChange={(o) => !o && setSDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{sDlg?.id ? 'Edit stop' : 'Add stop'}</DialogTitle></DialogHeader>
        {sDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await saveStop.mutateAsync({ id: sDlg.id, routeId: sDlg.routeId, name: sDlg.name, seq: Number(sDlg.seq), pickupTime: sDlg.pickupTime, dropTime: sDlg.dropTime || null, lat: sDlg.lat === '' || sDlg.lat == null ? null : Number(sDlg.lat), lng: sDlg.lng === '' || sDlg.lng == null ? null : Number(sDlg.lng) }); done('Stop saved', () => setSDlg(null))(); } catch (e2) { err(e2); } }}>
          <div><Label>Stop name</Label><Input required value={sDlg.name} onChange={(e) => setSDlg({ ...sDlg, name: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Order</Label><Input type="number" min={1} required value={sDlg.seq} onChange={(e) => setSDlg({ ...sDlg, seq: e.target.value })} /></div>
            <div><Label>Morning pickup</Label><Input type="time" required value={sDlg.pickupTime} onChange={(e) => setSDlg({ ...sDlg, pickupTime: e.target.value })} /></div>
            <div><Label>Afternoon drop</Label><Input type="time" value={sDlg.dropTime ?? ''} onChange={(e) => setSDlg({ ...sDlg, dropTime: e.target.value })} /></div></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Latitude (optional)</Label><Input type="number" step="any" min={-90} max={90} value={sDlg.lat ?? ''} onChange={(e) => setSDlg({ ...sDlg, lat: e.target.value })} /></div>
            <div><Label>Longitude (optional)</Label><Input type="number" step="any" min={-180} max={180} value={sDlg.lng ?? ''} onChange={(e) => setSDlg({ ...sDlg, lng: e.target.value })} /></div></div>
          <p className="text-xs text-slate-500">With coordinates set, riders' families get an alert when the bus is within 400 m of this stop.</p>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setSDlg(null)}>Cancel</Button><Button type="submit" disabled={saveStop.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!aDlg} onOpenChange={(o) => !o && setADlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Assign a student to transport</DialogTitle></DialogHeader>
        {aDlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await assign.mutateAsync({ studentId: Number(aDlg.studentId), routeId: Number(aDlg.routeId), stopId: Number(aDlg.stopId) }); toast({ title: 'Transport assigned', description: 'The student and family were notified.' }); setADlg(null); } catch (e2) { err(e2); } }}>
          <div><Label>Student</Label><select required className={sel} value={aDlg.studentId} onChange={(e) => setADlg({ ...aDlg, studentId: e.target.value })}><option value="">Select…</option>{unassigned.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>)}</select></div>
          <div><Label>Route</Label><select required className={sel} value={aDlg.routeId} onChange={(e) => setADlg({ ...aDlg, routeId: e.target.value, stopId: '' })}><option value="">Select…</option>{routes.map((r) => <option key={r.id} value={r.id}>{r.name} ({ridersOn(r.id)}/{r.vehicle?.capacity ?? 0})</option>)}</select></div>
          <div><Label>Stop</Label><select required className={sel} value={aDlg.stopId} onChange={(e) => setADlg({ ...aDlg, stopId: e.target.value })}><option value="">Select…</option>{stops.filter((s) => String(s.routeId) === String(aDlg.routeId)).map((s) => <option key={s.id} value={s.id}>{s.name} — {hm(s.pickupTime)}</option>)}</select></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setADlg(null)}>Cancel</Button><Button type="submit" disabled={assign.isPending}>Assign</Button></DialogFooter></form>)}
      </DialogContent></Dialog>

      <Dialog open={!!alDlg} onOpenChange={(o) => !o && setAlDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Alert families on {alDlg?.name}</DialogTitle></DialogHeader>
        {alDlg && (<form className="space-y-3" onSubmit={(e) => { e.preventDefault(); alertRoute.mutate({ routeId: alDlg.routeId, message: alDlg.message }, { onSuccess: (n) => { toast({ title: `${n} notification(s) sent`, description: n ? undefined : 'No students ride this route yet.' }); setAlDlg(null); }, onError: err }); }}>
          <div><Label>Message</Label><Input required placeholder="e.g. Bus is running 15 minutes late today" value={alDlg.message} onChange={(e) => setAlDlg({ ...alDlg, message: e.target.value })} /></div>
          <p className="text-xs text-gray-500">Goes to every student and parent on this route.</p>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setAlDlg(null)}>Cancel</Button><Button type="submit" disabled={alertRoute.isPending}>Send</Button></DialogFooter></form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default TransportAdmin;
