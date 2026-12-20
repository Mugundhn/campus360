
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Calendar, Search, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const attendanceData = [
  { id: "ST001", name: "Alex Johnson", grade: "Grade 10", section: "A", status: "Present", checkIn: "08:15 AM" },
  { id: "ST002", name: "Maria Garcia", grade: "Grade 9", section: "B", status: "Present", checkIn: "08:05 AM" },
  { id: "ST003", name: "James Smith", grade: "Grade 11", section: "A", status: "Absent", checkIn: "-" },
  { id: "ST004", name: "Emma Wilson", grade: "Grade 10", section: "C", status: "Present", checkIn: "08:12 AM" },
  { id: "ST005", name: "Sophia Lee", grade: "Grade 9", section: "A", status: "Late", checkIn: "08:45 AM" },
  { id: "ST006", name: "Ethan Brown", grade: "Grade 12", section: "B", status: "Present", checkIn: "08:02 AM" },
  { id: "ST007", name: "Olivia Davis", grade: "Grade 11", section: "C", status: "Late", checkIn: "08:55 AM" },
  { id: "ST008", name: "Noah Martinez", grade: "Grade 10", section: "A", status: "Present", checkIn: "08:10 AM" },
];

const columns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'grade', header: 'Grade' },
  { key: 'section', header: 'Section' },
  { key: 'status', header: 'Status' },
  { key: 'checkIn', header: 'Check-In Time' },
];

const chartData = [
  { name: 'Present', value: 82 },
  { name: 'Absent', value: 12 },
  { name: 'Late', value: 6 },
];

const COLORS = ['#4ade80', '#f87171', '#facc15'];

const Attendance = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Attendance</h1>
                <p className="text-gray-500">Track and manage student attendance</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Calendar size={16} className="mr-1" />
                  Select Date
                </Button>
                <Button size="sm">
                  <Clock size={16} className="mr-1" />
                  Mark Attendance
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-1 bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-lg font-medium mb-4">Today's Attendance Summary</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={2}
                        dataKey="value"
                        label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-around text-sm mt-4">
                  <div>
                    <span className="inline-block w-3 h-3 rounded-full bg-green-400 mr-1"></span>
                    <span>Present: 82%</span>
                  </div>
                  <div>
                    <span className="inline-block w-3 h-3 rounded-full bg-red-400 mr-1"></span>
                    <span>Absent: 12%</span>
                  </div>
                  <div>
                    <span className="inline-block w-3 h-3 rounded-full bg-yellow-400 mr-1"></span>
                    <span>Late: 6%</span>
                  </div>
                </div>
              </div>
              
              <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-medium">Today's Attendance (June 15, 2025)</h2>
                  <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                    <Search size={16} className="text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search students..."
                      className="bg-transparent border-none outline-none text-sm w-40"
                    />
                  </div>
                </div>
                
                <DataTable columns={columns} data={attendanceData} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Attendance;
