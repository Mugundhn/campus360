import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, Calendar, Clock, BookOpen, AlertCircle, CheckCircle } from 'lucide-react';

const StudentNotifications = () => {
  const [activeTab, setActiveTab] = useState('all');

  const notifications = [
    {
      id: 1,
      title: "Assignment Due Tomorrow",
      message: "Your Mathematics assignment is due tomorrow at 11:59 PM",
      type: "assignment",
      time: "2 hours ago",
      read: false,
      urgent: true
    },
    {
      id: 2,
      title: "Exam Schedule Updated",
      message: "Physics exam has been rescheduled to January 25th",
      type: "exam",
      time: "5 hours ago",
      read: false,
      urgent: false
    },
    {
      id: 3,
      title: "Library Book Due",
      message: "Your borrowed book 'Advanced Physics' is due in 3 days",
      type: "library",
      time: "1 day ago",
      read: true,
      urgent: false
    },
    {
      id: 4,
      title: "Event Registration Open",
      message: "Registration for Science Fair 2024 is now open",
      type: "event",
      time: "2 days ago",
      read: true,
      urgent: false
    },
    {
      id: 5,
      title: "Fee Payment Reminder",
      message: "Semester fees payment deadline is approaching",
      type: "fee",
      time: "3 days ago",
      read: false,
      urgent: true
    }
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'assignment': return <BookOpen size={20} className="text-blue-600" />;
      case 'exam': return <Calendar size={20} className="text-red-600" />;
      case 'library': return <BookOpen size={20} className="text-green-600" />;
      case 'event': return <Calendar size={20} className="text-purple-600" />;
      case 'fee': return <AlertCircle size={20} className="text-orange-600" />;
      default: return <Bell size={20} className="text-gray-600" />;
    }
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'assignment': return 'bg-blue-100 text-blue-800';
      case 'exam': return 'bg-red-100 text-red-800';
      case 'library': return 'bg-green-100 text-green-800';
      case 'event': return 'bg-purple-100 text-purple-800';
      case 'fee': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filterNotifications = (type: string) => {
    if (type === 'all') return notifications;
    if (type === 'unread') return notifications.filter(n => !n.read);
    if (type === 'urgent') return notifications.filter(n => n.urgent);
    return notifications.filter(n => n.type === type);
  };

  const markAllAsRead = () => {
    // Implementation for marking all as read
    console.log('Mark all as read');
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <StudentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
                <p className="text-muted-foreground">Stay updated with important announcements</p>
              </div>
              <Button variant="outline" onClick={markAllAsRead}>
                Mark All as Read
              </Button>
            </div>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                  <TabsTrigger value="urgent">Urgent</TabsTrigger>
                  <TabsTrigger value="assignment">Assignments</TabsTrigger>
                  <TabsTrigger value="exam">Exams</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="space-y-4">
                  {filterNotifications(activeTab).map((notification) => (
                    <Card key={notification.id} className={`${!notification.read ? 'bg-muted/50' : ''}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0">
                            {getNotificationIcon(notification.type)}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold text-foreground">
                                {notification.title}
                              </h3>
                              <div className="flex items-center gap-2">
                                {notification.urgent && (
                                  <Badge variant="destructive" className="text-xs">
                                    Urgent
                                  </Badge>
                                )}
                                <Badge variant="outline" className={getNotificationTypeColor(notification.type)}>
                                  {notification.type}
                                </Badge>
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                )}
                              </div>
                            </div>
                            
                            <p className="text-muted-foreground mb-3">
                              {notification.message}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock size={14} />
                                <span>{notification.time}</span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {!notification.read ? (
                                  <Button variant="outline" size="sm">
                                    Mark as Read
                                  </Button>
                                ) : (
                                  <div className="flex items-center gap-1 text-green-600 text-sm">
                                    <CheckCircle size={14} />
                                    <span>Read</span>
                                  </div>
                                )}
                                <Button variant="ghost" size="sm">
                                  View Details
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {filterNotifications(activeTab).length === 0 && (
                    <Card>
                      <CardContent className="p-12 text-center">
                        <Bell size={48} className="mx-auto text-muted-foreground mb-4" />
                        <p className="text-lg font-medium text-muted-foreground">
                          No notifications found
                        </p>
                        <p className="text-muted-foreground">
                          You're all caught up!
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default StudentNotifications;