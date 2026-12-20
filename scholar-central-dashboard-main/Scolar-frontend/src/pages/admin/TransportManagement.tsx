
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, Filter, Plus, MapPin, Bus, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/hooks/use-toast';

const TransportManagement = () => {
  const { toast } = useToast();
  
  // Sample data
  const routesData = [
    { id: 1, name: "Route A", areas: "Downtown, Central Park, Riverside", driver: "Mr. Johnson", vehicle: "BUS-001", students: 32, departureAM: "7:15 AM", departurePM: "3:30 PM" },
    { id: 2, name: "Route B", areas: "Westside, Northville, East End", driver: "Mr. Wilson", vehicle: "BUS-002", students: 28, departureAM: "7:00 AM", departurePM: "3:30 PM" },
    { id: 3, name: "Route C", areas: "Southview, Lakeside, Mountain Ave", driver: "Mr. Davis", vehicle: "BUS-003", students: 30, departureAM: "7:30 AM", departurePM: "3:45 PM" },
    { id: 4, name: "Route D", areas: "Hillcrest, Valley Road, Pine Street", driver: "Mrs. Thompson", vehicle: "BUS-004", students: 26, departureAM: "7:15 AM", departurePM: "3:30 PM" },
    { id: 5, name: "Route E", areas: "Oakwood, Maple Ave, Riverdale", driver: "Mr. Brown", vehicle: "BUS-005", students: 30, departureAM: "7:00 AM", departurePM: "3:45 PM" },
  ];

  const vehiclesData = [
    { id: 1, regNumber: "BUS-001", type: "School Bus", capacity: 40, driver: "Mr. Johnson", status: "Active", lastMaintenance: "01/04/2025" },
    { id: 2, regNumber: "BUS-002", type: "School Bus", capacity: 40, driver: "Mr. Wilson", status: "Active", lastMaintenance: "10/04/2025" },
    { id: 3, regNumber: "BUS-003", type: "School Bus", capacity: 40, driver: "Mr. Davis", status: "Maintenance", lastMaintenance: "15/04/2025" },
    { id: 4, regNumber: "BUS-004", type: "School Bus", capacity: 36, driver: "Mrs. Thompson", status: "Active", lastMaintenance: "05/04/2025" },
    { id: 5, regNumber: "BUS-005", type: "School Bus", capacity: 40, driver: "Mr. Brown", status: "Active", lastMaintenance: "12/04/2025" },
    { id: 6, regNumber: "VAN-001", type: "Mini Van", capacity: 15, driver: "Mr. Miller", status: "Active", lastMaintenance: "08/04/2025" },
  ];

  const summaryStats = [
    { title: "Total Routes", value: "5", icon: <MapPin className="h-5 w-5 text-blue-500" /> },
    { title: "Total Vehicles", value: "6", icon: <Bus className="h-5 w-5 text-yellow-500" /> },
    { title: "Total Students", value: "146", icon: <UserCheck className="h-5 w-5 text-green-500" /> },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Transport Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Transport Management</h1>
              <p className="text-gray-500">Manage vehicles, routes, and transportation schedules</p>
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
            
            <Tabs defaultValue="routes" className="mb-6">
              <TabsList>
                <TabsTrigger value="routes">Routes</TabsTrigger>
                <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
                <TabsTrigger value="students">Students</TabsTrigger>
                <TabsTrigger value="drivers">Drivers</TabsTrigger>
              </TabsList>
              
              <TabsContent value="routes" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search routes..."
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
                         title: "Add Route",
                         description: "Add route functionality will be implemented.",
                       });
                     }}
                   >
                     <Plus className="mr-2 h-4 w-4" />
                     Add Route
                   </Button>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Route Name</TableHead>
                          <TableHead>Areas Covered</TableHead>
                          <TableHead>Driver</TableHead>
                          <TableHead>Vehicle</TableHead>
                          <TableHead>Students</TableHead>
                          <TableHead>AM Departure</TableHead>
                          <TableHead>PM Departure</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {routesData.map((route) => (
                          <TableRow key={route.id}>
                            <TableCell className="font-medium">{route.name}</TableCell>
                            <TableCell>{route.areas}</TableCell>
                            <TableCell>{route.driver}</TableCell>
                            <TableCell>{route.vehicle}</TableCell>
                            <TableCell>{route.students}</TableCell>
                            <TableCell>{route.departureAM}</TableCell>
                            <TableCell>{route.departurePM}</TableCell>
                             <TableCell>
                               <div className="flex space-x-2">
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Route Details",
                                       description: `Viewing details for ${route.name}`,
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
                                       title: "Edit Route",
                                       description: `Editing ${route.name}`,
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
              
              <TabsContent value="vehicles" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search vehicles..."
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
                         title: "Add Vehicle",
                         description: "Add vehicle functionality will be implemented.",
                       });
                     }}
                   >
                     <Plus className="mr-2 h-4 w-4" />
                     Add Vehicle
                   </Button>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Registration</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Capacity</TableHead>
                          <TableHead>Driver</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Last Maintenance</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {vehiclesData.map((vehicle) => (
                          <TableRow key={vehicle.id}>
                            <TableCell className="font-medium">{vehicle.regNumber}</TableCell>
                            <TableCell>{vehicle.type}</TableCell>
                            <TableCell>{vehicle.capacity} seats</TableCell>
                            <TableCell>{vehicle.driver}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                vehicle.status === 'Active' 
                                  ? 'bg-green-100 text-green-800' 
                                  : vehicle.status === 'Maintenance'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                              }`}>
                                {vehicle.status}
                              </span>
                            </TableCell>
                            <TableCell>{vehicle.lastMaintenance}</TableCell>
                             <TableCell>
                               <div className="flex space-x-2">
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Vehicle Details",
                                       description: `Viewing details for ${vehicle.regNumber}`,
                                     });
                                   }}
                                 >
                                   Details
                                 </Button>
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     toast({
                                       title: "Vehicle Schedule",
                                       description: `Managing schedule for ${vehicle.regNumber}`,
                                     });
                                   }}
                                 >
                                   Schedule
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
              
              <TabsContent value="students" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Transport Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Student transport management feature is under development. This feature will be available soon.</p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="drivers" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Transport Drivers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Driver management feature is under development. This feature will be available soon.</p>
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

export default TransportManagement;
