import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentsContext';
import { useToast } from '../context/ToastContext';
import { deleteStudent, getStudentById } from '../services/studentService';
import { Student } from '../types/student';

function formatDateTime(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { students } = useStudents();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const contextMatch = students.find((s) => s.id === id) ?? null;
  const [fetchedStudent, setFetchedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(!contextMatch);
  const [notFound, setNotFound] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const student = contextMatch ?? fetchedStudent;

  useEffect(() => {
    if (contextMatch || !id) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    getStudentById(id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setNotFound(true);
        } else {
          setFetchedStudent(res);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, contextMatch]);

  const handleDelete = async () => {
    if (!user || !student) return;
    setDeleting(true);
    try {
      await deleteStudent(user.uid, student);
      showToast({
        type: 'success',
        title: 'Student record deleted',
        description: `${student.fullName} has been removed from the directory.`,
      });
      navigate('/students');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not delete student',
        description: err instanceof Error ? err.message : 'Unexpected error occurred.',
      });
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <div className="h-6 w-48 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 h-4 w-72 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-28 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
    );
  }

  if (notFound || !student) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Student record not found
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          The requested student profile may have been deleted or does not exist.
        </p>
        <Link
          to="/students"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Students</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Students</span>
        </Link>
      </div>

      {/* Main Profile Card */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-5 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-600 font-display text-lg font-semibold text-white">
              {getInitials(student.fullName)}
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {student.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-mono font-medium text-slate-700 tabular-nums">
                  {student.studentCode}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Roll {student.rollNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{student.department}</span>
                <span aria-hidden="true">·</span>
                <span>{student.academicYear}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/students/${student.id}/edit`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Academic Details */}
          <div className="p-6 space-y-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Academic Information
            </h3>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Student ID</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {student.studentCode}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Roll Number</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {student.rollNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Department</dt>
                <dd className="font-medium text-slate-900 text-right">{student.department}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Academic Year</dt>
                <dd className="font-medium text-slate-900">{student.academicYear}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Registered On</dt>
                <dd className="text-slate-700 tabular-nums text-right">
                  {formatDateTime(student.createdAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="text-slate-700 tabular-nums text-right">
                  {formatDateTime(student.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Personal & Contact Details */}
          <div className="p-6 space-y-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Personal & Contact Details
            </h3>
            <dl className="space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd className="font-medium text-slate-900 text-right break-all">
                  {student.email}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Phone</span>
                </dt>
                <dd className="font-medium text-slate-900 tabular-nums text-right">
                  {student.phone}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Gender</span>
                </dt>
                <dd className="text-slate-900 text-right">{student.gender}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Date of Birth</span>
                </dt>
                <dd className="text-slate-900 tabular-nums text-right">
                  {student.dateOfBirth}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-slate-500 shrink-0">
                  <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Address</span>
                </dt>
                <dd className="text-slate-800 text-right leading-relaxed max-w-xs">
                  {student.address}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <ConfirmDeleteModal
        student={confirmOpen ? student : null}
        deleting={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
