
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './components/auth/AuthContext';
import { TooltipProvider } from './components/ui/tooltip';
import { Toaster } from './components/ui/toaster';
import { Toaster as Sonner } from './components/ui/sonner';

// Pages
import LoginPage from './components/auth/LoginPage';
import UnauthorizedPage from './components/UnauthorizedPage';
import RoleBasedRouter from './components/login/RoleBasedRouter';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import FeeManagement from './pages/admin/FeeManagement';
import QREntryManagement from './pages/QREntryManagement';
import Payroll from './pages/admin/Payroll';
import HostelManagement from './pages/admin/HostelManagement';
import LibraryManagement from './pages/admin/LibraryManagement';
import TransportManagement from './pages/admin/TransportManagement';
import CardManagement from './pages/admin/CardManagement';
import WalletManagement from './pages/admin/WalletManagement';
import CanteenManagement from './pages/admin/CanteenManagement';
import MerchantManagement from './pages/admin/MerchantManagement';
import EventManagement from './pages/admin/EventManagement';
import Analytics from './pages/admin/Analytics';
import AuditLogs from './pages/admin/AuditLogs';
import Settings from './pages/admin/Settings';
import SystemSettings from './pages/admin/SystemSettings';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherAttendance from './pages/teacher/TeacherAttendance';
import TeacherAssignments from './pages/teacher/TeacherAssignments';
import TeacherExams from './pages/teacher/TeacherExams';
import TeacherMessages from './pages/teacher/TeacherMessages';
import TeacherPayroll from './pages/teacher/TeacherPayroll';
import TeacherPerformance from './pages/teacher/TeacherPerformance';
import TeacherQRAttendance from './pages/teacher/TeacherQRAttendance';
import TeacherSettings from './pages/teacher/TeacherSettings';
import TeacherTimetable from './pages/teacher/TeacherTimetable';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAssignments from './pages/student/StudentAssignments';
import StudentEvents from './pages/student/StudentEvents';
import StudentExams from './pages/student/StudentExams';
import StudentHostel from './pages/student/StudentHostel';
import ParentHostel from './pages/parent/ParentHostel';
import StudentLibrary from './pages/student/StudentLibrary';
import TeacherLibrary from './pages/teacher/TeacherLibrary';
import ParentLibrary from './pages/parent/ParentLibrary';
import StudentNotifications from './pages/student/StudentNotifications';
import StudentQRCheckin from './pages/student/StudentQRCheckin';
import StudentTimetable from './pages/student/StudentTimetable';
import StudentTransport from './pages/student/StudentTransport';
import StudentCard from './pages/student/StudentCard';
import StudentWallet from './pages/student/StudentWallet';
import StudentMerchants from './pages/student/StudentMerchants';

// Parent Pages
import ParentDashboard from './pages/parent/ParentDashboard';
import ParentAssignments from './pages/parent/ParentAssignments';
import ParentCommunication from './pages/parent/ParentCommunication';
import ParentEvents from './pages/parent/ParentEvents';
import ParentFees from './pages/parent/ParentFees';
import ParentNotifications from './pages/parent/ParentNotifications';
import ParentResults from './pages/parent/ParentResults';
import ParentTimetable from './pages/parent/ParentTimetable';
import ParentTransport from './pages/parent/ParentTransport';
import ParentCard from './pages/parent/ParentCard';
import ParentWallet from './pages/parent/ParentWallet';
import ParentMerchants from './pages/parent/ParentMerchants';

// Other Pages
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Attendance from './pages/Attendance';
import Communication from './pages/Communication';
import LabManagement from './pages/LabManagement';
import Index from './pages/Index';

// Protected Route Component
import AdminLeave from './pages/admin/AdminLeave';
import TeacherLeave from './pages/teacher/TeacherLeave';
import TeacherLabs from './pages/teacher/TeacherLabs';
import StudentLeave from './pages/student/StudentLeave';
import ParentLeave from './pages/parent/ParentLeave';
import AdminTimetable from './pages/admin/AdminTimetable';
import StudentFees from './pages/student/StudentFees';
import ProtectedRoute from './components/auth/ProtectedRoute';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Authentication Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            
            <Route path="/admin/leave" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <AdminLeave />
              </ProtectedRoute>
            } />
            <Route path="/teacher/leave" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherLeave />
              </ProtectedRoute>
            } />
            <Route path="/student/leave" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentLeave />
              </ProtectedRoute>
            } />
            <Route path="/parent/leave" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentLeave />
              </ProtectedRoute>
            } />
            <Route path="/admin/timetable" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <AdminTimetable />
              </ProtectedRoute>
            } />
            <Route path="/timetable" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <AdminTimetable />
              </ProtectedRoute>
            } />
            <Route path="/fees" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <FeeManagement />
              </ProtectedRoute>
            } />
            <Route path="/student/fees" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentFees />
              </ProtectedRoute>
            } />
            <Route path="/teacher/library" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherLibrary />
              </ProtectedRoute>
            } />
            <Route path="/parent/library" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentLibrary />
              </ProtectedRoute>
            } />
            <Route path="/parent/hostel" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentHostel />
              </ProtectedRoute>
            } />
            {/* Root route - redirects based on role */}
            <Route path="/" element={<RoleBasedRouter />} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/user-management" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <UserManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/fees" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <FeeManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/qr-entry" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <QREntryManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/payroll" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <Payroll />
              </ProtectedRoute>
            } />
            <Route path="/admin/hostel" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <HostelManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/library" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <LibraryManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/wallet" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <WalletManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/canteen" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <CanteenManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/merchants" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <MerchantManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/cards" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <CardManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/transport" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <TransportManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/events" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <EventManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <Analytics />
              </ProtectedRoute>
            } />
            <Route path="/admin/audit-logs" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <AuditLogs />
              </ProtectedRoute>
            } />
            <Route path="/admin/settings" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/admin/system-settings" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <SystemSettings />
              </ProtectedRoute>
            } />
            
            {/* Teacher Routes */}
            <Route path="/teacher/dashboard" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherDashboard />
              </ProtectedRoute>
            } />
            <Route path="/teacher/attendance" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherAttendance />
              </ProtectedRoute>
            } />
            <Route path="/teacher/assignments" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherAssignments />
              </ProtectedRoute>
            } />
            <Route path="/teacher/exams" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherExams />
              </ProtectedRoute>
            } />
            <Route path="/teacher/messages" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherMessages />
              </ProtectedRoute>
            } />
            <Route path="/teacher/payroll" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherPayroll />
              </ProtectedRoute>
            } />
            <Route path="/teacher/performance" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherPerformance />
              </ProtectedRoute>
            } />
            <Route path="/teacher/qr-attendance" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherQRAttendance />
              </ProtectedRoute>
            } />
            <Route path="/teacher/settings" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherSettings />
              </ProtectedRoute>
            } />
            <Route path="/teacher/timetable" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherTimetable />
              </ProtectedRoute>
            } />
            
            {/* Student Routes */}
            <Route path="/student/dashboard" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/assignments" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentAssignments />
              </ProtectedRoute>
            } />
            <Route path="/student/events" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentEvents />
              </ProtectedRoute>
            } />
            <Route path="/student/exams" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentExams />
              </ProtectedRoute>
            } />
            <Route path="/student/hostel" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentHostel />
              </ProtectedRoute>
            } />
            <Route path="/student/library" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentLibrary />
              </ProtectedRoute>
            } />
            <Route path="/student/notifications" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentNotifications />
              </ProtectedRoute>
            } />
            <Route path="/student/qr-checkin" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentQRCheckin />
              </ProtectedRoute>
            } />
            <Route path="/student/timetable" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentTimetable />
              </ProtectedRoute>
            } />
            <Route path="/student/wallet" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentWallet />
              </ProtectedRoute>
            } />
            <Route path="/student/merchants" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentMerchants />
              </ProtectedRoute>
            } />
            <Route path="/student/card" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentCard />
              </ProtectedRoute>
            } />
            <Route path="/student/transport" element={
              <ProtectedRoute requiredRoles={["Student"]}>
                <StudentTransport />
              </ProtectedRoute>
            } />
            
            {/* Parent Routes */}
            <Route path="/parent/dashboard" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/parent/assignments" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentAssignments />
              </ProtectedRoute>
            } />
            <Route path="/parent/communication" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentCommunication />
              </ProtectedRoute>
            } />
            <Route path="/parent/events" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentEvents />
              </ProtectedRoute>
            } />
            <Route path="/parent/fees" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentFees />
              </ProtectedRoute>
            } />
            <Route path="/parent/notifications" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentNotifications />
              </ProtectedRoute>
            } />
            <Route path="/parent/results" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentResults />
              </ProtectedRoute>
            } />
            <Route path="/parent/timetable" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentTimetable />
              </ProtectedRoute>
            } />
            <Route path="/parent/wallet" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentWallet />
              </ProtectedRoute>
            } />
            <Route path="/parent/merchants" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentMerchants />
              </ProtectedRoute>
            } />
            <Route path="/parent/card" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentCard />
              </ProtectedRoute>
            } />
            <Route path="/parent/transport" element={
              <ProtectedRoute requiredRoles={["Parent"]}>
                <ParentTransport />
              </ProtectedRoute>
            } />
            
            {/* Other Routes */}
            <Route path="/students" element={<Students />} />
            <Route path="/teachers" element={<Teachers />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/communication" element={<Communication />} />
            <Route path="/lab-management" element={
              <ProtectedRoute requiredRoles={["Admin"]}>
                <LabManagement />
              </ProtectedRoute>
            } />
            <Route path="/teacher/labs" element={
              <ProtectedRoute requiredRoles={["Teacher"]}>
                <TeacherLabs />
              </ProtectedRoute>
            } />
            <Route path="/index" element={<Index />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
