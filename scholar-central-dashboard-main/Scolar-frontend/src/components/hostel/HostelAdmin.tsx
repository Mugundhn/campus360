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
import { BedDouble, DoorOpen, LifeBuoy, Percent, Plus, Trash2 } from 'lucide-react';
import { Room, useAllocate, useAllocations, useDeleteRoom, useHostelRequests, useRooms, useSaveRoom, useStudents, useUpdateRequest, useVacate } from '@/services/queries';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import { Donut, Legend } from '@/components/dashboard/charts';
import Panel from '@/components/dashboard/Panel';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const err = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });
export const reqTone = (s: string) => (s === 'Resolved' ? 'bg-green-100 text-green-800' : s === 'In Progress' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800');

const HostelAdmin: React.FC = () => {
  const { data: rooms = [] } = useRooms();
  const { data: allocs = [] } = useAllocations();
  const { data: students = [] } = useStudents();
  const { data: requests = [] } = useHostelRequests();
  const saveRoom = useSaveRoom(); const delRoom = useDeleteRoom(); const allocate = useAllocate(); const vacate = useVacate(); const upd = useUpdateRequest();
  const [roomDlg, setRoomDlg] = useState<any>(null); const [allocDlg, setAllocDlg] = useState<any>(null); const [reqDlg, setReqDlg] = useState<any>(null);
  const [show, setShow] = useState<'active' | 'all'>('active');

  const active = allocs.filter((a) => !a.toDate);
  const occupantsOf = (rid: number) => active.filter((a) => a.roomId === rid);
  const usable = rooms.filter((r) => r.status === 'Available');
  const beds = usable.reduce((n, r) => n + r.capacity, 0);
  const filled = usable.reduce((n, r) => n + occupantsOf(r.id).length, 0);
  const openReqs = requests.filter((r) => r.status !== 'Resolved');
  const unhoused = students.filter((s) => !active.some((a) => a.studentId === s.id));
  const split = [{ name: 'Occupied', value: filled, color: '#6366F1' }, { name: 'Free', value: Math.max(0, beds - filled), color: '#10B981' }].filter((x) => x.value > 0);

  const submitRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveRoom.mutateAsync({ id: roomDlg.id, block: roomDlg.block, roomNo: roomDlg.roomNo, floor: Number(roomDlg.floor), capacity: Number(roomDlg.capacity), roomType: roomDlg.roomType, monthlyRent: Number(roomDlg.monthlyRent), status: roomDlg.status });
      toast({ title: roomDlg.id ? 'Room updated' : 'Room added' }); setRoomDlg(null);
    } catch (e2) { err(e2); }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} label="Rooms" value={rooms.length} icon={<DoorOpen size={22} />} tone="indigo" hint={`${rooms.length - usable.length} in maintenance`} />
        <StatCard index={1} label="Beds" value={beds} icon={<BedDouble size={22} />} tone="sky" hint={`${Math.max(0, beds - filled)} free`} />
        <StatCard index={2} label="Occupancy" value={beds ? Math.round((filled / beds) * 100) : 0} suffix="%" icon={<Percent size={22} />} tone="emerald" hint={`${filled} residents`} />
        <StatCard index={3} label="Open requests" value={openReqs.length} icon={<LifeBuoy size={22} />} tone={openReqs.length ? 'amber' : 'emerald'} />
      </div>

      <Tabs defaultValue="rooms">
        <TabsList><TabsTrigger value="rooms">Rooms</TabsTrigger><TabsTrigger value="residents">Residents</TabsTrigger><TabsTrigger value="requests">Requests ({openReqs.length})</TabsTrigger></TabsList>

        <TabsContent value="rooms" className="space-y-3">
          <div className="grid lg:grid-cols-4 gap-4">
            <Panel title="Bed usage" className="lg:order-2">{split.length ? <><Donut data={split} centerValue={filled} centerLabel={`of ${beds} beds`} height={170} /><Legend data={split} /></> : <p className="text-sm text-slate-400">No rooms yet.</p>}</Panel>
            <div className="lg:col-span-3 space-y-3 lg:order-1">
              <Button onClick={() => setRoomDlg({ block: '', roomNo: '', floor: 1, capacity: 2, roomType: 'Standard', monthlyRent: 0, status: 'Available' })}><Plus size={14} className="mr-1" />Add room</Button>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {rooms.map((r: Room) => { const occ = occupantsOf(r.id); return (
                  <div key={r.id} className="rounded-xl border bg-white p-4 hover-lift">
                    <div className="flex justify-between"><p className="font-semibold">Block {r.block} · {r.roomNo}</p><Badge className={r.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>{r.status}</Badge></div>
                    <p className="text-xs text-slate-500">Floor {r.floor} · {r.roomType} · {money(r.monthlyRent)}/month</p>
                    <div className="mt-3 flex gap-1">{Array.from({ length: r.capacity }).map((_, i) => <span key={i} className={`h-2 flex-1 rounded ${i < occ.length ? 'bg-indigo-500' : 'bg-slate-200'}`} />)}</div>
                    <p className="text-xs text-slate-500 mt-1">{occ.length} / {r.capacity} beds{occ.length ? ' · ' + occ.map((o) => o.student?.name).join(', ') : ''}</p>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" disabled={r.status !== 'Available' || occ.length >= r.capacity} onClick={() => setAllocDlg({ roomId: r.id, label: `${r.block}-${r.roomNo}`, studentId: '' })}>Allocate</Button>
                      <Button size="sm" variant="outline" onClick={() => setRoomDlg({ ...r })}>Edit</Button>
                      <Button size="icon" variant="ghost" onClick={() => window.confirm('Delete this room and its history?') && delRoom.mutate(r.id, { onError: err })}><Trash2 size={14} className="text-red-600" /></Button>
                    </div>
                  </div>); })}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="residents" className="space-y-3">
          <select className="border rounded-md px-2 py-2 text-sm bg-white" value={show} onChange={(e) => setShow(e.target.value as any)}><option value="active">Current residents</option><option value="all">Full history</option></select>
          <Card><CardContent className="p-2 overflow-x-auto"><Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Room</TableHead><TableHead>From</TableHead><TableHead>To</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {!(show === 'all' ? allocs : active).length && <TableRow><TableCell colSpan={5} className="text-center text-gray-500">No residents.</TableCell></TableRow>}
              {(show === 'all' ? allocs : active).map((a) => (
                <TableRow key={a.id}><TableCell className="font-medium">{a.student?.name}<p className="text-xs text-gray-400">{a.student?.rollNumber}</p></TableCell>
                  <TableCell>{a.room?.block}-{a.room?.roomNo}</TableCell><TableCell>{a.fromDate}</TableCell><TableCell>{a.toDate ?? <Badge className="bg-green-100 text-green-800">Current</Badge>}</TableCell>
                  <TableCell>{!a.toDate && <Button size="sm" variant="outline" onClick={() => window.confirm('Check this student out of the room?') && vacate.mutate(a.id, { onSuccess: () => toast({ title: 'Room vacated' }), onError: err })}>Vacate</Button>}</TableCell></TableRow>))}
            </TableBody></Table></CardContent></Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-3">
          {!requests.length && <p className="text-sm text-slate-400 py-6 text-center">No requests.</p>}
          {requests.map((r) => (
            <div key={r.id} className="rounded-xl border bg-white p-4 flex justify-between gap-3 flex-wrap">
              <div><p className="font-semibold">{r.category} <span className="text-sm font-normal text-slate-500">· {r.student?.name}</span></p>
                <p className="text-sm text-slate-700 mt-1">{r.description}</p>{r.response && <p className="text-sm mt-1 text-emerald-800 bg-emerald-50 rounded p-2">Reply: {r.response}</p>}
                <p className="text-xs text-slate-400 mt-1">Raised {new Date(r.createdAt).toLocaleDateString()}</p></div>
              <div className="text-right space-y-2"><Badge className={reqTone(r.status)}>{r.status}</Badge><div><Button size="sm" variant="outline" onClick={() => setReqDlg({ id: r.id, status: r.status, response: r.response ?? '' })}>Update</Button></div></div>
            </div>))}
        </TabsContent>
      </Tabs>

      <Dialog open={!!roomDlg} onOpenChange={(o) => !o && setRoomDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>{roomDlg?.id ? 'Edit room' : 'Add room'}</DialogTitle></DialogHeader>
        {roomDlg && (
          <form className="space-y-3" onSubmit={submitRoom}>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Block</Label><Input required value={roomDlg.block} onChange={(e) => setRoomDlg({ ...roomDlg, block: e.target.value })} /></div>
              <div><Label>Room no.</Label><Input required value={roomDlg.roomNo} onChange={(e) => setRoomDlg({ ...roomDlg, roomNo: e.target.value })} /></div>
              <div><Label>Floor</Label><Input type="number" min={0} value={roomDlg.floor} onChange={(e) => setRoomDlg({ ...roomDlg, floor: e.target.value })} /></div>
              <div><Label>Beds</Label><Input type="number" min={1} required value={roomDlg.capacity} onChange={(e) => setRoomDlg({ ...roomDlg, capacity: e.target.value })} /></div>
              <div><Label>Type</Label><select className={sel} value={roomDlg.roomType} onChange={(e) => setRoomDlg({ ...roomDlg, roomType: e.target.value })}>{['Standard', 'AC', 'Deluxe'].map((t) => <option key={t}>{t}</option>)}</select></div>
              <div><Label>Rent / month</Label><Input type="number" min={0} step="0.01" value={roomDlg.monthlyRent} onChange={(e) => setRoomDlg({ ...roomDlg, monthlyRent: e.target.value })} /></div>
            </div>
            <div><Label>Status</Label><select className={sel} value={roomDlg.status} onChange={(e) => setRoomDlg({ ...roomDlg, status: e.target.value })}><option>Available</option><option>Maintenance</option></select></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setRoomDlg(null)}>Cancel</Button><Button type="submit" disabled={saveRoom.isPending}>Save</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>

      <Dialog open={!!allocDlg} onOpenChange={(o) => !o && setAllocDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Allocate room {allocDlg?.label}</DialogTitle></DialogHeader>
        {allocDlg && (
          <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await allocate.mutateAsync({ roomId: allocDlg.roomId, studentId: Number(allocDlg.studentId) }); toast({ title: 'Room allotted', description: 'The student and family were notified.' }); setAllocDlg(null); } catch (e2) { err(e2); } }}>
            <div><Label>Student without a room</Label><select required className={sel} value={allocDlg.studentId} onChange={(e) => setAllocDlg({ ...allocDlg, studentId: e.target.value })}>
              <option value="">Select…</option>{unhoused.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>)}</select></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setAllocDlg(null)}>Cancel</Button><Button type="submit" disabled={allocate.isPending}>Allocate</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>

      <Dialog open={!!reqDlg} onOpenChange={(o) => !o && setReqDlg(null)}><DialogContent>
        <DialogHeader><DialogTitle>Update request</DialogTitle></DialogHeader>
        {reqDlg && (
          <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await upd.mutateAsync(reqDlg); toast({ title: 'Request updated', description: 'The family was notified of the new status.' }); setReqDlg(null); } catch (e2) { err(e2); } }}>
            <div><Label>Status</Label><select className={sel} value={reqDlg.status} onChange={(e) => setReqDlg({ ...reqDlg, status: e.target.value })}><option>Open</option><option>In Progress</option><option>Resolved</option></select></div>
            <div><Label>Reply</Label><Input value={reqDlg.response} onChange={(e) => setReqDlg({ ...reqDlg, response: e.target.value })} /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setReqDlg(null)}>Cancel</Button><Button type="submit" disabled={upd.isPending}>Save</Button></DialogFooter>
          </form>)}
      </DialogContent></Dialog>
    </div>
  );
};

export default HostelAdmin;
