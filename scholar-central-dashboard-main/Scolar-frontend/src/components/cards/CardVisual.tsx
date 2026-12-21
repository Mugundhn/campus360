import React from 'react';
import { GraduationCap, Nfc } from 'lucide-react';
import type { CardStatus } from '@/services/queries';

const tone: Record<CardStatus, string> = {
  Active: 'from-blue-800 via-blue-700 to-emerald-500',
  Blocked: 'from-slate-600 to-slate-500',
  Lost: 'from-red-700 to-red-500',
  Retired: 'from-slate-500 to-slate-400',
};

/** The Campus360 card as shown to students, parents and admins. */
const CardVisual: React.FC<{ name: string; uid: string; status: CardStatus; sub?: string }> = ({ name, uid, status, sub }) => (
  <div className={`relative w-full max-w-sm aspect-[1.586/1] rounded-2xl bg-gradient-to-br ${tone[status]} text-white p-5 shadow-lg overflow-hidden ${status === 'Active' ? '' : 'opacity-90'}`}>
    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
    <div className="flex items-start justify-between relative">
      <div className="flex items-center gap-2 font-bold text-lg"><GraduationCap size={22} />Campus<span className="text-emerald-200">360</span></div>
      <Nfc size={22} className="opacity-80" />
    </div>
    <div className="absolute bottom-5 left-5 right-5">
      <p className="font-mono tracking-widest text-sm opacity-90">{uid.replace(/(.{4})/g, '$1 ').trim()}</p>
      <p className="font-semibold text-lg leading-tight mt-1 truncate">{name}</p>
      <div className="flex justify-between text-xs opacity-80"><span>{sub}</span><span className="uppercase tracking-wide">{status}</span></div>
    </div>
  </div>
);

export default CardVisual;
