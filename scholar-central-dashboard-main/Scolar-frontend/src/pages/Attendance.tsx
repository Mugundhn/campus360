import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Calendar, Search, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useAttendanceOn } from '@/services/queries';

const columns = [
  { key: 'rollNumber', header: 'Roll No.' },
  { key: 'name', header: 'Name' },
  { key: 'classLabel', header: 'Grade' },
  { key: 'section', header: 'Section' },
  { key: 'status', header: 'Status' },
  { key: 'remarks', header: 'Remarks' },
];
const COLORS = ['#4ade80', '#f87171', '#facc15'];

const Attendance = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [search, setSearch] = useState('');
  const { data = [], isLoading, error } = useAttendanceOn(date);

  const rows = useMemo(() => data
    .map((a) => ({ id: a.id, status: a.status, remarks: a.remarks ?? '-', ...a.student }))
    .filter((r) => `${r.name} ${r.rollNumber}`.toLowerCase().includes(search.toLowerCase())), [data, search]);

  const count = (...s: string[]) => data.filter((a) => s.includes(a.status)).length;
  const present = count('Present'), absent = count('Absent'), late = count('Late', 'Half Day');
  const total = present + absent + late;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const chartData = [
    { name: 'Present', value: present }, { name: 'Absent', value: absent }, { name: 'Late', value: late },
  ];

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
                <p className="text-gray-500">Track student attendance</p>
              </div>
              <div className="flex gap-2 items-center">
                <div className="flex items-center gap-2 border rounded-md px-3 py-1.5 bg-white">
                  <Calendar size={16} className="text-gray-400" />
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="text-sm outline-none" />
                </div>
                <Button size="sm" asChild>
                  <Link to="/teacher/attendance"><Clock size={16} className="mr-1" />Mark Attendance</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-1 bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-lg font-medium mb-4">Attendance Summary</h2>
                {total === 0 ? (
                  <p className="text-sm text-gray-500 py-16 text-center">No attendance recorded for this date.</p>
                ) : (
                  <>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip /><Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-around text-sm mt-4">
                      <div><span className="inline-block w-3 h-3 rounded-full bg-green-400 mr-1"></span>Present: {pct(present)}%</div>
                      <div><span className="inline-block w-3 h-3 rounded-full bg-red-400 mr-1"></span>Absent: {pct(absent)}%</div>
                      <div><span className="inline-block w-3 h-3 rounded-full bg-yellow-400 mr-1"></span>Late: {pct(late)}%</div>
                    </div>
                  </>
                )}
              </div>

              <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-medium">Attendance on {date}</h2>
                  <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                    <Search size={16} className="text-gray-400" />
                    <input type="text" placeholder="Search students..." value={search} onChange={(e) => setSearch(e.target.value)}
                      className="bg-transparent border-none outline-none text-sm w-40" />
                  </div>
                </div>
                {error && <p className="text-red-600 text-sm">Failed to load: {(error as Error).message}</p>}
                {isLoading ? <p className="text-sm text-gray-500 py-6">Loading…</p> : <DataTable columns={columns} data={rows} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Attendance;
