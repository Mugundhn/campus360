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
import { Calendar, FileText, Upload, Search, Filter } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

const StudentAssignments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const assignments = [
    { 
      id: 1, 
      title: "Calculus Problem Set", 
      subject: "Mathematics", 
      teacher: "Mrs. Johnson", 
      assignedDate: "2025-05-10", 
      dueDate: "2025-05-20", 
      status: "Pending", 
      description: "Complete problems 1-25 from Chapter 8",
      maxMarks: 100,
      submittedDate: null
    },
    { 
      id: 2, 
      title: "Newton's Laws Lab Report", 
      subject: "Physics", 
      teacher: "Mr. Smith", 
      assignedDate: "2025-05-08", 
      dueDate: "2025-05-18", 
      status: "Pending", 
      description: "Write a detailed lab report on Newton's three laws of motion",
      maxMarks: 75,
      submittedDate: null
    },
    { 
      id: 3, 
      title: "Essay on Modern Literature", 
      subject: "English", 
      teacher: "Ms. Davis", 
      assignedDate: "2025-05-05", 
      dueDate: "2025-05-25", 
      status: "In Progress", 
      description: "1500-word essay analyzing themes in contemporary fiction",
      maxMarks: 100,
      submittedDate: null
    },
    { 
      id: 4, 
      title: "Chemical Bonding Worksheet", 
      subject: "Chemistry", 
      teacher: "Dr. Wilson", 
      assignedDate: "2025-05-01", 
      dueDate: "2025-05-15", 
      status: "Submitted", 
      description: "Complete the worksheet on ionic and covalent bonding",
      maxMarks: 50,
      submittedDate: "2025-05-14"
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending": return "bg-red-100 text-red-800";
      case "In Progress": return "bg-yellow-100 text-yellow-800";
      case "Submitted": return "bg-green-100 text-green-800";
      case "Graded": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubject === "all" || assignment.subject === filterSubject;
    const matchesStatus = filterStatus === "all" || assignment.status === filterStatus;
    return matchesSearch && matchesSubject && matchesStatus;
  });

  const handleSubmitAssignment = (assignmentId: number) => {
    toast({
      title: "Assignment Submitted",
      description: "Your assignment has been submitted successfully.",
    });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <StudentSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="My Assignments" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">My Assignments</h1>
              <p className="text-gray-500">Track and submit your assignments</p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    type="search"
                    placeholder="Search assignments..."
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
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Submitted">Submitted</SelectItem>
                    <SelectItem value="Graded">Graded</SelectItem>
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
                        <TableHead>Assignment</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Teacher</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAssignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="font-medium">{assignment.title}</TableCell>
                          <TableCell>{assignment.subject}</TableCell>
                          <TableCell>{assignment.teacher}</TableCell>
                          <TableCell>{assignment.dueDate}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(assignment.status)}>
                              {assignment.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm">
                                    <FileText className="h-4 w-4 mr-1" />
                                    View
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>{assignment.title}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <p><strong>Subject:</strong> {assignment.subject}</p>
                                      <p><strong>Teacher:</strong> {assignment.teacher}</p>
                                      <p><strong>Assigned Date:</strong> {assignment.assignedDate}</p>
                                      <p><strong>Due Date:</strong> {assignment.dueDate}</p>
                                      <p><strong>Max Marks:</strong> {assignment.maxMarks}</p>
                                    </div>
                                    <div>
                                      <p><strong>Description:</strong></p>
                                      <p className="text-gray-600">{assignment.description}</p>
                                    </div>
                                    {assignment.status !== "Submitted" && assignment.status !== "Graded" && (
                                      <div className="space-y-4">
                                        <div>
                                          <label className="block text-sm font-medium mb-2">Upload File</label>
                                          <Input type="file" />
                                        </div>
                                        <div>
                                          <label className="block text-sm font-medium mb-2">Comments</label>
                                          <Textarea placeholder="Add any comments about your submission..." />
                                        </div>
                                        <Button onClick={() => handleSubmitAssignment(assignment.id)}>
                                          <Upload className="h-4 w-4 mr-2" />
                                          Submit Assignment
                                        </Button>
                                      </div>
                                    )}
                                    {assignment.status === "Submitted" && (
                                      <div className="p-4 bg-green-50 rounded-md">
                                        <p className="text-green-800">
                                          <strong>Submitted on:</strong> {assignment.submittedDate}
                                        </p>
                                        <p className="text-green-600">Your assignment has been submitted and is awaiting grading.</p>
                                      </div>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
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

export default StudentAssignments;