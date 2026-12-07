import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  Stethoscope, 
  CheckCircle2, 
  Sparkles, 
  UserCheck, 
  Info, 
  ChevronRight,
  HelpCircle,
  Clock,
  Heart
} from 'lucide-react';
import { PatientProfile, SymptomAssessment, Language } from '../types';
import { getTranslation } from '../i18n/translations';

interface SymptomCheckerViewProps {
  patient: PatientProfile;
  language?: Language;
}

export const SymptomCheckerView: React.FC<SymptomCheckerViewProps> = ({ patient, language = 'en' }) => {
  const t = getTranslation(language);
  const [bodyRegion, setBodyRegion] = useState<string>('Chest & Cardiovascular');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['Mild Chest Tightness']);
  const [severity, setSeverity] = useState<number>(4);
  const [duration, setDuration] = useState<string>('1-3 days');
  const [additionalNotes, setAdditionalNotes] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [assessmentResult, setAssessmentResult] = useState<SymptomAssessment | null>(null);

  const bodyRegions = [
    { id: 'Head & Brain', label: 'Head & Brain', icon: '🧠', symptoms: ['Tension Headache', 'Dizziness / Lightheadedness', 'Blurred Vision', 'Sinus Pressure'] },
    { id: 'Chest & Cardiovascular', label: 'Chest & Heart', icon: '🫀', symptoms: ['Mild Chest Tightness', 'Heart Palpitations', 'Shortness of Breath on Exertion', 'Dry Irritant Cough'] },
    { id: 'Abdomen & Digestive', label: 'Abdomen & GI', icon: '🫄', symptoms: ['Acid Reflux / Heartburn', 'Upper Abdominal Bloating', 'Nausea after meals', 'Intermittent Cramping'] },
    { id: 'Musculoskeletal', label: 'Muscles & Joints', icon: '🦴', symptoms: ['Lower Back Ache', 'Knee Joint Stiffness', 'Bilateral Calf Soreness', 'Neck Spasm'] },
    { id: 'Systemic & Energy', label: 'General / Systemic', icon: '⚡', symptoms: ['Chronic Daytime Fatigue', 'Cold Extremities / Chills', 'Sleep Disturbance', 'Unexplained Mild Fever'] },
  ];

  const currentRegionData = bodyRegions.find((r) => r.id === bodyRegion) || bodyRegions[0];

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleRunTriage = async () => {
    if (selectedSymptoms.length === 0) return;
    setIsEvaluating(true);

    try {
      const response = await fetch('/api/symptom-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          bodyRegion,
          severity,
          duration,
          patientContext: patient,
          notes: additionalNotes,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        const assessment: SymptomAssessment = {
          id: `sym-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          symptoms: selectedSymptoms,
          bodyRegion,
          severity,
          duration,
          notes: additionalNotes,
          triageLevel: resData.data.triageLevel,
          possibleCauses: resData.data.possibleCauses || [],
          redFlags: resData.data.redFlags || [],
          recommendedSpecialist: resData.data.recommendedSpecialist || 'Primary Care Physician',
          homeRemedies: resData.data.homeRemedies || [],
        };
        setAssessmentResult(assessment);
      }
    } catch (err) {
      console.error('Triage error:', err);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
          <span>{t.symptomCheckerTitle}</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {t.symptomCheckerSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Symptom Intake Form */}
        <div className="lg:col-span-7 space-y-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          {/* Step 1: Body Region Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5 mb-2">
              <span>{t.selectBodyRegionTitle}</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {bodyRegions.map((region) => (
                <button
                  key={region.id}
                  onClick={() => {
                    setBodyRegion(region.id);
                  }}
                  className={`flex items-center space-x-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    bodyRegion === region.id
                      ? 'bg-teal-50 border-teal-600 text-teal-900 shadow-2xs font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <span className="text-lg">{region.icon}</span>
                  <span className="text-xs">{region.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Symptom Check Chips */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5 mb-2">
              <span>{t.selectSymptomsTitle} ({currentRegionData.label})</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {currentRegionData.symptoms.map((symptom) => {
                const isSelected = selectedSymptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    onClick={() => toggleSymptom(symptom)}
                    className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 border-teal-600 text-white shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {symptom}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Severity Slider (1-10) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.severityTitle}
              </label>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                  severity >= 8
                    ? 'bg-rose-100 text-rose-800'
                    : severity >= 5
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-teal-100 text-teal-800'
                }`}
              >
                Level {severity}/10 ({severity >= 8 ? t.severe : severity >= 5 ? t.moderate : t.mild})
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={severity}
              onChange={(e) => setSeverity(parseInt(e.target.value, 10))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-2xs text-slate-400 mt-1">
              <span>1 - Barely noticeable</span>
              <span>5 - Disrupts daily tasks</span>
              <span>10 - Unbearable emergency</span>
            </div>
          </div>

          {/* Step 4: Duration Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
              {t.durationTitle}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['A few hours', '1-3 days', '1-2 weeks', 'Over a month'].map((dur) => (
                <button
                  key={dur}
                  onClick={() => setDuration(dur)}
                  className={`text-xs py-2 px-2 rounded-lg border font-semibold text-center transition-all cursor-pointer ${
                    duration === dur
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {dur}
                </button>
              ))}
            </div>
          </div>

          {/* Step 5: Additional Context Notes */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
              {t.notesTitle}
            </label>
            <textarea
              rows={2}
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="e.g. Occurs mainly after eating heavy dinners or climbing stairs..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Evaluate Button */}
          <button
            onClick={handleRunTriage}
            disabled={isEvaluating || selectedSymptoms.length === 0}
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            {isEvaluating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>{t.evaluatingTriage}</span>
              </>
            ) : (
              <>
                <Stethoscope className="w-4 h-4" />
                <span>{t.runTriageBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Right 5 Cols: Triage Output Report */}
        <div className="lg:col-span-5 space-y-4">
          {assessmentResult ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-5">
              {/* Triage Level Banner */}
              <div
                className={`p-4 rounded-xl border flex items-center space-x-3 ${
                  assessmentResult.triageLevel === 'Emergency'
                    ? 'bg-rose-100 border-rose-300 text-rose-950'
                    : assessmentResult.triageLevel === 'Urgent (24h)'
                    ? 'bg-amber-100 border-amber-300 text-amber-950'
                    : 'bg-teal-50 border-teal-200 text-teal-950'
                }`}
              >
                <ShieldAlert className="w-6 h-6 shrink-0" />
                <div>
                  <div className="text-2xs font-extrabold uppercase tracking-wider">{t.urgencyLabel}</div>
                  <div className="text-base font-bold">{assessmentResult.triageLevel}</div>
                </div>
              </div>

              {/* Recommended Specialist */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center space-x-3">
                <UserCheck className="w-5 h-5 text-teal-600 shrink-0" />
                <div>
                  <div className="text-2xs text-slate-400 font-semibold uppercase tracking-wider">
                    Recommended Physician
                  </div>
                  <div className="text-xs font-bold text-slate-900">{assessmentResult.recommendedSpecialist}</div>
                </div>
              </div>

              {/* Potential Differential Causes */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {t.possibleCausesTitle}:
                </h4>
                <div className="space-y-2">
                  {assessmentResult.possibleCauses.map((cause, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                        <span>{cause.condition}</span>
                        <span className="text-2xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                          {cause.probability} Probability
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{cause.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Red Flag Symptoms */}
              {assessmentResult.redFlags && assessmentResult.redFlags.length > 0 && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5">
                  <div className="text-xs font-bold text-rose-900 flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Immediate Red Flags to Watch:</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-rose-800 space-y-1 pl-1">
                    {assessmentResult.redFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Home Supportive Care */}
              {assessmentResult.homeRemedies && assessmentResult.homeRemedies.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Supportive Care Measures:
                  </h4>
                  <div className="space-y-1.5">
                    {assessmentResult.homeRemedies.map((rem, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 mt-0.5 shrink-0" />
                        <span>{rem}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400 space-y-2">
              <Stethoscope className="w-8 h-8 mx-auto text-slate-300" />
              <div className="text-xs font-semibold text-slate-600">No active triage report generated yet.</div>
              <p className="text-2xs max-w-xs mx-auto leading-relaxed">
                Select your symptoms on the left and click "Run Clinical Triage Assessment" to generate evidence-based guidance.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
