import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import Navbar from '@/components/ui/Navbar';
import LeaveManager from '@/components/leave/LeaveManager';

const StudentLeave = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <StudentSidebar />
      <div className="flex-1 flex flex-col">
        <Navbar title="Leave" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-semibold text-gray-800">My Leave</h1>
          <p className="text-gray-500 mb-6">Apply for leave and track approval</p>
          <LeaveManager />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default StudentLeave;
