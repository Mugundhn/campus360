import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import ResultsView from '@/components/results/ResultsView';

const StudentExams = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <StudentSidebar />
      <div className="flex-1 p-4 md:p-6 bg-gray-50 overflow-y-auto">
        <h1 className="text-2xl font-semibold text-gray-800">My Results</h1>
        <p className="text-gray-500 mb-6">Your exam results and attendance</p>
        <ResultsView />
      </div>
    </div>
  </SidebarProvider>
);

export default StudentExams;
