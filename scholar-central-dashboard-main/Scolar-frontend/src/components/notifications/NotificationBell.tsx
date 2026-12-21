import React, { useEffect, useRef } from 'react';
import { Bell, CalendarOff, GraduationCap, Megaphone, TriangleAlert } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMarkNotificationsRead, useNotifications, AppNotification } from '@/services/queries';

export const iconFor = (t: AppNotification['type']) =>
  t === 'Absence' ? <TriangleAlert size={16} className="text-red-500" />
  : t === 'Marks' ? <GraduationCap size={16} className="text-blue-500" />
  : t === 'Leave' ? <CalendarOff size={16} className="text-amber-500" />
  : <Megaphone size={16} className="text-purple-500" />;

export const timeAgo = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
};

const NotificationBell: React.FC = () => {
  const { data = [] } = useNotifications(15);
  const mark = useMarkNotificationsRead();
  const unread = data.filter((n) => !n.isRead);
  // Desktop notification for each alert that arrives while the app is open (after the user has allowed it).
  const seen = useRef<Set<number> | null>(null);
  useEffect(() => {
    if (seen.current === null) { seen.current = new Set(data.map((n) => n.id)); return; }
    const fresh = data.filter((n) => !seen.current!.has(n.id) && !n.isRead);
    data.forEach((n) => seen.current!.add(n.id));
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') fresh.slice(0, 3).forEach((n) => new Notification(n.title, { body: n.body ?? undefined, tag: `campus360-${n.id}` }));
  }, [data]);
  const canAsk = typeof Notification !== 'undefined' && Notification.permission === 'default';
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Notifications">
          <Bell size={20} className={`text-gray-600 ${unread.length ? 'animate-[wiggle_1.2s_ease-in-out_2]' : ''}`} />
          {unread.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
              {unread.length > 9 ? '9+' : unread.length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <p className="font-semibold text-sm">Alerts</p>
          {canAsk && <button className="text-xs text-blue-600 hover:underline mr-3" onClick={() => Notification.requestPermission()}>Enable desktop alerts</button>}
          {unread.length > 0 && (
            <button className="text-xs text-blue-600 hover:underline" onClick={() => mark.mutate(undefined)}>Mark all read</button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto divide-y">
          {!data.length && <p className="p-6 text-center text-sm text-gray-500">You're all caught up.</p>}
          {data.map((n) => (
            <button key={n.id} onClick={() => !n.isRead && mark.mutate([n.id])}
              className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-gray-50 ${n.isRead ? '' : 'bg-blue-50/60'}`}>
              <div className="mt-0.5">{iconFor(n.type)}</div>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-snug">{n.title}</p>
                {n.body && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>}
                <p className="text-[11px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
