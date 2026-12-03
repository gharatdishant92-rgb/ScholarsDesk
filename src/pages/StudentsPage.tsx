import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  Eye,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentsContext';
import { useToast } from '../context/ToastContext';
import { deleteStudent, searchStudentsLocally } from '../services/studentService';
import { ACADEMIC_YEARS, AcademicYear, Student } from '../types/student';

function formatDate(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function StudentsPage() {
  const { user } = useAuth();
  const { students, loading, error } = useStudents();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState<'All' | AcademicYear>('All');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  const availableDepartments = useMemo(() => {
    const set = new Set(students.map((s) => s.department));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const searched = searchStudentsLocally(students, searchQuery);
    return searched.filter((s) => {
      if (yearFilter !== 'All' && s.academicYear !== yearFilter) return false;
      if (departmentFilter !== 'All' && s.department !== departmentFilter) return false;
      return true;
    });
  }, [students, searchQuery, yearFilter, departmentFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || yearFilter !== 'All' || departmentFilter !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setYearFilter('All');
    setDepartmentFilter('All');
  };

  const handleConfirmDelete = async () => {
    if (!user || !studentToDelete) return;
    setDeleting(true);
    try {
      await deleteStudent(user.uid, studentToDelete);
      showToast({
        type: 'success',
        title: 'Student deleted',
        description: `${studentToDelete.fullName} (${studentToDelete.rollNumber}) was removed.`,
      });
      setStudentToDelete(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to delete student',
        description: err instanceof Error ? err.message : 'Unable to delete record.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredStudents.length === 0) return;
    const headers = [
      'Student ID',
      'Full Name',
      'Roll Number',
      'Email',
      'Phone',
      'Gender',
      'Date of Birth',
      'Department',
      'Academic Year',
      'Address',
      'Registration Date',
    ];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filteredStudents.map((s) => [
      s.studentCode,
      s.fullName,
      s.rollNumber,
      s.email,
      s.phone,
      s.gender,
      s.dateOfBirth,
      s.department,
      s.academicYear,
      s.address,
      formatDate(s.createdAt),
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students-directory-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, roll number, email, or department..."
              aria-label="Search students"
              className="block w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right Controls: Department Filter & CSV Export */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="All">All Departments</option>
              {availableDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={filteredStudents.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Academic Year Segmented Filter + Count */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter by academic year"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(['All', ...ACADEMIC_YEARS] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  yearFilter === yr
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {yr === 'All' ? 'All Years' : yr}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
            <span>
              Showing {filteredStudents.length} of {students.length} students
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          Unable to load student records: {error}
        </div>
      )}

      {/* Student Management Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
              >
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-44 animate-pulse rounded bg-slate-100 hidden md:block" />
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100 hidden lg:block" />
              </div>
            ))}
          </div>
        ) : students.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-base font-semibold text-slate-900">
              No students in directory
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-600">
              Get started by registering a new student record to populate the directory table.
            </p>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Register Student</span>
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <h2 className="font-display text-base font-semibold text-slate-900">
              No matching student records
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Try adjusting your search keywords or clearing active department and year filters.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3.5 whitespace-nowrap">Student ID</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Student Name</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Roll Number</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Email</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Phone Number</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Department</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Academic Year</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Registration Date</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {student.studentCode}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                      <Link
                        to={`/students/${student.id}`}
                        className="hover:text-blue-600 transition-colors"
                      >
                        {student.fullName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {student.rollNumber}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {student.email}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                      {student.phone}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                      {student.department}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                      {student.academicYear}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDate(student.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/students/${student.id}`)}
                          aria-label={`View ${student.fullName}`}
                          title="View profile"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/students/${student.id}/edit`)}
                          aria-label={`Edit ${student.fullName}`}
                          title="Edit student"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentToDelete(student)}
                          aria-label={`Delete ${student.fullName}`}
                          title="Delete student"
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        student={studentToDelete}
        deleting={deleting}
        onCancel={() => setStudentToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
