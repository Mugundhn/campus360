
import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter
} from "@/components/ui/sidebar";
import {
  User,
  Calendar,
  Book,
  CreditCard,
  MessageSquare,
  Bus,
  Bell,
  Clock,
  FileText,
  LogOut, CalendarOff, Library, BedDouble , Coins , Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../auth/AuthContext';

const ParentSidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    {
      title: "Dashboard",
      icon: <User size={20} />,
      path: "/parent/dashboard"
    },
    {
      title: "Timetable",
      icon: <Clock size={20} />,
      path: "/parent/timetable"
    },
    {
      title: "Results",
      icon: <FileText size={20} />,
      path: "/parent/results"
    },
    {
      title: "Assignments",
      icon: <Book size={20} />,
      path: "/parent/assignments"
    },
    {
      title: "Communication",
      icon: <MessageSquare size={20} />,
      path: "/parent/communication"
    },
    {
      title: "Fees",
      icon: <CreditCard size={20} />,
      path: "/parent/fees"
    },
    {
      title: "Wallet",
      icon: <Coins size={20} />,
      path: "/parent/wallet"
    },
    {
      title: "Merchants",
      icon: <Store size={20} />,
      path: "/parent/merchants"
    },
    {
      title: "Smart Card",
      icon: <CreditCard size={20} />,
      path: "/parent/card"
    },
    {
      title: "Transport",
      icon: <Bus size={20} />,
      path: "/parent/transport"
    },
    {
      title: "Events",
      icon: <Calendar size={20} />,
      path: "/parent/events"
    },
    {
      title: "Notifications",
      icon: <Bell size={20} />,
      path: "/parent/notifications"
    },
    {
      title: "Leave",
      icon: <CalendarOff size={20} />,
      path: "/parent/leave"
    },
    {
      title: "Library",
      icon: <Library size={20} />,
      path: "/parent/library"
    },
    {
      title: "Hostel",
      icon: <BedDouble size={20} />,
      path: "/parent/hostel"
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
            </Link>
          ))}
        </div>
      </SidebarContent>
      
      <SidebarFooter className="p-3 mt-auto border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 text-[#E4E6EA]">
          <div className="h-8 w-8 rounded-full bg-primary-400 flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
          <div className="flex-grow">
            <p className="text-sm font-medium">Mr. Smith</p>
            <p className="text-xs opacity-70">Parent</p>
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

export default ParentSidebar;
