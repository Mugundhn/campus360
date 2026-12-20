import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import LabInventory from '@/components/labs/LabInventory';

const LabManagement = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col">
        <Navbar title="Lab Management" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-semibold text-gray-800">Labs &amp; Inventory</h1>
          <p className="text-gray-500 mb-6">Lab bookings, equipment and consumables</p>
          <LabInventory />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default LabManagement;
