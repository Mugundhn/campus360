
import React from 'react';
import LiveSummary from '@/components/dashboard/LiveSummary';
import { useAuth } from '@/components/auth/AuthContext';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import ParentSidebar from '../../components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, Book, Calendar, Clock, CreditCard, MessageSquare, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const ParentDashboard = () => {
  const { user: authUser } = useAuth();
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const navigate = useNavigate();

  // Sample data
  const children = [
    { 
      name: "Emma Smith",
      grade: "Grade 10A",
      attendance: "95.2%",
      feeStatus: "Paid",
      recentGrade: "A",
      recentSubject: "Science"
    }
  ];

  const events = [
    { title: 'Parents Meeting', date: '2025-05-28', time: '5:00 PM', location: 'School Hall' },
    { title: 'Science Fair', date: '2025-05-22', time: 'All Day', location: 'Main Auditorium' }
  ];

  const notifications = [
    {
      title: "Emma's Science Assignment Graded",
      message: "Emma received an A on her recent Science assignment.",
      time: "Today, 10:23 AM",
      type: "academic"
    },
    {
      title: "June Fee Reminder",
      message: "The fee for June 2025 is due by May 30th.",
      time: "Yesterday, 2:45 PM",
      type: "fee"
    },
    {
      title: "Sports Day Registration",
      message: "Register your child for the upcoming Sports Day event.",
      time: "May 12, 9:30 AM",
      type: "event"
    }
  ];

  const getNotificationStyles = (type: string) => {
    switch(type) {
      case "academic":
        return "bg-blue-50 border-blue-500";
      case "fee":
        return "bg-green-50 border-green-500";
      case "event":
        return "bg-purple-50 border-purple-500";
      default:
        return "bg-gray-50 border-gray-500";
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <ParentSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Parent Dashboard" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Welcome, {authUser?.name ?? "there"}!</h1>
              <p className="text-gray-500">{todayLabel}</p>
            </div>

            <LiveSummary role="Parent" />
            
            {children.map((child, index) => (
              <Card key={index} className="mb-6">
                <CardHeader>
                  <CardTitle>{child.name}'s Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-3 rounded-md bg-blue-50 border-l-4 border-blue-400">
                      <p className="text-sm font-medium text-gray-500">Class</p>
                      <p className="text-lg font-semibold text-gray-800">{child.grade}</p>
                    </div>
                    <div className="p-3 rounded-md bg-green-50 border-l-4 border-green-400">
                      <p className="text-sm font-medium text-gray-500">Attendance</p>
                      <p className="text-lg font-semibold text-gray-800">{child.attendance}</p>
                    </div>
                    <div className="p-3 rounded-md bg-yellow-50 border-l-4 border-yellow-400">
                      <p className="text-sm font-medium text-gray-500">Fee Status</p>
                      <p className="text-lg font-semibold text-gray-800">{child.feeStatus}</p>
                    </div>
                    <div className="p-3 rounded-md bg-purple-50 border-l-4 border-purple-400">
                      <p className="text-sm font-medium text-gray-500">Recent Grade</p>
                      <p className="text-lg font-semibold text-gray-800">{child.recentGrade} ({child.recentSubject})</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Academic Progress</CardTitle>
                  <Book className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Mathematics</p>
                        <p className="text-sm">Grade: B+ (85%)</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: "85%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">Science</p>
                        <p className="text-sm">Grade: A (92%)</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-green-500 rounded-full" style={{ width: "92%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">English</p>
                        <p className="text-sm">Grade: A- (89%)</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-purple-500 rounded-full" style={{ width: "89%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <p className="font-medium">History</p>
                        <p className="text-sm">Grade: B (82%)</p>
                      </div>
                      <div className="h-2 w-full bg-gray-200 rounded-full">
                        <div className="h-2 bg-yellow-500 rounded-full" style={{ width: "82%" }}></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-4 mt-6">
                    <Button 
                      variant="outline"
                      onClick={() => navigate('/parent/results')}
                    >
                      View Detailed Results
                    </Button>
                    <Button 
                      variant="default"
                      onClick={() => navigate('/parent/timetable')}
                    >
                      View Timetable
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="flex flex-col gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Upcoming Events</CardTitle>
                    <Calendar className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {events.map((event, index) => (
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
                      onClick={() => navigate('/parent/events')}
                    >
                      View All Events
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Fee Payment</CardTitle>
                    <CreditCard className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Tuition Fee (May)</span>
                        <span className="text-sm text-green-600 font-medium">Paid</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Tuition Fee (June)</span>
                        <span className="text-sm text-yellow-600 font-medium">Due: May 30</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Lab Fee (Q2)</span>
                        <span className="text-sm text-green-600 font-medium">Paid</span>
                      </div>
                    </div>
                    <Button 
                      className="w-full mt-4" 
                      variant="default"
                      onClick={() => navigate('/parent/fees')}
                    >
                      Pay Fees
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card className="mt-6">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Notifications</CardTitle>
                <Bell className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {notifications.map((notification, index) => (
                    <div 
                      key={index} 
                      className={`p-3 rounded-md border-l-4 ${getNotificationStyles(notification.type)}`}
                    >
                      <p className="font-medium">{notification.title}</p>
                      <p className="text-sm text-gray-600">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                    </div>
                  ))}
                </div>
                <div className="flex space-x-4 mt-6">
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/parent/notifications')}
                  >
                    View All Notifications
                  </Button>
                  <Button 
                    variant="default"
                    className="w-full"
                    onClick={() => navigate('/parent/communication')}
                  >
                    <MessageSquare size={16} className="mr-2" />
                    Contact Teachers
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentDashboard;
