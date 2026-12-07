import React from 'react';
import { Activity, ShieldAlert, Globe, Printer, Database, LogOut, Bell, Smartphone } from 'lucide-react';
import { Language, PatientProfile } from '../types';
import { getTranslation } from '../i18n/translations';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedPatient: PatientProfile;
  setSelectedPatient: (patient: PatientProfile) => void;
  patients: PatientProfile[];
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenEmergency: () => void;
  onOpenDoctorSummary: () => void;
  onOpenBackup?: () => void;
  onOpenAndroidModal?: () => void;
  onLogout?: () => void;
  activeAlarmsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedPatient,
  setSelectedPatient,
  patients,
  language,
  setLanguage,
  onOpenEmergency,
  onOpenDoctorSummary,
  onOpenBackup,
  onOpenAndroidModal,
  onLogout,
  activeAlarmsCount = 0,
}) => {
  const t = getTranslation(language);

  const tabs = [
    { id: 'dashboard', label: t.tabDashboard },
    { id: 'reports', label: t.tabReports },
    { id: 'compare', label: t.tabCompare },
    { id: 'chat', label: t.tabChat },
    { id: 'medications', label: t.tabMedications },
    { id: 'symptoms', label: t.tabSymptoms },
    { id: 'diet', label: t.tabDiet },
    { id: 'python', label: '🐍 Python Code' },
  ];

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ml', label: 'മലയാളം (Malayalam)' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-600/20">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-slate-900">CuraMate AI</span>
                <span className="px-2 py-0.5 text-xs font-semibold uppercase tracking-wider bg-teal-50 text-teal-700 rounded-full border border-teal-200/60">
                  {t.portalBadge}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{t.portalSubtitle}</p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Android / APK App Download & Install Button */}
            {onOpenAndroidModal && (
              <button
                type="button"
                onClick={onOpenAndroidModal}
                className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-teal-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors shadow-2xs cursor-pointer"
                title={t.androidModalTitle}
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">{t.androidModalTitle}</span>
              </button>
            )}

            {/* Patient Profile Selector */}
            <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
              <span className="text-xs font-medium text-slate-500 px-2 hidden md:inline">Patient:</span>
              <select
                aria-label="Select Patient Profile"
                value={selectedPatient.id}
                onChange={(e) => {
                  const p = patients.find((item) => item.id === e.target.value);
                  if (p) setSelectedPatient(p);
                }}
                className="bg-white text-xs font-semibold text-slate-800 rounded-md px-2.5 py-1.5 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              >
                {patients.map((pat) => (
                  <option key={pat.id} value={pat.id}>
                    {pat.name} ({pat.age}y, {pat.gender})
                  </option>
                ))}
              </select>
            </div>

            {/* Language Selector */}
            <div className="relative">
              <div className="flex items-center space-x-1.5 bg-slate-100 rounded-lg px-2 py-1.5 border border-slate-200">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <select
                  aria-label="Select Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
                >
                  {languages.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Print Doctor Summary */}
            <button
              onClick={onOpenDoctorSummary}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
              title="Print Summary for Doctor Visit"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">{t.doctorSummary}</span>
            </button>

            {/* Medication Alarms Button */}
            <button
              onClick={() => setActiveTab('medications')}
              className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-teal-50 hover:text-teal-800 transition-colors shadow-2xs cursor-pointer"
              title="View Medication Alarms & Reminders"
            >
              <Bell className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden md:inline">Alarms</span>
              {activeAlarmsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-2xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
                  {activeAlarmsCount}
                </span>
              )}
            </button>

            {/* Health Vault Storage Button */}
            {onOpenBackup && (
              <button
                onClick={onOpenBackup}
                className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50/80 border border-teal-200/80 rounded-lg hover:bg-teal-100/70 transition-colors shadow-2xs cursor-pointer"
                title="Manage Persistent Health Vault & Backups"
              >
                <Database className="w-3.5 h-3.5 text-teal-600" />
                <span className="hidden lg:inline">{t.vaultBackup}</span>
              </button>
            )}

            {/* Emergency SOS Button */}
            <button
              onClick={onOpenEmergency}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-xs shadow-rose-600/20 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 animate-bounce" />
              <span>{t.sosEmergency}</span>
            </button>

            {/* Log Out / Switch to Initial Dashboard Portal */}
            {onLogout && (
              <button
                id="navbar-logout-btn"
                type="button"
                onClick={onLogout}
                className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors shadow-2xs cursor-pointer"
                title="Log out and return to Login Portal"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-500 hover:text-rose-600 shrink-0" />
                <span className="text-xs">{t.logOut}</span>
              </button>
            )}
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <div className="flex space-x-1 overflow-x-auto scrollbar-none py-2 border-t border-slate-100">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
