
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import StatCard from '../components/dashboard/StatCard';
import ChartCard from '../components/dashboard/ChartCard';
import DataTable from '../components/dashboard/DataTable';
import Calendar from '../components/dashboard/Calendar';
import { Users, User, Clock, Book, ChartBar } from 'lucide-react';

// Sample Data
const attendanceData = [
  { name: 'Present', value: 82 },
  { name: 'Absent', value: 12 },
  { name: 'Late', value: 6 },
];

const feesData = [
  { name: 'January', value: 85000 },
  { name: 'February', value: 68000 },
  { name: 'March', value: 72000 },
  { name: 'April', value: 78000 },
  { name: 'May', value: 92000 },
  { name: 'June', value: 85000 },
];

const examColumns = [
  { key: 'name', header: 'Exam Name' },
  { key: 'date', header: 'Date' },
  { key: 'classes', header: 'Classes' },
];

const examData = [
  { name: 'Mid-Term Assessment', date: 'June 10, 2025', classes: 'Grade 9, 10' },
  { name: 'Science Quiz', date: 'June 15, 2025', classes: 'Grade 8' },
  { name: 'Math Competition', date: 'June 18, 2025', classes: 'All Grades' },
  { name: 'Final Examination', date: 'June 25, 2025', classes: 'Grade 11, 12' },
];

const calendarEvents = [
  { day: 10, title: 'Mid-Term Exam', type: 'exam' as const },
  { day: 15, title: 'Science Quiz', type: 'exam' as const },
  { day: 20, title: 'School Holiday', type: 'holiday' as const },
  { day: 25, title: 'Staff Meeting', type: 'meeting' as const },
];

const Index = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Dashboard</h1>
              <p className="text-gray-500">Welcome back, John! Here's what's happening at Campus360.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="Total Students" 
                value="1,285" 
                icon={<Users size={20} />}
                trend={{ value: "+5.2%", positive: true }}
              />
              <StatCard 
                title="Total Teachers" 
                value="76" 
                icon={<User size={20} />}
                trend={{ value: "+2.1%", positive: true }}
              />
              <StatCard 
                title="Attendance Rate" 
                value="93.8%" 
                icon={<Clock size={20} />}
                trend={{ value: "+1.3%", positive: true }}
              />
              <StatCard 
                title="Current Term" 
                value="Summer '25" 
                icon={<Book size={20} />}
              />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <ChartCard 
                title="Today's Attendance" 
                chartType="pie" 
                data={attendanceData}
              />
              <ChartCard 
                title="Fee Collection (Last 6 Months)" 
                chartType="bar" 
                data={feesData} 
                className="lg:col-span-2"
              />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <DataTable 
                title="Upcoming Exams" 
                columns={examColumns} 
                data={examData}
                className="lg:col-span-2"
              />
              <Calendar events={calendarEvents} />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Index;
