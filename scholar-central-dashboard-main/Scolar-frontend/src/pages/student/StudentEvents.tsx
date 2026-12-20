import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Users, Trophy } from 'lucide-react';

const StudentEvents = () => {
  const [activeTab, setActiveTab] = useState('upcoming');

  const upcomingEvents = [
    {
      id: 1,
      title: "Science Fair 2024",
      date: "2024-01-25",
      time: "10:00 AM",
      location: "Main Auditorium",
      type: "Academic",
      participants: 150,
      registered: false
    },
    {
      id: 2,
      title: "Basketball Championship",
      date: "2024-01-30",
      time: "2:00 PM",
      location: "Sports Complex",
      type: "Sports",
      participants: 32,
      registered: true
    },
    {
      id: 3,
      title: "Cultural Night",
      date: "2024-02-05",
      time: "6:00 PM",
      location: "Central Hall",
      type: "Cultural",
      participants: 200,
      registered: false
    }
  ];

  const registeredEvents = [
    {
      id: 2,
      title: "Basketball Championship",
      date: "2024-01-30",
      time: "2:00 PM",
      location: "Sports Complex",
      type: "Sports",
      status: "Confirmed"
    }
  ];

  const pastEvents = [
    {
      id: 4,
      title: "Annual Day Celebration",
      date: "2023-12-15",
      time: "5:00 PM",
      location: "Main Auditorium",
      type: "Cultural",
      participated: true,
      achievement: "Best Performance Award"
    },
    {
      id: 5,
      title: "Math Olympiad",
      date: "2023-11-20",
      time: "9:00 AM",
      location: "Classroom Block",
      type: "Academic",
      participated: true,
      achievement: "Participation Certificate"
    }
  ];

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Academic': return 'bg-blue-100 text-blue-800';
      case 'Sports': return 'bg-green-100 text-green-800';
      case 'Cultural': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <StudentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <h1 className="text-2xl font-bold text-foreground">Events</h1>
            <p className="text-muted-foreground">Discover and participate in school events</p>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="upcoming">Upcoming Events</TabsTrigger>
                  <TabsTrigger value="registered">My Registrations</TabsTrigger>
                  <TabsTrigger value="past">Past Events</TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="space-y-4">
                  {upcomingEvents.map((event) => (
                    <Card key={event.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{event.title}</h3>
                              <Badge className={getEventTypeColor(event.type)}>
                                {event.type}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Calendar size={16} />
                                <span>{event.date}</span>
                                <Clock size={16} className="ml-4" />
                                <span>{event.time}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin size={16} />
                                <span>{event.location}</span>
                                <Users size={16} className="ml-4" />
                                <span>{event.participants} participants</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {event.registered ? (
                              <Badge variant="default">Registered</Badge>
                            ) : (
                              <Button>Register</Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="registered" className="space-y-4">
                  {registeredEvents.map((event) => (
                    <Card key={event.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{event.title}</h3>
                              <Badge className={getEventTypeColor(event.type)}>
                                {event.type}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Calendar size={16} />
                                <span>{event.date}</span>
                                <Clock size={16} className="ml-4" />
                                <span>{event.time}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin size={16} />
                                <span>{event.location}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge variant="default">{event.status}</Badge>
                            <Button variant="outline" size="sm">View Details</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="past" className="space-y-4">
                  {pastEvents.map((event) => (
                    <Card key={event.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{event.title}</h3>
                              <Badge className={getEventTypeColor(event.type)}>
                                {event.type}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Calendar size={16} />
                                <span>{event.date}</span>
                                <Clock size={16} className="ml-4" />
                                <span>{event.time}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin size={16} />
                                <span>{event.location}</span>
                              </div>
                              {event.achievement && (
                                <div className="flex items-center gap-2">
                                  <Trophy size={16} className="text-yellow-500" />
                                  <span className="font-medium text-yellow-600">{event.achievement}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge variant="outline">
                              {event.participated ? "Participated" : "Did not participate"}
                            </Badge>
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

export default StudentEvents;