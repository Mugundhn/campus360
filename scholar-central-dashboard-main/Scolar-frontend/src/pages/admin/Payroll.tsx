
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, Filter, Download, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";

const Payroll = () => {
  // Sample data for demonstration
  const payrollData = [
    { id: 1, employee: "John Doe", employeeId: "EMP001", position: "Teacher", department: "Science", salary: "$3,500", status: "Paid", date: "01/05/2025" },
    { id: 2, employee: "Jane Smith", employeeId: "EMP002", position: "Teacher", department: "Mathematics", salary: "$3,600", status: "Paid", date: "01/05/2025" },
    { id: 3, employee: "Robert Johnson", employeeId: "EMP003", position: "Administrator", department: "Administration", salary: "$4,200", status: "Paid", date: "01/05/2025" },
    { id: 4, employee: "Mary Williams", employeeId: "EMP004", position: "Teacher", department: "English", salary: "$3,550", status: "Paid", date: "01/05/2025" },
    { id: 5, employee: "James Brown", employeeId: "EMP005", position: "Librarian", department: "Library", salary: "$3,200", status: "Pending", date: "01/05/2025" },
    { id: 6, employee: "Patricia Davis", employeeId: "EMP006", position: "Teacher", department: "History", salary: "$3,500", status: "Paid", date: "01/05/2025" },
    { id: 7, employee: "Michael Miller", employeeId: "EMP007", position: "Teacher", department: "Physical Education", salary: "$3,400", status: "Pending", date: "01/05/2025" },
    { id: 8, employee: "Linda Wilson", employeeId: "EMP008", position: "Counselor", department: "Guidance", salary: "$3,800", status: "Paid", date: "01/05/2025" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Payroll Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Payroll Management</h1>
              <p className="text-gray-500">Manage staff salaries, bonuses, and payment history</p>
            </div>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    type="search"
                    placeholder="Search employees..."
                    className="pl-8 w-full md:w-[300px]" 
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={() => {
                    const csvContent = payrollData.map(p => 
                      `${p.employee},${p.employeeId},${p.position},${p.department},${p.salary},${p.status},${p.date}`
                    ).join('\n');
                    
                    const blob = new Blob([`Employee,ID,Position,Department,Salary,Status,Date\n${csvContent}`], 
                      { type: 'text/csv' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'payroll_data.csv';
                    a.click();
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
                <Button
                  onClick={() => {
                    // Add new payroll logic here
                    alert('New Payroll feature will be implemented');
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Payroll
                </Button>
              </div>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>May 2025 Payroll</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>ID</TableHead>
                        <TableHead>Position</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Salary</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Payment Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payrollData.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="font-medium">{row.employee}</TableCell>
                          <TableCell>{row.employeeId}</TableCell>
                          <TableCell>{row.position}</TableCell>
                          <TableCell>{row.department}</TableCell>
                          <TableCell>{row.salary}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              row.status === 'Paid' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {row.status}
                            </span>
                          </TableCell>
                          <TableCell>{row.date}</TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                alert(`Viewing details for ${row.employee}`);
                              }}
                            >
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
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Payroll;
