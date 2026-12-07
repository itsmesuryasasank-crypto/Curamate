import React, { useState } from 'react';
import { 
  Pill, 
  AlertTriangle, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Calendar, 
  AlertCircle,
  RefreshCw,
  Search,
  ExternalLink,
  ShieldAlert,
  Bell,
  BellOff,
  BellRing,
  Volume2
} from 'lucide-react';
import { Medication, DrugInteraction, PatientProfile, Language } from '../types';
import { getTranslation } from '../i18n/translations';
import { DRUG_INTERACTIONS_DB } from '../data/medicalReferenceData';
import { 
  formatTime12Hour, 
  getDefaultReminderTime, 
  alarmAudioService 
} from '../services/alarmAudioService';

interface MedicationsViewProps {
  medications: Medication[];
  onToggleAdherence: (medId: string) => void;
  onAddMedication: (med: Medication) => void;
  onUpdateMedication?: (medId: string, updates: Partial<Medication>) => void;
  onTriggerTestAlarm?: (med: Medication) => void;
  patient: PatientProfile;
  language?: Language;
}

export const MedicationsView: React.FC<MedicationsViewProps> = ({
  medications,
  onToggleAdherence,
  onAddMedication,
  onUpdateMedication,
  onTriggerTestAlarm,
  patient,
  language = 'en',
}) => {
  const t = getTranslation(language);

  const [showAddModal, setShowAddModal] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');

  // Drug checker test state
  const [checkDrugA, setCheckDrugA] = useState<string>('Aspirin');
  const [checkDrugB, setCheckDrugB] = useState<string>('Warfarin');

  // Add Med Form
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedFrequency, setNewMedFrequency] = useState('Once Daily');
  const [newMedTiming, setNewMedTiming] = useState<'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'With Meals'>('Morning');
  const [newMedReminderTime, setNewMedReminderTime] = useState<string>('08:00');
  const [newMedAlarmEnabled, setNewMedAlarmEnabled] = useState<boolean>(true);
  const [newMedPurpose, setNewMedPurpose] = useState('');
  const [newMedPills, setNewMedPills] = useState('30');

  const todayStr = '2026-09-04';

  const handleTimingChange = (timingVal: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'With Meals') => {
    setNewMedTiming(timingVal);
    // Auto-suggest optimal reminder time
    setNewMedReminderTime(getDefaultReminderTime(timingVal));
  };

  // Filtered meds
  const filteredMeds = medications.filter(
    (m) =>
      m.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      m.purpose.toLowerCase().includes(filterQuery.toLowerCase())
  );

  // Cross-check all active patient medications for pairwise conflicts
  const activeConflicts: { medA: string; medB: string; interaction: DrugInteraction }[] = [];
  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      const nameA = medications[i].name.toLowerCase();
      const nameB = medications[j].name.toLowerCase();

      const found = DRUG_INTERACTIONS_DB.find((item) => {
        const itemA = item.drugA.toLowerCase();
        const itemB = item.drugB.toLowerCase();
        return (
          (nameA.includes(itemA) && nameB.includes(itemB)) ||
          (nameA.includes(itemB) && nameB.includes(itemA))
        );
      });

      if (found) {
        activeConflicts.push({
          medA: medications[i].name,
          medB: medications[j].name,
          interaction: found,
        });
      }
    }
  }

  // Interactive single pair check result
  const singleCheckResult = DRUG_INTERACTIONS_DB.find((item) => {
    const itemA = item.drugA.toLowerCase();
    const itemB = item.drugB.toLowerCase();
    const a = checkDrugA.toLowerCase();
    const b = checkDrugB.toLowerCase();
    return (
      (a.includes(itemA) && b.includes(itemB)) ||
      (a.includes(itemB) && b.includes(itemA))
    );
  });

  const handleCreateMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim() || !newMedDosage.trim()) return;

    const newMed: Medication = {
      id: `med-${Date.now()}`,
      patientId: patient.id,
      name: newMedName,
      dosage: newMedDosage,
      frequency: newMedFrequency,
      timing: newMedTiming,
      reminderTime: newMedReminderTime || getDefaultReminderTime(newMedTiming),
      alarmEnabled: newMedAlarmEnabled,
      purpose: newMedPurpose || 'Prescribed therapy',
      prescribedBy: 'Primary Physician',
      startDate: new Date().toISOString().split('T')[0],
      remainingPills: parseInt(newMedPills, 10) || 30,
      refillThreshold: 7,
      adherenceLogs: [{ date: todayStr, taken: true }],
    };

    onAddMedication(newMed);
    setShowAddModal(false);
    setNewMedName('');
    setNewMedDosage('');
    setNewMedPurpose('');
    setNewMedReminderTime('08:00');
    setNewMedAlarmEnabled(true);
  };

  const commonDrugList = [
    'Aspirin',
    'Warfarin',
    'Lisinopril',
    'Potassium Supplements',
    'Atorvastatin',
    'Grapefruit Juice',
    'Metformin',
    'Iodinated Radiographic Contrast Agents',
    'Ibuprofen',
    'Levothyroxine',
    'Calcium Carbonate',
    'Alcohol',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <span>{t.medicationsTitle}</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
              {medications.length} {t.medications}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.medicationsSubtitle}
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={() => alarmAudioService.playSingleChimeTest()}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
            title="Play sample chime alarm sound"
          >
            <Volume2 className="w-3.5 h-3.5 text-teal-600" />
            <span>{t.testAlarmBtn}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addMedicationBtn}</span>
          </button>
        </div>
      </div>

      {/* Active Conflict Warning Alert (if any) */}
      {activeConflicts.length > 0 ? (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4.5 text-amber-900">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div className="space-y-2">
              <h3 className="text-sm font-bold">
                Clinical Precaution: {activeConflicts.length} Potential Interaction Detected in Current Regimen
              </h3>
              {activeConflicts.map((c, idx) => (
                <div key={idx} className="text-xs bg-white/70 p-3 rounded-lg border border-amber-200/80 space-y-1">
                  <div className="font-bold text-amber-950 flex items-center space-x-2">
                    <span>{c.medA}</span>
                    <span className="text-slate-400">↔</span>
                    <span>{c.medB}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-2xs font-extrabold uppercase">
                      {c.interaction.severity}
                    </span>
                  </div>
                  <p className="text-slate-700">{c.interaction.description}</p>
                  <p className="text-2xs font-semibold text-amber-900">Action: {c.interaction.actionRequired}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center space-x-2.5 text-emerald-800 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>No Major Drug-Drug Conflicts</strong> detected among your current {medications.length} active prescriptions.
          </span>
        </div>
      )}

      {/* Main Grid: Active Medication Cabinet + Interactive Interaction Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Medication Cabinet */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Pill className="w-4 h-4 text-teal-600" />
                <h3 className="text-sm font-bold text-slate-900">{t.activeMedsTitle}</h3>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t.searchMedsPlaceholder}
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-hidden w-48"
                />
              </div>
            </div>

            {filteredMeds.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
                  <Pill className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800">{t.noPrescriptionsInVault}</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  {filterQuery
                    ? `No medications matching "${filterQuery}".`
                    : `No active medications stored for ${patient.name}. Click below to add a new prescription.`}
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="mt-4 inline-flex items-center space-x-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addMedicationBtn}</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-2">
                {filteredMeds.map((med) => {
                  const isTaken = med.adherenceLogs.some((l) => l.date === todayStr && l.taken);
                  const isLowSupply = med.remainingPills <= med.refillThreshold;
                  const currentReminderTime = med.reminderTime || getDefaultReminderTime(med.timing);
                  const isAlarmActive = med.alarmEnabled !== false;

                  return (
                    <div key={med.id} className="py-4.5 space-y-3">
                      {/* Top Row: Name, Dosage, Timing, Adherence */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">{med.name}</span>
                            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                              {med.dosage}
                            </span>
                            <span className="text-2xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200/60">
                              {med.timing}
                            </span>
                            {isAlarmActive ? (
                              <span className="inline-flex items-center space-x-1 text-2xs font-bold text-teal-700 bg-teal-50/80 px-2 py-0.5 rounded-full border border-teal-200">
                                <Bell className="w-3 h-3 text-teal-600" />
                                <span>Alarm: {formatTime12Hour(currentReminderTime)}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 text-2xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                <BellOff className="w-3 h-3 text-slate-400" />
                                <span>Alarm Muted</span>
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-slate-600 max-w-xl leading-relaxed">{med.purpose}</p>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-slate-400">
                            <span>Freq: {med.frequency}</span>
                            <span>•</span>
                            <span>Dr: {med.prescribedBy || 'Physician'}</span>
                            <span>•</span>
                            <span className={isLowSupply ? 'text-rose-600 font-bold flex items-center space-x-1' : ''}>
                              {isLowSupply && <AlertCircle className="w-3 h-3 text-rose-600" />}
                              <span>{med.remainingPills} pills left</span>
                              {isLowSupply && <span>(Refill Needed)</span>}
                            </span>
                          </div>
                        </div>

                        {/* Today's Taken Toggle */}
                        <button
                          onClick={() => onToggleAdherence(med.id)}
                          className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                            isTaken
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300'
                              : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800 border border-slate-200'
                          }`}
                        >
                          <CheckCircle2 className={`w-4 h-4 ${isTaken ? 'text-emerald-700' : 'text-slate-400'}`} />
                          <span>{isTaken ? 'Taken Today' : 'Mark as Taken'}</span>
                        </button>
                      </div>

                      {/* Bottom Row: Alarm Setting & Time Configuration Bar */}
                      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="text-2xs font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
                            <Clock className="w-3 h-3 text-teal-600" />
                            <span>Reminder Time:</span>
                          </label>
                          <input
                            type="time"
                            value={currentReminderTime}
                            onChange={(e) => {
                              onUpdateMedication?.(med.id, { reminderTime: e.target.value });
                            }}
                            aria-label={`Reminder time for ${med.name}`}
                            className="bg-white px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-teal-500 cursor-pointer shadow-2xs"
                          />
                          <span className="text-2xs font-semibold text-slate-500">
                            ({formatTime12Hour(currentReminderTime)})
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          {/* Alarm Enable / Disable Toggle */}
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateMedication?.(med.id, { alarmEnabled: !isAlarmActive });
                            }}
                            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-2xs font-bold transition-colors border cursor-pointer ${
                              isAlarmActive
                                ? 'bg-teal-100/70 text-teal-800 border-teal-300 hover:bg-teal-100'
                                : 'bg-slate-200/60 text-slate-600 border-slate-300 hover:bg-slate-200'
                            }`}
                            title={isAlarmActive ? 'Disable alarm sound' : 'Enable alarm sound'}
                          >
                            {isAlarmActive ? (
                              <>
                                <Bell className="w-3 h-3 text-teal-700" />
                                <span>Alarm On</span>
                              </>
                            ) : (
                              <>
                                <BellOff className="w-3 h-3 text-slate-500" />
                                <span>Alarm Off</span>
                              </>
                            )}
                          </button>

                          {/* Test Alarm Sound & Modal Button */}
                          <button
                            type="button"
                            onClick={() => onTriggerTestAlarm?.(med)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-white hover:bg-teal-50 text-teal-700 hover:text-teal-800 text-2xs font-bold rounded-lg border border-teal-200 shadow-2xs transition-colors cursor-pointer"
                            title="Test alarm alert sound and popup for this medication"
                          >
                            <BellRing className="w-3 h-3 text-teal-600 animate-pulse" />
                            <span>Test Alarm</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Drug-Drug Interaction Matrix Checker */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <div className="border-b border-slate-100 pb-3 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold text-slate-900">{t.safetyAlertsInteractions}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Cross-check two medications or supplements to identify pharmacodynamic interactions.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-2xs font-bold uppercase tracking-wider text-slate-500">First Agent (Drug A)</label>
                <select
                  aria-label="Select First Agent"
                  value={checkDrugA}
                  onChange={(e) => setCheckDrugA(e.target.value)}
                  className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800"
                >
                  {commonDrugList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-2xs font-bold uppercase tracking-wider text-slate-500">Second Agent (Drug B)</label>
                <select
                  aria-label="Select Second Agent"
                  value={checkDrugB}
                  onChange={(e) => setCheckDrugB(e.target.value)}
                  className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800"
                >
                  {commonDrugList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Checker Output Display */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              {singleCheckResult ? (
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    singleCheckResult.severity === 'Major'
                      ? 'bg-rose-50 border-rose-200 text-rose-950'
                      : singleCheckResult.severity === 'Moderate'
                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                      : 'bg-blue-50 border-blue-200 text-blue-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      {singleCheckResult.drugA} + {singleCheckResult.drugB}
                    </span>
                    <span
                      className={`text-2xs font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        singleCheckResult.severity === 'Major'
                          ? 'bg-rose-600 text-white'
                          : singleCheckResult.severity === 'Moderate'
                          ? 'bg-amber-600 text-white'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {singleCheckResult.severity} Risk
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed">{singleCheckResult.description}</p>
                  <div className="text-2xs pt-1 font-medium border-t border-current/10">
                    <span className="font-bold">Mechanism: </span>
                    <span>{singleCheckResult.mechanism}</span>
                  </div>
                  <div className="text-2xs font-semibold">
                    <span className="font-bold">Clinical Advice: </span>
                    <span>{singleCheckResult.actionRequired}</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-600">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                  <p className="font-semibold text-slate-800">No Documented Major Conflict</p>
                  <p className="text-2xs text-slate-500 mt-0.5">
                    No significant adverse interaction found between {checkDrugA} and {checkDrugB} in reference knowledge base.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Medication Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add New Prescription Medication</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMedication} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700">Medication Name</label>
                <input
                  type="text"
                  required
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  placeholder="e.g. Glipizide"
                  className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Dosage</label>
                  <input
                    type="text"
                    required
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    placeholder="e.g. 5 mg"
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Frequency</label>
                  <select
                    value={newMedFrequency}
                    onChange={(e) => setNewMedFrequency(e.target.value)}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Once Daily">Once Daily</option>
                    <option value="Twice Daily">Twice Daily</option>
                    <option value="Three Times Daily">Three Times Daily</option>
                    <option value="As Needed">As Needed (PRN)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Timing</label>
                  <select
                    value={newMedTiming}
                    onChange={(e) => handleTimingChange(e.target.value as any)}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Morning">Morning (8:00 AM)</option>
                    <option value="Afternoon">Afternoon (1:00 PM)</option>
                    <option value="Evening">Evening (6:30 PM)</option>
                    <option value="Night">Night (9:30 PM)</option>
                    <option value="With Meals">With Meals (12:30 PM)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Total Pills</label>
                  <input
                    type="number"
                    value={newMedPills}
                    onChange={(e) => setNewMedPills(e.target.value)}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Reminder Time & Alarm Configuration */}
              <div className="p-3.5 bg-teal-50/70 border border-teal-200/80 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-teal-900 flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-teal-700" />
                    <span>Alarm & Reminder Time</span>
                  </label>
                  <span className="text-xs font-bold text-teal-700">
                    {formatTime12Hour(newMedReminderTime)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="time"
                    required
                    value={newMedReminderTime}
                    onChange={(e) => setNewMedReminderTime(e.target.value)}
                    aria-label="Medication reminder alarm time"
                    className="bg-white border border-teal-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer shadow-xs"
                  />
                  <div className="text-2xs text-slate-600">
                    Specify exact hour and minute for the medication reminder alarm to ring.
                  </div>
                </div>

                <label className="flex items-center space-x-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMedAlarmEnabled}
                    onChange={(e) => setNewMedAlarmEnabled(e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded-sm border-slate-300 focus:ring-teal-500 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                    <Bell className="w-3.5 h-3.5 text-teal-600" />
                    <span>Enable audible chime alarm & high-priority alert</span>
                  </span>
                </label>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Clinical Purpose</label>
                <input
                  type="text"
                  value={newMedPurpose}
                  onChange={(e) => setNewMedPurpose(e.target.value)}
                  placeholder="e.g. Stimulates pancreatic insulin secretion"
                  className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="mt-5 flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer"
                >
                  Save Medication
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
