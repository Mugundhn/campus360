
import React from 'react';
import LiveSummary from '@/components/dashboard/LiveSummary';
import { useAuth } from '@/components/auth/AuthContext';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import StudentSidebar from '../../components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, Book, Calendar, Clock, FileText, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const StudentDashboard = () => {
  const { user: authUser } = useAuth();
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const navigate = useNavigate();
  
  // Sample data
  const timetableToday = [
    { time: '08:00 - 09:30', subject: 'Mathematics', teacher: 'Mrs. Johnson', room: 'Room 101' },
    { time: '09:45 - 11:15', subject: 'Physics', teacher: 'Mr. Smith', room: 'Lab 3' },
    { time: '11:30 - 13:00', subject: 'English', teacher: 'Ms. Davis', room: 'Room 205' },
    { time: '14:00 - 15:30', subject: 'Computer Science', teacher: 'Mr. Wilson', room: 'Computer Lab' },
  ];

  const assignments = [
    { id: 1, subject: 'Mathematics', title: 'Calculus Problem Set', deadline: '2025-05-20', status: 'Pending' },
    { id: 2, subject: 'Physics', title: 'Newton\'s Laws Lab Report', deadline: '2025-05-18', status: 'Pending' },
    { id: 3, subject: 'English', title: 'Essay on Modern Literature', deadline: '2025-05-25', status: 'Pending' },
  ];

  const upcomingExams = [
    { subject: 'Mathematics', date: '2025-05-30', time: '09:00', hall: 'Main Hall' },
    { subject: 'Physics', date: '2025-06-02', time: '10:30', hall: 'Science Block' },
  ];

  const events = [
    { title: 'Science Fair', date: '2025-05-22', location: 'Main Auditorium' },
    { title: 'Sports Day', date: '2025-05-29', location: 'Sports Ground' },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <StudentSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Student Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Welcome, {authUser?.name ?? "there"}!</h1>
              <p className="text-gray-500">{todayLabel}</p>
            </div>

            <LiveSummary role="Student" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
                  <Percent className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">95.2%</div>
                  <p className="text-xs text-muted-foreground">
                    Present: 119 days | Absent: 6 days
                  </p>
                  <div className="mt-4">
                    <div className="h-2 w-full bg-gray-200 rounded-full">
                      <div className="h-2 bg-blue-500 rounded-full" style={{ width: "95.2%" }}></div>
                    </div>
                  </div>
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
                    Next deadline: May 18, 2025
                  </p>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto mt-2 text-blue-500"
                    onClick={() => navigate('/student/assignments')}
                  >
                    View all assignments
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
                  <Book className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">2</div>
                  <p className="text-xs text-muted-foreground">
                    Next exam: Mathematics (May 30)
                  </p>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto mt-2 text-blue-500"
                    onClick={() => navigate('/student/exams')}
                  >
                    View all exams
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
                          <TableHead>Subject</TableHead>
                          <TableHead>Teacher</TableHead>
                          <TableHead className="hidden md:table-cell">Room</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {timetableToday.map((session, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{session.time}</TableCell>
                            <TableCell>{session.subject}</TableCell>
                            <TableCell>{session.teacher}</TableCell>
                            <TableCell className="hidden md:table-cell">{session.room}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="px-4 mt-4">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate('/student/timetable')}
                    >
                      View Full Timetable
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="col-span-1 flex flex-col gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Pending Assignments</CardTitle>
                    <FileText className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {assignments.map((assignment) => (
                        <div key={assignment.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                          <div>
                            <p className="font-medium">{assignment.title}</p>
                            <p className="text-sm text-gray-500">{assignment.subject}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">Due: {assignment.deadline}</p>
                            <p className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 inline-block">
                              {assignment.status}
                            </p>
                          </div>
                        </div>
                      ))}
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
                      {events.map((event, index) => (
                        <div key={index} className="flex justify-between items-center border-b pb-2 last:border-0">
                          <div>
                            <p className="font-medium">{event.title}</p>
                            <p className="text-sm text-gray-500">{event.location}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">{event.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Notifications</CardTitle>
                  <Bell className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 bg-blue-50 rounded-md border-l-4 border-blue-500">
                      <p className="font-medium">Science Assignment Graded</p>
                      <p className="text-sm text-gray-600">Your Physics lab report was graded. You received an A.</p>
                      <p className="text-xs text-gray-500 mt-1">Today, 10:23 AM</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-md border-l-4 border-green-500">
                      <p className="font-medium">Library Book Due</p>
                      <p className="text-sm text-gray-600">Your borrowed book "Advanced Calculus" is due tomorrow.</p>
                      <p className="text-xs text-gray-500 mt-1">Yesterday, 2:45 PM</p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-md border-l-4 border-purple-500">
                      <p className="font-medium">New Event: Science Fair</p>
                      <p className="text-sm text-gray-600">Science Fair will be held on May 22. Registration is open.</p>
                      <p className="text-xs text-gray-500 mt-1">May 12, 9:30 AM</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default StudentDashboard;
