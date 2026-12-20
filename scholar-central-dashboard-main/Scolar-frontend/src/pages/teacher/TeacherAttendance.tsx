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
import { Calendar, Check, X, Save, Search, Users } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const TeacherAttendance = () => {
  const [selectedClass, setSelectedClass] = useState("10A");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [attendance, setAttendance] = useState<Record<number, 'present' | 'absent' | 'late'>>({
    1: 'present',
    2: 'present', 
    3: 'absent',
    4: 'present',
    5: 'late',
    6: 'present',
    7: 'present',
    8: 'absent'
  });

  const classes = [
    { id: "10A", name: "Grade 10A", subject: "Mathematics", students: 32 },
    { id: "10B", name: "Grade 10B", subject: "Mathematics", students: 31 },
    { id: "11A", name: "Grade 11A", subject: "Mathematics", students: 29 },
    { id: "11B", name: "Grade 11B", subject: "Mathematics", students: 30 },
    { id: "9C", name: "Grade 9C", subject: "Mathematics", students: 28 },
    { id: "12A", name: "Grade 12A", subject: "Advanced Math", students: 25 }
  ];

  const students = [
    { id: 1, name: "Emma Wilson", rollNumber: "10A001", email: "emma.wilson@school.edu" },
    { id: 2, name: "James Cooper", rollNumber: "10A002", email: "james.cooper@school.edu" },
    { id: 3, name: "Sophia Martinez", rollNumber: "10A003", email: "sophia.martinez@school.edu" },
    { id: 4, name: "Liam Johnson", rollNumber: "10A004", email: "liam.johnson@school.edu" },
    { id: 5, name: "Olivia Brown", rollNumber: "10A005", email: "olivia.brown@school.edu" },
    { id: 6, name: "Noah Davis", rollNumber: "10A006", email: "noah.davis@school.edu" },
    { id: 7, name: "Ava Garcia", rollNumber: "10A007", email: "ava.garcia@school.edu" },
    { id: 8, name: "Ethan Miller", rollNumber: "10A008", email: "ethan.miller@school.edu" }
  ];

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAttendanceColor = (status: 'present' | 'absent' | 'late') => {
    switch (status) {
      case 'present': return "bg-green-100 text-green-800";
      case 'absent': return "bg-red-100 text-red-800";
      case 'late': return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const markAttendance = (studentId: number, status: 'present' | 'absent' | 'late') => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const saveAttendance = () => {
    const presentCount = Object.values(attendance).filter(status => status === 'present').length;
    const absentCount = Object.values(attendance).filter(status => status === 'absent').length;
    const lateCount = Object.values(attendance).filter(status => status === 'late').length;
    
    toast({
      title: "Attendance Saved",
      description: `Present: ${presentCount}, Absent: ${absentCount}, Late: ${lateCount}`,
    });
  };

  const currentClass = classes.find(c => c.id === selectedClass);
  const attendanceStats = {
    present: Object.values(attendance).filter(status => status === 'present').length,
    absent: Object.values(attendance).filter(status => status === 'absent').length,
    late: Object.values(attendance).filter(status => status === 'late').length,
    total: students.length
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Mark Attendance" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Mark Attendance</h1>
              <p className="text-gray-500">Record student attendance for your classes</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Check className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Present</p>
                      <p className="text-xl font-semibold text-green-600">{attendanceStats.present}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <X className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Absent</p>
                      <p className="text-xl font-semibold text-red-600">{attendanceStats.absent}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Late</p>
                      <p className="text-xl font-semibold text-yellow-600">{attendanceStats.late}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="text-xl font-semibold text-blue-600">{attendanceStats.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="w-[180px]">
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
                
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-[160px]"
                />
                
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    type="search"
                    placeholder="Search students..."
                    className="pl-8 w-full md:w-[250px]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <Button onClick={saveAttendance} className="gap-2">
                <Save className="h-4 w-4" />
                Save Attendance
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>
                    {currentClass?.name} - {currentClass?.subject}
                  </span>
                  <span className="text-sm font-normal text-gray-500">
                    {selectedDate} | {attendanceStats.present}/{attendanceStats.total} Present 
                    ({((attendanceStats.present / attendanceStats.total) * 100).toFixed(1)}%)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Roll No.</TableHead>
                        <TableHead>Student Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.rollNumber}</TableCell>
                          <TableCell>{student.name}</TableCell>
                          <TableCell className="text-gray-600">{student.email}</TableCell>
                          <TableCell>
                            <Badge className={getAttendanceColor(attendance[student.id] || 'present')}>
                              {(attendance[student.id] || 'present').charAt(0).toUpperCase() + 
                               (attendance[student.id] || 'present').slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant={attendance[student.id] === 'present' ? 'default' : 'outline'}
                                onClick={() => markAttendance(student.id, 'present')}
                                className="h-8 w-8 p-0"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={attendance[student.id] === 'absent' ? 'default' : 'outline'}
                                onClick={() => markAttendance(student.id, 'absent')}
                                className="h-8 w-8 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={attendance[student.id] === 'late' ? 'default' : 'outline'}
                                onClick={() => markAttendance(student.id, 'late')}
                                className="h-8 w-8 p-0"
                              >
                                <Calendar className="h-4 w-4" />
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

export default TeacherAttendance;