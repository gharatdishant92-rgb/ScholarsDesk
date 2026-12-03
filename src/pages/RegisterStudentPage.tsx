import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { StudentForm } from '../components/StudentForm';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createStudent, DuplicateRecordError } from '../services/studentService';
import { DEPARTMENTS, StudentFormValues } from '../types/student';

export function RegisterStudentPage() {
  const { user, settings } = useAuth();
  const { showToast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<
    Partial<Record<keyof StudentFormValues, string>>
  >({});
  const [lastRegisteredId, setLastRegisteredId] = useState<string | null>(null);

  const initialValues: StudentFormValues = {
    fullName: '',
    rollNumber: '',
    email: '',
    phone: '',
    gender: 'Male',
    dateOfBirth: '',
    department:
      settings?.defaultDepartment && DEPARTMENTS.includes(settings.defaultDepartment)
        ? settings.defaultDepartment
        : DEPARTMENTS[0],
    academicYear: '1st Year',
    address: '',
  };

  const handleRegister = async (values: StudentFormValues): Promise<boolean> => {
    if (!user) return false;
    setSubmitting(true);
    setServerError(null);
    setFieldError({});
    setLastRegisteredId(null);

    try {
      const createdId = await createStudent(user.uid, values);
      setLastRegisteredId(createdId);
      showToast({
        type: 'success',
        title: 'Student registered successfully',
        description: `${values.fullName} (${values.rollNumber}) has been added to the directory.`,
      });
      return true;
    } catch (err) {
      if (err instanceof DuplicateRecordError) {
        setFieldError({ [err.field]: err.message });
        setServerError(err.message);
      } else {
        const message =
          err instanceof Error ? err.message : 'Unable to register student record.';
        setServerError(message);
      }
      showToast({
        type: 'error',
        title: 'Registration failed',
        description:
          err instanceof Error ? err.message : 'Please check the form and try again.',
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Students</span>
        </Link>
      </div>

      {lastRegisteredId && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2.5 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Student record saved. Ready for the next registration.</span>
          </div>
          <Link
            to={`/students/${lastRegisteredId}`}
            className="text-xs font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950 whitespace-nowrap"
          >
            View Student Profile
          </Link>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Student Registration Form
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Complete all required fields below. Roll numbers and email addresses are verified
            for uniqueness prior to saving.
          </p>
        </div>

        <div className="p-6">
          <StudentForm
            initialValues={initialValues}
            submitLabel="Register Student"
            submitting={submitting}
            serverError={serverError}
            fieldErrorOverride={fieldError}
            onSubmit={handleRegister}
            resetOnSuccess
          />
        </div>
      </div>
    </div>
  );
}
