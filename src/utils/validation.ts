import blueprint from '../../firebase-blueprint.json';
import { ACADEMIC_YEARS, GENDERS, StudentFormValues } from '../types/student';

const studentProps = blueprint.entities.Student.properties;
const adminProps = blueprint.entities.AdminUser.properties;

const ROLL_REGEX = new RegExp(studentProps.rollNumber.pattern);
const EMAIL_REGEX = new RegExp(studentProps.email.pattern);
const PHONE_REGEX = new RegExp(studentProps.phone.pattern);
const DOB_REGEX = new RegExp(studentProps.dateOfBirth.pattern);

export function normalizeRollKey(rollNumber: string): string {
  return rollNumber.trim().toUpperCase();
}

export function sanitizeStudentPayload(values: StudentFormValues): StudentFormValues {
  return {
    fullName: values.fullName.trim().slice(0, studentProps.fullName.maxLength),
    rollNumber: values.rollNumber.trim().slice(0, studentProps.rollNumber.maxLength),
    email: values.email.trim().toLowerCase().slice(0, studentProps.email.maxLength),
    phone: values.phone.trim().slice(0, studentProps.phone.maxLength),
    gender: values.gender,
    dateOfBirth: values.dateOfBirth.trim().slice(0, studentProps.dateOfBirth.maxLength),
    department: values.department.trim().slice(0, studentProps.department.maxLength),
    academicYear: values.academicYear,
    address: values.address.trim().slice(0, studentProps.address.maxLength),
  };
}

export type StudentFormErrors = Partial<Record<keyof StudentFormValues, string>>;

export function validateStudentForm(values: StudentFormValues): StudentFormErrors {
  const errors: StudentFormErrors = {};
  const fullName = values.fullName.trim();
  const rollNumber = values.rollNumber.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const dateOfBirth = values.dateOfBirth.trim();
  const department = values.department.trim();
  const address = values.address.trim();

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < studentProps.fullName.minLength) {
    errors.fullName = `Full name must be at least ${studentProps.fullName.minLength} characters.`;
  } else if (fullName.length > studentProps.fullName.maxLength) {
    errors.fullName = `Full name cannot exceed ${studentProps.fullName.maxLength} characters.`;
  }

  if (!rollNumber) {
    errors.rollNumber = 'Roll number is required.';
  } else if (
    rollNumber.length < studentProps.rollNumber.minLength ||
    rollNumber.length > studentProps.rollNumber.maxLength
  ) {
    errors.rollNumber = `Roll number must be ${studentProps.rollNumber.minLength} to ${studentProps.rollNumber.maxLength} characters.`;
  } else if (!ROLL_REGEX.test(rollNumber)) {
    errors.rollNumber = 'Use only letters, numbers, hyphens, or underscores (e.g. CS-2026-001).';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (
    email.length < studentProps.email.minLength ||
    email.length > studentProps.email.maxLength ||
    !EMAIL_REGEX.test(email)
  ) {
    errors.email = 'Enter a valid email address (e.g. student@university.edu).';
  }

  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else {
    const digitsOnly = phone.replace(/\D/g, '');
    if (
      phone.length < studentProps.phone.minLength ||
      phone.length > studentProps.phone.maxLength ||
      !PHONE_REGEX.test(phone) ||
      digitsOnly.length < 7
    ) {
      errors.phone = 'Enter a valid phone number (7 to 20 characters, digits/+/-/spaces).';
    }
  }

  if (!GENDERS.includes(values.gender)) {
    errors.gender = 'Please select a valid gender.';
  }

  if (!dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else if (!DOB_REGEX.test(dateOfBirth)) {
    errors.dateOfBirth = 'Use YYYY-MM-DD date format.';
  } else {
    const parsed = new Date(dateOfBirth);
    const now = new Date();
    if (Number.isNaN(parsed.getTime()) || parsed > now) {
      errors.dateOfBirth = 'Date of birth must be a valid past date.';
    }
  }

  if (!department) {
    errors.department = 'Department is required.';
  } else if (
    department.length < studentProps.department.minLength ||
    department.length > studentProps.department.maxLength
  ) {
    errors.department = `Department must be ${studentProps.department.minLength} to ${studentProps.department.maxLength} characters.`;
  }

  if (!ACADEMIC_YEARS.includes(values.academicYear)) {
    errors.academicYear = 'Please select an academic year.';
  }

  if (!address) {
    errors.address = 'Address is required.';
  } else if (address.length < studentProps.address.minLength) {
    errors.address = `Address must be at least ${studentProps.address.minLength} characters.`;
  } else if (address.length > studentProps.address.maxLength) {
    errors.address = `Address cannot exceed ${studentProps.address.maxLength} characters.`;
  }

  return errors;
}

export interface SettingsFormErrors {
  displayName?: string;
  institutionName?: string;
  academicTerm?: string;
  defaultDepartment?: string;
}

export function validateSettingsForm(values: {
  displayName: string;
  institutionName: string;
  academicTerm: string;
  defaultDepartment: string;
}): SettingsFormErrors {
  const errors: SettingsFormErrors = {};
  const displayName = values.displayName.trim();
  const institutionName = values.institutionName.trim();
  const academicTerm = values.academicTerm.trim();
  const defaultDepartment = values.defaultDepartment.trim();

  if (
    displayName.length < adminProps.displayName.minLength ||
    displayName.length > adminProps.displayName.maxLength
  ) {
    errors.displayName = `Display name must be between ${adminProps.displayName.minLength} and ${adminProps.displayName.maxLength} characters.`;
  }

  if (
    institutionName.length < adminProps.institutionName.minLength ||
    institutionName.length > adminProps.institutionName.maxLength
  ) {
    errors.institutionName = `Institution name must be between ${adminProps.institutionName.minLength} and ${adminProps.institutionName.maxLength} characters.`;
  }

  if (
    academicTerm.length < adminProps.academicTerm.minLength ||
    academicTerm.length > adminProps.academicTerm.maxLength
  ) {
    errors.academicTerm = `Academic term must be between ${adminProps.academicTerm.minLength} and ${adminProps.academicTerm.maxLength} characters.`;
  }

  if (
    defaultDepartment.length < adminProps.defaultDepartment.minLength ||
    defaultDepartment.length > adminProps.defaultDepartment.maxLength
  ) {
    errors.defaultDepartment = `Default department must be between ${adminProps.defaultDepartment.minLength} and ${adminProps.defaultDepartment.maxLength} characters.`;
  }

  return errors;
}
