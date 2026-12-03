import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Database,
  GraduationCap,
  Loader2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentsContext';
import { useToast } from '../context/ToastContext';
import { seedSampleStudents } from '../services/studentService';

function formatDate(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function DashboardPage() {
  const { user, settings } = useAuth();
  const { students, loading, error, stats } = useStudents();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [seeding, setSeeding] = useState(false);

  const handleLoadSamples = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const count = await seedSampleStudents(user.uid);
      showToast({
        type: 'success',
        title: count > 0 ? `Added ${count} sample students` : 'Sample students already exist',
        description:
          count > 0
            ? 'Your directory has been populated with sample academic records.'
            : 'No new records were added because those roll numbers already exist.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not load sample students',
        description: err instanceof Error ? err.message : 'Unexpected error occurred.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const statCards = [
    {
      label: 'Total Registered Students',
      value: stats.totalStudents,
      detail: settings?.academicTerm || 'Active Enrollment',
      icon: Users,
      accent: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Total Departments',
      value: stats.totalDepartments,
      detail: 'Active academic units',
      icon: Building2,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'First-Year Students',
      value: stats.firstYearCount,
      detail: '1st Year cohort',
      icon: GraduationCap,
      accent: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Second-Year Students',
      value: stats.secondYearCount,
      detail: '2nd Year cohort',
      icon: GraduationCap,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Third-Year Students',
      value: stats.thirdYearCount,
      detail: '3rd Year cohort',
      icon: GraduationCap,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Final-Year Students',
      value: stats.finalYearCount,
      detail: 'Final Year cohort',
      icon: GraduationCap,
      accent: 'text-blue-600 bg-blue-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Overview Banner */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {settings?.institutionName || 'Academic Administration'} ·{' '}
            {settings?.academicTerm || '2026–2027'}
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-900">
            Student Enrollment Overview
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor cohort distribution, department capacity, and recent student registrations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/students"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <span>View Directory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Register Student</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          Unable to load student statistics: {error}
        </div>
      )}

      {/* 6 Statistics Cards */}
      <section aria-label="Enrollment statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-600">{card.label}</p>
                    {loading ? (
                      <div className="mt-2 h-8 w-16 animate-pulse rounded-md bg-slate-100" />
                    ) : (
                      <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                        {card.value}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-slate-500">{card.detail}</p>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Registrations + Department Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recently Registered Students */}
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Recently Registered Students
              </h3>
              <p className="text-xs text-slate-500">
                Latest 5 enrollments added to the student registry
              </p>
            </div>
            {students.length > 0 && (
              <Link
                to="/students"
                className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                View all ({students.length})
              </Link>
            )}
          </div>

          {loading ? (
            <div className="divide-y divide-slate-100 p-6 space-y-4">
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex items-center justify-between pt-3 first:pt-0">
                  <div className="space-y-2">
                    <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
                  </div>
                  <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : stats.recentStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Users className="h-6 w-6" aria-hidden="true" />
              </div>
              <h4 className="mt-4 font-display text-base font-semibold text-slate-900">
                No students registered yet
              </h4>
              <p className="mt-1.5 max-w-sm text-sm text-slate-600">
                Register your first student record or load a sample dataset to explore the
                dashboard and directory tools.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Register First Student</span>
                </button>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleLoadSamples()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
                >
                  {seeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Database className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{seeding ? 'Loading...' : 'Load Sample Students'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3">Registered</th>
                    <th className="px-6 py-3 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-900">{student.fullName}</div>
                        <div className="text-xs text-slate-500">{student.email}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {student.rollNumber}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{student.department}</td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                        {student.academicYear}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDate(student.createdAt)}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <Link
                          to={`/students/${student.id}`}
                          className="text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Department Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Department Breakdown
            </h3>
            <p className="text-xs text-slate-500">Enrollment share across departments</p>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="space-y-2">
                    <div className="h-3.5 w-32 animate-pulse rounded bg-slate-100" />
                    <div className="h-2 w-full animate-pulse rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : stats.departmentBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">
                Department counts will appear here once students are registered.
              </p>
            ) : (
              <div className="space-y-4">
                {stats.departmentBreakdown.map((dept) => (
                  <div key={dept.department}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="truncate font-medium text-slate-800 pr-2">
                        {dept.department}
                      </span>
                      <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                        {dept.count} ({dept.percentage}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${dept.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
