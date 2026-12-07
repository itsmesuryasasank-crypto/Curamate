import { MedicalReport, Medication, PatientProfile, HealthVaultData } from '../types';
import { 
  PATIENTS_DB, 
  INITIAL_REPORTS_DB, 
  INITIAL_MEDICATIONS 
} from '../data/medicalReferenceData';
import {
  auth,
  ensurePatientInFirestore,
  saveReportToFirestore,
  updateReportNotesInFirestore,
  deleteReportFromFirestore,
  fetchUserReportsFromFirestore,
} from './firebaseService';

const LOCAL_STORAGE_KEY_REPORTS = 'curamate_health_reports_v2';
const LOCAL_STORAGE_KEY_MEDS = 'curamate_health_medications_v2';
const LOCAL_STORAGE_KEY_PATIENTS = 'curamate_health_patients_v2';
const LOCAL_STORAGE_KEY_UPDATED = 'curamate_health_last_updated_v2';

// Helper to get fallback from localStorage or defaults
export function getLocalFallbackData(): HealthVaultData {
  let reports = INITIAL_REPORTS_DB;
  let medications = INITIAL_MEDICATIONS;
  let patients = PATIENTS_DB;
  let lastUpdated = new Date().toISOString();

  try {
    const savedReports = localStorage.getItem(LOCAL_STORAGE_KEY_REPORTS);
    if (savedReports) {
      const parsed = JSON.parse(savedReports);
      if (Array.isArray(parsed) && parsed.length > 0) {
        reports = parsed;
      }
    }

    const savedMeds = localStorage.getItem(LOCAL_STORAGE_KEY_MEDS);
    if (savedMeds) {
      const parsed = JSON.parse(savedMeds);
      if (Array.isArray(parsed) && parsed.length > 0) {
        medications = parsed;
      }
    }

    const savedPatients = localStorage.getItem(LOCAL_STORAGE_KEY_PATIENTS);
    if (savedPatients) {
      const parsed = JSON.parse(savedPatients);
      if (Array.isArray(parsed) && parsed.length > 0) {
        patients = parsed;
      }
    }

    const savedUpdated = localStorage.getItem(LOCAL_STORAGE_KEY_UPDATED);
    if (savedUpdated) {
      lastUpdated = savedUpdated;
    }
  } catch (err) {
    console.warn('Could not read from localStorage, using initial datasets:', err);
  }

  return {
    version: '2.0.0',
    lastUpdated,
    patients,
    reports,
    medications,
  };
}

// Sync local cache
export function syncLocalCache(data: Partial<HealthVaultData>) {
  try {
    if (data.reports) {
      localStorage.setItem(LOCAL_STORAGE_KEY_REPORTS, JSON.stringify(data.reports));
    }
    if (data.medications) {
      localStorage.setItem(LOCAL_STORAGE_KEY_MEDS, JSON.stringify(data.medications));
    }
    if (data.patients) {
      localStorage.setItem(LOCAL_STORAGE_KEY_PATIENTS, JSON.stringify(data.patients));
    }
    const now = new Date().toISOString();
    localStorage.setItem(LOCAL_STORAGE_KEY_UPDATED, now);
  } catch (err) {
    console.warn('Could not write to localStorage cache:', err);
  }
}

// Fetch complete Health Vault data from server and merge with Firebase Firestore reports if authenticated
export async function fetchHealthVault(): Promise<HealthVaultData> {
  let vaultData = getLocalFallbackData();

  try {
    const res = await fetch('/api/storage');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        vaultData = json.data;
        syncLocalCache(vaultData);
      }
    }
  } catch (err) {
    console.warn('Server storage fetch failed, falling back to local storage cache:', err);
  }

  // If authenticated with Firebase, merge user's cloud-stored reports
  if (auth.currentUser) {
    try {
      const cloudReports = await fetchUserReportsFromFirestore();
      if (cloudReports.length > 0) {
        const mergedMap = new Map<string, MedicalReport>();
        cloudReports.forEach((cr) => mergedMap.set(cr.id, cr));
        (vaultData.reports || []).forEach((lr) => {
          if (!mergedMap.has(lr.id)) {
            mergedMap.set(lr.id, lr);
          }
        });
        vaultData = {
          ...vaultData,
          reports: Array.from(mergedMap.values()),
        };
        syncLocalCache({ reports: vaultData.reports });
      }
    } catch (err) {
      console.warn('Firestore cloud report fetch skipped:', err);
    }
  }

  return vaultData;
}

// Save or create a report to Firebase Firestore (when signed in), Express backend (/api/reports), and localStorage
export async function persistReport(
  report: MedicalReport,
  patient?: PatientProfile
): Promise<MedicalReport> {
  const timestamp = new Date().toISOString();
  const enrichedReport: MedicalReport = {
    ...report,
    updatedAt: timestamp,
    createdAt: report.createdAt || timestamp,
  };

  // 1. Update local cache immediately
  const localData = getLocalFallbackData();
  const existingIdx = localData.reports.findIndex((r) => r.id === report.id);
  let updatedReports: MedicalReport[];
  if (existingIdx >= 0) {
    updatedReports = [...localData.reports];
    updatedReports[existingIdx] = enrichedReport;
  } else {
    updatedReports = [enrichedReport, ...localData.reports];
  }
  syncLocalCache({ reports: updatedReports });

  // 2. Sync to Express backend API (/api/reports)
  try {
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enrichedReport),
    });
  } catch (err) {
    console.warn('Failed to sync report to server, retained in local storage:', err);
  }

  // 3. Sync to Firebase Firestore database if user is authenticated with Firebase Auth
  if (auth.currentUser) {
    try {
      await saveReportToFirestore(enrichedReport, patient);
    } catch (err) {
      console.warn('Failed to sync report to Firebase Firestore:', err);
    }
  }

  return enrichedReport;
}

// Update report in vault (notes, title, tags, etc.) across localStorage, Express backend, and Firestore
export async function updateReportInVault(
  reportId: string, 
  updates: Partial<MedicalReport>
): Promise<MedicalReport | null> {
  const localData = getLocalFallbackData();
  const existing = localData.reports.find((r) => r.id === reportId);
  if (!existing) return null;

  const updatedReport: MedicalReport = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  const updatedReports = localData.reports.map((r) => (r.id === reportId ? updatedReport : r));
  syncLocalCache({ reports: updatedReports });

  try {
    await fetch(`/api/reports/${encodeURIComponent(reportId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  } catch (err) {
    console.warn('Failed to sync report update to server:', err);
  }

  if (auth.currentUser && (updates.notes !== undefined || updates.tags !== undefined)) {
    try {
      await updateReportNotesInFirestore(
        reportId,
        updatedReport.notes || '',
        updatedReport.tags || []
      );
    } catch (err) {
      console.warn('Failed to sync report notes update to Firebase Firestore:', err);
    }
  }

  return updatedReport;
}

// Delete report from storage vault (localStorage, Express backend, and Firestore)
export async function deleteReportFromVault(reportId: string): Promise<boolean> {
  const localData = getLocalFallbackData();
  const updatedReports = localData.reports.filter((r) => r.id !== reportId);
  syncLocalCache({ reports: updatedReports });

  try {
    await fetch(`/api/reports/${encodeURIComponent(reportId)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    console.warn('Failed to sync report deletion to server:', err);
  }

  if (auth.currentUser) {
    try {
      await deleteReportFromFirestore(reportId);
    } catch (err) {
      console.warn('Failed to delete report from Firebase Firestore:', err);
    }
  }

  return true;
}

// Toggle medication adherence
export async function toggleMedicationInVault(
  medId: string, 
  dateStr: string
): Promise<Medication[]> {
  const localData = getLocalFallbackData();
  const updatedMeds = localData.medications.map((m) => {
    if (m.id !== medId) return m;
    const exists = m.adherenceLogs.some((l) => l.date === dateStr);
    let updatedLogs;
    if (exists) {
      updatedLogs = m.adherenceLogs.map((l) =>
        l.date === dateStr ? { ...l, taken: !l.taken } : l
      );
    } else {
      updatedLogs = [...m.adherenceLogs, { date: dateStr, taken: true }];
    }
    return { ...m, adherenceLogs: updatedLogs };
  });

  syncLocalCache({ medications: updatedMeds });

  try {
    await fetch(`/api/storage/medications/${encodeURIComponent(medId)}/adherence`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: dateStr }),
    });
  } catch (err) {
    console.warn('Failed to sync med adherence to server:', err);
  }

  return updatedMeds;
}

// Add or update medication in vault
export async function persistMedication(med: Medication): Promise<Medication[]> {
  const localData = getLocalFallbackData();
  const exists = localData.medications.some((m) => m.id === med.id);
  let updatedMeds: Medication[];
  if (exists) {
    updatedMeds = localData.medications.map((m) => (m.id === med.id ? med : m));
  } else {
    updatedMeds = [...localData.medications, med];
  }

  syncLocalCache({ medications: updatedMeds });

  try {
    await fetch('/api/storage/medications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(med),
    });
  } catch (err) {
    console.warn('Failed to sync medication to server:', err);
  }

  return updatedMeds;
}

// Partial update medication (e.g. reminderTime, alarmEnabled, snoozedUntil)
export async function updateMedicationInVault(
  medId: string,
  updates: Partial<Medication>
): Promise<Medication[]> {
  const localData = getLocalFallbackData();
  const target = localData.medications.find((m) => m.id === medId);
  if (!target) return localData.medications;

  const mergedMed: Medication = { ...target, ...updates };
  return persistMedication(mergedMed);
}

// Add or update patient profile in persistent storage & Firestore
export async function persistPatient(patient: PatientProfile): Promise<PatientProfile[]> {
  const localData = getLocalFallbackData();
  const exists = localData.patients.some((p) => p.id === patient.id);
  let updatedPatients: PatientProfile[];
  if (exists) {
    updatedPatients = localData.patients.map((p) => (p.id === patient.id ? patient : p));
  } else {
    updatedPatients = [patient, ...localData.patients];
  }

  syncLocalCache({ patients: updatedPatients });

  try {
    await fetch('/api/storage/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient),
    });
  } catch (err) {
    console.warn('Failed to sync patient to server:', err);
  }

  if (auth.currentUser) {
    try {
      await ensurePatientInFirestore(patient);
    } catch (err) {
      console.warn('Failed to sync patient to Firebase Firestore:', err);
    }
  }

  return updatedPatients;
}

// Save isolated per-user vault snapshot so browser storage vault only holds the active user's data
export function syncUserIsolatedVault(patient: PatientProfile, allReports: MedicalReport[], allMedications: Medication[]) {
  if (!patient?.id) return;
  const userVault: HealthVaultData = {
    version: '2.0.0',
    lastUpdated: new Date().toISOString(),
    patients: [patient],
    reports: (allReports || []).filter((r) => r.patientId === patient.id),
    medications: (allMedications || []).filter((m) => m.patientId === patient.id),
  };
  try {
    localStorage.setItem(`curamate_user_vault_${patient.id}`, JSON.stringify(userVault));
    localStorage.setItem('curamate_active_user_vault', JSON.stringify(userVault));
  } catch (err) {
    console.warn('Could not write isolated user vault to localStorage:', err);
  }
}

// Export Health Vault JSON (strictly scoped to the active user's data only)
export function exportVaultJSON(data: HealthVaultData, patientName?: string, patientId?: string) {
  const targetPatientId = patientId || data.patients?.[0]?.id;
  const scopedPatients = targetPatientId
    ? (data.patients || []).filter((p) => p.id === targetPatientId)
    : data.patients || [];
  const scopedReports = targetPatientId
    ? (data.reports || []).filter((r) => r.patientId === targetPatientId)
    : data.reports || [];
  const scopedMedications = targetPatientId
    ? (data.medications || []).filter((m) => m.patientId === targetPatientId)
    : data.medications || [];

  const exportPayload = {
    app: 'CuraMate AI - Personal Medical Storage Vault',
    exportDate: new Date().toISOString(),
    patientContext: patientName || scopedPatients[0]?.name || 'Active Patient',
    version: data.version || '2.0.0',
    lastUpdated: data.lastUpdated || new Date().toISOString(),
    patients: scopedPatients,
    reports: scopedReports,
    medications: scopedMedications,
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (patientName || 'user-vault').toLowerCase().replace(/[^a-z0-9]/g, '-');
  a.href = url;
  a.download = `curamate-${safeName}-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Import Health Vault JSON (scoped to the active user so other users' data is never mixed in)
export async function importVaultJSON(
  jsonString: string,
  activePatient?: PatientProfile
): Promise<HealthVaultData> {
  const parsed = JSON.parse(jsonString);
  const localData = getLocalFallbackData();

  const rawReports: MedicalReport[] = Array.isArray(parsed.reports) ? parsed.reports : [];
  const rawMeds: Medication[] = Array.isArray(parsed.medications) ? parsed.medications : [];

  if (activePatient) {
    const userReports = rawReports.map((r) => ({
      ...r,
      patientId: activePatient.id,
    }));
    const userMeds = rawMeds.map((m) => ({
      ...m,
      patientId: activePatient.id,
    }));

    const otherReports = (localData.reports || []).filter((r) => r.patientId !== activePatient.id);
    const otherMeds = (localData.medications || []).filter((m) => m.patientId !== activePatient.id);

    const updatedAllReports = [...userReports, ...otherReports];
    const updatedAllMeds = [...userMeds, ...otherMeds];

    syncLocalCache({
      reports: updatedAllReports,
      medications: updatedAllMeds,
    });
    syncUserIsolatedVault(activePatient, updatedAllReports, updatedAllMeds);

    for (const rep of userReports) {
      try {
        await persistReport(rep, activePatient);
      } catch (err) {
        console.warn('Failed to persist imported report:', err);
      }
    }

    return {
      version: '2.0.0',
      lastUpdated: new Date().toISOString(),
      patients: [activePatient],
      reports: userReports,
      medications: userMeds,
    };
  }

  const newVaultData: HealthVaultData = {
    version: '2.0.0',
    lastUpdated: new Date().toISOString(),
    reports: rawReports,
    medications: rawMeds,
    patients: Array.isArray(parsed.patients) ? parsed.patients : localData.patients,
  };

  syncLocalCache(newVaultData);
  return newVaultData;
}

// Reset/Clear only the active user's vault data (or reset to baseline for that user only)
export async function resetVaultToDefaults(activePatient?: PatientProfile): Promise<HealthVaultData> {
  const localData = getLocalFallbackData();

  if (activePatient) {
    const userDefaultReports = INITIAL_REPORTS_DB.filter((r) => r.patientId === activePatient.id);
    const userDefaultMeds = INITIAL_MEDICATIONS.filter((m) => m.patientId === activePatient.id);

    // Delete current user's custom reports from server/Firestore
    const currentUserReports = (localData.reports || []).filter((r) => r.patientId === activePatient.id);
    for (const rep of currentUserReports) {
      if (!userDefaultReports.some((dr) => dr.id === rep.id)) {
        try {
          await deleteReportFromVault(rep.id);
        } catch (err) {
          console.warn('Failed to remove user report during reset:', err);
        }
      }
    }

    const otherReports = (localData.reports || []).filter((r) => r.patientId !== activePatient.id);
    const otherMeds = (localData.medications || []).filter((m) => m.patientId !== activePatient.id);

    const updatedReports = [...userDefaultReports, ...otherReports];
    const updatedMeds = [...userDefaultMeds, ...otherMeds];

    syncLocalCache({
      reports: updatedReports,
      medications: updatedMeds,
    });
    syncUserIsolatedVault(activePatient, updatedReports, updatedMeds);

    return {
      version: '2.0.0',
      lastUpdated: new Date().toISOString(),
      patients: [activePatient],
      reports: userDefaultReports,
      medications: userDefaultMeds,
    };
  }

  const defaultData: HealthVaultData = {
    version: '2.0.0',
    lastUpdated: new Date().toISOString(),
    reports: INITIAL_REPORTS_DB,
    medications: INITIAL_MEDICATIONS,
    patients: PATIENTS_DB,
  };

  syncLocalCache(defaultData);
  return defaultData;
}

