import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import Navbar from '@/components/ui/Navbar';
import HostelFamily from '@/components/hostel/HostelFamily';

const StudentHostel = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <StudentSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Hostel" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hostel</h1>
          <p className="text-slate-500 mb-6">Your room, rent and hostel requests</p>
          <HostelFamily />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default StudentHostel;
