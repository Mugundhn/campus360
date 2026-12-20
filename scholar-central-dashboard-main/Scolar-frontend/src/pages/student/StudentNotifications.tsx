import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { NoticeFeed } from '@/components/notices/NoticeManager';

const StudentNotifications = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <StudentSidebar />
      <div className="flex-1 p-4 md:p-6 bg-gray-50 overflow-y-auto">
        <h1 className="text-2xl font-semibold text-gray-800">Notifications</h1>
        <p className="text-gray-500 mb-6">Announcements from your school</p>
        <NoticeFeed audience="Students" />
      </div>
    </div>
  </SidebarProvider>
);

export default StudentNotifications;
