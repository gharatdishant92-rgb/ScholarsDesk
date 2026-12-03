import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { AdminSettings } from '../types/student';
import { validateSettingsForm } from '../utils/validation';

const USERS_COLLECTION = 'users';

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

export async function getOrCreateAdminSettings(
  uid: string,
  email: string,
  displayName: string
): Promise<AdminSettings> {
  const path = `${USERS_COLLECTION}/${uid}`;
  const docRef = doc(db, USERS_COLLECTION, uid);

  let snap;
  try {
    snap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const data = snap.data() as Record<string, unknown>;
    return {
      uid: String(data.uid ?? uid),
      email: String(data.email ?? email),
      displayName: String(data.displayName ?? displayName),
      institutionName: String(data.institutionName ?? 'Codomax Institute of Technology'),
      academicTerm: String(data.academicTerm ?? '2026–2027 Academic Year'),
      defaultDepartment: String(data.defaultDepartment ?? 'Computer Science'),
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  }

  const initialPayload = {
    uid,
    email: email.trim().toLowerCase(),
    displayName: (displayName || 'Administrator').trim().slice(0, 100),
    institutionName: 'Codomax Institute of Technology',
    academicTerm: '2026–2027 Academic Year',
    defaultDepartment: 'Computer Science',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, initialPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid,
    email: initialPayload.email,
    displayName: initialPayload.displayName,
    institutionName: initialPayload.institutionName,
    academicTerm: initialPayload.academicTerm,
    defaultDepartment: initialPayload.defaultDepartment,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function updateAdminSettings(
  uid: string,
  email: string,
  updates: {
    displayName: string;
    institutionName: string;
    academicTerm: string;
    defaultDepartment: string;
  }
): Promise<void> {
  const errors = validateSettingsForm(updates);
  const firstError = Object.values(errors)[0];
  if (firstError) {
    throw new Error(firstError);
  }

  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      email: email.trim().toLowerCase(),
      displayName: updates.displayName.trim(),
      institutionName: updates.institutionName.trim(),
      academicTerm: updates.academicTerm.trim(),
      defaultDepartment: updates.defaultDepartment.trim(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
