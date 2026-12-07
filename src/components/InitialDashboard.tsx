import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ArrowRight,
  ShieldAlert,
  Globe,
  CheckCircle2,
  AlertCircle,
  User,
  HeartPulse,
  UserPlus,
  Heart,
  Droplet,
  Sparkles,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { PatientProfile, MedicalReport, Medication, Language } from '../types';
import { getTranslation } from '../i18n/translations';
import { signInWithGooglePopup } from '../services/firebaseService';
// import { AnimatedBoy } from './AnimatedBoy';

interface InitialDashboardProps {
  patients: PatientProfile[];
  reports: MedicalReport[];
  medications: Medication[];
  selectedPatient: PatientProfile;
  onSelectPatient: (patient: PatientProfile) => void;
  onLogin: (patient: PatientProfile) => void;
  onRegister?: (newPatient: PatientProfile) => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onOpenEmergency: () => void;
}

export const InitialDashboard: React.FC<InitialDashboardProps> = ({
  patients,
  selectedPatient,
  onSelectPatient,
  onLogin,
  onRegister,
  language,
  onSelectLanguage,
  onOpenEmergency,
}) => {
  // Authentication Mode: Default to 'login' so the Sign In page is shown directly
  const [authMode, setAuthMode] = useState<'register' | 'login'>('login');

  // Registration Form States
  const [regName, setRegName] = useState<string>('');
  const [regIdentifier, setRegIdentifier] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regAge, setRegAge] = useState<string>('');
  const [regGender, setRegGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [regBloodGroup, setRegBloodGroup] = useState<string>('');
  const [regCondition, setRegCondition] = useState<string>('');
  const [healthFocusPreset, setHealthFocusPreset] = useState<string>('custom');

  const presetConditions = [
    'General Wellness & Preventive Health',
    'Type 2 Diabetes & Glucose Monitoring',
    'Hypertension & Cardiovascular Health',
    'Lipid & Cholesterol Management',
    'Renal Function & Kidney Care',
    'Thyroid & Hormonal Balance',
  ];

  // Login Form States
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const t = getTranslation(language);
  const activePatient = selectedPatient || patients[0];

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ml', label: 'മലയാളം (Malayalam)' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
  ];

  // Handle Register Submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) {
      setErrorMessage(language === 'ml' ? 'ദയവായി നിങ്ങളുടെ പേര് നൽകുക' : 'Please enter your full name');
      return;
    }
    if (!regIdentifier.trim()) {
      setErrorMessage(
        language === 'ml' ? 'ദയവായി ഇമെയിൽ അല്ലെങ്കിൽ ഫോൺ നമ്പർ നൽകുക' : 'Please enter your email or phone number'
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    const parsedAge = parseInt(regAge, 10);
    const trimmedCondition = regCondition.trim();

    const newProfile: PatientProfile = {
      id: `pat-${Date.now()}`,
      name: regName.trim(),
      identifier: regIdentifier.trim(),
      age: !isNaN(parsedAge) && parsedAge > 0 ? parsedAge : 0,
      gender: regGender,
      bloodGroup: regBloodGroup || '',
      heightCm: 0,
      weightKg: 0,
      chronicConditions: trimmedCondition ? [trimmedCondition] : [],
      allergies: [],
      emergencyContact: {
        name: 'Not Configured',
        relationship: '--',
        phone: regIdentifier.includes('@') ? '--' : regIdentifier.trim(),
      },
    };

    // Keep login identifier synced with newly registered user
    setIdentifier(regIdentifier.trim());

    setTimeout(() => {
      setIsSubmitting(false);
      if (onRegister) {
        onRegister(newProfile);
      } else {
        onSelectPatient(newProfile);
        onLogin(newProfile);
      }
    }, 450);
  };

  // Handle Login Submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = identifier.trim();
    if (!cleanInput) {
      setErrorMessage(
        language === 'ml' ? 'ദയവായി ഇമെയിൽ അല്ലെങ്കിൽ ഫോൺ നൽകുക' : 'Please enter your email or phone number'
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    const lowerInput = cleanInput.toLowerCase();

    // Find matching patient by registered identifier, name, or demo email format
    const matchedPatient = patients.find((p) => {
      const pIdentifier = p.identifier?.toLowerCase() || '';
      const pName = p.name.toLowerCase();
      const pDemoEmail = `${pName.replace(/\s+/g, '.')}@curamate.com`;
      const pPhone = p.emergencyContact?.phone?.toLowerCase() || '';
      return (
        (pIdentifier && pIdentifier === lowerInput) ||
        pName === lowerInput ||
        pDemoEmail === lowerInput ||
        (pPhone && pPhone !== '--' && pPhone === lowerInput)
      );
    });

    setTimeout(() => {
      setIsSubmitting(false);
      if (matchedPatient) {
        onSelectPatient(matchedPatient);
        onLogin(matchedPatient);
      } else {
        // If signing in with an email/phone not in demo DB, create/sign in as a new clean patient profile with empty reports
        const derivedName = cleanInput.includes('@')
          ? cleanInput
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase())
          : cleanInput;

        const cleanUserProfile: PatientProfile = {
          id: `pat-${Date.now()}`,
          name: derivedName,
          identifier: cleanInput,
          age: 0,
          gender: 'Male',
          bloodGroup: '',
          heightCm: 0,
          weightKg: 0,
          chronicConditions: [],
          allergies: [],
          emergencyContact: {
            name: 'Not Configured',
            relationship: '--',
            phone: cleanInput.includes('@') ? '--' : cleanInput,
          },
        };
        if (onRegister) {
          onRegister(cleanUserProfile);
        } else {
          onSelectPatient(cleanUserProfile);
          onLogin(cleanUserProfile);
        }
      }
    }, 400);
  };

  const handleQuickLogin = (patient: PatientProfile) => {
    onSelectPatient(patient);
    setIdentifier(`${patient.name.toLowerCase().replace(/\s+/g, '.')}@curamate.com`);
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onLogin(patient);
    }, 300);
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const fbUser = await signInWithGooglePopup();
      const emailLower = (fbUser.email || '').toLowerCase();
      const existingPatient = patients.find(
        (p) => (p.identifier || '').toLowerCase() === emailLower
      );

      if (existingPatient) {
        onSelectPatient(existingPatient);
        onLogin(existingPatient);
      } else {
        const googleProfile: PatientProfile = {
          id: `pat-${fbUser.uid.slice(0, 12)}`,
          name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Patient'),
          identifier: fbUser.email || fbUser.uid,
          age: 0,
          gender: 'Male',
          bloodGroup: '',
          heightCm: 0,
          weightKg: 0,
          chronicConditions: [],
          allergies: [],
          emergencyContact: {
            name: 'Not Configured',
            relationship: '--',
            phone: '--',
          },
        };
        if (onRegister) {
          onRegister(googleProfile);
        } else {
          onSelectPatient(googleProfile);
          onLogin(googleProfile);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Google Sign-In could not be completed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-sky-100 via-sky-50 to-teal-50 text-slate-800 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-teal-500 selection:text-white">
      {/* Soft Luminous Medical Environment Backdrop matching the video */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Central luminous radial light spot */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-sky-200/40 rounded-full blur-3xl" />
        <div className="absolute -top-20 left-1/4 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl" />

        {/* Futuristic Clinical HUD Grid Lines matching the video */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(14, 165, 233, 0.25) 1px, transparent 1px), linear-gradient(to right, rgba(14, 165, 233, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(14, 165, 233, 0.08) 1px, transparent 1px)',
            backgroundSize: '32px 32px, 96px 96px, 96px 96px',
          }}
        />

        {/* High-Tech Telemetry Accents in corners (like video's 'PTDX 0' & '2.60') */}
        <div className="absolute top-24 left-8 text-3xs font-mono text-sky-600/60 font-semibold tracking-wider hidden md:block">
          PTDX_0 // SYS.CLINICAL.NET
        </div>
        <div className="absolute top-24 right-12 text-3xs font-mono text-sky-600/60 font-semibold tracking-wider hidden md:block">
          2.6.0 // VAULT_READY [||]
        </div>
        <div className="absolute bottom-12 left-10 text-3xs font-mono text-teal-600/60 font-semibold tracking-wider hidden md:block">
          CURAMATE-OS // CLINICAL AI COMPANION
        </div>
      </div>

      {/* Top Navigation Bar: Brand, Replay Animation, Language Selector & SOS */}
      <header className="relative z-20 max-w-6xl w-full mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 rounded-2xl bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-600/25">
            <HeartPulse className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-base tracking-tight text-slate-900">CuraMate AI</span>
              <span className="px-2 py-0.5 text-3xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800 rounded-full border border-teal-200">
                {t.portalBadge}
              </span>
            </div>
            <span className="text-2xs block text-slate-500 font-medium truncate max-w-[200px] sm:max-w-none">
              {t.portalSubtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Language Selector (Malayalam replaces Español) */}
          <div className="flex items-center space-x-1.5 bg-white/90 border border-slate-200/80 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 shadow-xs">
            <Globe className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <select
              aria-label="Select Portal Language"
              value={language}
              onChange={(e) => onSelectLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code} className="bg-white text-slate-800">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* SOS Emergency Button */}
          <button
            type="button"
            onClick={onOpenEmergency}
            className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-sm shadow-rose-600/30 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5 animate-bounce" />
            <span className="hidden xs:inline">{t.sosEmergency}</span>
          </button>
        </div>
      </header>

      {/* Main Interactive Stage Area */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 flex flex-col items-center justify-center py-4 sm:py-6">
        {/* Centered Medical Clipboard Card */}
        <div className="w-full flex items-center justify-center max-w-xl mx-auto">
          {/* HOLOGRAPHIC MEDICAL CLIPBOARD CARD */}
          <div className="w-full max-w-[360px] xs:max-w-[420px] sm:max-w-md md:max-w-lg relative z-20">
                {/* Glowing Top Clip / Clamp Element (Directly from Video Frame 00:03 & 00:04) */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
                  <div className="w-28 h-4 rounded-md bg-gradient-to-r from-sky-200 via-white to-sky-200 shadow-md shadow-sky-400/40 border border-sky-300 flex items-center justify-center space-x-1">
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
                    <div className="w-10 h-1 bg-sky-300 rounded-full" />
                  </div>
                </div>

                {/* Main Holographic Glass Board Container */}
                <div className="bg-white/90 backdrop-blur-xl border-2 border-sky-300/70 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-sky-600/15 ring-2 ring-white/80 relative overflow-hidden">
                  {/* Glowing Holographic Circuit & HUD Border Line */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-teal-500 to-transparent" />

                  {/* Corner HUD Bracket Markings */}
                  <div className="absolute top-3 left-3 text-sky-400 font-mono text-2xs leading-none">⌜</div>
                  <div className="absolute top-3 right-3 text-sky-400 font-mono text-2xs leading-none">⌝</div>
                  <div className="absolute bottom-3 left-3 text-sky-400 font-mono text-2xs leading-none">⌞</div>
                  <div className="absolute bottom-3 right-3 text-sky-400 font-mono text-2xs leading-none">⌟</div>

                  {/* CuraMate Brand Display */}
                  <div className="text-center mb-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold mb-1 shadow-2xs">
                      <Activity className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                      <span>CuraMate Clinical AI</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                      <span className="bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-700 bg-clip-text text-transparent">
                        CuraMate
                      </span>
                    </h1>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      {authMode === 'register' ? t.registerSubtitle : t.boyTagline}
                    </p>
                  </div>

                  {/* Phase Toggle Tabs: Register vs Sign In */}
                  <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 mb-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setErrorMessage(null);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                        authMode === 'register'
                          ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-600/20'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{t.registerTab}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setErrorMessage(null);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                        authMode === 'login'
                          ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-600/20'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{t.loginTab}</span>
                    </button>
                  </div>

                  {/* Error Notification */}
                  {errorMessage && (
                    <div className="mb-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* PHASE 1: REGISTRATION FORM (Initial Users Register First) */}
                  {authMode === 'register' ? (
                    <form onSubmit={handleRegisterSubmit} className="space-y-2.5">
                      {/* Full Name */}
                      <div>
                        <label className="block text-3xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                          {t.fullName} <span className="text-teal-600">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder={t.fullNamePlaceholder}
                            className="w-full bg-white text-slate-900 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>
                      </div>

                      {/* Email or Phone Number */}
                      <div>
                        <label className="block text-3xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                          {t.emailOrPhone} <span className="text-teal-600">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center space-x-1 text-teal-600">
                            <Mail className="w-3.5 h-3.5" />
                            <span className="text-slate-400 text-3xs">/</span>
                            <Phone className="w-3 h-3" />
                          </div>
                          <input
                            type="text"
                            required
                            value={regIdentifier}
                            onChange={(e) => setRegIdentifier(e.target.value)}
                            placeholder={t.emailOrPhonePlaceholder}
                            className="w-full bg-white text-slate-900 text-xs pl-12 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-3xs font-bold text-slate-700 uppercase tracking-wider">
                            {t.password}
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-3xs text-teal-600 hover:text-teal-700 flex items-center space-x-1 font-semibold cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{showPassword ? 'Hide' : 'Show'}</span>
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder={t.passwordPlaceholder}
                            className="w-full bg-white text-slate-900 text-xs pl-9 pr-8 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>
                      </div>

                      {/* Age, Gender & Blood Group Row */}
                      <div className="grid grid-cols-3 gap-2">
                        {/* Age */}
                        <div>
                          <label className="block text-3xs font-bold text-slate-600 mb-1 uppercase tracking-wider">
                            {t.age}
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="120"
                            placeholder="--"
                            value={regAge}
                            onChange={(e) => setRegAge(e.target.value)}
                            className="w-full bg-white text-slate-900 text-xs px-2.5 py-1.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>

                        {/* Gender */}
                        <div>
                          <label className="block text-3xs font-bold text-slate-600 mb-1 uppercase tracking-wider">
                            {t.gender}
                          </label>
                          <select
                            value={regGender}
                            onChange={(e) => setRegGender(e.target.value as 'Male' | 'Female' | 'Other')}
                            className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium cursor-pointer shadow-2xs"
                          >
                            <option value="Male">{t.male}</option>
                            <option value="Female">{t.female}</option>
                            <option value="Other">{t.other}</option>
                          </select>
                        </div>

                        {/* Blood Group */}
                        <div>
                          <label className="block text-3xs font-bold text-slate-600 mb-1 uppercase tracking-wider flex items-center space-x-1">
                            <Droplet className="w-2.5 h-2.5 text-rose-500" />
                            <span>{t.bloodGroup}</span>
                          </label>
                          <select
                            value={regBloodGroup}
                            onChange={(e) => setRegBloodGroup(e.target.value)}
                            className="w-full bg-white text-slate-900 text-xs px-2 py-1.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium cursor-pointer shadow-2xs"
                          >
                            <option value="">Select</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                          </select>
                        </div>
                      </div>

                      {/* Primary Health Focus (Typing + Preset Selection) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
                            <Heart className="w-2.5 h-2.5 text-teal-600" />
                            <span>{t.healthGoal}</span>
                          </label>
                          <span className="text-3xs text-teal-600 font-semibold">
                            Type custom or choose preset
                          </span>
                        </div>

                        {/* Direct Typing Input for Primary Health Focus */}
                        <div className="relative">
                          <Heart className="w-3.5 h-3.5 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={regCondition}
                            onChange={(e) => {
                              setRegCondition(e.target.value);
                              if (presetConditions.includes(e.target.value)) {
                                setHealthFocusPreset(e.target.value);
                              } else {
                                setHealthFocusPreset('custom');
                              }
                            }}
                            placeholder="Type your primary health focus (e.g., Asthma, Migraine, General Wellness)..."
                            className="w-full bg-white text-slate-900 text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>

                        {/* Optional Preset Selector Dropdown */}
                        <select
                          aria-label="Select a preset health focus or type custom above"
                          value={healthFocusPreset}
                          onChange={(e) => {
                            const val = e.target.value;
                            setHealthFocusPreset(val);
                            if (val !== 'custom') {
                              setRegCondition(val);
                            } else if (presetConditions.includes(regCondition)) {
                              setRegCondition('');
                            }
                          }}
                          className="w-full bg-slate-50 text-slate-700 text-2xs px-2.5 py-1.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium cursor-pointer"
                        >
                          <option value="custom">✍️ Custom Health Focus (Type in box above)</option>
                          {presetConditions.map((preset) => (
                            <option key={preset} value={preset}>
                              Preset: {preset}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Security badge statement */}
                      <div className="flex items-center justify-between text-3xs text-slate-500 pt-0.5">
                        <div className="flex items-center space-x-1 text-teal-700 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                          <span>{t.hipaaSecurity} (AES-256)</span>
                        </div>
                        <span className="text-slate-400">Clinical Vault Ready</span>
                      </div>

                      {/* Register Button */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-2.5 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-teal-600/25 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 mt-1"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{isSubmitting ? t.authenticating : t.registerButton}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {/* Switch to Login */}
                      <div className="text-center pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('login');
                            setErrorMessage(null);
                          }}
                          className="text-3xs text-slate-500 hover:text-teal-700 transition-colors font-medium cursor-pointer"
                        >
                          {t.alreadyHaveAccount}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* PHASE 2: SIGN IN FORM */
                    <form onSubmit={handleLoginSubmit} className="space-y-3">
                      {/* Email / Phone Input */}
                      <div>
                        <label className="block text-3xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                          {t.emailOrPhone}
                        </label>
                        <div className="relative">
                          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center space-x-1 text-teal-600">
                            <Mail className="w-3.5 h-3.5" />
                            <span className="text-slate-400 text-3xs">/</span>
                            <Phone className="w-3 h-3" />
                          </div>
                          <input
                            type="text"
                            required
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder={t.emailOrPhonePlaceholder}
                            className="w-full bg-white text-slate-900 text-xs pl-12 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>
                      </div>

                      {/* Password Input */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-3xs font-bold text-slate-700 uppercase tracking-wider">
                            {t.password}
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-3xs text-teal-600 hover:text-teal-700 flex items-center space-x-1 font-semibold cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{showPassword ? 'Hide' : 'Show'}</span>
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t.passwordPlaceholder}
                            className="w-full bg-white text-slate-900 text-xs pl-9 pr-9 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all font-medium placeholder:text-slate-400 shadow-2xs"
                          />
                        </div>
                      </div>

                      {/* Remember me checkbox */}
                      <div className="flex items-center justify-between text-3xs text-slate-600 pt-0.5">
                        <label className="flex items-center space-x-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded-sm border-slate-300 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5"
                          />
                          <span>{t.rememberSession}</span>
                        </label>

                        <div className="flex items-center space-x-1 text-teal-700 font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{t.hipaaSecurity}</span>
                        </div>
                      </div>

                      {/* Login Button */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-teal-600/25 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{isSubmitting ? t.authenticating : t.loginButton}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {/* Google Cloud Sign-In Button for Firebase Firestore Report Sync */}
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={isSubmitting}
                        className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-4 h-4 text-teal-600" />
                        <span>Sign in with Google (Cloud Report Vault)</span>
                      </button>

                      {/* Switch to Register */}
                      <div className="text-center pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('register');
                            setErrorMessage(null);
                          }}
                          className="text-3xs text-teal-700 hover:text-teal-800 font-semibold cursor-pointer"
                        >
                          {t.needAccount}
                        </button>
                      </div>

                      {/* 1-Click Demo Profiles */}
                      <div className="mt-2.5 pt-2.5 border-t border-slate-200">
                        <span className="block text-3xs uppercase tracking-wider text-slate-500 font-bold text-center mb-1.5">
                          {t.orQuickDemo}
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {patients.slice(0, 2).map((pat) => (
                            <button
                              key={pat.id}
                              type="button"
                              onClick={() => handleQuickLogin(pat)}
                              disabled={isSubmitting}
                              className="px-2.5 py-1.5 bg-slate-50 hover:bg-teal-50/80 border border-slate-200 hover:border-teal-300 rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer group shadow-2xs"
                            >
                              <div className="w-6 h-6 rounded-lg bg-teal-100 group-hover:bg-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                                <User className="w-3 h-3" />
                              </div>
                              <div className="overflow-hidden">
                                <div className="text-xs font-bold text-slate-800 group-hover:text-teal-900 truncate">
                                  {pat.name}
                                </div>
                                <div className="text-3xs text-slate-500">
                                  {pat.age}y, {pat.gender}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              </div>
        </div>
      </main>

      {/* Minimal Clinical Footer Disclaimer */}
      <footer className="relative z-10 py-2.5 text-center px-4">
        <p className="text-3xs text-slate-500 max-w-xl mx-auto leading-relaxed">
          {t.disclaimer}
        </p>
      </footer>
    </div>
  );
};
