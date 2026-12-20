
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Users, BookOpen, Calendar, CreditCard, Percent, School, FileText, ChartBar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useCounts } from '@/services/queries';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const AdminDashboard = () => {
  const navigate = useNavigate();

  // Sample data
  const { data: counts } = useCounts();
  const attToday = counts && counts.markedToday ? `${Math.round((counts.presentToday / counts.markedToday) * 100)}%` : 'Not marked';
  const studentStats = [
    { title: "Total Students", value: counts?.students ?? '…', growth: `${counts?.classes ?? 0} classes`, icon: <Users size={20} className="text-blue-500" /> },
    { title: "Total Teachers", value: counts?.teachers ?? '…', growth: `${counts?.profiles ?? 0} user accounts`, icon: <User size={20} className="text-green-500" /> },
    { title: "Student Attendance Today", value: counts ? attToday : '…', growth: `${counts?.markedToday ?? 0} marked`, icon: <Percent size={20} className="text-orange-500" /> },
    { title: "Published Announcements", value: counts?.notices ?? '…', growth: "active", icon: <FileText size={20} className="text-purple-500" /> }
  ];
  
  const financialStats = [
    { title: "Fee Collection", value: "$128,450", growth: "+5.4%", timeframe: "This Month", icon: <CreditCard size={20} className="text-emerald-500" /> },
    { title: "Salary Expenses", value: "$85,240", growth: "+2.1%", timeframe: "This Month", icon: <CreditCard size={20} className="text-red-500" /> },
    { title: "Operational Cost", value: "$32,120", growth: "+1.8%", timeframe: "This Month", icon: <School size={20} className="text-amber-500" /> },
    { title: "Net Revenue", value: "$11,090", growth: "+18.2%", timeframe: "This Month", icon: <ChartBar size={20} className="text-indigo-500" /> }
  ];

  const recentActivities = [
    { user: "Mrs. Johnson", role: "Teacher", activity: "Marked attendance for Grade 10A", time: "10:23 AM" },
    { user: "Mr. Williams", role: "Admin", activity: "Added new student: Jason Lee", time: "9:45 AM" },
    { user: "Mrs. Davis", role: "Teacher", activity: "Uploaded exam results for Grade 9C", time: "Yesterday" },
    { user: "Mr. Smith", role: "Parent", activity: "Paid fees for Emma Smith", time: "Yesterday" },
    { user: "Mrs. Taylor", role: "Teacher", activity: "Created new assignment for Grade 11B", time: "Yesterday" },
  ];
  
  const upcomingEvents = [
    { title: "Teachers' Meeting", date: "May 16, 2025", time: "3:30 PM", location: "Conference Room" },
    { title: "Science Fair", date: "May 22, 2025", time: "All Day", location: "Main Auditorium" },
    { title: "Parent-Teacher Meeting", date: "May 28, 2025", time: "5:00 PM", location: "School Hall" },
    { title: "Sports Day", date: "May 29, 2025", time: "9:00 AM", location: "Sports Ground" },
  ];

  const topPerformingClasses = [
    { class: "Grade 11A", attendance: "97.2%", academicAvg: "A (91.5%)", teacherInCharge: "Mrs. Johnson" },
    { class: "Grade 10B", attendance: "96.5%", academicAvg: "A- (89.8%)", teacherInCharge: "Mr. Wilson" },
    { class: "Grade 9C", attendance: "95.8%", academicAvg: "A- (88.7%)", teacherInCharge: "Mrs. Davis" },
    { class: "Grade 12A", attendance: "95.4%", academicAvg: "B+ (85.2%)", teacherInCharge: "Mr. Thompson" },
    { class: "Grade 10A", attendance: "94.9%", academicAvg: "B+ (86.3%)", teacherInCharge: "Mrs. Rodriguez" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Admin Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Campus Overview</h1>
              <p className="text-gray-500">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} | Academic Year 2024-2025</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {studentStats.map((stat, index) => (
                <Card key={index}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    {stat.icon}
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="flex items-center">
                      <span className="text-xs text-muted-foreground inline-block">
                        {stat.growth}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Financial Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {financialStats.map((stat, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 rounded-lg border">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                          {stat.icon}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                          <p className="text-xl font-bold">{stat.value}</p>
                          <div className="flex items-center text-xs">
                            <span className={`${stat.growth.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                              {stat.growth}
                            </span>
                            <span className="text-muted-foreground ml-1">
                              {stat.timeframe}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex space-x-4 mt-6">
                    <Button 
                      variant="outline"
                      onClick={() => navigate('/admin/finances')}
                    >
                      Financial Reports
                    </Button>
                    <Button 
                      variant="default"
                      onClick={() => navigate('/admin/fees')}
                    >
                      Fee Management
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Upcoming Events</CardTitle>
                  <Calendar className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {upcomingEvents.map((event, index) => (
                      <div key={index} className="flex justify-between items-start border-b pb-2 last:border-0">
                        <div>
                          <p className="font-medium">{event.title}</p>
                          <p className="text-sm text-gray-500">{event.location}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{event.date}</p>
                          <p className="text-xs text-gray-500">{event.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button 
                    className="w-full mt-4" 
                    variant="outline"
                    onClick={() => navigate('/admin/events')}
                  >
                    Manage Events
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Activity Log</CardTitle>
                  <FileText className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="hidden md:table-cell">Activity</TableHead>
                        <TableHead>Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentActivities.map((activity, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{activity.user}</TableCell>
                          <TableCell>{activity.role}</TableCell>
                          <TableCell className="hidden md:table-cell">{activity.activity}</TableCell>
                          <TableCell>{activity.time}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="px-4 py-3">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate('/admin/audit-logs')}
                    >
                      View All Logs
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Top Performing Classes</CardTitle>
                  <BookOpen className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent className="px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Class</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Academic Avg.</TableHead>
                        <TableHead className="hidden md:table-cell">Teacher</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {topPerformingClasses.map((classData, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{classData.class}</TableCell>
                          <TableCell>{classData.attendance}</TableCell>
                          <TableCell>{classData.academicAvg}</TableCell>
                          <TableCell className="hidden md:table-cell">{classData.teacherInCharge}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="px-4 py-3">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate('/admin/analytics')}
                    >
                      Detailed Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-center justify-center"
                      onClick={() => navigate('/admin/user-management')}
                    >
                      <Users size={24} className="mb-2" />
                      <span>User Management</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-center justify-center"
                      onClick={() => navigate('/admin/attendance')}
                    >
                      <Percent size={24} className="mb-2" />
                      <span>Attendance</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-center justify-center"
                      onClick={() => navigate('/admin/fees')}
                    >
                      <CreditCard size={24} className="mb-2" />
                      <span>Fee Management</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-center justify-center"
                      onClick={() => navigate('/admin/exams')}
                    >
                      <BookOpen size={24} className="mb-2" />
                      <span>Exam Results</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>System Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Server Load</p>
                        <p className="text-sm">25%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-green-500 rounded-full" style={{ width: "25%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Storage Usage</p>
                        <p className="text-sm">68%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-yellow-500 rounded-full" style={{ width: "68%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Database Performance</p>
                        <p className="text-sm">92%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: "92%" }}></div>
                      </div>
                    </div>

                    <div className="pt-4 grid grid-cols-2 gap-4">
                      <div className="p-3 rounded-md bg-green-50 border border-green-200">
                        <p className="text-sm font-medium text-gray-600">Last Backup</p>
                        <p className="font-semibold">Today, 03:00 AM</p>
                      </div>
                      <div className="p-3 rounded-md bg-blue-50 border border-blue-200">
                        <p className="text-sm font-medium text-gray-600">Active Users</p>
                        <p className="font-semibold">243 users online</p>
                      </div>
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-4" 
                    variant="outline"
                    onClick={() => navigate('/admin/system')}
                  >
                    System Settings
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
