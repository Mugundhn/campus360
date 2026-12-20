
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, Filter, Plus, Calendar, Users, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/hooks/use-toast';

const EventManagement = () => {
  const { toast } = useToast();
  
  // Sample data
  const upcomingEvents = [
    { id: 1, title: "Science Fair", date: "2025-05-22", time: "09:00 - 16:00", location: "Main Auditorium", organizer: "Science Department", participants: 120, status: "Upcoming" },
    { id: 2, title: "Parent-Teacher Meeting", date: "2025-05-28", time: "17:00 - 19:00", location: "School Hall", organizer: "Administration", participants: 250, status: "Upcoming" },
    { id: 3, title: "Sports Day", date: "2025-05-29", time: "09:00 - 15:00", location: "Sports Ground", organizer: "Physical Education Dept.", participants: 500, status: "Upcoming" },
    { id: 4, title: "Annual Day Rehearsal", date: "2025-06-05", time: "14:00 - 17:00", location: "Auditorium", organizer: "Cultural Committee", participants: 80, status: "Planning" },
    { id: 5, title: "Annual Day", date: "2025-06-12", time: "17:00 - 20:00", location: "Auditorium", organizer: "Cultural Committee", participants: 600, status: "Planning" },
  ];

  const pastEvents = [
    { id: 1, title: "Mathematics Olympiad", date: "2025-04-15", time: "09:00 - 12:00", location: "School Hall", organizer: "Mathematics Department", participants: 85, status: "Completed" },
    { id: 2, title: "Earth Day Celebration", date: "2025-04-22", time: "10:00 - 13:00", location: "School Garden", organizer: "Environmental Club", participants: 200, status: "Completed" },
    { id: 3, title: "Career Guidance Workshop", date: "2025-04-25", time: "14:00 - 16:00", location: "Conference Room", organizer: "Counseling Department", participants: 120, status: "Completed" },
  ];

  const summaryStats = [
    { title: "Upcoming Events", value: "5", icon: <Calendar className="h-5 w-5 text-blue-500" /> },
    { title: "This Month", value: "8", icon: <Calendar className="h-5 w-5 text-yellow-500" /> },
    { title: "Participants", value: "1,550+", icon: <Users className="h-5 w-5 text-green-500" /> },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Event Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Event Management</h1>
              <p className="text-gray-500">Create, organize, and manage school events</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {summaryStats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="flex items-center p-4">
                    <div className="rounded-full p-3 mr-4 bg-gray-100">
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold">Events Calendar</h2>
              <Button
                onClick={() => {
                  toast({
                    title: "Create Event",
                    description: "Create event functionality will be implemented.",
                  });
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Event
              </Button>
            </div>
            
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-base">May 2025</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1">
                  {/* Calendar header */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="text-center text-sm font-medium p-2">
                      {day}
                    </div>
                  ))}
                  
                  {/* Calendar dates */}
                  {/* First week with empty days */}
                  <div className="text-center p-2 text-gray-400">27</div>
                  <div className="text-center p-2 text-gray-400">28</div>
                  <div className="text-center p-2 text-gray-400">29</div>
                  <div className="text-center p-2 text-gray-400">30</div>
                  <div className="text-center p-2">1</div>
                  <div className="text-center p-2">2</div>
                  <div className="text-center p-2">3</div>
                  
                  {/* Second week */}
                  <div className="text-center p-2">4</div>
                  <div className="text-center p-2">5</div>
                  <div className="text-center p-2">6</div>
                  <div className="text-center p-2">7</div>
                  <div className="text-center p-2">8</div>
                  <div className="text-center p-2">9</div>
                  <div className="text-center p-2">10</div>
                  
                  {/* Third week */}
                  <div className="text-center p-2">11</div>
                  <div className="text-center p-2">12</div>
                  <div className="text-center p-2">13</div>
                  <div className="text-center p-2">14</div>
                  <div className="text-center p-2">15</div>
                  <div className="text-center p-2 font-bold text-blue-600 border-b-2 border-blue-500">16</div>
                  <div className="text-center p-2">17</div>
                  
                  {/* Fourth week */}
                  <div className="text-center p-2">18</div>
                  <div className="text-center p-2">19</div>
                  <div className="text-center p-2">20</div>
                  <div className="text-center p-2">21</div>
                  <div className="text-center p-2 bg-blue-100 rounded font-medium">22</div>
                  <div className="text-center p-2">23</div>
                  <div className="text-center p-2">24</div>
                  
                  {/* Fifth week */}
                  <div className="text-center p-2">25</div>
                  <div className="text-center p-2">26</div>
                  <div className="text-center p-2">27</div>
                  <div className="text-center p-2 bg-blue-100 rounded font-medium">28</div>
                  <div className="text-center p-2 bg-blue-100 rounded font-medium">29</div>
                  <div className="text-center p-2">30</div>
                  <div className="text-center p-2">31</div>
                </div>
                
                <div className="mt-4 border-t pt-4">
                  <h3 className="text-sm font-medium mb-2">Upcoming Events</h3>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                      <span className="font-medium">May 22:</span>
                      <span className="ml-2">Science Fair (09:00 - 16:00)</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                      <span className="font-medium">May 28:</span>
                      <span className="ml-2">Parent-Teacher Meeting (17:00 - 19:00)</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                      <span className="font-medium">May 29:</span>
                      <span className="ml-2">Sports Day (09:00 - 15:00)</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Tabs defaultValue="upcoming" className="mb-6">
              <TabsList>
                <TabsTrigger value="upcoming">Upcoming Events</TabsTrigger>
                <TabsTrigger value="past">Past Events</TabsTrigger>
                <TabsTrigger value="draft">Draft Events</TabsTrigger>
              </TabsList>
              
              <TabsContent value="upcoming" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search events..."
                        className="pl-8 w-full md:w-[250px]" 
                      />
                    </div>
                    <Button variant="outline" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Event Name</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Organizer</TableHead>
                          <TableHead>Participants</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {upcomingEvents.map((event) => (
                          <TableRow key={event.id}>
                            <TableCell className="font-medium">{event.title}</TableCell>
                            <TableCell>{event.date}</TableCell>
                            <TableCell>{event.time}</TableCell>
                            <TableCell>{event.location}</TableCell>
                            <TableCell>{event.organizer}</TableCell>
                            <TableCell>{event.participants}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                event.status === 'Upcoming' 
                                  ? 'bg-blue-100 text-blue-800' 
                                  : event.status === 'Planning'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                              }`}>
                                {event.status}
                              </span>
                            </TableCell>
                             <TableCell>
                               <div className="flex space-x-2">
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Edit Event",
                                       description: `Editing ${event.title}`,
                                     });
                                   }}
                                 >
                                   Edit
                                 </Button>
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Manage Event",
                                       description: `Managing ${event.title}`,
                                     });
                                   }}
                                 >
                                   Manage
                                 </Button>
                               </div>
                             </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="past" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search past events..."
                        className="pl-8 w-full md:w-[250px]" 
                      />
                    </div>
                    <Button variant="outline" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Event Name</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Organizer</TableHead>
                          <TableHead>Participants</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pastEvents.map((event) => (
                          <TableRow key={event.id}>
                            <TableCell className="font-medium">{event.title}</TableCell>
                            <TableCell>{event.date}</TableCell>
                            <TableCell>{event.time}</TableCell>
                            <TableCell>{event.location}</TableCell>
                            <TableCell>{event.organizer}</TableCell>
                            <TableCell>{event.participants}</TableCell>
                            <TableCell>
                              <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                                {event.status}
                              </span>
                            </TableCell>
                             <TableCell>
                               <div className="flex space-x-2">
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "View Event",
                                       description: `Viewing details for ${event.title}`,
                                     });
                                   }}
                                 >
                                   View
                                 </Button>
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Event Report",
                                       description: `Generating report for ${event.title}`,
                                     });
                                   }}
                                 >
                                   Report
                                 </Button>
                               </div>
                             </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="draft" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Draft Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Draft events management feature is under development. This feature will be available soon.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default EventManagement;
