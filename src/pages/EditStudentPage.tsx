import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { StudentForm } from '../components/StudentForm';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentsContext';
import { useToast } from '../context/ToastContext';
import {
  DuplicateRecordError,
  getStudentById,
  updateStudent,
} from '../services/studentService';
import { Student, StudentFormValues } from '../types/student';

export function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { students } = useStudents();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const contextMatch = students.find((s) => s.id === id) ?? null;
  const [fetchedStudent, setFetchedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(!contextMatch);
  const [notFound, setNotFound] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<
    Partial<Record<keyof StudentFormValues, string>>
  >({});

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
        if (!res) setNotFound(true);
        else setFetchedStudent(res);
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

  const handleUpdate = async (values: StudentFormValues): Promise<boolean> => {
    if (!user || !student) return false;
    setSubmitting(true);
    setServerError(null);
    setFieldError({});

    try {
      await updateStudent(user.uid, student, values);
      showToast({
        type: 'success',
        title: 'Student updated',
        description: `Changes to ${values.fullName} have been saved.`,
      });
      navigate(`/students/${student.id}`);
      return true;
    } catch (err) {
      if (err instanceof DuplicateRecordError) {
        setFieldError({ [err.field]: err.message });
        setServerError(err.message);
      } else {
        setServerError(
          err instanceof Error ? err.message : 'Unable to update student record.'
        );
      }
      showToast({
        type: 'error',
        title: 'Update failed',
        description:
          err instanceof Error ? err.message : 'Please review the fields and try again.',
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8">
        <div className="h-6 w-44 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (notFound || !student) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Student record not found
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          We could not find the student record you tried to edit.
        </p>
        <Link
          to="/students"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Students</span>
        </Link>
      </div>
    );
  }

  const initialValues: StudentFormValues = {
    fullName: student.fullName,
    rollNumber: student.rollNumber,
    email: student.email,
    phone: student.phone,
    gender: student.gender,
    dateOfBirth: student.dateOfBirth,
    department: student.department,
    academicYear: student.academicYear,
    address: student.address,
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to={`/students/${student.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Student Profile</span>
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Edit Student Record
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {student.studentCode}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Update academic or personal information for {student.fullName}.
          </p>
        </div>

        <div className="p-6">
          <StudentForm
            key={student.id}
            initialValues={initialValues}
            submitLabel="Save Changes"
            submitting={submitting}
            serverError={serverError}
            fieldErrorOverride={fieldError}
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/students/${student.id}`)}
          />
        </div>
      </div>
    </div>
  );
}
