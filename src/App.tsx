import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ReportsView } from './components/ReportsView';
import { CompareView } from './components/CompareView';
import { ChatView } from './components/ChatView';
import { MedicationsView } from './components/MedicationsView';
import { SymptomCheckerView } from './components/SymptomCheckerView';
import { DietLifestyleView } from './components/DietLifestyleView';
import { PythonCodeView } from './components/PythonCodeView';
import { 
  DoctorSummaryModal, 
  EmergencyModal, 
  StorageBackupModal, 
  MedicationAlarmModal 
} from './components/HealthModals';
import { AndroidInstallModal } from './components/AndroidInstallModal';
import { InitialDashboard } from './components/InitialDashboard';

import { 
  PATIENTS_DB, 
  INITIAL_REPORTS_DB, 
  INITIAL_MEDICATIONS 
} from './data/medicalReferenceData';
import { 
  PatientProfile, 
  MedicalReport, 
  Medication, 
  Biomarker, 
  Language,
  HealthVaultData 
} from './types';
import { 
  fetchHealthVault, 
  getLocalFallbackData, 
  persistReport, 
  updateReportInVault, 
  deleteReportFromVault, 
  persistMedication, 
  updateMedicationInVault,
  toggleMedicationInVault,
  persistPatient,
  syncUserIsolatedVault
} from './services/storageService';
import {
  onAuthStateChanged,
  auth,
  subscribeToUserReports,
  signOutFromFirebase,
} from './services/firebaseService';
import { alarmAudioService, getDefaultReminderTime } from './services/alarmAudioService';

export function App() {
  const initialLocal = getLocalFallbackData();
  const [vaultData, setVaultData] = useState<HealthVaultData>(initialLocal);
  const [patients, setPatients] = useState<PatientProfile[]>(() => {
    if (initialLocal.patients && initialLocal.patients.length > 0) return initialLocal.patients;
    return PATIENTS_DB;
  });
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile>(() => {
    return (initialLocal.patients && initialLocal.patients[0]) || PATIENTS_DB[0];
  });
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('curamate_preferred_language') as Language;
      if (saved && ['en', 'ml', 'hi', 'te', 'fr', 'de'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  const handleSelectLanguage = (newLang: Language) => {
    setLanguage(newLang);
    try {
      localStorage.setItem('curamate_preferred_language', newLang);
      document.documentElement.lang = newLang;
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  // Reports state
  const [reports, setReports] = useState<MedicalReport[]>(() => {
    if (initialLocal.reports && initialLocal.reports.length > 0) return initialLocal.reports;
    return INITIAL_REPORTS_DB;
  });
  const patientReports = selectedPatient ? reports.filter((r) => r.patientId === selectedPatient.id) : [];
  const [activeReport, setActiveReport] = useState<MedicalReport | null>(patientReports[0] || null);

  // Medications state
  const [medications, setMedications] = useState<Medication[]>(() => {
    if (initialLocal.medications && initialLocal.medications.length > 0) return initialLocal.medications;
    return INITIAL_MEDICATIONS;
  });
  const patientMedications = selectedPatient ? medications.filter((m) => m.patientId === selectedPatient.id) : [];

  // Modals state
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isDoctorSummaryOpen, setIsDoctorSummaryOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);

  // Load persistent data from server on startup
  useEffect(() => {
    let isMounted = true;
    async function loadServerData() {
      try {
        const data = await fetchHealthVault();
        if (isMounted && data) {
          setVaultData(data);
          if (Array.isArray(data.reports) && data.reports.length > 0) {
            setReports(data.reports);
            setSelectedPatient((currentSelected) => {
              const pReps = currentSelected ? data.reports.filter((r) => r.patientId === currentSelected.id) : [];
              setActiveReport(pReps.length > 0 ? pReps[0] : null);
              return currentSelected;
            });
          }
          if (Array.isArray(data.medications) && data.medications.length > 0) {
            setMedications(data.medications);
          }
          if (Array.isArray(data.patients) && data.patients.length > 0) {
            setPatients((prev) => {
              const merged = [...prev];
              data.patients.forEach((sp: PatientProfile) => {
                if (!merged.some((p) => p.id === sp.id)) {
                  merged.push(sp);
                }
              });
              return merged;
            });
          }
        }
      } catch (err) {
        console.warn('Initial storage load fallback to local storage:', err);
      }
    }

    loadServerData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Attach Firebase Firestore real-time listener when user is authenticated with Firebase Auth
  useEffect(() => {
    let unsubscribeReports: (() => void) | null = null;
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (unsubscribeReports) {
        unsubscribeReports();
        unsubscribeReports = null;
      }
      if (user) {
        unsubscribeReports = subscribeToUserReports((cloudReports) => {
          if (cloudReports.length > 0) {
            setReports((prev) => {
              const mergedMap = new Map<string, MedicalReport>();
              cloudReports.forEach((cr) => mergedMap.set(cr.id, cr));
              prev.forEach((lr) => {
                if (!mergedMap.has(lr.id)) {
                  mergedMap.set(lr.id, lr);
                }
              });
              return Array.from(mergedMap.values());
            });
          }
        });
      }
    });

    return () => {
      if (unsubscribeReports) unsubscribeReports();
      unsubscribeAuth();
    };
  }, []);

  // When patient changes, switch active report
  const handleSelectPatient = (patient: PatientProfile) => {
    if (!patient) return;
    setSelectedPatient(patient);
    const pReports = reports.filter((r) => r.patientId === patient.id);
    setActiveReport(pReports.length > 0 ? pReports[0] : null);
  };

  // User Authentication & Initial Dashboard state
  // Always display the Initial Dashboard & Login Portal on app launch/refresh
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const handleLogin = (patient: PatientProfile) => {
    const validPatient = patient || selectedPatient || patients[0];
    if (validPatient) {
      setSelectedPatient(validPatient);
      const pReports = reports.filter((r) => r.patientId === validPatient.id);
      setActiveReport(pReports.length > 0 ? pReports[0] : null);
      try {
        localStorage.setItem('curamate_last_logged_patient_id', validPatient.id);
      } catch (err) {
        console.warn('Patient id save failed:', err);
      }
    }
    setActiveTab('dashboard');
    setIsAuthenticated(true);
    try {
      sessionStorage.setItem('curamate_authenticated_session', 'true');
    } catch (err) {
      console.warn('Session save failed:', err);
    }
  };

  const handleRegister = (newPatient: PatientProfile) => {
    // Add to patients array if not already present
    setPatients((prev) => [newPatient, ...prev.filter((p) => p.id !== newPatient.id)]);
    setSelectedPatient(newPatient);

    // Save newly created patient profile to persistent storage
    persistPatient(newPatient).catch((err) => console.warn('Failed to persist new patient:', err));

    // Newly registered user has no reports in the app — keep activeReport strictly null
    setActiveReport(null);
    setActiveTab('dashboard');
    setIsAuthenticated(true);
    try {
      localStorage.setItem('curamate_last_logged_patient_id', newPatient.id);
      sessionStorage.setItem('curamate_authenticated_session', 'true');
    } catch (err) {
      console.warn('Session save failed:', err);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    signOutFromFirebase().catch(() => {});
    try {
      sessionStorage.removeItem('curamate_authenticated_session');
    } catch (err) {
      console.warn('Session remove failed:', err);
    }
  };

  // Toggle today's medication adherence with persistence
  const handleToggleMedication = async (medId: string) => {
    const todayStr = '2026-09-04';
    const updatedMeds = await toggleMedicationInVault(medId, todayStr);
    setMedications(updatedMeds);
    setVaultData((prev) => ({ ...prev, medications: updatedMeds }));
  };

  // Save or record a new or previous medical report
  const handleAddReport = async (newReport: MedicalReport) => {
    const reportWithPatient: MedicalReport = {
      ...newReport,
      patientId: newReport.patientId || selectedPatient.id,
    };
    const enriched = await persistReport(reportWithPatient, selectedPatient);
    setReports((prev) => [enriched, ...prev.filter((r) => r.id !== enriched.id)]);
    setActiveReport(enriched);
    setVaultData((prev) => ({
      ...prev,
      reports: [enriched, ...prev.reports.filter((r) => r.id !== enriched.id)],
    }));
  };

  // Update notes/tags on an existing report
  const handleUpdateReportNotes = async (reportId: string, notes: string, tags?: string[]) => {
    const updated = await updateReportInVault(reportId, { notes, tags });
    if (updated) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      if (activeReport?.id === reportId) {
        setActiveReport(updated);
      }
      setVaultData((prev) => ({
        ...prev,
        reports: prev.reports.map((r) => (r.id === reportId ? updated : r)),
      }));
    }
  };

  // Delete a report from vault
  const handleDeleteReport = async (reportId: string) => {
    await deleteReportFromVault(reportId);
    const remaining = reports.filter((r) => r.id !== reportId);
    setReports(remaining);
    setVaultData((prev) => ({ ...prev, reports: remaining }));

    if (activeReport?.id === reportId) {
      const pRemaining = remaining.filter((r) => r.patientId === selectedPatient.id);
      setActiveReport(pRemaining.length > 0 ? pRemaining[0] : null);
    }
  };

  // Add medication with persistence
  const handleAddMedication = async (newMed: Medication) => {
    const medWithPatient: Medication = {
      ...newMed,
      patientId: newMed.patientId || selectedPatient.id,
    };
    const updated = await persistMedication(medWithPatient);
    setMedications(updated);
    setVaultData((prev) => ({ ...prev, medications: updated }));
  };

  // Update existing medication properties (e.g. reminderTime, alarmEnabled, snoozedUntil)
  const handleUpdateMedication = async (medId: string, updates: Partial<Medication>) => {
    const updated = await updateMedicationInVault(medId, updates);
    setMedications(updated);
    setVaultData((prev) => ({ ...prev, medications: updated }));
  };

  // Medication Alarms & Reminders State
  const [ringingMeds, setRingingMeds] = useState<Medication[]>([]);
  const [isAlarmModalOpen, setIsAlarmModalOpen] = useState(false);
  const [dismissedMinuteKeys, setDismissedMinuteKeys] = useState<Set<string>>(new Set());

  // Alarm background monitor (checks every 4 seconds)
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const currentHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const realToday = now.toISOString().split('T')[0];
      const fallbackToday = '2026-09-04';

      // Find medications matching current reminder time for current patient
      const dueMeds = patientMedications.filter((med) => {
        if (med.alarmEnabled === false) return false;

        const scheduledTime = med.reminderTime || getDefaultReminderTime(med.timing);
        const isTimeMatch = scheduledTime === currentHHmm || med.snoozedUntil === currentHHmm;
        if (!isTimeMatch) return false;

        // Check if already marked as taken today
        const isTaken = med.adherenceLogs.some(
          (l) => (l.date === realToday || l.date === fallbackToday) && l.taken
        );
        if (isTaken) return false;

        // Check if already dismissed in this minute to prevent infinite loop
        const minuteKey = `${med.id}-${currentHHmm}`;
        if (dismissedMinuteKeys.has(minuteKey)) return false;

        return true;
      });

      if (dueMeds.length > 0 && !isAlarmModalOpen) {
        setRingingMeds(dueMeds);
        setIsAlarmModalOpen(true);
        alarmAudioService.sendNotification(
          '⏰ CuraMate Medication Alarm',
          `Time to take ${dueMeds.map((m) => m.name).join(', ')}!`
        );
      }
    };

    const interval = setInterval(checkAlarms, 4000);
    return () => clearInterval(interval);
  }, [patientMedications, isAlarmModalOpen, dismissedMinuteKeys]);

  // Mark medication taken from alarm dialog
  const handleMarkAlarmTaken = async (medId: string) => {
    await handleToggleMedication(medId);
    setRingingMeds((prev) => {
      const remaining = prev.filter((m) => m.id !== medId);
      if (remaining.length === 0) {
        setIsAlarmModalOpen(false);
        alarmAudioService.stopAlarm();
      }
      return remaining;
    });
  };

  // Snooze medication for specified minutes
  const handleSnoozeAlarm = async (medId: string, minutes: number = 10) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + minutes);
    const snoozeHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    await handleUpdateMedication(medId, { snoozedUntil: snoozeHHmm });

    // Mark current minute as dismissed so it doesn't instantly re-ring
    const currentHHmm = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
    setDismissedMinuteKeys((prev) => new Set(prev).add(`${medId}-${currentHHmm}`));

    setRingingMeds((prev) => {
      const remaining = prev.filter((m) => m.id !== medId);
      if (remaining.length === 0) {
        setIsAlarmModalOpen(false);
        alarmAudioService.stopAlarm();
      }
      return remaining;
    });
  };

  // Dismiss ringing alarm dialog
  const handleDismissAlarmModal = () => {
    const now = new Date();
    const currentHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setDismissedMinuteKeys((prev) => {
      const next = new Set(prev);
      ringingMeds.forEach((m) => next.add(`${m.id}-${currentHHmm}`));
      return next;
    });

    alarmAudioService.stopAlarm();
    setIsAlarmModalOpen(false);
    setRingingMeds([]);
  };

  // Trigger test alarm preview
  const handleTriggerTestAlarm = (med: Medication) => {
    setRingingMeds([med]);
    setIsAlarmModalOpen(true);
  };

  // Compare a specific report
  const handleCompareReport = (report: MedicalReport) => {
    setActiveReport(report);
    setActiveTab('compare');
  };

  // Keep isolated per-user storage vault synced whenever active user's data changes
  useEffect(() => {
    if (selectedPatient) {
      syncUserIsolatedVault(selectedPatient, reports, medications);
    }
  }, [selectedPatient, reports, medications]);

  // Strictly isolated HealthVaultData containing ONLY the active signed-in user's data
  const userVaultData: HealthVaultData = {
    version: vaultData.version || '2.0.0',
    lastUpdated: vaultData.lastUpdated || new Date().toISOString(),
    patients: selectedPatient ? [selectedPatient] : [],
    reports: patientReports,
    medications: patientMedications,
  };

  // Restore data from backup import or reset (scoped to the active user)
  const handleDataRestored = (newData: HealthVaultData) => {
    const incomingUserReports = (newData.reports || []).filter(
      (r) => r.patientId === selectedPatient.id
    );
    const incomingUserMeds = (newData.medications || []).filter(
      (m) => m.patientId === selectedPatient.id
    );

    setReports((prev) => [
      ...incomingUserReports,
      ...prev.filter((r) => r.patientId !== selectedPatient.id),
    ]);
    setMedications((prev) => [
      ...incomingUserMeds,
      ...prev.filter((m) => m.patientId !== selectedPatient.id),
    ]);
    setVaultData((prev) => ({
      ...prev,
      lastUpdated: newData.lastUpdated || new Date().toISOString(),
      reports: [
        ...incomingUserReports,
        ...(prev.reports || []).filter((r) => r.patientId !== selectedPatient.id),
      ],
      medications: [
        ...incomingUserMeds,
        ...(prev.medications || []).filter((m) => m.patientId !== selectedPatient.id),
      ],
    }));

    setActiveReport(incomingUserReports.length > 0 ? incomingUserReports[0] : null);
  };

  const handleAskAIAboutBiomarker = (biomarker: Biomarker) => {
    setActiveTab('chat');
  };

  // If not logged in, display the Initial Dashboard portal
  if (!isAuthenticated) {
    return (
      <>
        <InitialDashboard
          patients={patients}
          reports={reports}
          medications={medications}
          selectedPatient={selectedPatient}
          onSelectPatient={handleSelectPatient}
          onLogin={handleLogin}
          onRegister={handleRegister}
          language={language}
          onSelectLanguage={handleSelectLanguage}
          onOpenEmergency={() => setIsEmergencyOpen(true)}
        />

        {/* Emergency SOS Modal can be triggered directly from Initial Dashboard */}
        <EmergencyModal
          isOpen={isEmergencyOpen}
          onClose={() => setIsEmergencyOpen(false)}
          patient={selectedPatient}
          language={language}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedPatient={selectedPatient}
        setSelectedPatient={handleSelectPatient}
        patients={[selectedPatient]}
        language={language}
        setLanguage={handleSelectLanguage}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        onOpenDoctorSummary={() => setIsDoctorSummaryOpen(true)}
        onOpenBackup={() => setIsBackupModalOpen(true)}
        onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
        onLogout={handleLogout}
        activeAlarmsCount={patientMedications.filter((m) => m.alarmEnabled !== false).length}
      />

      {/* Main App Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            patient={selectedPatient}
            reports={patientReports}
            medications={patientMedications}
            language={language}
            onNavigate={setActiveTab}
            onSelectReport={setActiveReport}
            onToggleMedication={handleToggleMedication}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            reports={patientReports}
            activeReport={activeReport}
            setActiveReport={setActiveReport}
            onAddReport={handleAddReport}
            onUpdateReportNotes={handleUpdateReportNotes}
            onDeleteReport={handleDeleteReport}
            onCompareReport={handleCompareReport}
            onAskAIAboutBiomarker={handleAskAIAboutBiomarker}
            patient={selectedPatient}
            vaultData={userVaultData}
            onOpenBackupModal={() => setIsBackupModalOpen(true)}
            language={language}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            reports={patientReports}
            patient={selectedPatient}
            language={language}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            patient={selectedPatient}
            reports={patientReports}
            medications={patientMedications}
            language={language}
            onAddReport={handleAddReport}
            onNavigate={(tab) => setActiveTab(tab as any)}
          />
        )}

        {activeTab === 'medications' && (
          <MedicationsView
            medications={patientMedications}
            onToggleAdherence={handleToggleMedication}
            onAddMedication={handleAddMedication}
            onUpdateMedication={handleUpdateMedication}
            onTriggerTestAlarm={handleTriggerTestAlarm}
            patient={selectedPatient}
            language={language}
          />
        )}

        {activeTab === 'symptoms' && (
          <SymptomCheckerView patient={selectedPatient} language={language} />
        )}

        {activeTab === 'diet' && (
          <DietLifestyleView
            patient={selectedPatient}
            reports={patientReports}
            language={language}
          />
        )}

        {activeTab === 'python' && (
          <PythonCodeView language={language} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-2xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="font-bold text-slate-700">CuraMate AI</span> — Intelligent Medical Companion (College AI/ML Project)
          </div>
          <div>
            Persistent Medical Data Storage &bull; Isolated User Vault &bull; Neuro-Symbolic AI &bull; Gemini
          </div>
        </div>
      </footer>

      {/* Modals */}
      <DoctorSummaryModal
        isOpen={isDoctorSummaryOpen}
        onClose={() => setIsDoctorSummaryOpen(false)}
        patient={selectedPatient}
        latestReport={activeReport}
        medications={patientMedications}
        language={language}
      />

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        patient={selectedPatient}
        language={language}
      />

      <StorageBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        vaultData={userVaultData}
        activePatient={selectedPatient}
        onDataRestored={handleDataRestored}
        language={language}
      />

      {/* Android Install & APK Modal */}
      <AndroidInstallModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
        language={language}
      />

      {/* Medication Dose Alarm Alert Modal */}
      <MedicationAlarmModal
        isOpen={isAlarmModalOpen}
        ringingMeds={ringingMeds}
        onDismiss={handleDismissAlarmModal}
        onMarkAsTaken={handleMarkAlarmTaken}
        onSnooze={handleSnoozeAlarm}
        language={language}
      />
    </div>
  );
}

export default App;
