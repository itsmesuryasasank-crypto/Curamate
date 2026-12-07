import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Filter, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  HelpCircle, 
  Apple, 
  Activity, 
  Calendar,
  Building2,
  User,
  Plus,
  ArrowRight,
  Info,
  Database,
  History,
  ShieldCheck,
  Edit3,
  MessageSquare,
  Tag,
  Check,
  X,
  TrendingUp,
  Download,
  Paperclip,
  FileUp,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { MedicalReport, Biomarker, BiomarkerCategory, BiomarkerStatus, PatientProfile, HealthVaultData, Language } from '../types';
import { getTranslation } from '../i18n/translations';
import { PreviousReportsVault } from './PreviousReportsVault';
import { ReportCameraModal, ManualReportStorageModal } from './HealthModals';

interface ReportsViewProps {
  reports: MedicalReport[];
  activeReport: MedicalReport | null;
  setActiveReport: (report: MedicalReport | null) => void;
  onAddReport: (report: MedicalReport) => void;
  onUpdateReportNotes: (reportId: string, notes: string, tags?: string[]) => void;
  onDeleteReport: (reportId: string) => void;
  onCompareReport: (report: MedicalReport) => void;
  onAskAIAboutBiomarker: (biomarker: Biomarker) => void;
  patient: PatientProfile;
  vaultData: HealthVaultData;
  onOpenBackupModal: () => void;
  language?: Language;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  reports,
  activeReport,
  setActiveReport,
  onAddReport,
  onUpdateReportNotes,
  onDeleteReport,
  onCompareReport,
  onAskAIAboutBiomarker,
  patient,
  vaultData,
  onOpenBackupModal,
  language = 'en',
}) => {
  const t = getTranslation(language);

  // Sub-navigation: Active Report view vs Previous Reports Archive Vault
  const [activeSubView, setActiveSubView] = useState<'active-analysis' | 'archive-vault'>('active-analysis');

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Abnormal' | 'Normal'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadMode, setUploadMode] = useState<'ai-parser' | 'manual-entry'>('ai-parser');

  // AI Parse Inputs
  const [pasteText, setPasteText] = useState('');
  const [reportTitleInput, setReportTitleInput] = useState('');
  const [labNameInput, setLabNameInput] = useState('Metro Health Diagnostic Center');
  const [doctorNameInput, setDoctorNameInput] = useState('Dr. Arthur Mitchell');
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    type: string;
    size: number;
    dataUrl?: string;
    textContent?: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Camera & Manual Report Storage state
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [showManualStorageModal, setShowManualStorageModal] = useState(false);
  const [cameraPhotoForManual, setCameraPhotoForManual] = useState<string | null>(null);
  const [previewDocumentPhoto, setPreviewDocumentPhoto] = useState<string | null>(null);

  // Manual Past Report Entry State
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualTitle, setManualTitle] = useState('Routine Outpatient Diagnostic Panel');
  const [manualLab, setManualLab] = useState('Quest Diagnostics Regional Lab');
  const [manualDoctor, setManualDoctor] = useState('Dr. Arthur Mitchell, MD');
  const [manualReportType, setManualReportType] = useState('Comprehensive Metabolic');
  const [manualNotes, setManualNotes] = useState('Physician ordered routine check. Patient fast was 10 hours.');
  const [manualSaveToVault, setManualSaveToVault] = useState(true);

  // Manual biomarker input entries
  const [manualGlucose, setManualGlucose] = useState('115');
  const [manualHbA1c, setManualHbA1c] = useState('6.7');
  const [manualCholesterol, setManualCholesterol] = useState('210');
  const [manualLDL, setManualLDL] = useState('130');
  const [manualHDL, setManualHDL] = useState('46');
  const [manualTriglycerides, setManualTriglycerides] = useState('175');
  const [manualCreatinine, setManualCreatinine] = useState('1.05');
  const [manualHemoglobin, setManualHemoglobin] = useState('14.2');

  // Inline Note Editor on Active Report
  const [isEditingActiveNote, setIsEditingActiveNote] = useState(false);
  const [activeNoteDraft, setActiveNoteDraft] = useState('');
  const [activeTagDraft, setActiveTagDraft] = useState('');

  const patientReports = reports.filter((r) => r.patientId === patient.id);

  const categories: string[] = [
    'All',
    'Metabolic & Glucose',
    'Lipid & Cardiovascular',
    'Complete Blood Count',
    'Renal & Kidney',
    'Hepatic & Liver',
    'Thyroid & Endocrine',
  ];

  // Filter biomarkers for active report
  const filteredBiomarkers = (activeReport?.biomarkers || []).filter((b) => {
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory;
    const isAbnormal = b.status === 'high' || b.status === 'low' || b.status === 'critical';
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Abnormal' && isAbnormal) ||
      (statusFilter === 'Normal' && (b.status === 'normal' || b.status === 'optimal'));
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.clinicalMeaning.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const abnormalCount = (activeReport?.biomarkers || []).filter(
    (b) => b.status === 'high' || b.status === 'low' || b.status === 'critical'
  ).length;

  // Handle report upload / paste analysis
  const handleAnalyzeNewReport = async () => {
    if (!pasteText.trim() && !uploadedFile) return;
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText: pasteText,
          reportTitle: reportTitleInput || uploadedFile?.name || 'Laboratory Diagnostic Evaluation',
          patientContext: patient,
          fileAttachment: uploadedFile,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        const newReport: MedicalReport = {
          id: `rep-${Date.now()}`,
          patientId: patient.id,
          title: reportTitleInput || uploadedFile?.name || resData.data.title || 'Comprehensive Lab Evaluation',
          date: new Date().toISOString().split('T')[0],
          laboratory: labNameInput || 'Central Diagnostic Labs',
          doctorName: doctorNameInput || 'Primary Physician',
          reportType: 'Comprehensive Metabolic',
          summary: resData.data.summary || 'Laboratory assessment parsed successfully.',
          keyFindings: resData.data.keyFindings || [],
          doctorQuestions: resData.data.doctorQuestions || [],
          biomarkers: resData.data.biomarkers || [],
          rawText: pasteText || (uploadedFile?.name ? `Uploaded File: ${uploadedFile.name}` : ''),
          notes: 'Report processed and stored securely in CuraMate Health Vault.',
          tags: ['AI-Analyzed', 'New-Report'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        onAddReport(newReport);
        setActiveReport(newReport);
        setShowUploadModal(false);
        setPasteText('');
        setUploadedFile(null);
        setActiveSubView('active-analysis');
      }
    } catch (err) {
      console.error('Failed to analyze report:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle camera photo scan AI extraction & Health Vault storage
  const handleAnalyzeCameraPhoto = async (photoDataUrl: string) => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText: '',
          reportTitle: `Physical Report Camera Scan (${new Date().toLocaleDateString()})`,
          patientContext: patient,
          fileAttachment: {
            name: `Camera_Report_Scan_${Date.now()}.jpg`,
            type: 'image/jpeg',
            size: Math.round((photoDataUrl.length * 3) / 4),
            dataUrl: photoDataUrl,
          },
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        const newReport: MedicalReport = {
          id: `rep-${Date.now()}`,
          patientId: patient.id,
          title: resData.data.title || `Camera Scan - Laboratory Diagnostics`,
          date: new Date().toISOString().split('T')[0],
          laboratory: 'Direct Camera Photo Scan',
          doctorName: 'Attending Physician',
          reportType: 'Comprehensive Metabolic',
          summary: resData.data.summary || 'Laboratory document scanned and extracted successfully from physical paper photo.',
          keyFindings: resData.data.keyFindings || [],
          doctorQuestions: resData.data.doctorQuestions || [],
          biomarkers: resData.data.biomarkers || [],
          rawText: `Direct Camera Photo Scan Captured on ${new Date().toLocaleString()}`,
          notes: 'Photo captured directly with device camera and archived into CuraMate Health Vault.',
          tags: ['Camera-Scan', 'AI-Analyzed'],
          documentPhotoUrl: photoDataUrl,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        onAddReport(newReport);
        setActiveReport(newReport);
        setActiveSubView('active-analysis');
      }
    } catch (err) {
      console.error('Failed to analyze camera scan:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle manual historical report creation
  const handleCreateManualPastReport = () => {
    const rawBiomarkers: Biomarker[] = [];

    const addBm = (
      name: string, 
      valStr: string, 
      category: BiomarkerCategory, 
      unit: string, 
      min: number, 
      max: number
    ) => {
      const val = parseFloat(valStr);
      if (isNaN(val)) return;
      let status: BiomarkerStatus = 'normal';
      if (val < min) status = 'low';
      else if (val > max * 1.4) status = 'critical';
      else if (val > max) status = 'high';
      else if (val >= min && val <= (min + max) / 2) status = 'optimal';

      rawBiomarkers.push({
        id: `bm-${Math.random().toString(36).substr(2, 7)}`,
        name,
        category,
        value: val,
        unit,
        referenceRange: { min, max },
        status,
        clinicalMeaning: `${name} recorded at ${val} ${unit}. Standard clinical target interval is ${min} - ${max} ${unit}.`,
        dietaryAdvice: status === 'high' ? 'Follow clinical guidance on reducing processed carbohydrates and fats.' : 'Maintain a balanced whole-food diet.',
        lifestyleTip: 'Engage in moderate daily aerobic exercise and stay well hydrated.',
      });
    };

    addBm('Glucose (Fasting)', manualGlucose, 'Metabolic & Glucose', 'mg/dL', 70, 99);
    addBm('HbA1c', manualHbA1c, 'Metabolic & Glucose', '%', 4.0, 5.6);
    addBm('Total Cholesterol', manualCholesterol, 'Lipid & Cardiovascular', 'mg/dL', 125, 200);
    addBm('LDL Cholesterol', manualLDL, 'Lipid & Cardiovascular', 'mg/dL', 50, 100);
    addBm('HDL Cholesterol', manualHDL, 'Lipid & Cardiovascular', 'mg/dL', 40, 80);
    addBm('Triglycerides', manualTriglycerides, 'Lipid & Cardiovascular', 'mg/dL', 40, 150);
    addBm('Serum Creatinine', manualCreatinine, 'Renal & Kidney', 'mg/dL', 0.7, 1.3);
    addBm('Hemoglobin', manualHemoglobin, 'Complete Blood Count', 'g/dL', 13.0, 17.5);

    const flagged = rawBiomarkers.filter((b) => b.status === 'high' || b.status === 'low' || b.status === 'critical');

    const newReport: MedicalReport = {
      id: `rep-manual-${Date.now()}`,
      patientId: patient.id,
      title: manualTitle || 'Archived Diagnostic Test',
      date: manualDate || new Date().toISOString().split('T')[0],
      laboratory: manualLab || 'Diagnostic Laboratory',
      doctorName: manualDoctor || 'Attending Physician',
      reportType: manualReportType as any,
      summary: `Historical clinical record with ${rawBiomarkers.length} biomarker measurements. ${flagged.length} parameter(s) flagged outside conventional laboratory target thresholds.`,
      keyFindings: flagged.length > 0
        ? flagged.map((b) => `${b.name} measured ${b.status.toUpperCase()} at ${b.value} ${b.unit} (Target: ${b.referenceRange.min}-${b.referenceRange.max})`)
        : ['All recorded biomarkers are within conventional physiological intervals.'],
      doctorQuestions: [
        'How do these past values compare with my current lifestyle and medication regimen?',
        'Are follow-up laboratory panels scheduled to evaluate trajectory?',
      ],
      biomarkers: rawBiomarkers,
      notes: manualNotes || 'Past laboratory report recorded in CuraMate Health Vault.',
      tags: ['Historical', 'Manually-Entered'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onAddReport(newReport);
    setActiveReport(newReport);
    setShowUploadModal(false);
    setActiveSubView('active-analysis');
  };

  const sampleReportPresets = [
    {
      title: 'Type 2 Diabetes & Lipid Panel',
      text: `METABOLIC & LIPID PROFILE
Patient: ${patient.name}
Glucose (Fasting): 134 mg/dL (Ref: 70-99) [HIGH]
HbA1c: 7.3 % (Ref: 4.0-5.6) [HIGH]
Total Cholesterol: 238 mg/dL (Ref: 125-200) [HIGH]
LDL Cholesterol: 151 mg/dL (Ref: 50-100) [HIGH]
HDL Cholesterol: 42 mg/dL (Ref: 40-80) [NORMAL]
Triglycerides: 210 mg/dL (Ref: 40-150) [HIGH]
Serum Creatinine: 1.1 mg/dL (Ref: 0.7-1.3) [NORMAL]
eGFR: 79 mL/min/1.73m2 (Ref: >90) [NORMAL]
ALT (Alanine Aminotransferase): 42 U/L (Ref: 7-45) [NORMAL]`,
    },
    {
      title: 'Complete Blood Count & Iron Panel',
      text: `COMPLETE BLOOD COUNT (CBC)
Patient: ${patient.name}
Hemoglobin: 10.8 g/dL (Ref: 12.0-16.0) [LOW]
RBC (Red Blood Cells): 3.7 M/uL (Ref: 4.2-5.4) [LOW]
WBC (White Blood Cells): 5.9 K/uL (Ref: 4.5-11.0) [NORMAL]
Platelets: 215 K/uL (Ref: 150-450) [NORMAL]
Serum Potassium: 4.3 mEq/L (Ref: 3.5-5.0) [NORMAL]
Serum Sodium: 139 mEq/L (Ref: 135-145) [NORMAL]
TSH: 4.9 uIU/mL (Ref: 0.4-4.2) [HIGH]`,
    },
  ];

  const handleStartActiveNoteEdit = () => {
    setActiveNoteDraft(activeReport?.notes || '');
    setActiveTagDraft(activeReport?.tags ? activeReport.tags.join(', ') : '');
    setIsEditingActiveNote(true);
  };

  const handleSaveActiveNote = () => {
    if (!activeReport) return;
    const tags = activeTagDraft
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onUpdateReportNotes(activeReport.id, activeNoteDraft, tags);
    setIsEditingActiveNote(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Sub-Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-slate-900">
              {t.reportsVaultTitle}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
              {patientReports.length} {t.labReports}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.reportsVaultSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowCameraModal(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            title="Open camera to photograph paper report"
          >
            <Camera className="w-4 h-4" />
            <span>{t.scanWithCameraBtn}</span>
          </button>
          <button
            onClick={() => {
              setCameraPhotoForManual(null);
              setShowManualStorageModal(true);
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-teal-50 text-teal-800 text-xs font-bold rounded-lg border border-teal-300 transition-colors cursor-pointer shadow-2xs"
            title="Open manual report entry form with custom biomarkers"
          >
            <FileText className="w-4 h-4 text-teal-600" />
            <span>{t.recordPastTestBtn}</span>
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.uploadReportBtn}</span>
          </button>
          <button
            onClick={onOpenBackupModal}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
            title="Manage persistent database & export backups"
          >
            <Database className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden md:inline">{t.exportVaultBtn}</span>
          </button>
        </div>
      </div>

      {/* Sub-View Mode Switcher */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveSubView('active-analysis')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubView === 'active-analysis'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.activeAnalysisSubTab}</span>
          </button>

          <button
            onClick={() => setActiveSubView('archive-vault')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubView === 'archive-vault'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{t.archiveVaultSubTab} ({patientReports.length})</span>
          </button>
        </div>

        {/* Sync Status Badge */}
        <div className="hidden sm:flex items-center space-x-1.5 text-2xs font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>{t.archivedInVault}</span>
        </div>
      </div>

      {/* RENDER VIEW ACCORDING TO SUB-VIEW */}
      {activeSubView === 'archive-vault' ? (
        <PreviousReportsVault
          reports={patientReports}
          activeReport={activeReport}
          patient={patient}
          language={language}
          onSelectReport={(rep) => {
            setActiveReport(rep);
            setActiveSubView('active-analysis');
          }}
          onCompareReport={(rep) => {
            setActiveReport(rep);
            onCompareReport(rep);
          }}
          onDeleteReport={onDeleteReport}
          onUpdateReportNotes={onUpdateReportNotes}
          onOpenUploadModal={() => setShowUploadModal(true)}
          onOpenBackupModal={onOpenBackupModal}
          onOpenCameraScan={() => setShowCameraModal(true)}
          onOpenManualStorage={() => {
            setCameraPhotoForManual(null);
            setShowManualStorageModal(true);
          }}
          onCloseVault={() => setActiveSubView('active-analysis')}
        />
      ) : (
        <>
          {/* Report Switcher Bar with Vault access */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              {t.selectFirstReport}:
            </span>
            {patientReports.map((rep) => {
              const isSelected = activeReport?.id === rep.id;
              return (
                <button
                  key={rep.id}
                  onClick={() => setActiveReport(rep)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer border ${
                    isSelected
                      ? 'bg-teal-50 border-teal-500 text-teal-900 shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <FileText className={`w-3.5 h-3.5 ${isSelected ? 'text-teal-600' : 'text-slate-400'}`} />
                  <div className="text-left">
                    <div className="truncate max-w-[160px]">{rep.title}</div>
                    <div className="text-2xs text-slate-400 font-normal">{rep.date}</div>
                  </div>
                </button>
              );
            })}

            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50/70 hover:bg-teal-100/80 border border-dashed border-teal-300 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.recordPastTestBtn}</span>
            </button>
          </div>

          {activeReport ? (
            <>
              {/* Active Report Header Card */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-teal-100 text-teal-800">
                        {activeReport.reportType}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{activeReport.date}</span>
                      </span>
                      <span className="inline-flex items-center space-x-1 text-2xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Stored in Vault</span>
                      </span>
                      {activeReport.tags && activeReport.tags.map((tag, idx) => (
                        <span key={idx} className="text-2xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mt-1">{activeReport.title}</h3>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-1">
                      <span className="flex items-center space-x-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{activeReport.laboratory}</span>
                      </span>
                      {activeReport.doctorName && (
                        <span className="flex items-center space-x-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>{activeReport.doctorName}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Biomarker Status & Compare Action */}
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <div className="text-center px-2.5 border-r border-slate-200">
                        <div className="text-base font-bold text-slate-900">{activeReport.biomarkers?.length || 0}</div>
                        <div className="text-2xs text-slate-500 font-medium">Biomarkers</div>
                      </div>
                      <div className="text-center px-2.5">
                        <div className={`text-base font-bold ${abnormalCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {abnormalCount}
                        </div>
                        <div className="text-2xs text-slate-500 font-medium">Out of Range</div>
                      </div>
                    </div>

                    <button
                      onClick={() => onCompareReport(activeReport)}
                      className="inline-flex items-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                      title="Compare this report with another test date"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Compare</span>
                    </button>
                  </div>
                </div>

                {/* Clinical Overview Narrative */}
                <div className="mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
                    <Info className="w-3.5 h-3.5 text-teal-600" />
                    <span>Plain-English Clinical Summary</span>
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed bg-teal-50/40 p-3.5 rounded-lg border border-teal-100">
                    {activeReport.summary}
                  </p>
                </div>

                {/* Key Clinical Findings */}
                {activeReport.keyFindings && activeReport.keyFindings.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Key Highlights:</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeReport.keyFindings.map((finding, idx) => (
                        <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-md border border-slate-100">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 mt-0.5 shrink-0" />
                          <span>{finding}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Physical Document Photo Scan Preview */}
                {activeReport.documentPhotoUrl && (
                  <div className="mt-4 p-3.5 bg-teal-50/70 border border-teal-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={activeReport.documentPhotoUrl}
                        alt="Original Report Photo Scan"
                        className="w-14 h-14 object-cover rounded-lg border border-teal-300 shadow-2xs cursor-pointer hover:opacity-90 shrink-0"
                        onClick={() => setPreviewDocumentPhoto(activeReport.documentPhotoUrl || null)}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-teal-950 flex items-center space-x-1.5">
                          <Camera className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span>Original Paper Report Photo Attached</span>
                        </div>
                        <p className="text-2xs text-teal-800/90 mt-0.5 truncate">
                          Captured directly with device camera and archived in your permanent Health Vault.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewDocumentPhoto(activeReport.documentPhotoUrl || null)}
                      className="shrink-0 ml-3 px-3 py-1.5 bg-white hover:bg-teal-100/80 text-teal-900 text-xs font-bold rounded-lg border border-teal-300 cursor-pointer transition-colors shadow-2xs"
                    >
                      View Photo Scan
                    </button>
                  </div>
                )}

                {/* Stored Doctor / Patient Notes */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  {isEditingActiveNote ? (
                    <div className="space-y-2 bg-teal-50/60 p-3 rounded-lg border border-teal-100">
                      <div className="flex items-center justify-between text-xs font-bold text-teal-900">
                        <span>Edit Clinical Observations & Doctor Notes</span>
                        <button
                          onClick={() => setIsEditingActiveNote(false)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={activeNoteDraft}
                        onChange={(e) => setActiveNoteDraft(e.target.value)}
                        placeholder="Add physician feedback, dose adjustments, or notes from this appointment..."
                        className="w-full text-xs p-2.5 bg-white rounded-md border border-slate-200 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={activeTagDraft}
                          onChange={(e) => setActiveTagDraft(e.target.value)}
                          placeholder="Tags (e.g. Follow-up, Fasting, Statin review)"
                          className="text-xs px-2.5 py-1 bg-white rounded-md border border-slate-200 text-slate-800 flex-1 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                        />
                        <button
                          onClick={handleSaveActiveNote}
                          className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-md shadow-xs cursor-pointer"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                      <div className="flex items-start space-x-2 text-slate-700 flex-1">
                        <MessageSquare className="w-3.5 h-3.5 text-teal-600 mt-0.5 shrink-0" />
                        <div>
                          <strong className="text-slate-900">Physician & Patient Notes: </strong>
                          <span>{activeReport.notes || 'No doctor or patient notes attached yet.'}</span>
                        </div>
                      </div>
                      <button
                        onClick={handleStartActiveNoteEdit}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100/60 rounded-md transition-colors cursor-pointer ml-3 shrink-0"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{activeReport.notes ? 'Edit' : '+ Add Note'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Biomarkers Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Category Tabs */}
                <div className="flex space-x-1 overflow-x-auto pb-1 scrollbar-none">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Right Status Filter + Search */}
                <div className="flex items-center space-x-2">
                  <select
                    aria-label="Filter Biomarkers by Status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="bg-white text-xs font-semibold text-slate-700 rounded-lg px-2.5 py-1.5 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer"
                  >
                    <option value="All">All Biomarkers</option>
                    <option value="Abnormal">Out of Range Only</option>
                    <option value="Normal">Normal Range Only</option>
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search biomarker..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-white text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 w-40 sm:w-48 text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Biomarker Detail Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBiomarkers.map((biomarker) => {
                  const isHigh = biomarker.status === 'high' || biomarker.status === 'critical';
                  const isLow = biomarker.status === 'low';
                  const isOptimal = biomarker.status === 'optimal' || biomarker.status === 'normal';

                  // Calculate position on visual bar
                  const min = biomarker.referenceRange?.min || 0;
                  const max = biomarker.referenceRange?.max || 100;
                  const rangeSpan = Math.max(max - min, 1);
                  const normalizedVal = Math.min(Math.max((biomarker.value - min) / rangeSpan, -0.3), 1.3);
                  const percentPos = Math.round(((normalizedVal + 0.3) / 1.6) * 100);

                  return (
                    <div
                      key={biomarker.id}
                      className={`bg-white rounded-xl border p-4 shadow-2xs transition-all ${
                        isHigh
                          ? 'border-amber-300 ring-1 ring-amber-100'
                          : isLow
                          ? 'border-blue-300 ring-1 ring-blue-100'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Biomarker Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">
                            {biomarker.category}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 mt-0.5">{biomarker.name}</h4>
                        </div>

                        {/* Status Badge */}
                        <span
                          className={`text-2xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            biomarker.status === 'critical'
                              ? 'bg-rose-100 text-rose-800'
                              : biomarker.status === 'high'
                              ? 'bg-amber-100 text-amber-800'
                              : biomarker.status === 'low'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {biomarker.status}
                        </span>
                      </div>

                      {/* Quantitative Value & Reference Interval */}
                      <div className="mt-3 flex items-baseline justify-between">
                        <div>
                          <span className="text-2xl font-extrabold text-slate-900">{biomarker.value}</span>
                          <span className="text-xs font-semibold text-slate-500 ml-1.5">{biomarker.unit}</span>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <span className="text-2xs text-slate-400 block font-medium">Standard Target</span>
                          <span className="font-semibold text-slate-700">
                            {biomarker.referenceRange.min} - {biomarker.referenceRange.max} {biomarker.unit}
                          </span>
                        </div>
                      </div>

                      {/* Visual Reference Gauge Bar */}
                      <div className="mt-3 relative pt-2 pb-1">
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                          <div className="w-[30%] bg-blue-200" title="Low zone" />
                          <div className="w-[40%] bg-emerald-300" title="Normal zone" />
                          <div className="w-[30%] bg-amber-300" title="High zone" />
                        </div>
                        {/* Marker needle */}
                        <div
                          className="absolute top-1 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                          style={{ left: `${Math.max(4, Math.min(96, percentPos))}%` }}
                        >
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-white shadow-xs" />
                        </div>
                      </div>

                      {/* Clinical Meaning */}
                      <p className="mt-3 text-xs text-slate-600 leading-relaxed bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                        {biomarker.clinicalMeaning}
                      </p>

                      {/* Dietary / Lifestyle tips if abnormal */}
                      {(biomarker.dietaryAdvice || biomarker.lifestyleTip) && (
                        <div className="mt-2.5 space-y-1.5 pt-2 border-t border-slate-100 text-2xs text-slate-600">
                          {biomarker.dietaryAdvice && (
                            <div className="flex items-start space-x-1.5">
                              <Apple className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>
                                <strong className="text-slate-800">Diet:</strong> {biomarker.dietaryAdvice}
                              </span>
                            </div>
                          )}
                          {biomarker.lifestyleTip && (
                            <div className="flex items-start space-x-1.5">
                              <Activity className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                              <span>
                                <strong className="text-slate-800">Action:</strong> {biomarker.lifestyleTip}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Ask AI Contextual Button */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-2xs text-slate-400">Need clarification?</span>
                        <button
                          onClick={() => onAskAIAboutBiomarker(biomarker)}
                          className="inline-flex items-center space-x-1 text-2xs font-bold text-teal-700 hover:text-teal-900 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-teal-600" />
                          <span>Ask CuraMate AI</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Doctor Visit Question Prompt Card */}
              {activeReport.doctorQuestions && activeReport.doctorQuestions.length > 0 && (
                <div className="bg-gradient-to-r from-slate-900 to-teal-950 text-white rounded-xl p-5 shadow-xs">
                  <div className="flex items-center space-x-2">
                    <HelpCircle className="w-4 h-4 text-teal-400" />
                    <h4 className="text-sm font-bold tracking-tight">Prepared Questions for Your Next Doctor Visit</h4>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Take these intelligent questions to your appointment to make the most of your consultation:
                  </p>
                  <div className="mt-3 space-y-2">
                    {activeReport.doctorQuestions.map((q, idx) => (
                      <div key={idx} className="flex items-start space-x-2.5 text-xs text-slate-200 bg-white/5 p-2.5 rounded-lg border border-white/10">
                        <span className="w-4 h-4 rounded-full bg-teal-500/30 text-teal-300 font-bold flex items-center justify-center shrink-0 text-2xs">
                          {idx + 1}
                        </span>
                        <span>{q}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-2xs max-w-2xl mx-auto my-4">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center mx-auto text-teal-600 mb-4 shadow-2xs">
                <Database className="w-8 h-8" />
              </div>
              <span className="inline-flex items-center space-x-1 text-2xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 mb-2">
                Stored Vault Status: Clean
              </span>
              <h3 className="text-lg font-bold text-slate-900">Health Vault is Currently Empty</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                There are no medical reports or lab tests stored for <strong>{patient.name}</strong> yet. You can scan paper records with your device camera, enter lab values manually, or upload a digital document to start monitoring health biomarkers.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => setShowCameraModal(true)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Scan with Camera</span>
                </button>
                <button
                  onClick={() => {
                    setCameraPhotoForManual(null);
                    setShowManualStorageModal(true);
                  }}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-white hover:bg-teal-50 text-teal-800 text-xs font-bold rounded-lg border border-teal-300 transition-colors cursor-pointer shadow-2xs"
                >
                  <FileText className="w-4 h-4 text-teal-600" />
                  <span>Manual Lab Entry</span>
                </button>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Upload / Paste Lab</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Upload / Record New or Past Report Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Record & Store Medical Lab Report</h3>
                <p className="text-xs text-slate-500">
                  Store previous paper reports or analyze a new lab printout into your health vault.
                </p>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            {/* Quick Capture Options: Camera and Full Manual Storage */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowUploadModal(false);
                  setShowCameraModal(true);
                }}
                className="flex items-center space-x-3 p-3 bg-teal-50/70 hover:bg-teal-100/70 border border-teal-200 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-teal-950">Take Photo with Camera</div>
                  <div className="text-2xs text-teal-700">Photograph paper report directly</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowUploadModal(false);
                  setCameraPhotoForManual(null);
                  setShowManualStorageModal(true);
                }}
                className="flex items-center space-x-3 p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Manual Report Storage Form</div>
                  <div className="text-2xs text-slate-500">Custom biomarkers & reference ranges</div>
                </div>
              </button>
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-2xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-semibold">Or upload file / enter below</span>
              </div>
            </div>

            {/* Mode Switcher inside modal: AI Text vs Manual Historical Entry */}
            <div className="flex space-x-2 p-1 bg-slate-100 rounded-lg">
              <button
                onClick={() => setUploadMode('ai-parser')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  uploadMode === 'ai-parser'
                    ? 'bg-white text-teal-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                AI Text & PDF Parser
              </button>
              <button
                onClick={() => setUploadMode('manual-entry')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  uploadMode === 'manual-entry'
                    ? 'bg-white text-teal-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Manual Historical Report Entry
              </button>
            </div>

            {uploadMode === 'ai-parser' ? (
              <>
                {/* Preset Samples */}
                <div className="mt-4">
                  <span className="text-xs font-bold text-slate-700">Quick Test Samples:</span>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {sampleReportPresets.map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setReportTitleInput(preset.title);
                          setPasteText(preset.text);
                        }}
                        className="text-xs bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-medium transition-colors cursor-pointer"
                      >
                        + Load {preset.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Form Inputs */}
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Report Title</label>
                    <input
                      type="text"
                      value={reportTitleInput}
                      onChange={(e) => setReportTitleInput(e.target.value)}
                      placeholder="e.g. Comprehensive Metabolic Panel"
                      className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Laboratory Name</label>
                      <input
                        type="text"
                        value={labNameInput}
                        onChange={(e) => setLabNameInput(e.target.value)}
                        placeholder="e.g. Quest Diagnostics"
                        className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Doctor / Clinic</label>
                      <input
                        type="text"
                        value={doctorNameInput}
                        onChange={(e) => setDoctorNameInput(e.target.value)}
                        placeholder="e.g. Dr. Arthur Mitchell"
                        className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  {/* File Upload / Drag Zone */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Upload Medical Report File (PDF, Lab Scan, Image, CSV)
                    </label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (!reportTitleInput) {
                          setReportTitleInput(file.name.replace(/\.[^/.]+$/, ''));
                        }

                        if (file.type.startsWith('image/') || file.type === 'application/pdf') {
                          const reader = new FileReader();
                          reader.onload = () => {
                            setUploadedFile({
                              name: file.name,
                              type: file.type || 'application/pdf',
                              size: file.size,
                              dataUrl: reader.result as string,
                            });
                          };
                          reader.readAsDataURL(file);
                        } else {
                          const reader = new FileReader();
                          reader.onload = () => {
                            const text = reader.result as string;
                            setPasteText(text);
                            setUploadedFile({
                              name: file.name,
                              type: file.type || 'text/plain',
                              size: file.size,
                              textContent: text,
                            });
                          };
                          reader.readAsText(file);
                        }
                      }}
                      accept=".pdf,image/*,.txt,.csv,.json"
                      className="hidden"
                    />

                    {uploadedFile ? (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-teal-50/80 border border-teal-200">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block truncate max-w-xs">
                              {uploadedFile.name}
                            </span>
                            <span className="text-2xs text-teal-800">
                              Ready for AI processing • {(uploadedFile.size / 1024).toFixed(1)} KB
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setUploadedFile(null)}
                          className="text-slate-400 hover:text-rose-600 p-1 text-xs cursor-pointer"
                        >
                          ✕ Remove
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-slate-200 hover:border-teal-500 hover:bg-teal-50/30 rounded-xl p-4 flex flex-col items-center justify-center text-slate-500 hover:text-teal-800 transition-all cursor-pointer"
                      >
                        <FileUp className="w-6 h-6 text-teal-600 mb-1" />
                        <span className="text-xs font-semibold">Click to browse or drop medical report file</span>
                        <span className="text-2xs text-slate-400">Supports PDF laboratory printouts, medical photos, and CSV/text</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Or Paste Lab Report Content Directly (Biomarkers, Values, Units)
                    </label>
                    <textarea
                      rows={5}
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder="Paste text directly from your lab PDF or diagnostic results here..."
                      className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="mt-5 flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-center space-x-1.5 text-2xs text-teal-700 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-teal-600" />
                    <span>Auto-saves to Health Records Vault</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => {
                        setShowUploadModal(false);
                        setUploadedFile(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={isAnalyzing || (!pasteText.trim() && !uploadedFile)}
                      onClick={handleAnalyzeNewReport}
                      className="inline-flex items-center space-x-2 px-5 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors"
                    >
                      {isAnalyzing ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 animate-spin" />
                          <span>Analyzing & Saving to Vault...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Run AI Analysis & Store</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Manual Historical Entry Mode */
              <div className="mt-4 space-y-4">
                <div className="bg-teal-50/60 p-3 rounded-lg border border-teal-100 text-xs text-teal-900">
                  Record a previous laboratory test from your physical papers or historical visits. 
                  All biomarkers will be evaluated with clinical reference intervals and stored in your permanent archive.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Test Date</label>
                    <input
                      type="date"
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Report Category</label>
                    <select
                      value={manualReportType}
                      onChange={(e) => setManualReportType(e.target.value)}
                      className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer"
                    >
                      <option value="Comprehensive Metabolic">Comprehensive Metabolic Panel</option>
                      <option value="Lipid Panel">Lipid & Cardiovascular Panel</option>
                      <option value="Complete Blood Count">Complete Blood Count (CBC)</option>
                      <option value="Thyroid Panel">Thyroid Function Panel</option>
                      <option value="Renal Profile">Renal & Kidney Profile</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Laboratory / Clinic</label>
                    <input
                      type="text"
                      value={manualLab}
                      onChange={(e) => setManualLab(e.target.value)}
                      placeholder="e.g. Labcorp or Quest"
                      className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Ordering Physician</label>
                    <input
                      type="text"
                      value={manualDoctor}
                      onChange={(e) => setManualDoctor(e.target.value)}
                      placeholder="e.g. Dr. Arthur Mitchell"
                      className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Common Biomarkers Inputs */}
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1.5">
                    Biomarker Test Values (Leave blank if not tested):
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">Glucose (mg/dL)</div>
                      <input
                        type="number"
                        step="1"
                        value={manualGlucose}
                        onChange={(e) => setManualGlucose(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 70-99</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">HbA1c (%)</div>
                      <input
                        type="number"
                        step="0.1"
                        value={manualHbA1c}
                        onChange={(e) => setManualHbA1c(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 4.0-5.6</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">Total Chol (mg/dL)</div>
                      <input
                        type="number"
                        step="1"
                        value={manualCholesterol}
                        onChange={(e) => setManualCholesterol(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 125-200</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">LDL (mg/dL)</div>
                      <input
                        type="number"
                        step="1"
                        value={manualLDL}
                        onChange={(e) => setManualLDL(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 50-100</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">HDL (mg/dL)</div>
                      <input
                        type="number"
                        step="1"
                        value={manualHDL}
                        onChange={(e) => setManualHDL(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 40-80</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">Triglycerides</div>
                      <input
                        type="number"
                        step="1"
                        value={manualTriglycerides}
                        onChange={(e) => setManualTriglycerides(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 40-150</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">Creatinine (mg/dL)</div>
                      <input
                        type="number"
                        step="0.05"
                        value={manualCreatinine}
                        onChange={(e) => setManualCreatinine(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 0.7-1.3</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-2xs font-medium text-slate-500">Hemoglobin (g/dL)</div>
                      <input
                        type="number"
                        step="0.1"
                        value={manualHemoglobin}
                        onChange={(e) => setManualHemoglobin(e.target.value)}
                        className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <div className="text-3xs text-slate-400 mt-0.5">Ref: 13.0-17.5</div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Physician Notes & Context</label>
                  <textarea
                    rows={2}
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    placeholder="Doctor advice, follow-up period, dietary notes..."
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {/* Modal Footer */}
                <div className="mt-5 flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-center space-x-1.5 text-2xs text-teal-700 font-semibold">
                    <Check className="w-4 h-4 text-teal-600" />
                    <span>Saves permanently to Previous Reports Archive</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setShowUploadModal(false)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateManualPastReport}
                      className="inline-flex items-center space-x-2 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Save to Health Records Vault</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct Device Camera Capture Modal */}
      <ReportCameraModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        defaultAction="analyze-ai"
        contextTitle="Photograph Physical Medical Report"
        onCapturePhoto={(photoDataUrl, action) => {
          if (action === 'manual-storage') {
            setCameraPhotoForManual(photoDataUrl);
            setShowManualStorageModal(true);
          } else {
            handleAnalyzeCameraPhoto(photoDataUrl);
          }
        }}
      />

      {/* Manual Report Storage Form Modal */}
      <ManualReportStorageModal
        isOpen={showManualStorageModal}
        onClose={() => {
          setShowManualStorageModal(false);
          setCameraPhotoForManual(null);
        }}
        patient={patient}
        initialPhotoUrl={cameraPhotoForManual}
        onSaveReport={(report) => {
          onAddReport(report);
          setActiveReport(report);
          setActiveSubView('active-analysis');
        }}
        onOpenCameraCapture={() => {
          setShowCameraModal(true);
        }}
      />

      {/* Full Resolution Photo Scan Zoom Lightbox */}
      {previewDocumentPhoto && (
        <div className="fixed inset-0 z-60 bg-black/90 flex flex-col items-center justify-center p-4">
          <div className="relative max-w-3xl w-full flex flex-col items-center">
            <button
              type="button"
              onClick={() => setPreviewDocumentPhoto(null)}
              className="absolute -top-10 right-0 text-white hover:text-teal-300 text-xs font-bold flex items-center space-x-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
              <span>Close Document Preview</span>
            </button>
            <img
              src={previewDocumentPhoto}
              alt="Medical Report Document Scan"
              className="max-h-[85vh] w-auto object-contain rounded-lg border border-slate-700 shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
