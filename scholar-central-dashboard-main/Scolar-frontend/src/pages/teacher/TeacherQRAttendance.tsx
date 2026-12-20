
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import TeacherSidebar from '../../components/teacher/TeacherSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { QrCode, Scan, Download, Users, Clock, Calendar, Eye, RefreshCw } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const TeacherQRAttendance = () => {
  const [selectedClass, setSelectedClass] = useState("10A");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeQRCode, setActiveQRCode] = useState<string | null>(null);
  const [qrCodeExpiry, setQRCodeExpiry] = useState<number | null>(null);

  const classes = [
    { id: "10A", name: "Grade 10A", subject: "Mathematics", students: 32 },
    { id: "10B", name: "Grade 10B", subject: "Mathematics", students: 31 },
    { id: "11A", name: "Grade 11A", subject: "Mathematics", students: 29 },
    { id: "11B", name: "Grade 11B", subject: "Mathematics", students: 30 },
    { id: "9C", name: "Grade 9C", subject: "Mathematics", students: 28 },
    { id: "12A", name: "Grade 12A", subject: "Advanced Math", students: 25 }
  ];

  const attendanceHistory = [
    {
      id: 1,
      date: "2025-05-30",
      class: "Grade 10A",
      totalStudents: 32,
      presentStudents: 30,
      qrCodeGenerated: "09:00 AM",
      sessionDuration: "15 minutes",
      status: "Completed"
    },
    {
      id: 2,
      date: "2025-05-29",
      class: "Grade 11B",
      totalStudents: 30,
      presentStudents: 28,
      qrCodeGenerated: "10:30 AM",
      sessionDuration: "10 minutes",
      status: "Completed"
    },
    {
      id: 3,
      date: "2025-05-29",
      class: "Grade 10A",
      totalStudents: 32,
      presentStudents: 31,
      qrCodeGenerated: "09:00 AM",
      sessionDuration: "12 minutes",
      status: "Completed"
    },
    {
      id: 4,
      date: "2025-05-28",
      class: "Grade 12A",
      totalStudents: 25,
      presentStudents: 24,
      qrCodeGenerated: "11:00 AM",
      sessionDuration: "8 minutes",
      status: "Completed"
    }
  ];

  const recentScans = [
    { studentName: "Emma Wilson", scanTime: "09:02 AM", status: "Present" },
    { studentName: "James Cooper", scanTime: "09:03 AM", status: "Present" },
    { studentName: "Sophia Martinez", scanTime: "09:01 AM", status: "Present" },
    { studentName: "Liam Johnson", scanTime: "09:04 AM", status: "Present" },
    { studentName: "Olivia Brown", scanTime: "09:02 AM", status: "Present" }
  ];

  const generateQRCode = () => {
    const qrCode = `ATT-${selectedClass}-${Date.now()}`;
    setActiveQRCode(qrCode);
    setQRCodeExpiry(Date.now() + 15 * 60 * 1000); // 15 minutes expiry
    
    toast({
      title: "QR Code Generated",
      description: `QR code for ${selectedClass} is now active for 15 minutes.`,
    });
  };

  const stopQRSession = () => {
    setActiveQRCode(null);
    setQRCodeExpiry(null);
    toast({
      title: "QR Session Ended",
      description: "Attendance session has been closed.",
    });
  };

  const downloadAttendanceReport = (sessionId: number) => {
    toast({
      title: "Report Downloaded",
      description: "Attendance report has been downloaded as PDF.",
    });
  };

  const viewSessionDetails = (sessionId: number) => {
    toast({
      title: "Session Details",
      description: "Viewing detailed attendance information.",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Completed": return "bg-blue-100 text-blue-800";
      case "Expired": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const currentClass = classes.find(c => c.id === selectedClass);
  const totalSessions = attendanceHistory.length;
  const averageAttendance = attendanceHistory.reduce((sum, session) => 
    sum + (session.presentStudents / session.totalStudents) * 100, 0) / totalSessions;

  // Mock QR Code display
  const QRCodeDisplay = ({ code }: { code: string }) => (
    <div className="flex flex-col items-center p-6 bg-white border-2 border-dashed border-gray-300 rounded-lg">
      <div className="w-48 h-48 bg-gray-100 border-2 border-gray-300 rounded-lg flex items-center justify-center mb-4">
        <div className="text-center">
          <QrCode className="h-20 w-20 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-500">QR Code</p>
          <p className="text-xs text-gray-400 mt-1">{code}</p>
        </div>
      </div>
      <Badge className="bg-green-100 text-green-800">Active</Badge>
      <p className="text-sm text-gray-600 mt-2">Students can scan this code to mark attendance</p>
    </div>
  );

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="QR Attendance" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">QR Code Attendance</h1>
              <p className="text-gray-500">Generate QR codes for quick attendance marking</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <QrCode className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Sessions</p>
                      <p className="text-xl font-semibold">{totalSessions}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Avg Attendance</p>
                      <p className="text-xl font-semibold text-green-600">{averageAttendance.toFixed(1)}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Clock className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Active Session</p>
                      <p className="text-xl font-semibold text-purple-600">
                        {activeQRCode ? "Yes" : "No"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Scan className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Today's Scans</p>
                      <p className="text-xl font-semibold text-orange-600">{recentScans.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle>Generate QR Code</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Select Class</label>
                        <Select value={selectedClass} onValueChange={setSelectedClass}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select class" />
                          </SelectTrigger>
                          <SelectContent>
                            {classes.map(cls => (
                              <SelectItem key={cls.id} value={cls.id}>
                                {cls.name} - {cls.subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Date</label>
                        <Input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                        />
                      </div>
                    </div>

                    {currentClass && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium">{currentClass.name}</p>
                        <p className="text-sm text-gray-600">{currentClass.subject}</p>
                        <p className="text-sm text-gray-600">{currentClass.students} students</p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      {!activeQRCode ? (
                        <Button onClick={generateQRCode} className="gap-2">
                          <QrCode className="h-4 w-4" />
                          Generate QR Code
                        </Button>
                      ) : (
                        <Button onClick={stopQRSession} variant="destructive" className="gap-2">
                          <Clock className="h-4 w-4" />
                          End Session
                        </Button>
                      )}
                      <Button variant="outline" className="gap-2">
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>
                    {activeQRCode ? "Active QR Code" : "QR Code Preview"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {activeQRCode ? (
                    <QRCodeDisplay code={activeQRCode} />
                  ) : (
                    <div className="flex flex-col items-center p-6 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                      <QrCode className="h-20 w-20 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        Generate a QR code to start attendance session
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {activeQRCode && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Real-time Attendance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Recent Scans</h4>
                      <div className="space-y-2">
                        {recentScans.map((scan, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                            <span className="font-medium">{scan.studentName}</span>
                            <div className="text-right">
                              <Badge className="bg-green-100 text-green-800">{scan.status}</Badge>
                              <p className="text-xs text-gray-500 mt-1">{scan.scanTime}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Session Statistics</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                          <span>Students Present</span>
                          <span className="font-semibold text-blue-600">{recentScans.length}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                          <span>Total Students</span>
                          <span className="font-semibold text-orange-600">{currentClass?.students}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                          <span>Attendance Rate</span>
                          <span className="font-semibold text-green-600">
                            {currentClass ? ((recentScans.length / currentClass.students) * 100).toFixed(1) : 0}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Attendance History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>QR Generated</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendanceHistory.map((session) => (
                        <TableRow key={session.id}>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              {session.date}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{session.class}</TableCell>
                          <TableCell>
                            <div>
                              <span className="font-medium">{session.presentStudents}/{session.totalStudents}</span>
                              <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                                <div 
                                  className="bg-green-600 h-1 rounded-full" 
                                  style={{ width: `${(session.presentStudents / session.totalStudents) * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-xs text-gray-500">
                                {((session.presentStudents / session.totalStudents) * 100).toFixed(1)}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <Clock className="h-3 w-3 text-gray-400" />
                              {session.qrCodeGenerated}
                            </div>
                          </TableCell>
                          <TableCell>{session.sessionDuration}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(session.status)}>
                              {session.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => viewSessionDetails(session.id)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => downloadAttendanceReport(session.id)}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default TeacherQRAttendance;
