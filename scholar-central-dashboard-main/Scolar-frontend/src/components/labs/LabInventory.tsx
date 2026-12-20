import React, { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { ArrowLeftRight, Beaker, CalendarPlus, Pencil, Plus, Search, Trash2, TriangleAlert } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import {
  StockTxn, useBookings, useClasses, useDeleteItem, useDeleteLab, useInventory, useLabs,
  useSaveBooking, useSaveItem, useSaveLab, useStockLog, useStockMove,
} from '@/services/queries';

const today = () => new Date().toISOString().split('T')[0];
const hm = (t: string) => t.slice(0, 5);
const cond = (c: string) =>
  c === 'Good' ? 'bg-green-100 text-green-800' : c === 'Needs Repair' ? 'bg-amber-100 text-amber-800' : 'bg-gray-200 text-gray-700';
const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';
const showErr = (e: any) => toast({ title: 'Something went wrong', description: e.message, variant: 'destructive' });

const Tile: React.FC<{ label: string; value: React.ReactNode; hint?: string; warn?: boolean; i: number }> = ({ label, value, hint, warn, i }) => (
  <Card className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
    <CardContent className="p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-2xl font-bold ${warn ? 'text-red-600' : ''}`}>{value}</p>
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
    </CardContent>
  </Card>
);

const LabInventory: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const { data: labs = [] } = useLabs();
  const { data: bookings = [] } = useBookings();
  const { data: items = [] } = useInventory();
  const { data: log = [] } = useStockLog();
  const { data: classes = [] } = useClasses();
  const saveLab = useSaveLab();
  const delLab = useDeleteLab();
  const saveBooking = useSaveBooking();
  const saveItem = useSaveItem();
  const delItem = useDeleteItem();
  const move = useStockMove();

  const [q, setQ] = useState('');
  const [labDlg, setLabDlg] = useState<any>(null);
  const [bookDlg, setBookDlg] = useState<any>(null);
  const [itemDlg, setItemDlg] = useState<any>(null);
  const [moveDlg, setMoveDlg] = useState<any>(null);

  const low = items.filter((i) => i.minQuantity > 0 && i.quantity <= i.minQuantity);
  const upcoming = bookings.filter((b) => b.status === 'Scheduled' && b.bookingDate >= today());
  const todays = upcoming.filter((b) => b.bookingDate === today());
  const shownItems = useMemo(
    () => items.filter((i) => `${i.name} ${i.category} ${i.sku ?? ''} ${i.lab?.name ?? ''}`.toLowerCase().includes(q.toLowerCase())),
    [items, q]);

  const busyNow = (labId: number) => {
    const n = new Date();
    const t = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
    return todays.some((b) => b.labId === labId && hm(b.startTime) <= t && t < hm(b.endTime));
  };

  const run = async (fn: () => Promise<unknown>, ok: string, close: () => void) => {
    try { await fn(); toast({ title: ok }); close(); } catch (e) { showErr(e); }
  };

  const newBooking = (labId: number | string = '') =>
    setBookDlg({ labId, classId: '', purpose: '', bookingDate: today(), startTime: '09:00', endTime: '10:00' });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile i={0} label="Labs" value={labs.length} hint={`${labs.filter((l) => l.status === 'Maintenance').length} in maintenance`} />
        <Tile i={1} label="Booked today" value={todays.length} hint={`${upcoming.length} upcoming`} />
        <Tile i={2} label="Inventory items" value={items.length} hint={`${items.reduce((a, i) => a + i.quantity, 0)} units in stock`} />
        <Tile i={3} label="Low stock" value={low.length} warn={low.length > 0} hint={low[0]?.name} />
      </div>

      {low.length > 0 && (
        <Card className="border-red-200 bg-red-50 animate-fade-up">
          <CardContent className="p-3 flex gap-2 items-center text-sm text-red-800 flex-wrap">
            <TriangleAlert size={16} /> Low stock: {low.map((i) => `${i.name} (${i.quantity}/${i.minQuantity})`).join(' · ')}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="labs">
        <TabsList>
          <TabsTrigger value="labs">Labs</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="log">Stock log</TabsTrigger>
        </TabsList>

        <TabsContent value="labs" className="mt-4">
          {isAdmin && (
            <Button className="mb-4" onClick={() => setLabDlg({ name: '', room: '', capacity: 30, status: 'Available' })}>
              <Plus size={14} className="mr-1" />Add lab
            </Button>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {labs.map((l, i) => {
              const next = upcoming.filter((b) => b.labId === l.id)
                .sort((a, b) => (a.bookingDate + a.startTime).localeCompare(b.bookingDate + b.startTime))[0];
              const status = l.status === 'Maintenance' ? 'Maintenance' : busyNow(l.id) ? 'In use' : 'Available';
              return (
                <Card key={l.id} className="animate-fade-up hover:shadow-md transition-shadow" style={{ animationDelay: `${i * 60}ms` }}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center"><Beaker size={20} className="text-blue-600" /></div>
                        <div><p className="font-semibold">{l.name}</p><p className="text-xs text-gray-500">{l.room} · capacity {l.capacity}</p></div>
                      </div>
                      <Badge className={status === 'Available' ? 'bg-green-100 text-green-800' : status === 'In use' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}>{status}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-3">
                      {items.filter((x) => x.labId === l.id).length} item types · Next: {next ? `${next.bookingDate} ${hm(next.startTime)} – ${next.purpose}` : 'no bookings'}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" disabled={l.status === 'Maintenance'} onClick={() => newBooking(l.id)}><CalendarPlus size={14} className="mr-1" />Book</Button>
                      {isAdmin && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setLabDlg({ ...l })}><Pencil size={14} /></Button>
                          <Button size="sm" variant="ghost" onClick={() => window.confirm(`Delete ${l.name}?`) && delLab.mutate(l.id, { onError: showErr })}>
                            <Trash2 size={14} className="text-red-600" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="mt-4">
          <Button className="mb-4" onClick={() => newBooking(labs.find((l) => l.status === 'Available')?.id ?? '')}>
            <CalendarPlus size={14} className="mr-1" />New booking
          </Button>
          <Card>
            <CardContent className="p-2 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Lab</TableHead><TableHead>Purpose</TableHead><TableHead>Class</TableHead><TableHead>Booked by</TableHead><TableHead>Status</TableHead><TableHead /></TableRow>
                </TableHeader>
                <TableBody>
                  {!bookings.length && <TableRow><TableCell colSpan={8} className="text-center text-gray-500">No bookings yet.</TableCell></TableRow>}
                  {bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell>{b.bookingDate}</TableCell>
                      <TableCell>{hm(b.startTime)}–{hm(b.endTime)}</TableCell>
                      <TableCell>{b.lab?.name}</TableCell>
                      <TableCell>{b.purpose}</TableCell>
                      <TableCell>{b.classInfo?.name ?? '-'}</TableCell>
                      <TableCell>{b.booker?.name}</TableCell>
                      <TableCell><Badge className={b.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-700'}>{b.status}</Badge></TableCell>
                      <TableCell>
                        {(isAdmin || b.bookedBy === String(user?.id)) && b.status === 'Scheduled' && (
                          <Button size="sm" variant="ghost" onClick={() => saveBooking.mutate({ id: b.id, status: 'Cancelled' }, { onError: showErr })}>Cancel</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="mt-4">
          <div className="flex gap-3 mb-4 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input className="pl-8 w-[260px]" placeholder="Search items…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {isAdmin && (
              <Button onClick={() => setItemDlg({ name: '', category: 'General', sku: '', unit: 'pcs', quantity: 0, minQuantity: 0, condition: 'Good', labId: '', lastMaintenance: '' })}>
                <Plus size={14} className="mr-1" />Add item
              </Button>
            )}
          </div>
          <Card>
            <CardContent className="p-2 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Item</TableHead><TableHead>Lab</TableHead><TableHead>Category</TableHead><TableHead>Stock</TableHead><TableHead>Condition</TableHead><TableHead>Last service</TableHead><TableHead /></TableRow>
                </TableHeader>
                <TableBody>
                  {!shownItems.length && <TableRow><TableCell colSpan={7} className="text-center text-gray-500">No items.</TableCell></TableRow>}
                  {shownItems.map((it) => {
                    const isLow = it.minQuantity > 0 && it.quantity <= it.minQuantity;
                    return (
                      <TableRow key={it.id}>
                        <TableCell><p className="font-medium">{it.name}</p><p className="text-xs text-gray-400">{it.sku}</p></TableCell>
                        <TableCell>{it.lab?.name ?? '-'}</TableCell>
                        <TableCell>{it.category}</TableCell>
                        <TableCell>
                          <span className={isLow ? 'text-red-600 font-semibold' : ''}>{it.quantity} {it.unit}</span>
                          {it.minQuantity > 0 && <span className="text-xs text-gray-400"> / min {it.minQuantity}</span>}
                          <div className="h-1.5 w-24 bg-gray-100 rounded mt-1">
                            <div className={`h-1.5 rounded transition-all duration-700 ${isLow ? 'bg-red-500' : 'bg-green-500'}`}
                              style={{ width: `${Math.min(100, it.minQuantity ? (it.quantity / (it.minQuantity * 2)) * 100 : 100)}%` }} />
                          </div>
                        </TableCell>
                        <TableCell><Badge className={cond(it.condition)}>{it.condition}</Badge></TableCell>
                        <TableCell>{it.lastMaintenance ?? '-'}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline" onClick={() => setMoveDlg({ itemId: it.id, name: it.name, unit: it.unit, type: 'Issue', quantity: 1, issuedTo: '', note: '' })}>
                              <ArrowLeftRight size={14} className="mr-1" />Move
                            </Button>
                            {isAdmin && (
                              <>
                                <Button size="icon" variant="ghost" onClick={() => setItemDlg({ ...it, labId: it.labId ?? '', sku: it.sku ?? '', lastMaintenance: it.lastMaintenance ?? '' })}><Pencil size={14} /></Button>
                                <Button size="icon" variant="ghost" onClick={() => window.confirm(`Delete ${it.name}?`) && delItem.mutate(it.id, { onError: showErr })}>
                                  <Trash2 size={14} className="text-red-600" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="log" className="mt-4">
          <Card>
            <CardContent className="p-2 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>When</TableHead><TableHead>Item</TableHead><TableHead>Type</TableHead><TableHead>Qty</TableHead><TableHead>To / note</TableHead><TableHead>By</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {!log.length && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">No stock movements yet.</TableCell></TableRow>}
                  {log.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{new Date(t.createdAt).toLocaleString()}</TableCell>
                      <TableCell>{t.item?.name}</TableCell>
                      <TableCell><Badge variant="outline">{t.type}</Badge></TableCell>
                      <TableCell>{t.quantity} {t.item?.unit}</TableCell>
                      <TableCell>{[t.issuedTo, t.note].filter(Boolean).join(' · ') || '-'}</TableCell>
                      <TableCell>{t.user?.name}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Lab dialog */}
      <Dialog open={!!labDlg} onOpenChange={(o) => !o && setLabDlg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{labDlg?.id ? 'Edit lab' : 'Add lab'}</DialogTitle></DialogHeader>
          {labDlg && (
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              run(() => saveLab.mutateAsync({ id: labDlg.id, name: labDlg.name, room: labDlg.room, capacity: Number(labDlg.capacity), status: labDlg.status }), 'Lab saved', () => setLabDlg(null));
            }}>
              <div><Label>Name</Label><Input required value={labDlg.name} onChange={(e) => setLabDlg({ ...labDlg, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Room</Label><Input value={labDlg.room ?? ''} onChange={(e) => setLabDlg({ ...labDlg, room: e.target.value })} /></div>
                <div><Label>Capacity</Label><Input type="number" min={1} required value={labDlg.capacity} onChange={(e) => setLabDlg({ ...labDlg, capacity: e.target.value })} /></div>
              </div>
              <div><Label>Status</Label>
                <select className={sel} value={labDlg.status} onChange={(e) => setLabDlg({ ...labDlg, status: e.target.value })}><option>Available</option><option>Maintenance</option></select>
              </div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setLabDlg(null)}>Cancel</Button><Button type="submit">Save</Button></DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Booking dialog */}
      <Dialog open={!!bookDlg} onOpenChange={(o) => !o && setBookDlg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Book a lab</DialogTitle></DialogHeader>
          {bookDlg && (
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              run(() => saveBooking.mutateAsync({
                labId: Number(bookDlg.labId), bookedBy: String(user!.id), classId: bookDlg.classId ? Number(bookDlg.classId) : null,
                purpose: bookDlg.purpose, bookingDate: bookDlg.bookingDate, startTime: bookDlg.startTime, endTime: bookDlg.endTime,
              }), 'Lab booked', () => setBookDlg(null));
            }}>
              <div><Label>Lab</Label>
                <select required className={sel} value={bookDlg.labId} onChange={(e) => setBookDlg({ ...bookDlg, labId: e.target.value })}>
                  <option value="">Select…</option>
                  {labs.filter((l) => l.status === 'Available').map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div><Label>Purpose</Label><Input required placeholder="e.g. Grade 10 Chemistry practical" value={bookDlg.purpose} onChange={(e) => setBookDlg({ ...bookDlg, purpose: e.target.value })} /></div>
              <div><Label>Class (optional)</Label>
                <select className={sel} value={bookDlg.classId} onChange={(e) => setBookDlg({ ...bookDlg, classId: e.target.value })}>
                  <option value="">—</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Date</Label><Input type="date" required min={today()} value={bookDlg.bookingDate} onChange={(e) => setBookDlg({ ...bookDlg, bookingDate: e.target.value })} /></div>
                <div><Label>From</Label><Input type="time" required value={bookDlg.startTime} onChange={(e) => setBookDlg({ ...bookDlg, startTime: e.target.value })} /></div>
                <div><Label>To</Label><Input type="time" required value={bookDlg.endTime} onChange={(e) => setBookDlg({ ...bookDlg, endTime: e.target.value })} /></div>
              </div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setBookDlg(null)}>Cancel</Button><Button type="submit">Book</Button></DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Item dialog */}
      <Dialog open={!!itemDlg} onOpenChange={(o) => !o && setItemDlg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{itemDlg?.id ? 'Edit item' : 'Add item'}</DialogTitle></DialogHeader>
          {itemDlg && (
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              const p: any = {
                id: itemDlg.id, name: itemDlg.name, category: itemDlg.category, sku: itemDlg.sku || null, unit: itemDlg.unit,
                minQuantity: Number(itemDlg.minQuantity), condition: itemDlg.condition,
                labId: itemDlg.labId ? Number(itemDlg.labId) : null, lastMaintenance: itemDlg.lastMaintenance || null,
              };
              if (!itemDlg.id) p.quantity = Number(itemDlg.quantity);
              run(() => saveItem.mutateAsync(p), 'Item saved', () => setItemDlg(null));
            }}>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><Label>Name</Label><Input required value={itemDlg.name} onChange={(e) => setItemDlg({ ...itemDlg, name: e.target.value })} /></div>
                <div><Label>Category</Label><Input value={itemDlg.category} onChange={(e) => setItemDlg({ ...itemDlg, category: e.target.value })} /></div>
                <div><Label>SKU</Label><Input value={itemDlg.sku} onChange={(e) => setItemDlg({ ...itemDlg, sku: e.target.value })} /></div>
                <div><Label>Unit</Label><Input value={itemDlg.unit} onChange={(e) => setItemDlg({ ...itemDlg, unit: e.target.value })} /></div>
                {!itemDlg.id && <div><Label>Opening stock</Label><Input type="number" min={0} value={itemDlg.quantity} onChange={(e) => setItemDlg({ ...itemDlg, quantity: e.target.value })} /></div>}
                <div><Label>Minimum stock</Label><Input type="number" min={0} value={itemDlg.minQuantity} onChange={(e) => setItemDlg({ ...itemDlg, minQuantity: e.target.value })} /></div>
                <div><Label>Condition</Label>
                  <select className={sel} value={itemDlg.condition} onChange={(e) => setItemDlg({ ...itemDlg, condition: e.target.value })}><option>Good</option><option>Needs Repair</option><option>Retired</option></select>
                </div>
                <div><Label>Lab</Label>
                  <select className={sel} value={itemDlg.labId} onChange={(e) => setItemDlg({ ...itemDlg, labId: e.target.value })}>
                    <option value="">—</option>
                    {labs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div><Label>Last service</Label><Input type="date" value={itemDlg.lastMaintenance} onChange={(e) => setItemDlg({ ...itemDlg, lastMaintenance: e.target.value })} /></div>
              </div>
              {itemDlg.id && <p className="text-xs text-gray-500">To change the quantity, use Move so it is recorded in the stock log.</p>}
              <DialogFooter><Button type="button" variant="outline" onClick={() => setItemDlg(null)}>Cancel</Button><Button type="submit">Save</Button></DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Stock movement dialog */}
      <Dialog open={!!moveDlg} onOpenChange={(o) => !o && setMoveDlg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Stock movement — {moveDlg?.name}</DialogTitle></DialogHeader>
          {moveDlg && (
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              run(() => move.mutateAsync({
                itemId: moveDlg.itemId, type: moveDlg.type as StockTxn['type'], quantity: Number(moveDlg.quantity),
                issuedTo: moveDlg.issuedTo, note: moveDlg.note, byUser: String(user!.id),
              }), 'Stock updated', () => setMoveDlg(null));
            }}>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Type</Label>
                  <select className={sel} value={moveDlg.type} onChange={(e) => setMoveDlg({ ...moveDlg, type: e.target.value })}>
                    {(isAdmin ? ['Issue', 'Return', 'Restock', 'Damaged', 'Adjust'] : ['Issue', 'Return', 'Damaged']).map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div><Label>Quantity ({moveDlg.unit})</Label><Input type="number" required value={moveDlg.quantity} onChange={(e) => setMoveDlg({ ...moveDlg, quantity: e.target.value })} /></div>
              </div>
              {moveDlg.type === 'Adjust' && <p className="text-xs text-gray-500">Adjust uses a signed number, e.g. -2 removes two.</p>}
              <div><Label>Issued to / used by</Label><Input placeholder="e.g. Class 10-A" value={moveDlg.issuedTo} onChange={(e) => setMoveDlg({ ...moveDlg, issuedTo: e.target.value })} /></div>
              <div><Label>Note</Label><Input value={moveDlg.note} onChange={(e) => setMoveDlg({ ...moveDlg, note: e.target.value })} /></div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setMoveDlg(null)}>Cancel</Button><Button type="submit" disabled={move.isPending}>Record</Button></DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LabInventory;
