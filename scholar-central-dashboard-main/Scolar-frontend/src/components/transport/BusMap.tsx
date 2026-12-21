import React from 'react';
import type { VehicleFix } from '@/services/queries';

export const ago = (t: string) => {
  const s = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)} h ago`;
};

/** OpenStreetMap embed centred on the vehicle's last reported position. */
const BusMap: React.FC<{ fix?: VehicleFix | null; height?: number }> = ({ fix, height = 260 }) => {
  if (!fix) return <div style={{ height }} className="rounded-lg border bg-slate-50 grid place-items-center text-sm text-slate-500">No location reported yet.</div>;
  const d = 0.008;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${fix.lng - d},${fix.lat - d / 1.6},${fix.lng + d},${fix.lat + d / 1.6}&layer=mapnik&marker=${fix.lat},${fix.lng}`;
  return (
    <div className="space-y-1">
      <iframe title="Bus location" src={src} style={{ height }} className="w-full rounded-lg border" loading="lazy" />
      <p className="text-xs text-slate-500">Last seen {ago(fix.recordedAt)}{fix.speedKmh != null ? ` · ${fix.speedKmh} km/h` : ''}</p>
    </div>
  );
};

export default BusMap;
