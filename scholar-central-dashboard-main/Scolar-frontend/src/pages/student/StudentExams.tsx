import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import StudentSidebar from '../../components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Clock, FileText, Search, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const StudentExams = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [filterType, setFilterType] = useState("all");

  const exams = [
    {
      id: 1,
      subject: "Mathematics",
      examType: "Mid-term",
      date: "2025-05-30",
      time: "09:00 AM",
      duration: "3 hours",
      hall: "Main Hall",
      teacher: "Mrs. Johnson",
      totalMarks: 100,
      status: "Upcoming",
      syllabus: "Calculus, Algebra, Trigonometry",
      result: null
    },
    {
      id: 2,
      subject: "Physics",
      examType: "Mid-term",
      date: "2025-06-02",
      time: "10:30 AM",
      duration: "2.5 hours",
      hall: "Science Block",
      teacher: "Mr. Smith",
      totalMarks: 75,
      status: "Upcoming",
      syllabus: "Mechanics, Waves, Thermodynamics",
      result: null
    },
    {
      id: 3,
      subject: "English",
      examType: "Quiz",
      date: "2025-05-12",
      time: "11:00 AM",
      duration: "1 hour",
      hall: "Room 205",
      teacher: "Ms. Davis",
      totalMarks: 25,
      status: "Completed",
      syllabus: "Modern Literature, Grammar",
      result: { obtained: 22, grade: "A" }
    },
    {
      id: 4,
      subject: "Chemistry",
      examType: "Unit Test",
      date: "2025-05-08",
      time: "02:00 PM",
      duration: "1.5 hours",
      hall: "Lab 2",
      teacher: "Dr. Wilson",
      totalMarks: 50,
      status: "Completed",
      syllabus: "Chemical Bonding, Periodic Table",
      result: { obtained: 42, grade: "B+" }
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Upcoming": return "bg-blue-100 text-blue-800";
      case "Completed": return "bg-green-100 text-green-800";
      case "In Progress": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.examType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubject === "all" || exam.subject === filterSubject;
    const matchesType = filterType === "all" || exam.examType === filterType;
    return matchesSearch && matchesSubject && matchesType;
  });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <StudentSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Exams & Results" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Exams & Results</h1>
              <p className="text-gray-500">View your upcoming exams and results</p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    type="search"
                    placeholder="Search exams..."
                    className="pl-8 w-full md:w-[300px]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={filterSubject} onValueChange={setFilterSubject}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="Physics">Physics</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Chemistry">Chemistry</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Mid-term">Mid-term</SelectItem>
                    <SelectItem value="Final">Final</SelectItem>
                    <SelectItem value="Quiz">Quiz</SelectItem>
                    <SelectItem value="Unit Test">Unit Test</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Card>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Hall</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Result</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExams.map((exam) => (
                        <TableRow key={exam.id}>
                          <TableCell className="font-medium">{exam.subject}</TableCell>
                          <TableCell>{exam.examType}</TableCell>
                          <TableCell>
                            <div>
                              <p>{exam.date}</p>
                              <p className="text-sm text-gray-500">{exam.time}</p>
                            </div>
                          </TableCell>
                          <TableCell>{exam.duration}</TableCell>
                          <TableCell>{exam.hall}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(exam.status)}>
                              {exam.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {exam.result ? (
                              <div>
                                <p className="font-medium">{exam.result.obtained}/{exam.totalMarks}</p>
                                <p className="text-sm text-gray-500">Grade: {exam.result.grade}</p>
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <FileText className="h-4 w-4 mr-1" />
                                  Details
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>{exam.subject} - {exam.examType}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p><strong>Date:</strong> {exam.date}</p>
                                      <p><strong>Time:</strong> {exam.time}</p>
                                      <p><strong>Duration:</strong> {exam.duration}</p>
                                      <p><strong>Hall:</strong> {exam.hall}</p>
                                    </div>
                                    <div>
                                      <p><strong>Teacher:</strong> {exam.teacher}</p>
                                      <p><strong>Total Marks:</strong> {exam.totalMarks}</p>
                                      <p><strong>Status:</strong> 
                                        <Badge className={`ml-2 ${getStatusColor(exam.status)}`}>
                                          {exam.status}
                                        </Badge>
                                      </p>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <p><strong>Syllabus:</strong></p>
                                    <p className="text-gray-600">{exam.syllabus}</p>
                                  </div>

                                  {exam.result && (
                                    <div className="p-4 bg-green-50 rounded-md">
                                      <h4 className="font-medium text-green-800 mb-2">Result</h4>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <p><strong>Marks Obtained:</strong> {exam.result.obtained}/{exam.totalMarks}</p>
                                          <p><strong>Percentage:</strong> {((exam.result.obtained / exam.totalMarks) * 100).toFixed(1)}%</p>
                                        </div>
                                        <div>
                                          <p><strong>Grade:</strong> {exam.result.grade}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {exam.status === "Upcoming" && (
                                    <div className="p-4 bg-blue-50 rounded-md">
                                      <h4 className="font-medium text-blue-800 mb-2">Exam Instructions</h4>
                                      <ul className="text-blue-700 space-y-1">
                                        <li>• Arrive 15 minutes before the exam time</li>
                                        <li>• Bring your student ID and necessary stationery</li>
                                        <li>• Mobile phones are not allowed in the exam hall</li>
                                        <li>• Follow all exam regulations and guidelines</li>
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              </DialogContent>
                            </Dialog>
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

export default StudentExams;