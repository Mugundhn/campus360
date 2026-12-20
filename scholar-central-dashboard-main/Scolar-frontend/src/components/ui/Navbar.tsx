
import React from 'react';
import { Bell, User, Search } from 'lucide-react';
import { SidebarTrigger } from '../ui/sidebar';
import { useAuth } from '../auth/AuthContext';

interface NavbarProps {
  title?: string;
}

const Navbar: React.FC<NavbarProps> = ({ title = "Campus360" }) => {
  const { user } = useAuth();

  return (
    <div className="w-full bg-white shadow-soft py-2 px-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="lg:hidden">
            <div className="p-2 rounded-md hover:bg-gray-100">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-menu">
                <line x1="4" x2="20" y1="12" y2="12"></line>
                <line x1="4" x2="20" y1="6" y2="6"></line>
                <line x1="4" x2="20" y1="18" y2="18"></line>
              </svg>
            </div>
          </SidebarTrigger>
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-primary-700">{title}</h1>
          </div>
        </div>
        
        <div className="hidden md:flex items-center px-3 py-1.5 bg-gray-100 rounded-lg w-64">
          <Search size={18} className="text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="bg-transparent border-none outline-none text-sm flex-1"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-full hover:bg-gray-100">
            <Bell size={20} className="text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center">
              <User size={20} className="text-primary-600" />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{user?.name || "Guest User"}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role || "Guest"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
