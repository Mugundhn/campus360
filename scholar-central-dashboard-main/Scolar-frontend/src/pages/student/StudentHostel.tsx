import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bed, MapPin, Phone, Clock, AlertCircle } from 'lucide-react';

const StudentHostel = () => {
  const hostelInfo = {
    building: "Block A",
    room: "A-204",
    floor: "2nd Floor",
    roomType: "Shared (2 students)",
    checkIn: "2023-08-15",
    checkOut: "2024-05-30"
  };

  const roommate = {
    name: "Michael Davis",
    course: "Computer Science",
    year: "2nd Year"
  };

  const complaints = [
    {
      id: 1,
      type: "Maintenance",
      description: "Air conditioning not working",
      status: "In Progress",
      date: "2024-01-10"
    },
    {
      id: 2,
      type: "Cleaning",
      description: "Request for room cleaning",
      status: "Resolved",
      date: "2024-01-08"
    }
  ];

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <StudentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <h1 className="text-2xl font-bold text-foreground">Hostel Information</h1>
            <p className="text-muted-foreground">Your accommodation details and services</p>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Room Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bed size={20} />
                    Room Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <MapPin size={16} className="text-muted-foreground" />
                        <div>
                          <p className="font-medium">{hostelInfo.building} - {hostelInfo.room}</p>
                          <p className="text-sm text-muted-foreground">{hostelInfo.floor}</p>
                        </div>
                      </div>
                      <div>
                        <p className="font-medium">Room Type</p>
                        <p className="text-muted-foreground">{hostelInfo.roomType}</p>
                      </div>
                      <div className="flex gap-6">
                        <div>
                          <p className="font-medium">Check-in Date</p>
                          <p className="text-muted-foreground">{hostelInfo.checkIn}</p>
                        </div>
                        <div>
                          <p className="font-medium">Check-out Date</p>
                          <p className="text-muted-foreground">{hostelInfo.checkOut}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium mb-2">Roommate Information</p>
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="font-medium">{roommate.name}</p>
                          <p className="text-sm text-muted-foreground">{roommate.course}</p>
                          <p className="text-sm text-muted-foreground">{roommate.year}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button className="h-auto p-4 flex flex-col items-center gap-2">
                      <Phone size={24} />
                      <span>Contact Warden</span>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
                      <AlertCircle size={24} />
                      <span>Report Issue</span>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
                      <Clock size={24} />
                      <span>Request Maintenance</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Complaints & Requests */}
              <Card>
                <CardHeader>
                  <CardTitle>My Complaints & Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {complaints.map((complaint) => (
                      <div key={complaint.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline">{complaint.type}</Badge>
                            <Badge variant={complaint.status === "Resolved" ? "default" : "secondary"}>
                              {complaint.status}
                            </Badge>
                          </div>
                          <p className="font-medium">{complaint.description}</p>
                          <p className="text-sm text-muted-foreground">Submitted on {complaint.date}</p>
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

export default StudentHostel;