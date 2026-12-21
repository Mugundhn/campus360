import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLibraryDesk, useReaders } from '@/services/queries';
import { money } from '@/lib/format';

const sel = 'w-full border rounded-md px-2 py-2 text-sm bg-white';

/** Scan a student's card, then scan a book (ISBN or id): issues it, or returns it if the student has it out. */
const LibraryDesk: React.FC = () => {
  const { data: readers = [] } = useReaders();
  const desk = useLibraryDesk();
  const libs = readers.filter((r) => r.kind === 'Library' && r.isActive);
  const [readerId, setReaderId] = useState<number | ''>('');
  const [uid, setUid] = useState(''); const [book, setBook] = useState('');
  const [out, setOut] = useState<{ ok: boolean; text: string } | null>(null);
  const cardRef = useRef<HTMLInputElement>(null);
  const rid = readerId || libs[0]?.id;

  const go = async () => {
    if (!rid) return setOut({ ok: false, text: 'Register a Library reader first (Smart Card → Readers).' });
    try {
      const r = await desk.mutateAsync({ readerId: Number(rid), uid, book });
      setOut({ ok: r.ok, text: r.ok ? r.message : `${r.result}: ${r.message}` });
      if (r.ok) { setUid(''); setBook(''); cardRef.current?.focus(); }
    } catch (e: any) { setOut({ ok: false, text: e.message }); }
  };

  return (
    <div className="max-w-xl rounded-xl border bg-white p-5 space-y-3">
      <p className="text-sm text-slate-500">Tap the student's card, scan the book barcode (ISBN), press Enter. A book already out with that student is returned; otherwise it is issued for 14 days.</p>
      <div><Label>Desk</Label><select className={sel} value={rid ?? ''} onChange={(e) => setReaderId(Number(e.target.value))}>{libs.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}{!libs.length && <option value="">No library reader</option>}</select></div>
      <div><Label>Student card</Label><Input ref={cardRef} autoFocus className="font-mono" value={uid} onChange={(e) => setUid(e.target.value)} placeholder="Scan card" /></div>
      <div><Label>Book (ISBN or id)</Label><Input className="font-mono" value={book} onChange={(e) => setBook(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && uid && book && go()} placeholder="Scan book" /></div>
      <Button disabled={!uid || !book || desk.isPending} onClick={go}>Issue / return</Button>
      {out && <div className={`rounded-md p-3 text-sm ${out.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{out.text}</div>}
    </div>
  );
};

export default LibraryDesk;
