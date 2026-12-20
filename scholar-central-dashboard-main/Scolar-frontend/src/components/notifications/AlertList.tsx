import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useDeleteNotification, useMarkNotificationsRead, useNotifications } from '@/services/queries';
import { iconFor, timeAgo } from './NotificationBell';

const AlertList: React.FC = () => {
  const { data = [], isLoading } = useNotifications(100);
  const mark = useMarkNotificationsRead();
  const del = useDeleteNotification();
  const unread = data.filter((n) => !n.isRead).length;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{unread} unread</p>
        {unread > 0 && <Button size="sm" variant="outline" onClick={() => mark.mutate(undefined)}>Mark all read</Button>}
      </div>
      {isLoading && <p className="text-gray-500">Loading…</p>}
      {!isLoading && !data.length && <p className="text-gray-500">No alerts yet.</p>}
      {data.map((n, i) => (
        <Card key={n.id} className={`animate-fade-in ${n.isRead ? '' : 'border-l-4 border-l-blue-500'}`} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
          <CardContent className="p-4 flex gap-3 items-start">
            <div className="mt-1">{iconFor(n.type)}</div>
            <div className="flex-1 min-w-0" onClick={() => !n.isRead && mark.mutate([n.id])}>
              <p className="font-medium">{n.title}</p>
              {n.body && <p className="text-sm text-gray-600 mt-0.5">{n.body}</p>}
              <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => del.mutate(n.id)}><Trash2 size={14} className="text-gray-400" /></Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default AlertList;
