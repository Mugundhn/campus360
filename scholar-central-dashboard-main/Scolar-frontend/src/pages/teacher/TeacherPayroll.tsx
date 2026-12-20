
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DollarSign, Download, Eye, Search, Calendar, TrendingUp, FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const TeacherPayroll = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMonth, setFilterMonth] = useState("all");
  const [filterYear, setFilterYear] = useState("2025");

  const payrollData = [
    {
      id: 1,
      month: "May 2025",
      basicSalary: 5000,
      allowances: 800,
      overtime: 200,
      deductions: 450,
      netSalary: 5550,
      status: "Paid",
      payDate: "2025-05-30",
      payslipUrl: "/payslips/may-2025.pdf"
    },
    {
      id: 2,
      month: "April 2025",
      basicSalary: 5000,
      allowances: 750,
      overtime: 150,
      deductions: 400,
      netSalary: 5500,
      status: "Paid",
      payDate: "2025-04-30",
      payslipUrl: "/payslips/april-2025.pdf"
    },
    {
      id: 3,
      month: "March 2025",
      basicSalary: 5000,
      allowances: 850,
      overtime: 300,
      deductions: 425,
      netSalary: 5725,
      status: "Paid",
      payDate: "2025-03-31",
      payslipUrl: "/payslips/march-2025.pdf"
    },
    {
      id: 4,
      month: "February 2025",
      basicSalary: 5000,
      allowances: 700,
      overtime: 100,
      deductions: 380,
      netSalary: 5420,
      status: "Paid",
      payDate: "2025-02-28",
      payslipUrl: "/payslips/february-2025.pdf"
    }
  ];

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const years = ["2025", "2024", "2023"];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid": return "bg-green-100 text-green-800";
      case "Pending": return "bg-yellow-100 text-yellow-800";
      case "Processing": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredPayroll = payrollData.filter(record => {
    const matchesSearch = record.month.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = filterMonth === "all" || record.month.toLowerCase().includes(filterMonth.toLowerCase());
    const matchesYear = record.month.includes(filterYear);
    return matchesSearch && matchesMonth && matchesYear;
  });

  const handleViewPayslip = (month: string, payslipUrl: string) => {
    toast({
      title: "Opening Payslip",
      description: `Viewing payslip for ${month}`,
    });
  };

  const handleDownloadPayslip = (month: string, payslipUrl: string) => {
    toast({
      title: "Payslip Downloaded",
      description: `Payslip for ${month} has been downloaded.`,
    });
  };

  const handleDownloadTaxDocument = () => {
    toast({
      title: "Tax Document Downloaded",
      description: "Annual tax document has been downloaded.",
    });
  };

  const currentYearTotal = payrollData
    .filter(record => record.month.includes(filterYear))
    .reduce((sum, record) => sum + record.netSalary, 0);

  const averageMonthlySalary = currentYearTotal / payrollData.filter(record => record.month.includes(filterYear)).length;

  const currentMonthRecord = payrollData[0];
  const lastMonthRecord = payrollData[1];
  const salaryChange = currentMonthRecord ? currentMonthRecord.netSalary - (lastMonthRecord?.netSalary || 0) : 0;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <TeacherSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="My Payroll" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Payroll Information</h1>
              <p className="text-gray-500">View your salary history and download payslips</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Current Month</p>
                      <p className="text-xl font-semibold">${currentMonthRecord?.netSalary || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Average Monthly</p>
                      <p className="text-xl font-semibold">${averageMonthlySalary.toFixed(0)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">YTD Total</p>
                      <p className="text-xl font-semibold">${currentYearTotal}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      salaryChange >= 0 ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <TrendingUp className={`h-5 w-5 ${
                        salaryChange >= 0 ? 'text-green-600' : 'text-red-600'
                      }`} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Monthly Change</p>
                      <p className={`text-xl font-semibold ${
                        salaryChange >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {salaryChange >= 0 ? '+' : ''}${salaryChange}
                      </p>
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
                    placeholder="Search payroll records..."
                    className="pl-8 w-full md:w-[250px]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={filterMonth} onValueChange={setFilterMonth}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    {months.map(month => (
                      <SelectItem key={month} value={month}>{month}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterYear} onValueChange={setFilterYear}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map(year => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button onClick={handleDownloadTaxDocument} className="gap-2">
                <Download className="h-4 w-4" />
                Download Tax Document
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Salary History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead>Basic Salary</TableHead>
                        <TableHead>Allowances</TableHead>
                        <TableHead>Overtime</TableHead>
                        <TableHead>Deductions</TableHead>
                        <TableHead>Net Salary</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Pay Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPayroll.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">{record.month}</TableCell>
                          <TableCell>${record.basicSalary}</TableCell>
                          <TableCell>${record.allowances}</TableCell>
                          <TableCell>${record.overtime}</TableCell>
                          <TableCell>${record.deductions}</TableCell>
                          <TableCell className="font-semibold">${record.netSalary}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(record.status)}>
                              {record.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{record.payDate}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleViewPayslip(record.month, record.payslipUrl)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDownloadPayslip(record.month, record.payslipUrl)}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Salary Breakdown - Current Month</CardTitle>
                </CardHeader>
                <CardContent>
                  {currentMonthRecord && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                        <span className="font-medium">Basic Salary</span>
                        <span className="font-semibold text-green-600">${currentMonthRecord.basicSalary}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                        <span className="font-medium">Allowances</span>
                        <span className="font-semibold text-blue-600">+${currentMonthRecord.allowances}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                        <span className="font-medium">Overtime</span>
                        <span className="font-semibold text-purple-600">+${currentMonthRecord.overtime}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                        <span className="font-medium">Deductions</span>
                        <span className="font-semibold text-red-600">-${currentMonthRecord.deductions}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-100 rounded-lg border-2 border-gray-300">
                        <span className="font-bold">Net Salary</span>
                        <span className="font-bold text-lg">${currentMonthRecord.netSalary}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => handleViewPayslip(currentMonthRecord?.month || "", currentMonthRecord?.payslipUrl || "")}
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      View Latest Payslip
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => handleDownloadPayslip(currentMonthRecord?.month || "", currentMonthRecord?.payslipUrl || "")}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Latest Payslip
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={handleDownloadTaxDocument}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Tax Documents
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => toast({ title: "Contact HR", description: "HR contact information sent to your email." })}
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Contact HR
                    </Button>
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

export default TeacherPayroll;
