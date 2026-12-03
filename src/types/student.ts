export type Gender = 'Male' | 'Female' | 'Other' | 'Prefer not to say';

export type AcademicYear = '1st Year' | '2nd Year' | '3rd Year' | 'Final Year';

export const ACADEMIC_YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  'Final Year',
];

export const GENDERS: Gender[] = [
  'Male',
  'Female',
  'Other',
  'Prefer not to say',
];

export const DEPARTMENTS: string[] = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Data Science & AI',
  'Business Administration',
];

export interface Student {
  id: string;
  ownerId: string;
  studentCode: string;
  fullName: string;
  rollNumber: string;
  rollKey: string;
  email: string;
  phone: string;
  gender: Gender;
  dateOfBirth: string;
  department: string;
  academicYear: AcademicYear;
  address: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface StudentFormValues {
  fullName: string;
  rollNumber: string;
  email: string;
  phone: string;
  gender: Gender;
  dateOfBirth: string;
  department: string;
  academicYear: AcademicYear;
  address: string;
}

export interface AdminSettings {
  uid: string;
  email: string;
  displayName: string;
  institutionName: string;
  academicTerm: string;
  defaultDepartment: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
