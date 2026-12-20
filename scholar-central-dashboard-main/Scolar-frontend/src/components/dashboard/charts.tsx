import React from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import AnimatedNumber from './AnimatedNumber';

const tip = { borderRadius: 10, border: '1px solid #e2e8f0', boxShadow: '0 10px 24px -12px rgba(15,23,42,.25)', fontSize: 12 };
const axis = { fontSize: 11, fill: '#94a3b8' };

export const TrendArea: React.FC<{ data: any[]; xKey: string; yKey: string; color?: string; unit?: string; height?: number }> = ({
  data, xKey, yKey, color = '#6366F1', unit = '', height = 240,
}) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
      <defs>
        <linearGradient id={`g-${yKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} /><stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
      <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} />
      <YAxis tick={axis} axisLine={false} tickLine={false} domain={[0, 100]} unit={unit} />
      <Tooltip contentStyle={tip} formatter={(v: any) => [v == null ? 'No data' : `${v}${unit}`, '']} />
      <Area type="monotone" dataKey={yKey} stroke={color} strokeWidth={2.5} fill={`url(#g-${yKey})`} connectNulls dot={{ r: 3, fill: color }} isAnimationActive animationDuration={1300} />
    </AreaChart>
  </ResponsiveContainer>
);

export const Bars: React.FC<{ data: any[]; xKey: string; yKey: string; color?: string; unit?: string; height?: number; domain?: [number, number] }> = ({
  data, xKey, yKey, color = '#6366F1', unit = '', height = 240, domain,
}) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
      <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} />
      <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} domain={domain} unit={unit} />
      <Tooltip contentStyle={tip} cursor={{ fill: 'rgba(99,102,241,.06)' }} formatter={(v: any) => [`${v}${unit}`, '']} />
      <Bar dataKey={yKey} radius={[8, 8, 0, 0]} fill={color} isAnimationActive animationDuration={1100} />
    </BarChart>
  </ResponsiveContainer>
);

export const Donut: React.FC<{ data: { name: string; value: number; color: string }[]; centerValue?: number; centerLabel?: string; height?: number }> = ({
  data, centerValue, centerLabel, height = 220,
}) => (
  <div className="relative" style={{ height }}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} cornerRadius={6} stroke="none" isAnimationActive animationDuration={1200}>
          {data.map((d) => <Cell key={d.name} fill={d.color} />)}
        </Pie>
        <Tooltip contentStyle={tip} />
      </PieChart>
    </ResponsiveContainer>
    {centerValue != null && (
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <AnimatedNumber value={centerValue} className="text-2xl font-bold text-slate-900" />
        {centerLabel && <span className="text-xs text-slate-500">{centerLabel}</span>}
      </div>
    )}
  </div>
);

export const Legend: React.FC<{ data: { name: string; value: number; color: string }[] }> = ({ data }) => (
  <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600">
    {data.map((d) => <span key={d.name} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.name} · {d.value}</span>)}
  </div>
);

export const Gauge: React.FC<{ value: number; label: string; color?: string; height?: number }> = ({ value, label, color = '#10B981', height = 200 }) => (
  <div className="relative" style={{ height }}>
    <ResponsiveContainer width="100%" height="100%">
      <RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ v: Math.max(0, Math.min(100, value)) }]} startAngle={210} endAngle={-30}>
        <RadialBar dataKey="v" cornerRadius={20} fill={color} background={{ fill: '#eef2f7' }} isAnimationActive animationDuration={1300} />
      </RadialBarChart>
    </ResponsiveContainer>
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <AnimatedNumber value={value} suffix="%" decimals={0} className="text-3xl font-bold text-slate-900" />
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  </div>
);
