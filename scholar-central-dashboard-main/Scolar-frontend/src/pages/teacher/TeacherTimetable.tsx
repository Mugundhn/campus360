import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import TeacherSidebar from '@/components/teacher/TeacherSidebar';
import Navbar from '@/components/ui/Navbar';
import { TeacherTimetableView } from '@/components/timetable/TimetableViews';

const TeacherTimetable = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full">
      <TeacherSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="My Timetable" />
        <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Timetable</h1>
          <p className="text-slate-500 mb-6">Your weekly teaching schedule</p>
          <TeacherTimetableView />
        </div>
      </div>
    </div>
  </SidebarProvider>
);

export default TeacherTimetable;
