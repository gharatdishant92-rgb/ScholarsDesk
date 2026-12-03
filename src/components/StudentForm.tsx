import React, { useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  GENDERS,
  StudentFormValues,
} from '../types/student';
import {
  StudentFormErrors,
  validateStudentForm,
} from '../utils/validation';

interface StudentFormProps {
  initialValues: StudentFormValues;
  submitLabel: string;
  submitting: boolean;
  serverError?: string | null;
  fieldErrorOverride?: Partial<Record<keyof StudentFormValues, string>>;
  onSubmit: (values: StudentFormValues) => Promise<boolean>;
  onCancel?: () => void;
  resetOnSuccess?: boolean;
}

export function StudentForm({
  initialValues,
  submitLabel,
  submitting,
  serverError,
  fieldErrorOverride,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
}: StudentFormProps) {
  const [values, setValues] = useState<StudentFormValues>(initialValues);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof StudentFormValues, boolean>>>({});

  const mergedErrors: StudentFormErrors = {
    ...errors,
    ...fieldErrorOverride,
  };

  const handleChange = (
    field: keyof StudentFormValues,
    value: string
  ) => {
    const nextValues = { ...values, [field]: value } as StudentFormValues;
    setValues(nextValues);
    if (touched[field]) {
      const nextErrors = validateStudentForm(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field: keyof StudentFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateStudentForm(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleReset = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(values);
    setErrors(validationErrors);
    setTouched({
      fullName: true,
      rollNumber: true,
      email: true,
      phone: true,
      gender: true,
      dateOfBirth: true,
      department: true,
      academicYear: true,
      address: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const ok = await onSubmit(values);
    if (ok && resetOnSuccess) {
      setValues(initialValues);
      setErrors({});
      setTouched({});
    }
  };

  const inputBaseClass =
    'mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors';

  const getFieldClass = (field: keyof StudentFormValues) =>
    `${inputBaseClass} ${
      mergedErrors[field]
        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/15'
    }`;

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="e.g. Aarav Kulkarni"
            value={values.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            className={getFieldClass('fullName')}
          />
          {mergedErrors.fullName && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.fullName}</p>
          )}
        </div>

        {/* Roll Number */}
        <div>
          <label htmlFor="rollNumber" className="block text-sm font-medium text-slate-700">
            Roll Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="rollNumber"
            name="rollNumber"
            type="text"
            placeholder="e.g. CS-2026-101"
            value={values.rollNumber}
            onChange={(e) => handleChange('rollNumber', e.target.value)}
            onBlur={() => handleBlur('rollNumber')}
            className={`${getFieldClass('rollNumber')} font-mono`}
          />
          {mergedErrors.rollNumber ? (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.rollNumber}</p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500">
              Unique alphanumeric code (letters, numbers, hyphens, underscores).
            </p>
          )}
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="student@university.edu"
            value={values.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            className={getFieldClass('email')}
          />
          {mergedErrors.email && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.email}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98204 51234"
            value={values.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            className={`${getFieldClass('phone')} tabular-nums`}
          />
          {mergedErrors.phone && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.phone}</p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label htmlFor="gender" className="block text-sm font-medium text-slate-700">
            Gender <span className="text-rose-500">*</span>
          </label>
          <select
            id="gender"
            name="gender"
            value={values.gender}
            onChange={(e) => handleChange('gender', e.target.value)}
            onBlur={() => handleBlur('gender')}
            className={getFieldClass('gender')}
          >
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          {mergedErrors.gender && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.gender}</p>
          )}
        </div>

        {/* Date of Birth */}
        <div>
          <label htmlFor="dateOfBirth" className="block text-sm font-medium text-slate-700">
            Date of Birth <span className="text-rose-500">*</span>
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            max={new Date().toISOString().split('T')[0]}
            value={values.dateOfBirth}
            onChange={(e) => handleChange('dateOfBirth', e.target.value)}
            onBlur={() => handleBlur('dateOfBirth')}
            className={`${getFieldClass('dateOfBirth')} tabular-nums`}
          />
          {mergedErrors.dateOfBirth && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.dateOfBirth}</p>
          )}
        </div>

        {/* Department */}
        <div>
          <label htmlFor="department" className="block text-sm font-medium text-slate-700">
            Department <span className="text-rose-500">*</span>
          </label>
          <select
            id="department"
            name="department"
            value={values.department}
            onChange={(e) => handleChange('department', e.target.value)}
            onBlur={() => handleBlur('department')}
            className={getFieldClass('department')}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {mergedErrors.department && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.department}</p>
          )}
        </div>

        {/* Academic Year */}
        <div>
          <label htmlFor="academicYear" className="block text-sm font-medium text-slate-700">
            Academic Year <span className="text-rose-500">*</span>
          </label>
          <select
            id="academicYear"
            name="academicYear"
            value={values.academicYear}
            onChange={(e) => handleChange('academicYear', e.target.value)}
            onBlur={() => handleBlur('academicYear')}
            className={getFieldClass('academicYear')}
          >
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          {mergedErrors.academicYear && (
            <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.academicYear}</p>
          )}
        </div>
      </div>

      {/* Address */}
      <div>
        <label htmlFor="address" className="block text-sm font-medium text-slate-700">
          Residential Address <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="address"
          name="address"
          rows={3}
          placeholder="Street address, city, state, and postal code"
          value={values.address}
          onChange={(e) => handleChange('address', e.target.value)}
          onBlur={() => handleBlur('address')}
          className={getFieldClass('address')}
        />
        {mergedErrors.address && (
          <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.address}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
        {onCancel ? (
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
