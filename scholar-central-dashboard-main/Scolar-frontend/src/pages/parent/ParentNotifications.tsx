import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, Calendar, Clock, BookOpen, AlertCircle, CheckCircle, User, GraduationCap } from 'lucide-react';

const ParentNotifications = () => {
  const [selectedChild, setSelectedChild] = useState('alex');
  const [activeTab, setActiveTab] = useState('all');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const notifications = [
    {
      id: 1,
      title: "Assignment Due Tomorrow",
      message: "Alex's Mathematics assignment 'Quadratic Equations' is due tomorrow at 11:59 PM",
      type: "assignment",
      priority: "high",
      time: "2 hours ago",
      read: false,
      childId: "alex"
    },
    {
      id: 2,
      title: "Excellent Test Performance",
      message: "Alex scored 95% in the Physics test. Great improvement in problem-solving!",
      type: "achievement",
      priority: "medium",
      time: "1 day ago",
      read: false,
      childId: "alex"
    },
    {
      id: 3,
      title: "Parent-Teacher Meeting Scheduled",
      message: "Your meeting with Mrs. Smith (Mathematics) is scheduled for January 25th at 2:30 PM",
      type: "meeting",
      priority: "high",
      time: "2 days ago",
      read: true,
      childId: "alex"
    },
    {
      id: 4,
      title: "Fee Payment Reminder",
      message: "Semester fees for Alex Johnson are due by January 30th. Please make the payment to avoid late fees.",
      type: "fee",
      priority: "high",
      time: "3 days ago",
      read: false,
      childId: "alex"
    },
    {
      id: 5,
      title: "Sports Day Registration",
      message: "Registration for Sports Day is now open. Alex has been selected for the basketball team.",
      type: "event",
      priority: "medium",
      time: "5 days ago",
      read: true,
      childId: "alex"
    },
    {
      id: 6,
      title: "Low Attendance Alert",
      message: "Alex's attendance has dropped to 85%. Please ensure regular attendance to meet the minimum requirement.",
      type: "attendance",
      priority: "high",
      time: "1 week ago",
      read: true,
      childId: "alex"
    }
  ];

  const currentChild = children.find(child => child.id === selectedChild);
  const childNotifications = notifications.filter(n => n.childId === selectedChild);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'assignment': return <BookOpen size={20} className="text-blue-600" />;
      case 'achievement': return <GraduationCap size={20} className="text-green-600" />;
      case 'meeting': return <Calendar size={20} className="text-purple-600" />;
      case 'fee': return <AlertCircle size={20} className="text-red-600" />;
      case 'event': return <Calendar size={20} className="text-orange-600" />;
      case 'attendance': return <Clock size={20} className="text-yellow-600" />;
      default: return <Bell size={20} className="text-gray-600" />;
    }
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'assignment': return 'bg-blue-100 text-blue-800';
      case 'achievement': return 'bg-green-100 text-green-800';
      case 'meeting': return 'bg-purple-100 text-purple-800';
      case 'fee': return 'bg-red-100 text-red-800';
      case 'event': return 'bg-orange-100 text-orange-800';
      case 'attendance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filterNotifications = (type: string) => {
    if (type === 'all') return childNotifications;
    if (type === 'unread') return childNotifications.filter(n => !n.read);
    if (type === 'urgent') return childNotifications.filter(n => n.priority === 'high');
    return childNotifications.filter(n => n.type === type);
  };

  const markAllAsRead = () => {
    // Implementation for marking all as read
    console.log('Mark all as read for', selectedChild);
  };

  const markAsRead = (id: number) => {
    // Implementation for marking single notification as read
    console.log('Mark as read:', id);
  };

  const getNotificationStats = () => {
    const total = childNotifications.length;
    const unread = childNotifications.filter(n => !n.read).length;
    const urgent = childNotifications.filter(n => n.priority === 'high').length;
    return { total, unread, urgent };
  };

  const stats = getNotificationStats();

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <ParentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
                <p className="text-muted-foreground">Stay updated with your child's school activities</p>
              </div>
              <div className="flex items-center gap-4">
                <Select value={selectedChild} onValueChange={setSelectedChild}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="Select child" />
                  </SelectTrigger>
                  <SelectContent>
                    {children.map((child) => (
                      <SelectItem key={child.id} value={child.id}>
                        {child.name} - {child.class}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={markAllAsRead}>
                  Mark All as Read
                </Button>
              </div>
            </div>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Current Child Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <User size={20} className="text-muted-foreground" />
                    <div>
                      <p className="font-semibold">{currentChild?.name}</p>
                      <p className="text-sm text-muted-foreground">{currentChild?.class}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notification Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">{stats.total}</div>
                    <p className="text-muted-foreground">Total</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600 mb-1">{stats.unread}</div>
                    <p className="text-muted-foreground">Unread</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-red-600 mb-1">{stats.urgent}</div>
                    <p className="text-muted-foreground">Urgent</p>
                  </CardContent>
                </Card>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                  <TabsTrigger value="urgent">Urgent</TabsTrigger>
                  <TabsTrigger value="assignment">Assignments</TabsTrigger>
                  <TabsTrigger value="achievement">Achievements</TabsTrigger>
                  <TabsTrigger value="meeting">Meetings</TabsTrigger>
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
                                <Badge className={getPriorityColor(notification.priority)}>
                                  {notification.priority}
                                </Badge>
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
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => markAsRead(notification.id)}
                                  >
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
                          You're all caught up with {currentChild?.name}'s updates!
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

export default ParentNotifications;