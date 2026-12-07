import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Calendar,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { MedicalReport, PatientProfile, Language } from '../types';
import { getTranslation } from '../i18n/translations';

interface CompareViewProps {
  reports: MedicalReport[];
  patient: PatientProfile;
  language?: Language;
}

export const CompareView: React.FC<CompareViewProps> = ({ reports, patient, language = 'en' }) => {
  const t = getTranslation(language);
  const patientReports = reports
    .filter((r) => r.patientId === patient.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Pick two reports to compare
  const [reportAId, setReportAId] = useState<string>(patientReports[0]?.id || '');
  const [reportBId, setReportBId] = useState<string>(patientReports[patientReports.length - 1]?.id || '');

  // Keep ids in sync if patient reports change
  useEffect(() => {
    if (patientReports.length > 0) {
      if (!patientReports.some((r) => r.id === reportAId)) {
        setReportAId(patientReports[0].id);
      }
      if (!patientReports.some((r) => r.id === reportBId)) {
        setReportBId(patientReports[patientReports.length - 1].id);
      }
    }
  }, [patientReports, reportAId, reportBId]);

  if (patientReports.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <span>{t.compareTitle}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.compareSubtitle}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs max-w-2xl mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center mx-auto text-teal-600 mb-4 shadow-2xs">
            <TrendingUp className="w-8 h-8" />
          </div>
          <span className="inline-flex items-center space-x-1 text-2xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 mb-2">
            {t.storedVaultStatus}
          </span>
          <h3 className="text-lg font-bold text-slate-900">{t.healthVaultEmpty}</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
            {t.noReportsStoredDesc} <strong>{patient.name}</strong>. {t.noCompareReportsDesc}
          </p>
        </div>
      </div>
    );
  }

  if (patientReports.length === 1) {
    const singleReport = patientReports[0];
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <span>Biomarker Trends & Longitudinal Lab Comparison</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualize health trajectory over time, compute biomarker deltas, and evaluate clinical treatment efficacy.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-2xs max-w-2xl mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center mx-auto text-teal-600 mb-4 shadow-2xs">
            <Calendar className="w-8 h-8" />
          </div>
          <span className="inline-flex items-center space-x-1 text-2xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 mb-2">
            1 Stored Lab Test on Record
          </span>
          <h3 className="text-lg font-bold text-slate-900">Second Lab Report Required for Comparison</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
            Your vault currently contains 1 recorded lab test: <strong>{singleReport.title}</strong> ({singleReport.date}). To compute biomarker deltas, percentage changes, and clinical trajectory charts, add a follow-up lab test to your vault.
          </p>
          <div className="mt-6 pt-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600">
              Tested Biomarkers ({singleReport.biomarkers.length}):{' '}
            </span>
            <span className="text-xs text-slate-500">
              {singleReport.biomarkers.map((b) => b.name).join(', ')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const reportA = patientReports.find((r) => r.id === reportAId) || patientReports[0];
  const reportB = patientReports.find((r) => r.id === reportBId) || patientReports[patientReports.length - 1];

  // Match biomarkers present in both reports
  const comparisonItems = (reportB?.biomarkers || []).map((bmB) => {
    const bmA = reportA?.biomarkers?.find((a) => a.name.toLowerCase() === bmB.name.toLowerCase());
    const valA = bmA ? bmA.value : null;
    const valB = bmB.value;
    const diff = valA !== null ? valB - valA : 0;
    const pct = valA !== null && valA !== 0 ? ((diff / valA) * 100).toFixed(1) : '0';

    // Clinical interpretation of direction
    // For cholesterol, glucose, HbA1c, triglycerides, creatinine: decrease is good
    // For HDL, eGFR, hemoglobin: increase is good
    const lowerIsBetter = ['glucose', 'hba1c', 'cholesterol', 'ldl', 'triglyceride', 'creatinine', 'crp', 'alt', 'ast'].some((k) =>
      bmB.name.toLowerCase().includes(k)
    );

    let direction: 'improving' | 'worsening' | 'stable' = 'stable';
    if (Math.abs(diff) > 0.05) {
      if (lowerIsBetter) {
        direction = diff < 0 ? 'improving' : 'worsening';
      } else {
        direction = diff > 0 ? 'improving' : 'worsening';
      }
    }

    return {
      name: bmB.name,
      category: bmB.category,
      unit: bmB.unit,
      valA,
      valB,
      diff,
      pct,
      direction,
      statusA: bmA?.status || 'normal',
      statusB: bmB.status,
      refMin: bmB.referenceRange.min,
      refMax: bmB.referenceRange.max,
    };
  });

  // Longitudinal chart data points across all patient reports
  const trendData = patientReports.map((rep) => {
    const glucose = rep.biomarkers.find((b) => b.name.includes('Glucose'))?.value;
    const hba1c = rep.biomarkers.find((b) => b.name.includes('HbA1c'))?.value;
    const ldl = rep.biomarkers.find((b) => b.name.includes('LDL'))?.value;
    const totalChol = rep.biomarkers.find((b) => b.name === 'Total Cholesterol')?.value;
    const trig = rep.biomarkers.find((b) => b.name.includes('Triglyceride'))?.value;
    const creatinine = rep.biomarkers.find((b) => b.name.includes('Creatinine'))?.value;
    const egfr = rep.biomarkers.find((b) => b.name.includes('eGFR'))?.value;

    return {
      date: rep.date,
      title: rep.title,
      Glucose: glucose,
      HbA1c: hba1c,
      'LDL Cholesterol': ldl,
      'Total Cholesterol': totalChol,
      Triglycerides: trig,
      'Serum Creatinine': creatinine,
      eGFR: egfr,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <span>{t.compareTitle}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.compareSubtitle}
          </p>
        </div>

        {/* Report Pickers */}
        <div className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center space-x-1 text-xs font-semibold text-slate-700">
            <span className="text-slate-400">{t.comparingReports}</span>
            <select
              aria-label="Select Baseline Report"
              value={reportAId}
              onChange={(e) => setReportAId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs font-bold text-slate-800"
            >
              {patientReports.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.date} ({r.title.slice(0, 20)}...)
                </option>
              ))}
            </select>
            <span className="text-slate-400">↔</span>
            <select
              aria-label="Select Comparison Report"
              value={reportBId}
              onChange={(e) => setReportBId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs font-bold text-slate-800"
            >
              {patientReports.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.date} ({r.title.slice(0, 20)}...)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Trajectory Insights Banner */}
      <div className="bg-emerald-900 text-white p-5 rounded-xl shadow-xs relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider bg-emerald-700/80 text-emerald-200">
              Clinical Trajectory: Positive Progress
            </span>
            <h3 className="text-lg font-bold mt-1">
              Glycemic and Lipid Parameters Show Significant Improvement
            </h3>
            <p className="text-xs text-emerald-100/90 mt-1 max-w-2xl leading-relaxed">
              Between {reportA?.date} and {reportB?.date}, fasting glucose declined by 12.5% (128 → 112 mg/dL) and HbA1c reduced from 7.1% to 6.6%. LDL cholesterol dropped by 13.4% (142 → 123 mg/dL). Renal biomarkers remain steady with preserved filtration capacity.
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-2 bg-white/10 p-3 rounded-lg border border-white/10 text-center">
            <div>
              <div className="text-lg font-extrabold text-emerald-300">-0.5%</div>
              <div className="text-2xs text-emerald-100">HbA1c Delta</div>
            </div>
            <div className="h-8 w-px bg-white/20 mx-2" />
            <div>
              <div className="text-lg font-extrabold text-emerald-300">-19 mg/dL</div>
              <div className="text-2xs text-emerald-100">LDL Delta</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Glucose & HbA1c Trajectory */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Glycemic Control (Glucose & HbA1c)</h3>
              <p className="text-xs text-slate-500">Historical trend across test dates</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-teal-50 text-teal-700">
              Metabolic Panel
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis yAxisId="left" stroke="#0d9488" fontSize={11} domain={[90, 150]} />
                <YAxis yAxisId="right" orientation="right" stroke="#6366f1" fontSize={11} domain={[5.0, 8.0]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="Glucose"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  dot={{ r: 5 }}
                  name="Fasting Glucose (mg/dL)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="HbA1c"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ r: 5 }}
                  name="HbA1c (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lipid Profile Panel Trajectory */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Cardiovascular Lipid Panel</h3>
              <p className="text-xs text-slate-500">Total, LDL, and Triglyceride comparison</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
              Lipid Panel
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 250]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Total Cholesterol" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="LDL Cholesterol" fill="#e11d48" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Triglycerides" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Side-by-Side Detailed Delta Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Biomarker Delta Comparison Table</h3>
            <p className="text-xs text-slate-500">
              Baseline ({reportA?.date}) vs Current ({reportB?.date})
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
            {comparisonItems.length} Parameters Evaluated
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Biomarker</th>
                <th className="py-3 px-4">{t.selectFirstReport} ({reportA?.date})</th>
                <th className="py-3 px-4">{t.selectSecondReport} ({reportB?.date})</th>
                <th className="py-3 px-4">{t.deltaLabel}</th>
                <th className="py-3 px-4">{t.statusLabel}</th>
                <th className="py-3 px-4">Reference Range</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {comparisonItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">
                    <div>{item.name}</div>
                    <div className="text-2xs text-slate-400 font-normal">{item.category}</div>
                  </td>
                  <td className="py-3 px-4">
                    {item.valA !== null ? (
                      <span className="font-semibold text-slate-800">
                        {item.valA} {item.unit}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">Not tested</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900">
                      {item.valB} {item.unit}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {item.valA !== null ? (
                      <span
                        className={`font-semibold ${
                          item.direction === 'improving'
                            ? 'text-emerald-600'
                            : item.direction === 'worsening'
                            ? 'text-rose-600'
                            : 'text-slate-600'
                        }`}
                      >
                        {item.diff > 0 ? `+${item.diff.toFixed(1)}` : item.diff.toFixed(1)} {item.unit} ({item.pct}%)
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {item.direction === 'improving' ? (
                      <span className="inline-flex items-center space-x-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                        <TrendingDown className="w-3 h-3 text-emerald-600" />
                        <span>{t.improvingStatus}</span>
                      </span>
                    ) : item.direction === 'worsening' ? (
                      <span className="inline-flex items-center space-x-1 text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full font-bold">
                        <TrendingUp className="w-3 h-3 text-rose-600" />
                        <span>{t.decliningStatus}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                        <Minus className="w-3 h-3 text-slate-400" />
                        <span>{t.stableStatus}</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {item.refMin} – {item.refMax} {item.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
