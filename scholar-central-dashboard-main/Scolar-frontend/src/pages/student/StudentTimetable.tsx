import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import StudentSidebar from '../../components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Clock, MapPin } from "lucide-react";

const StudentTimetable = () => {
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
      { subject: "Mathematics", teacher: "Mrs. Johnson", room: "Room 101" },
      { subject: "Physics", teacher: "Mr. Smith", room: "Lab 3" },
      { subject: "English", teacher: "Ms. Davis", room: "Room 205" },
      { subject: "Chemistry", teacher: "Dr. Wilson", room: "Lab 2" },
      { subject: "Physical Education", teacher: "Mr. Brown", room: "Gymnasium" }
    ],
    "Tuesday": [
      { subject: "Physics", teacher: "Mr. Smith", room: "Lab 3" },
      { subject: "Mathematics", teacher: "Mrs. Johnson", room: "Room 101" },
      { subject: "History", teacher: "Mr. Taylor", room: "Room 301" },
      { subject: "Computer Science", teacher: "Ms. Parker", room: "Computer Lab" },
      { subject: "Art", teacher: "Mrs. Lee", room: "Art Studio" }
    ],
    "Wednesday": [
      { subject: "English", teacher: "Ms. Davis", room: "Room 205" },
      { subject: "Chemistry", teacher: "Dr. Wilson", room: "Lab 2" },
      { subject: "Mathematics", teacher: "Mrs. Johnson", room: "Room 101" },
      { subject: "Biology", teacher: "Dr. Martinez", room: "Lab 1" },
      { subject: "Music", teacher: "Mr. Anderson", room: "Music Room" }
    ],
    "Thursday": [
      { subject: "History", teacher: "Mr. Taylor", room: "Room 301" },
      { subject: "English", teacher: "Ms. Davis", room: "Room 205" },
      { subject: "Physics", teacher: "Mr. Smith", room: "Lab 3" },
      { subject: "Mathematics", teacher: "Mrs. Johnson", room: "Room 101" },
      { subject: "Geography", teacher: "Mrs. Clark", room: "Room 302" }
    ],
    "Friday": [
      { subject: "Computer Science", teacher: "Ms. Parker", room: "Computer Lab" },
      { subject: "Biology", teacher: "Dr. Martinez", room: "Lab 1" },
      { subject: "Chemistry", teacher: "Dr. Wilson", room: "Lab 2" },
      { subject: "English", teacher: "Ms. Davis", room: "Room 205" },
      { subject: "Study Hall", teacher: "Various", room: "Library" }
    ]
  };

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      "Mathematics": "bg-blue-100 text-blue-800",
      "Physics": "bg-purple-100 text-purple-800", 
      "Chemistry": "bg-green-100 text-green-800",
      "Biology": "bg-emerald-100 text-emerald-800",
      "English": "bg-orange-100 text-orange-800",
      "History": "bg-amber-100 text-amber-800",
      "Geography": "bg-teal-100 text-teal-800",
      "Computer Science": "bg-indigo-100 text-indigo-800",
      "Physical Education": "bg-red-100 text-red-800",
      "Art": "bg-pink-100 text-pink-800",
      "Music": "bg-violet-100 text-violet-800",
      "Study Hall": "bg-gray-100 text-gray-800"
    };
    return colors[subject] || "bg-gray-100 text-gray-800";
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <StudentSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="My Timetable" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Class Timetable</h1>
              <p className="text-gray-500">Your weekly class schedule</p>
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
                Grade 10A | Academic Year 2024-2025
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Weekly Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[120px]">Time</TableHead>
                        {days.map(day => (
                          <TableHead key={day} className="text-center min-w-[160px]">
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
                                  <div className={`p-3 rounded-lg border ${getSubjectColor(classInfo.subject)}`}>
                                    <div className="font-medium text-sm mb-1">
                                      {classInfo.subject}
                                    </div>
                                    <div className="text-xs opacity-80 mb-1">
                                      {classInfo.teacher}
                                    </div>
                                    <div className="text-xs opacity-70 flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {classInfo.room}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-3 rounded-lg bg-gray-50 text-gray-400 text-center text-sm">
                                    Free Period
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
                          <p className="font-medium">{classInfo.subject}</p>
                          <p className="text-sm text-gray-500">{classInfo.teacher}</p>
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
                  <CardTitle>Subject Teachers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-2 border-b">
                      <span className="font-medium">Mathematics</span>
                      <span className="text-gray-600">Mrs. Johnson</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border-b">
                      <span className="font-medium">Physics</span>
                      <span className="text-gray-600">Mr. Smith</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border-b">
                      <span className="font-medium">English</span>
                      <span className="text-gray-600">Ms. Davis</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border-b">
                      <span className="font-medium">Chemistry</span>
                      <span className="text-gray-600">Dr. Wilson</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border-b">
                      <span className="font-medium">Biology</span>
                      <span className="text-gray-600">Dr. Martinez</span>
                    </div>
                    <div className="flex justify-between items-center p-2">
                      <span className="font-medium">History</span>
                      <span className="text-gray-600">Mr. Taylor</span>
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

export default StudentTimetable;