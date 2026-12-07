import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Calendar, 
  Building2, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Download, 
  Trash2, 
  Edit3, 
  ArrowRight, 
  Plus, 
  TrendingUp, 
  Database, 
  UploadCloud, 
  Check, 
  X,
  FileCheck,
  Tag,
  MessageSquare,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { MedicalReport, PatientProfile, HealthVaultData, Language } from '../types';
import { getTranslation } from '../i18n/translations';
import { exportVaultJSON } from '../services/storageService';

interface PreviousReportsVaultProps {
  reports: MedicalReport[];
  activeReport: MedicalReport | null;
  patient: PatientProfile;
  language?: Language;
  onSelectReport: (report: MedicalReport) => void;
  onCompareReport: (report: MedicalReport) => void;
  onDeleteReport: (reportId: string) => void;
  onUpdateReportNotes: (reportId: string, notes: string, tags?: string[]) => void;
  onOpenUploadModal: () => void;
  onOpenBackupModal: () => void;
  onOpenCameraScan?: () => void;
  onOpenManualStorage?: () => void;
  onCloseVault?: () => void;
}

export const PreviousReportsVault: React.FC<PreviousReportsVaultProps> = ({
  reports,
  activeReport,
  patient,
  language = 'en',
  onSelectReport,
  onCompareReport,
  onDeleteReport,
  onUpdateReportNotes,
  onOpenUploadModal,
  onOpenBackupModal,
  onOpenCameraScan,
  onOpenManualStorage,
  onCloseVault,
}) => {
  const t = getTranslation(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Abnormal' | 'Normal'>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'abnormal'>('newest');

  // Note editing state
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [tagDraft, setTagDraft] = useState('');

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Photo preview modal state
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  const patientReports = reports.filter((r) => r.patientId === patient.id);

  // Available report types for filtering
  const availableTypes = ['All', ...Array.from(new Set(patientReports.map((r) => r.reportType)))];

  // Filtering & Sorting
  const filteredReports = patientReports
    .filter((rep) => {
      const matchesType = typeFilter === 'All' || rep.reportType === typeFilter;
      
      const hasAbnormal = (rep.biomarkers || []).some(
        (b) => b.status === 'high' || b.status === 'low' || b.status === 'critical'
      );
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Abnormal' && hasAbnormal) ||
        (statusFilter === 'Normal' && !hasAbnormal);

      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        rep.title.toLowerCase().includes(query) ||
        rep.laboratory.toLowerCase().includes(query) ||
        (rep.doctorName && rep.doctorName.toLowerCase().includes(query)) ||
        (rep.notes && rep.notes.toLowerCase().includes(query)) ||
        (rep.keyFindings && rep.keyFindings.some((f) => f.toLowerCase().includes(query))) ||
        (rep.biomarkers && rep.biomarkers.some((b) => b.name.toLowerCase().includes(query)));

      return matchesType && matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortOrder === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (sortOrder === 'abnormal') {
        const countA = (a.biomarkers || []).filter((b) => b.status === 'high' || b.status === 'low' || b.status === 'critical').length;
        const countB = (b.biomarkers || []).filter((b) => b.status === 'high' || b.status === 'low' || b.status === 'critical').length;
        return countB - countA;
      }
      return 0;
    });

  // Calculate statistics across patient reports
  const totalReportsCount = patientReports.length;
  const totalBiomarkersMeasured = patientReports.reduce((sum, r) => sum + (r.biomarkers?.length || 0), 0);
  const oldestDate = patientReports.length > 0 
    ? [...patientReports].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0].date 
    : 'None';
  const newestDate = patientReports.length > 0 
    ? [...patientReports].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date 
    : 'None';

  const handleStartEditNote = (rep: MedicalReport) => {
    setEditingReportId(rep.id);
    setNoteDraft(rep.notes || '');
    setTagDraft(rep.tags ? rep.tags.join(', ') : '');
  };

  const handleSaveNote = (reportId: string) => {
    const tags = tagDraft
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onUpdateReportNotes(reportId, noteDraft, tags);
    setEditingReportId(null);
  };

  const handleExportSingleReport = (report: MedicalReport) => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${report.id}-${report.date}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Vault Metrics Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800 flex items-center space-x-1">
                <Database className="w-3 h-3" />
                <span>{patient.name}&apos;s Personal Storage Vault</span>
              </span>
              <span className="text-xs text-slate-500">Isolated user storage</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              {patient.name}&apos;s Medical Reports &amp; Health Archive
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Only {patient.name}&apos;s laboratory tests and evaluations are stored in this vault.
              Track physiological changes across time, compare past dates, and attach clinical notes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenCameraScan && (
              <button
                onClick={onOpenCameraScan}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                title={t.scanWithCameraBtn}
              >
                <Camera className="w-4 h-4" />
                <span>{t.scanWithCameraBtn}</span>
              </button>
            )}
            {onOpenManualStorage && (
              <button
                onClick={onOpenManualStorage}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-teal-50 text-teal-800 text-xs font-bold rounded-lg border border-teal-300 transition-colors cursor-pointer shadow-2xs"
                title={t.recordPastTestBtn}
              >
                <FileText className="w-4 h-4 text-teal-600" />
                <span>{t.recordPastTestBtn}</span>
              </button>
            )}
            <button
              onClick={onOpenUploadModal}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.uploadReportBtn}</span>
            </button>
            <button
              onClick={onOpenBackupModal}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span>{t.exportVaultBtn}</span>
            </button>
            {onCloseVault && (
              <button
                type="button"
                onClick={onCloseVault}
                className="inline-flex items-center space-x-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 transition-colors cursor-pointer"
                title={t.close}
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.close}</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Stat Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-100">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">Stored Reports</div>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">{totalReportsCount}</div>
            <div className="text-2xs text-slate-400 mt-0.5">For {patient.name}</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">Tracked Biomarkers</div>
            <div className="text-xl font-extrabold text-teal-700 mt-0.5">{totalBiomarkersMeasured}</div>
            <div className="text-2xs text-slate-400 mt-0.5">Cumulative lab points</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">Earliest Baseline</div>
            <div className="text-base font-bold text-slate-800 mt-1 truncate">{oldestDate}</div>
            <div className="text-2xs text-slate-400 mt-0.5">Initial record date</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">Latest Test</div>
            <div className="text-base font-bold text-emerald-700 mt-1 truncate">{newestDate}</div>
            <div className="text-2xs text-slate-400 mt-0.5">Most recent clinic visit</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={t.searchBiomarkers}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filters & Sorting */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              aria-label="Filter by Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-50 text-xs font-semibold text-slate-700 rounded-lg px-2.5 py-2 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              <option value="All">{t.statusFilterAll}</option>
              <option value="Abnormal">{t.statusFilterAbnormal}</option>
              <option value="Normal">{t.statusFilterNormal}</option>
            </select>

            {/* Type Filter */}
            <select
              aria-label="Filter by Report Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-slate-50 text-xs font-semibold text-slate-700 rounded-lg px-2.5 py-2 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              {availableTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Report Types' : type}
                </option>
              ))}
            </select>

            {/* Sort Order */}
            <select
              aria-label="Sort Order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="bg-slate-50 text-xs font-semibold text-slate-700 rounded-lg px-2.5 py-2 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              <option value="newest">Sort: Newest Date First</option>
              <option value="oldest">Sort: Oldest Date First</option>
              <option value="abnormal">Sort: Most Abnormal Markers</option>
            </select>
          </div>
        </div>

        {/* Filter summary */}
        <div className="flex items-center justify-between text-2xs text-slate-500 pt-1">
          <span>
            Showing <strong className="text-slate-800">{filteredReports.length}</strong> of {totalReportsCount} stored reports for {patient.name}
          </span>
          {(searchQuery || typeFilter !== 'All' || statusFilter !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('All');
                setStatusFilter('All');
              }}
              className="text-teal-600 hover:text-teal-800 font-semibold cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Reports List */}
      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No matching reports found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            {searchQuery || typeFilter !== 'All' || statusFilter !== 'All'
              ? 'Try modifying your search query or filters to find saved previous reports.'
              : 'You have not recorded any medical reports yet. Click below to add a previous report.'}
          </p>
          <button
            onClick={onOpenUploadModal}
            className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Record New or Past Report</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((report) => {
            const isActive = activeReport?.id === report.id;
            const abnormalMarkers = (report.biomarkers || []).filter(
              (b) => b.status === 'high' || b.status === 'low' || b.status === 'critical'
            );
            const isEditing = editingReportId === report.id;
            const isConfirmingDelete = deleteConfirmId === report.id;

            return (
              <div
                key={report.id}
                className={`bg-white rounded-xl border transition-all shadow-2xs overflow-hidden ${
                  isActive 
                    ? 'border-teal-500 ring-1 ring-teal-500/30' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left Details */}
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center space-x-1 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                          <Calendar className="w-3 h-3 text-teal-600" />
                          <span>{report.date}</span>
                        </span>

                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-100">
                          {report.reportType}
                        </span>

                        {isActive && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-teal-600 text-white">
                            Currently Active
                          </span>
                        )}

                        {report.tags && report.tags.map((tag, idx) => (
                          <span key={idx} className="text-2xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            #{tag}
                          </span>
                        ))}

                        {report.documentPhotoUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewPhotoUrl(report.documentPhotoUrl || null);
                            }}
                            className="inline-flex items-center space-x-1 text-2xs font-semibold px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 cursor-pointer transition-colors"
                            title="Click to view original camera photo of paper report"
                          >
                            <Camera className="w-3 h-3 text-teal-600" />
                            <span>Photo Scan</span>
                          </button>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                        <span>{report.title}</span>
                      </h3>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center space-x-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{report.laboratory}</span>
                        </span>
                        {report.doctorName && (
                          <span className="flex items-center space-x-1">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>{report.doctorName}</span>
                          </span>
                        )}
                        <span className="flex items-center space-x-1 text-slate-400">
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>{report.biomarkers?.length || 0} biomarkers evaluated</span>
                        </span>
                      </div>
                    </div>

                    {/* Right Out-of-Range Indicators & Main Action */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                      {/* Abnormal Status Badge */}
                      <div className={`p-2.5 rounded-lg border text-center min-w-[120px] ${
                        abnormalMarkers.length > 0
                          ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                          : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      }`}>
                        <div className="flex items-center justify-center space-x-1 text-xs font-bold">
                          {abnormalMarkers.length > 0 ? (
                            <>
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                              <span>{abnormalMarkers.length} Out of Range</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>All Markers Optimal</span>
                            </>
                          )}
                        </div>
                        <div className="text-2xs text-slate-500 mt-0.5">
                          {abnormalMarkers.length > 0
                            ? abnormalMarkers.slice(0, 2).map((b) => b.name.split(' ')[0]).join(', ') + (abnormalMarkers.length > 2 ? '...' : '')
                            : 'Normal intervals'}
                        </div>
                      </div>

                      {/* Primary Open Button */}
                      <button
                        onClick={() => onSelectReport(report)}
                        className={`inline-flex items-center justify-center space-x-2 px-4 py-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-teal-700 text-white shadow-xs'
                            : 'bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200'
                        }`}
                      >
                        <span>View Clinical Analysis</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Abnormal Biomarkers Micro-Chips */}
                  {abnormalMarkers.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                      <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
                        Flagged Biomarkers:
                      </span>
                      {abnormalMarkers.map((bm) => (
                        <span
                          key={bm.id}
                          className={`text-2xs font-semibold px-2 py-0.5 rounded-md border flex items-center space-x-1 ${
                            bm.status === 'critical'
                              ? 'bg-rose-100 border-rose-200 text-rose-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          <span>{bm.name}:</span>
                          <span className="font-extrabold">{bm.value} {bm.unit}</span>
                          <span className="text-3xs uppercase font-normal opacity-75">({bm.status})</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Clinical Summary snippet */}
                  {report.summary && (
                    <div className="mt-3 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 line-clamp-2">
                      <strong className="text-slate-800">Summary: </strong>
                      {report.summary}
                    </div>
                  )}

                  {/* Doctor & Patient Notes Section */}
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    {isEditing ? (
                      <div className="space-y-2 bg-teal-50/50 p-3 rounded-lg border border-teal-100">
                        <div className="flex items-center justify-between text-xs font-bold text-teal-900">
                          <span className="flex items-center space-x-1">
                            <Edit3 className="w-3.5 h-3.5 text-teal-600" />
                            <span>Edit Physician & Patient Notes</span>
                          </span>
                          <button
                            onClick={() => setEditingReportId(null)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Add clinical observations, doctor's recommendations, prescription adjustments, or follow-up instructions..."
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          className="w-full text-xs p-2 bg-white rounded-md border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 text-slate-800"
                        />
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Tags (comma-separated, e.g. Follow-up, Fasting, Statin Review)"
                            value={tagDraft}
                            onChange={(e) => setTagDraft(e.target.value)}
                            className="text-xs px-2 py-1 bg-white rounded-md border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 text-slate-800 flex-1"
                          />
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setEditingReportId(null)}
                              className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-800"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveNote(report.id)}
                              className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-md shadow-xs"
                            >
                              Save Notes
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-start space-x-2 text-xs text-slate-600 flex-1">
                          <MessageSquare className="w-3.5 h-3.5 text-teal-600 mt-0.5 shrink-0" />
                          {report.notes ? (
                            <div className="text-slate-700">
                              <span className="font-semibold text-slate-900">Notes: </span>
                              <span>{report.notes}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">No notes attached yet.</span>
                          )}
                        </div>

                        {/* Card Sub-actions */}
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => handleStartEditNote(report)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 text-2xs font-semibold text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>{report.notes ? 'Edit Note' : '+ Add Note'}</span>
                          </button>

                          <button
                            onClick={() => onCompareReport(report)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 text-2xs font-semibold text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors cursor-pointer"
                            title="Compare this report with another test"
                          >
                            <TrendingUp className="w-3 h-3" />
                            <span>Compare Trends</span>
                          </button>

                          <button
                            onClick={() => handleExportSingleReport(report)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 text-2xs font-semibold text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors cursor-pointer"
                            title="Export single report JSON"
                          >
                            <Download className="w-3 h-3" />
                            <span>Export</span>
                          </button>

                          {isConfirmingDelete ? (
                            <div className="flex items-center space-x-1 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                              <span className="text-3xs font-bold text-rose-700">Delete report?</span>
                              <button
                                onClick={() => {
                                  onDeleteReport(report.id);
                                  setDeleteConfirmId(null);
                                }}
                                className="text-xs font-extrabold text-rose-600 hover:text-rose-800 cursor-pointer px-1"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer px-1"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(report.id)}
                              className="inline-flex items-center space-x-1 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                              title="Delete report from vault"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Photo Zoom Modal */}
      {previewPhotoUrl && (
        <div className="fixed inset-0 z-60 bg-black/90 flex flex-col items-center justify-center p-4">
          <div className="relative max-w-3xl w-full flex flex-col items-center">
            <button
              type="button"
              onClick={() => setPreviewPhotoUrl(null)}
              className="absolute -top-10 right-0 text-white hover:text-teal-300 text-xs font-bold flex items-center space-x-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
              <span>Close Preview</span>
            </button>
            <img
              src={previewPhotoUrl}
              alt="Full Report Document Photo"
              className="max-h-[85vh] w-auto object-contain rounded-lg border border-slate-700 shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
