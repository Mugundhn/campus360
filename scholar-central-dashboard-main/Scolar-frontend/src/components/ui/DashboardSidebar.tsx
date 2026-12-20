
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
  User, 
  Calendar, 
  Clock,
  Book,
  Library,
  Bed,
  Bus,
  MessageSquare,
  Settings,
  ChartPie,
  ChartBar,
  Folder,
  QrCode,
  School
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const DashboardSidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { 
      title: "Dashboard", 
      icon: <LayoutDashboard size={20} />,
      path: "/",
      permission: "view_dashboard"
    },
    { 
      title: "Students", 
      icon: <Users size={20} />,
      path: "/students",
      permission: "view_students"
    },
    { 
      title: "Teachers", 
      icon: <User size={20} />,
      path: "/teachers",
      permission: "view_teachers"
    },
    { 
      title: "Attendance", 
      icon: <Clock size={20} />,
      path: "/attendance",
      permission: "view_attendance"
    },
    { 
      title: "Timetable", 
      icon: <Calendar size={20} />,
      path: "/timetable",
      permission: "view_dashboard"
    },
    { 
      title: "Exams & Results", 
      icon: <ChartPie size={20} />,
      path: "/exams",
      permission: "view_exams"
    },
    { 
      title: "Fees Management", 
      icon: <ChartBar size={20} />,
      path: "/fees",
      permission: "view_dashboard"
    },
    { 
      title: "Library", 
      icon: <Library size={20} />,
      path: "/library",
      permission: "view_dashboard"
    },
    { 
      title: "Hostel", 
      icon: <Bed size={20} />,
      path: "/hostel",
      permission: "view_dashboard"
    },
    { 
      title: "Transport", 
      icon: <Bus size={20} />,
      path: "/transport",
      permission: "view_dashboard"
    },
    {
      title: "Lab Management",
      icon: <Folder size={20} />,
      path: "/lab-management",
      permission: "view_lab_usage"
    },
    {
      title: "QR Entry System",
      icon: <QrCode size={20} />,
      path: "/qr-entry",
      permission: "view_entry_logs"
    },
    {
      title: "Parent Portal",
      icon: <School size={20} />,
      path: "/parent-portal",
      permission: "view_dashboard",
      roles: ["parent"]
    },
    { 
      title: "Communication", 
      icon: <MessageSquare size={20} />,
      path: "/communication",
      permission: "send_messages"
    },
    { 
      title: "User Management", 
      icon: <Users size={20} />,
      path: "/user-management",
      permission: "manage_system",
      roles: ["administrator"]
    },
    { 
      title: "Settings", 
      icon: <Settings size={20} />,
      path: "/settings",
      permission: "access_settings"
    },
  ];

  // Filter menu items based on permissions
  const filteredMenuItems = menuItems.filter(item => {
    // Check role-based access if specified
    if (item.roles && user) {
      if (!item.roles.includes(user.role as any)) {
        return false;
      }
    }
    
    // Check permission-based access
    if (item.permission && user) {
      return user.permissions.includes(item.permission as any);
    }
    
    return true;
  });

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
          {filteredMenuItems.map((item, index) => (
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
            <p className="text-sm font-medium">{user?.name || "User"}</p>
            <p className="text-xs opacity-70 capitalize">{user?.role || "Guest"}</p>
          </div>
          <button 
            onClick={logout}
            className="text-xs text-white bg-red-500 hover:bg-red-600 rounded px-2 py-1"
          >
            Logout
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default DashboardSidebar;
