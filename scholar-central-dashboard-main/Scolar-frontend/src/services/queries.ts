// React-Query hooks over Supabase for the core school data.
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
export interface Stop { id: number; routeId: number; name: string; seq: number; pickupTime: string; dropTime: string | null }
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
