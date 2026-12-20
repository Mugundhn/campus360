
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QrCode, Search, Book, School, Bus, Folder, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const entriesData = [
  { id: "EN001", student: "Alex Johnson", studentId: "ST001", location: "Science Lab", time: "09:15 AM", date: "June 15, 2025", status: "Entered" },
  { id: "EN002", student: "Maria Garcia", studentId: "ST002", location: "Library", time: "09:30 AM", date: "June 15, 2025", status: "Entered" },
  { id: "EN003", student: "James Smith", studentId: "ST003", location: "Class 10-A", time: "08:45 AM", date: "June 15, 2025", status: "Entered" },
  { id: "EN004", student: "Emma Wilson", studentId: "ST004", location: "Computer Lab", time: "10:15 AM", date: "June 15, 2025", status: "Entered" },
  { id: "EN005", student: "Alex Johnson", studentId: "ST001", location: "Science Lab", time: "11:45 AM", date: "June 15, 2025", status: "Exited" },
  { id: "EN006", student: "Maria Garcia", studentId: "ST002", location: "Library", time: "11:30 AM", date: "June 15, 2025", status: "Exited" },
];

const entriesColumns = [
  { key: 'id', header: 'ID' },
  { key: 'student', header: 'Student' },
  { key: 'studentId', header: 'Student ID' },
  { key: 'location', header: 'Location' },
  { key: 'time', header: 'Time' },
  { key: 'date', header: 'Date' },
  { key: 'status', header: 'Status' },
];

const locationData = [
  { id: "LOC001", name: "Class 10-A", type: "Classroom", capacity: 30, currentOccupancy: 25, lastEntry: "08:45 AM" },
  { id: "LOC002", name: "Science Lab", type: "Lab", capacity: 25, currentOccupancy: 20, lastEntry: "09:15 AM" },
  { id: "LOC003", name: "Computer Lab", type: "Lab", capacity: 30, currentOccupancy: 28, lastEntry: "10:15 AM" },
  { id: "LOC004", name: "Library", type: "Library", capacity: 50, currentOccupancy: 15, lastEntry: "09:30 AM" },
  { id: "LOC005", name: "School Bus #1", type: "Transport", capacity: 40, currentOccupancy: 38, lastEntry: "07:45 AM" },
];

const locationColumns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'type', header: 'Type' },
  { key: 'capacity', header: 'Capacity' },
  { key: 'currentOccupancy', header: 'Current Occupancy' },
  { key: 'lastEntry', header: 'Last Entry' },
];

const QREntryManagement = () => {
  const [activeTab, setActiveTab] = useState("scan");
  const { toast } = useToast();
  
  const handleScanQR = () => {
    toast({
      title: "QR Code Scanned",
      description: "Student Alex Johnson (ST001) checked in to Computer Lab.",
    });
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
                <h1 className="text-2xl font-semibold text-gray-800">QR Entry Management</h1>
                <p className="text-gray-500">Track student entries and locations</p>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "History Exported",
                      description: "Entry history has been exported successfully.",
                    });
                  }}
                >
                  <Calendar size={16} className="mr-1" />
                  History
                </Button>
                <Button 
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "QR Code Generated",
                      description: "New QR code has been generated for entry tracking.",
                    });
                  }}
                >
                  <QrCode size={16} className="mr-1" />
                  Generate QR
                </Button>
              </div>
            </div>
            
            <Tabs defaultValue="scan" onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="scan">QR Scanner</TabsTrigger>
                <TabsTrigger value="entries">Entry Logs</TabsTrigger>
                <TabsTrigger value="locations">Locations</TabsTrigger>
              </TabsList>
              
              <TabsContent value="scan">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2">
                    <div className="bg-white rounded-lg shadow-sm p-6 flex flex-col items-center">
                      <div className="w-64 h-64 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center mb-6">
                        <QrCode size={80} className="text-gray-400 mb-4" />
                        <p className="text-gray-500 text-center">Position QR code in front of camera</p>
                      </div>
                      
                      <div className="w-full">
                        <div className="flex gap-4 mb-4">
                          <select className="flex-1 text-sm border rounded-md px-3 py-2">
                            <option>Select Location</option>
                            <option>Class 10-A</option>
                            <option>Science Lab</option>
                            <option>Computer Lab</option>
                            <option>Library</option>
                            <option>School Bus #1</option>
                          </select>
                          <select className="flex-1 text-sm border rounded-md px-3 py-2">
                            <option>Entry</option>
                            <option>Exit</option>
                          </select>
                        </div>
                        
                        <Button className="w-full" onClick={handleScanQR}>
                          <QrCode size={16} className="mr-2" />
                          Scan QR Code
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <h3 className="font-medium text-lg mb-4">Recent Entries</h3>
                      <div className="space-y-4">
                        {entriesData.slice(0, 5).map((entry, index) => (
                          <div key={index} className="border-b pb-3 last:border-0 last:pb-0">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="mr-3">
                                  {entry.location.includes("Lab") ? (
                                    <Folder size={18} className="text-primary-500" />
                                  ) : entry.location.includes("Class") ? (
                                    <School size={18} className="text-blue-500" />
                                  ) : entry.location.includes("Library") ? (
                                    <Book size={18} className="text-purple-500" />
                                  ) : entry.location.includes("Bus") ? (
                                    <Bus size={18} className="text-amber-500" />
                                  ) : (
                                    <School size={18} className="text-gray-500" />
                                  )}
                                </div>
                                <div>
                                  <p className="text-sm font-medium">{entry.student}</p>
                                  <p className="text-xs text-gray-500">{entry.location}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge 
                                  className={entry.status === "Entered" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}
                                >
                                  {entry.status}
                                </Badge>
                                <p className="text-xs text-gray-500">{entry.time}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="entries">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search entries..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Locations</option>
                        <option>Classrooms</option>
                        <option>Labs</option>
                        <option>Library</option>
                        <option>Transport</option>
                      </select>
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Status</option>
                        <option>Entered</option>
                        <option>Exited</option>
                      </select>
                      <Button variant="outline" size="sm">
                        <Calendar size={16} className="mr-1" />
                        Filter Date
                      </Button>
                    </div>
                  </div>
                  
                  <DataTable 
                    columns={entriesColumns} 
                    data={entriesData}
                    renderCell={(row, column) => {
                      if (column.key === 'status') {
                        const getStatusColor = (status: string) => {
                          switch (status) {
                            case 'Entered': return 'bg-green-100 text-green-800';
                            case 'Exited': return 'bg-blue-100 text-blue-800';
                            default: return 'bg-gray-100 text-gray-800';
                          }
                        };
                        
                        return (
                          <Badge className={getStatusColor(row[column.key])}>
                            {row[column.key]}
                          </Badge>
                        );
                      }
                      return row[column.key];
                    }}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="locations">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <School size={16} className="mr-2 text-blue-500" />
                        Classrooms
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">8</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Folder size={16} className="mr-2 text-primary-500" />
                        Labs
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">3</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Book size={16} className="mr-2 text-purple-500" />
                        Library
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">1</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <Bus size={16} className="mr-2 text-amber-500" />
                        Transport
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">5</div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search locations..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Types</option>
                        <option>Classroom</option>
                        <option>Lab</option>
                        <option>Library</option>
                        <option>Transport</option>
                      </select>
                    </div>
                  </div>
                  
                  <DataTable 
                    columns={locationColumns} 
                    data={locationData}
                    renderCell={(row, column) => {
                      if (column.key === 'type') {
                        const getTypeColor = (type: string) => {
                          switch (type) {
                            case 'Classroom': return 'bg-blue-100 text-blue-800';
                            case 'Lab': return 'bg-primary-100 text-primary-800';
                            case 'Library': return 'bg-purple-100 text-purple-800';
                            case 'Transport': return 'bg-amber-100 text-amber-800';
                            default: return 'bg-gray-100 text-gray-800';
                          }
                        };
                        
                        return (
                          <Badge className={getTypeColor(row[column.key])}>
                            {row[column.key]}
                          </Badge>
                        );
                      }
                      
                      if (column.key === 'currentOccupancy') {
                        const occupancy = row.currentOccupancy;
                        const capacity = row.capacity;
                        const percentage = (occupancy / capacity) * 100;
                        
                        let textColor = 'text-green-600';
                        if (percentage > 80) {
                          textColor = 'text-amber-600';
                        } else if (percentage > 95) {
                          textColor = 'text-red-600';
                        }
                        
                        return (
                          <span className={textColor}>
                            {occupancy} / {capacity}
                          </span>
                        );
                      }
                      
                      return row[column.key];
                    }}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default QREntryManagement;
