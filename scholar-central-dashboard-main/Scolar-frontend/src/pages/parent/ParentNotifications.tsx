import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import Navbar from '@/components/ui/Navbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AlertList from '@/components/notifications/AlertList';
import AlertPrefs from '@/components/notifications/AlertPrefs';
import { NoticeFeed } from '@/components/notices/NoticeManager';

const ParentNotifications = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <ParentSidebar />
      <div className="flex-1 flex flex-col">
        <Navbar title="Notifications" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-semibold text-gray-800">Alerts &amp; Announcements</h1>
          <p className="text-gray-500 mb-6">Absence, results and leave updates, plus school announcements</p>
          <Tabs defaultValue="alerts">
            <TabsList><TabsTrigger value="alerts">My alerts</TabsTrigger><TabsTrigger value="notices">Announcements</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList>
            <TabsContent value="alerts" className="mt-4"><AlertList /></TabsContent>
            <TabsContent value="notices" className="mt-4"><NoticeFeed audience="Parents" /></TabsContent>
            <TabsContent value="settings" className="mt-4"><AlertPrefs /></TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default ParentNotifications;
