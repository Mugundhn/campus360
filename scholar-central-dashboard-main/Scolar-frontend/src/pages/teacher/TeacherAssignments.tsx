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
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Plus, FileText, Edit, Trash2, Search, Calendar, Users, CheckCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "@/hooks/use-toast";

const TeacherAssignments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      class: "",
      dueDate: "",
      maxMarks: "",
      subject: "Mathematics"
    }
  });

  const assignments = [
    {
      id: 1,
      title: "Calculus Problem Set",
      description: "Complete problems 1-25 from Chapter 8 on limits and derivatives",
      class: "Grade 10A",
      subject: "Mathematics",
      assignedDate: "2025-05-10",
      dueDate: "2025-05-20",
      maxMarks: 100,
      submissions: 28,
      totalStudents: 32,
      status: "Active"
    },
    {
      id: 2,
      title: "Trigonometry Quiz Prep",
      description: "Prepare for upcoming trigonometry quiz covering sine, cosine, and tangent functions",
      class: "Grade 11B",
      subject: "Mathematics",
      assignedDate: "2025-05-08",
      dueDate: "2025-05-18",
      maxMarks: 50,
      submissions: 25,
      totalStudents: 30,
      status: "Active"
    },
    {
      id: 3,
      title: "Algebra Worksheet",
      description: "Complete the worksheet on quadratic equations and factoring",
      class: "Grade 9C",
      subject: "Mathematics",
      assignedDate: "2025-05-05",
      dueDate: "2025-05-15",
      maxMarks: 75,
      submissions: 30,
      totalStudents: 33,
      status: "Completed"
    },
    {
      id: 4,
      title: "Statistics Project",
      description: "Collect and analyze data for a real-world statistics project",
      class: "Grade 12A",
      subject: "Advanced Math",
      assignedDate: "2025-05-01",
      dueDate: "2025-05-30",
      maxMarks: 150,
      submissions: 15,
      totalStudents: 25,
      status: "Active"
    }
  ];

  const classes = [
    { id: "10A", name: "Grade 10A", students: 32 },
    { id: "10B", name: "Grade 10B", students: 31 },
    { id: "11A", name: "Grade 11A", students: 29 },
    { id: "11B", name: "Grade 11B", students: 30 },
    { id: "9C", name: "Grade 9C", students: 28 },
    { id: "12A", name: "Grade 12A", students: 25 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-blue-100 text-blue-800";
      case "Completed": return "bg-green-100 text-green-800";
      case "Overdue": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.class.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = filterClass === "all" || assignment.class.includes(filterClass);
    const matchesStatus = filterStatus === "all" || assignment.status === filterStatus;
    return matchesSearch && matchesClass && matchesStatus;
  });

  const onSubmit = (data: any) => {
    toast({
      title: "Assignment Created",
      description: `"${data.title}" has been assigned to ${data.class}`,
    });
    setIsCreateDialogOpen(false);
    form.reset();
  };

  const handleDeleteAssignment = (assignmentId: number, title: string) => {
    toast({
      title: "Assignment Deleted",
      description: `"${title}" has been deleted.`,
    });
  };

  const totalAssignments = assignments.length;
  const activeAssignments = assignments.filter(a => a.status === "Active").length;
  const totalSubmissions = assignments.reduce((sum, a) => sum + a.submissions, 0);
  const pendingGrading = assignments.reduce((sum, a) => sum + a.submissions, 0);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Assignment Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Assignment Management</h1>
              <p className="text-gray-500">Create and manage assignments for your classes</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Assignments</p>
                      <p className="text-xl font-semibold">{totalAssignments}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Active</p>
                      <p className="text-xl font-semibold text-green-600">{activeAssignments}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Submissions</p>
                      <p className="text-xl font-semibold text-purple-600">{totalSubmissions}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Pending Grading</p>
                      <p className="text-xl font-semibold text-orange-600">{pendingGrading}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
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
                <Select value={filterClass} onValueChange={setFilterClass}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Assignment
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Assignment</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Assignment Title</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter assignment title" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Enter assignment description" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="class"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Class</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select class" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {classes.map(cls => (
                                    <SelectItem key={cls.id} value={cls.name}>{cls.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="dueDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Due Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="maxMarks"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Maximum Marks</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Enter maximum marks" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Create Assignment</Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Max Marks</TableHead>
                        <TableHead>Submissions</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAssignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="font-medium">{assignment.title}</TableCell>
                          <TableCell>{assignment.class}</TableCell>
                          <TableCell>{assignment.dueDate}</TableCell>
                          <TableCell>{assignment.maxMarks}</TableCell>
                          <TableCell>
                            <span className="font-medium">{assignment.submissions}/{assignment.totalStudents}</span>
                            <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                              <div 
                                className="bg-blue-600 h-1 rounded-full" 
                                style={{ width: `${(assignment.submissions / assignment.totalStudents) * 100}%` }}
                              ></div>
                            </div>
                          </TableCell>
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
                                <DialogContent className="max-w-3xl">
                                  <DialogHeader>
                                    <DialogTitle>{assignment.title}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <p><strong>Class:</strong> {assignment.class}</p>
                                      <p><strong>Subject:</strong> {assignment.subject}</p>
                                      <p><strong>Assigned Date:</strong> {assignment.assignedDate}</p>
                                      <p><strong>Due Date:</strong> {assignment.dueDate}</p>
                                      <p><strong>Max Marks:</strong> {assignment.maxMarks}</p>
                                    </div>
                                    <div>
                                      <p><strong>Description:</strong></p>
                                      <p className="text-gray-600">{assignment.description}</p>
                                    </div>
                                    <div>
                                      <p><strong>Submissions:</strong> {assignment.submissions}/{assignment.totalStudents} students have submitted</p>
                                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                                        <div 
                                          className="bg-blue-600 h-2 rounded-full" 
                                          style={{ width: `${(assignment.submissions / assignment.totalStudents) * 100}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                              <Button variant="outline" size="sm">
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDeleteAssignment(assignment.id, assignment.title)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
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

export default TeacherAssignments;