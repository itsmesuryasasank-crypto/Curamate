import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Printer,
  X,
  FileText,
  Activity,
  Pill,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  PhoneCall,
  User,
  Bell,
  Clock,
  Volume2,
  VolumeX,
  ShieldCheck,
  RotateCcw,
  Database,
  Download,
  Upload,
  RefreshCw,
  Camera,
  RotateCw,
  Sparkles,
  SwitchCamera,
  Image as ImageIcon,
  Plus,
  Trash2,
  Sliders,
  Settings2,
  Mic,
  Calendar,
  Building2,
  Eye,
  Tag
} from 'lucide-react';
import {
  PatientProfile,
  MedicalReport,
  Medication,
  HealthVaultData,
  Biomarker,
  BiomarkerCategory,
  BiomarkerStatus,
  AIVoiceConfig,
  AIVoicePersona,
  Language
} from '../types';
import { getTranslation } from '../i18n/translations';
import { alarmAudioService, formatTime12Hour } from '../services/alarmAudioService';
import { exportVaultJSON, importVaultJSON, resetVaultToDefaults } from '../services/storageService';
import {
  VOICE_PERSONAS,
  DEFAULT_VOICE_CONFIG,
  getAvailableVoices,
  speakWithConfig,
  stopSpeech,
  saveVoiceConfig
} from '../utils/voiceManager';

// ==========================================
// 1. DOCTOR SUMMARY MODAL
// ==========================================
export interface DoctorSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile;
  latestReport: MedicalReport | null;
  medications: Medication[];
  language?: Language;
}

export const DoctorSummaryModal: React.FC<DoctorSummaryModalProps> = ({
  isOpen,
  onClose,
  patient,
  latestReport,
  medications,
  language = 'en',
}) => {
  const t = getTranslation(language);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const abnormalBiomarkers = (latestReport?.biomarkers || []).filter(
    (b) => b.status === 'high' || b.status === 'low' || b.status === 'critical'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 print:hidden">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">{t.doctorSummaryTitle}</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.printSummaryBtn}</span>
            </button>
            <button
              onClick={onClose}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer border border-slate-200"
            >
              <X className="w-4 h-4 text-slate-600" />
              <span>{t.close}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-6 text-slate-800">
          <div className="border-b-2 border-slate-900 pb-3 flex justify-between items-end">
            <div>
              <div className="text-xs font-bold tracking-wider uppercase text-teal-700">CuraMate AI Clinical Export</div>
              <h1 className="text-2xl font-black text-slate-900 mt-0.5">Patient Health Summary & Lab Trajectory</h1>
              <p className="text-xs text-slate-500">Generated on: {new Date().toLocaleDateString()}</p>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold text-slate-900">Dr. Arthur Mitchell</div>
              <div className="text-slate-500">Internal Medicine & Endocrinology</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Patient Name</span>
              <span className="font-bold text-slate-900">{patient.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Age / Gender</span>
              <span className="font-bold text-slate-900">{patient.age} yrs • {patient.gender}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Blood Group</span>
              <span className="font-bold text-slate-900">{patient.bloodGroup}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Emergency Contact</span>
              <span className="font-bold text-slate-900">{patient.emergencyContact?.name}</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center space-x-1.5">
              <Activity className="w-4 h-4 text-amber-600" />
              <span>Key Lab Findings & Out-of-Range Markers ({abnormalBiomarkers.length})</span>
            </h4>
            {abnormalBiomarkers.length > 0 ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="p-2.5">Biomarker</th>
                      <th className="p-2.5">Value</th>
                      <th className="p-2.5">Target Range</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {abnormalBiomarkers.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-bold text-slate-800">{b.name}</td>
                        <td className="p-2.5 font-bold text-amber-700">{b.value} {b.unit}</td>
                        <td className="p-2.5 text-slate-500">{b.referenceRange?.min} – {b.referenceRange?.max} {b.unit}</td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded-full font-bold uppercase text-2xs bg-amber-100 text-amber-800">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                All reviewed biomarkers in the active report are within standard clinical ranges.
              </p>
            )}
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center space-x-1.5">
              <Pill className="w-4 h-4 text-teal-600" />
              <span>Current Regimen ({medications.length} Prescriptions)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {medications.map((m) => (
                <div key={m.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="font-bold text-slate-900">{m.name} {m.dosage}</div>
                  <div className="text-2xs text-slate-500">{m.frequency} &bull; Timing: {m.timing}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. EMERGENCY SOS MODAL
// ==========================================
export interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile;
  language?: Language;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  patient,
  language = 'en',
}) => {
  const t = getTranslation(language);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-rose-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border-2 border-rose-500 my-8 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2 text-rose-600">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
            <h2 className="text-lg font-black text-rose-950">{t.emergencyModalTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <a
            href="tel:911"
            className="flex items-center justify-center space-x-2 p-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-base shadow-md shadow-rose-600/30 transition-all text-center"
          >
            <PhoneCall className="w-5 h-5" />
            <span>Call 911 (US/CAN)</span>
          </a>
          <a
            href="tel:112"
            className="flex items-center justify-center space-x-2 p-3.5 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-black text-base shadow-md shadow-rose-700/30 transition-all text-center"
          >
            <PhoneCall className="w-5 h-5" />
            <span>Call 112 (EU/IND)</span>
          </a>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
          <div className="font-bold text-slate-900 flex items-center space-x-1.5">
            <User className="w-4 h-4 text-teal-600" />
            <span>Designated Emergency Contact for {patient.name}</span>
          </div>
          <div className="flex justify-between items-center text-slate-700">
            <div>
              <div className="font-semibold">{patient.emergencyContact?.name} ({patient.emergencyContact?.relationship})</div>
              <div className="text-slate-500 font-mono text-2xs">{patient.emergencyContact?.phone}</div>
            </div>
            <a
              href={`tel:${patient.emergencyContact?.phone}`}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors"
            >
              Call Contact
            </a>
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs space-y-3">
          <div className="font-bold text-rose-950 flex items-center space-x-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Immediate Emergency Warning Signs:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-2xs text-rose-900">
            <div className="bg-white/80 p-2.5 rounded-lg border border-rose-100">
              <strong className="block text-rose-950 font-bold mb-0.5">F.A.S.T. Stroke Signs:</strong>
              Face drooping on one side, arm weakness or numbness, slurred speech.
            </div>
            <div className="bg-white/80 p-2.5 rounded-lg border border-rose-100">
              <strong className="block text-rose-950 font-bold mb-0.5">Heart Attack Signs:</strong>
              Crushing chest pain radiating to left arm/jaw, sudden shortness of breath.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. MEDICATION ALARM MODAL
// ==========================================
export interface MedicationAlarmModalProps {
  isOpen: boolean;
  ringingMeds: Medication[];
  onDismiss: () => void;
  onMarkAsTaken: (medId: string) => void;
  onSnooze: (medId: string, minutes: number) => void;
  language?: Language;
}

export const MedicationAlarmModal: React.FC<MedicationAlarmModalProps> = ({
  isOpen,
  ringingMeds,
  onDismiss,
  onMarkAsTaken,
  onSnooze,
  language = 'en',
}) => {
  const t = getTranslation(language);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (isOpen && ringingMeds.length > 0 && !isMuted) {
      alarmAudioService.startAlarm();
    } else {
      alarmAudioService.stopAlarm();
    }
    return () => {
      alarmAudioService.stopAlarm();
    };
  }, [isOpen, ringingMeds, isMuted]);

  if (!isOpen || ringingMeds.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border-2 border-teal-500/80 ring-8 ring-teal-500/20 relative overflow-hidden my-6">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-teal-600/30">
              <Bell className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">{t.alarmModalTitle}</h3>
              <p className="text-xs text-slate-500">{t.timeToTake}</p>
            </div>
          </div>
          <button
            onClick={() => {
              if (isMuted) {
                setIsMuted(false);
                alarmAudioService.startAlarm();
              } else {
                setIsMuted(true);
                alarmAudioService.stopAlarm();
              }
            }}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 rounded-xl"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-teal-600" />}
          </button>
        </div>

        <div className="py-4 space-y-3">
          {ringingMeds.map((med) => (
            <div key={med.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900">{med.name} {med.dosage}</h4>
                <p className="text-2xs text-slate-500">{med.instructions || 'Take as prescribed'}</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => onSnooze(med.id, 10)}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  {t.snooze10Min}
                </button>
                <button
                  onClick={() => onMarkAsTaken(med.id)}
                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
                >
                  {t.markTakenBtn}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            onClick={() => {
              alarmAudioService.stopAlarm();
              onDismiss();
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
          >
            {t.dismissAlarm}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. STORAGE BACKUP MODAL (Strictly 1 Close Point)
// ==========================================
export interface StorageBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaultData: HealthVaultData;
  activePatient: PatientProfile;
  onDataRestored: (newData: HealthVaultData) => void;
  language?: Language;
}

export const StorageBackupModal: React.FC<StorageBackupModalProps> = ({
  isOpen,
  onClose,
  vaultData,
  activePatient,
  onDataRestored,
  language = 'en',
}) => {
  const t = getTranslation(language);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Strictly user-isolated storage
  const userReports = (vaultData.reports || []).filter(
    (r) => r.patientId === activePatient.id
  );
  const userMedications = (vaultData.medications || []).filter(
    (m) => m.patientId === activePatient.id
  );
  const userScopedVault: HealthVaultData = {
    version: vaultData.version || '2.0.0',
    lastUpdated: vaultData.lastUpdated || new Date().toISOString(),
    patients: [activePatient],
    reports: userReports,
    medications: userMedications,
  };

  const handleExport = () => {
    exportVaultJSON(userScopedVault, activePatient.name, activePatient.id);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setImportStatus(null);
    try {
      const text = await file.text();
      const restored = await importVaultJSON(text, activePatient);
      onDataRestored(restored);
      setImportStatus(`Personal storage vault for ${activePatient.name} restored!`);
    } catch (err: any) {
      setImportStatus(`Import failed: ${err.message || 'Invalid format'}`);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    setIsProcessing(true);
    try {
      const resetUserVault = await resetVaultToDefaults(activePatient);
      onDataRestored(resetUserVault);
      setConfirmReset(false);
      setImportStatus(`Storage vault for ${activePatient.name} reset to baseline.`);
    } catch (err: any) {
      setImportStatus(`Reset failed: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with ONLY 1 Close Point (Top-right button) as requested */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {activePatient.name}&apos;s Personal Storage Vault
              </h3>
              <p className="text-xs text-slate-500">
                Isolated user storage &bull; Only your medical records are stored here
              </p>
            </div>
          </div>
          {/* THE SINGLE CLOSE POINT */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Storage Vault"
            className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors cursor-pointer shadow-2xs"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {importStatus && (
            <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-900 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>{importStatus}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
              <span className="text-2xl font-black text-slate-900">{userReports.length}</span>
              <span className="text-xs text-slate-500 block">Saved Medical Reports</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
              <span className="text-2xl font-black text-slate-900">{userMedications.length}</span>
              <span className="text-xs text-slate-500 block">Tracked Prescriptions</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <h4 className="font-bold text-xs text-slate-900">Download User Vault Backup</h4>
                <p className="text-2xs text-slate-500">Export your isolated records as JSON</p>
              </div>
              <button
                onClick={handleExport}
                className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <h4 className="font-bold text-xs text-slate-900">Restore Vault Backup</h4>
                <p className="text-2xs text-slate-500">Upload a saved .json vault file</p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-colors flex items-center space-x-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-rose-50/50 rounded-xl border border-rose-100">
              <div>
                <h4 className="font-bold text-xs text-rose-900">Reset Vault</h4>
                <p className="text-2xs text-rose-600">Reset your personal records to default clinical baseline</p>
              </div>
              {confirmReset ? (
                <div className="flex space-x-2">
                  <button
                    onClick={handleReset}
                    className="px-2.5 py-1 bg-rose-600 text-white text-2xs font-bold rounded-lg"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 bg-slate-200 text-slate-700 text-2xs font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold rounded-lg transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer (No duplicate close button) */}
        <div className="px-6 py-2.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-2xs text-slate-400">
          <span>Patient ID: {activePatient.id}</span>
          <span>SQLite / Firestore Vault Engine</span>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. REPORT CAMERA SCAN MODAL
// ==========================================
export interface ReportCameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapturePhoto: (dataUrl: string, action: 'analyze-ai' | 'manual-storage' | 'attach-chat') => void;
  defaultAction?: 'analyze-ai' | 'manual-storage' | 'attach-chat';
  contextTitle?: string;
}

export const ReportCameraModal: React.FC<ReportCameraModalProps> = ({
  isOpen,
  onClose,
  onCapturePhoto,
  defaultAction = 'analyze-ai',
  contextTitle = 'Capture Medical Report Photo',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraState, setCameraState] = useState<'requesting' | 'streaming' | 'captured' | 'error'>('requesting');
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopStream();
    setCameraState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraState('streaming');
    } catch {
      setCameraState('error');
    }
  }, [stopStream]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopStream();
      setCapturedPhotoUrl(null);
    }
    return () => stopStream();
  }, [isOpen, startCamera, stopStream]);

  if (!isOpen) return null;

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedPhotoUrl(dataUrl);
      setCameraState('captured');
      stopStream();
    }
  };

  const handleFileUploadFallback = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCapturedPhotoUrl(reader.result as string);
        setCameraState('captured');
        stopStream();
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 text-white shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="font-bold text-sm flex items-center space-x-2 text-teal-400">
            <Camera className="w-4 h-4" />
            <span>{contextTitle}</span>
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-4 relative bg-black rounded-2xl overflow-hidden aspect-video flex items-center justify-center">
          {cameraState === 'streaming' && (
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          )}

          {cameraState === 'captured' && capturedPhotoUrl && (
            <img src={capturedPhotoUrl} alt="Captured Report" className="w-full h-full object-contain" />
          )}

          {cameraState === 'error' && (
            <div className="text-center p-6 text-xs text-slate-400">
              <Camera className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p>Camera not available on this device.</p>
              <button
                onClick={() => fallbackInputRef.current?.click()}
                className="mt-3 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
              >
                Upload File Instead
              </button>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <input type="file" ref={fallbackInputRef} onChange={handleFileUploadFallback} accept="image/*,.pdf" className="hidden" />

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => fallbackInputRef.current?.click()}
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Upload Image</span>
          </button>

          {cameraState === 'streaming' && (
            <button
              onClick={capturePhoto}
              className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-2 shadow-lg"
            >
              <Camera className="w-4 h-4" />
              <span>Take Photo</span>
            </button>
          )}

          {cameraState === 'captured' && capturedPhotoUrl && (
            <div className="flex space-x-2">
              <button
                onClick={startCamera}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg"
              >
                Retake
              </button>
              <button
                onClick={() => {
                  onCapturePhoto(capturedPhotoUrl, defaultAction);
                  onClose();
                }}
                className="px-4 py-1.5 bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-black rounded-lg"
              >
                Use Report Photo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 6. MANUAL REPORT STORAGE MODAL
// ==========================================
export interface ManualReportStorageModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile;
  onSaveReport: (report: MedicalReport) => void;
  initialPhotoUrl?: string | null;
  onOpenCameraScan?: () => void;
}

export const ManualReportStorageModal: React.FC<ManualReportStorageModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSaveReport,
}) => {
  const [title, setTitle] = useState('');
  const [lab, setLab] = useState('Metro Health Diagnostic Center');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [doctor, setDoctor] = useState('Dr. Arthur Mitchell');
  const [summary, setSummary] = useState('');
  const [biomarkersList, setBiomarkersList] = useState<Array<{ name: string; value: number; unit: string; min: number; max: number }>>([
    { name: 'Glucose (Fasting)', value: 95, unit: 'mg/dL', min: 70, max: 99 },
    { name: 'Serum Creatinine', value: 0.95, unit: 'mg/dL', min: 0.7, max: 1.3 },
  ]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!title.trim()) return;
    const newReport: MedicalReport = {
      id: `rep-${Date.now()}`,
      patientId: patient.id,
      title: title.trim(),
      date,
      laboratory: lab,
      doctorName: doctor,
      reportType: 'Comprehensive Metabolic',
      summary: summary || `Recorded manual report with ${biomarkersList.length} biomarkers.`,
      keyFindings: biomarkersList.map((b) => `${b.name}: ${b.value} ${b.unit}`),
      doctorQuestions: ['Are these results stable compared to my previous test?'],
      biomarkers: biomarkersList.map((b, i) => ({
        id: `bm-man-${Date.now()}-${i}`,
        name: b.name,
        category: 'General Clinical',
        value: b.value,
        unit: b.unit,
        referenceRange: { min: b.min, max: b.max },
        status: b.value > b.max ? 'high' : b.value < b.min ? 'low' : 'optimal',
        clinicalMeaning: `${b.name} recorded at ${b.value} ${b.unit}`,
      })),
      notes: 'Manually logged by user.',
      tags: ['Manual', 'Vault'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSaveReport(newReport);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">Add Report Manually</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Report Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Blood Checkup"
              className="w-full p-2 border border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Laboratory</label>
              <input
                type="text"
                value={lab}
                onChange={(e) => setLab(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Doctor / Clinic Notes</label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief summary or doctor's impressions..."
              className="w-full p-2 border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl font-bold text-xs"
          >
            Save to Vault
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 7. VOICE SETTINGS MODAL
// ==========================================
export interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentConfig: AIVoiceConfig;
  onSaveConfig: (newConfig: AIVoiceConfig) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  currentConfig,
  onSaveConfig,
}) => {
  const [config, setConfig] = useState<AIVoiceConfig>(currentConfig);

  useEffect(() => {
    setConfig(currentConfig);
  }, [currentConfig, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 flex items-center space-x-2">
            <Volume2 className="w-5 h-5 text-teal-600" />
            <span>AI Voice Settings</span>
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3 text-xs">
          <label className="font-bold text-slate-700 block">Select Voice Persona</label>
          <div className="space-y-2">
            {VOICE_PERSONAS.map((p) => (
              <div
                key={p.id}
                onClick={() => setConfig((prev) => ({ ...prev, personaId: p.id }))}
                className={`p-3 rounded-xl border cursor-pointer transition-colors ${
                  config.personaId === p.id
                    ? 'border-teal-500 bg-teal-50/50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-slate-900">{p.name}</div>
                <div className="text-2xs text-slate-500">{p.description}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs">
            Cancel
          </button>
          <button
            onClick={() => {
              onSaveConfig(config);
              saveVoiceConfig(config);
              onClose();
            }}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs"
          >
            Save Voice
          </button>
        </div>
      </div>
    </div>
  );
};
