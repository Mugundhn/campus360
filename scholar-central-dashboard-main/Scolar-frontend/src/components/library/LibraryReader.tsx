import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { AlertTriangle, BookCheck, BookOpen } from 'lucide-react';
import { loanFine, loanState, useBooks, useLoans } from '@/services/queries';
import { money } from '@/lib/format';
import StatCard from '@/components/dashboard/AnimatedStatCard';
import Panel, { Empty } from '@/components/dashboard/Panel';
import { stateTone } from './LibraryAdmin';

/** Read-only: browse the catalog and see your own (or your child's) loans. */
const LibraryReader: React.FC = () => {
  const { data: books = [] } = useBooks();
  const { data: loans = [] } = useLoans();
  const [q, setQ] = useState('');
  const active = loans.filter((l) => !l.returnedOn);
  const overdue = active.filter((l) => loanState(l) === 'Overdue');
  const owed = loans.reduce((a, l) => a + loanFine(l), 0);
  const shown = books.filter((b) => `${b.title} ${b.author} ${b.category}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard index={0} label="Books on loan" value={active.length} icon={<BookCheck size={22} />} tone="indigo" />
        <StatCard index={1} label="Overdue" value={overdue.length} icon={<AlertTriangle size={22} />} tone={overdue.length ? 'rose' : 'emerald'} hint={overdue.length ? 'Please return soon' : 'All on time'} />
        <StatCard index={2} label="Fines" value={owed} decimals={2} icon={<BookOpen size={22} />} tone={owed ? 'amber' : 'emerald'} hint="1.00 per day overdue" />
      </div>

      <Panel title="My loans" subtitle="Books issued by the library" index={0}>
        {!loans.length ? <Empty text="No books borrowed yet." /> : (
          <div className="space-y-2">
            {loans.map((l) => { const st = loanState(l); return (
              <div key={l.id} className="flex justify-between gap-3 flex-wrap rounded-lg border p-3">
                <div><p className="font-medium">{l.book?.title}</p><p className="text-xs text-slate-500">{l.book?.author}{l.borrower ? ` · ${l.borrower.name}` : ''} · issued {l.issuedOn} · due {l.dueDate}{l.returnedOn ? ` · returned ${l.returnedOn}` : ''}</p></div>
                <div className="text-right"><Badge className={stateTone(st)}>{st}</Badge>{loanFine(l) > 0 && <p className="text-xs text-red-600 mt-1">Fine {money(loanFine(l))}</p>}</div>
              </div>); })}
          </div>)}
      </Panel>

      <Panel title="Catalog" subtitle="Ask the librarian to issue a book" index={1}
        action={<div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" /><Input className="pl-8 w-[220px]" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></div>}>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((b) => (
            <div key={b.id} className="rounded-xl border p-4 bg-white hover-lift">
              <p className="font-semibold leading-tight">{b.title}</p><p className="text-sm text-slate-500">{b.author}</p>
              <div className="mt-3 flex justify-between items-center"><Badge variant="outline">{b.category}</Badge>
                <Badge className={b.copiesAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{b.copiesAvailable ? `${b.copiesAvailable} available` : 'All out'}</Badge></div>
              {b.shelf && <p className="text-xs text-slate-400 mt-2">Shelf {b.shelf}</p>}
            </div>))}
          {!shown.length && <Empty text="No books found." />}
        </div>
      </Panel>
    </div>
  );
};

export default LibraryReader;
