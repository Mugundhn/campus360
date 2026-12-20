
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import TeacherSidebar from '../../components/teacher/TeacherSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Plus, Send, MessageSquare, Users, Search, Filter, Reply, Archive, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "@/hooks/use-toast";

const TeacherMessages = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [isComposeDialogOpen, setIsComposeDialogOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      recipient: "",
      subject: "",
      message: "",
      priority: "normal"
    }
  });

  const messages = [
    {
      id: 1,
      from: "Sarah Parker",
      fromType: "Parent",
      subject: "Question about Emma's Math Assignment",
      message: "Hi Mrs. Johnson, I wanted to ask about the calculus assignment Emma received. She's having trouble with problem #15. Could you provide some guidance?",
      timestamp: "2025-05-30 10:30 AM",
      status: "unread",
      priority: "normal",
      hasAttachment: false
    },
    {
      id: 2,
      from: "Principal Davis",
      fromType: "Administrator",
      subject: "Parent-Teacher Conference Schedule",
      message: "Please confirm your availability for the upcoming parent-teacher conferences scheduled for next week. We need to finalize the schedule by Friday.",
      timestamp: "2025-05-29 02:15 PM",
      status: "read",
      priority: "high",
      hasAttachment: true
    },
    {
      id: 3,
      from: "Michael Johnson",
      fromType: "Student",
      subject: "Request for Extra Help Session",
      message: "Dear Mrs. Johnson, I'm struggling with the trigonometry chapter. Would it be possible to schedule an extra help session this week?",
      timestamp: "2025-05-29 09:45 AM",
      status: "read",
      priority: "normal",
      hasAttachment: false
    },
    {
      id: 4,
      from: "Dr. Smith",
      fromType: "Colleague",
      subject: "Mathematics Department Meeting",
      message: "Don't forget about our department meeting tomorrow at 3 PM in Conference Room B. We'll be discussing the new curriculum changes.",
      timestamp: "2025-05-28 04:20 PM",
      status: "read",
      priority: "normal",
      hasAttachment: false
    },
    {
      id: 5,
      from: "Lisa Brown",
      fromType: "Parent",
      subject: "Thank You for Extra Support",
      message: "I wanted to thank you for the extra time you spent helping James with his algebra. His confidence has really improved!",
      timestamp: "2025-05-28 11:00 AM",
      status: "read",
      priority: "low",
      hasAttachment: false
    }
  ];

  const recipients = [
    { type: "Students", options: ["Grade 10A Students", "Grade 11B Students", "Individual Student"] },
    { type: "Parents", options: ["All Parents", "Grade 10A Parents", "Individual Parent"] },
    { type: "Colleagues", options: ["Mathematics Department", "All Faculty", "Individual Teacher"] },
    { type: "Administration", options: ["Principal", "Vice Principal", "Department Head"] }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "unread": return "bg-blue-100 text-blue-800";
      case "read": return "bg-gray-100 text-gray-800";
      case "replied": return "bg-green-100 text-green-800";
      case "archived": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800";
      case "normal": return "bg-blue-100 text-blue-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.from.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || message.fromType === filterType;
    const matchesStatus = filterStatus === "all" || message.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const onSubmit = (data: any) => {
    toast({
      title: "Message Sent",
      description: `Your message to "${data.recipient}" has been sent successfully.`,
    });
    setIsComposeDialogOpen(false);
    form.reset();
  };

  const handleReply = (messageId: number, from: string) => {
    toast({
      title: "Reply Started",
      description: `Replying to message from ${from}`,
    });
  };

  const handleArchive = (messageId: number, subject: string) => {
    toast({
      title: "Message Archived",
      description: `"${subject}" has been archived.`,
    });
  };

  const handleDelete = (messageId: number, subject: string) => {
    toast({
      title: "Message Deleted",
      description: `"${subject}" has been deleted.`,
    });
  };

  const totalMessages = messages.length;
  const unreadMessages = messages.filter(m => m.status === "unread").length;
  const highPriorityMessages = messages.filter(m => m.priority === "high").length;
  const todayMessages = messages.filter(m => m.timestamp.includes("2025-05-30")).length;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Messages" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Messages</h1>
              <p className="text-gray-500">Communicate with students, parents, and colleagues</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Messages</p>
                      <p className="text-xl font-semibold">{totalMessages}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Unread</p>
                      <p className="text-xl font-semibold text-orange-600">{unreadMessages}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">High Priority</p>
                      <p className="text-xl font-semibold text-red-600">{highPriorityMessages}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Today</p>
                      <p className="text-xl font-semibold text-green-600">{todayMessages}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    type="search"
                    placeholder="Search messages..."
                    className="pl-8 w-full md:w-[300px]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Student">Students</SelectItem>
                    <SelectItem value="Parent">Parents</SelectItem>
                    <SelectItem value="Colleague">Colleagues</SelectItem>
                    <SelectItem value="Administrator">Admin</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="unread">Unread</SelectItem>
                    <SelectItem value="read">Read</SelectItem>
                    <SelectItem value="replied">Replied</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Dialog open={isComposeDialogOpen} onOpenChange={setIsComposeDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Compose Message
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Compose New Message</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="recipient"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Recipient</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select recipient" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {recipients.map(group => (
                                  <div key={group.type}>
                                    {group.options.map(option => (
                                      <SelectItem key={option} value={option}>
                                        {option}
                                      </SelectItem>
                                    ))}
                                  </div>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="subject"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subject</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter subject" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="priority"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Priority</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Message</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Type your message here..." 
                                className="min-h-[120px]"
                                {...field} 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsComposeDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" className="gap-2">
                          <Send className="h-4 w-4" />
                          Send Message
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Inbox</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {filteredMessages.map((message) => (
                        <div 
                          key={message.id} 
                          className={`p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                            message.status === 'unread' ? 'bg-blue-50 border-blue-200' : 'bg-white'
                          } ${selectedMessage?.id === message.id ? 'ring-2 ring-blue-500' : ''}`}
                          onClick={() => setSelectedMessage(message)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`font-medium ${message.status === 'unread' ? 'font-bold' : ''}`}>
                                  {message.from}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {message.fromType}
                                </Badge>
                                <Badge className={getPriorityColor(message.priority)}>
                                  {message.priority}
                                </Badge>
                              </div>
                              <h4 className={`text-sm ${message.status === 'unread' ? 'font-semibold' : ''}`}>
                                {message.subject}
                              </h4>
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                {message.message}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge className={getStatusColor(message.status)}>
                                {message.status}
                              </Badge>
                              <p className="text-xs text-gray-500 mt-1">
                                {message.timestamp}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReply(message.id, message.from);
                              }}
                            >
                              <Reply className="h-3 w-3 mr-1" />
                              Reply
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleArchive(message.id, message.subject);
                              }}
                            >
                              <Archive className="h-3 w-3 mr-1" />
                              Archive
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(message.id, message.subject);
                              }}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Message Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedMessage ? (
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold">{selectedMessage.subject}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm text-gray-600">From: {selectedMessage.from}</span>
                            <Badge variant="outline" className="text-xs">
                              {selectedMessage.fromType}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500">{selectedMessage.timestamp}</p>
                        </div>
                        <div className="border-t pt-4">
                          <p className="text-sm leading-relaxed">{selectedMessage.message}</p>
                        </div>
                        <div className="border-t pt-4 space-y-2">
                          <Button className="w-full gap-2">
                            <Reply className="h-4 w-4" />
                            Reply to Message
                          </Button>
                          <Button variant="outline" className="w-full gap-2">
                            <Archive className="h-4 w-4" />
                            Archive Message
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">
                        Select a message to view details
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => setIsComposeDialogOpen(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        New Message
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => toast({ title: "Announcement", description: "Creating class announcement..." })}
                      >
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Class Announcement
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => toast({ title: "Parent Update", description: "Sending parent update..." })}
                      >
                        <Users className="mr-2 h-4 w-4" />
                        Parent Update
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default TeacherMessages;
