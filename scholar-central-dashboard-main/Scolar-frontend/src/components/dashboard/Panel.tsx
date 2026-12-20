import React from 'react';

const Panel: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode; className?: string; index?: number; children: React.ReactNode }> = ({
  title, subtitle, action, className = '', index = 0, children,
}) => (
  <div style={{ animationDelay: `${200 + index * 90}ms` }} className={`rounded-xl border border-slate-200/70 bg-white p-5 shadow-sm animate-fade-up ${className}`}>
    <div className="mb-4 flex items-start justify-between gap-3">
      <div><h3 className="font-semibold text-slate-900">{title}</h3>{subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}</div>
      {action}
    </div>
    {children}
  </div>
);

export const Empty: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex h-full min-h-[120px] items-center justify-center text-sm text-slate-400">{text}</div>
);

export default Panel;
