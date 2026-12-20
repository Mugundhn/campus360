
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
import { Plus, FileText, Edit, Trash2, Search, Calendar, Users, BookOpen, Download } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "@/hooks/use-toast";

const TeacherExams = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      class: "",
      date: "",
      duration: "",
      totalMarks: "",
      subject: "Mathematics"
    }
  });

  const exams = [
    {
      id: 1,
      title: "Mid-term Mathematics Exam",
      description: "Comprehensive exam covering algebra and geometry",
      class: "Grade 10A",
      subject: "Mathematics",
      date: "2025-06-15",
      time: "09:00 AM",
      duration: "2 hours",
      totalMarks: 100,
      studentsAppeared: 30,
      totalStudents: 32,
      status: "Scheduled"
    },
    {
      id: 2,
      title: "Calculus Quiz",
      description: "Quick assessment on differential calculus",
      class: "Grade 11B",
      subject: "Mathematics",
      date: "2025-06-10",
      time: "10:30 AM",
      duration: "1 hour",
      totalMarks: 50,
      studentsAppeared: 28,
      totalStudents: 30,
      status: "Completed"
    },
    {
      id: 3,
      title: "Statistics Test",
      description: "Test on probability and statistics concepts",
      class: "Grade 12A",
      subject: "Advanced Math",
      date: "2025-06-05",
      time: "11:00 AM",
      duration: "1.5 hours",
      totalMarks: 75,
      studentsAppeared: 25,
      totalStudents: 25,
      status: "Graded"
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
      case "Scheduled": return "bg-blue-100 text-blue-800";
      case "Completed": return "bg-yellow-100 text-yellow-800";
      case "Graded": return "bg-green-100 text-green-800";
      case "Cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.class.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = filterClass === "all" || exam.class.includes(filterClass);
    const matchesStatus = filterStatus === "all" || exam.status === filterStatus;
    return matchesSearch && matchesClass && matchesStatus;
  });

  const onSubmit = (data: any) => {
    toast({
      title: "Exam Created",
      description: `"${data.title}" has been scheduled for ${data.class}`,
    });
    setIsCreateDialogOpen(false);
    form.reset();
  };

  const handleDeleteExam = (examId: number, title: string) => {
    toast({
      title: "Exam Deleted",
      description: `"${title}" has been deleted.`,
    });
  };

  const handleGradeExam = (examId: number, title: string) => {
    toast({
      title: "Grading Started",
      description: `Starting to grade "${title}".`,
    });
  };

  const handleExportResults = (examId: number, title: string) => {
    toast({
      title: "Results Exported",
      description: `Results for "${title}" have been exported to CSV.`,
    });
  };

  const totalExams = exams.length;
  const scheduledExams = exams.filter(e => e.status === "Scheduled").length;
  const completedExams = exams.filter(e => e.status === "Completed").length;
  const gradedExams = exams.filter(e => e.status === "Graded").length;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Exam Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Exam Management</h1>
              <p className="text-gray-500">Create and manage exams for your classes</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Exams</p>
                      <p className="text-xl font-semibold">{totalExams}</p>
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
                      <p className="text-sm text-gray-500">Scheduled</p>
                      <p className="text-xl font-semibold text-orange-600">{scheduledExams}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Completed</p>
                      <p className="text-xl font-semibold text-yellow-600">{completedExams}</p>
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
                      <p className="text-sm text-gray-500">Graded</p>
                      <p className="text-xl font-semibold text-green-600">{gradedExams}</p>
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
                    placeholder="Search exams..."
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
                    <SelectItem value="Scheduled">Scheduled</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Graded">Graded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Exam
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Exam</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Exam Title</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter exam title" {...field} />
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
                              <Textarea placeholder="Enter exam description" {...field} />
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
                          name="date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Exam Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="duration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Duration</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., 2 hours" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="totalMarks"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Marks</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="Enter total marks" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Create Exam</Button>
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
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Marks</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExams.map((exam) => (
                        <TableRow key={exam.id}>
                          <TableCell className="font-medium">{exam.title}</TableCell>
                          <TableCell>{exam.class}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{exam.date}</div>
                              <div className="text-gray-500">{exam.time}</div>
                            </div>
                          </TableCell>
                          <TableCell>{exam.duration}</TableCell>
                          <TableCell>{exam.totalMarks}</TableCell>
                          <TableCell>
                            <span className="font-medium">{exam.studentsAppeared}/{exam.totalStudents}</span>
                            <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                              <div 
                                className="bg-blue-600 h-1 rounded-full" 
                                style={{ width: `${(exam.studentsAppeared / exam.totalStudents) * 100}%` }}
                              ></div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(exam.status)}>
                              {exam.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              {exam.status === "Completed" && (
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleGradeExam(exam.id, exam.title)}
                                >
                                  Grade
                                </Button>
                              )}
                              {exam.status === "Graded" && (
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleExportResults(exam.id, exam.title)}
                                >
                                  <Download className="h-4 w-4 mr-1" />
                                  Export
                                </Button>
                              )}
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDeleteExam(exam.id, exam.title)}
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

export default TeacherExams;
