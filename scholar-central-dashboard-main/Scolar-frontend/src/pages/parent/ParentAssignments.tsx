import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, Calendar, Clock, CheckCircle, AlertCircle, User } from 'lucide-react';

const ParentAssignments = () => {
  const [selectedChild, setSelectedChild] = useState('alex');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const assignments = {
    alex: {
      pending: [
        {
          id: 1,
          title: "Quadratic Equations Problem Set",
          subject: "Mathematics",
          teacher: "Mrs. Smith",
          assignedDate: "2024-01-10",
          dueDate: "2024-01-17",
          status: "pending",
          priority: "high"
        },
        {
          id: 2,
          title: "Shakespeare Essay",
          subject: "English",
          teacher: "Mr. Brown",
          assignedDate: "2024-01-12",
          dueDate: "2024-01-20",
          status: "pending",
          priority: "medium"
        },
        {
          id: 3,
          title: "Chemical Reactions Lab Report",
          subject: "Chemistry",
          teacher: "Ms. Davis",
          assignedDate: "2024-01-08",
          dueDate: "2024-01-18",
          status: "pending",
          priority: "high"
        }
      ],
      completed: [
        {
          id: 4,
          title: "World War II Research",
          subject: "History",
          teacher: "Mr. Johnson",
          assignedDate: "2024-01-01",
          dueDate: "2024-01-10",
          submittedDate: "2024-01-09",
          status: "submitted",
          grade: "A-",
          feedback: "Excellent research work with good references."
        },
        {
          id: 5,
          title: "Cell Division Diagram",
          subject: "Biology",
          teacher: "Dr. Garcia",
          assignedDate: "2023-12-28",
          dueDate: "2024-01-05",
          submittedDate: "2024-01-04",
          status: "graded",
          grade: "A+",
          feedback: "Perfect understanding of the concept."
        }
      ]
    }
  };

  const currentChild = children.find(child => child.id === selectedChild);
  const currentAssignments = assignments[selectedChild as keyof typeof assignments];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'graded': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-green-100 text-green-800';
    if (grade.startsWith('B')) return 'bg-blue-100 text-blue-800';
    if (grade.startsWith('C')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <ParentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Assignments</h1>
                <p className="text-muted-foreground">Track your child's assignments and submissions</p>
              </div>
              <Select value={selectedChild} onValueChange={setSelectedChild}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select child" />
                </SelectTrigger>
                <SelectContent>
                  {children.map((child) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.name} - {child.class}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Current Child Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <User size={20} className="text-muted-foreground" />
                    <div>
                      <p className="font-semibold">{currentChild?.name}</p>
                      <p className="text-sm text-muted-foreground">{currentChild?.class}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Assignment Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600 mb-1">
                      {currentAssignments?.pending.length || 0}
                    </div>
                    <p className="text-muted-foreground">Pending</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">
                      {currentAssignments?.completed.filter(a => a.status === 'submitted').length || 0}
                    </div>
                    <p className="text-muted-foreground">Submitted</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      {currentAssignments?.completed.filter(a => a.status === 'graded').length || 0}
                    </div>
                    <p className="text-muted-foreground">Graded</p>
                  </CardContent>
                </Card>
              </div>

              <Tabs defaultValue="pending" className="w-full">
                <TabsList>
                  <TabsTrigger value="pending">Pending Assignments</TabsTrigger>
                  <TabsTrigger value="completed">Completed Assignments</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="space-y-4">
                  {currentAssignments?.pending.map((assignment) => {
                    const daysUntilDue = getDaysUntilDue(assignment.dueDate);
                    const isOverdue = daysUntilDue < 0;
                    const isDueSoon = daysUntilDue <= 2 && daysUntilDue >= 0;

                    return (
                      <Card key={assignment.id}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-semibold">{assignment.title}</h3>
                                <Badge className={getPriorityColor(assignment.priority)}>
                                  {assignment.priority} priority
                                </Badge>
                                {isOverdue && (
                                  <Badge variant="destructive">Overdue</Badge>
                                )}
                                {isDueSoon && !isOverdue && (
                                  <Badge variant="outline" className="text-orange-600 border-orange-600">
                                    Due Soon
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="space-y-2 text-muted-foreground">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1">
                                    <BookOpen size={16} />
                                    <span>{assignment.subject}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <User size={16} />
                                    <span>{assignment.teacher}</span>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1">
                                    <Calendar size={16} />
                                    <span>Assigned: {assignment.assignedDate}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock size={16} />
                                    <span>Due: {assignment.dueDate}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex flex-col items-end gap-2">
                              <Badge className={getStatusColor(assignment.status)}>
                                {assignment.status}
                              </Badge>
                              {isOverdue ? (
                                <div className="flex items-center gap-1 text-red-600 text-sm">
                                  <AlertCircle size={14} />
                                  <span>{Math.abs(daysUntilDue)} days overdue</span>
                                </div>
                              ) : (
                                <div className="text-sm text-muted-foreground">
                                  {daysUntilDue === 0 ? 'Due today' : `${daysUntilDue} days left`}
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </TabsContent>

                <TabsContent value="completed" className="space-y-4">
                  {currentAssignments?.completed.map((assignment) => (
                    <Card key={assignment.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{assignment.title}</h3>
                              <CheckCircle size={20} className="text-green-600" />
                              {assignment.grade && (
                                <Badge className={getGradeColor(assignment.grade)}>
                                  Grade: {assignment.grade}
                                </Badge>
                              )}
                            </div>
                            
                            <div className="space-y-2 text-muted-foreground">
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                  <BookOpen size={16} />
                                  <span>{assignment.subject}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <User size={16} />
                                  <span>{assignment.teacher}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                  <Calendar size={16} />
                                  <span>Due: {assignment.dueDate}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock size={16} />
                                  <span>Submitted: {assignment.submittedDate}</span>
                                </div>
                              </div>
                              
                              {assignment.feedback && (
                                <div className="mt-3 p-3 bg-muted rounded-lg">
                                  <p className="text-sm font-medium text-foreground mb-1">Teacher Feedback:</p>
                                  <p className="text-sm">{assignment.feedback}</p>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end gap-2">
                            <Badge className={getStatusColor(assignment.status)}>
                              {assignment.status}
                            </Badge>
                            {assignment.submittedDate && assignment.dueDate && (
                              <div className="text-sm text-muted-foreground">
                                {new Date(assignment.submittedDate) <= new Date(assignment.dueDate) 
                                  ? 'On time' 
                                  : 'Late submission'
                                }
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentAssignments;