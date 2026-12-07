import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  CheckCircle2, 
  Pill, 
  Apple, 
  Activity, 
  AlertTriangle, 
  RefreshCw, 
  ArrowRight, 
  Heart,
  Droplet,
  Zap,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { PatientProfile, MedicalReport, Medication, Language } from '../types';
import { getTranslation } from '../i18n/translations';

export interface HealthTip {
  id: string;
  category: 'nutrition' | 'medication' | 'lifestyle' | 'clinical';
  title: string;
  description: string;
  actionLabel?: string;
  actionTab?: string;
  trigger: {
    type: 'biomarker' | 'medication' | 'synergy' | 'general';
    label: string;
    detail?: string;
  };
  priority: 'high' | 'medium' | 'routine';
}

interface PersonalizedHealthTipsProps {
  patient: PatientProfile;
  latestReport: MedicalReport | null;
  medications: Medication[];
  language?: Language;
  onNavigate: (tab: string) => void;
}

export const PersonalizedHealthTips: React.FC<PersonalizedHealthTipsProps> = ({
  patient,
  latestReport,
  medications,
  language = 'en',
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'nutrition' | 'medication' | 'lifestyle' | 'clinical'>('all');
  const [refreshKey, setRefreshKey] = useState<number>(0);
  
  // Persist completed tip IDs for today in localStorage
  const todayDateStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const storageKey = `curamate_completed_tips_${patient.id}_${todayDateStr}`;

  const [completedTipIds, setCompletedTipIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleTipComplete = (tipId: string) => {
    setCompletedTipIds((prev) => {
      const next = prev.includes(tipId) ? prev.filter((id) => id !== tipId) : [...prev, tipId];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch (err) {
        console.warn('Could not persist completed tip:', err);
      }
      return next;
    });
  };

  // Generate personalized tips synthesizing Active Report + Tracked Medications
  const generatedTips = useMemo(() => {
    // If patient has no reports and no tracked medications, keep tips empty
    if (!latestReport && medications.length === 0) {
      return [];
    }

    const tips: HealthTip[] = [];

    // Extract report findings
    const abnormalBiomarkers = (latestReport?.biomarkers || []).filter(
      (b) => b.status === 'high' || b.status === 'low' || b.status === 'critical'
    );

    const glucoseBiomarker = latestReport?.biomarkers?.find((b) =>
      b.name.toLowerCase().includes('glucose')
    );
    const hba1cBiomarker = latestReport?.biomarkers?.find((b) =>
      b.name.toLowerCase().includes('hba1c')
    );
    const ldlBiomarker = latestReport?.biomarkers?.find((b) =>
      b.name.toLowerCase().includes('ldl')
    );
    const bpBiomarker = latestReport?.biomarkers?.find((b) =>
      b.name.toLowerCase().includes('blood pressure') || b.name.toLowerCase().includes('systolic')
    );
    const altBiomarker = latestReport?.biomarkers?.find((b) =>
      b.name.toLowerCase().includes('alt') || b.name.toLowerCase().includes('sgpt')
    );
    const creatinineBiomarker = latestReport?.biomarkers?.find((b) =>
      b.name.toLowerCase().includes('creatinine') || b.name.toLowerCase().includes('egfr')
    );

    // Identify medication classes
    const medNames = medications.map((m) => m.name.toLowerCase());
    const hasMetformin = medNames.some((n) => n.includes('metformin') || n.includes('glucophage'));
    const hasStatin = medNames.some((n) => n.includes('statin') || n.includes('lipitor') || n.includes('crestor'));
    const hasBpMed = medNames.some(
      (n) => n.includes('pril') || n.includes('sartan') || n.includes('dipine') || n.includes('thiazide') || n.includes('metoprolol')
    );
    const hasThyroid = medNames.some((n) => n.includes('thyroxine') || n.includes('synthroid'));
    const hasAspirin = medNames.some((n) => n.includes('aspirin') || n.includes('ecotrin'));
    const hasGerd = medNames.some((n) => n.includes('prazole') || n.includes('zantac') || n.includes('famotidine'));

    // --- 1. CLINICAL SYNERGY TIPS (Combining Active Report & Tracked Medications) ---
    if (hasMetformin && ((glucoseBiomarker && glucoseBiomarker.value > 100) || (hba1cBiomarker && hba1cBiomarker.value > 6.0))) {
      tips.push({
        id: 'synergy-metformin-glucose',
        category: 'nutrition',
        title: 'Post-Meal Walking & Metformin Synergy',
        description:
          'Metformin diminishes liver glucose generation. Pair your evening dose with a gentle 15-minute walk after dinner: this stimulates muscle GLUT4 receptors to absorb circulating sugar without extra insulin, directly enhancing your HbA1c trajectory.',
        actionLabel: 'View Diet & Glycemic Plan',
        actionTab: 'diet',
        trigger: {
          type: 'synergy',
          label: 'Metformin + Elevated Fasting Glucose / HbA1c',
          detail: `Glucose: ${glucoseBiomarker ? glucoseBiomarker.value + ' ' + glucoseBiomarker.unit : 'Flagged'}`,
        },
        priority: 'high',
      });
    }

    if (hasStatin && ldlBiomarker && (ldlBiomarker.status === 'high' || ldlBiomarker.value > 100)) {
      tips.push({
        id: 'synergy-statin-ldl',
        category: 'nutrition',
        title: 'Soluble Fiber Pairing for Statin Optimization',
        description:
          'While your statin inhibits cholesterol synthesis in hepatocytes, dietary soluble fiber (oat beta-glucan, ground flaxseed, and legumes) binds bile acids in the gut to flush excess sterols out. Aim for 7–10g of soluble fiber with breakfast.',
        actionLabel: 'Explore Lipid-Lowering Foods',
        actionTab: 'diet',
        trigger: {
          type: 'synergy',
          label: 'Statin Therapy + Elevated LDL Cholesterol',
          detail: `LDL: ${ldlBiomarker.value} ${ldlBiomarker.unit}`,
        },
        priority: 'high',
      });
    }

    if (hasBpMed && bpBiomarker) {
      tips.push({
        id: 'synergy-bp-med-sodium',
        category: 'lifestyle',
        title: 'Antihypertensive Sodium-Potassium Balance',
        description:
          'Antihypertensive medications work in concert with cellular electrolytes. Keep table sodium under 2,000 mg today and choose potassium-dense leafy greens (spinach, arugula) to optimize vasodilation and avoid morning BP spikes.',
        actionLabel: 'Check Blood Pressure Trends',
        actionTab: 'compare',
        trigger: {
          type: 'synergy',
          label: 'Antihypertensive Regimen + Blood Pressure',
          detail: `Recent reading: ${bpBiomarker.value} ${bpBiomarker.unit}`,
        },
        priority: 'medium',
      });
    }

    // --- 2. ACTIVE REPORT / BIOMARKER TIPS ---
    if (glucoseBiomarker && glucoseBiomarker.status !== 'normal') {
      tips.push({
        id: 'report-glucose-sequencing',
        category: 'nutrition',
        title: 'Meal Food Sequencing for Glucose Stability',
        description:
          'Eat fiber and proteins before carbohydrates in your meals. Starting lunch with raw greens or steamed veggies coats the gastrointestinal tract and blunts post-prandial glucose absorption by up to 35%.',
        actionLabel: 'Ask AI Nutritionist',
        actionTab: 'chat',
        trigger: {
          type: 'biomarker',
          label: 'Active Lab Biomarker',
          detail: `Fasting Blood Glucose: ${glucoseBiomarker.value} ${glucoseBiomarker.unit} (${glucoseBiomarker.status.toUpperCase()})`,
        },
        priority: 'high',
      });
    }

    if (ldlBiomarker && ldlBiomarker.status !== 'normal') {
      tips.push({
        id: 'report-ldl-fat-swap',
        category: 'nutrition',
        title: 'Swap Saturated Fats for Extra Virgin Olive Oil',
        description:
          'To help bring your LDL into the optimal target range (< 100 mg/dL), substitute butter, palm oil, and heavy dairy with polyphenolic extra virgin olive oil, walnuts, and avocado today.',
        actionLabel: 'Review Lab Breakdown',
        actionTab: 'reports',
        trigger: {
          type: 'biomarker',
          label: 'Active Lab Biomarker',
          detail: `LDL Cholesterol: ${ldlBiomarker.value} ${ldlBiomarker.unit} (${ldlBiomarker.status.toUpperCase()})`,
        },
        priority: 'high',
      });
    }

    if (altBiomarker && altBiomarker.status !== 'normal') {
      tips.push({
        id: 'report-alt-liver-hydration',
        category: 'clinical',
        title: 'Hepatic Enzyme Support & Hydration',
        description:
          'Your active panel noted elevated hepatic transaminases (ALT). Ensure at least 2.5L of clean water intake today, avoid alcoholic beverages, and refrain from unnecessary over-the-counter NSAIDs (like ibuprofen) to spare liver metabolic load.',
        actionLabel: 'Symptom & Triage Check',
        actionTab: 'symptoms',
        trigger: {
          type: 'biomarker',
          label: 'Active Lab Biomarker',
          detail: `ALT: ${altBiomarker.value} ${altBiomarker.unit} (${altBiomarker.status.toUpperCase()})`,
        },
        priority: 'high',
      });
    }

    if (creatinineBiomarker && creatinineBiomarker.status !== 'normal') {
      tips.push({
        id: 'report-renal-perfusion',
        category: 'clinical',
        title: 'Renal Clearance & Fluid Scheduling',
        description:
          'Maintain steady fluid intake throughout the daylight hours to preserve optimal glomerular filtration rate (GFR). Avoid dehydration before afternoon exercise.',
        actionLabel: 'Ask CuraMate Clinical AI',
        actionTab: 'chat',
        trigger: {
          type: 'biomarker',
          label: 'Active Lab Biomarker',
          detail: `Renal Parameter: ${creatinineBiomarker.value} ${creatinineBiomarker.unit}`,
        },
        priority: 'high',
      });
    }

    // --- 3. TRACKED MEDICATION PROTOCOL & SAFETY TIPS ---
    if (hasMetformin) {
      tips.push({
        id: 'med-metformin-timing',
        category: 'medication',
        title: 'Metformin Meal-Timing Best Practice',
        description:
          'Always consume Metformin midway through or at the very end of your largest meal. This buffers the stomach lining and virtually eliminates transient nausea or gastrointestinal sensitivity.',
        actionLabel: 'Open Medication Cabinet',
        actionTab: 'medications',
        trigger: {
          type: 'medication',
          label: 'Tracked Prescription',
          detail: 'Metformin Oral Dose',
        },
        priority: 'medium',
      });
    }

    if (hasStatin) {
      tips.push({
        id: 'med-statin-evening',
        category: 'medication',
        title: 'Evening Statin Dosing Window',
        description:
          'HMG-CoA reductase (the enzyme your statin modulates) reaches peak activity during sleep. Taking your statin between 8:00 PM and 10:00 PM provides peak therapeutic bio-availability.',
        actionLabel: 'Log Medication Adherence',
        actionTab: 'medications',
        trigger: {
          type: 'medication',
          label: 'Tracked Prescription',
          detail: 'Statin Lipid Regimen',
        },
        priority: 'medium',
      });
    }

    if (hasThyroid) {
      tips.push({
        id: 'med-thyroid-fasting',
        category: 'medication',
        title: 'Empty Stomach Protocol for Thyroid Hormone',
        description:
          'Take your Levothyroxine first thing in the morning with a full glass of water. Wait at least 45 minutes before coffee or breakfast, and separate from calcium or multivitamin tablets by at least 4 hours.',
        actionLabel: 'View Medication Details',
        actionTab: 'medications',
        trigger: {
          type: 'medication',
          label: 'Tracked Prescription',
          detail: 'Levothyroxine',
        },
        priority: 'high',
      });
    }

    if (hasAspirin) {
      tips.push({
        id: 'med-aspirin-gastric',
        category: 'medication',
        title: 'Gastric Protection with Antiplatelet Aspirin',
        description:
          'Always take low-dose aspirin with food or milk to safeguard the gastric barrier, and never take on an empty stomach right before bed.',
        actionLabel: 'Check Drug Interactions',
        actionTab: 'medications',
        trigger: {
          type: 'medication',
          label: 'Tracked Prescription',
          detail: 'Aspirin Therapy',
        },
        priority: 'routine',
      });
    }

    if (hasGerd) {
      tips.push({
        id: 'med-ppi-timing',
        category: 'medication',
        title: 'Proton Pump Inhibitor Activation Window',
        description:
          'Take your acid reflux medication 30 minutes before your first meal of the day so that active proton pumps are present when the medication enters circulation.',
        actionLabel: 'View Schedule',
        actionTab: 'medications',
        trigger: {
          type: 'medication',
          label: 'Tracked Prescription',
          detail: 'PPI Reflux Therapy',
        },
        priority: 'routine',
      });
    }

    // Generic tracked medication adherence tip if patient has other meds
    if (medications.length > 0 && !hasMetformin && !hasStatin && !hasThyroid) {
      const firstMed = medications[0];
      tips.push({
        id: 'med-general-adherence',
        category: 'medication',
        title: `Consistent Dosing Window for ${firstMed.name}`,
        description:
          `Taking ${firstMed.name} (${firstMed.dosage}) consistently at ${firstMed.timing} stabilizes steady-state drug concentration and avoids pharmacokinetic dips.`,
        actionLabel: 'Log Dose',
        actionTab: 'medications',
        trigger: {
          type: 'medication',
          label: 'Tracked Prescription',
          detail: `${firstMed.name} • ${firstMed.dosage}`,
        },
        priority: 'routine',
      });
    }

    // --- 4. GENERAL LIFESTYLE & CIRCADIAN TIPS (Rooted in Patient Profile) ---
    tips.push({
      id: 'lifestyle-circadian-hydration',
      category: 'lifestyle',
      title: 'Circadian Metabolic Rehydration',
      description:
        `Start your morning with 500 mL of room-temperature water. Night-time fluid loss causes mild hemoconcentration that can falsely elevate lab concentrations like blood glucose and hematocrit.`,
      actionLabel: 'View Diet & Water Targets',
      actionTab: 'diet',
      trigger: {
        type: 'general',
        label: 'Clinical Daily Baseline',
        detail: `${patient.age}y ${patient.gender} • Hydration Target ~2.4L`,
      },
      priority: 'routine',
    });

    tips.push({
      id: 'lifestyle-zone2-cardio',
      category: 'lifestyle',
      title: 'Metabolic Zone 2 Activity for Mitochondrial Health',
      description:
        'Engage in 20–30 minutes of low-intensity continuous exercise (brisk walking, cycling where you can maintain a conversation) to bolster cellular mitochondrial density and insulin sensitivity.',
      actionLabel: 'Ask AI Workout Suggestions',
      actionTab: 'chat',
      trigger: {
        type: 'general',
        label: 'Cardiometabolic Fitness',
        detail: patient.chronicConditions.join(', ') || 'General Wellness',
      },
      priority: 'routine',
    });

    // If Health Vault is completely empty (no report and no medications)
    if (!latestReport && medications.length === 0) {
      tips.unshift({
        id: 'vault-empty-onboarding',
        category: 'clinical',
        title: 'Unlock Personalized Biomarker Intelligence',
        description:
          'Your health vault is initialized clean. Upload a lab PDF or scan a blood report to automatically generate deeply personalized dietary, pharmaceutical, and lifestyle guidance calibrated to your exact biology.',
        actionLabel: 'Record First Lab Report',
        actionTab: 'reports',
        trigger: {
          type: 'general',
          label: 'Vault Initialization',
          detail: 'Ready for baseline health profile',
        },
        priority: 'high',
      });
    }

    // Sort tips by priority: high -> medium -> routine
    const priorityWeight = { high: 3, medium: 2, routine: 1 };
    tips.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

    return tips;
  }, [patient, latestReport, medications, refreshKey]);

  // Filtered tips based on category
  const filteredTips = useMemo(() => {
    if (selectedCategory === 'all') return generatedTips;
    return generatedTips.filter((t) => t.category === selectedCategory);
  }, [generatedTips, selectedCategory]);

  const completedCount = completedTipIds.filter((id) =>
    generatedTips.some((t) => t.id === id)
  ).length;

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  const t = getTranslation(language);

  // Helper category badges
  const categoryConfig: Record<
    HealthTip['category'],
    { label: string; icon: React.ReactNode; bg: string; text: string; border: string }
  > = {
    nutrition: {
      label: t.nutritionAndDiet,
      icon: <Apple className="w-3.5 h-3.5" />,
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
    },
    medication: {
      label: t.medicationProtocol,
      icon: <Pill className="w-3.5 h-3.5" />,
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      border: 'border-indigo-200',
    },
    lifestyle: {
      label: t.lifestyleAndHabit,
      icon: <Activity className="w-3.5 h-3.5" />,
      bg: 'bg-cyan-50',
      text: 'text-cyan-700',
      border: 'border-cyan-200',
    },
    clinical: {
      label: t.clinicalCaution,
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
    },
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs relative overflow-hidden">
      {/* Decorative subtle background mesh */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-teal-500/5 via-cyan-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 relative z-10">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/20 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {t.dailyPersonalizedTips}
              </h2>
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-2xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                <Calendar className="w-3 h-3 text-teal-600" />
                <span>{t.todaysSynthesis}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Derived in real time from{' '}
              <strong className="text-slate-700">
                {latestReport ? latestReport.title : 'Active Health Profile'}
              </strong>{' '}
              and{' '}
              <strong className="text-slate-700">
                {medications.length} tracked medication{medications.length === 1 ? '' : 's'}
              </strong>
            </p>
          </div>
        </div>

        {/* Right Action: Daily Progress & Refresh */}
        <div className="flex items-center space-x-3 self-end sm:self-center">
          {generatedTips.length > 0 && (
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <div className="text-right">
                <div className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t.dailyProgress}
                </div>
                <div className="text-xs font-bold text-slate-800">
                  {completedCount} of {generatedTips.length} {t.completedLabel}
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center relative overflow-hidden">
                <div
                  className="absolute inset-0 bg-teal-600 transition-all duration-500"
                  style={{
                    height: `${(completedCount / Math.max(generatedTips.length, 1)) * 100}%`,
                    top: 'auto',
                    bottom: 0,
                  }}
                />
                <span className="relative z-10 text-2xs font-bold text-slate-700">
                  {Math.round((completedCount / Math.max(generatedTips.length, 1)) * 100)}%
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh Health Tips"
            className="p-2 text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center space-x-1.5 overflow-x-auto py-3 border-b border-slate-100 scrollbar-none text-xs font-medium">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white font-bold shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {t.allTips} ({generatedTips.length})
        </button>

        <button
          type="button"
          onClick={() => setSelectedCategory('nutrition')}
          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'nutrition'
              ? 'bg-emerald-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Apple className="w-3.5 h-3.5" />
          <span>{t.nutritionAndDiet}</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedCategory('medication')}
          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'medication'
              ? 'bg-indigo-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Pill className="w-3.5 h-3.5" />
          <span>{t.medicationProtocol}</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedCategory('lifestyle')}
          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'lifestyle'
              ? 'bg-cyan-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{t.lifestyleAndHabit}</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedCategory('clinical')}
          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'clinical'
              ? 'bg-amber-600 text-white font-bold shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t.clinicalCaution}</span>
        </button>
      </div>

      {/* Grid of Tip Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-4">
        {filteredTips.map((tip) => {
          const isDone = completedTipIds.includes(tip.id);
          const cat = categoryConfig[tip.category];

          return (
            <div
              key={tip.id}
              className={`rounded-xl border p-4 transition-all flex flex-col justify-between relative ${
                isDone
                  ? 'bg-slate-50/80 border-slate-200 opacity-80'
                  : 'bg-white border-slate-200 hover:border-teal-300 hover:shadow-sm'
              }`}
            >
              <div>
                {/* Top Badge Strip & Complete Checkbox */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-2xs font-bold border ${cat.bg} ${cat.text} ${cat.border}`}
                  >
                    {cat.icon}
                    <span>{cat.label}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleTipComplete(tip.id)}
                    className={`inline-flex items-center space-x-1 text-2xs font-semibold px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200'
                    }`}
                    title={isDone ? 'Mark as incomplete' : 'Mark as completed for today'}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isDone ? 'text-emerald-600' : 'text-slate-400'}`}
                    />
                    <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                  </button>
                </div>

                {/* Tip Title */}
                <h3
                  className={`text-sm font-bold text-slate-900 leading-snug ${
                    isDone ? 'line-through text-slate-500' : ''
                  }`}
                >
                  {tip.title}
                </h3>

                {/* Tip Description */}
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {tip.description}
                </p>
              </div>

              {/* Bottom Triggers & Action Link */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-2">
                {/* Trigger Pill */}
                <div className="flex items-center space-x-1 text-2xs text-slate-500">
                  <Zap className="w-3 h-3 text-amber-500 shrink-0" />
                  <span className="truncate">
                    <strong className="text-slate-700 font-semibold">{tip.trigger.label}</strong>
                    {tip.trigger.detail && ` • ${tip.trigger.detail}`}
                  </span>
                </div>

                {/* Action Link */}
                {tip.actionLabel && tip.actionTab && (
                  <button
                    type="button"
                    onClick={() => onNavigate(tip.actionTab!)}
                    className="w-full inline-flex items-center justify-between text-xs font-semibold text-teal-700 hover:text-teal-800 bg-teal-50/70 hover:bg-teal-50 px-2.5 py-1.5 rounded-lg border border-teal-100 transition-colors cursor-pointer group"
                  >
                    <span>{tip.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredTips.length === 0 && (
        <div className="py-8 text-center text-slate-500">
          <Lightbulb className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-700">
            {!latestReport && medications.length === 0
              ? 'No Personalized Health Tips Available Yet'
              : 'No tips found in this category.'}
          </p>
          {!latestReport && medications.length === 0 && (
            <p className="text-2xs text-slate-400 mt-1 max-w-md mx-auto">
              Upload a medical report or add medications for {patient.name} to generate daily personalized health tips.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
