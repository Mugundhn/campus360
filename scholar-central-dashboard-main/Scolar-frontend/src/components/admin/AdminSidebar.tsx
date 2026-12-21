
import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CreditCard,
  Clock,
  Calendar,
  Bed,
  Bus,
  Library,
  QrCode,
  Settings,
  ChartPie,
  FileText,
  Server,
  LogOut,
  ChevronRight,
  DollarSign, CalendarOff, FlaskConical, CalendarDays , Coins, UtensilsCrossed , Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../auth/AuthContext';

const AdminSidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    {
      title: "Dashboard",
      icon: <LayoutDashboard size={20} />,
      path: "/admin/dashboard"
    },
    {
      title: "User Management",
      icon: <Users size={20} />,
      path: "/admin/user-management"
    },
    {
      title: "Fee Management",
      icon: <DollarSign size={20} />,
      path: "/admin/fees"
    },
    {
      title: "QR Attendance",
      icon: <QrCode size={20} />,
      path: "/admin/qr-entry"
    },
    {
      title: "Payroll",
      icon: <CreditCard size={20} />,
      path: "/admin/payroll"
    },
    {
      title: "Hostel",
      icon: <Bed size={20} />,
      path: "/admin/hostel"
    },
    {
      title: "Library",
      icon: <Library size={20} />,
      path: "/admin/library"
    },
    {
      title: "Wallets",
      icon: <Coins size={20} />,
      path: "/admin/wallet"
    },
    {
      title: "Canteen",
      icon: <UtensilsCrossed size={20} />,
      path: "/admin/canteen"
    },
    {
      title: "Merchants",
      icon: <Store size={20} />,
      path: "/admin/merchants"
    },
    {
      title: "Smart Card",
      icon: <CreditCard size={20} />,
      path: "/admin/cards"
    },
    {
      title: "Transport",
      icon: <Bus size={20} />,
      path: "/admin/transport"
    },
    {
      title: "Events",
      icon: <Calendar size={20} />,
      path: "/admin/events"
    },
    {
      title: "Analytics",
      icon: <ChartPie size={20} />,
      path: "/admin/analytics"
    },
    {
      title: "Audit Logs",
      icon: <FileText size={20} />,
      path: "/admin/audit-logs"
    },
    {
      title: "System",
      icon: <Server size={20} />,
      path: "/admin/system"
    },
    {
      title: "Settings",
      icon: <Settings size={20} />,
      path: "/admin/settings"
    },
    {
      title: "Leave",
      icon: <CalendarOff size={20} />,
      path: "/admin/leave"
    },
    {
      title: "Labs & Inventory",
      icon: <FlaskConical size={20} />,
      path: "/lab-management"
    },
    {
      title: "Timetable",
      icon: <CalendarDays size={20} />,
      path: "/admin/timetable"
    }
  ];

  return (
    <Sidebar className="bg-sidebar border-0">
      <SidebarHeader className="flex items-center justify-center py-6 border-b border-sidebar-border">
        <div className="text-white text-xl font-bold">
          <span className="text-primary-300">Campus</span>
          <span>360</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="pt-4 px-3">
        <div className="flex flex-col gap-1">
          {menuItems.map((item, index) => (
            <Link
              to={item.path}
              key={index}
              className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span className="text-sm">{item.title}</span>
              {item.title === 'User Management' && (
                <ChevronRight size={16} className="ml-auto" />
              )}
            </Link>
          ))}
        </div>
      </SidebarContent>
      
      <SidebarFooter className="p-3 mt-auto border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 text-[#E4E6EA]">
          <div className="h-8 w-8 rounded-full bg-primary-400 flex items-center justify-center">
            <Users size={16} className="text-white" />
          </div>
          <div className="flex-grow">
            <p className="text-sm font-medium">Admin User</p>
            <p className="text-xs opacity-70">Administrator</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-red-400 hover:text-red-500 hover:bg-red-50/10"
            onClick={logout}
          >
            <LogOut size={18} />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;
