import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare, Send, Phone, Video, User, Clock, Mail } from 'lucide-react';

const ParentCommunication = () => {
  const [selectedChild, setSelectedChild] = useState('alex');
  const [newMessage, setNewMessage] = useState('');
  const [recipient, setRecipient] = useState('');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const messages = [
    {
      id: 1,
      from: 'Mrs. Smith',
      role: 'Mathematics Teacher',
      subject: 'Assignment Performance',
      message: 'Alex has shown excellent improvement in mathematics. His recent test scores have been consistently above 90%.',
      timestamp: '2024-01-15 10:30 AM',
      read: false,
      type: 'received'
    },
    {
      id: 2,
      from: 'Mr. Brown',
      role: 'Class Teacher',
      subject: 'Monthly Progress Report',
      message: 'Alex is doing well overall. He is active in class discussions and shows good leadership qualities.',
      timestamp: '2024-01-14 2:15 PM',
      read: true,
      type: 'received'
    },
    {
      id: 3,
      from: 'You',
      role: 'Parent',
      subject: 'Homework Clarification',
      message: 'Could you please clarify the requirements for the science project? Alex seems confused about the deadline.',
      timestamp: '2024-01-13 6:45 PM',
      read: true,
      type: 'sent'
    }
  ];

  const teachers = [
    { id: 'smith', name: 'Mrs. Smith', subject: 'Mathematics', email: 'smith@school.edu' },
    { id: 'brown', name: 'Mr. Brown', subject: 'Class Teacher', email: 'brown@school.edu' },
    { id: 'wilson', name: 'Dr. Wilson', subject: 'Physics', email: 'wilson@school.edu' },
    { id: 'davis', name: 'Ms. Davis', subject: 'Chemistry', email: 'davis@school.edu' }
  ];

  const announcements = [
    {
      id: 1,
      title: 'Parent-Teacher Meeting',
      content: 'The next parent-teacher meeting is scheduled for January 25th, 2024. Please book your slots in advance.',
      date: '2024-01-12',
      priority: 'high'
    },
    {
      id: 2,
      title: 'Sports Day Event',
      content: 'Annual sports day will be held on February 5th. Parents are invited to attend and cheer for their children.',
      date: '2024-01-10',
      priority: 'medium'
    },
    {
      id: 3,
      title: 'School Closure Notice',
      content: 'School will remain closed on January 26th due to Republic Day holiday.',
      date: '2024-01-08',
      priority: 'low'
    }
  ];

  const currentChild = children.find(child => child.id === selectedChild);

  const handleSendMessage = () => {
    if (newMessage.trim() && recipient) {
      // Handle sending message
      console.log('Sending message:', { recipient, message: newMessage });
      setNewMessage('');
      setRecipient('');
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

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <ParentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Communication</h1>
                <p className="text-muted-foreground">Stay connected with teachers and school</p>
              </div>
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

              <Tabs defaultValue="messages" className="w-full">
                <TabsList>
                  <TabsTrigger value="messages">Messages</TabsTrigger>
                  <TabsTrigger value="compose">Compose</TabsTrigger>
                  <TabsTrigger value="teachers">Teachers</TabsTrigger>
                  <TabsTrigger value="announcements">Announcements</TabsTrigger>
                </TabsList>

                <TabsContent value="messages" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MessageSquare size={20} />
                        Recent Messages
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {messages.map((message) => (
                          <div key={message.id} className={`p-4 border rounded-lg ${!message.read && message.type === 'received' ? 'bg-muted/50' : ''}`}>
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">{message.from}</span>
                                  <Badge variant="outline">{message.role}</Badge>
                                  {!message.read && message.type === 'received' && (
                                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                  )}
                                </div>
                                <p className="text-sm font-medium text-foreground">{message.subject}</p>
                              </div>
                              <div className="text-sm text-muted-foreground flex items-center gap-1">
                                <Clock size={12} />
                                {message.timestamp}
                              </div>
                            </div>
                            <p className="text-muted-foreground">{message.message}</p>
                            <div className="flex gap-2 mt-3">
                              <Button variant="outline" size="sm">Reply</Button>
                              {message.type === 'received' && !message.read && (
                                <Button variant="ghost" size="sm">Mark as Read</Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="compose" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Send size={20} />
                        Compose Message
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">To:</label>
                        <Select value={recipient} onValueChange={setRecipient}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select teacher" />
                          </SelectTrigger>
                          <SelectContent>
                            {teachers.map((teacher) => (
                              <SelectItem key={teacher.id} value={teacher.id}>
                                {teacher.name} - {teacher.subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Subject:</label>
                        <Input placeholder="Enter message subject" />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Message:</label>
                        <Textarea
                          placeholder="Type your message here..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          rows={6}
                        />
                      </div>
                      
                      <Button onClick={handleSendMessage} className="w-full">
                        <Send size={16} className="mr-2" />
                        Send Message
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="teachers" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Teacher Contacts</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {teachers.map((teacher) => (
                          <div key={teacher.id} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h3 className="font-semibold">{teacher.name}</h3>
                                <p className="text-sm text-muted-foreground">{teacher.subject}</p>
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                  <Mail size={12} />
                                  {teacher.email}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" className="flex-1">
                                <MessageSquare size={14} className="mr-1" />
                                Message
                              </Button>
                              <Button variant="outline" size="sm" className="flex-1">
                                <Phone size={14} className="mr-1" />
                                Call
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="announcements" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>School Announcements</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {announcements.map((announcement) => (
                          <div key={announcement.id} className="p-4 border rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold">{announcement.title}</h3>
                              <div className="flex items-center gap-2">
                                <Badge className={getPriorityColor(announcement.priority)}>
                                  {announcement.priority}
                                </Badge>
                                <span className="text-sm text-muted-foreground">{announcement.date}</span>
                              </div>
                            </div>
                            <p className="text-muted-foreground">{announcement.content}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentCommunication;