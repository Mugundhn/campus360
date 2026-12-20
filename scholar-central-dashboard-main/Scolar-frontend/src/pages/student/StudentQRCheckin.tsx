import React, { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import StudentSidebar from '@/components/student/StudentSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, Clock, MapPin, CheckCircle, Camera } from 'lucide-react';

const StudentQRCheckin = () => {
  const [isScanning, setIsScanning] = useState(false);

  const checkInHistory = [
    {
      id: 1,
      location: "Main Library",
      time: "09:30 AM",
      date: "2024-01-15",
      status: "Check In"
    },
    {
      id: 2,
      location: "Main Library",
      time: "11:45 AM",
      date: "2024-01-15",
      status: "Check Out"
    },
    {
      id: 3,
      location: "Computer Lab 1",
      time: "02:15 PM",
      date: "2024-01-14",
      status: "Check In"
    },
    {
      id: 4,
      location: "Computer Lab 1",
      time: "04:00 PM",
      date: "2024-01-14",
      status: "Check Out"
    }
  ];

  const currentStatus = {
    location: "Not checked in",
    time: null,
    isCheckedIn: false
  };

  const handleScanQR = () => {
    setIsScanning(true);
    // Simulate QR code scanning
    setTimeout(() => {
      setIsScanning(false);
      // Handle successful scan here
    }, 2000);
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <StudentSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-card border-b border-border px-6 py-4">
            <h1 className="text-2xl font-bold text-foreground">QR Check-in</h1>
            <p className="text-muted-foreground">Scan QR codes to check in/out of facilities</p>
          </header>
          
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Current Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin size={20} />
                    Current Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-medium">
                        {currentStatus.isCheckedIn ? `Checked in at ${currentStatus.location}` : "Not checked in"}
                      </p>
                      {currentStatus.time && (
                        <p className="text-muted-foreground">Since {currentStatus.time}</p>
                      )}
                    </div>
                    <Badge variant={currentStatus.isCheckedIn ? "default" : "outline"}>
                      {currentStatus.isCheckedIn ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* QR Scanner */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <QrCode size={20} />
                    QR Code Scanner
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-4">
                    <div className="bg-muted rounded-lg p-8 mx-auto max-w-sm">
                      {isScanning ? (
                        <div className="space-y-4">
                          <Camera size={64} className="mx-auto text-muted-foreground animate-pulse" />
                          <p className="text-muted-foreground">Scanning QR code...</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <QrCode size={64} className="mx-auto text-muted-foreground" />
                          <p className="text-muted-foreground">
                            Position the QR code within the frame to scan
                          </p>
                        </div>
                      )}
                    </div>
                    <Button 
                      onClick={handleScanQR} 
                      disabled={isScanning}
                      className="w-full max-w-sm"
                    >
                      {isScanning ? "Scanning..." : "Start QR Scan"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Check-in History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock size={20} />
                    Recent Check-ins
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {checkInHistory.map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                            {entry.status === "Check In" ? (
                              <CheckCircle size={20} className="text-green-600" />
                            ) : (
                              <QrCode size={20} className="text-red-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{entry.location}</p>
                            <p className="text-sm text-muted-foreground">
                              {entry.date} at {entry.time}
                            </p>
                          </div>
                        </div>
                        <Badge variant={entry.status === "Check In" ? "default" : "outline"}>
                          {entry.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Instructions */}
              <Card>
                <CardHeader>
                  <CardTitle>How to Use QR Check-in</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">1</span>
                      <p>Find the QR code displayed at the facility entrance</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">2</span>
                      <p>Click "Start QR Scan" button above</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">3</span>
                      <p>Point your camera at the QR code until it's recognized</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">4</span>
                      <p>You'll receive confirmation of successful check-in/out</p>
                    </div>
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

export default StudentQRCheckin;