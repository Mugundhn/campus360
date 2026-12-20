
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
import { TrendingUp, TrendingDown, Users, BookOpen, Star, Award, Download, Eye } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const TeacherPerformance = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("current-semester");
  const [selectedClass, setSelectedClass] = useState("all");

  const performanceData = {
    studentResults: [
      {
        class: "Grade 10A",
        totalStudents: 32,
        averageScore: 78.5,
        passRate: 87.5,
        topPerformers: 8,
        improvement: "+5.2%"
      },
      {
        class: "Grade 10B",
        totalStudents: 31,
        averageScore: 75.2,
        passRate: 83.9,
        topPerformers: 6,
        improvement: "+3.1%"
      },
      {
        class: "Grade 11A",
        totalStudents: 29,
        averageScore: 82.1,
        passRate: 93.1,
        topPerformers: 9,
        improvement: "+7.3%"
      },
      {
        class: "Grade 11B",
        totalStudents: 30,
        averageScore: 79.8,
        passRate: 90.0,
        topPerformers: 7,
        improvement: "+4.8%"
      }
    ],
    teachingMetrics: {
      overallRating: 4.7,
      studentSatisfaction: 91,
      classPunctuality: 98,
      assignmentCompletion: 94,
      parentFeedback: 4.6,
      totalStudentsTaught: 122
    },
    achievements: [
      {
        title: "Excellence in Teaching Award",
        date: "2025-03-15",
        description: "Recognized for outstanding mathematics instruction",
        type: "Award"
      },
      {
        title: "Best Student Results",
        date: "2025-02-20",
        description: "Highest pass rate in Grade 11 mathematics",
        type: "Achievement"
      },
      {
        title: "Parent Appreciation",
        date: "2025-01-10",
        description: "Received 95% positive feedback from parents",
        type: "Recognition"
      }
    ]
  };

  const classPeriods = [
    { value: "current-semester", label: "Current Semester" },
    { value: "last-semester", label: "Last Semester" },
    { value: "academic-year", label: "Academic Year" },
    { value: "last-year", label: "Last Academic Year" }
  ];

  const classes = [
    { value: "all", label: "All Classes" },
    { value: "10A", label: "Grade 10A" },
    { value: "10B", label: "Grade 10B" },
    { value: "11A", label: "Grade 11A" },
    { value: "11B", label: "Grade 11B" }
  ];

  const getImprovementColor = (improvement: string) => {
    return improvement.startsWith('+') ? 'text-green-600' : 'text-red-600';
  };

  const getImprovementIcon = (improvement: string) => {
    return improvement.startsWith('+') ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />;
  };

  const handleDownloadReport = () => {
    toast({
      title: "Performance Report Downloaded",
      description: "Your detailed performance report has been downloaded as PDF.",
    });
  };

  const handleViewDetailedAnalysis = (className: string) => {
    toast({
      title: "Detailed Analysis",
      description: `Viewing detailed analysis for ${className}`,
    });
  };

  const overallAverage = performanceData.studentResults.reduce((sum, cls) => sum + cls.averageScore, 0) / performanceData.studentResults.length;
  const overallPassRate = performanceData.studentResults.reduce((sum, cls) => sum + cls.passRate, 0) / performanceData.studentResults.length;
  const totalTopPerformers = performanceData.studentResults.reduce((sum, cls) => sum + cls.topPerformers, 0);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Performance Analytics" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Performance Dashboard</h1>
              <p className="text-gray-500">Track your teaching performance and student results</p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    {classPeriods.map(period => (
                      <SelectItem key={period.value} value={period.value}>
                        {period.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.value} value={cls.value}>
                        {cls.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleDownloadReport} className="gap-2">
                <Download className="h-4 w-4" />
                Download Report
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Overall Average</p>
                      <p className="text-xl font-semibold">{overallAverage.toFixed(1)}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Pass Rate</p>
                      <p className="text-xl font-semibold text-green-600">{overallPassRate.toFixed(1)}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Star className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Top Performers</p>
                      <p className="text-xl font-semibold text-purple-600">{totalTopPerformers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Students</p>
                      <p className="text-xl font-semibold text-orange-600">{performanceData.teachingMetrics.totalStudentsTaught}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Class Performance Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Class</TableHead>
                          <TableHead>Students</TableHead>
                          <TableHead>Avg Score</TableHead>
                          <TableHead>Pass Rate</TableHead>
                          <TableHead>Top Performers</TableHead>
                          <TableHead>Improvement</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {performanceData.studentResults.map((classData) => (
                          <TableRow key={classData.class}>
                            <TableCell className="font-medium">{classData.class}</TableCell>
                            <TableCell>{classData.totalStudents}</TableCell>
                            <TableCell>
                              <span className="font-semibold">{classData.averageScore}%</span>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-green-100 text-green-800">
                                {classData.passRate}%
                              </Badge>
                            </TableCell>
                            <TableCell>{classData.topPerformers}</TableCell>
                            <TableCell>
                              <div className={`flex items-center gap-1 ${getImprovementColor(classData.improvement)}`}>
                                {getImprovementIcon(classData.improvement)}
                                <span className="font-medium">{classData.improvement}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleViewDetailedAnalysis(classData.class)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Teaching Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium">Overall Rating</p>
                        <p className="text-sm text-gray-600">Student Feedback</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-semibold text-blue-600">
                          {performanceData.teachingMetrics.overallRating}/5.0
                        </p>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${
                                i < Math.floor(performanceData.teachingMetrics.overallRating) 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300'
                              }`} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium">Student Satisfaction</p>
                        <p className="text-sm text-gray-600">Course Feedback</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-semibold text-green-600">
                          {performanceData.teachingMetrics.studentSatisfaction}%
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                      <div>
                        <p className="font-medium">Punctuality</p>
                        <p className="text-sm text-gray-600">Class Attendance</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-semibold text-purple-600">
                          {performanceData.teachingMetrics.classPunctuality}%
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <div>
                        <p className="font-medium">Assignment Rate</p>
                        <p className="text-sm text-gray-600">Student Completion</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-semibold text-orange-600">
                          {performanceData.teachingMetrics.assignmentCompletion}%
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
                      <div>
                        <p className="font-medium">Parent Feedback</p>
                        <p className="text-sm text-gray-600">Communication Rating</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-semibold text-pink-600">
                          {performanceData.teachingMetrics.parentFeedback}/5.0
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Achievements & Recognition</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {performanceData.achievements.map((achievement, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-purple-50">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <Award className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{achievement.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                          <div className="flex items-center justify-between mt-2">
                            <Badge variant="outline" className="text-xs">
                              {achievement.type}
                            </Badge>
                            <span className="text-xs text-gray-500">{achievement.date}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Student Results Trend</span>
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendingUp className="h-4 w-4" />
                          <span className="font-semibold">+5.2%</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Consistent improvement across all classes this semester
                      </p>
                    </div>
                    
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Student Engagement</span>
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendingUp className="h-4 w-4" />
                          <span className="font-semibold">+8.1%</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Higher participation in class activities and discussions
                      </p>
                    </div>
                    
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Assignment Quality</span>
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendingUp className="h-4 w-4" />
                          <span className="font-semibold">+3.7%</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Improved quality of submitted assignments
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Goals & Targets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Pass Rate Target</span>
                        <span className="text-sm font-semibold">88.3% / 90%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: "88.3%" }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">1.7% to reach target</p>
                    </div>
                    
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Student Satisfaction</span>
                        <span className="text-sm font-semibold">91% / 95%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: "91%" }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">4% to reach target</p>
                    </div>
                    
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Class Average</span>
                        <span className="text-sm font-semibold">78.9% / 80%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full" 
                          style={{ width: "78.9%" }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">1.1% to reach target</p>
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

export default TeacherPerformance;
