
import React, { createContext, useContext, useState, useEffect } from "react";
import { storageService } from "../ui/local-storage-service";
import { authAPI, User, LoginRequest, RegisterRequest, ApiResponse } from "../../services/api";

// Define user roles
export type UserRole = "Admin" | "Teacher" | "Parent" | "Student" | "staff";

// Define permissions
export type Permission = 
  // Dashboard permissions
  "view_dashboard" | "access_analytics" |
  // Student permissions
  "view_students" | "add_students" | "edit_students" | "delete_students" |
  // Teacher permissions
  "view_teachers" | "add_teachers" | "edit_teachers" | "delete_teachers" |
  // Attendance permissions
  "view_attendance" | "mark_attendance" | "generate_reports" |
  // Exam permissions
  "view_exams" | "create_exams" | "grade_exams" | "publish_results" |
  // Communication permissions
  "send_messages" | "create_announcements" | "moderate_forums" |
  // Settings permissions
  "access_settings" | "manage_system" | "configure_modules" |
  // Lab permissions
  "manage_labs" | "view_lab_usage" | "schedule_labs" |
  // QR permissions
  "generate_qr" | "scan_qr" | "view_entry_logs";

// User interface
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: Permission[];
}

// Define the context
interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterRequest) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  hasPermission: (permission: Permission) => boolean;
  hasRole: (role: UserRole) => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Permission mapping based on roles
const getPermissionsForRole = (role: UserRole): Permission[] => {
  switch (role) {
    case 'Admin':
      return [
        "view_dashboard", "access_analytics", 
        "view_students", "add_students", "edit_students", "delete_students",
        "view_teachers", "add_teachers", "edit_teachers", "delete_teachers",
        "view_attendance", "mark_attendance", "generate_reports",
        "view_exams", "create_exams", "grade_exams", "publish_results",
        "send_messages", "create_announcements", "moderate_forums",
        "access_settings", "manage_system", "configure_modules",
        "manage_labs", "view_lab_usage", "schedule_labs",
        "generate_qr", "scan_qr", "view_entry_logs"
      ];
    case 'Teacher':
      return [
        "view_dashboard", 
        "view_students",
        "view_attendance", "mark_attendance", 
        "view_exams", "create_exams", "grade_exams",
        "send_messages", "create_announcements",
        "view_lab_usage", "schedule_labs",
        "scan_qr", "view_entry_logs"
      ];
    case 'Student':
      return [
        "view_dashboard",
        "view_attendance",
        "view_exams",
        "send_messages"
      ];
    case 'Parent':
      return [
        "view_dashboard",
        "send_messages"
      ];
    default:
      return ["view_dashboard"];
  }
};

// Convert backend user to frontend user
const convertBackendUser = (backendUser: User): AuthUser => {
  const role = backendUser.role as UserRole;
  return {
    id: backendUser.id.toString(),
    name: backendUser.name,
    email: backendUser.email,
    role,
    permissions: getPermissionsForRole(role)
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check if the user is already logged in
    const token = localStorage.getItem('authToken');
    if (token) {
      // Verify token with backend
      authAPI.getProfile()
        .then((response) => {
          if (response.success && response.data) {
            const authUser = convertBackendUser(response.data);
            setUser(authUser);
            setIsAuthenticated(true);
          } else {
            // Invalid token, remove it
            localStorage.removeItem('authToken');
          }
        })
        .catch(() => {
          // Token verification failed, remove it
          localStorage.removeItem('authToken');
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('🚀 Starting login process...', { email, passwordLength: password.length });
      
      const response: ApiResponse<{ user: User; token: string }> = await authAPI.login({ email, password });
      console.log('📡 Login API response:', response);
      
      if (response.success && response.data) {
        const { user: backendUser, token } = response.data;
        console.log('✅ Login successful, user:', backendUser);
        
        const authUser = convertBackendUser(backendUser);
        console.log('🔄 Converted user:', authUser);
        
        setUser(authUser);
        setIsAuthenticated(true);
        localStorage.setItem('authToken', token);
        console.log('💾 Token saved to localStorage');
        return true;
      } else {
        console.log('❌ Login failed - response not successful:', response);
        return false;
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Error status:', error.response.status);
      }
      return false;
    } finally {
      setIsLoading(false);
      console.log('🏁 Login process completed');
    }
  };

  const register = async (userData: RegisterRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await authAPI.register(userData);
      
      if (response.success && response.data) {
        const { user: backendUser, token } = response.data;
        const authUser = convertBackendUser(backendUser);
        
        setUser(authUser);
        setIsAuthenticated(true);
        localStorage.setItem('authToken', token);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('authToken');
  };

  const hasPermission = (permission: Permission): boolean => {
    return user?.permissions.includes(permission) || false;
  };

  const hasRole = (role: UserRole): boolean => {
    return user?.role === role || false;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register,
      logout, 
      isAuthenticated, 
      hasPermission, 
      hasRole,
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
