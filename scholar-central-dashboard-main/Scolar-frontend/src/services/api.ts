import { supabase } from './supabaseClient';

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
  id: string;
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
  userId: string;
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
  userId: string;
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
  markedBy: string;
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
  createdBy: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  targetAudience: 'All' | 'Students' | 'Teachers' | 'Parents' | 'Admin';
  isPublished: boolean;
  publishedAt?: string;
  expiresAt?: string;
  attachments?: string[];
  creator?: User;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// ---- helpers: Supabase (snake_case) <-> app models (camelCase) ----
const toCamel = (k: string) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const toSnake = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const mapKeys = (o: any, fn: (k: string) => string): any =>
  Array.isArray(o) ? o.map((x) => mapKeys(x, fn))
  : o && typeof o === 'object' && !(o instanceof Date)
    ? Object.fromEntries(Object.entries(o).map(([k, v]) => [fn(k), mapKeys(v, fn)]))
    : o;
export const fromDb = <T>(row: any): T => {
  const out = mapKeys(row, toCamel);
  if (out && 'classLabel' in out) { out.class = out.classLabel; delete out.classLabel; }
  return out as T;
};
export const toDb = (data: any) => {
  const d = { ...data };
  if ('class' in d) { d.classLabel = d.class; delete d.class; }
  // drop joined/relational and read-only fields
  for (const k of ['user', 'student', 'teacher', 'creator', 'students', 'classDetails', 'id', 'createdAt', 'updatedAt'])
    delete d[k];
  return mapKeys(d, toSnake);
};

async function run<T>(q: PromiseLike<{ data: any; error: any }>, message = 'OK'): Promise<ApiResponse<T>> {
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return { success: true, message, data: data == null ? undefined : fromDb<T>(data) };
}

const crud = <T extends { id: number }>(table: string, select = '*') => ({
  getAll: () => run<T[]>(supabase.from(table).select(select).order('id')),
  getById: (id: number) => run<T>(supabase.from(table).select(select).eq('id', id).single()),
  create: (data: any) => run<T>(supabase.from(table).insert(toDb(data)).select(select).single()),
  update: (id: number, data: any) =>
    run<T>(supabase.from(table).update(toDb(data)).eq('id', id).select(select).single()),
  delete: async (id: number): Promise<ApiResponse<void>> => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Deleted' };
  },
});

const getProfileById = async (id: string): Promise<User> => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (error) throw new Error(error.message);
  return fromDb<User>(data);
};

// Authentication API (Supabase Auth)
export const authAPI = {
  login: async (c: LoginRequest): Promise<ApiResponse<{ user: User; token: string }>> => {
    const { data, error } = await supabase.auth.signInWithPassword(c);
    if (error || !data.session) return { success: false, message: error?.message ?? 'Login failed' };
    const user = await getProfileById(data.user.id);
    await supabase.from('profiles').update({ last_login: new Date().toISOString() }).eq('id', data.user.id);
    return { success: true, message: 'OK', data: { user, token: data.session.access_token } };
  },

  // NOTE: the requested role is ignored by the DB trigger (new accounts are Students);
  // an admin promotes users afterwards.
  register: async (u: RegisterRequest): Promise<ApiResponse<{ user: User; token: string }>> => {
    const { data, error } = await supabase.auth.signUp({
      email: u.email, password: u.password, options: { data: { name: u.name } },
    });
    if (error || !data.user) return { success: false, message: error?.message ?? 'Registration failed' };
    if (!data.session) return { success: false, message: 'Check your email to confirm your account' };
    const user = await getProfileById(data.user.id);
    return { success: true, message: 'OK', data: { user, token: data.session.access_token } };
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { success: false, message: error?.message ?? 'Not signed in' };
    return { success: true, message: 'OK', data: await getProfileById(data.user.id) };
  },

  logout: async () => { await supabase.auth.signOut(); },
};

// Users API (profiles)
export const usersAPI = {
  getAll: () => run<User[]>(supabase.from('profiles').select('*').order('created_at')),
  getById: (id: string) => run<User>(supabase.from('profiles').select('*').eq('id', id).single()),
  update: (id: string, data: Partial<User>) =>
    run<User>(supabase.from('profiles').update(toDb(data)).eq('id', id).select('*').single()),
  // Removes the profile row; deleting the auth account itself needs a server-side admin call.
  delete: async (id: string): Promise<ApiResponse<void>> => {
    const { error } = await supabase.from('profiles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true, message: 'Deleted' };
  },
};

export const studentsAPI = crud<Student>('students');
export const teachersAPI = crud<Teacher>('teachers');
export const classesAPI = crud<Class>('classes');

export const attendanceAPI = {
  mark: (data: any) =>
    run<Attendance>(supabase.from('attendance').upsert(toDb(data), { onConflict: 'student_id,date' }).select('*').single()),
  getByStudent: (studentId: number) =>
    run<Attendance[]>(supabase.from('attendance').select('*').eq('student_id', studentId).order('date', { ascending: false })),
  getByClass: async (classId: number) => {
    const { data: ids, error } = await supabase.from('students').select('id').eq('class_id', classId);
    if (error) throw new Error(error.message);
    return run<Attendance[]>(supabase.from('attendance').select('*').in('student_id', (ids ?? []).map((s) => s.id)));
  },
};

export const gradesAPI = {
  assign: (data: any) => run<Grade>(supabase.from('grades').insert(toDb(data)).select('*').single()),
  getByStudent: (studentId: number) =>
    run<Grade[]>(supabase.from('grades').select('*').eq('student_id', studentId).order('exam_date', { ascending: false })),
  update: (id: number, data: Partial<Grade>) =>
    run<Grade>(supabase.from('grades').update(toDb(data)).eq('id', id).select('*').single()),
};

export const noticesAPI = {
  create: (data: any) => run<Notice>(supabase.from('notices').insert(toDb(data)).select('*').single()),
  getAll: () => run<Notice[]>(supabase.from('notices').select('*').order('created_at', { ascending: false })),
};

// Health check: a trivial query proves the project is reachable
export const healthAPI = {
  check: async (): Promise<ApiResponse<{ timestamp: string; version: string }>> => {
    const { error } = await supabase.from('classes').select('id').limit(1);
    if (error) throw new Error(error.message);
    return { success: true, message: 'OK', data: { timestamp: new Date().toISOString(), version: 'supabase' } };
  },
};
