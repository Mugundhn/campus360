import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import Navbar from '@/components/ui/Navbar';
import { useAuth } from '@/components/auth/AuthContext';
import FamilyOverview from '@/components/dashboard/FamilyOverview';
import { greeting } from '@/lib/stats';

const StudentDashboard = () => {
  const { user } = useAuth();
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <StudentSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Navbar title="Student Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-4 animate-fade-up">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{greeting()}, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'there'}</span></h1>
              <p className="text-slate-500">{dateLabel}</p>
            </div>
            <FamilyOverview role="Student" />
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default StudentDashboard;
