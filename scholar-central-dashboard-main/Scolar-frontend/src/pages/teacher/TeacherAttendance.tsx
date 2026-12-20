import React, { useEffect, useState } from 'react';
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
import { useAuth } from "@/components/auth/AuthContext";
import { useClasses, useClassStudents, useClassAttendance, useSaveAttendance } from "@/services/queries";

type Status = 'present' | 'absent' | 'late';
const toDbStatus = { present: 'Present', absent: 'Absent', late: 'Late' } as const;
const fromDbStatus = (s: string): Status => (s === 'Absent' ? 'absent' : s === 'Present' ? 'present' : 'late');

const TeacherAttendance = () => {
  const { user } = useAuth();
  const { data: dbClasses = [] } = useClasses();
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const [attendance, setAttendance] = useState<Record<number, Status>>({});

  const classes = dbClasses.map(c => ({ id: String(c.id), name: c.name, subject: `Section ${c.section}` }));
  const classId = selectedClass ? Number(selectedClass) : (dbClasses[0]?.id);
  const activeClass = selectedClass || (dbClasses[0] ? String(dbClasses[0].id) : "");

  const { data: classStudents = [], isLoading: loadingStudents } = useClassStudents(classId);
  const { data: saved = [] } = useClassAttendance(classId, selectedDate);
  const saveMutation = useSaveAttendance();

  const students = classStudents.map(st => ({ id: st.id, name: st.name, rollNumber: st.rollNumber, email: st.phone ?? '-' }));

  // Load saved marks for the chosen class/date; unmarked students default to present.
  useEffect(() => {
    const next: Record<number, Status> = {};
    classStudents.forEach(st => { next[st.id] = 'present'; });
    saved.forEach(a => { next[a.studentId] = fromDbStatus(a.status); });
    setAttendance(next);
  }, [classStudents, saved, selectedDate]);

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAttendanceColor = (status: Status) => {
    switch (status) {
      case 'present': return "bg-green-100 text-green-800";
      case 'absent': return "bg-red-100 text-red-800";
      case 'late': return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const markAttendance = (studentId: number, status: Status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const saveAttendance = async () => {
    if (!user || !students.length) return;
    try {
      await saveMutation.mutateAsync(students.map(st => ({
        studentId: st.id, date: selectedDate,
        status: toDbStatus[attendance[st.id] ?? 'present'], markedBy: user.id,
      })));
      const vals = Object.values(attendance);
      toast({
        title: "Attendance Saved",
        description: `Present: ${vals.filter(v => v === 'present').length}, Absent: ${vals.filter(v => v === 'absent').length}, Late: ${vals.filter(v => v === 'late').length}`,
      });
    } catch (err: any) {
      toast({ title: "Could not save attendance", description: err.message, variant: "destructive" });
    }
  };

  const currentClass = classes.find(c => c.id === activeClass);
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
                <Select value={activeClass} onValueChange={setSelectedClass}>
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
              
              <Button onClick={saveAttendance} disabled={saveMutation.isPending || !students.length} className="gap-2">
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
                    ({attendanceStats.total ? ((attendanceStats.present / attendanceStats.total) * 100).toFixed(1) : '0.0'}%)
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
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {!loadingStudents && !filteredStudents.length && (
                        <TableRow><TableCell colSpan={5} className="text-center text-gray-500">No students in this class.</TableCell></TableRow>
                      )}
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