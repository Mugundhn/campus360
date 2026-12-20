
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Folder, QrCode, Clock, Search, Plus, Calendar } from 'lucide-react';

const labsData = [
  { id: "LAB001", name: "Computer Science Lab", capacity: 30, equipments: 25, status: "Available", nextClass: "Grade 10 - Programming" },
  { id: "LAB002", name: "Physics Lab", capacity: 25, equipments: 20, status: "In Use", nextClass: "Grade 12 - Advanced Physics" },
  { id: "LAB003", name: "Chemistry Lab", capacity: 25, equipments: 22, status: "Maintenance", nextClass: "-" },
  { id: "LAB004", name: "Biology Lab", capacity: 30, equipments: 28, status: "Available", nextClass: "Grade 11 - Cell Biology" },
];

const equipmentData = [
  { id: "EQ001", name: "Microscope", lab: "Biology Lab", condition: "Good", lastMaintenance: "May 10, 2025" },
  { id: "EQ002", name: "Computer Set", lab: "Computer Science Lab", condition: "Good", lastMaintenance: "June 1, 2025" },
  { id: "EQ003", name: "Bunsen Burner", lab: "Chemistry Lab", condition: "Needs Repair", lastMaintenance: "April 15, 2025" },
  { id: "EQ004", name: "Oscilloscope", lab: "Physics Lab", condition: "Good", lastMaintenance: "May 20, 2025" },
  { id: "EQ005", name: "Digital Multimeter", lab: "Physics Lab", condition: "Good", lastMaintenance: "May 22, 2025" },
];

const logData = [
  { id: "LOG001", student: "Alex Johnson", studentId: "ST001", lab: "Computer Science Lab", timeIn: "09:15 AM", timeOut: "10:45 AM", date: "June 15, 2025" },
  { id: "LOG002", student: "Maria Garcia", studentId: "ST002", lab: "Physics Lab", timeIn: "11:00 AM", timeOut: "12:30 PM", date: "June 15, 2025" },
  { id: "LOG003", student: "James Smith", studentId: "ST003", lab: "Biology Lab", timeIn: "01:15 PM", timeOut: "02:45 PM", date: "June 15, 2025" },
  { id: "LOG004", student: "Emma Wilson", studentId: "ST004", lab: "Computer Science Lab", timeIn: "03:00 PM", timeOut: "04:30 PM", date: "June 15, 2025" },
];

const labColumns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Lab Name' },
  { key: 'capacity', header: 'Capacity' },
  { key: 'equipments', header: 'Equipments' },
  { key: 'status', header: 'Status' },
  { key: 'nextClass', header: 'Next Class' },
];

const equipmentColumns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Equipment Name' },
  { key: 'lab', header: 'Lab' },
  { key: 'condition', header: 'Condition' },
  { key: 'lastMaintenance', header: 'Last Maintenance' },
];

const logColumns = [
  { key: 'id', header: 'Log ID' },
  { key: 'student', header: 'Student Name' },
  { key: 'studentId', header: 'Student ID' },
  { key: 'lab', header: 'Lab' },
  { key: 'timeIn', header: 'Time In' },
  { key: 'timeOut', header: 'Time Out' },
  { key: 'date', header: 'Date' },
];

const LabManagement = () => {
  const [activeTab, setActiveTab] = useState("labs");
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Lab Management</h1>
                <p className="text-gray-500">Manage labs, equipment and usage</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Calendar size={16} className="mr-1" />
                  Schedule
                </Button>
                <Button variant="outline" size="sm">
                  <QrCode size={16} className="mr-1" />
                  Scan QR
                </Button>
                <Button size="sm">
                  <Plus size={16} className="mr-1" />
                  Add {activeTab === "labs" ? "Lab" : activeTab === "equipment" ? "Equipment" : "Log"}
                </Button>
              </div>
            </div>
            
            <Tabs defaultValue="labs" onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="labs">Labs</TabsTrigger>
                <TabsTrigger value="equipment">Equipment</TabsTrigger>
                <TabsTrigger value="logs">Access Logs</TabsTrigger>
              </TabsList>
              
              <TabsContent value="labs">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Labs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">4</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Available</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-500">2</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">In Use</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-500">1</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-amber-500">1</div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search labs..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                  </div>
                  
                  <DataTable 
                    columns={labColumns} 
                    data={labsData}
                    renderCell={(row, column) => {
                      if (column.key === 'status') {
                        const getStatusColor = (status: string) => {
                          switch (status) {
                            case 'Available': return 'bg-green-100 text-green-800';
                            case 'In Use': return 'bg-blue-100 text-blue-800';
                            case 'Maintenance': return 'bg-amber-100 text-amber-800';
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
              
              <TabsContent value="equipment">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search equipment..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Labs</option>
                        <option>Computer Science Lab</option>
                        <option>Physics Lab</option>
                        <option>Chemistry Lab</option>
                        <option>Biology Lab</option>
                      </select>
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Conditions</option>
                        <option>Good</option>
                        <option>Needs Repair</option>
                      </select>
                    </div>
                  </div>
                  
                  <DataTable 
                    columns={equipmentColumns} 
                    data={equipmentData}
                    renderCell={(row, column) => {
                      if (column.key === 'condition') {
                        const getConditionColor = (condition: string) => {
                          switch (condition) {
                            case 'Good': return 'bg-green-100 text-green-800';
                            case 'Needs Repair': return 'bg-red-100 text-red-800';
                            default: return 'bg-gray-100 text-gray-800';
                          }
                        };
                        
                        return (
                          <Badge className={getConditionColor(row[column.key])}>
                            {row[column.key]}
                          </Badge>
                        );
                      }
                      return row[column.key];
                    }}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="logs">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search logs..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Labs</option>
                        <option>Computer Science Lab</option>
                        <option>Physics Lab</option>
                        <option>Chemistry Lab</option>
                        <option>Biology Lab</option>
                      </select>
                      <Button variant="outline" size="sm">
                        <Calendar size={16} className="mr-1" />
                        Filter Date
                      </Button>
                    </div>
                  </div>
                  
                  <DataTable columns={logColumns} data={logData} />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default LabManagement;
