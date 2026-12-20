import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import TeacherSidebar from '../../components/teacher/TeacherSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Clock, MapPin, Users } from "lucide-react";

const TeacherTimetable = () => {
  const [selectedWeek, setSelectedWeek] = useState("current");
  
  const timeSlots = [
    "08:00 - 09:30",
    "09:45 - 11:15", 
    "11:30 - 13:00",
    "14:00 - 15:30",
    "15:45 - 17:15"
  ];

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const timetable = {
    "Monday": [
      { class: "Grade 10A", subject: "Mathematics", room: "Room 101", students: 32 },
      { class: "Grade 11B", subject: "Mathematics", room: "Room 204", students: 30 },
      { class: "Free Period", subject: "", room: "", students: 0 },
      { class: "Grade 9C", subject: "Mathematics", room: "Room 103", students: 28 },
      { class: "Grade 10B", subject: "Mathematics", room: "Room 102", students: 31 }
    ],
    "Tuesday": [
      { class: "Grade 11A", subject: "Mathematics", room: "Room 101", students: 29 },
      { class: "Grade 10A", subject: "Mathematics", room: "Room 101", students: 32 },
      { class: "Grade 12A", subject: "Advanced Math", room: "Room 204", students: 25 },
      { class: "Free Period", subject: "", room: "", students: 0 },
      { class: "Grade 9B", subject: "Mathematics", room: "Room 103", students: 30 }
    ],
    "Wednesday": [
      { class: "Grade 10B", subject: "Mathematics", room: "Room 102", students: 31 },
      { class: "Grade 11B", subject: "Mathematics", room: "Room 204", students: 30 },
      { class: "Grade 9C", subject: "Mathematics", room: "Room 103", students: 28 },
      { class: "Teacher Meeting", subject: "", room: "Conference Room", students: 0 },
      { class: "Grade 10A", subject: "Mathematics", room: "Room 101", students: 32 }
    ],
    "Thursday": [
      { class: "Grade 12A", subject: "Advanced Math", room: "Room 204", students: 25 },
      { class: "Grade 9B", subject: "Mathematics", room: "Room 103", students: 30 },
      { class: "Grade 11A", subject: "Mathematics", room: "Room 101", students: 29 },
      { class: "Grade 10B", subject: "Mathematics", room: "Room 102", students: 31 },
      { class: "Free Period", subject: "", room: "", students: 0 }
    ],
    "Friday": [
      { class: "Grade 9C", subject: "Mathematics", room: "Room 103", students: 28 },
      { class: "Grade 10A", subject: "Mathematics", room: "Room 101", students: 32 },
      { class: "Grade 11B", subject: "Mathematics", room: "Room 204", students: 30 },
      { class: "Grade 12A", subject: "Advanced Math", room: "Room 204", students: 25 },
      { class: "Department Meeting", subject: "", room: "Conference Room", students: 0 }
    ]
  };

  const getClassColor = (className: string) => {
    if (className.includes("Free Period") || className.includes("Meeting")) {
      return "bg-gray-100 text-gray-600";
    }
    const colors: Record<string, string> = {
      "Grade 9": "bg-blue-100 text-blue-800",
      "Grade 10": "bg-green-100 text-green-800",
      "Grade 11": "bg-purple-100 text-purple-800",
      "Grade 12": "bg-orange-100 text-orange-800"
    };
    
    for (const grade in colors) {
      if (className.includes(grade)) {
        return colors[grade];
      }
    }
    return "bg-gray-100 text-gray-800";
  };

  const totalClassesToday = timetable.Monday.filter(c => c.subject !== "").length;
  const totalStudentsToday = timetable.Monday.reduce((sum, c) => sum + c.students, 0);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="My Timetable" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Teaching Schedule</h1>
              <p className="text-gray-500">Your weekly teaching timetable</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Classes Today</p>
                      <p className="text-xl font-semibold">{totalClassesToday}</p>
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
                      <p className="text-sm text-gray-500">Students Today</p>
                      <p className="text-xl font-semibold">{totalStudentsToday}</p>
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
                      <p className="text-sm text-gray-500">Subject</p>
                      <p className="text-xl font-semibold">Mathematics</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-500" />
                <Select value={selectedWeek} onValueChange={setSelectedWeek}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select week" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">Current Week</SelectItem>
                    <SelectItem value="next">Next Week</SelectItem>
                    <SelectItem value="previous">Previous Week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-gray-500">
                Mathematics Department | Mrs. Johnson
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Weekly Teaching Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[120px]">Time</TableHead>
                        {days.map(day => (
                          <TableHead key={day} className="text-center min-w-[180px]">
                            {day}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {timeSlots.map((timeSlot, index) => (
                        <TableRow key={timeSlot}>
                          <TableCell className="font-medium text-sm bg-gray-50">
                            {timeSlot}
                          </TableCell>
                          {days.map(day => {
                            const classInfo = timetable[day as keyof typeof timetable][index];
                            return (
                              <TableCell key={`${day}-${index}`} className="p-2">
                                {classInfo ? (
                                  <div className={`p-3 rounded-lg border ${getClassColor(classInfo.class)}`}>
                                    <div className="font-medium text-sm mb-1">
                                      {classInfo.class}
                                    </div>
                                    {classInfo.subject && (
                                      <div className="text-xs opacity-80 mb-1">
                                        {classInfo.subject}
                                      </div>
                                    )}
                                    <div className="text-xs opacity-70 flex items-center gap-1 mb-1">
                                      <MapPin className="h-3 w-3" />
                                      {classInfo.room}
                                    </div>
                                    {classInfo.students > 0 && (
                                      <div className="text-xs opacity-70 flex items-center gap-1">
                                        <Users className="h-3 w-3" />
                                        {classInfo.students} students
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="p-3 rounded-lg bg-gray-50 text-gray-400 text-center text-sm">
                                    No Class
                                  </div>
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Today's Classes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {timetable.Monday.map((classInfo, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{classInfo.class}</p>
                          {classInfo.subject && <p className="text-sm text-gray-500">{classInfo.subject}</p>}
                          {classInfo.students > 0 && (
                            <p className="text-xs text-gray-400">{classInfo.students} students</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{timeSlots[index]}</p>
                          <p className="text-xs text-gray-500">{classInfo.room}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>My Classes Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium">Grade 9 Classes</p>
                        <p className="text-sm text-gray-600">Basic Mathematics</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-blue-600">3</p>
                        <p className="text-xs text-gray-500">classes/week</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium">Grade 10 Classes</p>
                        <p className="text-sm text-gray-600">Intermediate Mathematics</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-green-600">4</p>
                        <p className="text-xs text-gray-500">classes/week</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                      <div>
                        <p className="font-medium">Grade 11 Classes</p>
                        <p className="text-sm text-gray-600">Advanced Mathematics</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-purple-600">3</p>
                        <p className="text-xs text-gray-500">classes/week</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <div>
                        <p className="font-medium">Grade 12 Classes</p>
                        <p className="text-sm text-gray-600">Advanced Mathematics</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-orange-600">3</p>
                        <p className="text-xs text-gray-500">classes/week</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default TeacherTimetable;