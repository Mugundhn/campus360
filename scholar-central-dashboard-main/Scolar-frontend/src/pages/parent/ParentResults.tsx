import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Trophy, TrendingUp, TrendingDown, User, Calendar } from 'lucide-react';

const ParentResults = () => {
  const [selectedChild, setSelectedChild] = useState('alex');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const results = {
    alex: {
      overall: {
        percentage: 85.5,
        grade: 'A',
        rank: 5,
        totalStudents: 45
      },
      subjects: [
        { name: 'Mathematics', marks: 92, total: 100, grade: 'A+', trend: 'up' },
        { name: 'Physics', marks: 88, total: 100, grade: 'A', trend: 'up' },
        { name: 'Chemistry', marks: 85, total: 100, grade: 'A', trend: 'same' },
        { name: 'Biology', marks: 90, total: 100, grade: 'A+', trend: 'up' },
        { name: 'English', marks: 78, total: 100, grade: 'B+', trend: 'down' },
        { name: 'History', marks: 82, total: 100, grade: 'A-', trend: 'up' }
      ],
      examHistory: [
        {
          exam: 'Mid-term Exam',
          date: '2024-01-15',
          percentage: 85.5,
          grade: 'A',
          rank: 5
        },
        {
          exam: 'Unit Test 3',
          date: '2023-12-20',
          percentage: 82.3,
          grade: 'A-',
          rank: 7
        },
        {
          exam: 'Unit Test 2',
          date: '2023-11-25',
          percentage: 88.1,
          grade: 'A+',
          rank: 3
        }
      ]
    }
  };

  const currentChild = children.find(child => child.id === selectedChild);
  const currentResults = results[selectedChild as keyof typeof results];

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': return 'bg-green-100 text-green-800';
      case 'A': return 'bg-blue-100 text-blue-800';
      case 'A-': return 'bg-blue-100 text-blue-700';
      case 'B+': return 'bg-yellow-100 text-yellow-800';
      case 'B': return 'bg-orange-100 text-orange-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp size={16} className="text-green-600" />;
      case 'down': return <TrendingDown size={16} className="text-red-600" />;
      default: return <div className="w-4 h-4" />;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <ParentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Results</h1>
                <p className="text-muted-foreground">View your child's academic performance</p>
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

              {/* Overall Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy size={20} />
                    Overall Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-1">
                        {currentResults?.overall.percentage}%
                      </div>
                      <p className="text-muted-foreground">Overall Score</p>
                    </div>
                    <div className="text-center">
                      <div className="mb-2">
                        <Badge className={getGradeColor(currentResults?.overall.grade || '')}>
                          Grade {currentResults?.overall.grade}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground">Current Grade</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-1">
                        #{currentResults?.overall.rank}
                      </div>
                      <p className="text-muted-foreground">Class Rank</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-1">
                        {currentResults?.overall.totalStudents}
                      </div>
                      <p className="text-muted-foreground">Total Students</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="subjects" className="w-full">
                <TabsList>
                  <TabsTrigger value="subjects">Subject-wise Results</TabsTrigger>
                  <TabsTrigger value="history">Exam History</TabsTrigger>
                </TabsList>

                <TabsContent value="subjects" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Subject Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        {currentResults?.subjects.map((subject, index) => {
                          const percentage = (subject.marks / subject.total) * 100;
                          return (
                            <div key={index} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="font-medium">{subject.name}</span>
                                  {getTrendIcon(subject.trend)}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium">
                                    {subject.marks}/{subject.total}
                                  </span>
                                  <Badge className={getGradeColor(subject.grade)}>
                                    {subject.grade}
                                  </Badge>
                                </div>
                              </div>
                              <Progress value={percentage} className="h-2" />
                              <p className="text-sm text-muted-foreground text-right">
                                {percentage.toFixed(1)}%
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="history" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar size={20} />
                        Exam History
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {currentResults?.examHistory.map((exam, index) => (
                          <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                            <div>
                              <h3 className="font-semibold">{exam.exam}</h3>
                              <p className="text-sm text-muted-foreground">{exam.date}</p>
                            </div>
                            <div className="text-right space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{exam.percentage}%</span>
                                <Badge className={getGradeColor(exam.grade)}>
                                  {exam.grade}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                Rank: #{exam.rank}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentResults;