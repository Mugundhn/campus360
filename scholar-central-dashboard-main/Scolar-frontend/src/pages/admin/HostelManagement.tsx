import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Navbar from '@/components/ui/Navbar';
import HostelAdmin from '@/components/hostel/HostelAdmin';

const HostelManagement = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Hostel" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hostel</h1>
          <p className="text-slate-500 mb-6">Rooms, allocation, residents and service requests</p>
          <HostelAdmin />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default HostelManagement;
