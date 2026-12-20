
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, Filter, Plus, BookOpen, Clock, Users, Eye, Edit, ArrowLeft, Calendar, TrendingUp, AlertTriangle, QrCode, History, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

// Form Components
const NewBorrowingForm = ({ onSubmit, books }) => {
  const [formData, setFormData] = useState({
    student: '',
    studentId: '',
    class: '',
    book: '',
    bookId: '',
    dueDate: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.student && formData.book && formData.dueDate) {
      onSubmit(formData);
      setFormData({ student: '', studentId: '', class: '', book: '', bookId: '', dueDate: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="student">Student Name</Label>
        <Input
          id="student"
          value={formData.student}
          onChange={(e) => setFormData({ ...formData, student: e.target.value })}
          placeholder="Enter student name"
          required
        />
      </div>
      <div>
        <Label htmlFor="studentId">Student ID</Label>
        <Input
          id="studentId"
          value={formData.studentId}
          onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          placeholder="Enter student ID"
          required
        />
      </div>
      <div>
        <Label htmlFor="class">Class</Label>
        <Input
          id="class"
          value={formData.class}
          onChange={(e) => setFormData({ ...formData, class: e.target.value })}
          placeholder="Enter class"
          required
        />
      </div>
      <div>
        <Label htmlFor="book">Select Book</Label>
        <Select onValueChange={(value) => {
          const selectedBook = books.find(book => book.id === parseInt(value));
          if (selectedBook) {
            setFormData({ 
              ...formData, 
              book: selectedBook.title, 
              bookId: selectedBook.id 
            });
          }
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Select a book" />
          </SelectTrigger>
          <SelectContent>
            {books.filter(book => book.available > 0).map((book) => (
              <SelectItem key={book.id} value={book.id.toString()}>
                {book.title} ({book.available} available)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="dueDate">Due Date</Label>
        <Input
          id="dueDate"
          type="date"
          value={formData.dueDate}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          required
        />
      </div>
      <Button type="submit" className="w-full">Issue Book</Button>
    </form>
  );
};

const LibraryManagement = () => {
  const { toast } = useToast();
  const [books, setBooks] = useState([
    { id: 1, title: "The Mathematics of Physics", author: "Robert Johnson", category: "Science", isbn: "978-1234567890", available: 3, total: 5 },
    { id: 2, title: "Advanced English Grammar", author: "Emily Davis", category: "Language", isbn: "978-2345678901", available: 2, total: 4 },
    { id: 3, title: "World History: Ancient Civilizations", author: "Michael Smith", category: "History", isbn: "978-3456789012", available: 0, total: 3 },
    { id: 4, title: "Introduction to Computer Science", author: "Sarah Wilson", category: "Technology", isbn: "978-4567890123", available: 5, total: 5 },
    { id: 5, title: "Biology: The Study of Life", author: "James Thompson", category: "Science", isbn: "978-5678901234", available: 1, total: 2 },
    { id: 6, title: "Economic Principles", author: "Patricia Garcia", category: "Economics", isbn: "978-6789012345", available: 3, total: 3 },
    { id: 7, title: "Chemistry Lab Manual", author: "Thomas Lee", category: "Science", isbn: "978-7890123456", available: 4, total: 6 },
    { id: 8, title: "Art Through the Ages", author: "Laura Martinez", category: "Art", isbn: "978-8901234567", available: 2, total: 2 },
  ]);

  const [borrowings, setBorrowings] = useState([
    { id: 1, student: "John Smith", studentId: "STU001", class: "10A", book: "The Mathematics of Physics", bookId: 1, borrowDate: "01/05/2025", dueDate: "15/05/2025", status: "active" },
    { id: 2, student: "Mary Johnson", studentId: "STU002", class: "11B", book: "Advanced English Grammar", bookId: 2, borrowDate: "02/05/2025", dueDate: "16/05/2025", status: "active" },
    { id: 3, student: "Robert Wilson", studentId: "STU003", class: "12A", book: "World History: Ancient Civilizations", bookId: 3, borrowDate: "29/04/2025", dueDate: "13/05/2025", status: "overdue" },
    { id: 4, student: "Sarah Brown", studentId: "STU004", class: "9C", book: "Biology: The Study of Life", bookId: 5, borrowDate: "03/05/2025", dueDate: "17/05/2025", status: "active" },
    { id: 5, student: "James Davis", studentId: "STU005", class: "11A", book: "Introduction to Computer Science", bookId: 4, borrowDate: "30/04/2025", dueDate: "14/05/2025", status: "active" },
  ]);

  const [libraryUsers, setLibraryUsers] = useState([
    { id: 1, name: "John Smith", studentId: "STU001", class: "10A", email: "john.smith@school.edu", phone: "+1234567890", booksIssued: 2, status: "active" },
    { id: 2, name: "Mary Johnson", studentId: "STU002", class: "11B", email: "mary.johnson@school.edu", phone: "+1234567891", booksIssued: 1, status: "active" },
    { id: 3, name: "Robert Wilson", studentId: "STU003", class: "12A", email: "robert.wilson@school.edu", phone: "+1234567892", booksIssued: 1, status: "blocked" },
    { id: 4, name: "Sarah Brown", studentId: "STU004", class: "9C", email: "sarah.brown@school.edu", phone: "+1234567893", booksIssued: 1, status: "active" },
    { id: 5, name: "James Davis", studentId: "STU005", class: "11A", email: "james.davis@school.edu", phone: "+1234567894", booksIssued: 1, status: "active" },
  ]);

  const [qrEntries, setQrEntries] = useState([
    { id: 1, userId: "STU001", userName: "John Smith", entryTime: "09:15 AM", entryDate: "01/08/2025", purpose: "Study", status: "active" },
    { id: 2, userId: "STU002", userName: "Mary Johnson", entryTime: "10:30 AM", entryDate: "01/08/2025", purpose: "Research", status: "active" },
    { id: 3, userId: "STU003", userName: "Robert Wilson", entryTime: "02:45 PM", entryDate: "31/07/2025", purpose: "Reading", status: "completed" },
  ]);

  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isNewBorrowingOpen, setIsNewBorrowingOpen] = useState(false);
  const [isBookDetailsOpen, setIsBookDetailsOpen] = useState(false);
  const [isBorrowingDetailsOpen, setIsBorrowingDetailsOpen] = useState(false);
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isEditBookOpen, setIsEditBookOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false);
  const [isQRGenerateOpen, setIsQRGenerateOpen] = useState(false);
  const [isQRHistoryOpen, setIsQRHistoryOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Helper functions
  const handleNewBorrowing = (formData) => {
    const newBorrowing = {
      id: borrowings.length + 1,
      student: formData.student,
      studentId: formData.studentId,
      class: formData.class,
      book: formData.book,
      bookId: formData.bookId,
      borrowDate: new Date().toLocaleDateString('en-GB'),
      dueDate: formData.dueDate,
      status: "active"
    };
    setBorrowings([...borrowings, newBorrowing]);
    
    // Update book availability
    setBooks(books.map(book => 
      book.id === formData.bookId 
        ? { ...book, available: book.available - 1 }
        : book
    ));
    
    setIsNewBorrowingOpen(false);
    toast({
      title: "Book issued successfully",
      description: `${formData.book} issued to ${formData.student}`,
    });
  };

  const handleReturnBook = (borrowingId) => {
    const borrowing = borrowings.find(b => b.id === borrowingId);
    if (borrowing) {
      setBorrowings(borrowings.filter(b => b.id !== borrowingId));
      
      // Update book availability
      setBooks(books.map(book => 
        book.id === borrowing.bookId 
          ? { ...book, available: book.available + 1 }
          : book
      ));
      
      toast({
        title: "Book returned successfully",
        description: `${borrowing.book} returned by ${borrowing.student}`,
      });
    }
  };

  const handleAddBook = (bookData) => {
    const newBook = {
      id: books.length + 1,
      title: bookData.title,
      author: bookData.author,
      category: bookData.category,
      isbn: bookData.isbn,
      available: parseInt(bookData.total),
      total: parseInt(bookData.total)
    };
    setBooks([...books, newBook]);
    setIsAddBookOpen(false);
    toast({
      title: "Book added successfully",
      description: `${bookData.title} has been added to the library`,
    });
  };

  const handleEditBook = (bookData) => {
    setBooks(books.map(book => 
      book.id === selectedBook.id 
        ? { ...book, ...bookData, available: parseInt(bookData.available), total: parseInt(bookData.total) }
        : book
    ));
    setIsEditBookOpen(false);
    setSelectedBook(null);
    toast({
      title: "Book updated successfully",
      description: `${bookData.title} has been updated`,
    });
  };

  const handleAddUser = (userData) => {
    const newUser = {
      id: libraryUsers.length + 1,
      name: userData.name,
      studentId: userData.studentId,
      class: userData.class,
      email: userData.email,
      phone: userData.phone,
      booksIssued: 0,
      status: "active"
    };
    setLibraryUsers([...libraryUsers, newUser]);
    setIsAddUserOpen(false);
    toast({
      title: "User added successfully",
      description: `${userData.name} has been added as a library user`,
    });
  };

  const handleEditUser = (userData) => {
    setLibraryUsers(libraryUsers.map(user => 
      user.id === selectedUser.id 
        ? { ...user, ...userData }
        : user
    ));
    setIsEditUserOpen(false);
    setSelectedUser(null);
    toast({
      title: "User updated successfully",
      description: `${userData.name} has been updated`,
    });
  };

  const handleGenerateQR = (qrData) => {
    const newEntry = {
      id: qrEntries.length + 1,
      userId: qrData.userId,
      userName: qrData.userName,
      entryTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      entryDate: new Date().toLocaleDateString('en-GB'),
      purpose: qrData.purpose,
      status: "active"
    };
    setQrEntries([...qrEntries, newEntry]);
    setIsQRGenerateOpen(false);
    toast({
      title: "QR Entry generated",
      description: `QR code generated for ${qrData.userName}`,
    });
  };

  // Filter functions
  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || book.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredUsers = libraryUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredBorrowings = borrowings.filter(borrowing => {
    return borrowing.student.toLowerCase().includes(searchTerm.toLowerCase()) ||
           borrowing.book.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const summaryStats = [
    { title: "Total Books", value: books.reduce((sum, book) => sum + book.total, 0).toString(), icon: <BookOpen className="h-5 w-5 text-blue-500" /> },
    { title: "Books Borrowed", value: borrowings.filter(b => b.status === "active" || b.status === "overdue").length.toString(), icon: <Clock className="h-5 w-5 text-yellow-500" /> },
    { title: "Active Users", value: libraryUsers.filter(u => u.status === "active").length.toString(), icon: <Users className="h-5 w-5 text-green-500" /> },
    { title: "Overdue Books", value: borrowings.filter(b => b.status === "overdue").length.toString(), icon: <AlertTriangle className="h-5 w-5 text-red-500" /> }
  ];

  const pendingTasks = [
    { id: 1, task: "Follow up on overdue books", count: borrowings.filter(b => b.status === "overdue").length, priority: "high" },
    { id: 2, task: "Process new book acquisitions", count: 12, priority: "medium" },
    { id: 3, task: "Update catalog with new arrivals", count: 8, priority: "medium" },
    { id: 4, task: "Send reminder notices", count: 25, priority: "low" },
    { id: 5, task: "Library card renewals", count: 15, priority: "low" }
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Library Management" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Library Management</h1>
              <p className="text-gray-500">Manage books, borrowings, and library resources</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {summaryStats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="flex items-center p-4">
                    <div className="rounded-full p-3 mr-4 bg-gray-100">
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Tabs defaultValue="books" className="mb-6">
              <TabsList>
                <TabsTrigger value="books">Books</TabsTrigger>
                <TabsTrigger value="borrowings">Borrowings</TabsTrigger>
                <TabsTrigger value="users">Library Users</TabsTrigger>
                <TabsTrigger value="qr-entry">QR Entry Management</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
              </TabsList>
              
              <TabsContent value="books" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search books..."
                        className="pl-8 w-full md:w-[250px]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="icon">
                          <Filter className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Filter Books</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Category</Label>
                            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                <SelectItem value="Science">Science</SelectItem>
                                <SelectItem value="Technology">Technology</SelectItem>
                                <SelectItem value="Language">Language</SelectItem>
                                <SelectItem value="History">History</SelectItem>
                                <SelectItem value="Art">Art</SelectItem>
                                <SelectItem value="Economics">Economics</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button onClick={() => setIsFilterOpen(false)}>Apply Filters</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  <Dialog open={isAddBookOpen} onOpenChange={setIsAddBookOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Book
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Book</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target as HTMLFormElement);
                        handleAddBook({
                          title: formData.get('title') as string,
                          author: formData.get('author') as string,
                          category: formData.get('category') as string,
                          isbn: formData.get('isbn') as string,
                          total: formData.get('total') as string
                        });
                      }} className="space-y-4">
                        <div>
                          <Label htmlFor="title">Title</Label>
                          <Input name="title" id="title" required />
                        </div>
                        <div>
                          <Label htmlFor="author">Author</Label>
                          <Input name="author" id="author" required />
                        </div>
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Select name="category" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Science">Science</SelectItem>
                              <SelectItem value="Technology">Technology</SelectItem>
                              <SelectItem value="Language">Language</SelectItem>
                              <SelectItem value="History">History</SelectItem>
                              <SelectItem value="Art">Art</SelectItem>
                              <SelectItem value="Economics">Economics</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="isbn">ISBN</Label>
                          <Input name="isbn" id="isbn" required />
                        </div>
                        <div>
                          <Label htmlFor="total">Total Copies</Label>
                          <Input name="total" id="total" type="number" min="1" required />
                        </div>
                        <Button type="submit" className="w-full">Add Book</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Author</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>ISBN</TableHead>
                          <TableHead>Availability</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                       <TableBody>
                         {filteredBooks.map((book) => (
                          <TableRow key={book.id}>
                            <TableCell className="font-medium">{book.title}</TableCell>
                            <TableCell>{book.author}</TableCell>
                            <TableCell>{book.category}</TableCell>
                            <TableCell>{book.isbn}</TableCell>
                            <TableCell>
                              <div className="flex items-center">
                                <span className={`mr-2 px-2 py-1 rounded-full text-xs ${
                                  book.available === 0 
                                    ? 'bg-red-100 text-red-800' 
                                    : book.available === book.total 
                                      ? 'bg-green-100 text-green-800' 
                                      : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {book.available} / {book.total}
                                </span>
                              </div>
                            </TableCell>
                               <TableCell>
                                 <div className="flex space-x-2">
                                   <Dialog>
                                     <DialogTrigger asChild>
                                       <Button variant="ghost" size="sm" onClick={() => setSelectedBook(book)}>
                                         <Eye className="h-4 w-4 mr-1" />
                                         View
                                       </Button>
                                     </DialogTrigger>
                                     <DialogContent>
                                       <DialogHeader>
                                         <DialogTitle>Book Details</DialogTitle>
                                       </DialogHeader>
                                       {selectedBook && (
                                         <div className="space-y-4">
                                           <div>
                                             <Label>Title</Label>
                                             <p className="font-medium">{selectedBook.title}</p>
                                           </div>
                                           <div>
                                             <Label>Author</Label>
                                             <p>{selectedBook.author}</p>
                                           </div>
                                           <div>
                                             <Label>Category</Label>
                                             <p>{selectedBook.category}</p>
                                           </div>
                                           <div>
                                             <Label>ISBN</Label>
                                             <p>{selectedBook.isbn}</p>
                                           </div>
                                           <div>
                                             <Label>Availability</Label>
                                             <p>{selectedBook.available} of {selectedBook.total} available</p>
                                           </div>
                                         </div>
                                       )}
                                     </DialogContent>
                                   </Dialog>
                                    <Dialog open={isEditBookOpen} onOpenChange={setIsEditBookOpen}>
                                      <DialogTrigger asChild>
                                        <Button variant="ghost" size="sm" onClick={() => setSelectedBook(book)}>
                                          <Edit className="h-4 w-4 mr-1" />
                                          Edit
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent className="max-w-md">
                                        <DialogHeader>
                                          <DialogTitle>Edit Book</DialogTitle>
                                        </DialogHeader>
                                        {selectedBook && (
                                          <form onSubmit={(e) => {
                                            e.preventDefault();
                                            const formData = new FormData(e.target as HTMLFormElement);
                                            handleEditBook({
                                              title: formData.get('title') as string,
                                              author: formData.get('author') as string,
                                              category: formData.get('category') as string,
                                              isbn: formData.get('isbn') as string,
                                              available: formData.get('available') as string,
                                              total: formData.get('total') as string
                                            });
                                          }} className="space-y-4">
                                            <div>
                                              <Label htmlFor="edit-title">Title</Label>
                                              <Input name="title" id="edit-title" defaultValue={selectedBook.title} required />
                                            </div>
                                            <div>
                                              <Label htmlFor="edit-author">Author</Label>
                                              <Input name="author" id="edit-author" defaultValue={selectedBook.author} required />
                                            </div>
                                            <div>
                                              <Label htmlFor="edit-category">Category</Label>
                                              <Select name="category" defaultValue={selectedBook.category} required>
                                                <SelectTrigger>
                                                  <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="Science">Science</SelectItem>
                                                  <SelectItem value="Technology">Technology</SelectItem>
                                                  <SelectItem value="Language">Language</SelectItem>
                                                  <SelectItem value="History">History</SelectItem>
                                                  <SelectItem value="Art">Art</SelectItem>
                                                  <SelectItem value="Economics">Economics</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            </div>
                                            <div>
                                              <Label htmlFor="edit-isbn">ISBN</Label>
                                              <Input name="isbn" id="edit-isbn" defaultValue={selectedBook.isbn} required />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                              <div>
                                                <Label htmlFor="edit-available">Available</Label>
                                                <Input name="available" id="edit-available" type="number" min="0" defaultValue={selectedBook.available} required />
                                              </div>
                                              <div>
                                                <Label htmlFor="edit-total">Total</Label>
                                                <Input name="total" id="edit-total" type="number" min="1" defaultValue={selectedBook.total} required />
                                              </div>
                                            </div>
                                            <Button type="submit" className="w-full">Update Book</Button>
                                          </form>
                                        )}
                                      </DialogContent>
                                    </Dialog>
                                 </div>
                               </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="borrowings" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search borrowings..."
                        className="pl-8 w-full md:w-[250px]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <Button variant="outline" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                  
                   <Dialog open={isNewBorrowingOpen} onOpenChange={setIsNewBorrowingOpen}>
                     <DialogTrigger asChild>
                       <Button>
                         <Plus className="mr-2 h-4 w-4" />
                         New Borrowing
                       </Button>
                     </DialogTrigger>
                     <DialogContent className="max-w-md">
                       <DialogHeader>
                         <DialogTitle>Issue New Book</DialogTitle>
                       </DialogHeader>
                       <NewBorrowingForm onSubmit={handleNewBorrowing} books={books} />
                     </DialogContent>
                   </Dialog>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Class</TableHead>
                          <TableHead>Book</TableHead>
                          <TableHead>Borrow Date</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                       <TableBody>
                         {filteredBorrowings.map((borrowing) => {
                          const today = new Date();
                          const dueParts = borrowing.dueDate.split('/');
                          const dueDate = new Date(
                            parseInt(dueParts[2]), 
                            parseInt(dueParts[1]) - 1, 
                            parseInt(dueParts[0])
                          );
                          const isOverdue = today > dueDate;
                          
                          return (
                            <TableRow key={borrowing.id}>
                              <TableCell className="font-medium">{borrowing.student}</TableCell>
                              <TableCell>{borrowing.class}</TableCell>
                              <TableCell>{borrowing.book}</TableCell>
                              <TableCell>{borrowing.borrowDate}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded-full text-xs ${
                                  isOverdue ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {borrowing.dueDate}
                                </span>
                              </TableCell>
                               <TableCell>
                                 <div className="flex space-x-2">
                                   <Dialog>
                                     <DialogTrigger asChild>
                                       <Button variant="ghost" size="sm" onClick={() => setSelectedBorrowing(borrowing)}>
                                         <Eye className="h-4 w-4 mr-1" />
                                         Details
                                       </Button>
                                     </DialogTrigger>
                                     <DialogContent>
                                       <DialogHeader>
                                         <DialogTitle>Borrowing Details</DialogTitle>
                                       </DialogHeader>
                                       {selectedBorrowing && (
                                         <div className="space-y-4">
                                           <div>
                                             <Label>Student</Label>
                                             <p className="font-medium">{selectedBorrowing.student}</p>
                                           </div>
                                           <div>
                                             <Label>Student ID</Label>
                                             <p>{selectedBorrowing.studentId}</p>
                                           </div>
                                           <div>
                                             <Label>Class</Label>
                                             <p>{selectedBorrowing.class}</p>
                                           </div>
                                           <div>
                                             <Label>Book</Label>
                                             <p>{selectedBorrowing.book}</p>
                                           </div>
                                           <div>
                                             <Label>Borrow Date</Label>
                                             <p>{selectedBorrowing.borrowDate}</p>
                                           </div>
                                           <div>
                                             <Label>Due Date</Label>
                                             <p>{selectedBorrowing.dueDate}</p>
                                           </div>
                                           <div>
                                             <Label>Status</Label>
                                             <Badge variant={selectedBorrowing.status === "overdue" ? "destructive" : "default"}>
                                               {selectedBorrowing.status}
                                             </Badge>
                                           </div>
                                         </div>
                                       )}
                                     </DialogContent>
                                   </Dialog>
                                   <Button 
                                     variant="ghost" 
                                     size="sm" 
                                     onClick={() => handleReturnBook(borrowing.id)}
                                     className="text-green-600 hover:text-green-700"
                                   >
                                     <ArrowLeft className="h-4 w-4 mr-1" />
                                     Return
                                   </Button>
                                 </div>
                               </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="users" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input 
                        type="search"
                        placeholder="Search users..."
                        className="pl-8 w-full md:w-[250px]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="icon">
                          <Filter className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Filter Users</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Status</Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="blocked">Blocked</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button onClick={() => setIsFilterOpen(false)}>Apply Filters</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Add User
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Library User</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target as HTMLFormElement);
                        handleAddUser({
                          name: formData.get('name') as string,
                          studentId: formData.get('studentId') as string,
                          class: formData.get('class') as string,
                          email: formData.get('email') as string,
                          phone: formData.get('phone') as string
                        });
                      }} className="space-y-4">
                        <div>
                          <Label htmlFor="name">Full Name</Label>
                          <Input name="name" id="name" required />
                        </div>
                        <div>
                          <Label htmlFor="studentId">Student ID</Label>
                          <Input name="studentId" id="studentId" required />
                        </div>
                        <div>
                          <Label htmlFor="class">Class</Label>
                          <Input name="class" id="class" required />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input name="email" id="email" type="email" required />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone</Label>
                          <Input name="phone" id="phone" required />
                        </div>
                        <Button type="submit" className="w-full">Add User</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Student ID</TableHead>
                          <TableHead>Class</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Books Issued</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                       <TableBody>
                         {filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.studentId}</TableCell>
                            <TableCell>{user.class}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.booksIssued}</TableCell>
                            <TableCell>
                              <Badge variant={user.status === "active" ? "default" : "destructive"}>
                                {user.status}
                              </Badge>
                            </TableCell>
                             <TableCell>
                               <div className="flex space-x-2">
                                 <Dialog open={isUserDetailsOpen} onOpenChange={setIsUserDetailsOpen}>
                                   <DialogTrigger asChild>
                                     <Button variant="ghost" size="sm" onClick={() => setSelectedUser(user)}>
                                       <Eye className="h-4 w-4 mr-1" />
                                       View
                                     </Button>
                                   </DialogTrigger>
                                   <DialogContent>
                                     <DialogHeader>
                                       <DialogTitle>User Details</DialogTitle>
                                     </DialogHeader>
                                     {selectedUser && (
                                       <div className="space-y-4">
                                         <div>
                                           <Label>Name</Label>
                                           <p className="font-medium">{selectedUser.name}</p>
                                         </div>
                                         <div>
                                           <Label>Student ID</Label>
                                           <p>{selectedUser.studentId}</p>
                                         </div>
                                         <div>
                                           <Label>Class</Label>
                                           <p>{selectedUser.class}</p>
                                         </div>
                                         <div>
                                           <Label>Email</Label>
                                           <p>{selectedUser.email}</p>
                                         </div>
                                         <div>
                                           <Label>Phone</Label>
                                           <p>{selectedUser.phone}</p>
                                         </div>
                                         <div>
                                           <Label>Books Issued</Label>
                                           <p>{selectedUser.booksIssued}</p>
                                         </div>
                                         <div>
                                           <Label>Status</Label>
                                           <Badge variant={selectedUser.status === "active" ? "default" : "destructive"}>
                                             {selectedUser.status}
                                           </Badge>
                                         </div>
                                       </div>
                                     )}
                                   </DialogContent>
                                 </Dialog>
                                 <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
                                   <DialogTrigger asChild>
                                     <Button variant="ghost" size="sm" onClick={() => setSelectedUser(user)}>
                                       <Edit className="h-4 w-4 mr-1" />
                                       Edit
                                     </Button>
                                   </DialogTrigger>
                                   <DialogContent className="max-w-md">
                                     <DialogHeader>
                                       <DialogTitle>Edit User</DialogTitle>
                                     </DialogHeader>
                                     {selectedUser && (
                                       <form onSubmit={(e) => {
                                         e.preventDefault();
                                         const formData = new FormData(e.target as HTMLFormElement);
                                         handleEditUser({
                                           name: formData.get('name') as string,
                                           studentId: formData.get('studentId') as string,
                                           class: formData.get('class') as string,
                                           email: formData.get('email') as string,
                                           phone: formData.get('phone') as string,
                                           status: formData.get('status') as string
                                         });
                                       }} className="space-y-4">
                                         <div>
                                           <Label htmlFor="edit-name">Full Name</Label>
                                           <Input name="name" id="edit-name" defaultValue={selectedUser.name} required />
                                         </div>
                                         <div>
                                           <Label htmlFor="edit-studentId">Student ID</Label>
                                           <Input name="studentId" id="edit-studentId" defaultValue={selectedUser.studentId} required />
                                         </div>
                                         <div>
                                           <Label htmlFor="edit-class">Class</Label>
                                           <Input name="class" id="edit-class" defaultValue={selectedUser.class} required />
                                         </div>
                                         <div>
                                           <Label htmlFor="edit-email">Email</Label>
                                           <Input name="email" id="edit-email" type="email" defaultValue={selectedUser.email} required />
                                         </div>
                                         <div>
                                           <Label htmlFor="edit-phone">Phone</Label>
                                           <Input name="phone" id="edit-phone" defaultValue={selectedUser.phone} required />
                                         </div>
                                         <div>
                                           <Label htmlFor="edit-status">Status</Label>
                                           <Select name="status" defaultValue={selectedUser.status} required>
                                             <SelectTrigger>
                                               <SelectValue />
                                             </SelectTrigger>
                                             <SelectContent>
                                               <SelectItem value="active">Active</SelectItem>
                                               <SelectItem value="blocked">Blocked</SelectItem>
                                             </SelectContent>
                                           </Select>
                                         </div>
                                         <Button type="submit" className="w-full">Update User</Button>
                                       </form>
                                     )}
                                   </DialogContent>
                                 </Dialog>
                               </div>
                             </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="qr-entry" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">QR Entry Management</h2>
                  <div className="flex gap-3">
                    <Dialog open={isQRGenerateOpen} onOpenChange={setIsQRGenerateOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <QrCode className="mr-2 h-4 w-4" />
                          Generate QR
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Generate QR Entry</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={(e) => {
                          e.preventDefault();
                          const formData = new FormData(e.target as HTMLFormElement);
                          handleGenerateQR({
                            userId: formData.get('userId') as string,
                            userName: formData.get('userName') as string,
                            purpose: formData.get('purpose') as string
                          });
                        }} className="space-y-4">
                          <div>
                            <Label htmlFor="userId">User ID</Label>
                            <Input name="userId" id="userId" placeholder="STU001" required />
                          </div>
                          <div>
                            <Label htmlFor="userName">User Name</Label>
                            <Input name="userName" id="userName" placeholder="John Doe" required />
                          </div>
                          <div>
                            <Label htmlFor="purpose">Purpose</Label>
                            <Select name="purpose" required>
                              <SelectTrigger>
                                <SelectValue placeholder="Select purpose" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Study">Study</SelectItem>
                                <SelectItem value="Research">Research</SelectItem>
                                <SelectItem value="Reading">Reading</SelectItem>
                                <SelectItem value="Meeting">Meeting</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button type="submit" className="w-full">Generate QR Code</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                    
                    <Dialog open={isQRHistoryOpen} onOpenChange={setIsQRHistoryOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          <History className="mr-2 h-4 w-4" />
                          History
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl">
                        <DialogHeader>
                          <DialogTitle>QR Entry History</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <div className="relative">
                              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                              <Input 
                                type="search"
                                placeholder="Search entries..."
                                className="pl-8 w-[250px]"
                              />
                            </div>
                            <Button variant="outline" size="sm">
                              <Download className="mr-2 h-4 w-4" />
                              Export
                            </Button>
                          </div>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>User ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Entry Time</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Purpose</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {qrEntries.map((entry) => (
                                <TableRow key={entry.id}>
                                  <TableCell>{entry.userId}</TableCell>
                                  <TableCell className="font-medium">{entry.userName}</TableCell>
                                  <TableCell>{entry.entryTime}</TableCell>
                                  <TableCell>{entry.entryDate}</TableCell>
                                  <TableCell>{entry.purpose}</TableCell>
                                  <TableCell>
                                    <Badge variant={entry.status === "active" ? "default" : "secondary"}>
                                      {entry.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Today's QR Entries</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User ID</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Entry Time</TableHead>
                          <TableHead>Purpose</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {qrEntries.filter(entry => entry.entryDate === new Date().toLocaleDateString('en-GB')).map((entry) => (
                          <TableRow key={entry.id}>
                            <TableCell>{entry.userId}</TableCell>
                            <TableCell className="font-medium">{entry.userName}</TableCell>
                            <TableCell>{entry.entryTime}</TableCell>
                            <TableCell>{entry.purpose}</TableCell>
                            <TableCell>
                              <Badge variant={entry.status === "active" ? "default" : "secondary"}>
                                {entry.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="reports" className="mt-6">
                <div className="grid gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Library Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <h3 className="text-lg font-semibold text-blue-700">Most Popular Category</h3>
                          <p className="text-2xl font-bold text-blue-900">Science</p>
                          <p className="text-sm text-blue-600">35% of all borrowings</p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <h3 className="text-lg font-semibold text-green-700">Average Borrow Time</h3>
                          <p className="text-2xl font-bold text-green-900">12 days</p>
                          <p className="text-sm text-green-600">Per book borrowed</p>
                        </div>
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                          <h3 className="text-lg font-semibold text-yellow-700">Monthly Growth</h3>
                          <p className="text-2xl font-bold text-yellow-900">+15%</p>
                          <p className="text-sm text-yellow-600">New registrations</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Most Borrowed Books</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {[
                            { title: "Introduction to Computer Science", borrows: 45 },
                            { title: "The Mathematics of Physics", borrows: 38 },
                            { title: "Advanced English Grammar", borrows: 32 },
                            { title: "Biology: The Study of Life", borrows: 28 },
                            { title: "Economic Principles", borrows: 25 }
                          ].map((book, index) => (
                            <div key={index} className="flex justify-between items-center p-2 border rounded">
                              <span className="font-medium">{book.title}</span>
                              <Badge>{book.borrows} borrows</Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Category Distribution</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {[
                            { category: "Science", percentage: 35, color: "bg-blue-500" },
                            { category: "Technology", percentage: 25, color: "bg-green-500" },
                            { category: "Language", percentage: 20, color: "bg-yellow-500" },
                            { category: "History", percentage: 12, color: "bg-red-500" },
                            { category: "Other", percentage: 8, color: "bg-gray-500" }
                          ].map((cat, index) => (
                            <div key={index} className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>{cat.category}</span>
                                <span>{cat.percentage}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`${cat.color} h-2 rounded-full`} 
                                  style={{ width: `${cat.percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Pending Tasks Section */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Pending Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          task.priority === 'high' ? 'bg-red-500' : 
                          task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`}></div>
                        <div>
                          <p className="font-medium">{task.task}</p>
                          <p className="text-sm text-gray-500">
                            {task.count} items • {task.priority} priority
                          </p>
                        </div>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Task Details</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Task</Label>
                              <p className="font-medium">{task.task}</p>
                            </div>
                            <div>
                              <Label>Items Count</Label>
                              <p>{task.count} items</p>
                            </div>
                            <div>
                              <Label>Priority</Label>
                              <Badge variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}>
                                {task.priority} priority
                              </Badge>
                            </div>
                            <div>
                              <Label>Status</Label>
                              <p>Pending</p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Total Pending Tasks: {pendingTasks.length}</span>
                    <span>
                      High Priority: {pendingTasks.filter(t => t.priority === 'high').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default LibraryManagement;
