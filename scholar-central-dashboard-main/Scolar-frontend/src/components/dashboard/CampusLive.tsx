import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, CreditCard, Library, Receipt, UtensilsCrossed } from 'lucide-react';
import { useCampusOverview } from '@/services/queries';
import StatCard from './AnimatedStatCard';

/** The Campus360 live strip: fees, bus, canteen, cards and library in one row. */
const CampusLive: React.FC = () => {
  const { data: o } = useCampusOverview();
  const nav = useNavigate();
  if (!o) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
      <StatCard index={0} label="Fees overdue" value={o.fees_overdue} decimals={2} icon={<Receipt size={22} />} tone={o.fees_overdue ? 'amber' : 'emerald'} hint={o.fees_overdue_students ? `${o.fees_overdue_students} students` : 'On track'} onClick={() => nav('/admin/fees')} />
      <StatCard index={1} label="Buses live" value={o.buses_live} icon={<Bus size={22} />} tone="sky" hint={`${o.buses_active} active · ${o.students_on_bus} on board`} onClick={() => nav('/admin/transport')} />
      <StatCard index={2} label="Canteen today" value={o.canteen_sales_today} decimals={2} icon={<UtensilsCrossed size={22} />} tone="indigo" hint={`${o.canteen_orders_today} orders`} onClick={() => nav('/admin/canteen')} />
      <StatCard index={3} label="Card taps today" value={o.taps_today} icon={<CreditCard size={22} />} tone="emerald" hint={`${o.taps_rejected_today} rejected · ${o.cards_active}/${o.students_active} carded`} onClick={() => nav('/admin/cards')} />
      <StatCard index={4} label="Books out" value={o.loans_out} icon={<Library size={22} />} tone={o.loans_overdue ? 'amber' : 'emerald'} hint={o.loans_overdue ? `${o.loans_overdue} overdue` : 'None overdue'} onClick={() => nav('/admin/library')} />
    </div>
  );
};

export default CampusLive;
