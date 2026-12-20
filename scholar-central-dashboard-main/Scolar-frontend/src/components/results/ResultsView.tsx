import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useGrades, useMyStudents, useStudentAttendance, letterGrade } from '@/services/queries';

/** Read-only results + attendance for the signed-in student, or for a parent's chosen child. */
const ResultsView: React.FC = () => {
  const { data: students = [], isLoading: loadingKids } = useMyStudents();
  const [studentId, setStudentId] = useState<number | undefined>();
  useEffect(() => { if (!studentId && students[0]) setStudentId(students[0].id); }, [students, studentId]);
  const current = students.find((s) => s.id === studentId);

  const { data: grades = [], isLoading } = useGrades(studentId);
  const { data: attendance = [] } = useStudentAttendance(studentId);

  const pct = (g: { marks: number; maxMarks: number }) => (Number(g.marks) / Number(g.maxMarks)) * 100;
  const overall = grades.length ? grades.reduce((a, g) => a + pct(g), 0) / grades.length : 0;
  const bySubject = useMemo(() => {
    const m = new Map<string, number[]>();
    grades.forEach((g) => m.set(g.subject, [...(m.get(g.subject) ?? []), pct(g)]));
    return [...m.entries()].map(([subject, v]) => ({ subject, avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length }));
  }, [grades]);
  const present = attendance.filter((a) => a.status !== 'Absent').length;
  const attPct = attendance.length ? (present / attendance.length) * 100 : 0;

  if (loadingKids) return <p className="text-gray-500">Loading…</p>;
  if (!students.length) return <p className="text-gray-500">No student record is linked to this account yet.</p>;

  return (
    <div className="space-y-6">
      {students.length > 1 && (
        <select className="border rounded-md px-3 py-2 text-sm bg-white" value={studentId} onChange={(e) => setStudentId(Number(e.target.value))}>
          {students.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.className || 'no class'}</option>)}
        </select>
      )}
      {current && <p className="text-gray-600">{current.name} · {current.className || 'No class'} · Roll {current.rollNumber}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-gray-500">Overall average</p>
          <p className="text-2xl font-semibold">{overall.toFixed(1)}% <Badge className="ml-1 bg-blue-100 text-blue-800">{grades.length ? letterGrade(overall) : '-'}</Badge></p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-gray-500">Results recorded</p><p className="text-2xl font-semibold">{grades.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-gray-500">Attendance (last {attendance.length} days)</p><p className="text-2xl font-semibold">{attPct.toFixed(0)}%</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Subjects</CardTitle></CardHeader>
        <CardContent>
          {!bySubject.length && <p className="text-sm text-gray-500">No results yet.</p>}
          <div className="space-y-3">
            {bySubject.map((s) => (
              <div key={s.subject}>
                <div className="flex justify-between text-sm mb-1"><span>{s.subject}</span><span>{s.avg.toFixed(1)}% · {letterGrade(s.avg)}</span></div>
                <div className="h-2 bg-gray-100 rounded"><div className="h-2 bg-blue-500 rounded" style={{ width: `${Math.min(100, s.avg)}%` }} /></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Exam history</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Subject</TableHead><TableHead>Type</TableHead><TableHead>Marks</TableHead><TableHead>Grade</TableHead><TableHead>Remarks</TableHead></TableRow></TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={6} className="text-center text-gray-500">Loading…</TableCell></TableRow>}
              {grades.map((g) => (
                <TableRow key={g.id}>
                  <TableCell>{g.examDate}</TableCell><TableCell>{g.subject}</TableCell><TableCell>{g.examType}</TableCell>
                  <TableCell>{g.marks}/{g.maxMarks}</TableCell><TableCell>{letterGrade(pct(g))}</TableCell><TableCell>{g.remarks ?? '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultsView;
