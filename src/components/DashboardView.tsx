import React from 'react';
import { 
  Heart, 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  FileText, 
  Pill, 
  ShieldAlert, 
  Sparkles,
  Zap,
  Database,
  Plus,
  Bell
} from 'lucide-react';
import { PatientProfile, MedicalReport, Medication, Language } from '../types';
import { getTranslation } from '../i18n/translations';
import { PersonalizedHealthTips } from './PersonalizedHealthTips';
import { formatTime12Hour, getDefaultReminderTime } from '../services/alarmAudioService';

interface DashboardViewProps {
  patient: PatientProfile;
  reports: MedicalReport[];
  medications: Medication[];
  language?: Language;
  onNavigate: (tab: string) => void;
  onSelectReport: (report: MedicalReport) => void;
  onToggleMedication: (medId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  patient,
  reports,
  medications,
  language = 'en',
  onNavigate,
  onSelectReport,
  onToggleMedication,
}) => {
  const currentLang: Language = (language as Language) || 'en';
  const t = getTranslation(currentLang);
  const patientReports = reports.filter((r) => r.patientId === patient.id);
  const latestReport = patientReports[0] || null;

  // Calculate out-of-range biomarkers
  const abnormalBiomarkers = latestReport?.biomarkers?.filter(
    (b) => b.status === 'high' || b.status === 'low' || b.status === 'critical'
  ) || [];

  // Calculate BMI only if the patient has an active report AND recorded height/weight
  const hasRecordedVitals = Boolean(latestReport && patient.heightCm && patient.heightCm > 0 && patient.weightKg && patient.weightKg > 0);
  const heightM = hasRecordedVitals ? patient.heightCm / 100 : 0;
  const bmiNum = hasRecordedVitals ? (patient.weightKg / (heightM * heightM)).toFixed(1) : null;
  const bmiVal = bmiNum !== null ? parseFloat(bmiNum) : null;
  const bmiCategory =
    bmiVal === null
      ? null
      : bmiVal < 18.5
      ? t.underweight
      : bmiVal < 25
      ? t.normal
      : bmiVal < 30
      ? t.overweight
      : t.obese;

  // Find key values from latest report
  const glucoseBiomarker = latestReport?.biomarkers?.find((b) => b.name.toLowerCase().includes('glucose'));
  const hba1cBiomarker = latestReport?.biomarkers?.find((b) => b.name.toLowerCase().includes('hba1c'));
  const ldlBiomarker = latestReport?.biomarkers?.find((b) => b.name.toLowerCase().includes('ldl'));

  const fastingGlucose = glucoseBiomarker ? glucoseBiomarker.value : null;
  const hba1c = hba1cBiomarker ? hba1cBiomarker.value : null;
  const ldl = ldlBiomarker ? ldlBiomarker.value : null;

  // Medication adherence today
  const todayStr = '2026-09-04';
  const takenCount = medications.filter((m) =>
    m.adherenceLogs.some((log) => log.date === todayStr && log.taken)
  ).length;
  const adherencePercent = medications.length > 0 ? Math.round((takenCount / medications.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Patient Welcome & Quick Status Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-200 border border-teal-400/30">
                {latestReport ? t.activeHealthMonitoring : 'New Patient Profile'}
              </span>
              <span className="text-xs text-teal-200/80">
                {latestReport ? t.lastSyncedToday : 'No Reports Uploaded Yet'}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight mt-1">
              {t.welcomeBack}, {patient.name}
            </h1>
            <p className="text-sm text-teal-100/90 mt-1 max-w-xl">
              {patient.age && patient.age > 0 ? `${patient.age} years old` : 'Age: --'} • {patient.gender || '--'} • Blood Group: {patient.bloodGroup || '--'} • Primary Health Focus:{' '}
              {patient.chronicConditions && patient.chronicConditions.length > 0
                ? patient.chronicConditions.join(', ')
                : '--'}
            </p>
          </div>

          {/* Overall Health Score Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 flex items-center space-x-4">
            {latestReport ? (
              <>
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-white/20"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-teal-300"
                      strokeDasharray="78, 100"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-base font-bold text-white">78</span>
                </div>
                <div>
                  <div className="text-xs font-medium text-teal-200 uppercase tracking-wider">{t.healthIndex}</div>
                  <div className="text-sm font-semibold text-white">{t.moderateControl}</div>
                  <div className="text-xs text-teal-300 flex items-center space-x-1 mt-0.5">
                    <TrendingUp className="w-3 h-3" />
                    <span>+6 pts vs baseline</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-white/20"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-base font-bold text-white/70">--</span>
                </div>
                <div className="text-left py-1">
                  <div className="text-xs font-medium text-teal-200 uppercase tracking-wider">{t.healthIndex}</div>
                  <div className="text-sm font-semibold text-white">--</div>
                  <div className="text-xs text-teal-300 flex items-center space-x-1 mt-0.5">
                    <FileText className="w-3 h-3" />
                    <span>No reports on record</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Key Biomarker Quick Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Fasting Glucose */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.fastingGlucose}</span>
            <Activity className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{fastingGlucose !== null ? fastingGlucose : '--'}</span>
            <span className="text-xs text-slate-500">{fastingGlucose !== null ? 'mg/dL' : ''}</span>
          </div>
          <div className="mt-1 flex items-center space-x-1.5 text-xs">
            {fastingGlucose !== null ? (
              <>
                <span className="px-1.5 py-0.5 rounded-sm bg-amber-100 text-amber-800 font-semibold">{t.elevated}</span>
                <span className="text-slate-500">Ref: 70-99</span>
              </>
            ) : (
              <span className="text-slate-400 italic text-2xs">No test recorded</span>
            )}
          </div>
        </div>

        {/* HbA1c */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.hba1c}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{hba1c !== null ? hba1c : '--'}</span>
            <span className="text-xs text-slate-500">{hba1c !== null ? '%' : ''}</span>
          </div>
          <div className="mt-1 flex items-center space-x-1.5 text-xs">
            {hba1c !== null ? (
              <>
                <span className="px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800 font-semibold">{t.improved}</span>
                <span className="text-slate-500">Target &lt; 7.0%</span>
              </>
            ) : (
              <span className="text-slate-400 italic text-2xs">No test recorded</span>
            )}
          </div>
        </div>

        {/* LDL Cholesterol */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.ldlCholesterol}</span>
            <Heart className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{ldl !== null ? ldl : '--'}</span>
            <span className="text-xs text-slate-500">{ldl !== null ? 'mg/dL' : ''}</span>
          </div>
          <div className="mt-1 flex items-center space-x-1.5 text-xs">
            {ldl !== null ? (
              <>
                <span className="px-1.5 py-0.5 rounded-sm bg-amber-100 text-amber-800 font-semibold">{t.borderline}</span>
                <span className="text-slate-500">Target &lt; 100</span>
              </>
            ) : (
              <span className="text-slate-400 italic text-2xs">No test recorded</span>
            )}
          </div>
        </div>

        {/* BMI */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.bmi}</span>
            <span className="text-xs font-semibold text-slate-400">BMI</span>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{bmiNum !== null ? bmiNum : '--'}</span>
            <span className="text-xs text-slate-500">{bmiNum !== null ? 'kg/m²' : ''}</span>
          </div>
          <div className="mt-1 flex items-center space-x-1.5 text-xs">
            {bmiNum !== null && bmiCategory ? (
              <>
                <span className="px-1.5 py-0.5 rounded-sm bg-blue-100 text-blue-800 font-semibold">{bmiCategory}</span>
                <span className="text-slate-500">{patient.weightKg} kg</span>
              </>
            ) : (
              <span className="text-slate-400 italic text-2xs">No test recorded</span>
            )}
          </div>
        </div>
      </div>

      {/* Daily Personalized Health Tips Section (Synthesized from Active Report & Tracked Medications) */}
      <PersonalizedHealthTips
        patient={patient}
        latestReport={latestReport}
        medications={medications}
        language={currentLang}
        onNavigate={onNavigate}
      />

      {/* Main Grid: Clinical Attention + Medication Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Latest Report & Clinical Flags */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Lab Report Summary Card */}
          {latestReport ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{latestReport.title}</h2>
                    <p className="text-xs text-slate-500">
                      {latestReport.date} • {latestReport.laboratory}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onSelectReport(latestReport);
                    onNavigate('reports');
                  }}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center space-x-1 bg-teal-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <span>{t.fullBreakdown}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                {latestReport.summary}
              </p>

              {/* Key findings highlights */}
              <div className="mt-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.keyClinicalTakeaways}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {latestReport.keyFindings?.slice(0, 4).map((finding, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 mt-0.5 shrink-0" />
                      <span>{finding}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flagged Parameters Strip */}
              {abnormalBiomarkers.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t.paramsRequiringAttention} ({abnormalBiomarkers.length})</span>
                    </span>
                    <button
                      onClick={() => onNavigate('compare')}
                      className="text-xs text-teal-600 hover:underline font-medium cursor-pointer"
                    >
                      {t.viewBiomarkerTrends}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {abnormalBiomarkers.map((b) => (
                      <span
                        key={b.id}
                        className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                          b.status === 'critical'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        <span>{b.name}:</span>
                        <span className="font-bold">{b.value} {b.unit}</span>
                        <span className="text-2xs opacity-75">({b.status.toUpperCase()})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">{t.storedVaultStatus}</span>
                    <h2 className="text-base font-bold text-slate-900">{t.healthVaultEmpty}</h2>
                    <p className="text-xs text-slate-500">{t.noReportsStoredDesc} {patient.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('reports')}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.recordFirstLabTest}</span>
                </button>
              </div>
              <p className="text-xs text-slate-600 mt-4 leading-relaxed">
                {t.noReportsStoredDesc} <strong>{patient.name}</strong>. {t.portalDescription}
              </p>
            </div>
          )}

          {/* Quick Action Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => onNavigate('reports')}
              className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-teal-400 hover:shadow-sm text-left transition-all group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-2 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                <FileText className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-slate-900">{t.uploadReportAction}</div>
              <div className="text-2xs text-slate-500 mt-0.5">{t.uploadReportActionDesc}</div>
            </button>

            <button
              onClick={() => onNavigate('chat')}
              className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-teal-400 hover:shadow-sm text-left transition-all group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center mb-2 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-slate-900">{t.aiHealthChatAction}</div>
              <div className="text-2xs text-slate-500 mt-0.5">{t.aiHealthChatActionDesc}</div>
            </button>

            <button
              onClick={() => onNavigate('symptoms')}
              className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-teal-400 hover:shadow-sm text-left transition-all group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-2 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-slate-900">{t.symptomTriageAction}</div>
              <div className="text-2xs text-slate-500 mt-0.5">{t.symptomTriageActionDesc}</div>
            </button>

            <button
              onClick={() => onNavigate('compare')}
              className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-teal-400 hover:shadow-sm text-left transition-all group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-2 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-slate-900">{t.compareLabsAction}</div>
              <div className="text-2xs text-slate-500 mt-0.5">{t.compareLabsActionDesc}</div>
            </button>
          </div>
        </div>

        {/* Right Col: Medication Schedule & Drug Interactions */}
        <div className="space-y-6">
          {/* Today's Medications */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Pill className="w-4 h-4 text-teal-600" />
                <h3 className="text-sm font-bold text-slate-900">{t.todaysRegimen}</h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {takenCount}/{medications.length} {t.takenCountLabel}
              </span>
            </div>

            {medications.length > 0 ? (
              <>
                {/* Adherence Progress Bar */}
                <div className="mt-3">
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-teal-600 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${adherencePercent}%` }}
                    />
                  </div>
                </div>

                {/* Medication list */}
                <div className="mt-4 space-y-2.5">
                  {medications.map((med) => {
                    const isTaken = med.adherenceLogs.some((l) => l.date === todayStr && l.taken);
                    const reminderTime = med.reminderTime || getDefaultReminderTime(med.timing);
                    const isAlarmActive = med.alarmEnabled !== false;

                    return (
                      <div
                        key={med.id}
                        onClick={() => onToggleMedication(med.id)}
                        className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                          isTaken
                            ? 'bg-emerald-50/60 border-emerald-200/80 text-slate-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                            <span>{med.name}</span>
                            <span className="text-slate-500 font-normal">({med.dosage})</span>
                          </div>
                          <div className="flex items-center space-x-2 text-2xs text-slate-500">
                            <span>{med.timing} • {med.frequency}</span>
                            <span>•</span>
                            <span className={`inline-flex items-center space-x-0.5 font-semibold ${isAlarmActive ? 'text-teal-700' : 'text-slate-400'}`}>
                              <Clock className="w-2.5 h-2.5" />
                              <span>{formatTime12Hour(reminderTime)}</span>
                              {isAlarmActive && <Bell className="w-2.5 h-2.5 ml-0.5 text-teal-600" />}
                            </span>
                          </div>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center border ${
                            isTaken
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 bg-white text-transparent hover:border-teal-500'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => onNavigate('medications')}
                  className="mt-4 w-full text-center py-2 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:bg-teal-50 rounded-lg transition-colors border border-dashed border-teal-200 cursor-pointer"
                >
                  {t.openMedCabinet}
                </button>
              </>
            ) : (
              <div className="py-6 text-center">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-2">
                  <Pill className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-slate-700">{t.noPrescriptionsInVault}</div>
                <p className="text-2xs text-slate-500 mt-1 max-w-xs mx-auto">
                  {patient.name} {t.noPrescriptionsDesc}
                </p>
                <button
                  onClick={() => onNavigate('medications')}
                  className="mt-3 inline-flex items-center space-x-1 text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg border border-teal-200 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addFirstPrescription}</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Doctor Consultation Prompt Card */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4">
            <div className="flex items-start space-x-2.5">
              <Zap className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
              <div className="w-full">
                <h4 className="text-xs font-bold text-amber-900">{t.nextDoctorAgenda}</h4>
                {latestReport ? (
                  <>
                    <p className="text-xs text-amber-800/90 mt-1 leading-relaxed">
                      {abnormalBiomarkers.length > 0
                        ? `${abnormalBiomarkers.length} (${abnormalBiomarkers.map((b) => b.name).join(', ')})`
                        : t.allBiomarkersNormalDesc}
                    </p>
                    {latestReport.doctorQuestions && latestReport.doctorQuestions.length > 0 && (
                      <div className="mt-2 text-2xs text-amber-900 font-medium">
                        {t.recommendationPrefix} {latestReport.doctorQuestions[0]}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="mt-1.5">
                    <div className="text-lg font-bold text-amber-900/50">--</div>
                    <p className="text-2xs text-amber-800/70 italic mt-0.5">
                      {t.noClinicalAgendaDesc}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

