import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import ParentSidebar from '@/components/parent/ParentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Book, User, MapPin } from 'lucide-react';

const ParentTimetable = () => {
  const [selectedChild, setSelectedChild] = useState('alex');

  const children = [
    { id: 'alex', name: 'Alex Johnson', class: 'Grade 10 - Section A' },
    { id: 'emma', name: 'Emma Johnson', class: 'Grade 8 - Section B' }
  ];

  const timetable = {
    alex: {
      Monday: [
        { time: '08:00-08:45', subject: 'Mathematics', teacher: 'Mrs. Smith', room: 'Room 101' },
        { time: '08:45-09:30', subject: 'English', teacher: 'Mr. Brown', room: 'Room 205' },
        { time: '09:30-10:15', subject: 'Physics', teacher: 'Dr. Wilson', room: 'Lab 1' },
        { time: '10:15-10:30', subject: 'Break', teacher: '', room: '' },
        { time: '10:30-11:15', subject: 'Chemistry', teacher: 'Ms. Davis', room: 'Lab 2' },
        { time: '11:15-12:00', subject: 'History', teacher: 'Mr. Johnson', room: 'Room 301' },
        { time: '12:00-12:45', subject: 'Lunch', teacher: '', room: '' },
        { time: '12:45-13:30', subject: 'Computer Science', teacher: 'Ms. Taylor', room: 'Computer Lab' },
        { time: '13:30-14:15', subject: 'Art', teacher: 'Mrs. Anderson', room: 'Art Room' }
      ],
      Tuesday: [
        { time: '08:00-08:45', subject: 'English', teacher: 'Mr. Brown', room: 'Room 205' },
        { time: '08:45-09:30', subject: 'Mathematics', teacher: 'Mrs. Smith', room: 'Room 101' },
        { time: '09:30-10:15', subject: 'Biology', teacher: 'Dr. Garcia', room: 'Lab 3' },
        { time: '10:15-10:30', subject: 'Break', teacher: '', room: '' },
        { time: '10:30-11:15', subject: 'Geography', teacher: 'Mr. Wilson', room: 'Room 302' },
        { time: '11:15-12:00', subject: 'Physics', teacher: 'Dr. Wilson', room: 'Lab 1' },
        { time: '12:00-12:45', subject: 'Lunch', teacher: '', room: '' },
        { time: '12:45-13:30', subject: 'PE', teacher: 'Coach Miller', room: 'Gym' },
        { time: '13:30-14:15', subject: 'Music', teacher: 'Ms. Johnson', room: 'Music Room' }
      ],
      Wednesday: [
        { time: '08:00-08:45', subject: 'Chemistry', teacher: 'Ms. Davis', room: 'Lab 2' },
        { time: '08:45-09:30', subject: 'Mathematics', teacher: 'Mrs. Smith', room: 'Room 101' },
        { time: '09:30-10:15', subject: 'English', teacher: 'Mr. Brown', room: 'Room 205' },
        { time: '10:15-10:30', subject: 'Break', teacher: '', room: '' },
        { time: '10:30-11:15', subject: 'History', teacher: 'Mr. Johnson', room: 'Room 301' },
        { time: '11:15-12:00', subject: 'Biology', teacher: 'Dr. Garcia', room: 'Lab 3' },
        { time: '12:00-12:45', subject: 'Lunch', teacher: '', room: '' },
        { time: '12:45-13:30', subject: 'Computer Science', teacher: 'Ms. Taylor', room: 'Computer Lab' },
        { time: '13:30-14:15', subject: 'Library', teacher: 'Mrs. Lee', room: 'Library' }
      ],
      Thursday: [
        { time: '08:00-08:45', subject: 'Physics', teacher: 'Dr. Wilson', room: 'Lab 1' },
        { time: '08:45-09:30', subject: 'Geography', teacher: 'Mr. Wilson', room: 'Room 302' },
        { time: '09:30-10:15', subject: 'Mathematics', teacher: 'Mrs. Smith', room: 'Room 101' },
        { time: '10:15-10:30', subject: 'Break', teacher: '', room: '' },
        { time: '10:30-11:15', subject: 'English', teacher: 'Mr. Brown', room: 'Room 205' },
        { time: '11:15-12:00', subject: 'Chemistry', teacher: 'Ms. Davis', room: 'Lab 2' },
        { time: '12:00-12:45', subject: 'Lunch', teacher: '', room: '' },
        { time: '12:45-13:30', subject: 'PE', teacher: 'Coach Miller', room: 'Gym' },
        { time: '13:30-14:15', subject: 'Art', teacher: 'Mrs. Anderson', room: 'Art Room' }
      ],
      Friday: [
        { time: '08:00-08:45', subject: 'Biology', teacher: 'Dr. Garcia', room: 'Lab 3' },
        { time: '08:45-09:30', subject: 'History', teacher: 'Mr. Johnson', room: 'Room 301' },
        { time: '09:30-10:15', subject: 'English', teacher: 'Mr. Brown', room: 'Room 205' },
        { time: '10:15-10:30', subject: 'Break', teacher: '', room: '' },
        { time: '10:30-11:15', subject: 'Mathematics', teacher: 'Mrs. Smith', room: 'Room 101' },
        { time: '11:15-12:00', subject: 'Computer Science', teacher: 'Ms. Taylor', room: 'Computer Lab' },
        { time: '12:00-12:45', subject: 'Lunch', teacher: '', room: '' },
        { time: '12:45-13:30', subject: 'Music', teacher: 'Ms. Johnson', room: 'Music Room' },
        { time: '13:30-14:15', subject: 'Study Hall', teacher: 'Mr. Davis', room: 'Room 101' }
      ]
    }
  };

  const currentChild = children.find(child => child.id === selectedChild);
  const currentTimetable = timetable[selectedChild as keyof typeof timetable] || {};

  const getSubjectColor = (subject: string) => {
    const colors = {
      'Mathematics': 'bg-blue-100 text-blue-800',
      'English': 'bg-green-100 text-green-800',
      'Physics': 'bg-purple-100 text-purple-800',
      'Chemistry': 'bg-red-100 text-red-800',
      'Biology': 'bg-emerald-100 text-emerald-800',
      'History': 'bg-orange-100 text-orange-800',
      'Geography': 'bg-yellow-100 text-yellow-800',
      'Computer Science': 'bg-indigo-100 text-indigo-800',
      'PE': 'bg-pink-100 text-pink-800',
      'Art': 'bg-violet-100 text-violet-800',
      'Music': 'bg-cyan-100 text-cyan-800',
      'Library': 'bg-gray-100 text-gray-800',
      'Study Hall': 'bg-slate-100 text-slate-800'
    };
    return colors[subject as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <ParentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Timetable</h1>
                <p className="text-muted-foreground">View your child's class schedule</p>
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

              {/* Weekly Timetable */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                {days.map((day) => (
                  <Card key={day} className="h-fit">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-center text-lg">{day}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 p-4">
                      {(currentTimetable[day] || []).map((period, index) => (
                        <div key={index} className="space-y-1">
                          {period.subject === 'Break' || period.subject === 'Lunch' ? (
                            <div className="p-2 bg-muted rounded text-center">
                              <p className="text-sm font-medium text-muted-foreground">{period.subject}</p>
                              <p className="text-xs text-muted-foreground">{period.time}</p>
                            </div>
                          ) : (
                            <div className="p-3 border rounded-lg space-y-2">
                              <div className="flex items-center justify-between">
                                <Badge className={getSubjectColor(period.subject)}>
                                  {period.subject}
                                </Badge>
                                <span className="text-xs text-muted-foreground">{period.time}</span>
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-1 text-sm">
                                  <User size={12} className="text-muted-foreground" />
                                  <span className="text-muted-foreground">{period.teacher}</span>
                                </div>
                                <div className="flex items-center gap-1 text-sm">
                                  <MapPin size={12} className="text-muted-foreground" />
                                  <span className="text-muted-foreground">{period.room}</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ParentTimetable;