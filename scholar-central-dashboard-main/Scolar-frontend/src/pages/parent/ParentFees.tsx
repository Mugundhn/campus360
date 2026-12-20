import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import ParentSidebar from '../../components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Download, Calendar, CheckCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

const ParentFees = () => {
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const feeStructure = [
    { 
      id: 1, 
      type: "Tuition Fee", 
      amount: 1500, 
      dueDate: "2025-05-30", 
      status: "Due", 
      description: "Monthly tuition fee for May 2025",
      student: "Emma Smith"
    },
    { 
      id: 2, 
      type: "Lab Fee", 
      amount: 200, 
      dueDate: "2025-05-15", 
      status: "Paid", 
      description: "Science laboratory fee for Q2",
      student: "Emma Smith",
      paidDate: "2025-05-10"
    },
    { 
      id: 3, 
      type: "Library Fee", 
      amount: 50, 
      dueDate: "2025-04-30", 
      status: "Paid", 
      description: "Library maintenance fee",
      student: "Emma Smith",
      paidDate: "2025-04-25"
    },
    { 
      id: 4, 
      type: "Sports Fee", 
      amount: 100, 
      dueDate: "2025-06-15", 
      status: "Upcoming", 
      description: "Sports activities and equipment fee",
      student: "Emma Smith"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid": return "bg-green-100 text-green-800";
      case "Due": return "bg-red-100 text-red-800";
      case "Upcoming": return "bg-blue-100 text-blue-800";
      case "Overdue": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handlePayment = (fee: any) => {
    toast({
      title: "Payment Successful",
      description: `${fee.type} of $${fee.amount} has been paid successfully.`,
    });
  };

  const totalDue = feeStructure.filter(f => f.status === "Due").reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = feeStructure.filter(f => f.status === "Paid").reduce((sum, f) => sum + f.amount, 0);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <ParentSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Fee Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Fee Management</h1>
              <p className="text-gray-500">Manage payments and view fee history</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Due</p>
                      <p className="text-xl font-semibold text-red-600">${totalDue}</p>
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
                      <p className="text-sm text-gray-500">Total Paid</p>
                      <p className="text-xl font-semibold text-green-600">${totalPaid}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Next Due</p>
                      <p className="text-xl font-semibold text-blue-600">May 30</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Fee Structure & Payments</span>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download Statement
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fee Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {feeStructure.map((fee) => (
                        <TableRow key={fee.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{fee.type}</p>
                              <p className="text-sm text-gray-500">{fee.description}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">${fee.amount}</TableCell>
                          <TableCell>{fee.dueDate}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(fee.status)}>
                              {fee.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {fee.status === "Due" && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handlePayment(fee)}
                                >
                                  Pay Now
                                </Button>
                              )}
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm">
                                    Details
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>{fee.type} Details</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <p><strong>Student:</strong> {fee.student}</p>
                                      <p><strong>Fee Type:</strong> {fee.type}</p>
                                      <p><strong>Amount:</strong> ${fee.amount}</p>
                                      <p><strong>Due Date:</strong> {fee.dueDate}</p>
                                      <p><strong>Status:</strong> 
                                        <Badge className={`ml-2 ${getStatusColor(fee.status)}`}>
                                          {fee.status}
                                        </Badge>
                                      </p>
                                      {fee.paidDate && (
                                        <p><strong>Paid Date:</strong> {fee.paidDate}</p>
                                      )}
                                    </div>
                                    <div>
                                      <p><strong>Description:</strong></p>
                                      <p className="text-gray-600">{fee.description}</p>
                                    </div>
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

export default ParentFees;