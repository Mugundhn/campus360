import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Navbar from '@/components/ui/Navbar';
import CanteenAdmin from '@/components/canteen/CanteenAdmin';

const CanteenManagement = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Canteen" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Canteen</h1>
          <p className="text-slate-500 mb-6">Point of sale, menu and orders</p>
          <CanteenAdmin />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default CanteenManagement;
