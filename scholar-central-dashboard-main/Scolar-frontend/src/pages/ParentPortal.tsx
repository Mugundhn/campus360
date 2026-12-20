
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, Calendar, Clock, Book, ChartBar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const studentData = {
  name: "Alex Johnson",
  grade: "Grade 10",
  section: "A",
  rollNumber: "ST001",
  attendanceRate: "95%",
  lastAttendance: "Present (Today)",
  upcomingExams: [
    { name: "Mathematics", date: "Jun 20, 2025", time: "09:00 AM" },
    { name: "Physics", date: "Jun 22, 2025", time: "10:30 AM" },
  ],
  recentGrades: [
    { subject: "Mathematics", grade: "A", percentage: "92%" },
    { subject: "Physics", grade: "A-", percentage: "88%" },
    { subject: "Chemistry", grade: "B+", percentage: "85%" },
    { subject: "English", grade: "A", percentage: "90%" },
    { subject: "History", date: "B", percentage: "83%" },
  ],
  feeStatus: {
    lastPayment: "May 15, 2025",
    amount: "$1,250",
    status: "Paid",
    nextDue: "Jul 15, 2025",
    nextAmount: "$1,250",
  },
  attendanceHistory: [
    { month: "Jan", present: 20, absent: 2 },
    { month: "Feb", present: 19, absent: 1 },
    { month: "Mar", present: 21, absent: 1 },
    { month: "Apr", present: 22, absent: 0 },
    { month: "May", present: 20, absent: 2 },
    { month: "Jun", present: 10, absent: 0 },
  ],
  performanceData: [
    { name: "Quiz 1", score: 85 },
    { name: "Mid-Term", score: 78 },
    { name: "Quiz 2", score: 92 },
    { name: "Project", score: 88 },
    { name: "Final", score: 90 },
  ],
};

const attendanceData = [
  { name: 'Present', value: 95 },
  { name: 'Absent', value: 5 },
];

const teacherMessages = [
  { id: "MSG001", from: "Sarah Williams (Physics Teacher)", subject: "Regarding Project Submission", date: "Today, 10:30 AM", status: "Unread" },
  { id: "MSG002", from: "Robert Chen (Math Teacher)", subject: "Homework Assignment Feedback", date: "Yesterday, 2:15 PM", status: "Read" },
  { id: "MSG003", from: "Emily Thompson (English Teacher)", subject: "Essay Feedback", date: "Jun 12, 2025", status: "Read" },
];

const messageColumns = [
  { key: 'id', header: 'ID' },
  { key: 'from', header: 'From' },
  { key: 'subject', header: 'Subject' },
  { key: 'date', header: 'Date' },
  { key: 'status', header: 'Status' },
];

const COLORS = ['#4ade80', '#f87171'];

const ParentPortal = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Parent Portal</h1>
                <p className="text-gray-500">Monitor your child's academic progress</p>
              </div>
              <div className="mt-3 md:mt-0 flex items-center">
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center mr-3">
                  <Users size={20} className="text-primary-600" />
                </div>
                <div>
                  <h2 className="font-medium">Student: {studentData.name}</h2>
                  <p className="text-sm text-gray-500">{studentData.grade} - {studentData.section}</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center">
                  <div className="h-16 w-16 mr-4">
                    <PieChart width={64} height={64}>
                      <Pie
                        data={attendanceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={15}
                        outerRadius={30}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {attendanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{studentData.attendanceRate}</div>
                    <div className="text-sm text-gray-500">{studentData.lastAttendance}</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {studentData.upcomingExams.map((exam, i) => (
                    <div key={i} className="flex items-center">
                      <Calendar size={18} className="text-primary-500 mr-2" />
                      <div>
                        <p className="text-sm font-medium">{exam.name}</p>
                        <p className="text-xs text-gray-500">{exam.date}, {exam.time}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Fee Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">Last Payment:</span>
                    <span className="text-sm font-medium">{studentData.feeStatus.lastPayment}</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">Amount Paid:</span>
                    <span className="text-sm font-medium">{studentData.feeStatus.amount}</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">Next Due Date:</span>
                    <span className="text-sm font-medium">{studentData.feeStatus.nextDue}</span>
                  </div>
                  <Button size="sm" className="w-full mt-2">Pay Fees</Button>
                </CardContent>
              </Card>
            </div>
            
            <Tabs defaultValue="academic">
              <TabsList className="mb-6">
                <TabsTrigger value="academic">Academic Performance</TabsTrigger>
                <TabsTrigger value="attendance">Attendance Details</TabsTrigger>
                <TabsTrigger value="communication">Communication</TabsTrigger>
              </TabsList>
              
              <TabsContent value="academic">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Recent Grades</h3>
                      <div className="space-y-4">
                        {studentData.recentGrades.map((subject, index) => (
                          <div key={index} className="flex justify-between items-center pb-2 border-b last:border-b-0">
                            <div>
                              <p className="font-medium">{subject.subject}</p>
                              <p className="text-sm text-gray-500">{subject.percentage}</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-primary-50 flex items-center justify-center">
                              <span className="font-bold text-primary-700">{subject.grade}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Performance Trend</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={studentData.performanceData}
                            margin={{
                              top: 5,
                              right: 30,
                              left: 20,
                              bottom: 5,
                            }}
                          >
                            <XAxis dataKey="name" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Line
                              type="monotone"
                              dataKey="score"
                              stroke="#8884d8"
                              activeDot={{ r: 8 }}
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 text-center text-sm text-gray-500">
                        Overall assessment performance trend for the current term
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="attendance">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Attendance Summary</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 rounded-lg p-4 text-center">
                          <p className="text-green-800 font-medium">Present</p>
                          <p className="text-3xl font-bold text-green-600">112</p>
                          <p className="text-sm text-gray-500">Days</p>
                        </div>
                        <div className="bg-red-50 rounded-lg p-4 text-center">
                          <p className="text-red-800 font-medium">Absent</p>
                          <p className="text-3xl font-bold text-red-600">6</p>
                          <p className="text-sm text-gray-500">Days</p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium">Attendance Rate</span>
                          <span className="text-sm font-medium">95%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '95%' }}></div>
                        </div>
                        <p className="mt-4 text-sm text-gray-500">
                          <Clock size={14} className="inline mr-1" />
                          Last Updated: June 15, 2025
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Monthly Attendance</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={studentData.attendanceHistory}
                            margin={{
                              top: 5,
                              right: 30,
                              left: 20,
                              bottom: 5,
                            }}
                          >
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Line
                              type="monotone"
                              dataKey="present"
                              name="Present"
                              stroke="#4ade80"
                              activeDot={{ r: 8 }}
                              strokeWidth={2}
                            />
                            <Line
                              type="monotone"
                              dataKey="absent"
                              name="Absent"
                              stroke="#f87171"
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 text-center text-sm text-gray-500">
                        Monthly attendance record for current academic year
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="communication">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Messages from Teachers</h3>
                      
                      <DataTable columns={messageColumns} data={teacherMessages} />
                      
                      <div className="mt-4">
                        <Button>
                          <MessageSquare size={16} className="mr-1" />
                          Send Message to Teacher
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Teacher Contacts</h3>
                      <div className="space-y-4">
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium">Sarah Williams</p>
                          <p className="text-sm text-gray-500">Physics Teacher</p>
                          <div className="mt-2 flex items-center">
                            <a href="#" className="text-primary text-sm flex items-center">
                              <MessageSquare size={14} className="mr-1" />
                              Send Message
                            </a>
                          </div>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium">Robert Chen</p>
                          <p className="text-sm text-gray-500">Mathematics Teacher</p>
                          <div className="mt-2 flex items-center">
                            <a href="#" className="text-primary text-sm flex items-center">
                              <MessageSquare size={14} className="mr-1" />
                              Send Message
                            </a>
                          </div>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium">Emily Thompson</p>
                          <p className="text-sm text-gray-500">English Teacher</p>
                          <div className="mt-2 flex items-center">
                            <a href="#" className="text-primary text-sm flex items-center">
                              <MessageSquare size={14} className="mr-1" />
                              Send Message
                            </a>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4">
                        <Button variant="outline" className="w-full">
                          <Book size={16} className="mr-1" />
                          View All Teachers
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentPortal;
