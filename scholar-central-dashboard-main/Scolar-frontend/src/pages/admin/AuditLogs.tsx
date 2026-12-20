
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, Filter, Download, Calendar, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const AuditLogs = () => {
  const [logType, setLogType] = useState<string>("all");
  
  // Sample data for demonstration
  const auditLogs = [
    { id: 1, user: "Admin (admin@school.edu)", action: "User Created", details: "Created new student: John Smith", timestamp: "2025-05-16 09:15:22", area: "User Management", status: "Success" },
    { id: 2, user: "Mrs. Johnson (johnson@school.edu)", action: "Attendance Marked", details: "Marked attendance for Grade 10A", timestamp: "2025-05-16 08:45:10", area: "Attendance", status: "Success" },
    { id: 3, user: "Mr. Williams (williams@school.edu)", action: "Grade Submitted", details: "Submitted grades for Science Quiz 3", timestamp: "2025-05-16 08:30:47", area: "Academics", status: "Success" },
    { id: 4, user: "Finance Manager (finance@school.edu)", action: "Payment Recorded", details: "Recorded fee payment for Student ID: S12345", timestamp: "2025-05-16 08:15:30", area: "Finance", status: "Success" },
    { id: 5, user: "Admin (admin@school.edu)", action: "Settings Updated", details: "Updated system notification settings", timestamp: "2025-05-16 08:05:18", area: "System", status: "Success" },
    { id: 6, user: "API Service", action: "Backup Created", details: "Automatic database backup", timestamp: "2025-05-16 03:00:00", area: "System", status: "Success" },
    { id: 7, user: "Finance Manager (finance@school.edu)", action: "Report Generated", details: "Generated monthly financial report", timestamp: "2025-05-15 16:45:22", area: "Finance", status: "Success" },
    { id: 8, user: "James Davis (jdavis@school.edu)", action: "Login Failed", details: "Failed login attempt (3rd try)", timestamp: "2025-05-15 15:30:11", area: "Authentication", status: "Failure" },
    { id: 9, user: "Mrs. Thompson (thompson@school.edu)", action: "Event Created", details: "Created new event: Science Fair", timestamp: "2025-05-15 14:15:37", area: "Events", status: "Success" },
    { id: 10, user: "Admin (admin@school.edu)", action: "User Modified", details: "Updated user role for staff ID: T007", timestamp: "2025-05-15 11:20:45", area: "User Management", status: "Success" },
  ];
  
  // Filter logs based on selected type
  const filteredLogs = logType === "all" ? 
    auditLogs : 
    auditLogs.filter(log => {
      if (logType === "user") return log.area === "User Management" || log.area === "Authentication";
      if (logType === "finance") return log.area === "Finance";
      if (logType === "system") return log.area === "System";
      if (logType === "academic") return log.area === "Academics" || log.area === "Attendance";
      return false;
    });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Audit Logs" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Audit Logs</h1>
              <p className="text-gray-500">Track and review all system activities</p>
            </div>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    type="search"
                    placeholder="Search logs..."
                    className="pl-8 w-full md:w-[300px]" 
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
                <Button variant="outline" className="hidden md:flex">
                  <Calendar className="mr-2 h-4 w-4" />
                  Date Range
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Select defaultValue="all" onValueChange={setLogType}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Log Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Logs</SelectItem>
                    <SelectItem value="user">User Management</SelectItem>
                    <SelectItem value="finance">Financial</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button 
                  variant="outline"
                  onClick={() => {
                    const csvContent = filteredLogs.map(log => 
                      `${log.timestamp},${log.user},${log.action},${log.details},${log.area},${log.status}`
                    ).join('\n');
                    
                    const blob = new Blob([`Timestamp,User,Action,Details,Area,Status\n${csvContent}`], 
                      { type: 'text/csv' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'audit_logs.csv';
                    a.click();
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
            
            <Tabs defaultValue="all" className="mb-6">
              <TabsList>
                <TabsTrigger value="all">All Logs</TabsTrigger>
                <TabsTrigger value="today">Today</TabsTrigger>
                <TabsTrigger value="week">This Week</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="mt-6">
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Timestamp</TableHead>
                          <TableHead>User</TableHead>
                          <TableHead>Action</TableHead>
                          <TableHead className="hidden md:table-cell">Details</TableHead>
                          <TableHead>Area</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell className="whitespace-nowrap">{log.timestamp}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{log.user}</TableCell>
                            <TableCell>{log.action}</TableCell>
                            <TableCell className="hidden md:table-cell max-w-[300px] truncate">{log.details}</TableCell>
                            <TableCell>{log.area}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                log.status === 'Success' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {log.status}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
                
                <div className="flex items-center justify-center space-x-2 py-4">
                  <Button variant="outline" size="sm">
                    Previous
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                    1
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                    2
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                    3
                  </Button>
                  <Button variant="outline" size="sm">
                    Next
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="today" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Today's Logs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Showing logs from today, May 16, 2025.</p>
                    {/* Similar table with filtered data would go here */}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="week" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>This Week's Logs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Showing logs from the past 7 days.</p>
                    {/* Similar table with filtered data would go here */}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="alerts" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>System Alerts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>Showing logs with warnings, errors, or unusual activity.</p>
                    {/* Similar table with filtered data would go here */}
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

export default AuditLogs;
