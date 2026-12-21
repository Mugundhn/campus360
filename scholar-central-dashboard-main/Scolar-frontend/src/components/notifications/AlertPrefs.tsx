import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ALERT_CATEGORIES, useAlertPrefs, useSetAlertPref } from '@/services/queries';
import { useAuth } from '@/components/auth/AuthContext';

/** Per-user switches for each kind of alert. Safety alerts are always sent and shown as locked. */
const AlertPrefs: React.FC = () => {
  const { user } = useAuth();
  const { data: prefs = {}, isLoading } = useAlertPrefs();
  const set = useSetAlertPref();
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  return (
    <div className="max-w-2xl space-y-4">
      <div className="rounded-xl border bg-white divide-y">
        {ALERT_CATEGORIES.map((c) => {
          const on = prefs[c.key] !== false;
          return (
            <label key={c.key} className="flex items-center justify-between gap-4 p-4 cursor-pointer">
              <span><span className="font-medium">{c.label}</span><span className="block text-xs text-slate-500">{c.hint}</span></span>
              <input type="checkbox" className="h-5 w-5" checked={on} disabled={!user || set.isPending}
                onChange={(e) => user && set.mutate({ userId: String(user.id), category: c.key, enabled: e.target.checked },
                  { onError: (er: any) => toast({ title: 'Could not save', description: er.message, variant: 'destructive' }) })} />
            </label>);
        })}
      </div>
      <p className="text-sm text-slate-600 flex items-start gap-2"><ShieldCheck size={16} className="mt-0.5 text-emerald-600 shrink-0" />Safety alerts are always sent: absences, lost or blocked cards, and a child tapping on the wrong bus. Switching a category off only stops new alerts; past ones stay in your list.</p>
    </div>
  );
};

export default AlertPrefs;
