import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  getDocFromServer,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { MedicalReport, PatientProfile, Biomarker } from '../types';

// Initialize Firebase App, Firestore (with explicit firestoreDatabaseId), and Auth
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Validate Connection to Firestore on boot as required
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// Required Firestore Error Handler Specification
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// ============================================================================
// Defensive Payload Sanitization Constants (Synced with firebase-blueprint.json)
// ============================================================================
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const MAX_ID_LEN = 128;
const MAX_PATIENT_NAME_LEN = 120;
const MAX_REPORT_TITLE_LEN = 200;
const MAX_REPORT_DATE_LEN = 32;
const MAX_LAB_LEN = 150;
const MAX_DOCTOR_LEN = 150;
const MAX_REPORT_TYPE_LEN = 100;
const MAX_SUMMARY_LEN = 4000;
const MAX_RAW_TEXT_LEN = 15000;
const MAX_NOTES_LEN = 2000;
const MAX_LIST_ITEMS = 10;
const MAX_BIOMARKERS = 20;

export function sanitizeId(rawId: string, fallbackPrefix = 'doc'): string {
  const cleaned = (rawId || `${fallbackPrefix}-${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, MAX_ID_LEN);
  return ID_REGEX.test(cleaned) && cleaned.length >= 1
    ? cleaned
    : `${fallbackPrefix}-${Date.now()}`;
}

function truncateStr(val: string | undefined | null, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : fallback;
  return str.slice(0, maxLen);
}

function sanitizeStringArray(arr: string[] | undefined, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxItemLen));
}

function sanitizeBiomarkers(biomarkers: Biomarker[] | undefined): Record<string, unknown>[] {
  if (!Array.isArray(biomarkers)) return [];
  return biomarkers.slice(0, MAX_BIOMARKERS).map((bm, idx) => ({
    id: sanitizeId(bm.id || `bm-${idx}`, 'bm'),
    name: truncateStr(bm.name, 120, 'Biomarker'),
    category: truncateStr(bm.category, 80, 'Metabolic & Glucose'),
    value: typeof bm.value === 'number' && !isNaN(bm.value) ? bm.value : 0,
    unit: truncateStr(bm.unit, 32, 'mg/dL'),
    referenceRange: {
      min: typeof bm.referenceRange?.min === 'number' ? bm.referenceRange.min : 0,
      max: typeof bm.referenceRange?.max === 'number' ? bm.referenceRange.max : 100,
    },
    status: ['optimal', 'normal', 'low', 'high', 'critical'].includes(bm.status)
      ? bm.status
      : 'normal',
    clinicalMeaning: truncateStr(bm.clinicalMeaning, 600, 'Standard clinical measurement.'),
    dietaryAdvice: truncateStr(bm.dietaryAdvice, 400, ''),
    lifestyleTip: truncateStr(bm.lifestyleTip, 400, ''),
  }));
}

// Ensure patient document exists in /patients/{patientId} and belongs to current user
export async function ensurePatientInFirestore(patient: PatientProfile): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User is not signed in with Firebase Auth.');
  }

  // Namespace patientId by user UID to prevent cross-user ID collisions on demo IDs
  const rawPatientId = sanitizeId(patient.id, 'pat');
  const scopedPatientId = rawPatientId.startsWith(user.uid.slice(0, 8))
    ? rawPatientId
    : sanitizeId(`${user.uid.slice(0, 8)}-${rawPatientId}`, 'pat');

  const path = `patients/${scopedPatientId}`;
  const patientRef = doc(db, 'patients', scopedPatientId);

  let existsAlready = false;
  try {
    const snap = await getDoc(patientRef);
    existsAlready = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const validGender =
    patient.gender === 'Male' || patient.gender === 'Female' || patient.gender === 'Other'
      ? patient.gender
      : 'Male';

  const safeAge =
    typeof patient.age === 'number' && !isNaN(patient.age)
      ? Math.min(Math.max(patient.age, 0), 130)
      : 0;
  const safeHeight =
    typeof patient.heightCm === 'number' && !isNaN(patient.heightCm)
      ? Math.min(Math.max(patient.heightCm, 0), 300)
      : 0;
  const safeWeight =
    typeof patient.weightKg === 'number' && !isNaN(patient.weightKg)
      ? Math.min(Math.max(patient.weightKg, 0), 500)
      : 0;

  if (!existsAlready) {
    const createPayload = {
      id: scopedPatientId,
      ownerUid: user.uid,
      name: truncateStr(patient.name, MAX_PATIENT_NAME_LEN, 'Patient') || 'Patient',
      age: safeAge,
      gender: validGender,
      bloodGroup: truncateStr(patient.bloodGroup, 10, ''),
      heightCm: safeHeight,
      weightKg: safeWeight,
      chronicConditions: sanitizeStringArray(patient.chronicConditions, MAX_LIST_ITEMS, 150),
      allergies: sanitizeStringArray(patient.allergies, MAX_LIST_ITEMS, 150),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(patientRef, createPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const updatePayload = {
      name: truncateStr(patient.name, MAX_PATIENT_NAME_LEN, 'Patient') || 'Patient',
      age: safeAge,
      gender: validGender,
      bloodGroup: truncateStr(patient.bloodGroup, 10, ''),
      heightCm: safeHeight,
      weightKg: safeWeight,
      chronicConditions: sanitizeStringArray(patient.chronicConditions, MAX_LIST_ITEMS, 150),
      allergies: sanitizeStringArray(patient.allergies, MAX_LIST_ITEMS, 150),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(patientRef, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return scopedPatientId;
}

// Store or update a MedicalReport in /reports/{reportId}
export async function saveReportToFirestore(
  report: MedicalReport,
  patient?: PatientProfile
): Promise<MedicalReport> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User is not authenticated with Firebase');
  }

  // Ensure parent patient profile exists in Firestore to satisfy the Master Gate rule
  const effectivePatient: PatientProfile = patient || {
    id: report.patientId || 'pat-default',
    name: 'Patient',
    age: 30,
    gender: 'Male',
    bloodGroup: '',
    heightCm: 0,
    weightKg: 0,
    chronicConditions: [],
    allergies: [],
    emergencyContact: { name: 'Not Configured', relationship: '--', phone: '--' },
  };

  const scopedPatientId = await ensurePatientInFirestore(effectivePatient);
  const safeReportId = sanitizeId(report.id, 'rep');
  const path = `reports/${safeReportId}`;
  const reportRef = doc(db, 'reports', safeReportId);

  let existsAlready = false;
  try {
    const existingSnap = await getDoc(reportRef);
    existsAlready = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const sanitizedTitle = truncateStr(report.title, MAX_REPORT_TITLE_LEN, 'Medical Lab Report') || 'Medical Lab Report';
  const sanitizedDate = truncateStr(report.date, MAX_REPORT_DATE_LEN, new Date().toISOString().split('T')[0]) || new Date().toISOString().split('T')[0];
  const sanitizedLab = truncateStr(report.laboratory, MAX_LAB_LEN, 'Clinical Diagnostic Laboratory') || 'Clinical Diagnostic Laboratory';
  const sanitizedDoctor = truncateStr(report.doctorName, MAX_DOCTOR_LEN, '');
  const sanitizedType = truncateStr(report.reportType, MAX_REPORT_TYPE_LEN, 'Comprehensive Metabolic') || 'Comprehensive Metabolic';
  const sanitizedSummary = truncateStr(report.summary, MAX_SUMMARY_LEN, 'Clinical laboratory report stored in Health Vault.') || 'Clinical laboratory report stored in Health Vault.';
  const sanitizedFindings = sanitizeStringArray(report.keyFindings, MAX_LIST_ITEMS, 500);
  const sanitizedQuestions = sanitizeStringArray(report.doctorQuestions, MAX_LIST_ITEMS, 500);
  const sanitizedBiomarkers = sanitizeBiomarkers(report.biomarkers);
  const sanitizedRawText = truncateStr(report.rawText, MAX_RAW_TEXT_LEN, '');
  const sanitizedNotes = truncateStr(report.notes, MAX_NOTES_LEN, '');
  const sanitizedTags = sanitizeStringArray(report.tags, MAX_LIST_ITEMS, 60);

  if (!existsAlready) {
    const createPayload = {
      id: safeReportId,
      ownerUid: user.uid,
      patientId: scopedPatientId,
      title: sanitizedTitle,
      date: sanitizedDate,
      laboratory: sanitizedLab,
      doctorName: sanitizedDoctor,
      reportType: sanitizedType,
      summary: sanitizedSummary,
      keyFindings: sanitizedFindings,
      doctorQuestions: sanitizedQuestions,
      biomarkers: sanitizedBiomarkers,
      rawText: sanitizedRawText,
      notes: sanitizedNotes,
      tags: sanitizedTags,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(reportRef, createPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const updatePayload = {
      title: sanitizedTitle,
      date: sanitizedDate,
      laboratory: sanitizedLab,
      doctorName: sanitizedDoctor,
      reportType: sanitizedType,
      summary: sanitizedSummary,
      keyFindings: sanitizedFindings,
      doctorQuestions: sanitizedQuestions,
      biomarkers: sanitizedBiomarkers,
      rawText: sanitizedRawText,
      notes: sanitizedNotes,
      tags: sanitizedTags,
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(reportRef, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return {
    ...report,
    id: safeReportId,
    updatedAt: new Date().toISOString(),
  };
}

// Update only notes and tags on an existing report in Firestore
export async function updateReportNotesInFirestore(
  reportId: string,
  notes: string,
  tags?: string[]
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;

  const safeReportId = sanitizeId(reportId, 'rep');
  const path = `reports/${safeReportId}`;
  const reportRef = doc(db, 'reports', safeReportId);

  try {
    const snap = await getDoc(reportRef);
    if (!snap.exists()) return;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  try {
    await updateDoc(reportRef, {
      notes: truncateStr(notes, MAX_NOTES_LEN, ''),
      tags: sanitizeStringArray(tags, MAX_LIST_ITEMS, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Delete a report from Firestore
export async function deleteReportFromFirestore(reportId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;

  const safeReportId = sanitizeId(reportId, 'rep');
  const path = `reports/${safeReportId}`;
  const reportRef = doc(db, 'reports', safeReportId);

  try {
    await deleteDoc(reportRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Fetch all reports owned by the current authenticated user
export async function fetchUserReportsFromFirestore(): Promise<MedicalReport[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const path = 'reports';
  const q = query(collection(db, 'reports'), where('ownerUid', '==', user.uid));

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const createdAtIso =
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      const updatedAtIso =
        data.updatedAt instanceof Timestamp
          ? data.updatedAt.toDate().toISOString()
          : new Date().toISOString();

      return {
        id: data.id,
        patientId: data.patientId,
        title: data.title,
        date: data.date,
        laboratory: data.laboratory,
        doctorName: data.doctorName,
        reportType: data.reportType,
        summary: data.summary,
        keyFindings: data.keyFindings || [],
        doctorQuestions: data.doctorQuestions || [],
        biomarkers: (data.biomarkers || []) as Biomarker[],
        rawText: data.rawText || '',
        notes: data.notes || '',
        tags: data.tags || [],
        createdAt: createdAtIso,
        updatedAt: updatedAtIso,
      } satisfies MedicalReport;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Subscribe to real-time updates on user reports in Firestore
export function subscribeToUserReports(
  onReportsUpdated: (reports: MedicalReport[]) => void
): () => void {
  const user = auth.currentUser;
  if (!user) return () => {};

  const path = 'reports';
  const q = query(collection(db, 'reports'), where('ownerUid', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: MedicalReport[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: data.id,
          patientId: data.patientId,
          title: data.title,
          date: data.date,
          laboratory: data.laboratory,
          doctorName: data.doctorName,
          reportType: data.reportType,
          summary: data.summary,
          keyFindings: data.keyFindings || [],
          doctorQuestions: data.doctorQuestions || [],
          biomarkers: (data.biomarkers || []) as Biomarker[],
          rawText: data.rawText || '',
          notes: data.notes || '',
          tags: data.tags || [],
          createdAt:
            data.createdAt instanceof Timestamp
              ? data.createdAt.toDate().toISOString()
              : new Date().toISOString(),
          updatedAt:
            data.updatedAt instanceof Timestamp
              ? data.updatedAt.toDate().toISOString()
              : new Date().toISOString(),
        };
      });
      onReportsUpdated(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// Google Sign-In via Popup
export async function signInWithGooglePopup(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromFirebase(): Promise<void> {
  await signOut(auth);
}

export { onAuthStateChanged };
export type { FirebaseUser };
