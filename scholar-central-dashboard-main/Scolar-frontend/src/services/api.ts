import axios, { AxiosInstance, AxiosResponse } from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    console.error('API Error:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error message:', error.message);
    }
    
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'Admin' | 'Teacher' | 'Student' | 'Parent';
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: number;
  userId: number;
  classId?: number;
  name: string;
  rollNumber: string;
  class: string;
  section: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  address?: string;
  phone?: string;
  emergencyContact?: string;
  isActive: boolean;
  user?: User;
  classDetails?: Class;
}

export interface Teacher {
  id: number;
  userId: number;
  name: string;
  employeeId: string;
  subject: string;
  qualification?: string;
  experience: number;
  phone?: string;
  address?: string;
  joiningDate: string;
  isActive: boolean;
  user?: User;
}

export interface Class {
  id: number;
  teacherId?: number;
  name: string;
  grade: number;
  section: string;
  capacity: number;
  academicYear: string;
  isActive: boolean;
  teacher?: Teacher;
  students?: Student[];
}

export interface Attendance {
  id: number;
  studentId: number;
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day';
  remarks?: string;
  markedBy: number;
  markedAt: string;
  student?: Student;
}

export interface Grade {
  id: number;
  studentId: number;
  teacherId: number;
  subject: string;
  marks: number;
  maxMarks: number;
  examType: 'Mid Term' | 'Final Term' | 'Unit Test' | 'Assignment' | 'Project';
  examDate: string;
  remarks?: string;
  academicYear: string;
  semester?: 'First' | 'Second' | 'Third' | 'Fourth';
  student?: Student;
  teacher?: Teacher;
}

export interface Notice {
  id: number;
  createdBy: number;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  targetAudience: 'All' | 'Students' | 'Teachers' | 'Parents' | 'Admin';
  isPublished: boolean;
  publishedAt?: string;
  expiresAt?: string;
  attachments?: string;
  creator?: User;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// Authentication API
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<ApiResponse<{ user: User; token: string }>> => {
    console.log('🌐 Making login API request to:', `${API_BASE_URL}/api/auth/login`);
    console.log('📤 Request payload:', credentials);
    const response = await api.post('/api/auth/login', credentials);
    console.log('📥 Raw API response:', response);
    return response.data;
  },

  register: async (userData: RegisterRequest): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const response = await api.get('/api/auth/profile');
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getAll: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get('/api/users');
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<User>> => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  update: async (id: number, data: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await api.put(`/api/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/users/${id}`);
    return response.data;
  },
};

// Students API
export const studentsAPI = {
  getAll: async (): Promise<ApiResponse<Student[]>> => {
    const response = await api.get('/api/students');
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Student>> => {
    const response = await api.get(`/api/students/${id}`);
    return response.data;
  },

  create: async (data: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Student>> => {
    const response = await api.post('/api/students', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Student>): Promise<ApiResponse<Student>> => {
    const response = await api.put(`/api/students/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/students/${id}`);
    return response.data;
  },
};

// Teachers API
export const teachersAPI = {
  getAll: async (): Promise<ApiResponse<Teacher[]>> => {
    const response = await api.get('/api/teachers');
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Teacher>> => {
    const response = await api.get(`/api/teachers/${id}`);
    return response.data;
  },

  create: async (data: Omit<Teacher, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Teacher>> => {
    const response = await api.post('/api/teachers', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Teacher>): Promise<ApiResponse<Teacher>> => {
    const response = await api.put(`/api/teachers/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/teachers/${id}`);
    return response.data;
  },
};

// Classes API
export const classesAPI = {
  getAll: async (): Promise<ApiResponse<Class[]>> => {
    const response = await api.get('/api/classes');
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Class>> => {
    const response = await api.get(`/api/classes/${id}`);
    return response.data;
  },

  create: async (data: Omit<Class, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Class>> => {
    const response = await api.post('/api/classes', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Class>): Promise<ApiResponse<Class>> => {
    const response = await api.put(`/api/classes/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/api/classes/${id}`);
    return response.data;
  },
};

// Attendance API
export const attendanceAPI = {
  mark: async (data: Omit<Attendance, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Attendance>> => {
    const response = await api.post('/api/attendance', data);
    return response.data;
  },

  getByStudent: async (studentId: number): Promise<ApiResponse<Attendance[]>> => {
    const response = await api.get(`/api/attendance/student/${studentId}`);
    return response.data;
  },

  getByClass: async (classId: number): Promise<ApiResponse<Attendance[]>> => {
    const response = await api.get(`/api/attendance/class/${classId}`);
    return response.data;
  },
};

// Grades API
export const gradesAPI = {
  assign: async (data: Omit<Grade, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Grade>> => {
    const response = await api.post('/api/grades', data);
    return response.data;
  },

  getByStudent: async (studentId: number): Promise<ApiResponse<Grade[]>> => {
    const response = await api.get(`/api/grades/student/${studentId}`);
    return response.data;
  },

  update: async (id: number, data: Partial<Grade>): Promise<ApiResponse<Grade>> => {
    const response = await api.put(`/api/grades/${id}`, data);
    return response.data;
  },
};

// Notices API
export const noticesAPI = {
  create: async (data: Omit<Notice, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Notice>> => {
    const response = await api.post('/api/notices', data);
    return response.data;
  },

  getAll: async (): Promise<ApiResponse<Notice[]>> => {
    const response = await api.get('/api/notices');
    return response.data;
  },
};

// Health check
export const healthAPI = {
  check: async (): Promise<ApiResponse<{ timestamp: string; version: string }>> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
