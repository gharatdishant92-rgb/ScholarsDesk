import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { Student, StudentFormValues } from '../types/student';
import {
  normalizeRollKey,
  sanitizeStudentPayload,
  validateStudentForm,
} from '../utils/validation';

const STUDENTS_COLLECTION = 'students';
const ROLL_LOCKS_COLLECTION = 'roll_locks';

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date) {
    return value;
  }
  return null;
}

function mapStudentDoc(id: string, data: Record<string, unknown>): Student {
  return {
    id,
    ownerId: String(data.ownerId ?? ''),
    studentCode: String(data.studentCode ?? ''),
    fullName: String(data.fullName ?? ''),
    rollNumber: String(data.rollNumber ?? ''),
    rollKey: String(data.rollKey ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    gender: data.gender as Student['gender'],
    dateOfBirth: String(data.dateOfBirth ?? ''),
    department: String(data.department ?? ''),
    academicYear: data.academicYear as Student['academicYear'],
    address: String(data.address ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function generateStudentId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 18);
  return `stu_${randomPart}`;
}

function generateStudentCode(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `STU-${randomNum}`;
}

export class DuplicateRecordError extends Error {
  field: 'rollNumber' | 'email';
  constructor(field: 'rollNumber' | 'email', message: string) {
    super(message);
    this.name = 'DuplicateRecordError';
    this.field = field;
  }
}

export function subscribeToStudents(
  ownerId: string,
  onData: (students: Student[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('ownerId', '==', ownerId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) =>
        mapStudentDoc(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      items.sort((a, b) => {
        const tA = a.createdAt ? a.createdAt.getTime() : 0;
        const tB = b.createdAt ? b.createdAt.getTime() : 0;
        return tB - tA;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, STUDENTS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function getStudentById(studentId: string): Promise<Student | null> {
  const path = `${STUDENTS_COLLECTION}/${studentId}`;
  try {
    const snap = await getDoc(doc(db, STUDENTS_COLLECTION, studentId));
    if (!snap.exists()) {
      return null;
    }
    return mapStudentDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function assertUniqueFields(
  ownerId: string,
  rollKey: string,
  email: string,
  excludeStudentId?: string
): Promise<void> {
  const q = query(
    collection(db, STUDENTS_COLLECTION),
    where('ownerId', '==', ownerId)
  );
  let snapshot;
  try {
    snapshot = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, STUDENTS_COLLECTION);
  }

  for (const docSnap of snapshot.docs) {
    if (excludeStudentId && docSnap.id === excludeStudentId) {
      continue;
    }
    const data = docSnap.data() as Record<string, unknown>;
    if (String(data.rollKey ?? '').toUpperCase() === rollKey) {
      throw new DuplicateRecordError(
        'rollNumber',
        `Roll number "${data.rollNumber}" is already assigned to ${data.fullName}.`
      );
    }
    if (String(data.email ?? '').toLowerCase() === email.toLowerCase()) {
      throw new DuplicateRecordError(
        'email',
        `Email address "${email}" is already registered to ${data.fullName}.`
      );
    }
  }
}

export async function createStudent(
  ownerId: string,
  rawValues: StudentFormValues
): Promise<string> {
  const values = sanitizeStudentPayload(rawValues);
  const errors = validateStudentForm(values);
  const firstError = Object.values(errors)[0];
  if (firstError) {
    throw new Error(firstError);
  }

  const rollKey = normalizeRollKey(values.rollNumber);
  await assertUniqueFields(ownerId, rollKey, values.email);

  const studentId = generateStudentId();
  const studentCode = generateStudentCode();
  const lockId = `${ownerId}__${rollKey}`;

  const batch = writeBatch(db);
  batch.set(doc(db, ROLL_LOCKS_COLLECTION, lockId), {
    ownerId,
    studentId,
    rollKey,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, STUDENTS_COLLECTION, studentId), {
    ownerId,
    studentCode,
    fullName: values.fullName,
    rollNumber: values.rollNumber,
    rollKey,
    email: values.email,
    phone: values.phone,
    gender: values.gender,
    dateOfBirth: values.dateOfBirth,
    department: values.department,
    academicYear: values.academicYear,
    address: values.address,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return studentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${STUDENTS_COLLECTION}/${studentId}`);
  }
}

export async function updateStudent(
  ownerId: string,
  existingStudent: Student,
  rawValues: StudentFormValues
): Promise<void> {
  const values = sanitizeStudentPayload(rawValues);
  const errors = validateStudentForm(values);
  const firstError = Object.values(errors)[0];
  if (firstError) {
    throw new Error(firstError);
  }

  const newRollKey = normalizeRollKey(values.rollNumber);
  await assertUniqueFields(ownerId, newRollKey, values.email, existingStudent.id);

  const batch = writeBatch(db);
  if (newRollKey !== existingStudent.rollKey) {
    const oldLockId = `${ownerId}__${existingStudent.rollKey}`;
    const newLockId = `${ownerId}__${newRollKey}`;
    batch.delete(doc(db, ROLL_LOCKS_COLLECTION, oldLockId));
    batch.set(doc(db, ROLL_LOCKS_COLLECTION, newLockId), {
      ownerId,
      studentId: existingStudent.id,
      rollKey: newRollKey,
      createdAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, STUDENTS_COLLECTION, existingStudent.id), {
    fullName: values.fullName,
    rollNumber: values.rollNumber,
    rollKey: newRollKey,
    email: values.email,
    phone: values.phone,
    gender: values.gender,
    dateOfBirth: values.dateOfBirth,
    department: values.department,
    academicYear: values.academicYear,
    address: values.address,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${STUDENTS_COLLECTION}/${existingStudent.id}`
    );
  }
}

export async function deleteStudent(ownerId: string, student: Student): Promise<void> {
  const batch = writeBatch(db);
  const lockId = `${ownerId}__${student.rollKey}`;
  batch.delete(doc(db, STUDENTS_COLLECTION, student.id));
  batch.delete(doc(db, ROLL_LOCKS_COLLECTION, lockId));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${STUDENTS_COLLECTION}/${student.id}`
    );
  }
}

const SAMPLE_STUDENTS: StudentFormValues[] = [
  {
    fullName: 'Aarav Kulkarni',
    rollNumber: 'CS-2026-101',
    email: 'aarav.kulkarni@campus.edu',
    phone: '+91 98204 51234',
    gender: 'Male',
    dateOfBirth: '2004-05-14',
    department: 'Computer Science',
    academicYear: '3rd Year',
    address: '42 Shivaji Nagar, Pune, Maharashtra 411005',
  },
  {
    fullName: 'Priya Deshmukh',
    rollNumber: 'IT-2026-204',
    email: 'priya.deshmukh@campus.edu',
    phone: '+91 97651 88420',
    gender: 'Female',
    dateOfBirth: '2005-09-22',
    department: 'Information Technology',
    academicYear: '2nd Year',
    address: '18 Koregaon Park Lane 4, Pune, Maharashtra 411001',
  },
  {
    fullName: 'Rohan Nair',
    rollNumber: 'EC-2026-089',
    email: 'rohan.nair@campus.edu',
    phone: '+91 98450 32910',
    gender: 'Male',
    dateOfBirth: '2003-11-08',
    department: 'Electronics & Communication',
    academicYear: 'Final Year',
    address: '109 Indiranagar 2nd Stage, Bengaluru 560038',
  },
  {
    fullName: 'Meera Iyer',
    rollNumber: 'DS-2026-017',
    email: 'meera.iyer@campus.edu',
    phone: '+91 99001 44712',
    gender: 'Female',
    dateOfBirth: '2007-02-19',
    department: 'Data Science & AI',
    academicYear: '1st Year',
    address: '7 Besant Nagar Beach Road, Chennai 600090',
  },
  {
    fullName: 'Siddharth Verma',
    rollNumber: 'ME-2026-142',
    email: 'siddharth.verma@campus.edu',
    phone: '+91 98112 76503',
    gender: 'Male',
    dateOfBirth: '2005-04-30',
    department: 'Mechanical Engineering',
    academicYear: '2nd Year',
    address: '215 Sector 14, Gurugram, Haryana 122001',
  },
  {
    fullName: 'Ananya Chatterjee',
    rollNumber: 'BA-2026-063',
    email: 'ananya.chatterjee@campus.edu',
    phone: '+91 98301 66219',
    gender: 'Female',
    dateOfBirth: '2003-08-11',
    department: 'Business Administration',
    academicYear: 'Final Year',
    address: '54 Salt Lake Sector II, Kolkata 700091',
  },
];

export async function seedSampleStudents(ownerId: string): Promise<number> {
  let created = 0;
  for (const sample of SAMPLE_STUDENTS) {
    try {
      await createStudent(ownerId, sample);
      created += 1;
    } catch (error) {
      if (error instanceof DuplicateRecordError) {
        continue;
      }
      throw error;
    }
  }
  return created;
}

export function searchStudentsLocally(students: Student[], queryText: string): Student[] {
  const q = queryText.trim().toLowerCase();
  if (!q) return students;
  return students.filter((student) => {
    return (
      student.fullName.toLowerCase().includes(q) ||
      student.rollNumber.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.department.toLowerCase().includes(q) ||
      student.studentCode.toLowerCase().includes(q)
    );
  });
}
