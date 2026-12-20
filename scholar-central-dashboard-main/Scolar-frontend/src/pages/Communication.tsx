
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Mail, Send, Search, Plus, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const messagesData = [
  { id: "MSG001", from: "Robert Johnson (Parent)", to: "Sarah Williams (Teacher)", subject: "Regarding Homework Assignment", date: "Today, 10:30 AM", status: "Unread" },
  { id: "MSG002", from: "Emily Thompson (Teacher)", to: "Michael Brown (Parent)", subject: "Math Performance Discussion", date: "Today, 09:15 AM", status: "Read" },
  { id: "MSG003", from: "Lisa Kumar (Teacher)", to: "All Parents (Grade 10)", subject: "Upcoming Science Fair", date: "Yesterday, 03:45 PM", status: "Read" },
  { id: "MSG004", from: "System Notification", to: "All Users", subject: "Scheduled Maintenance", date: "Jun 12, 2025", status: "Read" },
  { id: "MSG005", from: "David Rodriguez (Teacher)", to: "Carlos Garcia (Parent)", subject: "Behavior Concern", date: "Jun 11, 2025", status: "Unread" },
];

const announcementsData = [
  { id: "ANN001", title: "School Closed - Teacher Training", creator: "John Doe (Admin)", date: "Jun 20, 2025", audience: "All Users" },
  { id: "ANN002", title: "Annual Sports Day", creator: "Emily Thompson (Teacher)", date: "Jun 25, 2025", audience: "All Students, Parents" },
  { id: "ANN003", title: "Parent-Teacher Meeting", creator: "John Doe (Admin)", date: "Jul 5, 2025", audience: "All Parents, Teachers" },
  { id: "ANN004", title: "Final Exam Schedule", creator: "Lisa Kumar (Teacher)", date: "Jul 10, 2025", audience: "Grade 9-12 Students, Parents" },
];

const messageColumns = [
  { key: 'id', header: 'ID' },
  { key: 'from', header: 'From' },
  { key: 'to', header: 'To' },
  { key: 'subject', header: 'Subject' },
  { key: 'date', header: 'Date' },
  { key: 'status', header: 'Status' },
];

const announcementColumns = [
  { key: 'id', header: 'ID' },
  { key: 'title', header: 'Title' },
  { key: 'creator', header: 'Created By' },
  { key: 'date', header: 'Date' },
  { key: 'audience', header: 'Audience' },
];

const contactsData = [
  { id: 1, name: "Sarah Williams", role: "Teacher", subject: "Physics" },
  { id: 2, name: "Robert Chen", role: "Teacher", subject: "Mathematics" },
  { id: 3, name: "Emily Thompson", role: "Teacher", subject: "English" },
  { id: 4, name: "Robert Johnson", role: "Parent", child: "Alex Johnson" },
  { id: 5, name: "Carlos Garcia", role: "Parent", child: "Maria Garcia" },
  { id: 6, name: "Michael Brown", role: "Parent", child: "Ethan Brown" },
];

const Communication = () => {
  const [activeTab, setActiveTab] = useState("messages");
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);
  const { toast } = useToast();
  
  const handleSendMessage = () => {
    toast({
      title: "Message Sent",
      description: "Your message has been sent successfully.",
    });
  };
  
  const toggleContact = (id: number) => {
    if (selectedContacts.includes(id)) {
      setSelectedContacts(selectedContacts.filter(contactId => contactId !== id));
    } else {
      setSelectedContacts([...selectedContacts, id]);
    }
  };
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Communication</h1>
                <p className="text-gray-500">Messages, announcements and notifications</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm">
                  <Plus size={16} className="mr-1" />
                  Compose
                </Button>
              </div>
            </div>
            
            <Tabs defaultValue="messages" onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="messages">Messages</TabsTrigger>
                <TabsTrigger value="compose">Compose</TabsTrigger>
                <TabsTrigger value="announcements">Announcements</TabsTrigger>
              </TabsList>
              
              <TabsContent value="messages">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search messages..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Messages</option>
                        <option>Unread</option>
                        <option>Read</option>
                        <option>Sent</option>
                      </select>
                    </div>
                  </div>
                  
                  <DataTable columns={messageColumns} data={messagesData} />
                </div>
              </TabsContent>
              
              <TabsContent value="compose">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">To:</label>
                        <div className="flex flex-wrap gap-2 border rounded-md p-2 min-h-10">
                          {selectedContacts.map(id => {
                            const contact = contactsData.find(c => c.id === id);
                            return (
                              <div key={id} className="bg-gray-100 rounded-md px-2 py-1 text-sm flex items-center">
                                {contact?.name}
                                <button 
                                  onClick={() => toggleContact(id)}
                                  className="ml-1 text-gray-500 hover:text-gray-700"
                                >
                                  &times;
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Subject:</label>
                        <Input placeholder="Enter subject..." />
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Message:</label>
                        <Textarea placeholder="Type your message here..." className="min-h-[200px]" />
                      </div>
                      
                      <div className="flex justify-end">
                        <Button onClick={handleSendMessage}>
                          <Send size={16} className="mr-1" />
                          Send Message
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium">Contacts</h3>
                        <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                          <Search size={14} className="text-gray-400" />
                          <input
                            type="text"
                            placeholder="Search..."
                            className="bg-transparent border-none outline-none text-sm w-24"
                          />
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2">
                        {contactsData.map(contact => (
                          <div
                            key={contact.id}
                            className={`flex items-center p-2 rounded-md cursor-pointer ${
                              selectedContacts.includes(contact.id) ? 'bg-primary-50' : 'hover:bg-gray-50'
                            }`}
                            onClick={() => toggleContact(contact.id)}
                          >
                            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                              <User size={16} className="text-gray-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{contact.name}</p>
                              <p className="text-xs text-gray-500">
                                {contact.role === "Teacher" ? `${contact.role} - ${contact.subject}` : `${contact.role} of ${contact.child}`}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="announcements">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search announcements..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm">
                        <Plus size={16} className="mr-1" />
                        New Announcement
                      </Button>
                    </div>
                  </div>
                  
                  <DataTable columns={announcementColumns} data={announcementsData} />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Communication;
