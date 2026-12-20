import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { NoticeFeed } from '@/components/notices/NoticeManager';

const ParentNotifications = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <ParentSidebar />
      <div className="flex-1 p-4 md:p-6 bg-gray-50 overflow-y-auto">
        <h1 className="text-2xl font-semibold text-gray-800">Notifications</h1>
        <p className="text-gray-500 mb-6">Announcements from the school</p>
        <NoticeFeed audience="Parents" />
      </div>
    </div>
  </SidebarProvider>
);

export default ParentNotifications;
