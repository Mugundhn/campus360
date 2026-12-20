import React from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bus, MapPin, Clock, Phone, Navigation } from 'lucide-react';

const StudentTransport = () => {
  const busInfo = {
    route: "Route 5",
    busNumber: "KB-05-2023",
    driver: "Mr. Robert Johnson",
    driverPhone: "+1 (555) 123-4567",
    capacity: "45 students"
  };

  const schedule = [
    { time: "07:30 AM", location: "Campus Main Gate", type: "Pickup" },
    { time: "08:00 AM", location: "Central Market", type: "Pickup" },
    { time: "08:15 AM", location: "Riverside Park", type: "Pickup" },
    { time: "08:30 AM", location: "School Campus", type: "Arrival" },
    { time: "03:30 PM", location: "School Campus", type: "Departure" },
    { time: "04:00 PM", location: "Riverside Park", type: "Drop" },
    { time: "04:15 PM", location: "Central Market", type: "Drop" },
    { time: "04:30 PM", location: "Campus Main Gate", type: "Drop" }
  ];

  const currentLocation = {
    status: "On Route",
    lastUpdate: "2 minutes ago",
    nextStop: "Central Market",
    eta: "5 minutes"
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <StudentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <h1 className="text-2xl font-bold text-foreground">Transport</h1>
            <p className="text-muted-foreground">Your bus route and transportation details</p>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Current Bus Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Navigation size={20} />
                    Live Bus Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Badge variant={currentLocation.status === "On Route" ? "default" : "secondary"}>
                          {currentLocation.status}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Updated {currentLocation.lastUpdate}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">Next Stop</p>
                        <p className="text-muted-foreground">{currentLocation.nextStop}</p>
                      </div>
                      <div>
                        <p className="font-medium">ETA</p>
                        <p className="text-muted-foreground">{currentLocation.eta}</p>
                      </div>
                    </div>
                    <div className="bg-muted p-4 rounded-lg">
                      <div className="text-center">
                        <Bus size={48} className="mx-auto mb-2 text-muted-foreground" />
                        <p className="font-medium">{busInfo.route}</p>
                        <p className="text-sm text-muted-foreground">{busInfo.busNumber}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Bus Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bus size={20} />
                    Bus Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Route</p>
                        <p className="text-muted-foreground">{busInfo.route}</p>
                      </div>
                      <div>
                        <p className="font-medium">Bus Number</p>
                        <p className="text-muted-foreground">{busInfo.busNumber}</p>
                      </div>
                      <div>
                        <p className="font-medium">Capacity</p>
                        <p className="text-muted-foreground">{busInfo.capacity}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Driver</p>
                        <p className="text-muted-foreground">{busInfo.driver}</p>
                      </div>
                      <div>
                        <p className="font-medium">Contact</p>
                        <div className="flex items-center gap-2">
                          <Phone size={16} />
                          <span className="text-muted-foreground">{busInfo.driverPhone}</span>
                        </div>
                      </div>
                      <Button variant="outline" className="w-full">
                        <Phone size={16} className="mr-2" />
                        Call Driver
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Schedule */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock size={20} />
                    Daily Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {schedule.map((stop, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Clock size={16} className="text-muted-foreground" />
                            <span className="font-medium">{stop.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-muted-foreground" />
                            <span>{stop.location}</span>
                          </div>
                        </div>
                        <Badge variant={stop.type === "Pickup" || stop.type === "Arrival" ? "default" : "outline"}>
                          {stop.type}
                        </Badge>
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

export default StudentTransport;