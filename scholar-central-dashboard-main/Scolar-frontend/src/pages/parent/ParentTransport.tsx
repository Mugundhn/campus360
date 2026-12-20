import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bus, MapPin, Clock, Phone, Navigation, User, AlertCircle } from 'lucide-react';

const ParentTransport = () => {
  const [selectedChild, setSelectedChild] = useState('alex');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const transportInfo = {
    alex: {
      route: "Route 5",
      busNumber: "KB-05-2023",
      driver: "Mr. Robert Johnson",
      driverPhone: "+1 (555) 123-4567",
      conductor: "Ms. Sarah Wilson",
      conductorPhone: "+1 (555) 987-6543",
      pickupStop: "Central Market",
      dropStop: "Central Market",
      pickupTime: "07:45 AM",
      dropTime: "04:15 PM",
      monthlyFee: "$50"
    }
  };

  const liveTracking = {
    alex: {
      status: "On Route",
      lastUpdate: "2 minutes ago",
      currentLocation: "Near Riverside Park",
      nextStop: "Central Market",
      eta: "5 minutes",
      studentsOnBoard: 32,
      capacity: 45
    }
  };

  const schedule = [
    { time: "07:30 AM", location: "Campus Main Gate", type: "Start" },
    { time: "07:45 AM", location: "Central Market", type: "Pickup" },
    { time: "08:00 AM", location: "Riverside Park", type: "Pickup" },
    { time: "08:15 AM", location: "Green Valley", type: "Pickup" },
    { time: "08:30 AM", location: "School Campus", type: "Arrival" },
    { time: "03:30 PM", location: "School Campus", type: "Departure" },
    { time: "03:45 PM", location: "Green Valley", type: "Drop" },
    { time: "04:00 PM", location: "Riverside Park", type: "Drop" },
    { time: "04:15 PM", location: "Central Market", type: "Drop" },
    { time: "04:30 PM", location: "Campus Main Gate", type: "End" }
  ];

  const notifications = [
    {
      id: 1,
      type: "delay",
      message: "Bus is running 10 minutes late due to traffic",
      time: "8:25 AM",
      date: "Today"
    },
    {
      id: 2,
      type: "info",
      message: "Route change: Temporary diversion via Oak Street",
      time: "7:30 AM",
      date: "Yesterday"
    }
  ];

  const currentChild = children.find(child => child.id === selectedChild);
  const currentTransport = transportInfo[selectedChild as keyof typeof transportInfo];
  const currentTracking = liveTracking[selectedChild as keyof typeof liveTracking];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On Route': return 'bg-green-100 text-green-800';
      case 'Delayed': return 'bg-yellow-100 text-yellow-800';
      case 'Stopped': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'delay': return <Clock size={16} className="text-yellow-600" />;
      case 'info': return <Bus size={16} className="text-blue-600" />;
      case 'alert': return <AlertCircle size={16} className="text-red-600" />;
      default: return <Bus size={16} className="text-gray-600" />;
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
                <h1 className="text-2xl font-bold text-foreground">Transport</h1>
                <p className="text-muted-foreground">Track your child's bus and transportation details</p>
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

              {/* Live Tracking */}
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
                        <Badge className={getStatusColor(currentTracking?.status || '')}>
                          {currentTracking?.status}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Updated {currentTracking?.lastUpdate}
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <p className="font-medium">Current Location</p>
                          <p className="text-muted-foreground">{currentTracking?.currentLocation}</p>
                        </div>
                        
                        <div>
                          <p className="font-medium">Next Stop</p>
                          <p className="text-muted-foreground">{currentTracking?.nextStop}</p>
                        </div>
                        
                        <div>
                          <p className="font-medium">ETA</p>
                          <p className="text-muted-foreground">{currentTracking?.eta}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="bg-muted p-4 rounded-lg text-center">
                        <Bus size={48} className="mx-auto mb-2 text-muted-foreground" />
                        <p className="font-medium">{currentTransport?.route}</p>
                        <p className="text-sm text-muted-foreground">{currentTransport?.busNumber}</p>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                          {currentTracking?.studentsOnBoard}/{currentTracking?.capacity} students on board
                        </p>
                        <div className="w-full bg-muted rounded-full h-2 mt-1">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${((currentTracking?.studentsOnBoard || 0) / (currentTracking?.capacity || 1)) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Transport Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bus size={20} />
                    Transport Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Route Information</p>
                        <div className="mt-2 space-y-1">
                          <p className="text-muted-foreground">Route: {currentTransport?.route}</p>
                          <p className="text-muted-foreground">Bus Number: {currentTransport?.busNumber}</p>
                          <p className="text-muted-foreground">Monthly Fee: {currentTransport?.monthlyFee}</p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="font-medium">Pickup & Drop</p>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-green-600" />
                            <span className="text-muted-foreground">
                              Pickup: {currentTransport?.pickupStop} at {currentTransport?.pickupTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-red-600" />
                            <span className="text-muted-foreground">
                              Drop: {currentTransport?.dropStop} at {currentTransport?.dropTime}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium mb-3">Contact Information</p>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{currentTransport?.driver}</p>
                              <p className="text-sm text-muted-foreground">Driver</p>
                            </div>
                            <Button variant="outline" size="sm">
                              <Phone size={16} className="mr-1" />
                              Call
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{currentTransport?.conductor}</p>
                              <p className="text-sm text-muted-foreground">Conductor</p>
                            </div>
                            <Button variant="outline" size="sm">
                              <Phone size={16} className="mr-1" />
                              Call
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Daily Schedule */}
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
                        <Badge variant={stop.type === "Start" || stop.type === "Arrival" ? "default" : "outline"}>
                          {stop.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {notifications.map((notification) => (
                      <div key={notification.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1">
                          <p className="text-foreground">{notification.message}</p>
                          <p className="text-sm text-muted-foreground">
                            {notification.date} at {notification.time}
                          </p>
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

export default ParentTransport;