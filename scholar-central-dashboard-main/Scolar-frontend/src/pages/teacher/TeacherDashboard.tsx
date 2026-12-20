
import React from 'react';
import LiveSummary from '@/components/dashboard/LiveSummary';
import { useAuth } from '@/components/auth/AuthContext';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import TeacherSidebar from '../../components/teacher/TeacherSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Calendar, Clock, FileText, MessageSquare, Percent, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const TeacherDashboard = () => {
  const { user: authUser } = useAuth();
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const navigate = useNavigate();
  
  // Sample data
  const timetableToday = [
    { time: '08:00 - 09:30', class: 'Grade 10A', subject: 'Mathematics', room: 'Room 101' },
    { time: '09:45 - 11:15', class: 'Grade 11B', subject: 'Mathematics', room: 'Room 204' },
    { time: '11:30 - 13:00', class: 'Grade 9C', subject: 'Mathematics', room: 'Room 103' },
    { time: '14:00 - 15:30', class: 'Grade 10B', subject: 'Mathematics', room: 'Room 102' },
  ];

  const assignments = [
    { id: 1, class: 'Grade 10A', title: 'Calculus Problem Set', deadline: '2025-05-20', submissions: '28/32' },
    { id: 2, class: 'Grade 11B', title: 'Trigonometry Quiz Prep', deadline: '2025-05-18', submissions: '25/30' },
    { id: 3, class: 'Grade 9C', title: 'Algebra Worksheet', deadline: '2025-05-25', submissions: '30/33' },
  ];

  const studentQueries = [
    { student: 'Emma Wilson', class: 'Grade 10A', query: 'Question about the calculus assignment', time: '10:23 AM' },
    { student: 'James Cooper', class: 'Grade 11B', query: 'Request for additional practice problems', time: 'Yesterday' },
    { student: 'Sophia Martinez', class: 'Grade 9C', query: 'Clarification on algebra formula', time: 'Yesterday' },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Teacher Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Welcome, {authUser?.name ?? "there"}!</h1>
              <p className="text-gray-500">{todayLabel}</p>
            </div>

            <LiveSummary role="Teacher" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">My Classes Today</CardTitle>
                  <BookOpen className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4</div>
                  <p className="text-xs text-muted-foreground">
                    Next class: Grade 10A (Room 101)
                  </p>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto mt-2 text-blue-500"
                    onClick={() => navigate('/teacher/timetable')}
                  >
                    View timetable
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">Student Attendance</CardTitle>
                  <Percent className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">92.5%</div>
                  <p className="text-xs text-muted-foreground">
                    Avg. across all classes
                  </p>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto mt-2 text-blue-500"
                    onClick={() => navigate('/teacher/attendance')}
                  >
                    Mark attendance
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">Pending Assignments</CardTitle>
                  <FileText className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">3</div>
                  <p className="text-xs text-muted-foreground">
                    To be graded: 83 submissions
                  </p>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto mt-2 text-blue-500"
                    onClick={() => navigate('/teacher/assignments')}
                  >
                    Manage assignments
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">Student Queries</CardTitle>
                  <MessageSquare className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">3</div>
                  <p className="text-xs text-muted-foreground">
                    New: 1 | Pending: 2
                  </p>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto mt-2 text-blue-500"
                    onClick={() => navigate('/teacher/messages')}
                  >
                    View all messages
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="col-span-1">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Today's Timetable</CardTitle>
                  <Clock className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent className="px-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Time</TableHead>
                          <TableHead>Class</TableHead>
                          <TableHead>Subject</TableHead>
                          <TableHead className="hidden md:table-cell">Room</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {timetableToday.map((session, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{session.time}</TableCell>
                            <TableCell>{session.class}</TableCell>
                            <TableCell>{session.subject}</TableCell>
                            <TableCell className="hidden md:table-cell">{session.room}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="flex justify-between px-4 mt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/teacher/timetable')}
                    >
                      View Full Timetable
                    </Button>
                    <Button 
                      variant="default"
                      onClick={() => navigate('/teacher/attendance')}
                    >
                      Mark Attendance
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="col-span-1 flex flex-col gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Assignments Due</CardTitle>
                    <FileText className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {assignments.map((assignment) => (
                        <div key={assignment.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                          <div>
                            <p className="font-medium">{assignment.title}</p>
                            <p className="text-sm text-gray-500">{assignment.class}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">Due: {assignment.deadline}</p>
                            <p className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800 inline-block">
                              Submissions: {assignment.submissions}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button 
                      className="w-full mt-4" 
                      variant="outline"
                      onClick={() => navigate('/teacher/assignments')}
                    >
                      Manage All Assignments
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Student Queries</CardTitle>
                    <MessageSquare className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {studentQueries.map((query, index) => (
                        <div key={index} className="flex justify-between items-start border-b pb-2 last:border-0">
                          <div>
                            <p className="font-medium">{query.student}</p>
                            <p className="text-sm text-gray-500">{query.class}</p>
                            <p className="text-sm mt-1">{query.query}</p>
                          </div>
                          <div className="text-xs text-gray-500 whitespace-nowrap ml-2">
                            {query.time}
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button 
                      className="w-full mt-4" 
                      variant="outline"
                      onClick={() => navigate('/teacher/messages')}
                    >
                      Open Messages
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Class Performance Summary</CardTitle>
                  <Users className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Grade 10A - Mathematics</p>
                        <p className="text-sm">Avg: 82%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: "82%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Grade 11B - Mathematics</p>
                        <p className="text-sm">Avg: 78%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: "78%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Grade 9C - Mathematics</p>
                        <p className="text-sm">Avg: 86%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: "86%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Grade 10B - Mathematics</p>
                        <p className="text-sm">Avg: 80%</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: "80%" }}></div>
                      </div>
                    </div>
                  </div>
                  <Button 
                    className="mt-6" 
                    variant="outline"
                    onClick={() => navigate('/teacher/performance')}
                  >
                    View Detailed Analytics
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Upcoming Events</CardTitle>
                  <Calendar className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 rounded-md bg-blue-50 border-l-4 border-blue-400">
                      <p className="font-medium">Teachers' Meeting</p>
                      <p className="text-sm text-gray-600">May 16, 2025 - 3:30 PM</p>
                      <p className="text-sm text-gray-600">Conference Room</p>
                    </div>
                    <div className="p-3 rounded-md bg-green-50 border-l-4 border-green-400">
                      <p className="font-medium">Science Fair</p>
                      <p className="text-sm text-gray-600">May 22, 2025 - All Day</p>
                      <p className="text-sm text-gray-600">Main Auditorium</p>
                    </div>
                    <div className="p-3 rounded-md bg-purple-50 border-l-4 border-purple-400">
                      <p className="font-medium">Parent-Teacher Meeting</p>
                      <p className="text-sm text-gray-600">May 28, 2025 - 5:00 PM</p>
                      <p className="text-sm text-gray-600">School Hall</p>
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-4" 
                    variant="outline"
                    onClick={() => navigate('/teacher/events')}
                  >
                    View Calendar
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

export default TeacherDashboard;
