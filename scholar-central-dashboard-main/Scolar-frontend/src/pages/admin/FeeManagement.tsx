
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Download, Filter, Plus, Search, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const FeeManagement = () => {
  const [transactions, setTransactions] = useState([
    { id: 1, student: "Michael Brown", class: "Grade 10A", feeType: "Tuition Fee", amount: 1200.00, status: "Paid", date: "2025-05-10" },
    { id: 2, student: "Jennifer Garcia", class: "Grade 9C", feeType: "Library Fee", amount: 150.00, status: "Paid", date: "2025-05-09" },
    { id: 3, student: "William Johnson", class: "Grade 11B", feeType: "Tuition Fee", amount: 1200.00, status: "Pending", date: "2025-05-15" },
    { id: 4, student: "Emily Clark", class: "Grade 8A", feeType: "Transport Fee", amount: 350.00, status: "Overdue", date: "2025-05-01" },
    { id: 5, student: "Robert Smith", class: "Grade 12A", feeType: "Laboratory Fee", amount: 200.00, status: "Paid", date: "2025-05-08" },
    { id: 6, student: "Sophie Davis", class: "Grade 10C", feeType: "Tuition Fee", amount: 1200.00, status: "Pending", date: "2025-05-15" },
    { id: 7, student: "James Wilson", class: "Grade 9B", feeType: "Sports Fee", amount: 175.00, status: "Paid", date: "2025-05-07" },
  ]);
  
  const [isCreateFeeOpen, setIsCreateFeeOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const handleCreateFee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newFee = {
      id: transactions.length + 1,
      student: formData.get('student') as string,
      class: formData.get('class') as string,
      feeType: formData.get('feeType') as string,
      amount: parseFloat(formData.get('amount') as string),
      status: "Pending",
      date: new Date().toISOString().split('T')[0]
    };
    setTransactions([...transactions, newFee]);
    setIsCreateFeeOpen(false);
    toast({
      title: "Fee Created",
      description: `Fee for ${newFee.student} has been created.`,
    });
  };

  const handleExport = () => {
    const csvContent = transactions.map(t => 
      `${t.student},${t.class},${t.feeType},${t.amount},${t.status},${t.date}`
    ).join('\n');
    
    const blob = new Blob([`Student,Class,Fee Type,Amount,Status,Date\n${csvContent}`], 
      { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fee_transactions.csv';
    a.click();
    
    toast({
      title: "Export Complete",
      description: "Fee transactions have been exported to CSV.",
    });
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.student.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.feeType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || transaction.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Fee Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Fee Management</h1>
                <p className="text-gray-500">Manage student fees and payment records</p>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search transactions..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="flex items-center gap-2" onClick={handleExport}>
                  <Download size={16} />
                  <span>Export</span>
                </Button>
                <Dialog open={isCreateFeeOpen} onOpenChange={setIsCreateFeeOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus size={16} />
                      <span>Create Fee</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Fee</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateFee} className="space-y-4">
                      <div>
                        <Label htmlFor="student">Student Name</Label>
                        <Input id="student" name="student" required />
                      </div>
                      <div>
                        <Label htmlFor="class">Class</Label>
                        <Input id="class" name="class" required />
                      </div>
                      <div>
                        <Label htmlFor="feeType">Fee Type</Label>
                        <Select name="feeType" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Select fee type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Tuition Fee">Tuition Fee</SelectItem>
                            <SelectItem value="Library Fee">Library Fee</SelectItem>
                            <SelectItem value="Transport Fee">Transport Fee</SelectItem>
                            <SelectItem value="Laboratory Fee">Laboratory Fee</SelectItem>
                            <SelectItem value="Sports Fee">Sports Fee</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="amount">Amount</Label>
                        <Input id="amount" name="amount" type="number" step="0.01" required />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsCreateFeeOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Create Fee</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Collected</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$42,350.00</div>
                  <p className="text-xs text-muted-foreground">+12.5% from last month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$15,245.00</div>
                  <p className="text-xs text-muted-foreground">24 students with pending fees</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Overdue Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$5,825.00</div>
                  <p className="text-xs text-red-500">8 students with overdue fees</p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard size={18} />
                  Recent Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Fee Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-medium">{transaction.student}</TableCell>
                        <TableCell>{transaction.class}</TableCell>
                        <TableCell>{transaction.feeType}</TableCell>
                        <TableCell>${transaction.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            transaction.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                            transaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-red-100 text-red-800'
                          }`}>
                            {transaction.status}
                          </span>
                        </TableCell>
                        <TableCell>{transaction.date}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedTransaction(transaction);
                              setIsDetailsOpen(true);
                            }}
                          >
                            <Eye size={14} className="mr-1" />
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Transaction Details</DialogTitle>
                </DialogHeader>
                {selectedTransaction && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Student</Label>
                        <p className="text-sm">{selectedTransaction.student}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Class</Label>
                        <p className="text-sm">{selectedTransaction.class}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Fee Type</Label>
                        <p className="text-sm">{selectedTransaction.feeType}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Amount</Label>
                        <p className="text-sm font-bold">${selectedTransaction.amount.toFixed(2)}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Status</Label>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          selectedTransaction.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                          selectedTransaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}>
                          {selectedTransaction.status}
                        </span>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Date</Label>
                        <p className="text-sm">{selectedTransaction.date}</p>
                      </div>
                    </div>
                    {selectedTransaction.status === 'Pending' && (
                      <div className="flex gap-2 pt-4">
                        <Button 
                          size="sm"
                          onClick={() => {
                            setTransactions(transactions.map(t => 
                              t.id === selectedTransaction.id ? { ...t, status: 'Paid' } : t
                            ));
                            setIsDetailsOpen(false);
                            toast({
                              title: "Payment Recorded",
                              description: "Fee payment has been marked as paid.",
                            });
                          }}
                        >
                          Mark as Paid
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setTransactions(transactions.map(t => 
                              t.id === selectedTransaction.id ? { ...t, status: 'Overdue' } : t
                            ));
                            setIsDetailsOpen(false);
                            toast({
                              title: "Status Updated",
                              description: "Fee has been marked as overdue.",
                            });
                          }}
                        >
                          Mark as Overdue
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default FeeManagement;
