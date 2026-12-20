import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import Navbar from '@/components/ui/Navbar';
import TransportFamily from '@/components/transport/TransportFamily';

const ParentTransport = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <ParentSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Transport" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Transport</h1>
          <p className="text-slate-500 mb-6">Your child's bus route, stop timings and driver</p>
          <TransportFamily />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default ParentTransport;
