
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
  Clock,
  Book,
  FileText,
  Bed,
  Bus,
  Library,
  QrCode,
  Bell,
  LogOut, CalendarOff, Wallet, CreditCard , Coins , Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../auth/AuthContext';

const StudentSidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    {
      title: "Dashboard",
      icon: <User size={20} />,
      path: "/student/dashboard"
    },
    {
      title: "Timetable",
      icon: <Clock size={20} />,
      path: "/student/timetable"
    },
    {
      title: "Exams & Results",
      icon: <FileText size={20} />,
      path: "/student/exams"
    },
    {
      title: "Assignments",
      icon: <Book size={20} />,
      path: "/student/assignments"
    },
    {
      title: "Library",
      icon: <Library size={20} />,
      path: "/student/library"
    },
    {
      title: "Hostel",
      icon: <Bed size={20} />,
      path: "/student/hostel"
    },
    {
      title: "Wallet",
      icon: <Coins size={20} />,
      path: "/student/wallet"
    },
    {
      title: "Merchants",
      icon: <Store size={20} />,
      path: "/student/merchants"
    },
    {
      title: "Smart Card",
      icon: <CreditCard size={20} />,
      path: "/student/card"
    },
    {
      title: "Transport",
      icon: <Bus size={20} />,
      path: "/student/transport"
    },
    {
      title: "Events",
      icon: <Calendar size={20} />,
      path: "/student/events"
    },
    {
      title: "QR Check-in",
      icon: <QrCode size={20} />,
      path: "/student/qr-checkin"
    },
    {
      title: "Notifications",
      icon: <Bell size={20} />,
      path: "/student/notifications"
    },
    {
      title: "Leave",
      icon: <CalendarOff size={20} />,
      path: "/student/leave"
    },
    {
      title: "Fees",
      icon: <Wallet size={20} />,
      path: "/student/fees"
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
            <p className="text-sm font-medium">Alex Johnson</p>
            <p className="text-xs opacity-70">Grade 10 - Section A</p>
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

export default StudentSidebar;
