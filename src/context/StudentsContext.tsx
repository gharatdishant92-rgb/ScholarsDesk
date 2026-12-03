import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { subscribeToStudents } from '../services/studentService';
import { AcademicYear, Student } from '../types/student';
import { useAuth } from './AuthContext';

export interface DashboardStats {
  totalStudents: number;
  totalDepartments: number;
  firstYearCount: number;
  secondYearCount: number;
  thirdYearCount: number;
  finalYearCount: number;
  departmentBreakdown: { department: string; count: number; percentage: number }[];
  recentStudents: Student[];
}

interface StudentsContextValue {
  students: Student[];
  loading: boolean;
  error: string | null;
  stats: DashboardStats;
}

const StudentsContext = createContext<StudentsContextValue | undefined>(undefined);

function countByYear(students: Student[], year: AcademicYear): number {
  return students.filter((s) => s.academicYear === year).length;
}

export function StudentsProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) {
      return;
    }
    if (!user) {
      setStudents([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToStudents(
      user.uid,
      (records) => {
        setStudents(records);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const stats = useMemo<DashboardStats>(() => {
    const deptCounts = new Map<string, number>();
    for (const student of students) {
      const dept = student.department.trim();
      deptCounts.set(dept, (deptCounts.get(dept) ?? 0) + 1);
    }

    const total = students.length;
    const departmentBreakdown = Array.from(deptCounts.entries())
      .map(([department, count]) => ({
        department,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || a.department.localeCompare(b.department));

    return {
      totalStudents: total,
      totalDepartments: deptCounts.size,
      firstYearCount: countByYear(students, '1st Year'),
      secondYearCount: countByYear(students, '2nd Year'),
      thirdYearCount: countByYear(students, '3rd Year'),
      finalYearCount: countByYear(students, 'Final Year'),
      departmentBreakdown,
      recentStudents: students.slice(0, 5),
    };
  }, [students]);

  return (
    <StudentsContext.Provider value={{ students, loading, error, stats }}>
      {children}
    </StudentsContext.Provider>
  );
}

export function useStudents(): StudentsContextValue {
  const ctx = useContext(StudentsContext);
  if (!ctx) {
    throw new Error('useStudents must be used inside a StudentsProvider');
  }
  return ctx;
}
