
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Users, BookOpen, CreditCard, Calendar } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AreaChart, 
  Area,
  BarChart, 
  Bar,
  LineChart, 
  Line,
  PieChart, 
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const Analytics = () => {
  // Sample data for charts
  const attendanceData = [
    { month: "Jan", students: 94, teachers: 97 },
    { month: "Feb", students: 92, teachers: 96 },
    { month: "Mar", students: 93, teachers: 98 },
    { month: "Apr", students: 95, teachers: 99 },
    { month: "May", students: 92, teachers: 97 },
    { month: "Jun", students: 91, teachers: 96 },
    { month: "Jul", students: 94, teachers: 98 },
    { month: "Aug", students: 96, teachers: 99 },
    { month: "Sep", students: 93, teachers: 97 },
    { month: "Oct", students: 94, teachers: 98 },
    { month: "Nov", students: 91, teachers: 96 },
    { month: "Dec", students: 88, teachers: 94 },
  ];
  
  const feeCollectionData = [
    { name: "Jan", amount: 125000 },
    { name: "Feb", amount: 132000 },
    { name: "Mar", amount: 128000 },
    { name: "Apr", amount: 135000 },
    { name: "May", amount: 140000 },
    { name: "Jun", amount: 120000 },
    { name: "Jul", amount: 118000 },
    { name: "Aug", amount: 145000 },
    { name: "Sep", amount: 138000 },
    { name: "Oct", amount: 130000 },
    { name: "Nov", amount: 125000 },
    { name: "Dec", amount: 115000 },
  ];
  
  const performanceData = [
    { subject: "Math", average: 82 },
    { subject: "Science", average: 79 },
    { subject: "English", average: 85 },
    { subject: "History", average: 78 },
    { subject: "Geography", average: 81 },
    { subject: "Art", average: 89 },
    { subject: "Music", average: 91 },
    { subject: "P.E.", average: 87 },
  ];
  
  const genderDistributionData = [
    { name: "Male", value: 680 },
    { name: "Female", value: 605 },
  ];

  const gradeDistributionData = [
    { name: "A", value: 35 },
    { name: "B", value: 40 },
    { name: "C", value: 18 },
    { name: "D", value: 5 },
    { name: "F", value: 2 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Analytics" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Analytics Dashboard</h1>
                <p className="text-gray-500">Advanced data analysis and reporting tools</p>
              </div>
              <div className="flex gap-3">
                <Button 
                  variant="outline"
                  onClick={() => {
                    alert('Generate Report functionality will be implemented');
                  }}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
                <Button
                  onClick={() => {
                    alert('Export Data functionality will be implemented');
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">1,285</div>
                    <p className="text-xs text-green-500">+2.5% from last month</p>
                  </div>
                  <div className="rounded-full p-2 bg-blue-100">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">76</div>
                    <p className="text-xs text-green-500">+1.2% from last month</p>
                  </div>
                  <div className="rounded-full p-2 bg-green-100">
                    <Users className="h-5 w-5 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Fee Collection</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">$1.4M</div>
                    <p className="text-xs text-green-500">+4.6% from last month</p>
                  </div>
                  <div className="rounded-full p-2 bg-yellow-100">
                    <CreditCard className="h-5 w-5 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Events Hosted</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">24</div>
                    <p className="text-xs text-green-500">+33% from last month</p>
                  </div>
                  <div className="rounded-full p-2 bg-purple-100">
                    <Calendar className="h-5 w-5 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Tabs defaultValue="attendance" className="mb-6">
              <TabsList>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
                <TabsTrigger value="academics">Academic</TabsTrigger>
                <TabsTrigger value="financial">Financial</TabsTrigger>
                <TabsTrigger value="demographics">Demographics</TabsTrigger>
              </TabsList>
              
              <TabsContent value="attendance" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Attendance Overview</CardTitle>
                      <CardDescription>Monthly attendance percentage for students and teachers</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={attendanceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis domain={[80, 100]} />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="students" stroke="#8884d8" />
                            <Line type="monotone" dataKey="teachers" stroke="#82ca9d" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Attendance By Class</CardTitle>
                      <CardDescription>Top performing classes by attendance</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Grade 11A</span>
                            <span>97.2%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: "97.2%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Grade 10B</span>
                            <span>96.5%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: "96.5%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Grade 9C</span>
                            <span>95.8%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: "95.8%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Grade 12A</span>
                            <span>95.4%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: "95.4%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Grade 10A</span>
                            <span>94.9%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: "94.9%" }}></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="academics" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Academic Performance</CardTitle>
                      <CardDescription>Average grades by subject</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={performanceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="subject" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="average" fill="#8884d8" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Grade Distribution</CardTitle>
                      <CardDescription>Overall grade distribution</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center">
                      <div className="h-[240px] w-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={gradeDistributionData}
                              cx="50%"
                              cy="50%"
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label
                            >
                              {gradeDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                    <div className="px-6 pb-4 grid grid-cols-5 text-center text-xs">
                      <div><span className="inline-block w-3 h-3 bg-blue-500 mr-1 rounded-full"></span>A</div>
                      <div><span className="inline-block w-3 h-3 bg-green-500 mr-1 rounded-full"></span>B</div>
                      <div><span className="inline-block w-3 h-3 bg-yellow-500 mr-1 rounded-full"></span>C</div>
                      <div><span className="inline-block w-3 h-3 bg-orange-500 mr-1 rounded-full"></span>D</div>
                      <div><span className="inline-block w-3 h-3 bg-red-500 mr-1 rounded-full"></span>F</div>
                    </div>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="financial" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Fee Collection Trend</CardTitle>
                      <CardDescription>Monthly fee collection for the year</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={feeCollectionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <CartesianGrid strokeDasharray="3 3" />
                            <Tooltip />
                            <Area type="monotone" dataKey="amount" stroke="#8884d8" fillOpacity={1} fill="url(#colorUv)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Financial Breakdown</CardTitle>
                      <CardDescription>Current financial year</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Tuition Fees</span>
                            <span>65%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: "65%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Transportation</span>
                            <span>12%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-green-600 rounded-full" style={{ width: "12%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Hostel</span>
                            <span>10%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-yellow-600 rounded-full" style={{ width: "10%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Library</span>
                            <span>5%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-red-600 rounded-full" style={{ width: "5%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span>Other</span>
                            <span>8%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full">
                            <div className="h-2 bg-purple-600 rounded-full" style={{ width: "8%" }}></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="demographics" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-1">
                    <CardHeader>
                      <CardTitle>Gender Distribution</CardTitle>
                      <CardDescription>Students by gender</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center">
                      <div className="h-[240px] w-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={genderDistributionData}
                              cx="50%"
                              cy="50%"
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label
                            >
                              {genderDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Student Distribution</CardTitle>
                      <CardDescription>Students by grade level</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={[
                              { grade: "Grade 6", students: 120 },
                              { grade: "Grade 7", students: 145 },
                              { grade: "Grade 8", students: 135 },
                              { grade: "Grade 9", students: 150 },
                              { grade: "Grade 10", students: 160 },
                              { grade: "Grade 11", students: 155 },
                              { grade: "Grade 12", students: 125 },
                            ]}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="grade" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="students" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Analytics;
