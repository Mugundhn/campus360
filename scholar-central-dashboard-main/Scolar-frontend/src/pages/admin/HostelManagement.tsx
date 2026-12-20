
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Filter, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from '@/hooks/use-toast';

const HostelManagement = () => {
  const { toast } = useToast();
  
  // Sample data
  const hostelData = [
    { id: 1, name: "Boys Hostel A", capacity: 120, occupied: 98, warden: "Mr. Anderson", blocks: 4 },
    { id: 2, name: "Boys Hostel B", capacity: 100, occupied: 85, warden: "Mr. Johnson", blocks: 3 },
    { id: 3, name: "Girls Hostel A", capacity: 120, occupied: 102, warden: "Mrs. Thompson", blocks: 4 },
    { id: 4, name: "Girls Hostel B", capacity: 100, occupied: 90, warden: "Mrs. Wilson", blocks: 3 },
  ];

  const studentData = [
    { id: 1, name: "John Smith", room: "A-101", hostel: "Boys Hostel A", class: "Grade 10A", guardian: "Mr. Smith", phone: "+1 234-567-8901" },
    { id: 2, name: "Mary Johnson", room: "C-205", hostel: "Girls Hostel A", class: "Grade 11B", guardian: "Mrs. Johnson", phone: "+1 234-567-8902" },
    { id: 3, name: "James Wilson", room: "A-103", hostel: "Boys Hostel A", class: "Grade 9C", guardian: "Mr. Wilson", phone: "+1 234-567-8903" },
    { id: 4, name: "Sarah Davis", room: "C-207", hostel: "Girls Hostel A", class: "Grade 10B", guardian: "Mrs. Davis", phone: "+1 234-567-8904" },
    { id: 5, name: "Robert Brown", room: "B-102", hostel: "Boys Hostel B", class: "Grade 12A", guardian: "Mr. Brown", phone: "+1 234-567-8905" },
    { id: 6, name: "Emily Taylor", room: "D-201", hostel: "Girls Hostel B", class: "Grade 11A", guardian: "Mrs. Taylor", phone: "+1 234-567-8906" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Hostel Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Hostel Management</h1>
              <p className="text-gray-500">Manage hostel rooms, students, and facilities</p>
            </div>
            
            <Tabs defaultValue="hostels" className="mb-6">
              <TabsList>
                <TabsTrigger value="hostels">Hostels</TabsTrigger>
                <TabsTrigger value="students">Resident Students</TabsTrigger>
                <TabsTrigger value="rooms">Room Allocation</TabsTrigger>
                <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
              </TabsList>
              
              <TabsContent value="hostels" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search hostels..."
                        className="pl-8 w-full md:w-[250px]" 
                      />
                    </div>
                  </div>
                  
                   <Button
                     onClick={() => {
                       toast({
                         title: "Add Hostel",
                         description: "Add hostel functionality will be implemented.",
                       });
                     }}
                   >
                     <Plus className="mr-2 h-4 w-4" />
                     Add Hostel
                   </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {hostelData.map((hostel) => (
                    <Card key={hostel.id}>
                      <CardHeader className="pb-2">
                        <CardTitle>{hostel.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">Capacity:</span>
                            <span>{hostel.capacity} students</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">Occupied:</span>
                            <span>{hostel.occupied} students</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">Warden:</span>
                            <span>{hostel.warden}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">Blocks:</span>
                            <span>{hostel.blocks}</span>
                          </div>
                          <div className="pt-2">
                            <div className="text-sm text-gray-500 mb-1">Occupancy:</div>
                            <div className="h-2 w-full bg-gray-200 rounded-full">
                              <div 
                                className={`h-2 rounded-full ${
                                  (hostel.occupied / hostel.capacity) > 0.9 
                                    ? 'bg-red-500' 
                                    : (hostel.occupied / hostel.capacity) > 0.7 
                                      ? 'bg-yellow-500' 
                                      : 'bg-green-500'
                                }`} 
                                style={{ width: `${(hostel.occupied / hostel.capacity) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                         <div className="mt-4 flex space-x-2">
                           <Button 
                             variant="outline" 
                             size="sm" 
                             className="flex-1"
                             onClick={() => {
                               toast({
                                 title: "Hostel Details",
                                 description: `Viewing details for ${hostel.name}`,
                               });
                             }}
                           >
                             Details
                           </Button>
                           <Button 
                             variant="outline" 
                             size="sm" 
                             className="flex-1"
                             onClick={() => {
                               toast({
                                 title: "Manage Hostel",
                                 description: `Managing ${hostel.name}`,
                               });
                             }}
                           >
                             Manage
                           </Button>
                         </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="students" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search students..."
                        className="pl-8 w-full md:w-[250px]" 
                      />
                    </div>
                    <Button variant="outline" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                  
                   <Button
                     onClick={() => {
                       toast({
                         title: "Room Allocation",
                         description: "Room allocation feature will be implemented.",
                       });
                     }}
                   >
                     <Plus className="mr-2 h-4 w-4" />
                     Allocate Room
                   </Button>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Room</TableHead>
                          <TableHead>Hostel</TableHead>
                          <TableHead>Class</TableHead>
                          <TableHead>Guardian</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentData.map((student) => (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.room}</TableCell>
                            <TableCell>{student.hostel}</TableCell>
                            <TableCell>{student.class}</TableCell>
                            <TableCell>{student.guardian}</TableCell>
                            <TableCell>{student.phone}</TableCell>
                             <TableCell>
                               <div className="flex space-x-2">
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Student Details",
                                       description: `Viewing details for ${student.name}`,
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
                                       title: "Edit Student",
                                       description: `Editing details for ${student.name}`,
                                     });
                                   }}
                                 >
                                   Edit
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
              
              <TabsContent value="rooms" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Room Allocation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Room allocation functionality is under development. This feature will be available soon.</p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="maintenance" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Maintenance Requests</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Maintenance request management is under development. This feature will be available soon.</p>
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

export default HostelManagement;
