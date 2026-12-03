import React, { useEffect, useState } from 'react';
import { Database, Download, Loader2, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentsContext';
import { useToast } from '../context/ToastContext';
import { updateAdminSettings } from '../services/settingsService';
import { seedSampleStudents } from '../services/studentService';
import { DEPARTMENTS } from '../types/student';
import { SettingsFormErrors, validateSettingsForm } from '../utils/validation';

export function SettingsPage() {
  const { user, settings, refreshSettings } = useAuth();
  const { students } = useStudents();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState(
    settings?.displayName || user?.displayName || ''
  );
  const [institutionName, setInstitutionName] = useState(
    settings?.institutionName || 'Codomax Institute of Technology'
  );
  const [academicTerm, setAcademicTerm] = useState(
    settings?.academicTerm || '2026–2027 Academic Year'
  );
  const [defaultDepartment, setDefaultDepartment] = useState(
    settings?.defaultDepartment || DEPARTMENTS[0]
  );

  const [errors, setErrors] = useState<SettingsFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (settings) {
      setDisplayName(settings.displayName);
      setInstitutionName(settings.institutionName);
      setAcademicTerm(settings.academicTerm);
      setDefaultDepartment(settings.defaultDepartment);
    }
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const formValues = {
      displayName,
      institutionName,
      academicTerm,
      defaultDepartment,
    };
    const nextErrors = validateSettingsForm(formValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await updateAdminSettings(
        user.uid,
        user.email || settings?.email || 'admin@campus.edu',
        formValues
      );
      await refreshSettings();
      showToast({
        type: 'success',
        title: 'Settings saved',
        description: 'Your institution and registration defaults have been updated.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to save settings',
        description: err instanceof Error ? err.message : 'Unable to save preferences.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const count = await seedSampleStudents(user.uid);
      showToast({
        type: 'success',
        title: count > 0 ? `Added ${count} sample students` : 'Sample records already present',
        description:
          count > 0
            ? 'Sample student records have been saved to your directory.'
            : 'All sample roll numbers already exist in your directory.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not load sample data',
        description: err instanceof Error ? err.message : 'Unexpected error occurred.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleExportAllCsv = () => {
    if (students.length === 0) return;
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
    ];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = students.map((s) => [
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
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `all-students-backup-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Workspace Preferences */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Workspace & Institution Settings
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure your institution header details and default registration options.
          </p>
        </div>

        <form onSubmit={(e) => void handleSaveSettings(e)} className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="displayName"
                className="block text-sm font-medium text-slate-700"
              >
                Administrator Name
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.displayName && (
                <p className="mt-1.5 text-xs text-rose-600">{errors.displayName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="adminEmail"
                className="block text-sm font-medium text-slate-700"
              >
                Account Email
              </label>
              <input
                id="adminEmail"
                type="email"
                disabled
                value={user?.email || settings?.email || ''}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label
                htmlFor="institutionName"
                className="block text-sm font-medium text-slate-700"
              >
                Institution Name
              </label>
              <input
                id="institutionName"
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.institutionName && (
                <p className="mt-1.5 text-xs text-rose-600">{errors.institutionName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="academicTerm"
                className="block text-sm font-medium text-slate-700"
              >
                Academic Term
              </label>
              <input
                id="academicTerm"
                type="text"
                value={academicTerm}
                onChange={(e) => setAcademicTerm(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.academicTerm && (
                <p className="mt-1.5 text-xs text-rose-600">{errors.academicTerm}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="defaultDepartment"
              className="block text-sm font-medium text-slate-700"
            >
              Default Registration Department
            </label>
            <select
              id="defaultDepartment"
              value={defaultDepartment}
              onChange={(e) => setDefaultDepartment(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 sm:max-w-xs"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.defaultDepartment && (
              <p className="mt-1.5 text-xs text-rose-600">{errors.defaultDepartment}</p>
            )}
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Save Preferences</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Directory Data Utilities */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-display text-base font-semibold text-slate-900">
          Directory Utilities
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Populate sample student records for evaluation or export your active roster to CSV.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedSamples()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
          >
            {seeding ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Database className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{seeding ? 'Loading Sample Data...' : 'Load Sample Students'}</span>
          </button>

          <button
            type="button"
            disabled={students.length === 0}
            onClick={handleExportAllCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export Directory ({students.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
