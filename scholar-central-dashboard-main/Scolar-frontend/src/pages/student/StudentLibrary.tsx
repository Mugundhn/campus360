import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Book, Calendar, Clock } from 'lucide-react';

const StudentLibrary = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const borrowedBooks = [
    {
      id: 1,
      title: "Introduction to Physics",
      author: "Dr. Sarah Wilson",
      dueDate: "2024-01-15",
      isbn: "978-0123456789"
    },
    {
      id: 2,
      title: "Advanced Mathematics",
      author: "Prof. John Smith",
      dueDate: "2024-01-20",
      isbn: "978-0987654321"
    }
  ];

  const availableBooks = [
    {
      id: 3,
      title: "Chemistry Fundamentals",
      author: "Dr. Emily Davis",
      isbn: "978-0456789123",
      available: true
    },
    {
      id: 4,
      title: "World History",
      author: "Prof. Michael Brown",
      isbn: "978-0789123456",
      available: true
    }
  ];

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <StudentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <h1 className="text-2xl font-bold text-foreground">Library</h1>
            <p className="text-muted-foreground">Browse and manage your library books</p>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search size={20} />
                    Search Books
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <Input
                      placeholder="Search by title, author, or ISBN..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1"
                    />
                    <Button>Search</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Borrowed Books */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book size={20} />
                    My Borrowed Books
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {borrowedBooks.map((book) => (
                      <div key={book.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-semibold">{book.title}</h3>
                          <p className="text-muted-foreground">by {book.author}</p>
                          <p className="text-sm text-muted-foreground">ISBN: {book.isbn}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm font-medium flex items-center gap-1">
                              <Calendar size={16} />
                              Due: {book.dueDate}
                            </p>
                          </div>
                          <Button variant="outline" size="sm">
                            Renew
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Available Books */}
              <Card>
                <CardHeader>
                  <CardTitle>Available Books</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableBooks.map((book) => (
                      <div key={book.id} className="p-4 border border-border rounded-lg">
                        <h3 className="font-semibold mb-2">{book.title}</h3>
                        <p className="text-muted-foreground mb-2">by {book.author}</p>
                        <p className="text-sm text-muted-foreground mb-3">ISBN: {book.isbn}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant={book.available ? "default" : "secondary"}>
                            {book.available ? "Available" : "Not Available"}
                          </Badge>
                          <Button size="sm" disabled={!book.available}>
                            Reserve
                          </Button>
                        </div>
                      </div>
                    ))}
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

export default StudentLibrary;