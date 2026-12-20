import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Users, User } from 'lucide-react';

const ParentEvents = () => {
  const [selectedChild, setSelectedChild] = useState('alex');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const events = {
    upcoming: [
      {
        id: 1,
        title: "Parent-Teacher Meeting",
        date: "2024-01-25",
        time: "2:00 PM - 5:00 PM",
        location: "School Main Hall",
        type: "Meeting",
        description: "Individual meetings with teachers to discuss student progress",
        childParticipation: "Required",
        parentRequired: true
      },
      {
        id: 2,
        title: "Science Fair 2024",
        date: "2024-02-05",
        time: "10:00 AM - 4:00 PM",
        location: "School Auditorium",
        type: "Academic",
        description: "Annual science exhibition showcasing student projects",
        childParticipation: "Participating",
        parentRequired: false
      },
      {
        id: 3,
        title: "Sports Day",
        date: "2024-02-15",
        time: "8:00 AM - 3:00 PM",
        location: "School Sports Ground",
        type: "Sports",
        description: "Annual athletic meet with various sporting events",
        childParticipation: "Participating in Basketball",
        parentRequired: false
      }
    ],
    past: [
      {
        id: 4,
        title: "Cultural Night",
        date: "2023-12-20",
        time: "6:00 PM - 9:00 PM",
        location: "School Auditorium",
        type: "Cultural",
        description: "Annual cultural program with dance and music performances",
        childParticipation: "Performed in Drama",
        attended: true,
        feedback: "Excellent performance by Alex in the school drama!"
      },
      {
        id: 5,
        title: "Christmas Celebration",
        date: "2023-12-22",
        time: "11:00 AM - 1:00 PM",
        location: "School Campus",
        type: "Celebration",
        description: "Christmas festivities with carols and gift exchange",
        childParticipation: "Participated",
        attended: true,
        feedback: "Wonderful celebration. Alex enjoyed the carol singing."
      }
    ]
  };

  const currentChild = children.find(child => child.id === selectedChild);

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Academic': return 'bg-blue-100 text-blue-800';
      case 'Sports': return 'bg-green-100 text-green-800';
      case 'Cultural': return 'bg-purple-100 text-purple-800';
      case 'Meeting': return 'bg-red-100 text-red-800';
      case 'Celebration': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getParticipationColor = (participation: string) => {
    if (participation.includes('Participating') || participation.includes('Performed')) {
      return 'bg-green-100 text-green-800';
    }
    if (participation === 'Required') {
      return 'bg-red-100 text-red-800';
    }
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <ParentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Events</h1>
                <p className="text-muted-foreground">Stay updated with school events and your child's participation</p>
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

              <Tabs defaultValue="upcoming" className="w-full">
                <TabsList>
                  <TabsTrigger value="upcoming">Upcoming Events</TabsTrigger>
                  <TabsTrigger value="past">Past Events</TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="space-y-4">
                  {events.upcoming.map((event) => (
                    <Card key={event.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{event.title}</h3>
                              <Badge className={getEventTypeColor(event.type)}>
                                {event.type}
                              </Badge>
                              {event.parentRequired && (
                                <Badge variant="destructive">
                                  Parent Required
                                </Badge>
                              )}
                            </div>
                            
                            <div className="space-y-2 text-muted-foreground mb-3">
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                  <Calendar size={16} />
                                  <span>{event.date}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock size={16} />
                                  <span>{event.time}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin size={16} />
                                <span>{event.location}</span>
                              </div>
                            </div>
                            
                            <p className="text-muted-foreground mb-3">{event.description}</p>
                            
                            <div className="flex items-center gap-2">
                              <Badge className={getParticipationColor(event.childParticipation)}>
                                {event.childParticipation}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                            {event.parentRequired && (
                              <Button size="sm">
                                Confirm Attendance
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="past" className="space-y-4">
                  {events.past.map((event) => (
                    <Card key={event.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{event.title}</h3>
                              <Badge className={getEventTypeColor(event.type)}>
                                {event.type}
                              </Badge>
                              <Badge variant={event.attended ? "default" : "outline"}>
                                {event.attended ? "Attended" : "Not Attended"}
                              </Badge>
                            </div>
                            
                            <div className="space-y-2 text-muted-foreground mb-3">
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                  <Calendar size={16} />
                                  <span>{event.date}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock size={16} />
                                  <span>{event.time}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin size={16} />
                                <span>{event.location}</span>
                              </div>
                            </div>
                            
                            <p className="text-muted-foreground mb-3">{event.description}</p>
                            
                            <div className="space-y-2">
                              <Badge className={getParticipationColor(event.childParticipation)}>
                                {event.childParticipation}
                              </Badge>
                              
                              {event.feedback && (
                                <div className="mt-3 p-3 bg-muted rounded-lg">
                                  <p className="text-sm font-medium text-foreground mb-1">Event Feedback:</p>
                                  <p className="text-sm text-muted-foreground">{event.feedback}</p>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm">
                              View Photos
                            </Button>
                            <Button variant="ghost" size="sm">
                              Download Certificate
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentEvents;