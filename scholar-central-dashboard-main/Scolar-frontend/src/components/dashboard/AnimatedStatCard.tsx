import React from 'react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import AnimatedNumber from './AnimatedNumber';

const TONES = {
  indigo: ['from-indigo-500 to-violet-500', '#6366F1'],
  emerald: ['from-emerald-500 to-teal-400', '#10B981'],
  amber: ['from-amber-500 to-orange-400', '#F59E0B'],
  rose: ['from-rose-500 to-pink-400', '#F43F5E'],
  sky: ['from-sky-500 to-cyan-400', '#0EA5E9'],
} as const;

export interface StatCardProps {
  label: string; value: number | null | undefined; icon: React.ReactNode; tone?: keyof typeof TONES;
  suffix?: string; prefix?: string; decimals?: number; hint?: string; spark?: (number | null)[]; index?: number; emptyText?: string; onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, tone = 'indigo', suffix, prefix, decimals, hint, spark, index = 0, emptyText = '—', onClick }) => {
  const [grad, color] = TONES[tone];
  const data = (spark ?? []).map((v, i) => ({ i, v: v ?? 0 }));
  const id = `sp-${label.replace(/\W/g, '')}`;
  return (
    <div onClick={onClick} style={{ animationDelay: `${index * 80}ms` }}
      className={`relative overflow-hidden rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm animate-fade-up hover-lift ${onClick ? 'cursor-pointer' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {value == null ? emptyText : <AnimatedNumber value={value} suffix={suffix} prefix={prefix} decimals={decimals} />}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center text-white shadow-md`}>{icon}</div>
      </div>
      {data.length > 1 && (
        <div className="mt-2 -mx-1 h-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.35} /><stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${id})`} isAnimationActive animationDuration={1200} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default StatCard;
