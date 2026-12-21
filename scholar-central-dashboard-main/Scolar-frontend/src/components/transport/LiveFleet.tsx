import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { MapPin } from 'lucide-react';
import { useBoardings, useSimulatePosition, useVehicleLatest, useVehicleOnboard, useVehicles } from '@/services/queries';
import BusMap, { ago } from './BusMap';

/** Admin view: every vehicle's live position, how many students are on board, and today's boardings. */
const LiveFleet: React.FC = () => {
  const { data: vehicles = [] } = useVehicles();
  const { data: fixes = [] } = useVehicleLatest();
  const { data: onboard = {} } = useVehicleOnboard();
  const { data: boardings = [] } = useBoardings(60);
  const sim = useSimulatePosition();
  const [sel, setSel] = useState<number | undefined>();
  const [dlg, setDlg] = useState<any>(null);
  const cur = vehicles.find((v) => v.id === (sel ?? vehicles[0]?.id));
  const fixOf = (id: number) => fixes.find((f) => f.vehicleId === id);
  const live = (id: number) => { const f = fixOf(id); return !!f && Date.now() - new Date(f.recordedAt).getTime() < 5 * 60 * 1000; };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2">
          {vehicles.map((v) => (
            <button key={v.id} onClick={() => setSel(v.id)} className={`w-full text-left rounded-xl border bg-white p-3 hover-lift ${cur?.id === v.id ? 'ring-2 ring-indigo-400' : ''}`}>
              <div className="flex justify-between items-center"><p className="font-semibold">{v.regNo}</p>
                <Badge className={live(v.id) ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}>{live(v.id) ? 'Live' : 'No signal'}</Badge></div>
              <p className="text-xs text-slate-500">{onboard[v.id] ?? 0} of {v.capacity} on board{fixOf(v.id) ? ` · ${ago(fixOf(v.id)!.recordedAt)}` : ''}</p>
            </button>))}
          {!vehicles.length && <p className="text-sm text-slate-500">No vehicles yet.</p>}
        </div>
        <div className="lg:col-span-2 space-y-2">
          {cur && (<>
            <BusMap fix={fixOf(cur.id)} height={300} />
            <Button size="sm" variant="outline" onClick={() => { const f = fixOf(cur.id); setDlg({ vehicleId: cur.id, lat: f?.lat ?? 12.9716, lng: f?.lng ?? 77.5946, speed: 30 }); }}><MapPin size={14} className="mr-1" />Simulate a position</Button>
          </>)}
        </div>
      </div>
      <Card><CardContent className="p-2 overflow-x-auto"><Table>
        <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Student</TableHead><TableHead>Bus</TableHead><TableHead>Event</TableHead></TableRow></TableHeader>
        <TableBody>
          {!boardings.length && <TableRow><TableCell colSpan={4} className="text-center text-gray-500">No boardings yet.</TableCell></TableRow>}
          {boardings.map((b) => (
            <TableRow key={b.id}><TableCell className="text-xs">{new Date(b.tappedAt).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</TableCell>
              <TableCell>{b.student?.name}</TableCell><TableCell>{b.vehicle?.regNo}</TableCell>
              <TableCell><Badge className={b.event === 'Boarded' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}>{b.event}</Badge></TableCell></TableRow>))}
        </TableBody></Table></CardContent></Card>

      <Dialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Simulate a position</DialogTitle><DialogDescription>Test the live map without a GPS device. A real device reports with the bus reader's key.</DialogDescription></DialogHeader>
        {dlg && (<form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await sim.mutateAsync({ vehicleId: dlg.vehicleId, lat: Number(dlg.lat), lng: Number(dlg.lng), speed: Number(dlg.speed) }); toast({ title: 'Position recorded' }); setDlg(null); } catch (e2: any) { toast({ title: 'Could not record', description: e2.message, variant: 'destructive' }); } }}>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Latitude</Label><Input required type="number" step="any" min={-90} max={90} value={dlg.lat} onChange={(e) => setDlg({ ...dlg, lat: e.target.value })} /></div>
            <div><Label>Longitude</Label><Input required type="number" step="any" min={-180} max={180} value={dlg.lng} onChange={(e) => setDlg({ ...dlg, lng: e.target.value })} /></div>
            <div><Label>Speed km/h</Label><Input required type="number" min={0} value={dlg.speed} onChange={(e) => setDlg({ ...dlg, speed: e.target.value })} /></div></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setDlg(null)}>Cancel</Button><Button type="submit" disabled={sim.isPending}>Save</Button></DialogFooter></form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default LiveFleet;
