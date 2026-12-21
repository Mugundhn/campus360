// React-Query hooks over Supabase for the core school data.
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import { fromDb, toDb, Student, Teacher, Class, Attendance, Grade, Notice, User } from './api';

const unwrap = <T,>({ data, error }: { data: any; error: any }): T => {
  if (error) throw new Error(error.message);
  return fromDb<T>(data);
};

// ------------------------------------------------------------------ classes
export const useClasses = () =>
  useQuery({
    queryKey: ['classes'],
    queryFn: async () => unwrap<Class[]>(await supabase.from('classes').select('*').order('name')),
  });

// ----------------------------------------------------------------- students
export type StudentRow = Student & { className: string };
const mapStudent = (s: any): StudentRow => ({ ...s, className: s.classInfo?.name ?? s.class ?? '' });

export const useStudents = () =>
  useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const rows = unwrap<any[]>(
        await supabase.from('students').select('*, class_info:classes(id,name,grade,section)').order('roll_number'));
      return rows.map(mapStudent);
    },
  });

export const useClassStudents = (classId?: number) =>
  useQuery({
    queryKey: ['students', 'class', classId],
    enabled: !!classId,
    queryFn: async () =>
      unwrap<Student[]>(await supabase.from('students').select('*').eq('class_id', classId!).order('roll_number')),
  });

/** The student record(s) the signed-in user may view: own record (Student) or children (Parent). */
export const useMyStudents = () =>
  useQuery({
    queryKey: ['my-students'],
    queryFn: async () => {
      // RLS already limits rows to own record / linked children for these roles.
      const rows = unwrap<any[]>(
        await supabase.from('students').select('*, class_info:classes(id,name,grade,section)').order('name'));
      return rows.map(mapStudent);
    },
  });

const invalidate = (qc: ReturnType<typeof useQueryClient>, ...keys: string[]) =>
  keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

export const useSaveStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (s: Partial<Student> & { id?: number }) => {
      const payload = toDb(s);
      const q = s.id
        ? supabase.from('students').update(payload).eq('id', s.id)
        : supabase.from('students').insert(payload);
      const { error } = await q;
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'students', 'counts'),
  });
};

export const useDeleteStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'students', 'counts'),
  });
};

// ----------------------------------------------------------------- teachers
export const useTeachers = () =>
  useQuery({
    queryKey: ['teachers'],
    queryFn: async () => unwrap<Teacher[]>(await supabase.from('teachers').select('*').order('employee_id')),
  });

export const useSaveTeacher = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (t: Partial<Teacher> & { id?: number }) => {
      const payload = toDb(t);
      const q = t.id
        ? supabase.from('teachers').update(payload).eq('id', t.id)
        : supabase.from('teachers').insert(payload);
      const { error } = await q;
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'teachers', 'counts'),
  });
};

export const useDeleteTeacher = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('teachers').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'teachers', 'counts'),
  });
};

/** The teachers row of the signed-in teacher (needed as grades.teacher_id). */
export const useMyTeacher = (userId?: string) =>
  useQuery({
    queryKey: ['my-teacher', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from('teachers').select('*').eq('user_id', userId!).maybeSingle();
      if (error) throw new Error(error.message);
      return data ? fromDb<Teacher>(data) : null;
    },
  });

// --------------------------------------------------------------- attendance
export const useClassAttendance = (classId: number | undefined, date: string) =>
  useQuery({
    queryKey: ['attendance', classId, date],
    enabled: !!classId,
    queryFn: async () => {
      const { data: kids, error } = await supabase.from('students').select('id').eq('class_id', classId!);
      if (error) throw new Error(error.message);
      const ids = (kids ?? []).map((k) => k.id);
      if (!ids.length) return [] as Attendance[];
      return unwrap<Attendance[]>(
        await supabase.from('attendance').select('*').eq('date', date).in('student_id', ids));
    },
  });

export const useSaveAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (rows: { studentId: number; date: string; status: Attendance['status']; markedBy: string }[]) => {
      const { error } = await supabase
        .from('attendance')
        .upsert(rows.map((r) => toDb(r)), { onConflict: 'student_id,date' });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'attendance', 'attendance-summary', 'counts'),
  });
};

/** Attendance rows for a date with student info (admin overview). */
export const useAttendanceOn = (date: string) =>
  useQuery({
    queryKey: ['attendance-summary', date],
    queryFn: async () =>
      unwrap<any[]>(
        await supabase.from('attendance')
          .select('*, student:students(id,name,roll_number,class_label,section)')
          .eq('date', date).order('student_id')),
  });

export const useStudentAttendance = (studentId?: number) =>
  useQuery({
    queryKey: ['attendance', 'student', studentId],
    enabled: !!studentId,
    queryFn: async () =>
      unwrap<Attendance[]>(
        await supabase.from('attendance').select('*').eq('student_id', studentId!).order('date', { ascending: false }).limit(60)),
  });

// ------------------------------------------------------------------- grades
export type GradeRow = Grade & { student?: { name: string; rollNumber: string }; };

export const useGrades = (studentId?: number) =>
  useQuery({
    queryKey: ['grades', studentId ?? 'all'],
    queryFn: async () => {
      let q = supabase.from('grades').select('*, student:students(name,roll_number)').order('exam_date', { ascending: false });
      if (studentId) q = q.eq('student_id', studentId);
      return unwrap<GradeRow[]>(await q);
    },
  });

export const useSaveGrade = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (g: Partial<Grade> & { id?: number }) => {
      const payload = toDb(g);
      const q = g.id ? supabase.from('grades').update(payload).eq('id', g.id) : supabase.from('grades').insert(payload);
      const { error } = await q;
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'grades', 'counts'),
  });
};

export const useDeleteGrade = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('grades').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'grades'),
  });
};

/** Letter grade for a percentage. */
export const letterGrade = (pct: number) =>
  pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'D';

// ------------------------------------------------------------------ notices
export const useNotices = () =>
  useQuery({
    queryKey: ['notices'],
    queryFn: async () =>
      unwrap<(Notice & { creator?: { name: string } })[]>(
        await supabase.from('notices').select('*, creator:profiles(name)').order('created_at', { ascending: false })),
  });

export const useSaveNotice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (n: Partial<Notice> & { id?: number }) => {
      const payload = toDb(n);
      if (n.isPublished && !n.publishedAt) payload.published_at = new Date().toISOString();
      const q = n.id ? supabase.from('notices').update(payload).eq('id', n.id) : supabase.from('notices').insert(payload);
      const { error } = await q;
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'notices', 'counts'),
  });
};

export const useDeleteNotice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('notices').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'notices', 'counts'),
  });
};

// ----------------------------------------------------------------- profiles
export const useProfiles = () =>
  useQuery({
    queryKey: ['profiles'],
    queryFn: async () => unwrap<User[]>(await supabase.from('profiles').select('*').order('created_at')),
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Partial<User>) => {
      const { error } = await supabase.from('profiles').update(toDb(patch)).eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'profiles'),
  });
};

// ------------------------------------------------------------------ counts
export const useCounts = () =>
  useQuery({
    queryKey: ['counts'],
    queryFn: async () => {
      const head = (t: string, f?: (q: any) => any) => {
        const q = supabase.from(t).select('*', { count: 'exact', head: true });
        return (f ? f(q) : q).then((r: any) => r.count ?? 0);
      };
      const today = new Date().toISOString().split('T')[0];
      const [students, teachers, classes, notices, presentToday, markedToday, profiles] = await Promise.all([
        head('students'), head('teachers'), head('classes'),
        head('notices', (q) => q.eq('is_published', true)),
        head('attendance', (q) => q.eq('date', today).in('status', ['Present', 'Late', 'Half Day'])),
        head('attendance', (q) => q.eq('date', today)),
        head('profiles'),
      ]);
      return { students, teachers, classes, notices, presentToday, markedToday, profiles };
    },
  });

/**
 * Create a login for someone else without disturbing the admin's own session.
 * Uses a throw-away client (no session persistence). The signup trigger creates the
 * profile as 'Student'; the caller then promotes the role if needed.
 */
export const createAccount = async (u: { name: string; email: string; password: string }): Promise<string> => {
  const tmp = createClient(import.meta.env.VITE_SUPABASE_URL as string, import.meta.env.VITE_SUPABASE_ANON_KEY as string,
    { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'campus360-admin-create' } });
  const { data, error } = await tmp.auth.signUp({ email: u.email, password: u.password, options: { data: { name: u.name } } });
  if (error || !data.user) throw new Error(error?.message ?? 'Sign-up failed');
  return data.user.id;
};

// ------------------------------------------------------------ notifications
export interface AppNotification {
  id: number; userId: string; type: 'Absence' | 'Marks' | 'Leave' | 'Notice' | 'General';
  title: string; body: string | null; studentId: number | null; refDate: string | null; isRead: boolean; createdAt: string;
}

export const useNotifications = (limit = 50) =>
  useQuery({
    queryKey: ['notifications', limit],
    refetchInterval: 30000,
    queryFn: async () =>
      unwrap<AppNotification[]>(
        await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(limit)),
  });

export const useMarkNotificationsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids?: number[]) => {
      let q = supabase.from('notifications').update({ is_read: true });
      q = ids ? q.in('id', ids) : q.eq('is_read', false);
      const { error } = await q;
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'notifications'),
  });
};

export const useDeleteNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('notifications').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'notifications'),
  });
};

// -------------------------------------------------------------------- leave
export interface LeaveRequest {
  id: number; studentId: number; requestedBy: string; fromDate: string; toDate: string; reason: string;
  status: 'Pending' | 'Approved' | 'Rejected'; reviewedBy: string | null; reviewedAt: string | null;
  reviewNote: string | null; createdAt: string;
  student?: { name: string; rollNumber: string; classLabel?: string | null } | null;
}

export const useLeaves = () =>
  useQuery({
    queryKey: ['leaves'],
    queryFn: async () =>
      unwrap<LeaveRequest[]>(
        await supabase.from('leave_requests')
          .select('*, student:students(name, roll_number, class_label)')
          .order('created_at', { ascending: false })),
  });

export const useCreateLeave = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (l: { studentId: number; requestedBy: string; fromDate: string; toDate: string; reason: string }) => {
      const { error } = await supabase.from('leave_requests').insert({
        student_id: l.studentId, requested_by: l.requestedBy, from_date: l.fromDate, to_date: l.toDate, reason: l.reason,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'leaves', 'notifications'),
  });
};

export const useReviewLeave = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: number; status: 'Approved' | 'Rejected'; reviewedBy: string; note?: string }) => {
      const { error } = await supabase.from('leave_requests')
        .update({ status: v.status, reviewed_by: v.reviewedBy, reviewed_at: new Date().toISOString(), review_note: v.note || null })
        .eq('id', v.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'leaves', 'notifications'),
  });
};

export const useCancelLeave = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('leave_requests').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'leaves'),
  });
};

// ------------------------------------------------------- labs and inventory
export interface Lab { id: number; name: string; room: string | null; capacity: number; status: 'Available' | 'Maintenance'; inChargeId: number | null; notes: string | null }
export interface LabBooking {
  id: number; labId: number; bookedBy: string; classId: number | null; purpose: string; bookingDate: string;
  startTime: string; endTime: string; status: 'Scheduled' | 'Cancelled' | 'Completed';
  lab?: { name: string } | null; booker?: { name: string } | null; classInfo?: { name: string } | null;
}
export interface InventoryItem {
  id: number; labId: number | null; name: string; category: string; sku: string | null; unit: string; quantity: number;
  minQuantity: number; condition: 'Good' | 'Needs Repair' | 'Retired'; lastMaintenance: string | null; notes: string | null;
  lab?: { name: string } | null;
}
export interface StockTxn {
  id: number; itemId: number; type: 'Restock' | 'Issue' | 'Return' | 'Damaged' | 'Adjust'; quantity: number;
  issuedTo: string | null; note: string | null; createdAt: string;
  item?: { name: string; unit: string } | null; user?: { name: string } | null;
}

const friendly = (m: string) =>
  /exclusion|overlap|conflicting/i.test(m) ? 'That lab is already booked for an overlapping time.' : m;

const makeSave = (table: string, key: string[]) => () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: any) => {
      const payload = toDb(v);
      const q = v.id ? supabase.from(table).update(payload).eq('id', v.id) : supabase.from(table).insert(payload);
      const { error } = await q;
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, ...key),
  });
};
const makeRemove = (table: string, key: string[]) => () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, ...key),
  });
};

export const useLabs = () =>
  useQuery({ queryKey: ['labs'], queryFn: async () => unwrap<Lab[]>(await supabase.from('labs').select('*').order('name')) });
export const useSaveLab = makeSave('labs', ['labs']);
export const useDeleteLab = makeRemove('labs', ['labs', 'bookings', 'inventory']);

export const useBookings = () =>
  useQuery({
    queryKey: ['bookings'],
    queryFn: async () =>
      unwrap<LabBooking[]>(
        await supabase.from('lab_bookings')
          .select('*, lab:labs(name), booker:profiles!lab_bookings_booked_by_fkey(name), class_info:classes(name)')
          .order('booking_date', { ascending: false }).order('start_time')),
  });
export const useSaveBooking = makeSave('lab_bookings', ['bookings']);
export const useDeleteBooking = makeRemove('lab_bookings', ['bookings']);

export const useInventory = () =>
  useQuery({
    queryKey: ['inventory'],
    queryFn: async () =>
      unwrap<InventoryItem[]>(await supabase.from('inventory_items').select('*, lab:labs(name)').order('name')),
  });
export const useSaveItem = makeSave('inventory_items', ['inventory']);
export const useDeleteItem = makeRemove('inventory_items', ['inventory', 'stock-log']);

export const useStockLog = () =>
  useQuery({
    queryKey: ['stock-log'],
    queryFn: async () =>
      unwrap<StockTxn[]>(
        await supabase.from('inventory_transactions')
          .select('*, item:inventory_items(name, unit), user:profiles!inventory_transactions_by_user_fkey(name)')
          .order('created_at', { ascending: false }).limit(100)),
  });

export const useStockMove = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: { itemId: number; type: StockTxn['type']; quantity: number; issuedTo?: string; note?: string; byUser: string }) => {
      const { error } = await supabase.from('inventory_transactions').insert({
        item_id: m.itemId, type: m.type, quantity: m.quantity, issued_to: m.issuedTo || null, note: m.note || null, by_user: m.byUser,
      });
      if (error) throw new Error(error.message.replace(/^.*Insufficient/, 'Insufficient'));
    },
    onSuccess: () => invalidate(qc, 'inventory', 'stock-log', 'notifications'),
  });
};

// ------------------------------------------------------- dashboard helpers
/** Attendance rows for the last N days (RLS limits parents/students to their own children). */
export const useAttendanceRange = (days = 7) =>
  useQuery({
    queryKey: ['attendance-range', days],
    queryFn: async () => {
      const from = new Date(Date.now() - (days - 1) * 86400000).toISOString().split('T')[0];
      return unwrap<{ date: string; status: string; studentId: number }[]>(await supabase.from('attendance').select('date,status,student_id').gte('date', from));
    },
  });

// -------------------------------------------------------------------- fees
export interface Invoice { id: number; studentId: number; title: string; amount: number; dueDate: string; createdAt: string; paid: number; balance: number }
export interface Payment { id: number; invoiceId: number; amount: number; method: string; paidOn: string; receiptNo: string; note: string | null }
export type InvoiceState = 'Paid' | 'Overdue' | 'Partial' | 'Due';
export const invoiceState = (i: Invoice): InvoiceState =>
  Number(i.balance) <= 0 ? 'Paid' : i.dueDate < new Date().toISOString().split('T')[0] ? 'Overdue' : Number(i.paid) > 0 ? 'Partial' : 'Due';

export const useInvoices = () =>
  useQuery({
    queryKey: ['invoices'],
    queryFn: async () =>
      unwrap<Invoice[]>(await supabase.from('fee_invoice_status').select('*').order('due_date', { ascending: false })),
  });

export const usePayments = () =>
  useQuery({
    queryKey: ['payments'],
    queryFn: async () => unwrap<Payment[]>(await supabase.from('fee_payments').select('*').order('created_at', { ascending: false })),
  });

export const useCreateInvoices = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentIds: number[]; title: string; amount: number; dueDate: string; createdBy: string }) => {
      const rows = v.studentIds.map((id) => ({ student_id: id, title: v.title, amount: v.amount, due_date: v.dueDate, created_by: v.createdBy }));
      const { error } = await supabase.from('fee_invoices').insert(rows);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'invoices', 'notifications'),
  });
};

export const useRecordPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { invoiceId: number; amount: number; method: string; paidOn: string; note?: string; recordedBy: string }) => {
      const { error } = await supabase.from('fee_payments').insert({
        invoice_id: v.invoiceId, amount: v.amount, method: v.method, paid_on: v.paidOn, note: v.note || null, recorded_by: v.recordedBy,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'invoices', 'payments', 'notifications'),
  });
};

export const useDeleteInvoice = makeRemove('fee_invoices', ['invoices', 'payments']);

export const useSendReminders = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('send_fee_reminders');
      if (error) throw new Error(error.message);
      return Number(data ?? 0);
    },
    onSuccess: () => invalidate(qc, 'notifications'),
  });
};

// --------------------------------------------------------------- timetable
export interface Slot {
  id: number; classId: number; dayOfWeek: number; startTime: string; endTime: string; subject: string;
  teacherId: number | null; room: string | null; classInfo?: { name: string } | null; teacher?: { name: string } | null;
}

export const useTimetable = () =>
  useQuery({
    queryKey: ['timetable'],
    queryFn: async () =>
      unwrap<Slot[]>(
        await supabase.from('timetable_slots').select('*, class_info:classes(name), teacher:teachers(name)')
          .order('day_of_week').order('start_time')),
  });
export const useSaveSlot = makeSave('timetable_slots', ['timetable']);
export const useDeleteSlot = makeRemove('timetable_slots', ['timetable']);

// ------------------------------------------------------------- assignments
export interface Assignment {
  id: number; classId: number; teacherId: number; subject: string; title: string; description: string | null;
  dueDate: string; maxMarks: number; classInfo?: { name: string } | null; teacher?: { name: string } | null;
}
export interface Submission {
  id: number; assignmentId: number; studentId: number; answer: string | null; link: string | null; submittedAt: string;
  marks: number | null; feedback: string | null; gradedAt: string | null; student?: { name: string; rollNumber: string } | null;
}

export const useAssignments = () =>
  useQuery({
    queryKey: ['assignments'],
    queryFn: async () =>
      unwrap<Assignment[]>(await supabase.from('assignments').select('*, class_info:classes(name), teacher:teachers(name)').order('due_date', { ascending: false })),
  });
export const useSaveAssignment = makeSave('assignments', ['assignments']);
export const useDeleteAssignment = makeRemove('assignments', ['assignments', 'submissions']);

export const useSubmissions = () =>
  useQuery({
    queryKey: ['submissions'],
    queryFn: async () =>
      unwrap<Submission[]>(await supabase.from('assignment_submissions').select('*, student:students(name, roll_number)').order('submitted_at', { ascending: false })),
  });

export const useSubmitWork = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { assignmentId: number; studentId: number; answer: string; link: string }) => {
      const { error } = await supabase.from('assignment_submissions').upsert(
        { assignment_id: v.assignmentId, student_id: v.studentId, answer: v.answer || null, link: v.link || null },
        { onConflict: 'assignment_id,student_id' });
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'submissions'),
  });
};

export const useGradeSubmission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: number; marks: number; feedback: string }) => {
      const { error } = await supabase.from('assignment_submissions').update({ marks: v.marks, feedback: v.feedback || null }).eq('id', v.id);
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'submissions', 'notifications'),
  });
};

export type WorkState = 'Graded' | 'Submitted' | 'Overdue' | 'Pending';
export const workState = (a: Assignment, s?: Submission): WorkState =>
  s?.gradedAt ? 'Graded' : s ? 'Submitted' : a.dueDate < new Date().toISOString().split('T')[0] ? 'Overdue' : 'Pending';

// ----------------------------------------------------------------- library
export interface Book { id: number; title: string; author: string; isbn: string | null; category: string; shelf: string | null; copiesTotal: number; copiesAvailable: number }
export interface Loan {
  id: number; bookId: number; borrowerId: string; issuedOn: string; dueDate: string; returnedOn: string | null; fine: number;
  book?: { title: string; author: string } | null; borrower?: { name: string; role: string } | null;
}
const todayStr = () => new Date().toISOString().split('T')[0];
export const overdueDays = (l: Loan) => {
  const end = l.returnedOn ?? todayStr();
  return Math.max(0, Math.round((Date.parse(end) - Date.parse(l.dueDate)) / 86400000));
};
export const loanFine = (l: Loan) => (l.returnedOn ? Number(l.fine) : overdueDays(l) * 1);
export const loanState = (l: Loan): 'Returned' | 'Overdue' | 'On loan' => (l.returnedOn ? 'Returned' : l.dueDate < todayStr() ? 'Overdue' : 'On loan');

export const useBooks = () =>
  useQuery({ queryKey: ['books'], queryFn: async () => unwrap<Book[]>(await supabase.from('books').select('*').order('title')) });
export const useSaveBook = makeSave('books', ['books']);
export const useDeleteBook = makeRemove('books', ['books', 'loans']);

export const useLoans = () =>
  useQuery({
    queryKey: ['loans'],
    queryFn: async () =>
      unwrap<Loan[]>(await supabase.from('book_loans').select('*, book:books(title, author), borrower:profiles!book_loans_borrower_id_fkey(name, role)').order('issued_on', { ascending: false })),
  });

export const useIssueBook = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { bookId: number; borrowerId: string; dueDate: string; issuedBy: string }) => {
      const { error } = await supabase.from('book_loans').insert({ book_id: v.bookId, borrower_id: v.borrowerId, due_date: v.dueDate, issued_by: v.issuedBy });
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'books', 'loans', 'notifications'),
  });
};
export const useReturnBook = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('book_loans').update({ returned_on: todayStr() }).eq('id', id);
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'books', 'loans'),
  });
};
export const useOverdueAlerts = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('send_overdue_book_alerts');
      if (error) throw new Error(error.message);
      return Number(data ?? 0);
    },
    onSuccess: () => invalidate(qc, 'notifications'),
  });
};

// ------------------------------------------------------------------ hostel
export interface Room { id: number; block: string; roomNo: string; floor: number; capacity: number; roomType: string; monthlyRent: number; status: 'Available' | 'Maintenance' }
export interface Allocation {
  id: number; roomId: number; studentId: number; fromDate: string; toDate: string | null;
  room?: { block: string; roomNo: string; monthlyRent?: number; floor?: number; roomType?: string } | null; student?: { name: string; rollNumber: string } | null;
}
export interface HostelRequest {
  id: number; studentId: number; category: string; description: string; status: 'Open' | 'In Progress' | 'Resolved';
  response: string | null; createdAt: string; resolvedAt: string | null; student?: { name: string } | null;
}

export const useRooms = () =>
  useQuery({ queryKey: ['rooms'], queryFn: async () => unwrap<Room[]>(await supabase.from('hostel_rooms').select('*').order('block').order('room_no')) });
export const useSaveRoom = makeSave('hostel_rooms', ['rooms']);
export const useDeleteRoom = makeRemove('hostel_rooms', ['rooms', 'allocations']);

export const useAllocations = () =>
  useQuery({
    queryKey: ['allocations'],
    queryFn: async () =>
      unwrap<Allocation[]>(await supabase.from('hostel_allocations').select('*, room:hostel_rooms(block, room_no, monthly_rent, floor, room_type), student:students(name, roll_number)').order('from_date', { ascending: false })),
  });
export const useAllocate = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { roomId: number; studentId: number }) => {
      const { error } = await supabase.from('hostel_allocations').insert({ room_id: v.roomId, student_id: v.studentId });
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'allocations', 'notifications'),
  });
};
export const useVacate = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('hostel_allocations').update({ to_date: new Date().toISOString().split('T')[0] }).eq('id', id);
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'allocations', 'notifications'),
  });
};

export const useHostelRequests = () =>
  useQuery({
    queryKey: ['hostel-requests'],
    queryFn: async () => unwrap<HostelRequest[]>(await supabase.from('hostel_requests').select('*, student:students(name)').order('created_at', { ascending: false })),
  });
export const useRaiseRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentId: number; category: string; description: string }) => {
      const { error } = await supabase.from('hostel_requests').insert({ student_id: v.studentId, category: v.category, description: v.description });
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'hostel-requests', 'notifications'),
  });
};
export const useUpdateRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: number; status: string; response: string }) => {
      const { error } = await supabase.from('hostel_requests').update({ status: v.status, response: v.response || null }).eq('id', v.id);
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'hostel-requests', 'notifications'),
  });
};

// --------------------------------------------------------------- transport
export interface Vehicle { id: number; regNo: string; vehicleType: string; capacity: number; driverName: string | null; driverPhone: string | null; status: 'Active' | 'Maintenance' }
export interface TRoute { id: number; name: string; vehicleId: number | null; monthlyFee: number; notes: string | null; vehicle?: Vehicle | null }
export interface Stop { id: number; routeId: number; name: string; seq: number; pickupTime: string; dropTime: string | null; lat: number | null; lng: number | null }
export interface TAssign {
  id: number; studentId: number; routeId: number; stopId: number; fromDate: string; toDate: string | null;
  student?: { name: string; rollNumber: string } | null; route?: { name: string; monthlyFee: number } | null; stop?: { name: string; pickupTime: string; dropTime: string | null } | null;
}

export const useVehicles = () =>
  useQuery({ queryKey: ['vehicles'], queryFn: async () => unwrap<Vehicle[]>(await supabase.from('transport_vehicles').select('*').order('reg_no')) });
export const useSaveVehicle = makeSave('transport_vehicles', ['vehicles', 'routes']);
export const useDeleteVehicle = makeRemove('transport_vehicles', ['vehicles', 'routes']);

export const useRoutes = () =>
  useQuery({ queryKey: ['routes'], queryFn: async () => unwrap<TRoute[]>(await supabase.from('transport_routes').select('*, vehicle:transport_vehicles(*)').order('name')) });
export const useSaveRoute = makeSave('transport_routes', ['routes']);
export const useDeleteRoute = makeRemove('transport_routes', ['routes', 'stops', 'transport-assignments']);

export const useStops = () =>
  useQuery({ queryKey: ['stops'], queryFn: async () => unwrap<Stop[]>(await supabase.from('transport_stops').select('*').order('route_id').order('seq')) });
export const useSaveStop = makeSave('transport_stops', ['stops']);
export const useDeleteStop = makeRemove('transport_stops', ['stops', 'transport-assignments']);

export const useTransportAssignments = () =>
  useQuery({
    queryKey: ['transport-assignments'],
    queryFn: async () =>
      unwrap<TAssign[]>(await supabase.from('transport_assignments').select('*, student:students(name, roll_number), route:transport_routes(name, monthly_fee), stop:transport_stops(name, pickup_time, drop_time)').order('from_date', { ascending: false })),
  });
export const useAssignTransport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentId: number; routeId: number; stopId: number }) => {
      const { error } = await supabase.from('transport_assignments').insert({ student_id: v.studentId, route_id: v.routeId, stop_id: v.stopId });
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'transport-assignments', 'notifications'),
  });
};
export const useEndTransport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('transport_assignments').update({ to_date: new Date().toISOString().split('T')[0] }).eq('id', id);
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => invalidate(qc, 'transport-assignments', 'notifications'),
  });
};
export const useRouteAlert = () =>
  useMutation({
    mutationFn: async (v: { routeId: number; message: string }) => {
      const { data, error } = await supabase.rpc('send_route_alert', { p_route: v.routeId, p_message: v.message });
      if (error) throw new Error(error.message);
      return Number(data ?? 0);
    },
  });

// ------------------------------------------------------------- smart cards
export type CardStatus = 'Active' | 'Blocked' | 'Lost' | 'Retired';
export type ReaderKind = 'Gate' | 'Bus' | 'Canteen' | 'Library' | 'Merchant';
export interface SmartCard { id: number; studentId: number; uid: string; status: CardStatus; issuedAt: string; note: string | null; student?: { name: string; rollNumber: string; classLabel?: string; section?: string } | null }
export interface Reader { id: number; name: string; kind: ReaderKind; location: string | null; vehicleId: number | null; merchantId: number | null; isActive: boolean; lastSeenAt: string | null }
export interface TapEvent { id: number; readerId: number | null; cardUid: string; studentId: number | null; tappedAt: string; result: string; student?: { name: string } | null; reader?: { name: string; kind: ReaderKind } | null }

export const useCards = () =>
  useQuery({ queryKey: ['cards'], queryFn: async () => unwrap<SmartCard[]>(await supabase.from('cards').select('*, student:students(name, roll_number, class_label, section)').order('issued_at', { ascending: false })) });

const normUid = (u: string) => u.replace(/[\s:-]/g, '').toUpperCase();
export const useIssueCard = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentId: number; uid: string }) => {
      const { error } = await supabase.from('cards').insert({ student_id: v.studentId, uid: normUid(v.uid) });
      if (error) throw new Error(cardErr(error.message));
    },
    onSuccess: () => invalidate(qc, 'cards', 'notifications'),
  });
};
export const useReplaceCard = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { cardId: number; newUid: string; oldStatus: 'Lost' | 'Retired' | 'Blocked' }) => {
      const { error } = await supabase.rpc('replace_card', { p_card: v.cardId, p_new_uid: normUid(v.newUid), p_old_status: v.oldStatus });
      if (error) throw new Error(cardErr(error.message));
    },
    onSuccess: () => invalidate(qc, 'cards', 'notifications'),
  });
};
export const useSetCardStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: number; status: CardStatus }) => {
      const { error } = await supabase.from('cards').update({ status: v.status }).eq('id', v.id);
      if (error) throw new Error(cardErr(error.message));
    },
    onSuccess: () => invalidate(qc, 'cards', 'notifications'),
  });
};
export const useBlockMyCard = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.rpc('block_my_card', { p_card: id });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'cards', 'notifications'),
  });
};
const cardErr = (m: string) =>
  /one_active_card_per_student/.test(m) ? 'This student already has an active card. Use Replace instead.'
    : /cards_uid_key/.test(m) ? 'That card number is already registered.'
    : /cards_uid_check/.test(m) ? 'Card number must be 4–32 hex characters (0-9, A-F).' : m;

export const useReaders = () =>
  useQuery({ queryKey: ['readers'], queryFn: async () => unwrap<Reader[]>(await supabase.from('readers').select('id, name, kind, location, vehicle_id, merchant_id, is_active, last_seen_at').order('name')), refetchInterval: 15000 });
export const useSaveReader = makeSave('readers', ['readers']);
export const useDeleteReader = makeRemove('readers', ['readers', 'taps']);
export const useCreateReader = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { name: string; kind: ReaderKind; location: string; vehicleId?: number | null; merchantId?: number | null }) => {
      const { data, error } = await supabase.rpc('create_reader', { p_name: v.name, p_kind: v.kind, p_location: v.location, p_vehicle: v.kind === 'Bus' ? v.vehicleId ?? null : null, p_merchant: v.kind === 'Merchant' ? v.merchantId ?? null : null });
      if (error) throw new Error(/readers_name_key/.test(error.message) ? 'A reader with that name already exists.' : error.message);
      return data as string;
    },
    onSuccess: () => invalidate(qc, 'readers'),
  });
};
export const useRotateReaderKey = () =>
  useMutation({
    mutationFn: async (id: number) => {
      const { data, error } = await supabase.rpc('rotate_reader_key', { p_reader: id });
      if (error) throw new Error(error.message);
      return data as string;
    },
  });

export const useTapEvents = (limit = 100) =>
  useQuery({
    queryKey: ['taps', limit],
    refetchInterval: 5000,
    queryFn: async () => unwrap<TapEvent[]>(await supabase.from('tap_events').select('*, student:students(name), reader:readers(name, kind)').order('tapped_at', { ascending: false }).limit(limit)),
  });
export const useSimulateTap = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { readerId: number; uid: string }) => {
      const { data, error } = await supabase.rpc('simulate_tap', { p_reader: v.readerId, p_card_uid: normUid(v.uid) });
      if (error) throw new Error(error.message);
      return data as { result: string; ok: boolean; message: string };
    },
    onSuccess: () => invalidate(qc, 'taps', 'readers'),
  });
};

// ------------------------------------------------- bus boardings and live GPS
export interface VehicleFix { vehicleId: number; lat: number; lng: number; speedKmh: number | null; recordedAt: string }
export interface Boarding { id: number; studentId: number; vehicleId: number; routeId: number | null; event: 'Boarded' | 'Alighted'; tappedAt: string; student?: { name: string } | null; vehicle?: { regNo: string } | null }

export const useVehicleLatest = () => {
  const qc = useQueryClient();
  // Live: refetch the moment a new position row is written (falls back to the 10 s poll below if realtime is off).
  useEffect(() => {
    const ch = supabase.channel('vehicle-positions-live').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'vehicle_positions' }, () => qc.invalidateQueries({ queryKey: ['vehicle-latest'] })).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);
  return useQuery({
    queryKey: ['vehicle-latest'], refetchInterval: 10000,
    queryFn: async () => {
      const { data, error } = await supabase.from('vehicle_latest').select('*');
      if (error) throw new Error(error.message);
      return (data ?? []).map((d: any) => ({ vehicleId: d.vehicle_id, lat: Number(d.lat), lng: Number(d.lng), speedKmh: d.speed_kmh == null ? null : Number(d.speed_kmh), recordedAt: d.recorded_at })) as VehicleFix[];
    },
  });
};
export const useVehicleOnboard = () =>
  useQuery({
    queryKey: ['vehicle-onboard'], refetchInterval: 10000,
    queryFn: async () => {
      const { data, error } = await supabase.from('vehicle_onboard').select('*');
      if (error) throw new Error(error.message);
      return Object.fromEntries((data ?? []).map((d: any) => [d.vehicle_id, d.onboard as number])) as Record<number, number>;
    },
  });
export const useBoardings = (limit = 60) =>
  useQuery({
    queryKey: ['boardings', limit], refetchInterval: 10000,
    queryFn: async () => unwrap<Boarding[]>(await supabase.from('transport_boardings').select('*, student:students(name), vehicle:transport_vehicles(reg_no)').order('tapped_at', { ascending: false }).limit(limit)),
  });
export const useSimulatePosition = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { vehicleId: number; lat: number; lng: number; speed: number }) => {
      const { error } = await supabase.rpc('simulate_position', { p_vehicle: v.vehicleId, p_lat: v.lat, p_lng: v.lng, p_speed: v.speed });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'vehicle-latest'),
  });
};

// -------------------------------------------------------- wallet and canteen
export interface Wallet { studentId: number; balance: number; dailyLimit: number | null; perTxnLimit: number | null; lowBalanceAt: number; isPaused: boolean; allowMerchants: boolean; student?: { name: string; rollNumber: string } | null }
export interface LedgerRow { id: number; studentId: number; kind: 'TopUp' | 'Purchase' | 'Refund' | 'Adjustment'; amount: number; balanceAfter: number; note: string | null; createdAt: string; student?: { name: string } | null }
export interface MenuItem { id: number; name: string; category: string; price: number; isAvailable: boolean }
export interface CanteenOrder { id: number; studentId: number; total: number; refunded: boolean; createdAt: string; student?: { name: string } | null; reader?: { name: string } | null; items?: { name: string; qty: number; unitPrice: number }[] }
export interface PosResult { ok: boolean; result: string; message: string; balance?: number; total?: number; order_id?: number }

const num = (v: any) => Number(v);
export const useWallets = () =>
  useQuery({
    queryKey: ['wallets'], refetchInterval: 15000,
    queryFn: async () => unwrap<any[]>(await supabase.from('wallets').select('*, student:students(name, roll_number)').order('student_id')).map((w) => ({ ...w, balance: num(w.balance), dailyLimit: w.dailyLimit == null ? null : num(w.dailyLimit), perTxnLimit: w.perTxnLimit == null ? null : num(w.perTxnLimit), lowBalanceAt: num(w.lowBalanceAt) })) as Wallet[],
  });
export const useLedger = (limit = 100) =>
  useQuery({
    queryKey: ['ledger', limit], refetchInterval: 15000,
    queryFn: async () => unwrap<any[]>(await supabase.from('wallet_ledger').select('*, student:students(name)').order('created_at', { ascending: false }).limit(limit)).map((l) => ({ ...l, amount: num(l.amount), balanceAfter: num(l.balanceAfter) })) as LedgerRow[],
  });
const walletKeys = ['wallets', 'ledger', 'orders', 'notifications'];
export const useTopUp = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentId: number; amount: number; note: string }) => {
      const { error } = await supabase.rpc('wallet_topup', { p_student: v.studentId, p_amount: v.amount, p_note: v.note || null });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, ...walletKeys),
  });
};
export const useRefundOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => { const { error } = await supabase.rpc('refund_order', { p_order: id }); if (error) throw new Error(error.message); },
    onSuccess: () => invalidate(qc, ...walletKeys),
  });
};
export const useSetWalletControls = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentId: number; daily: number; perTxn: number; low: number; paused: boolean }) => {
      const { error } = await supabase.rpc('set_wallet_controls', { p_student: v.studentId, p_daily: v.daily, p_per_txn: v.perTxn, p_low: v.low, p_paused: v.paused });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'wallets'),
  });
};
export const usePauseMyWallet = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (studentId: number) => { const { error } = await supabase.rpc('pause_my_wallet', { p_student: studentId }); if (error) throw new Error(error.message); },
    onSuccess: () => invalidate(qc, 'wallets'),
  });
};
export const useMenu = () =>
  useQuery({ queryKey: ['menu'], queryFn: async () => unwrap<any[]>(await supabase.from('canteen_items').select('*').order('category').order('name')).map((i) => ({ ...i, price: num(i.price) })) as MenuItem[] });
export const useSaveMenuItem = makeSave('canteen_items', ['menu']);
export const useDeleteMenuItem = makeRemove('canteen_items', ['menu']);
export const useOrders = (limit = 60) =>
  useQuery({
    queryKey: ['orders', limit], refetchInterval: 15000,
    queryFn: async () => unwrap<any[]>(await supabase.from('canteen_orders').select('*, student:students(name), items:canteen_order_items(name, qty, unit_price)').order('created_at', { ascending: false }).limit(limit)).map((o) => ({ ...o, total: num(o.total), items: (o.items ?? []).map((i: any) => ({ ...i, unitPrice: num(i.unit_price ?? i.unitPrice) })) })) as CanteenOrder[],
  });
export const usePosCheckout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { readerId: number; uid: string; items: { item_id: number; qty: number }[]; key: string }) => {
      const { data, error } = await supabase.rpc('pos_checkout', { p_reader: v.readerId, p_card_uid: normUid(v.uid), p_items: v.items, p_key: v.key });
      if (error) throw new Error(error.message);
      return data as PosResult;
    },
    onSuccess: () => invalidate(qc, ...walletKeys, 'taps'),
  });
};

// ----------------------------------------- library desk and campus overview
export interface DeskResult { ok: boolean; result: string; message: string; action?: 'Issued' | 'Returned'; fine?: number }
export const useLibraryDesk = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { readerId: number; uid: string; book: string }) => {
      const { data, error } = await supabase.rpc('library_desk', { p_reader: v.readerId, p_card_uid: normUid(v.uid), p_book: v.book.trim() });
      if (error) throw new Error(error.message);
      return data as DeskResult;
    },
    onSuccess: () => invalidate(qc, 'books', 'loans', 'taps', 'notifications'),
  });
};
export interface CampusOverview {
  fees_collected_month: number; fees_overdue: number; fees_overdue_students: number; buses_active: number; buses_live: number; students_on_bus: number;
  canteen_orders_today: number; canteen_sales_today: number; wallet_balance_total: number; taps_today: number; taps_rejected_today: number;
  cards_active: number; students_active: number; loans_out: number; loans_overdue: number;
}
export const useCampusOverview = () =>
  useQuery({
    queryKey: ['campus-overview'], refetchInterval: 30000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('campus_overview');
      if (error) throw new Error(error.message);
      return Object.fromEntries(Object.entries(data as Record<string, any>).map(([k, v]) => [k, Number(v)])) as unknown as CampusOverview;
    },
  });

// -------------------------------------------------------- merchant network
export interface MerchantOffer { id: number; merchantId: number; title: string; discountPct: number; startsOn: string; endsOn: string | null; isActive: boolean }
export interface Merchant { id: number; name: string; category: string; address: string | null; description: string | null; isActive: boolean; offers?: MerchantOffer[] }
export interface MerchantTerms { merchantId: number; commissionPct: number; contactName: string | null; contactPhone: string | null; payoutNote: string | null }
export interface MerchantTxn { id: number; merchantId: number; studentId: number; gross: number; discount: number; charged: number; commission: number; refunded: boolean; settlementId: number | null; createdAt: string; merchant?: { name: string } | null; student?: { name: string } | null }
export interface Settlement { id: number; merchantId: number; periodEnd: string; txnCount: number; grossCharged: number; commission: number; payout: number; createdAt: string; merchant?: { name: string } | null }

const nums = <T,>(rows: any[], keys: string[]) => rows.map((r) => { const o = { ...r }; keys.forEach((k) => { if (o[k] != null) o[k] = Number(o[k]); }); return o as T; });
export const useMerchants = () =>
  useQuery({ queryKey: ['merchants'], queryFn: async () => nums<Merchant>(unwrap<any[]>(await supabase.from('merchants').select('*, offers:merchant_offers(*)').order('name')).map((m) => ({ ...m, offers: nums<MerchantOffer>(m.offers ?? [], ['discountPct']) })), []) });
export const useMerchantTerms = () =>
  useQuery({ queryKey: ['merchant-terms'], queryFn: async () => nums<MerchantTerms>(unwrap<any[]>(await supabase.from('merchant_terms').select('*')), ['commissionPct']) });
export const useSaveMerchant = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id?: number; name: string; category: string; address: string; description: string; isActive: boolean; commission: number; contactName: string; contactPhone: string; payoutNote: string }) => {
      const { error } = await supabase.rpc('save_merchant', { p_id: v.id ?? null, p_name: v.name, p_category: v.category, p_address: v.address, p_description: v.description, p_active: v.isActive, p_commission: v.commission, p_contact_name: v.contactName, p_contact_phone: v.contactPhone, p_payout_note: v.payoutNote });
      if (error) throw new Error(/merchants_name_key/.test(error.message) ? 'A merchant with that name already exists.' : error.message);
    },
    onSuccess: () => invalidate(qc, 'merchants', 'merchant-terms'),
  });
};
export const useSaveOffer = makeSave('merchant_offers', ['merchants']);
export const useDeleteOffer = makeRemove('merchant_offers', ['merchants']);
export const useMerchantTxns = (limit = 80) =>
  useQuery({ queryKey: ['merchant-txns', limit], refetchInterval: 15000, queryFn: async () => nums<MerchantTxn>(unwrap<any[]>(await supabase.from('merchant_txns').select('*, merchant:merchants(name), student:students(name)').order('created_at', { ascending: false }).limit(limit)), ['gross', 'discount', 'charged', 'commission']) });
export const useSettlements = () =>
  useQuery({ queryKey: ['settlements'], queryFn: async () => nums<Settlement>(unwrap<any[]>(await supabase.from('merchant_settlements').select('*, merchant:merchants(name)').order('created_at', { ascending: false }).limit(50)), ['grossCharged', 'commission', 'payout']) });
const merchantKeys = ['merchant-txns', 'settlements', 'wallets', 'ledger', 'notifications', 'taps'];
export const useSettleMerchant = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (id: number) => { const { error } = await supabase.rpc('settle_merchant', { p_merchant: id }); if (error) throw new Error(error.message); }, onSuccess: () => invalidate(qc, ...merchantKeys) });
};
export const useRefundMerchantTxn = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (id: number) => { const { error } = await supabase.rpc('refund_merchant_txn', { p_txn: id }); if (error) throw new Error(error.message); }, onSuccess: () => invalidate(qc, ...merchantKeys) });
};
export const useMerchantPos = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { readerId: number; uid: string; amount: number; key: string }) => {
      const { data, error } = await supabase.rpc('merchant_pos', { p_reader: v.readerId, p_card_uid: normUid(v.uid), p_amount: v.amount, p_key: v.key });
      if (error) throw new Error(error.message);
      return data as { ok: boolean; result: string; message: string; charged?: number; discount?: number; balance?: number };
    },
    onSuccess: () => invalidate(qc, ...merchantKeys),
  });
};
export const useSetMerchantSpending = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { studentId: number; allowed: boolean }) => { const { error } = await supabase.rpc('set_merchant_spending', { p_student: v.studentId, p_allowed: v.allowed }); if (error) throw new Error(error.message); },
    onSuccess: () => invalidate(qc, 'wallets'),
  });
};

// ------------------------------------------------------ alert preferences
export const ALERT_CATEGORIES: { key: string; label: string; hint: string }[] = [
  { key: 'attendance', label: 'Arrival at school', hint: 'When the card is tapped at the gate' },
  { key: 'transport', label: 'Bus boarding', hint: 'Boarded and got off the bus' },
  { key: 'wallet', label: 'Wallet and spending', hint: 'Canteen and merchant payments, low balance, refunds' },
  { key: 'library', label: 'Library', hint: 'Books issued, returned and overdue' },
  { key: 'fees', label: 'Fees', hint: 'New dues, payments and reminders' },
  { key: 'academic', label: 'Results and assignments', hint: 'New results, assignments and grades' },
  { key: 'leave', label: 'Leave', hint: 'Leave requests and decisions' },
  { key: 'hostel', label: 'Hostel', hint: 'Room and request updates' },
  { key: 'notices', label: 'Announcements', hint: 'School notices' },
];
export const useAlertPrefs = () =>
  useQuery({
    queryKey: ['alert-prefs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('notification_prefs').select('category, enabled');
      if (error) throw new Error(error.message);
      return Object.fromEntries((data ?? []).map((p: any) => [p.category, p.enabled as boolean])) as Record<string, boolean>;
    },
  });
export const useSetAlertPref = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { userId: string; category: string; enabled: boolean }) => {
      const { error } = await supabase.from('notification_prefs').upsert({ user_id: v.userId, category: v.category, enabled: v.enabled, updated_at: new Date().toISOString() }, { onConflict: 'user_id,category' });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidate(qc, 'alert-prefs'),
  });
};
