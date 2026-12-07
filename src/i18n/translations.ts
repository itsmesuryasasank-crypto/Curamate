import { Language } from '../types';

export interface Translations {
  // Brand & Subtitles
  appName: string;
  portalBadge: string;
  portalSubtitle: string;
  welcomeToPortal: string;
  portalDescription: string;
  activeHealthMonitoring: string;
  lastSyncedToday: string;
  welcomeBack: string;

  // Nav Tabs
  tabDashboard: string;
  tabReports: string;
  tabCompare: string;
  tabChat: string;
  tabMedications: string;
  tabSymptoms: string;
  tabDiet: string;
  tabDictionary: string;
  tabData: string;

  // Common Actions & Labels
  search: string;
  filter: string;
  all: string;
  save: string;
  cancel: string;
  close: string;
  delete: string;
  edit: string;
  back: string;
  next: string;
  done: string;
  confirm: string;
  print: string;
  download: string;
  upload: string;
  view: string;
  add: string;
  loading: string;
  yearsOld: string;
  bloodGroupLabel: string;
  allergiesLabel: string;
  chronicConditionsLabel: string;
  activeMedsLabel: string;
  notesLabel: string;
  statusLabel: string;
  dateLabel: string;
  actionsLabel: string;
  copyInfo: string;
  copied: string;

  // Actions
  sosEmergency: string;
  doctorSummary: string;
  vaultBackup: string;
  logOut: string;
  logIn: string;
  selectPatient: string;
  enterApp: string;
  authenticating: string;
  instantAccess: string;
  skipPin: string;
  demoPinHint: string;
  pinLabel: string;
  pinPlaceholder: string;
  rememberSession: string;
  hipaaSecurity: string;
  chooseProfile: string;

  // Animated Boy Login
  emailOrPhone: string;
  emailOrPhonePlaceholder: string;
  password: string;
  passwordPlaceholder: string;
  loginButton: string;
  orQuickDemo: string;
  boyTagline: string;
  replayAnimation: string;

  // Registration & Onboarding
  register: string;
  registerTab: string;
  loginTab: string;
  registerTitle: string;
  registerSubtitle: string;
  fullName: string;
  fullNamePlaceholder: string;
  age: string;
  gender: string;
  male: string;
  female: string;
  other: string;
  bloodGroup: string;
  healthGoal: string;
  healthGoalPlaceholder: string;
  registerButton: string;
  alreadyHaveAccount: string;
  needAccount: string;
  registrationSuccess: string;

  // Stats & Metrics
  labReports: string;
  archivedInVault: string;
  medications: string;
  trackedSafety: string;
  patientProfiles: string;
  availableToLogin: string;
  healthIndex: string;
  moderateControl: string;
  fastingGlucose: string;
  hba1c: string;
  ldlCholesterol: string;
  bmi: string;
  elevated: string;
  improved: string;
  borderline: string;
  normal: string;
  optimal: string;
  underweight: string;
  overweight: string;
  obese: string;

  // Dashboard Sections
  abnormalBiomarkers: string;
  abnormalSubtitle: string;
  allBiomarkersNormal: string;
  allBiomarkersNormalDesc: string;
  todayMedicationAdherence: string;
  takenToday: string;
  viewAllMeds: string;
  recentLabReports: string;
  viewVault: string;
  healthInsights: string;
  viewFullReport: string;
  testDate: string;
  doctorNotes: string;
  keyHighlights: string;
  cameraScanner: string;
  cameraScannerDesc: string;
  biomarkerTrends: string;
  biomarkerTrendsDesc: string;
  medicationSafety: string;
  medicationSafetyDesc: string;
  voiceCompanion: string;
  voiceCompanionDesc: string;
  disclaimer: string;

  // Dashboard View Additions
  fullBreakdown: string;
  keyClinicalTakeaways: string;
  paramsRequiringAttention: string;
  viewBiomarkerTrends: string;
  storedVaultStatus: string;
  healthVaultEmpty: string;
  noReportsStoredDesc: string;
  recordFirstLabTest: string;
  uploadReportAction: string;
  uploadReportActionDesc: string;
  aiHealthChatAction: string;
  aiHealthChatActionDesc: string;
  symptomTriageAction: string;
  symptomTriageActionDesc: string;
  compareLabsAction: string;
  compareLabsActionDesc: string;
  todaysRegimen: string;
  takenCountLabel: string;
  openMedCabinet: string;
  noPrescriptionsInVault: string;
  noPrescriptionsDesc: string;
  addFirstPrescription: string;
  nextDoctorAgenda: string;
  recommendationPrefix: string;
  noClinicalAgendaDesc: string;

  // Reports View
  reportsVaultTitle: string;
  reportsVaultSubtitle: string;
  activeAnalysisSubTab: string;
  archiveVaultSubTab: string;
  scanWithCameraBtn: string;
  recordPastTestBtn: string;
  uploadReportBtn: string;
  exportVaultBtn: string;
  searchBiomarkers: string;
  statusFilterAll: string;
  statusFilterAbnormal: string;
  statusFilterNormal: string;
  allCategories: string;
  noReportsFound: string;
  executiveSummaryTitle: string;
  keyFindingsTitle: string;
  abnormalBiomarkersTitle: string;
  allBiomarkersTestedTitle: string;
  doctorQuestionsTitle: string;
  lifestyleRecommendationsTitle: string;
  clinicalNotesTagsTitle: string;
  saveNotesBtn: string;
  deleteReportBtn: string;
  compareReportBtn: string;
  askAiBiomarkerBtn: string;

  // Compare View
  compareTitle: string;
  compareSubtitle: string;
  selectFirstReport: string;
  selectSecondReport: string;
  comparingReports: string;
  deltaLabel: string;
  improvingStatus: string;
  decliningStatus: string;
  stableStatus: string;
  chartViewLabel: string;
  tableComparisonLabel: string;
  noCompareReportsDesc: string;

  // Medications View
  medicationsTitle: string;
  medicationsSubtitle: string;
  addMedicationBtn: string;
  searchMedsPlaceholder: string;
  activeMedsTitle: string;
  safetyAlertsInteractions: string;
  testInteractionTitle: string;
  checkInteractionsBtn: string;
  severityLabel: string;
  timingLabel: string;
  frequencyLabel: string;
  reminderTimeLabel: string;
  markTakenBtn: string;
  takenStatus: string;
  testAlarmBtn: string;
  snoozeBtn: string;

  // Symptom Checker View
  symptomCheckerTitle: string;
  symptomCheckerSubtitle: string;
  selectBodyRegionTitle: string;
  selectSymptomsTitle: string;
  severityTitle: string;
  mild: string;
  moderate: string;
  severe: string;
  durationTitle: string;
  notesTitle: string;
  runTriageBtn: string;
  evaluatingTriage: string;
  triageResultsTitle: string;
  urgencyLabel: string;
  possibleCausesTitle: string;
  emergencyDisclaimer: string;

  // Diet & Lifestyle View
  dietTitle: string;
  dietSubtitle: string;
  sevenDayPlanTitle: string;
  breakfastLabel: string;
  lunchLabel: string;
  dinnerLabel: string;
  snackLabel: string;
  foodsToEmphasizeTitle: string;
  foodsToAvoidTitle: string;
  hydrationAdviceTitle: string;
  exerciseAdviceTitle: string;
  sleepStressTitle: string;

  // Modals
  emergencyModalTitle: string;
  callEmergencyBtn: string;
  emergencyIdCard: string;
  doctorSummaryTitle: string;
  printSummaryBtn: string;
  backupModalTitle: string;
  exportBackupBtn: string;
  importBackupBtn: string;
  resetVaultBtn: string;
  alarmModalTitle: string;
  timeToTake: string;
  snooze10Min: string;
  dismissAlarm: string;
  androidModalTitle: string;

  // Personalized Health Tips
  dailyPersonalizedTips: string;
  todaysSynthesis: string;
  dailyProgress: string;
  completedLabel: string;
  allTips: string;
  nutritionAndDiet: string;
  medicationProtocol: string;
  lifestyleAndHabit: string;
  clinicalCaution: string;

  // Chat View
  chatAssistantTitle: string;
  chatDirectMode: string;
  chatPlaceholder: string;
  listeningPlaceholder: string;
  voiceMicTooltip: string;
  sendMessage: string;
  dropFilesHere: string;
  clearConversation: string;
  storedInVault: string;
  saveToVault: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'CuraMate AI',
    portalBadge: 'Clinical Portal',
    portalSubtitle: 'Intelligent Medical Companion & Health Records Vault',
    welcomeToPortal: 'Welcome to Your Clinical Health Dashboard',
    portalDescription: 'Review lab diagnostics, photograph physical reports, track biomarker trends, and consult our clinical AI engine.',
    activeHealthMonitoring: 'Active Health Monitoring',
    lastSyncedToday: 'Last synced today',
    welcomeBack: 'Welcome back',

    tabDashboard: 'Dashboard',
    tabReports: 'Medical Reports',
    tabCompare: 'Trend Compare',
    tabChat: 'AI Medical Chat',
    tabMedications: 'Medications',
    tabSymptoms: 'Symptom Checker',
    tabDiet: 'Diet & Lifestyle',
    tabDictionary: 'Medical Terms',
    tabData: 'Health Data',

    // Common
    search: 'Search',
    filter: 'Filter',
    all: 'All',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    edit: 'Edit',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    confirm: 'Confirm',
    print: 'Print',
    download: 'Download',
    upload: 'Upload',
    view: 'View',
    add: 'Add',
    loading: 'Loading...',
    yearsOld: 'years old',
    bloodGroupLabel: 'Blood Group',
    allergiesLabel: 'Allergies',
    chronicConditionsLabel: 'Chronic Conditions',
    activeMedsLabel: 'Active Medications',
    notesLabel: 'Notes',
    statusLabel: 'Status',
    dateLabel: 'Date',
    actionsLabel: 'Actions',
    copyInfo: 'Copy Info',
    copied: 'Copied!',

    sosEmergency: 'Emergency SOS',
    doctorSummary: 'Doctor Summary',
    vaultBackup: 'Health Vault',
    logOut: 'Log Out',
    logIn: 'Log In & Enter Health App',
    selectPatient: 'Select Patient Profile',
    enterApp: 'Enter Health App',
    authenticating: 'Authenticating & Entering Vault...',
    instantAccess: 'Instant Access as',
    skipPin: 'Skip PIN',
    demoPinHint: 'Use Demo PIN (1234)',
    pinLabel: 'Security Access PIN',
    pinPlaceholder: 'Enter 4-digit PIN',
    rememberSession: 'Remember session',
    hipaaSecurity: 'HIPAA Session Security',
    chooseProfile: 'Choose Patient Profile',

    emailOrPhone: 'Email or Phone Number',
    emailOrPhonePlaceholder: 'name@example.com or +1 (555) 019-2834',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    loginButton: 'Log In to CuraMate',
    orQuickDemo: 'Or Instant Access with Demo Profile:',
    boyTagline: 'Your Intelligent Medical Health Companion',
    replayAnimation: 'Replay Intro',

    register: 'Register',
    registerTab: 'Register New Patient',
    loginTab: 'Sign In',
    registerTitle: 'Patient Registration',
    registerSubtitle: 'Welcome to CuraMate! Create your medical health profile to get started',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Alex Johnson',
    age: 'Age',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    bloodGroup: 'Blood Group',
    healthGoal: 'Primary Health Focus',
    healthGoalPlaceholder: 'e.g., General Wellness, Diabetes Care, Heart Health',
    registerButton: 'Create Health Profile & Enter',
    alreadyHaveAccount: 'Already registered? Sign in here',
    needAccount: 'New patient? Register here',
    registrationSuccess: 'Profile created successfully! Entering CuraMate Vault...',

    labReports: 'Lab Reports',
    archivedInVault: 'Archived in Vault',
    medications: 'Medications',
    trackedSafety: 'Tracked & Safety Checked',
    patientProfiles: 'Patient Profiles',
    availableToLogin: 'Available for Log In',
    healthIndex: 'Health Index',
    moderateControl: 'Moderate Control',
    fastingGlucose: 'Fasting Glucose',
    hba1c: 'HbA1c (3-Mo Avg)',
    ldlCholesterol: 'LDL Cholesterol',
    bmi: 'Body Mass Index',
    elevated: 'Elevated',
    improved: 'Improved',
    borderline: 'Borderline',
    normal: 'Normal',
    optimal: 'Optimal',
    underweight: 'Underweight',
    overweight: 'Overweight',
    obese: 'Obese',

    abnormalBiomarkers: 'Abnormal Biomarkers Requiring Attention',
    abnormalSubtitle: 'Values flagged outside reference standard range in recent labs',
    allBiomarkersNormal: 'All Monitored Biomarkers In Normal Range',
    allBiomarkersNormalDesc: 'Latest laboratory panel metrics are within clinical target boundaries.',
    todayMedicationAdherence: "Today's Medication Adherence",
    takenToday: 'taken today',
    viewAllMeds: 'View Medication Schedule',
    recentLabReports: 'Recent Laboratory Reports',
    viewVault: 'View Full Reports Vault',
    healthInsights: 'Personalized Clinical Health Insights',
    viewFullReport: 'View Full Report',
    testDate: 'Test Date',
    doctorNotes: 'Doctor Notes',
    keyHighlights: 'Key Highlights',
    cameraScanner: 'Camera Document Scanner',
    cameraScannerDesc: 'Photograph physical paper lab test sheets directly.',
    biomarkerTrends: 'Biomarker Trajectories',
    biomarkerTrendsDesc: 'Chart glucose, cholesterol, and renal function over sequential dates.',
    medicationSafety: 'Medication Safety Engine',
    medicationSafetyDesc: 'Food-drug interaction warnings and daily adherence tracker.',
    voiceCompanion: 'AI Medical Voice Companion',
    voiceCompanionDesc: 'Conversational voice consultations with realistic doctor personas.',
    disclaimer: 'CuraMate AI is an educational medical health companion. Does not replace official in-person physician diagnosis or emergency triage.',

    fullBreakdown: 'Full Breakdown',
    keyClinicalTakeaways: 'Key Clinical Takeaways:',
    paramsRequiringAttention: 'Parameters Requiring Clinical Attention',
    viewBiomarkerTrends: 'View Biomarker Trends →',
    storedVaultStatus: 'Stored Vault Status',
    healthVaultEmpty: 'Health Vault is Currently Empty',
    noReportsStoredDesc: 'No medical reports or laboratory test records stored for',
    recordFirstLabTest: 'Record First Lab Test',
    uploadReportAction: 'Upload Report',
    uploadReportActionDesc: 'Parse & explain labs',
    aiHealthChatAction: 'AI Health Chat',
    aiHealthChatActionDesc: 'Context-aware advice',
    symptomTriageAction: 'Symptom Triage',
    symptomTriageActionDesc: 'Check health issues',
    compareLabsAction: 'Compare Labs',
    compareLabsActionDesc: 'Historical delta charts',
    todaysRegimen: "Today's Regimen",
    takenCountLabel: 'taken',
    openMedCabinet: 'Open Medication Cabinet & Interactions →',
    noPrescriptionsInVault: 'No Prescriptions in Vault',
    noPrescriptionsDesc: 'prescription regimen is currently empty.',
    addFirstPrescription: 'Add First Prescription',
    nextDoctorAgenda: 'Next Doctor Visit Agenda',
    recommendationPrefix: 'Recommendation:',
    noClinicalAgendaDesc: 'No clinical agenda items yet. Upload a patient lab report to generate discussion points.',

    reportsVaultTitle: 'Medical Reports Vault',
    reportsVaultSubtitle: 'AI-Powered Diagnostic Document Analysis & OCR',
    activeAnalysisSubTab: 'Active Report Analysis',
    archiveVaultSubTab: 'Archive Vault & History',
    scanWithCameraBtn: 'Scan with Camera',
    recordPastTestBtn: 'Record Past Lab Test',
    uploadReportBtn: 'Upload & Parse Lab Report',
    exportVaultBtn: 'Export Vault Backup',
    searchBiomarkers: 'Search biomarkers...',
    statusFilterAll: 'All Statuses',
    statusFilterAbnormal: 'Abnormal Only',
    statusFilterNormal: 'Normal Only',
    allCategories: 'All Categories',
    noReportsFound: 'No Reports in Vault',
    executiveSummaryTitle: 'Executive Clinical Summary',
    keyFindingsTitle: 'Key Diagnostic Findings',
    abnormalBiomarkersTitle: 'Biomarkers Requiring Clinical Attention',
    allBiomarkersTestedTitle: 'All Laboratory Biomarkers Tested',
    doctorQuestionsTitle: 'Questions to Ask Your Doctor',
    lifestyleRecommendationsTitle: 'Lifestyle & Dietary Interventions',
    clinicalNotesTagsTitle: 'Personal Clinical Notes & Tags',
    saveNotesBtn: 'Save Notes',
    deleteReportBtn: 'Delete Report',
    compareReportBtn: 'Compare With Previous',
    askAiBiomarkerBtn: 'Ask AI About This',

    compareTitle: 'Biomarker Trajectory & Longitudinal Lab Comparison',
    compareSubtitle: 'Track changes in glucose, lipids, and organ function over time',
    selectFirstReport: 'Baseline Report (Earlier)',
    selectSecondReport: 'Comparison Report (Recent)',
    comparingReports: 'Comparing',
    deltaLabel: 'Delta / Change',
    improvingStatus: 'Improving',
    decliningStatus: 'Worsening',
    stableStatus: 'Stable',
    chartViewLabel: 'Graphical Trend View',
    tableComparisonLabel: 'Side-by-Side Metric Matrix',
    noCompareReportsDesc: 'Need at least two reports to compute longitudinal trend comparisons.',

    medicationsTitle: 'Prescription Cabinet & Pharmacology Safety Engine',
    medicationsSubtitle: 'Track doses, food-drug interactions, and alarm schedules',
    addMedicationBtn: 'Add Prescription',
    searchMedsPlaceholder: 'Search prescriptions...',
    activeMedsTitle: 'Active Prescription Schedule',
    safetyAlertsInteractions: 'Drug-to-Drug Interaction Engine',
    testInteractionTitle: 'Evaluate Pairwise Interaction',
    checkInteractionsBtn: 'Check Interaction',
    severityLabel: 'Severity',
    timingLabel: 'Timing',
    frequencyLabel: 'Frequency',
    reminderTimeLabel: 'Dose Reminder',
    markTakenBtn: 'Mark Taken',
    takenStatus: 'Taken',
    testAlarmBtn: 'Test Alarm',
    snoozeBtn: 'Snooze',

    symptomCheckerTitle: 'Clinical Symptom Checker & Intelligent Triage',
    symptomCheckerSubtitle: 'Neuro-symbolic evaluation of acute and chronic health presentations',
    selectBodyRegionTitle: '1. Select Anatomical Region',
    selectSymptomsTitle: '2. Select Observed Symptoms',
    severityTitle: '3. Severity Scale (1 - 10)',
    mild: 'Mild',
    moderate: 'Moderate',
    severe: 'Severe',
    durationTitle: '4. Symptom Duration',
    notesTitle: '5. Additional Context (Optional)',
    runTriageBtn: 'Run Clinical Triage Evaluation',
    evaluatingTriage: 'Evaluating Symptoms with Clinical Engine...',
    triageResultsTitle: 'Clinical Assessment & Triage Decision',
    urgencyLabel: 'Urgency Level',
    possibleCausesTitle: 'Differential Hypotheses / Possible Causes',
    emergencyDisclaimer: 'If experiencing crushing chest pain, difficulty breathing, or stroke symptoms, call emergency services immediately.',

    dietTitle: 'Personalized Nutrition & Lifestyle Protocol',
    dietSubtitle: 'Calibrated to latest metabolic biomarkers and chronic health goals',
    sevenDayPlanTitle: '7-Day Glycemic & Metabolic Meal Schedule',
    breakfastLabel: 'Breakfast',
    lunchLabel: 'Lunch',
    dinnerLabel: 'Dinner',
    snackLabel: 'Healthy Snack',
    foodsToEmphasizeTitle: 'Foods to Emphasize',
    foodsToAvoidTitle: 'Foods to Limit or Avoid',
    hydrationAdviceTitle: 'Hydration & Cellular Health',
    exerciseAdviceTitle: 'Physical Activity & Cardio',
    sleepStressTitle: 'Sleep Hygiene & Stress Control',

    emergencyModalTitle: 'Emergency SOS Medical ID Card',
    callEmergencyBtn: 'Call Emergency Services (911 / 112)',
    emergencyIdCard: 'Patient Medical Emergency Profile',
    doctorSummaryTitle: 'Physician Appointment Brief & Clinical Summary',
    printSummaryBtn: 'Print Summary Sheet',
    backupModalTitle: 'Health Records Vault & Data Persistence',
    exportBackupBtn: 'Download JSON Backup',
    importBackupBtn: 'Import JSON Backup',
    resetVaultBtn: 'Reset Vault to Demo Baseline',
    alarmModalTitle: 'Scheduled Medication Dose Due',
    timeToTake: 'Time to take:',
    snooze10Min: 'Snooze (10 Minutes)',
    dismissAlarm: 'Dismiss',
    androidModalTitle: 'Install CuraMate on Android Device',

    // Personalized Health Tips
    dailyPersonalizedTips: 'Daily Personalized Health Tips',
    todaysSynthesis: "Today's Synthesis",
    dailyProgress: 'Daily Progress',
    completedLabel: 'Completed',
    allTips: 'All Recommendations',
    nutritionAndDiet: 'Nutrition & Diet',
    medicationProtocol: 'Medication Protocol',
    lifestyleAndHabit: 'Lifestyle & Habit',
    clinicalCaution: 'Clinical Caution',

    // Chat View
    chatAssistantTitle: 'CuraMate AI Clinical Assistant',
    chatDirectMode: 'Direct & Simple Mode',
    chatPlaceholder: 'Ask CuraMate or attach report files (PDF, images, lab scans)...',
    listeningPlaceholder: 'Listening... Speak your question about your medical reports or symptoms...',
    voiceMicTooltip: 'Voice input: Speak to ask questions about your reports',
    sendMessage: 'Send',
    dropFilesHere: 'Drop Medical Report Files Here',
    clearConversation: 'Clear Conversation',
    storedInVault: 'Stored in Vault',
    saveToVault: 'Save to Health Vault',
  },

  ml: {
    appName: 'ക്യൂറാമേറ്റ് എഐ (CuraMate AI)',
    portalBadge: 'ക്ലിനിക്കൽ പോർട്ടൽ',
    portalSubtitle: 'ഇന്റലിജന്റ് മെഡിക്കൽ കമ്പാനിയനും ആരോഗ്യ രേഖകളുടെ വോൾട്ടും',
    welcomeToPortal: 'നിങ്ങളുടെ ക്ലിനിക്കൽ ഹെൽത്ത് ഡാഷ്‌ബോർഡിലേക്ക് സ്വാഗതം',
    portalDescription: 'ലാബ് പരിശോധനാ ഫലങ്ങൾ അവലോകനം ചെയ്യുക, റിപ്പോർട്ടുകൾ ക്യാമറ വഴി അപ്‌ലോഡ് ചെയ്യുക, ബയോമാർക്കർ ട്രെൻഡുകൾ നിരീക്ഷിക്കുക, ക്ലിനിക്കൽ എഐ ഉപദേശം നേടുക.',
    activeHealthMonitoring: 'സജീവ ആരോഗ്യ നിരീക്ഷണം',
    lastSyncedToday: 'ഇന്ന് സമന്വയിപ്പിച്ചു',
    welcomeBack: 'സ്വാഗതം',

    tabDashboard: 'ഡാഷ്‌ബോർഡ്',
    tabReports: 'മെഡിക്കൽ റിപ്പോർട്ടുകൾ',
    tabCompare: 'ട്രെൻഡ് താരതമ്യം',
    tabChat: 'എഐ മെഡിക്കൽ ചാറ്റ്',
    tabMedications: 'മരുന്നുകൾ',
    tabSymptoms: 'ലക്ഷണ പരിശോധന',
    tabDiet: 'ഡയറ്റ് & ജീവിതശൈലി',
    tabDictionary: 'മെഡിക്കൽ നിഘണ്ടു',
    tabData: 'ആരോഗ്യ ഡാറ്റ',

    // Common
    search: 'തിരയുക',
    filter: 'ഫിൽട്ടർ',
    all: 'എല്ലാം',
    save: 'സേവ് ചെയ്യുക',
    cancel: 'റദ്ദാക്കുക',
    close: 'അടയ്ക്കുക',
    delete: 'ഡിലീറ്റ്',
    edit: 'മാറ്റം വരുത്തുക',
    back: 'പിന്നോട്ട്',
    next: 'അടുത്തത്',
    done: 'പൂർത്തിയായി',
    confirm: 'സ്ഥിരീകരിക്കുക',
    print: 'പ്രിന്റ്',
    download: 'ഡൗൺലോഡ്',
    upload: 'അപ്‌ലോഡ്',
    view: 'കാണുക',
    add: 'ചേർക്കുക',
    loading: 'പ്രവർത്തിക്കുന്നു...',
    yearsOld: 'വയസ്സ്',
    bloodGroupLabel: 'രക്തഗ്രൂപ്പ്',
    allergiesLabel: 'അലർജികൾ',
    chronicConditionsLabel: 'നിലവിലെ അസുഖങ്ങൾ',
    activeMedsLabel: 'കഴിക്കുന്ന മരുന്നുകൾ',
    notesLabel: 'കുറിപ്പുകൾ',
    statusLabel: 'നില',
    dateLabel: 'തീയതി',
    actionsLabel: 'പ്രവർത്തനങ്ങൾ',
    copyInfo: 'പകർത്തുക',
    copied: 'പകർത്തി!',

    sosEmergency: 'എമർജൻസി SOS',
    doctorSummary: 'ഡോക്ടർ സംഗ്രഹം',
    vaultBackup: 'ഹെൽത്ത് വോൾട്ട്',
    logOut: 'ലോഗ് ഔട്ട്',
    logIn: 'ലോഗിൻ ചെയ്യുക',
    selectPatient: 'രോഗി പ്രൊഫൈൽ തിരഞ്ഞെടുക്കുക',
    enterApp: 'ആപ്പിലേക്ക് പ്രവേശിക്കുക',
    authenticating: 'ആധികാരികത പരിശോധിക്കുന്നു...',
    instantAccess: 'ഡെമോ പ്രവേശനം:',
    skipPin: 'പിൻ ഒഴിവാക്കുക',
    demoPinHint: 'ഡെമോ പിൻ (1234)',
    pinLabel: 'സുരക്ഷാ പിൻ',
    pinPlaceholder: '4-അക്ക പിൻ നൽകുക',
    rememberSession: 'സെഷൻ ഓർമ്മിക്കുക',
    hipaaSecurity: 'സുരക്ഷിത ഹെൽത്ത് സെഷൻ',
    chooseProfile: 'രോഗി പ്രൊഫൈൽ തിരഞ്ഞെടുക്കുക',

    emailOrPhone: 'ഇമെയിൽ അല്ലെങ്കിൽ ഫോൺ നമ്പർ',
    emailOrPhonePlaceholder: 'name@example.com അല്ലെങ്കിൽ +91 98765 43210',
    password: 'പാസ്‌വേഡ്',
    passwordPlaceholder: 'നിങ്ങളുടെ പാസ്‌വേഡ് നൽകുക',
    loginButton: 'CuraMate ലോഗിൻ ചെയ്യുക',
    orQuickDemo: 'അല്ലെങ്കിൽ ഡെമോ പ്രൊഫൈൽ വഴി ഉടൻ പ്രവേശിക്കുക:',
    boyTagline: 'നിങ്ങളുടെ വിശ്വസ്ത ഇന്റലിജന്റ് ആരോഗ്യ സഹായി',
    replayAnimation: 'ആനിമേഷൻ വീണ്ടും കാണുക',

    register: 'രജിസ്റ്റർ ചെയ്യുക',
    registerTab: 'രജിസ്ട്രേഷൻ',
    loginTab: 'ലോഗിൻ',
    registerTitle: 'പുതിയ രോഗി രജിസ്ട്രേഷൻ',
    registerSubtitle: 'CuraMate-ലേക്ക് സ്വാഗതം! നിങ്ങളുടെ ആരോഗ്യ പ്രൊഫൈൽ ആരംഭിക്കുക',
    fullName: 'പൂർണ്ണ പേര്',
    fullNamePlaceholder: 'ഉദാ: രാഹുൽ കൃഷ്ണൻ',
    age: 'പ്രായം',
    gender: 'ലിംഗം',
    male: 'പുരുഷൻ',
    female: 'സ്ത്രീ',
    other: 'മറ്റുള്ളവ',
    bloodGroup: 'രക്തഗ്രൂപ്പ്',
    healthGoal: 'പ്രാഥമിക ആരോഗ്യ ലക്ഷ്യം',
    healthGoalPlaceholder: 'ഉദാ: പ്രമേഹ നിയന്ത്രണം, ഹൃദയാരോഗ്യം, പൊതു ക്ഷേമം',
    registerButton: 'പ്രൊഫൈൽ ഉണ്ടാക്കി പ്രവേശിക്കുക',
    alreadyHaveAccount: 'ഇതിനകം അക്കൗണ്ട് ഉണ്ടോ? ലോഗിൻ ചെയ്യുക',
    needAccount: 'പുതിയ രോഗിയാണോ? ഇവിടെ രജിസ്റ്റർ ചെയ്യുക',
    registrationSuccess: 'രജിസ്ട്രേഷൻ വിജയകരം! വോൾട്ടിലേക്ക് പ്രവേശിക്കുന്നു...',

    labReports: 'ലാബ് റിപ്പോർട്ടുകൾ',
    archivedInVault: 'വോൾട്ടിൽ സുരക്ഷിതം',
    medications: 'മരുന്നുകൾ',
    trackedSafety: 'കൃത്യമായി ട്രാക്ക് ചെയ്യുന്നു',
    patientProfiles: 'രോഗി പ്രൊഫൈലുകൾ',
    availableToLogin: 'പ്രവേശനത്തിന് ലഭ്യമാണ്',
    healthIndex: 'ആരോഗ്യ സൂചിക',
    moderateControl: 'മിതമായ നിയന്ത്രണം',
    fastingGlucose: 'ഫാസ്റ്റിംഗ് ഗ്ലൂക്കോസ്',
    hba1c: 'HbA1c (ശരാശരി 3 മാസം)',
    ldlCholesterol: 'എൽഡിഎൽ കൊളസ്ട്രോൾ',
    bmi: 'ബോഡി മാസ് ഇൻഡക്സ് (BMI)',
    elevated: 'കൂടുതൽ',
    improved: 'മെച്ചപ്പെട്ടു',
    borderline: 'അതിർത്തിയിൽ',
    normal: 'സാധാരണം',
    optimal: 'ഏറ്റവും മികച്ചത്',
    underweight: 'ഭാരക്കുറവ്',
    overweight: 'അമിതഭാരം',
    obese: 'അമിതവണ്ണം',

    abnormalBiomarkers: 'ശ്രദ്ധിക്കേണ്ട അസാധാരണ ബയോമാർക്കറുകൾ',
    abnormalSubtitle: 'സമീപകാല പരിശോധനകളിൽ റെഫറൻസ് പരിധിക്ക് പുറത്തുള്ള ഘടകങ്ങൾ',
    allBiomarkersNormal: 'എല്ലാ ബയോമാർക്കറുകളും സാധാരണ പരിധിയിൽ',
    allBiomarkersNormalDesc: 'നിലവിലെ ലാബ് പാരാമീറ്ററുകൾ പൂർണ്ണമായും നിയന്ത്രണത്തിലാണ്.',
    todayMedicationAdherence: 'ഇന്നത്തെ മരുന്ന് കൃത്യത',
    takenToday: 'ഇന്ന് കഴിച്ചു',
    viewAllMeds: 'മരുന്ന് വിവരങ്ങൾ കാണുക',
    recentLabReports: 'സമീപകാല ലാബ് റിപ്പോർട്ടുകൾ',
    viewVault: 'മുഴുവൻ വോൾട്ടും കാണുക',
    healthInsights: 'വ്യക്തിഗത ക്ലിനിക്കൽ ആരോഗ്യ നിർദ്ദേശങ്ങൾ',
    viewFullReport: 'പൂർണ്ണ റിപ്പോർട്ട് കാണുക',
    testDate: 'പരിശോധനാ തീയതി',
    doctorNotes: 'ഡോക്ടറുടെ കുറിപ്പുകൾ',
    keyHighlights: 'പ്രധാന കണ്ടെത്തലുകൾ',
    cameraScanner: 'ക്യാമറ റിപ്പോർട്ട് സ്കാനർ',
    cameraScannerDesc: 'പേപ്പർ ലാബ് റിപ്പോർട്ടുകളുടെ ഫോട്ടോ നേരിട്ട് പകർത്തുക.',
    biomarkerTrends: 'ബയോമാർക്കർ ട്രെൻഡുകൾ',
    biomarkerTrendsDesc: 'ഗ്ലൂക്കോസ്, കൊളസ്ട്രോൾ മാറ്റങ്ങൾ ചാർട്ടിൽ താരതമ്യം ചെയ്യുക.',
    medicationSafety: 'മരുന്ന് സുരക്ഷാ സംവിധാനം',
    medicationSafetyDesc: 'മരുന്ന് ഇടപെടലുകളും ദൈനംദിന ഓർമ്മപ്പെടുത്തലുകളും.',
    voiceCompanion: 'എഐ വോയ്‌സ് കമ്പാനിയൻ',
    voiceCompanionDesc: 'വിദഗ്ദ്ധ ഡോക്ടർ ശബ്ദങ്ങളിൽ സംസാരിച്ച് സംശയങ്ങൾ തീർക്കുക.',
    disclaimer: 'CuraMate AI ഒരു വിജ്ഞാനപ്രദമായ ആരോഗ്യ സഹായിയാണ്. ഇത് ഡോക്ടറുടെ നേരിട്ടുള്ള പരിശോധനയ്ക്കോ അടിയന്തര ചികിത്സയ്ക്കോ പകരമല്ല.',

    fullBreakdown: 'പൂർണ്ണ വിവരണം',
    keyClinicalTakeaways: 'പ്രധാന കണ്ടെത്തലുകൾ:',
    paramsRequiringAttention: 'ശ്രദ്ധിക്കേണ്ട ആരോഗ്യ ഘടകങ്ങൾ',
    viewBiomarkerTrends: 'ബയോമാർക്കർ ട്രെൻഡുകൾ കാണുക →',
    storedVaultStatus: 'വോൾട്ട് നില',
    healthVaultEmpty: 'വോൾട്ടിൽ വിവരങ്ങളൊന്നുമില്ല',
    noReportsStoredDesc: 'റിപ്പോർട്ടുകൾ ഒന്നും ലഭ്യമല്ല:',
    recordFirstLabTest: 'ആദ്യ റിപ്പോർട്ട് ചേർക്കുക',
    uploadReportAction: 'റിപ്പോർട്ട് ചേർക്കുക',
    uploadReportActionDesc: 'വിശകലനം ചെയ്യുക',
    aiHealthChatAction: 'എഐ ചാറ്റ്',
    aiHealthChatActionDesc: 'ആരോഗ്യ സംശയങ്ങൾ',
    symptomTriageAction: 'ലക്ഷണ പരിശോധന',
    symptomTriageActionDesc: 'ലക്ഷണങ്ങൾ പരിശോധിക്കുക',
    compareLabsAction: 'റിപ്പോർട്ടുകൾ താരതമ്യം',
    compareLabsActionDesc: 'ട്രെൻഡ് ചാർട്ടുകൾ',
    todaysRegimen: 'ഇന്നത്തെ മരുന്നുകൾ',
    takenCountLabel: 'കഴിച്ചു',
    openMedCabinet: 'മരുന്നുകളുടെ പട്ടിക തുറക്കുക →',
    noPrescriptionsInVault: 'മരുന്നുകൾ രേഖപ്പെടുത്തിയിട്ടില്ല',
    noPrescriptionsDesc: 'മരുന്നുകളുടെ വിവരങ്ങൾ ശൂന്യമാണ്.',
    addFirstPrescription: 'ആദ്യ മരുന്ന് ചേർക്കുക',
    nextDoctorAgenda: 'അടുത്ത ഡോക്ടർ സന്ദർശനം',
    recommendationPrefix: 'നിർദ്ദേശം:',
    noClinicalAgendaDesc: 'ഡോക്ടറോട് ചോദിക്കാനുള്ള കാര്യങ്ങൾക്കായി ലാബ് റിപ്പോർട്ട് ചേർക്കുക.',

    reportsVaultTitle: 'മെഡിക്കൽ റിപ്പോർട്ടുകൾ വോൾട്ട്',
    reportsVaultSubtitle: 'എഐ ഡോക്യുമെന്റ് പരിശോധനയും ഒസിആർ വിശകലനവും',
    activeAnalysisSubTab: 'നിലവിലെ റിപ്പോർട്ട് വിശകലനം',
    archiveVaultSubTab: 'മുൻകാല റിപ്പോർട്ടുകൾ',
    scanWithCameraBtn: 'ക്യാമറ വഴി സ്കാൻ ചെയ്യുക',
    recordPastTestBtn: 'പഴയ റിപ്പോർട്ട് ചേർക്കുക',
    uploadReportBtn: 'റിപ്പോർട്ട് അപ്‌ലോഡ് ചെയ്യുക',
    exportVaultBtn: 'ബാക്കപ്പ് എടുക്കുക',
    searchBiomarkers: 'ബയോമാർക്കറുകൾ തിരയുക...',
    statusFilterAll: 'എല്ലാ നിലകളും',
    statusFilterAbnormal: 'അസാധാരണമായവ മാത്രം',
    statusFilterNormal: 'സാധാരണമായവ മാത്രം',
    allCategories: 'എല്ലാ വിഭാഗങ്ങളും',
    noReportsFound: 'റിപ്പോർട്ടുകൾ ഒന്നും ലഭ്യമല്ല',
    executiveSummaryTitle: 'ക്ലിനിക്കൽ സംഗ്രഹം',
    keyFindingsTitle: 'പ്രധാന കണ്ടെത്തലുകൾ',
    abnormalBiomarkersTitle: 'ശ്രദ്ധിക്കേണ്ട ഘടകങ്ങൾ',
    allBiomarkersTestedTitle: 'പരിശോധിച്ച എല്ലാ ഘടകങ്ങളും',
    doctorQuestionsTitle: 'ഡോക്ടറോട് ചോദിക്കേണ്ട ചോദ്യങ്ങൾ',
    lifestyleRecommendationsTitle: 'ജീവിതശൈലി & ഭക്ഷണ നിർദ്ദേശങ്ങൾ',
    clinicalNotesTagsTitle: 'വ്യക്തിഗത കുറിപ്പുകളും ടാഗുകളും',
    saveNotesBtn: 'കുറിപ്പുകൾ സേവ് ചെയ്യുക',
    deleteReportBtn: 'റിപ്പോർട്ട് ഡിലീറ്റ് ചെയ്യുക',
    compareReportBtn: 'മുൻ റിപ്പോർട്ടുമായി താരതമ്യം',
    askAiBiomarkerBtn: 'എഐയോട് ചോദിക്കുക',

    compareTitle: 'ബയോമാർക്കർ ട്രെൻഡുകളും താരതമ്യവും',
    compareSubtitle: 'സമയത്തിനനുസരിച്ച് ഗ്ലൂക്കോസ്, കൊളസ്ട്രോൾ വ്യതിയാനങ്ങൾ നിരീക്ഷിക്കുക',
    selectFirstReport: 'ആദ്യ റിപ്പോർട്ട് (പഴയത്)',
    selectSecondReport: 'രണ്ടാമത്തെ റിപ്പോർട്ട് (പുതിയത്)',
    comparingReports: 'താരതമ്യം ചെയ്യുന്നു',
    deltaLabel: 'വ്യത്യാസം (ഡെൽറ്റ)',
    improvingStatus: 'മെച്ചപ്പെടുന്നു',
    decliningStatus: 'കൂടുന്നു / വഷളാകുന്നു',
    stableStatus: 'സ്ഥിരതയുള്ളത്',
    chartViewLabel: 'ഗ്രാഫിക്കൽ ട്രെൻഡ് ചാർട്ട്',
    tableComparisonLabel: 'പട്ടിക താരതമ്യം',
    noCompareReportsDesc: 'താരതമ്യം ചെയ്യുന്നതിന് കുറഞ്ഞത് രണ്ട് റിപ്പോർട്ടുകൾ ആവശ്യമാണ്.',

    medicationsTitle: 'മരുന്നുകളുടെ വോൾട്ടും സുരക്ഷാ സംവിധാനവും',
    medicationsSubtitle: 'ഡോസുകൾ, പാർശ്വഫലങ്ങൾ, അലാറം സമയം എന്നിവ നിരീക്ഷിക്കുക',
    addMedicationBtn: 'മരുന്ന് ചേർക്കുക',
    searchMedsPlaceholder: 'മരുന്നുകൾ തിരയുക...',
    activeMedsTitle: 'നിലവിലെ മരുന്നുകൾ',
    safetyAlertsInteractions: 'മരുന്ന് പരസ്പര പ്രതിപ്രവർത്തനങ്ങൾ',
    testInteractionTitle: 'രണ്ട് മരുന്നുകൾ പരിശോധിക്കുക',
    checkInteractionsBtn: 'പരിശോധിക്കുക',
    severityLabel: 'തീവ്രത',
    timingLabel: 'സമയം',
    frequencyLabel: 'ആവൃത്തി',
    reminderTimeLabel: 'അലാറം ഓർമ്മപ്പെടുത്തൽ',
    markTakenBtn: 'കഴിച്ചതായി അടയാളപ്പെടുത്തുക',
    takenStatus: 'കഴിച്ചു',
    testAlarmBtn: 'അലാറം പരീക്ഷിക്കുക',
    snoozeBtn: 'സ്നൂസ് ചെയ്യുക',

    symptomCheckerTitle: 'ലക്ഷണ പരിശോധനയും ട്രയേജും',
    symptomCheckerSubtitle: 'നിങ്ങളുടെ ലക്ഷണങ്ങൾ വിലയിരുത്തി പ്രാഥമിക നിർദ്ദേശങ്ങൾ നേടുക',
    selectBodyRegionTitle: '1. ശരീര ഭാഗം തിരഞ്ഞെടുക്കുക',
    selectSymptomsTitle: '2. ലക്ഷണങ്ങൾ തിരഞ്ഞെടുക്കുക',
    severityTitle: '3. തീവ്രത തോത് (1 - 10)',
    mild: 'നേരിയത്',
    moderate: 'മിതമായത്',
    severe: 'കഠിനമായത്',
    durationTitle: '4. ലക്ഷണങ്ങളുടെ ദൈർഘ്യം',
    notesTitle: '5. മറ്റ് വിവരങ്ങൾ (നിർബന്ധമില്ല)',
    runTriageBtn: 'പരിശോധന നടത്തുക',
    evaluatingTriage: 'ലക്ഷണങ്ങൾ പരിശോധിക്കുന്നു...',
    triageResultsTitle: 'ക്ലിനിക്കൽ പരിശോധനാ ഫലം',
    urgencyLabel: 'അടിയന്തര സ്വഭാവം',
    possibleCausesTitle: 'സാധ്യതയുള്ള കാരണങ്ങൾ',
    emergencyDisclaimer: 'കഠിനമായ നെഞ്ചുവേദനയോ ശ്വാസതടസ്സമോ ഉണ്ടെങ്കിൽ ഉടൻ അടിയന്തര ചികിത്സ തേടുക.',

    dietTitle: 'ഭക്ഷണക്രമവും ജീവിതശൈലി നിർദ്ദേശങ്ങളും',
    dietSubtitle: 'നിങ്ങളുടെ ആരോഗ്യ പരിശോധനാ ഫലങ്ങൾക്ക് അനുസൃതമായ ഭക്ഷണക്രമം',
    sevenDayPlanTitle: '7 ദിവസത്തെ ഭക്ഷണക്രമം',
    breakfastLabel: 'പ്രഭാതഭക്ഷണം',
    lunchLabel: 'ഉച്ചഭക്ഷണം',
    dinnerLabel: 'അത്താഴം',
    snackLabel: 'ലഘുഭക്ഷണം',
    foodsToEmphasizeTitle: 'കഴിക്കേണ്ട ഭക്ഷണങ്ങൾ',
    foodsToAvoidTitle: 'ഒഴിവാക്കേണ്ട ഭക്ഷണങ്ങൾ',
    hydrationAdviceTitle: 'ജലാംശം & ആരോഗ്യം',
    exerciseAdviceTitle: 'വ്യായാമം',
    sleepStressTitle: 'ഉറക്കവും മാനസികാരോഗ്യവും',

    emergencyModalTitle: 'എമർജൻസി SOS മെഡിക്കൽ കാർഡ്',
    callEmergencyBtn: 'അടിയന്തര നമ്പറിലേക്ക് വിളിക്കുക (112)',
    emergencyIdCard: 'രോഗിയുടെ മെഡിക്കൽ പ്രൊഫൈൽ',
    doctorSummaryTitle: 'ഡോക്ടർ സന്ദർശന സംഗ്രഹം',
    printSummaryBtn: 'പ്രിന്റ് ചെയ്യുക',
    backupModalTitle: 'ഡാറ്റാ ബാക്കപ്പും വോൾട്ടും',
    exportBackupBtn: 'ബാക്കപ്പ് ഡൗൺലോഡ്',
    importBackupBtn: 'ബാക്കപ്പ് റീസ്റ്റോർ',
    resetVaultBtn: 'വോൾട്ട് റീസെറ്റ് ചെയ്യുക',
    alarmModalTitle: 'മരുന്ന് കഴിക്കാനുള്ള സമയമായി',
    timeToTake: 'കഴിക്കേണ്ട മരുന്ന്:',
    snooze10Min: '10 മിനിറ്റ് സ്നൂസ് ചെയ്യുക',
    dismissAlarm: 'ഒഴിവാക്കുക',
    androidModalTitle: 'ആൻഡ്രോയിഡ് ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക',

    // Personalized Health Tips
    dailyPersonalizedTips: 'ദിവസേനയുള്ള വ്യക്തിഗത ആരോഗ്യ നിർദ്ദേശങ്ങൾ',
    todaysSynthesis: 'ഇന്നത്തെ സംഗ്രഹം',
    dailyProgress: 'ദിവസേനയുള്ള പുരോഗതി',
    completedLabel: 'പൂർത്തിയായി',
    allTips: 'എല്ലാ നിർദ്ദേശങ്ങളും',
    nutritionAndDiet: 'പോഷകാഹാരവും ഭക്ഷണക്രമവും',
    medicationProtocol: 'മരുന്ന് ചിട്ട',
    lifestyleAndHabit: 'ജീവിതശൈലിയും ശീലങ്ങളും',
    clinicalCaution: 'ക്ലിനിക്കൽ ജാഗ്രത',

    // Chat View
    chatAssistantTitle: 'ക്യൂറാമേറ്റ് എഐ ക്ലിനിക്കൽ അസിസ്റ്റന്റ്',
    chatDirectMode: 'ലളിതവും വ്യക്തവുമായ ശൈലി',
    chatPlaceholder: 'ചോദ്യങ്ങൾ ചോദിക്കുക അല്ലെങ്കിൽ റിപ്പോർട്ടുകൾ അറ്റാച്ചുചെയ്യുക...',
    listeningPlaceholder: 'ശ്രദ്ധിക്കുന്നു... നിങ്ങളുടെ ചോദ്യം വ്യക്തമായി സംസാരിക്കുക...',
    voiceMicTooltip: 'വോയ്‌സ് ഇൻപുട്ട്: സംസാരിച്ച് ചോദ്യങ്ങൾ ചോദിക്കുക',
    sendMessage: 'അയക്കുക',
    dropFilesHere: 'മെഡിക്കൽ റിപ്പോർട്ട് ഫയലുകൾ ഇവിടെ ഇടുക',
    clearConversation: 'സംഭാഷണം ക്ലിയർ ചെയ്യുക',
    storedInVault: 'വോൾട്ടിൽ സൂക്ഷിച്ചു',
    saveToVault: 'വോൾട്ടിലേക്ക് സൂക്ഷിക്കുക',
  },

  hi: {
    appName: 'क्यूरा-मेट एआई (CuraMate)',
    portalBadge: 'क्लिनिकल पोर्टल',
    portalSubtitle: 'बुद्धिमान चिकित्सा सहायक एवं स्वास्थ्य रिकॉर्ड वॉल्ट',
    welcomeToPortal: 'आपके क्लिनिकल स्वास्थ्य डैशबोर्ड में आपका स्वागत है',
    portalDescription: 'लैब जांच देखें, पेपर रिपोर्ट की फोटो लें, बायोमार्कर प्रवृत्तियों को ट्रैक करें और क्लिनिकल एआई से परामर्श लें।',
    activeHealthMonitoring: 'सक्रिय स्वास्थ्य निगरानी',
    lastSyncedToday: 'आज सिंक किया गया',
    welcomeBack: 'वापसी पर स्वागत है',

    tabDashboard: 'डैशबोर्ड',
    tabReports: 'मेडिकल रिपोर्ट',
    tabCompare: 'ट्रेंड तुलना',
    tabChat: 'एआई मेडिकल चैट',
    tabMedications: 'दवाइयाँ',
    tabSymptoms: 'लक्षण परीक्षक',
    tabDiet: 'आहार और जीवनशैली',
    tabDictionary: 'चिकित्सा शब्दावली',
    tabData: 'स्वास्थ्य डेटा',

    // Common
    search: 'खोजें',
    filter: 'फ़िल्टर',
    all: 'सभी',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    back: 'पीछे',
    next: 'आगे',
    done: 'पूर्ण',
    confirm: 'पुष्टि करें',
    print: 'प्रिंट करें',
    download: 'डाउनलोड',
    upload: 'अपलोड',
    view: 'देखें',
    add: 'जोड़ें',
    loading: 'लोड हो रहा है...',
    yearsOld: 'वर्ष',
    bloodGroupLabel: 'रक्त समूह',
    allergiesLabel: 'एलर्जी',
    chronicConditionsLabel: 'दीर्घकालिक बीमारियां',
    activeMedsLabel: 'सक्रिय दवाइयाँ',
    notesLabel: 'नोट्स',
    statusLabel: 'स्थिति',
    dateLabel: 'तारीख',
    actionsLabel: 'क्रियाएँ',
    copyInfo: 'कॉपी करें',
    copied: 'कॉपी हो गया!',

    sosEmergency: 'आपातकालीन SOS',
    doctorSummary: 'डॉक्टर सारांश',
    vaultBackup: 'स्वास्थ्य वॉल्ट',
    logOut: 'लॉग आउट',
    logIn: 'लॉग इन करें और ऐप में प्रवेश करें',
    selectPatient: 'रोगी प्रोफ़ाइल चुनें',
    enterApp: 'स्वास्थ्य ऐप में प्रवेश करें',
    authenticating: 'प्रमाणित हो रहा है...',
    instantAccess: 'सीधे प्रवेश करें:',
    skipPin: 'पिन छोड़ें',
    demoPinHint: 'डेमो पिन का उपयोग करें (1234)',
    pinLabel: 'सुरक्षा एक्सेस पिन',
    pinPlaceholder: '4 अंकों का पिन दर्ज करें',
    rememberSession: 'सत्र याद रखें',
    hipaaSecurity: 'सुरक्षित स्वास्थ्य सत्र',
    chooseProfile: 'रोगी प्रोफ़ाइल का चयन करें',

    emailOrPhone: 'ईमेल या फ़ोन नंबर',
    emailOrPhonePlaceholder: 'name@example.com या +91 98765 43210',
    password: 'पासवर्ड',
    passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
    loginButton: 'CuraMate में लॉग इन करें',
    orQuickDemo: 'या डेमो प्रोफ़ाइल के साथ त्वरित पहुँच:',
    boyTagline: 'आपका व्यक्तिगत बुद्धिमान स्वास्थ्य साथी',
    replayAnimation: 'एनिमेशन पुनः देखें',

    register: 'पंजीकरण करें',
    registerTab: 'नया पंजीकरण',
    loginTab: 'लॉग इन',
    registerTitle: 'नए रोगी का पंजीकरण',
    registerSubtitle: 'CuraMate में आपका स्वागत है! अपनी व्यक्तिगत स्वास्थ्य प्रोफ़ाइल बनाएं',
    fullName: 'पूरा नाम',
    fullNamePlaceholder: 'उदा: राहुल शर्मा',
    age: 'आयु',
    gender: 'लिंग',
    male: 'पुरुष',
    female: 'महिला',
    other: 'अन्य',
    bloodGroup: 'रक्त समूह (Blood Group)',
    healthGoal: 'मुख्य स्वास्थ्य फोकस',
    healthGoalPlaceholder: 'उदा: मधुमेह नियंत्रण, हृदय स्वास्थ्य, सामान्य तंदुरुस्ती',
    registerButton: 'स्वास्थ्य प्रोफ़ाइल बनाएं और प्रवेश करें',
    alreadyHaveAccount: 'पहले से पंजीकृत हैं? यहाँ साइन इन करें',
    needAccount: 'नए रोगी हैं? यहाँ पंजीकरण करें',
    registrationSuccess: 'प्रोफ़ाइल सफलतापूर्वक बनाई गई! CuraMate वॉल्ट में प्रवेश किया जा रहा है...',

    labReports: 'लैब रिपोर्ट',
    archivedInVault: 'वॉल्ट में सुरक्षित',
    medications: 'दवाइयाँ',
    trackedSafety: 'ट्रैक एवं सत्यापित',
    patientProfiles: 'रोगी प्रोफाइल',
    availableToLogin: 'लॉग इन के लिए उपलब्ध',
    healthIndex: 'स्वास्थ्य सूचकांक',
    moderateControl: 'मध्यम नियंत्रण',
    fastingGlucose: 'फास्टिंग ग्लूकोज',
    hba1c: 'एचबीए1सी (HbA1c)',
    ldlCholesterol: 'एलडीएल कोलेस्ट्रॉल',
    bmi: 'बीएमआई (BMI)',
    elevated: 'अधिक (Elevated)',
    improved: 'सुधार हुआ',
    borderline: 'सीमा रेखा',
    normal: 'सामान्य',
    optimal: 'उत्कृष्ट',
    underweight: 'कम वजन',
    overweight: 'अधिक वजन',
    obese: 'मोटापा',

    abnormalBiomarkers: 'असामान्य बायोमार्कर (ध्यान देने योग्य)',
    abnormalSubtitle: 'हाल की जांच में सामान्य सीमा से बाहर पाए गए मान',
    allBiomarkersNormal: 'सभी प्रमुख बायोमार्कर सामान्य सीमा में हैं',
    allBiomarkersNormalDesc: 'नवीनतम प्रयोगशाला परीक्षणों के सभी मानक स्वस्थ सीमा में हैं।',
    todayMedicationAdherence: 'आज की दवा अनुपालन स्थिति',
    takenToday: 'आज ली गई',
    viewAllMeds: 'दवा समय सारणी देखें',
    recentLabReports: 'हालिया प्रयोगशाला रिपोर्ट',
    viewVault: 'पूरा रिपोर्ट वॉल्ट देखें',
    healthInsights: 'व्यक्तिगत स्वास्थ्य परामर्श एवं अंतर्दृष्टि',
    viewFullReport: 'पूरी रिपोर्ट देखें',
    testDate: 'परीक्षण तिथि',
    doctorNotes: 'डॉक्टर की सलाह',
    keyHighlights: 'मुख्य बिंदु',
    cameraScanner: 'कैमरा डॉक्यूमेंट स्कैनर',
    cameraScannerDesc: 'अपनी पेपर लैब रिपोर्ट को सीधे कैमरे से स्कैन करें।',
    biomarkerTrends: 'बायोमार्कर रुझान रेखा',
    biomarkerTrendsDesc: 'ग्लूकोज, कोलेस्ट्रॉल और किडनी की कार्यप्रणाली का चार्ट देखें।',
    medicationSafety: 'दवा सुरक्षा प्रणाली',
    medicationSafetyDesc: 'दवा-भोजन परस्पर प्रभाव चेतावनी और दैनिक खुराक ट्रैकर।',
    voiceCompanion: 'एआई मेडिकल वॉयस साथी',
    voiceCompanionDesc: 'डॉक्टर के साथ सीधे बोलकर बातचीत और परामर्श करें।',
    disclaimer: 'CuraMate AI एक शैक्षिक स्वास्थ्य साथी है। यह आधिकारिक चिकित्सीय निदान या आपातकालीन देखभाल का विकल्प नहीं है।',

    fullBreakdown: 'पूर्ण विवरण',
    keyClinicalTakeaways: 'मुख्य निष्कर्ष:',
    paramsRequiringAttention: 'ध्यान देने योग्य मानक',
    viewBiomarkerTrends: 'बायोमार्कर ट्रेंड देखें →',
    storedVaultStatus: 'वॉल्ट स्थिति',
    healthVaultEmpty: 'स्वास्थ्य वॉल्ट खाली है',
    noReportsStoredDesc: 'कोई रिकॉर्ड संग्रहीत नहीं है:',
    recordFirstLabTest: 'पहला टेस्ट जोड़ें',
    uploadReportAction: 'रिपोर्ट अपलोड',
    uploadReportActionDesc: 'लैब टेस्ट समझें',
    aiHealthChatAction: 'एआई चैट',
    aiHealthChatActionDesc: 'व्यक्तिगत सलाह',
    symptomTriageAction: 'लक्षण जांच',
    symptomTriageActionDesc: 'स्वास्थ्य समस्याएं',
    compareLabsAction: 'लैब तुलना',
    compareLabsActionDesc: 'रुझान चार्ट',
    todaysRegimen: 'आज की दवाइयां',
    takenCountLabel: 'ली गईं',
    openMedCabinet: 'दवा कैबिनेट और चेतावनियां →',
    noPrescriptionsInVault: 'कोई दवा पंजीकृत नहीं है',
    noPrescriptionsDesc: 'दवा योजना वर्तमान में खाली है।',
    addFirstPrescription: 'पहली दवा जोड़ें',
    nextDoctorAgenda: 'अगली डॉक्टर मुलाकात एजेंडा',
    recommendationPrefix: 'सलाह:',
    noClinicalAgendaDesc: 'चर्चा बिंदु उत्पन्न करने के लिए लैब रिपोर्ट अपलोड करें।',

    reportsVaultTitle: 'मेडिकल रिपोर्ट वॉल्ट',
    reportsVaultSubtitle: 'एआई-संचालित निदान दस्तावेज़ विश्लेषण एवं ओसीआर',
    activeAnalysisSubTab: 'सक्रिय रिपोर्ट विश्लेषण',
    archiveVaultSubTab: 'संग्रह वॉल्ट एवं इतिहास',
    scanWithCameraBtn: 'कैमरा से स्कैन करें',
    recordPastTestBtn: 'पिछला टेस्ट जोड़ें',
    uploadReportBtn: 'रिपोर्ट अपलोड एवं विश्लेषण',
    exportVaultBtn: 'वॉल्ट बैकअप',
    searchBiomarkers: 'बायोमार्कर खोजें...',
    statusFilterAll: 'सभी स्थितियां',
    statusFilterAbnormal: 'केवल असामान्य',
    statusFilterNormal: 'केवल सामान्य',
    allCategories: 'सभी श्रेणियां',
    noReportsFound: 'कोई रिपोर्ट नहीं मिली',
    executiveSummaryTitle: 'कार्यकारी क्लिनिकल सारांश',
    keyFindingsTitle: 'मुख्य नैदानिक निष्कर्ष',
    abnormalBiomarkersTitle: 'ध्यान देने योग्य बायोमार्कर',
    allBiomarkersTestedTitle: 'परीक्षण किए गए सभी बायोमार्कर',
    doctorQuestionsTitle: 'डॉक्टर से पूछने योग्य प्रश्न',
    lifestyleRecommendationsTitle: 'जीवनशैली और आहार संबंधी सुझाव',
    clinicalNotesTagsTitle: 'व्यक्तिगत नोट्स और टैग',
    saveNotesBtn: 'नोट्स सहेजें',
    deleteReportBtn: 'रिपोर्ट हटाएं',
    compareReportBtn: 'पिछले से तुलना करें',
    askAiBiomarkerBtn: 'एआई से पूछें',

    compareTitle: 'बायोमार्कर रुझान एवं प्रयोगशाला तुलना',
    compareSubtitle: 'समय के साथ ग्लूकोज, लिपिड और अंग कार्यप्रणाली में बदलाव ट्रैक करें',
    selectFirstReport: 'प्रारंभिक रिपोर्ट (पिछली)',
    selectSecondReport: 'तुलना रिपोर्ट (हालिया)',
    comparingReports: 'तुलना की जा रही है',
    deltaLabel: 'परिवर्तन (डेल्टा)',
    improvingStatus: 'सुधार',
    decliningStatus: 'गिरावट / वृद्धि',
    stableStatus: 'स्थिर',
    chartViewLabel: 'ग्राफिकल रुझान चार्ट',
    tableComparisonLabel: 'तालिका तुलना',
    noCompareReportsDesc: 'तुलना करने के लिए कम से कम दो रिपोर्ट आवश्यक हैं।',

    medicationsTitle: 'दवा कैबिनेट एवं फार्माकोलॉजी सुरक्षा प्रणाली',
    medicationsSubtitle: 'खुराक, दवा-भोजन परस्पर प्रभाव और अलार्म ट्रैक करें',
    addMedicationBtn: 'नई दवा जोड़ें',
    searchMedsPlaceholder: 'दवा खोजें...',
    activeMedsTitle: 'सक्रिय दवाइयाँ',
    safetyAlertsInteractions: 'दवा परस्पर प्रभाव परीक्षक',
    testInteractionTitle: 'दो दवाओं का परीक्षण करें',
    checkInteractionsBtn: 'जांचें',
    severityLabel: 'गंभीरता',
    timingLabel: 'समय',
    frequencyLabel: 'आवृत्ति',
    reminderTimeLabel: 'खुराक अलार्म',
    markTakenBtn: 'ली गई दर्ज करें',
    takenStatus: 'ली गई',
    testAlarmBtn: 'अलार्म टेस्ट करें',
    snoozeBtn: 'स्नूज़ करें',

    symptomCheckerTitle: 'क्लिनिकल लक्षण परीक्षक एवं ट्रायज',
    symptomCheckerSubtitle: 'लक्षणों का मूल्यांकन और तत्काल प्राथमिक मार्गदर्शन',
    selectBodyRegionTitle: '1. शरीर का क्षेत्र चुनें',
    selectSymptomsTitle: '2. लक्षण चुनें',
    severityTitle: '3. गंभीरता स्तर (1 - 10)',
    mild: 'हल्का',
    moderate: 'मध्यम',
    severe: 'गंभीर',
    durationTitle: '4. लक्षणों की अवधि',
    notesTitle: '5. अतिरिक्त विवरण (वैकल्पिक)',
    runTriageBtn: 'क्लिनिकल मूल्यांकन चलाएं',
    evaluatingTriage: 'मूल्यांकन जारी है...',
    triageResultsTitle: 'क्लिनिकल मूल्यांकन परिणाम',
    urgencyLabel: 'तात्कालिकता स्तर',
    possibleCausesTitle: 'संभावित कारण',
    emergencyDisclaimer: 'छाती में तेज दर्द या सांस लेने में तकलीफ होने पर तुरंत आपातकालीन सहायता लें।',

    dietTitle: 'व्यक्तिगत पोषण एवं जीवनशैली योजना',
    dietSubtitle: 'आपके मेटाबॉलिक बायोमार्कर के अनुसार अनुकूलित',
    sevenDayPlanTitle: '7-दिवसीय भोजन सारणी',
    breakfastLabel: 'नाश्ता',
    lunchLabel: 'दोपहर का भोजन',
    dinnerLabel: 'रात का भोजन',
    snackLabel: 'स्वस्थ स्नैक',
    foodsToEmphasizeTitle: 'प्राथमिकता देने योग्य खाद्य पदार्थ',
    foodsToAvoidTitle: 'सीमित या परहेज करने योग्य',
    hydrationAdviceTitle: 'हाइड्रेशन एवं स्वास्थ्य',
    exerciseAdviceTitle: 'शारीरिक व्यायाम',
    sleepStressTitle: 'नींद एवं तनाव नियंत्रण',

    emergencyModalTitle: 'आपातकालीन एसओएस मेडिकल आईडी कार्ड',
    callEmergencyBtn: 'आपातकालीन नंबर पर कॉल करें (112)',
    emergencyIdCard: 'रोगी आपातकालीन प्रोफाइल',
    doctorSummaryTitle: 'डॉक्टर मुलाकात सारांश',
    printSummaryBtn: 'प्रिंट करें',
    backupModalTitle: 'स्वास्थ्य रिकॉर्ड वॉल्ट एवं बैकअप',
    exportBackupBtn: 'बैकअप डाउनलोड करें',
    importBackupBtn: 'बैकअप आयात करें',
    resetVaultBtn: 'वॉल्ट रीसेट करें',
    alarmModalTitle: 'दवा लेने का समय हो गया है',
    timeToTake: 'लेने का समय:',
    snooze10Min: '10 मिनट स्नूज़ करें',
    dismissAlarm: 'खारिज करें',
    androidModalTitle: 'एंड्रॉइड पर इंस्टॉल करें',

    // Personalized Health Tips
    dailyPersonalizedTips: 'दैनिक व्यक्तिगत स्वास्थ्य सुझाव',
    todaysSynthesis: 'आज का विश्लेषण',
    dailyProgress: 'दैनिक प्रगति',
    completedLabel: 'पूर्ण हुआ',
    allTips: 'सभी सिफारिशें',
    nutritionAndDiet: 'पोषण और आहार',
    medicationProtocol: 'दवा प्रोटोकॉल',
    lifestyleAndHabit: 'जीवनशैली और आदतें',
    clinicalCaution: 'क्लिनिकल सावधानी',

    // Chat View
    chatAssistantTitle: 'क्यूरा-मेट एआई क्लिनिकल सहायक',
    chatDirectMode: 'सरल एवं स्पष्ट मोड',
    chatPlaceholder: 'सवाल पूछें या रिपोर्ट फाइल संलग्न करें (PDF, फोटो)...',
    listeningPlaceholder: 'सुन रहा हूँ... अपनी रिपोर्ट या लक्षणों के बारे में बोलें...',
    voiceMicTooltip: 'आवाज से पूछें: अपनी रिपोर्ट के बारे में बोलकर सवाल करें',
    sendMessage: 'भेजें',
    dropFilesHere: 'मेडिकल रिपोर्ट फाइलें यहाँ डालें',
    clearConversation: 'बातचीत साफ़ करें',
    storedInVault: 'वॉल्ट में सुरक्षित',
    saveToVault: 'हेल्थ वॉल्ट में सहेजें',
  },

  te: {
    appName: 'క్యూరామేట్ ఏఐ (CuraMate)',
    portalBadge: 'క్లినికల్ పోర్టల్',
    portalSubtitle: 'తెలివైన వైద్య సహచరుడు & హెల్త్ రికార్డ్స్ వాల్ట్',
    welcomeToPortal: 'మీ క్లినికల్ హెల్త్ డాష్‌బోర్డ్‌కు స్వాగతం',
    portalDescription: 'ల్యాబ్ నివేదికలను సమీక్షించండి, నివేదికల ఫోటోలు తీయండి, బయోమార్కర్ ట్రెండ్‌లను ట్రాక్ చేయండి మరియు క్లినికల్ ఏఐతో సంప్రదించండి.',
    activeHealthMonitoring: 'యాక్టివ్ హెల్త్ మానిటరింగ్',
    lastSyncedToday: 'ఈ రోజు సింక్ చేయబడింది',
    welcomeBack: 'తిరిగి స్వాగతం',

    tabDashboard: 'డాష్‌బోర్డ్',
    tabReports: 'వైద్య నివేదికలు',
    tabCompare: 'ట్రెండ్ పోలిక',
    tabChat: 'ఏఐ మెడికల్ చాట్',
    tabMedications: 'మందులు',
    tabSymptoms: 'లక్షణాల తనిఖీ',
    tabDiet: 'ఆహారం & జీవనశైలి',
    tabDictionary: 'వైద్య పదకోశం',
    tabData: 'ఆరోగ్య సమాచారం',

    // Common
    search: 'వెతకండి',
    filter: 'ఫిల్టర్',
    all: 'అన్నీ',
    save: 'భద్రపరచు',
    cancel: 'రద్దు చేయి',
    close: 'మూసివేయి',
    delete: 'తొలగించు',
    edit: 'సవరించు',
    back: 'వెనుకకు',
    next: 'తరువాత',
    done: 'పూర్తయింది',
    confirm: 'నిర్ధారించండి',
    print: 'ప్రింట్',
    download: 'డౌన్‌లోడ్',
    upload: 'అప్‌లోడ్',
    view: 'చూడండి',
    add: 'జోడించు',
    loading: 'లోడ్ అవుతోంది...',
    yearsOld: 'సంవత్సరాలు',
    bloodGroupLabel: 'బ్లడ్ గ్రూప్',
    allergiesLabel: 'అలర్జీలు',
    chronicConditionsLabel: 'దీర్ఘకాలిక సమస్యలు',
    activeMedsLabel: 'వాడుతున్న మందులు',
    notesLabel: 'గమనికలు',
    statusLabel: 'స్థితి',
    dateLabel: 'తేదీ',
    actionsLabel: 'చర్యలు',
    copyInfo: 'కాపీ చేయండి',
    copied: 'కాపీ అయ్యింది!',

    sosEmergency: 'అత్యవసర SOS',
    doctorSummary: 'డాక్టర్ సారాంశం',
    vaultBackup: 'హెల్త్ వాల్ట్',
    logOut: 'లాగ్ అవుట్',
    logIn: 'లాగిన్ చేసి యాప్‌లోకి ప్రవేశించండి',
    selectPatient: 'రోగి ప్రొఫైల్‌ను ఎంచుకోండి',
    enterApp: 'యాప్‌లోకి ప్రవేశించండి',
    authenticating: 'ధృవీకరిస్తోంది...',
    instantAccess: 'నేరుగా ప్రవేశించండి:',
    skipPin: 'పిన్ అవసరం లేదు',
    demoPinHint: 'డెమో పిన్ ఉపయోగించండి (1234)',
    pinLabel: 'సెక్యూరిటీ పిన్',
    pinPlaceholder: '4 అంకెల పిన్ నమోదు చేయండి',
    rememberSession: 'సెషన్ గుర్తుంచుకో',
    hipaaSecurity: 'సురక్షిత ఆరోగ్య డేటా',
    chooseProfile: 'రోగి ప్రొఫైల్‌ను ఎంచుకోండి',

    emailOrPhone: 'ఈమెయిల్ లేదా ఫోన్ నంబర్',
    emailOrPhonePlaceholder: 'name@example.com లేదా +91 98765 43210',
    password: 'పాస్‌వర్డ్',
    passwordPlaceholder: 'మీ పాస్‌వర్డ్‌ను నమోదు చేయండి',
    loginButton: 'CuraMate లోకి లాగిన్ అవ్వండి',
    orQuickDemo: 'లేదా డెమో ప్రొఫైల్‌తో తక్షణ ప్రవేశం:',
    boyTagline: 'మీ తెలివైన వ్యక్తిగత వైద్య ఆరోగ్య సహచరుడు',
    replayAnimation: 'యానిమేషన్ మళ్లీ చూడండి',

    register: 'నమోదు చేసుకోండి',
    registerTab: 'కొత్త రోగి నమోదు',
    loginTab: 'లాగిన్',
    registerTitle: 'రోగి నమోదు',
    registerSubtitle: 'CuraMate కు స్వాగతం! మీ ఆరోగ్య ప్రొఫైల్‌ను ప్రారంభించండి',
    fullName: 'పూర్తి పేరు',
    fullNamePlaceholder: 'ఉదా: కిరణ్ కుమార్',
    age: 'వయస్సు',
    gender: 'లింగం',
    male: 'పురుషుడు',
    female: 'స్త్రీ',
    other: 'ఇతర',
    bloodGroup: 'బ్లడ్ గ్రూప్',
    healthGoal: 'ప్రధాన ఆరోగ్య లక్ష్యం',
    healthGoalPlaceholder: 'ఉదా: మధుమేహం నియంత్రణ, గుండె ఆరోగ్యం, సాధారణ శ్రేయస్సు',
    registerButton: 'ప్రొఫైల్ రూపొందించి ప్రవేశించండి',
    alreadyHaveAccount: 'ఇప్పటికే నమోదయ్యారా? ఇక్కడ లాగిన్ అవ్వండి',
    needAccount: 'కొత్త రోగినా? ఇక్కడ నమోదు చేసుకోండి',
    registrationSuccess: 'ప్రొఫైల్ విజయవంతంగా రూపొందించబడింది! ప్రవేశిస్తున్నారు...',

    labReports: 'ల్యాబ్ నివేదికలు',
    archivedInVault: 'వాల్ట్‌లో భద్రపరచబడింది',
    medications: 'మందులు',
    trackedSafety: 'ట్రాక్ చేయబడిన మందులు',
    patientProfiles: 'రోగి ప్రొఫైల్‌లు',
    availableToLogin: 'లాగిన్ కోసం సిద్ధంగా ఉంది',
    healthIndex: 'ఆరోగ్య సూచిక',
    moderateControl: 'మధ్యస్థ నియంత్రణ',
    fastingGlucose: 'ఫాస్టింగ్ గ్లూకోజ్',
    hba1c: 'హెచ్‌బిఎ1సి (HbA1c)',
    ldlCholesterol: 'ఎల్డిఎల్ కొలెస్ట్రాల్',
    bmi: 'బాడీ మాస్ ఇండెక్స్ (BMI)',
    elevated: 'ఎక్కువ (Elevated)',
    improved: 'మెరుగైనది',
    borderline: 'సరిహద్దులో ఉంది',
    normal: 'సాధారణం',
    optimal: 'ఉత్తమమైనది',
    underweight: 'తక్కువ బరువు',
    overweight: 'అధిక బరువు',
    obese: 'ఊబకాయం',

    abnormalBiomarkers: 'శ్రద్ధ వహించాల్సిన అసాధారణ బయోమార్కర్లు',
    abnormalSubtitle: 'ఇటీవలి ల్యాబ్ పరీక్షలలో సాధారణ పరిధి దాటిన విలువలు',
    allBiomarkersNormal: 'అన్ని బయోమార్కర్లు సాధారణ పరిధిలో ఉన్నాయి',
    allBiomarkersNormalDesc: 'తాజా ల్యాబ్ పరీక్షల ఫలితాలు ఆరోగ్యకరమైన పరిధిలో ఉన్నాయి.',
    todayMedicationAdherence: 'ఈ రోజు మందుల నియమపాలన',
    takenToday: 'ఈ రోజు తీసుకున్నారు',
    viewAllMeds: 'మందుల షెడ్యూల్ చూడండి',
    recentLabReports: 'ఇటీవలి ల్యాబ్ నివేదికలు',
    viewVault: 'పూర్తి నివేదికల వాల్ట్ చూడండి',
    healthInsights: 'వ్యక్తిగతీకరించిన ఆరోగ్య సూచనలు',
    viewFullReport: 'పూర్తి నివేదిక చూడండి',
    testDate: 'పరీక్ష తేదీ',
    doctorNotes: 'డాక్టర్ సలహాలు',
    keyHighlights: 'ముఖ్య అంశాలు',
    cameraScanner: 'కెమెరా డాక్యుమెంట్ స్కానర్',
    cameraScannerDesc: 'కాగితపు ల్యాబ్ నివేదికలను నేరుగా కెమెరాతో ఫోటో తీయండి.',
    biomarkerTrends: 'బయోమార్కర్ ట్రెండ్స్',
    biomarkerTrendsDesc: 'గ్లూకోజ్, కొలెస్ట్రాల్ మరియు కిడ్నీ పనితీరును చార్ట్‌లలో చూడండి.',
    medicationSafety: 'మందుల భద్రతా వ్యవస్థ',
    medicationSafetyDesc: 'ఆహార-ఔషధ పరస్పర చర్యల హెచ్చరికలు & రోజువారీ ట్రాకర్.',
    voiceCompanion: 'ఏఐ వాయిస్ మెడికల్ కంపానియన్',
    voiceCompanionDesc: 'డాక్టర్‌తో మాట్లాడినట్లుగా వాయిస్ సంభాషణలు చేయండి.',
    disclaimer: 'CuraMate AI అనేది ఒక విద్యాపరమైన ఆరోగ్య సహాయక వ్యవస్థ. ఇది అధికారిక వైద్య నిర్ధారణ లేదా అత్యవసర చికిత్సకు ప్రత్యామ్నాయం కాదు.',

    fullBreakdown: 'పూర్తి వివరాలు',
    keyClinicalTakeaways: 'ముఖ్య అంశాలు:',
    paramsRequiringAttention: 'శ్రద్ధ వహించాల్సిన అంశాలు',
    viewBiomarkerTrends: 'ట్రెండ్స్ చూడండి →',
    storedVaultStatus: 'వాల్ట్ స్థితి',
    healthVaultEmpty: 'వాల్ట్ ఖాళీగా ఉంది',
    noReportsStoredDesc: 'రికార్డులు ఏవీ లేవు:',
    recordFirstLabTest: 'మొదటి టెస్ట్ నమోదు చేయండి',
    uploadReportAction: 'నివేదిక అప్‌లోడ్',
    uploadReportActionDesc: 'ల్యాబ్ వివరణ',
    aiHealthChatAction: 'ఏఐ చాట్',
    aiHealthChatActionDesc: 'ఆరోగ్య సలహాలు',
    symptomTriageAction: 'లక్షణాల విశ్లేషణ',
    symptomTriageActionDesc: 'సమస్యల తనిఖీ',
    compareLabsAction: 'ల్యాబ్స్ పోల్చండి',
    compareLabsActionDesc: 'ట్రెండ్ చార్ట్‌లు',
    todaysRegimen: 'ఈ రోజు మందులు',
    takenCountLabel: 'తీసుకున్నారు',
    openMedCabinet: 'మందుల వివరాలు చూడండి →',
    noPrescriptionsInVault: 'మందులు నమోదు కాలేదు',
    noPrescriptionsDesc: 'మందుల వివరాలు ఖాళీగా ఉన్నాయి.',
    addFirstPrescription: 'మొదటి మందు నమోదు చేయండి',
    nextDoctorAgenda: 'తదుపరి డాక్టర్ సంప్రదింపు',
    recommendationPrefix: 'సిఫార్సు:',
    noClinicalAgendaDesc: 'చర్చనీయాంశాలు రూపొందించడానికి ల్యాబ్ నివేదికను అప్‌లోడ్ చేయండి.',

    reportsVaultTitle: 'మెడికల్ రిపోర్ట్స్ వాల్ట్',
    reportsVaultSubtitle: 'ఏఐ ఆధారిత నివేదిక విశ్లేషణ & OCR',
    activeAnalysisSubTab: 'ప్రస్తుత నివేదిక విశ్లేషణ',
    archiveVaultSubTab: 'ఆర్కైవ్ వాల్ట్ & చరిత్ర',
    scanWithCameraBtn: 'కెమెరా స్కాన్',
    recordPastTestBtn: 'గత పరీక్ష నమోదు',
    uploadReportBtn: 'నివేదిక అప్‌లోడ్',
    exportVaultBtn: 'వాల్ట్ బ్యాకప్',
    searchBiomarkers: 'బయోమార్కర్లు వెతకండి...',
    statusFilterAll: 'అన్ని స్థితులు',
    statusFilterAbnormal: 'అసాధారణమైనవి మాత్రమే',
    statusFilterNormal: 'సాధారణమైనవి మాత్రమే',
    allCategories: 'అన్ని విభాగాలు',
    noReportsFound: 'నివేదికలు కనుగొనబడలేదు',
    executiveSummaryTitle: 'క్లినికల్ సారాంశం',
    keyFindingsTitle: 'ముఖ్య రోగనిర్ధారణ అంశాలు',
    abnormalBiomarkersTitle: 'శ్రద్ధ వహించాల్సిన బయోమార్కర్లు',
    allBiomarkersTestedTitle: 'పరీక్షించిన అన్ని బయోమార్కర్లు',
    doctorQuestionsTitle: 'డాక్టర్‌ను అడగవలసిన ప్రశ్నలు',
    lifestyleRecommendationsTitle: 'జీవనశైలి మరియు ఆహార సలహాలు',
    clinicalNotesTagsTitle: 'నోట్స్ & ట్యాగ్‌లు',
    saveNotesBtn: 'నోట్స్ భద్రపరచండి',
    deleteReportBtn: 'నివేదిక తొలగించండి',
    compareReportBtn: 'గత నివేదికతో పోల్చండి',
    askAiBiomarkerBtn: 'ఏఐను అడగండి',

    compareTitle: 'బయోమార్కర్ ట్రెండ్స్ & పోలిక',
    compareSubtitle: 'కాలక్రమేణా మార్పులను పరిశీలించండి',
    selectFirstReport: 'ప్రారంభ నివేదిక (మునుపటిది)',
    selectSecondReport: 'పోలిక నివేదిక (ఇటీవలిది)',
    comparingReports: 'పోలుస్తోంది',
    deltaLabel: 'మార్పు (డెల్టా)',
    improvingStatus: 'మెరుగుపడుతోంది',
    decliningStatus: 'క్షీణిస్తోంది / పెరుగుతోంది',
    stableStatus: 'స్థిరంగా ఉంది',
    chartViewLabel: 'ట్రెండ్ చార్ట్ వీక్షణ',
    tableComparisonLabel: 'పట్టిక పోలిక',
    noCompareReportsDesc: 'పోల్చడానికి కనీసం రెండు నివేదికలు అవసరం.',

    medicationsTitle: 'మందుల క్యాబినెట్ & భద్రతా వ్యవస్థ',
    medicationsSubtitle: 'మోతాదులు, ఆహార-ఔషధ పరస్పర చర్యలు మరియు అలారాలను ట్రాక్ చేయండి',
    addMedicationBtn: 'మందును జోడించండి',
    searchMedsPlaceholder: 'మందులను వెతకండి...',
    activeMedsTitle: 'యాక్టివ్ మందుల షెడ్యూల్',
    safetyAlertsInteractions: 'ఔషధ పరస్పర చర్యల తనిఖీ',
    testInteractionTitle: 'రెండు మందుల పోలిక',
    checkInteractionsBtn: 'తనిఖీ చేయండి',
    severityLabel: 'తీవ్రత',
    timingLabel: 'సమయం',
    frequencyLabel: 'ఫ్రీక్వెన్సీ',
    reminderTimeLabel: 'రిమైండర్ సమయం',
    markTakenBtn: 'తీసుకున్నట్లు గుర్తించండి',
    takenStatus: 'తీసుకున్నారు',
    testAlarmBtn: 'అలారం పరీక్షించండి',
    snoozeBtn: 'స్నూజ్',

    symptomCheckerTitle: 'క్లినికల్ లక్షణాల తనిఖీ & ట్రయాజ్',
    symptomCheckerSubtitle: 'తీవ్రమైన మరియు దీర్ఘకాలిక లక్షణాల పరిశీలన',
    selectBodyRegionTitle: '1. శరీర భాగాన్ని ఎంచుకోండి',
    selectSymptomsTitle: '2. లక్షణాలను ఎంచుకోండి',
    severityTitle: '3. తీవ్రత స్థాయి (1 - 10)',
    mild: 'స్వల్పం',
    moderate: 'మధ్యస్థం',
    severe: 'తీవ్రమైనది',
    durationTitle: '4. లక్షణాల వ్యవధి',
    notesTitle: '5. అదనపు వివరాలు (ఐచ్ఛికం)',
    runTriageBtn: 'విశ్లేషణను ప్రారంభించండి',
    evaluatingTriage: 'విశ్లేషిస్తోంది...',
    triageResultsTitle: 'విశ్లేషణ ఫలితాలు',
    urgencyLabel: 'అత్యవసర స్థాయి',
    possibleCausesTitle: 'సాధ్యమయ్యే కారణాలు',
    emergencyDisclaimer: 'తీవ్రమైన ఛాతీ నొప్పి లేదా శ్వాస తీసుకోవడంలో ఇబ్బంది ఉంటే వెంటనే అత్యవసర చికిత్స పొందండి.',

    dietTitle: 'వ్యక్తిగత పోషకాహారం & జీవనశైలి',
    dietSubtitle: 'మీ ఆరోగ్య పరీక్షల ఆధారంగా రూపొందించిన ఆహార ప్రణాళిక',
    sevenDayPlanTitle: '7 రోజుల ఆహార ప్రణాళిక',
    breakfastLabel: 'అల్పాహారం',
    lunchLabel: 'మధ్యాహ్న భోజనం',
    dinnerLabel: 'రాత్రి భోజనం',
    snackLabel: 'స్నాక్',
    foodsToEmphasizeTitle: 'ఎక్కువగా తీసుకోవాల్సిన ఆహారాలు',
    foodsToAvoidTitle: 'పరిమితం చేయవలసిన ఆహారాలు',
    hydrationAdviceTitle: 'హైడ్రేషన్ & ఆరోగ్యం',
    exerciseAdviceTitle: 'వ్యాయామం',
    sleepStressTitle: 'నిద్ర & ఒత్తిడి నియంత్రణ',

    emergencyModalTitle: 'అత్యవసర SOS కార్డ్',
    callEmergencyBtn: 'అత్యవసర సేవలకు కాల్ చేయండి (112)',
    emergencyIdCard: 'రోగి అత్యవసర ప్రొఫైల్',
    doctorSummaryTitle: 'డాక్టర్ సంప్రదింపు సారాంశం',
    printSummaryBtn: 'ప్రింట్ చేయండి',
    backupModalTitle: 'హెల్త్ రికార్డ్స్ వాల్ట్ & బ్యాకప్',
    exportBackupBtn: 'బ్యాకప్ డౌన్‌లోడ్',
    importBackupBtn: 'బ్యాకప్ పునరుద్ధరించండి',
    resetVaultBtn: 'వాల్ట్ రీసెట్ చేయండి',
    alarmModalTitle: 'మందు తీసుకునే సమయం ఆసన్నమైంది',
    timeToTake: 'తీసుకోవాల్సిన మందు:',
    snooze10Min: '10 నిమిషాలు స్నూజ్',
    dismissAlarm: 'రద్దు చేయండి',
    androidModalTitle: 'ఆండ్రాయిడ్‌లో ఇన్‌స్టాల్ చేయండి',

    // Personalized Health Tips
    dailyPersonalizedTips: 'రోజువారీ వ్యక్తిగతీకరించిన ఆరోగ్య చిట్కాలు',
    todaysSynthesis: 'నేటి సంశ్లేషణ',
    dailyProgress: 'రోజువారీ పురోగతి',
    completedLabel: 'పూర్తయింది',
    allTips: 'అన్ని సిఫార్సులు',
    nutritionAndDiet: 'పోషకాహారం & ఆహారం',
    medicationProtocol: 'మందుల నియమావళి',
    lifestyleAndHabit: 'జీవనశైలి & అలవాట్లు',
    clinicalCaution: 'క్లినికల్ హెచ్చరిక',

    // Chat View
    chatAssistantTitle: 'క్యూరామేట్ AI క్లినికల్ అసిస్టెంట్',
    chatDirectMode: 'సులభమైన మరియు స్పష్టమైన మోడ్',
    chatPlaceholder: 'ప్రశ్నలు అడగండి లేదా రిపోర్టు ఫైళ్లను జతచేయండి...',
    listeningPlaceholder: 'వింటున్నాను... మీ ఆరోగ్య సమస్య లేదా రిపోర్టు గురించి మాట్లాడండి...',
    voiceMicTooltip: 'వాయిస్ ఇన్‌పుట్: మాట్లాడి ప్రశ్నలు అడగండి',
    sendMessage: 'పంపండి',
    dropFilesHere: 'మెడికల్ రిపోర్ట్ ఫైళ్లను ఇక్కడ వేయండి',
    clearConversation: 'చర్చను క్లియర్ చేయండి',
    storedInVault: 'వాల్ట్‌లో భద్రపరచబడింది',
    saveToVault: 'వాల్ట్‌లో సేవ్ చేయండి',
  },

  fr: {
    appName: 'CuraMate AI',
    portalBadge: 'Portail Clinique',
    portalSubtitle: 'Compagnon Médical Intelligent & Coffre de Santé',
    welcomeToPortal: 'Bienvenue sur Votre Tableau de Bord Médical',
    portalDescription: 'Consultez vos analyses, photographiez vos rapports papier, suivez vos biomarqueurs et échangez avec notre IA médicale.',
    activeHealthMonitoring: 'Surveillance Médicale Active',
    lastSyncedToday: 'Synchronisé aujourd’hui',
    welcomeBack: 'Bon retour',

    tabDashboard: 'Tableau de bord',
    tabReports: 'Rapports Médicaux',
    tabCompare: 'Comparer Tendances',
    tabChat: 'Chat Médical IA',
    tabMedications: 'Médicaments',
    tabSymptoms: 'Analyseur de Symptômes',
    tabDiet: 'Alimentation & Mode de Vie',
    tabDictionary: 'Termes Médicaux',
    tabData: 'Données de Santé',

    // Common
    search: 'Rechercher',
    filter: 'Filtrer',
    all: 'Tous',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    delete: 'Supprimer',
    edit: 'Modifier',
    back: 'Retour',
    next: 'Suivant',
    done: 'Terminé',
    confirm: 'Confirmer',
    print: 'Imprimer',
    download: 'Télécharger',
    upload: 'Téléverser',
    view: 'Afficher',
    add: 'Ajouter',
    loading: 'Chargement...',
    yearsOld: 'ans',
    bloodGroupLabel: 'Groupe Sanguin',
    allergiesLabel: 'Allergies',
    chronicConditionsLabel: 'Affections Chroniques',
    activeMedsLabel: 'Médicaments Actuels',
    notesLabel: 'Remarques',
    statusLabel: 'Statut',
    dateLabel: 'Date',
    actionsLabel: 'Actions',
    copyInfo: 'Copier',
    copied: 'Copié !',

    sosEmergency: 'Urgence SOS',
    doctorSummary: 'Résumé Médecin',
    vaultBackup: 'Coffre de Santé',
    logOut: 'Déconnexion',
    logIn: 'Se Connecter & Accéder à l’App',
    selectPatient: 'Sélectionner un Profil Patient',
    enterApp: 'Entrer dans l’Application',
    authenticating: 'Authentification en cours...',
    instantAccess: 'Accès Immédiat en tant que',
    skipPin: 'Passer le code PIN',
    demoPinHint: 'Utiliser le PIN démo (1234)',
    pinLabel: 'Code PIN de Sécurité',
    pinPlaceholder: 'Entrez votre code à 4 chiffres',
    rememberSession: 'Mémoriser la session',
    hipaaSecurity: 'Sécurité Médicale Renforcée',
    chooseProfile: 'Choisir le Profil Patient',

    emailOrPhone: 'E-mail ou Numéro de Téléphone',
    emailOrPhonePlaceholder: 'nom@exemple.com ou +33 6 12 34 56 78',
    password: 'Mot de passe',
    passwordPlaceholder: 'Entrez votre mot de passe',
    loginButton: 'Se Connecter à CuraMate',
    orQuickDemo: 'Ou Accès Immédiat avec Profil Démo :',
    boyTagline: 'Votre Compagnon Médical Intelligent',
    replayAnimation: 'Rejouer l’Intro',

    register: 'S’inscrire',
    registerTab: 'Nouveau Patient',
    loginTab: 'Connexion',
    registerTitle: 'Inscription Nouveau Patient',
    registerSubtitle: 'Bienvenue sur CuraMate ! Créez votre profil de santé pour commencer',
    fullName: 'Nom Complet',
    fullNamePlaceholder: 'ex. Marie Dupont',
    age: 'Âge',
    gender: 'Genre',
    male: 'Homme',
    female: 'Femme',
    other: 'Autre',
    bloodGroup: 'Groupe Sanguin',
    healthGoal: 'Objectif de Santé Principal',
    healthGoalPlaceholder: 'ex. Contrôle diabète, santé cardiaque, bien-être général',
    registerButton: 'Créer le Profil Médical & Entrer',
    alreadyHaveAccount: 'Déjà inscrit ? Connectez-vous ici',
    needAccount: 'Nouveau patient ? Inscrivez-vous ici',
    registrationSuccess: 'Profil créé avec succès ! Accès au coffre...',

    labReports: 'Rapports d’Analyse',
    archivedInVault: 'Archivés dans le Coffre',
    medications: 'Médicaments',
    trackedSafety: 'Suivis et Sécurisés',
    patientProfiles: 'Profils Patients',
    availableToLogin: 'Disponibles pour Connexion',
    healthIndex: 'Indice de Santé',
    moderateControl: 'Contrôle Modéré',
    fastingGlucose: 'Glycémie à Jeun',
    hba1c: 'HbA1c (Moy. 3 Mois)',
    ldlCholesterol: 'Cholestérol LDL',
    bmi: 'Indice de Masse Corporelle',
    elevated: 'Élevé',
    improved: 'Amélioré',
    borderline: 'Limite',
    normal: 'Normal',
    optimal: 'Optimal',
    underweight: 'Insuffisance pondérale',
    overweight: 'Surpoids',
    obese: 'Obésité',

    abnormalBiomarkers: 'Biomarqueurs Anormaux Nécessitant une Attention',
    abnormalSubtitle: 'Valeurs hors des normes de référence lors des dernières analyses',
    allBiomarkersNormal: 'Tous les Biomarqueurs dans les Normes',
    allBiomarkersNormalDesc: 'Les paramètres récents du laboratoire se situent dans les cibles cliniques.',
    todayMedicationAdherence: 'Observance Médicamenteuse du Jour',
    takenToday: 'pris aujourd’hui',
    viewAllMeds: 'Voir l’Horaire des Médicaments',
    recentLabReports: 'Derniers Rapports de Laboratoire',
    viewVault: 'Consulter le Coffre Complet',
    healthInsights: 'Recommandations Médicales Personnalisées',
    viewFullReport: 'Consulter le Rapport Complet',
    testDate: 'Date d’Analyse',
    doctorNotes: 'Avis Médical',
    keyHighlights: 'Points Saillants',
    cameraScanner: 'Numériseur de Rapports par Caméra',
    cameraScannerDesc: 'Photographiez directement vos ordonnances et feuilles d’analyses.',
    biomarkerTrends: 'Trajectoire des Biomarqueurs',
    biomarkerTrendsDesc: 'Visualisez glycémie, cholestérol et fonction rénale dans le temps.',
    medicationSafety: 'Moteur de Sécurité Thérapeutique',
    medicationSafetyDesc: 'Alertes d’interactions médicamenteuses et suivi quotidien.',
    voiceCompanion: 'Compagnon Vocal Médical IA',
    voiceCompanionDesc: 'Dialoguez vocalement avec des voix de praticiens réalistes.',
    disclaimer: 'CuraMate AI est un compagnon médical éducatif. Il ne remplace pas un diagnostic médical en cabinet ni les urgences.',

    fullBreakdown: 'Détails complets',
    keyClinicalTakeaways: 'Points clés :',
    paramsRequiringAttention: 'Paramètres nécessitant une attention',
    viewBiomarkerTrends: 'Voir les tendances →',
    storedVaultStatus: 'État du coffre',
    healthVaultEmpty: 'Coffre de santé vide',
    noReportsStoredDesc: 'Aucun rapport enregistré pour',
    recordFirstLabTest: 'Enregistrer premier test',
    uploadReportAction: 'Téléverser rapport',
    uploadReportActionDesc: 'Analyser les résultats',
    aiHealthChatAction: 'Chat Santé IA',
    aiHealthChatActionDesc: 'Conseils personnalisés',
    symptomTriageAction: 'Triage des symptômes',
    symptomTriageActionDesc: 'Évaluer les alertes',
    compareLabsAction: 'Comparer analyses',
    compareLabsActionDesc: 'Graphiques d’évolution',
    todaysRegimen: 'Traitement du jour',
    takenCountLabel: 'pris',
    openMedCabinet: 'Ouvrir l’armoire à pharmacie →',
    noPrescriptionsInVault: 'Aucune ordonnance dans le coffre',
    noPrescriptionsDesc: 'le traitement est actuellement vide.',
    addFirstPrescription: 'Ajouter une ordonnance',
    nextDoctorAgenda: 'Ordre du jour consultation',
    recommendationPrefix: 'Recommandation :',
    noClinicalAgendaDesc: 'Téléversez un rapport pour générer des points de discussion.',

    reportsVaultTitle: 'Coffre des Rapports Médicaux',
    reportsVaultSubtitle: 'Analyse IA de Documents et OCR',
    activeAnalysisSubTab: 'Analyse du rapport actif',
    archiveVaultSubTab: 'Archives et historique',
    scanWithCameraBtn: 'Scanner par caméra',
    recordPastTestBtn: 'Enregistrer test passé',
    uploadReportBtn: 'Téléverser et analyser',
    exportVaultBtn: 'Exporter sauvegarde',
    searchBiomarkers: 'Rechercher biomarqueurs...',
    statusFilterAll: 'Tous les statuts',
    statusFilterAbnormal: 'Anormaux uniquement',
    statusFilterNormal: 'Normaux uniquement',
    allCategories: 'Toutes les catégories',
    noReportsFound: 'Aucun rapport trouvé',
    executiveSummaryTitle: 'Résumé clinique exécutif',
    keyFindingsTitle: 'Principaux constats diagnostiques',
    abnormalBiomarkersTitle: 'Biomarqueurs sous surveillance',
    allBiomarkersTestedTitle: 'Tous les biomarqueurs testés',
    doctorQuestionsTitle: 'Questions pour votre médecin',
    lifestyleRecommendationsTitle: 'Conseils hygiéno-diététiques',
    clinicalNotesTagsTitle: 'Notes personnelles et étiquettes',
    saveNotesBtn: 'Enregistrer les notes',
    deleteReportBtn: 'Supprimer le rapport',
    compareReportBtn: 'Comparer avec précédent',
    askAiBiomarkerBtn: 'Interroger l’IA',

    compareTitle: 'Trajectoire des Biomarqueurs & Comparaison',
    compareSubtitle: 'Suivez l’évolution de vos paramètres dans le temps',
    selectFirstReport: 'Rapport de référence (antérieur)',
    selectSecondReport: 'Rapport de comparaison (récent)',
    comparingReports: 'Comparaison de',
    deltaLabel: 'Variation / Delta',
    improvingStatus: 'En amélioration',
    decliningStatus: 'En dégradation',
    stableStatus: 'Stable',
    chartViewLabel: 'Vue graphique',
    tableComparisonLabel: 'Matrice comparative',
    noCompareReportsDesc: 'Au moins deux rapports sont nécessaires pour générer une comparaison.',

    medicationsTitle: 'Armoire à Pharmacie & Sécurité Thérapeutique',
    medicationsSubtitle: 'Suivi des prises, interactions et rappels',
    addMedicationBtn: 'Ajouter médicament',
    searchMedsPlaceholder: 'Rechercher médicaments...',
    activeMedsTitle: 'Traitements actifs',
    safetyAlertsInteractions: 'Moteur d’interactions médicamenteuses',
    testInteractionTitle: 'Tester une interaction',
    checkInteractionsBtn: 'Vérifier',
    severityLabel: 'Gravité',
    timingLabel: 'Moment de prise',
    frequencyLabel: 'Fréquence',
    reminderTimeLabel: 'Rappel de prise',
    markTakenBtn: 'Marquer pris',
    takenStatus: 'Pris',
    testAlarmBtn: 'Tester l’alarme',
    snoozeBtn: 'Reporter',

    symptomCheckerTitle: 'Vérificateur de Symptômes & Triage Clinique',
    symptomCheckerSubtitle: 'Évaluation raisonnée de vos symptômes',
    selectBodyRegionTitle: '1. Choisir la zone anatomique',
    selectSymptomsTitle: '2. Sélectionner les symptômes',
    severityTitle: '3. Intensité (1 - 10)',
    mild: 'Léger',
    moderate: 'Modéré',
    severe: 'Sévère',
    durationTitle: '4. Durée des symptômes',
    notesTitle: '5. Contexte additionnel (facultatif)',
    runTriageBtn: 'Lancer l’évaluation clinique',
    evaluatingTriage: 'Évaluation en cours...',
    triageResultsTitle: 'Résultats de l’évaluation',
    urgencyLabel: 'Niveau d’urgence',
    possibleCausesTitle: 'Hypothèses / Causes probables',
    emergencyDisclaimer: 'En cas de douleur thoracique intense ou gêne respiratoire, composez le 15 immédiatement.',

    dietTitle: 'Protocole Nutrition & Mode de Vie',
    dietSubtitle: 'Adapté à vos biomarqueurs récents et vos objectifs',
    sevenDayPlanTitle: 'Plan de repas sur 7 jours',
    breakfastLabel: 'Petit-déjeuner',
    lunchLabel: 'Déjeuner',
    dinnerLabel: 'Dîner',
    snackLabel: 'Collation saine',
    foodsToEmphasizeTitle: 'Aliments à privilégier',
    foodsToAvoidTitle: 'Aliments à limiter ou éviter',
    hydrationAdviceTitle: 'Hydratation',
    exerciseAdviceTitle: 'Activité physique',
    sleepStressTitle: 'Sommeil & Gestion du stress',

    emergencyModalTitle: 'Fiche Médicale d’Urgence SOS',
    callEmergencyBtn: 'Appeler les urgences (15 / 112)',
    emergencyIdCard: 'Profil Médical d’Urgence',
    doctorSummaryTitle: 'Fiche de Synthèse pour le Médecin',
    printSummaryBtn: 'Imprimer la synthèse',
    backupModalTitle: 'Sauvegarde et Coffre de Données',
    exportBackupBtn: 'Télécharger sauvegarde JSON',
    importBackupBtn: 'Importer sauvegarde JSON',
    resetVaultBtn: 'Réinitialiser le coffre',
    alarmModalTitle: 'Prise de médicament requise',
    timeToTake: 'À prendre :',
    snooze10Min: 'Reporter de 10 min',
    dismissAlarm: 'Ignorer',
    androidModalTitle: 'Installer sur Android',

    // Personalized Health Tips
    dailyPersonalizedTips: 'Conseils de santé personnalisés quotidiens',
    todaysSynthesis: "Synthèse d'aujourd'hui",
    dailyProgress: 'Progrès quotidien',
    completedLabel: 'Terminé',
    allTips: 'Toutes les recommandations',
    nutritionAndDiet: 'Nutrition & Régime',
    medicationProtocol: 'Protocole médicamenteux',
    lifestyleAndHabit: 'Style de vie & Habitudes',
    clinicalCaution: 'Mise en garde clinique',

    // Chat View
    chatAssistantTitle: 'Assistant clinique CuraMate IA',
    chatDirectMode: 'Mode Direct & Simple',
    chatPlaceholder: 'Posez une question ou joignez des fichiers de rapport...',
    listeningPlaceholder: "À l'écoute... Posez votre question oralement...",
    voiceMicTooltip: 'Entrée vocale : Parlez pour poser des questions',
    sendMessage: 'Envoyer',
    dropFilesHere: 'Déposez les fichiers de rapports médicaux ici',
    clearConversation: 'Effacer la conversation',
    storedInVault: 'Enregistré dans le coffre',
    saveToVault: 'Enregistrer dans le coffre de santé',
  },

  de: {
    appName: 'CuraMate AI',
    portalBadge: 'Klinisches Portal',
    portalSubtitle: 'Intelligenter Medizinischer Assistent & Gesundheits-Tresor',
    welcomeToPortal: 'Willkommen auf Ihrem Klinischen Gesundheits-Dashboard',
    portalDescription: 'Überprüfen Sie Laborwerte, fotografieren Sie Papierberichte, verfolgen Sie Biomarker-Trends und sprechen Sie mit unserer klinischen KI.',
    activeHealthMonitoring: 'Aktive Gesundheitsüberwachung',
    lastSyncedToday: 'Heute synchronisiert',
    welcomeBack: 'Willkommen zurück',

    tabDashboard: 'Übersicht',
    tabReports: 'Medizinische Berichte',
    tabCompare: 'Trendvergleich',
    tabChat: 'KI-Medizin-Chat',
    tabMedications: 'Medikamente',
    tabSymptoms: 'Symptom-Checker',
    tabDiet: 'Ernährung & Lebensstil',
    tabDictionary: 'Fachbegriffe',
    tabData: 'Gesundheitsdaten',

    // Common
    search: 'Suchen',
    filter: 'Filtern',
    all: 'Alle',
    save: 'Speichern',
    cancel: 'Abbrechen',
    close: 'Schließen',
    delete: 'Löschen',
    edit: 'Bearbeiten',
    back: 'Zurück',
    next: 'Weiter',
    done: 'Fertig',
    confirm: 'Bestätigen',
    print: 'Drucken',
    download: 'Herunterladen',
    upload: 'Hochladen',
    view: 'Ansehen',
    add: 'Hinzufügen',
    loading: 'Wird geladen...',
    yearsOld: 'Jahre alt',
    bloodGroupLabel: 'Blutgruppe',
    allergiesLabel: 'Allergien',
    chronicConditionsLabel: 'Chronische Erkrankungen',
    activeMedsLabel: 'Aktuelle Medikamente',
    notesLabel: 'Notizen',
    statusLabel: 'Status',
    dateLabel: 'Datum',
    actionsLabel: 'Aktionen',
    copyInfo: 'Kopieren',
    copied: 'Kopiert!',

    sosEmergency: 'Notfall SOS',
    doctorSummary: 'Arztbericht',
    vaultBackup: 'Gesundheits-Tresor',
    logOut: 'Abmelden',
    logIn: 'Anmelden & App Betreten',
    selectPatient: 'Patientenprofil Auswählen',
    enterApp: 'Gesundheits-App Betreten',
    authenticating: 'Authentifizierung läuft...',
    instantAccess: 'Sofortiger Zugriff als',
    skipPin: 'PIN Überspringen',
    demoPinHint: 'Demo-PIN verwenden (1234)',
    pinLabel: 'Sicherheits-PIN',
    pinPlaceholder: '4-stellige PIN eingeben',
    rememberSession: 'Sitzung merken',
    hipaaSecurity: 'Klinische Datensicherheit',
    chooseProfile: 'Patientenprofil Wählen',

    emailOrPhone: 'E-Mail oder Telefonnummer',
    emailOrPhonePlaceholder: 'name@beispiel.de oder +49 170 1234567',
    password: 'Passwort',
    passwordPlaceholder: 'Geben Sie Ihr Passwort ein',
    loginButton: 'Bei CuraMate Anmelden',
    orQuickDemo: 'Oder Sofortzugriff mit Demo-Profil:',
    boyTagline: 'Ihr Intelligenter Medizinischer Gesundheitsassistent',
    replayAnimation: 'Intro Wiederholen',

    register: 'Registrieren',
    registerTab: 'Neuer Patient',
    loginTab: 'Anmelden',
    registerTitle: 'Neupatienten-Registrierung',
    registerSubtitle: 'Willkommen bei CuraMate! Erstellen Sie Ihr persönliches Gesundheitsprofil',
    fullName: 'Vollständiger Name',
    fullNamePlaceholder: 'z.B. Max Mustermann',
    age: 'Alter',
    gender: 'Geschlecht',
    male: 'Männlich',
    female: 'Weiblich',
    other: 'Divers',
    bloodGroup: 'Blutgruppe',
    healthGoal: 'Gesundheitsschwerpunkt',
    healthGoalPlaceholder: 'z.B. Blutzucker-Kontrolle, Herz-Kreislauf, allgemeines Wohlbefinden',
    registerButton: 'Gesundheitsprofil erstellen & Starten',
    alreadyHaveAccount: 'Bereits registriert? Hier anmelden',
    needAccount: 'Neuer Patient? Hier registrieren',
    registrationSuccess: 'Profil erfolgreich erstellt! Starte CuraMate Tresor...',

    labReports: 'Laborberichte',
    archivedInVault: 'Im Tresor archiviert',
    medications: 'Medikamente',
    trackedSafety: 'Überwacht & Geprüft',
    patientProfiles: 'Patientenprofile',
    availableToLogin: 'Bereit zum Einloggen',
    healthIndex: 'Gesundheitsindex',
    moderateControl: 'Moderate Kontrolle',
    fastingGlucose: 'Nüchternglukose',
    hba1c: 'HbA1c (3-Monats-Wert)',
    ldlCholesterol: 'LDL-Cholesterin',
    bmi: 'Body-Mass-Index (BMI)',
    elevated: 'Erhöht',
    improved: 'Verbessert',
    borderline: 'Grenzwertig',
    normal: 'Normal',
    optimal: 'Optimal',
    underweight: 'Untergewicht',
    overweight: 'Übergewicht',
    obese: 'Adipositas',

    abnormalBiomarkers: 'Auffällige Biomarker (Handlungsbedarf)',
    abnormalSubtitle: 'Werte außerhalb des klinischen Referenzbereichs in aktuellen Tests',
    allBiomarkersNormal: 'Alle Biomarker im Normbereich',
    allBiomarkersNormalDesc: 'Aktuelle Laborwerte liegen vollkommen im therapeutischen Zielbereich.',
    todayMedicationAdherence: 'Heutige Medikamenteneinnahme',
    takenToday: 'heute eingenommen',
    viewAllMeds: 'Medikamentenplan ansehen',
    recentLabReports: 'Aktuelle Laborberichte',
    viewVault: 'Gesamten Tresor ansehen',
    healthInsights: 'Personalisierte Klinische Gesundheitshinweise',
    viewFullReport: 'Vollständigen Bericht anzeigen',
    testDate: 'Untersuchungsdatum',
    doctorNotes: 'Ärztliche Notizen',
    keyHighlights: 'Wichtigste Erkenntnisse',
    cameraScanner: 'Kamera-Dokumentenscanner',
    cameraScannerDesc: 'Fotografieren Sie Papier-Laborberichte direkt mit der Kamera.',
    biomarkerTrends: 'Biomarker-Verläufe',
    biomarkerTrendsDesc: 'Visualisieren Sie Glukose, Cholesterin und Nierenwerte im Zeitverlauf.',
    medicationSafety: 'Arzneimittelsicherheits-System',
    medicationSafetyDesc: 'Warnungen vor Wechselwirkungen und tägliches Einnahmetracking.',
    voiceCompanion: 'KI-Sprachbegleiter',
    voiceCompanionDesc: 'Gespräche mit realistischen ärztlichen Sprachprofilen führen.',
    disclaimer: 'CuraMate AI ist ein lehrreicher Gesundheitsassistent. Er ersetzt keine ärztliche Diagnose oder Notfallbehandlung.',

    fullBreakdown: 'Vollständige Aufschlüsselung',
    keyClinicalTakeaways: 'Wichtigste Erkenntnisse:',
    paramsRequiringAttention: 'Auffällige Parameter',
    viewBiomarkerTrends: 'Biomarker-Trends ansehen →',
    storedVaultStatus: 'Tresor-Status',
    healthVaultEmpty: 'Gesundheits-Tresor ist leer',
    noReportsStoredDesc: 'Keine Berichte gespeichert für',
    recordFirstLabTest: 'Ersten Labortest erfassen',
    uploadReportAction: 'Bericht hochladen',
    uploadReportActionDesc: 'Laborwerte analysieren',
    aiHealthChatAction: 'KI-Gesundheits-Chat',
    aiHealthChatActionDesc: 'Kontextbezogene Beratung',
    symptomTriageAction: 'Symptom-Triage',
    symptomTriageActionDesc: 'Beschwerden prüfen',
    compareLabsAction: 'Laborwerte vergleichen',
    compareLabsActionDesc: 'Verlaufsgrafiken',
    todaysRegimen: 'Heutiger Medikamentenplan',
    takenCountLabel: 'eingenommen',
    openMedCabinet: 'Medikamentenschrank öffnen →',
    noPrescriptionsInVault: 'Keine Rezepte im Tresor',
    noPrescriptionsDesc: 'ist derzeit leer.',
    addFirstPrescription: 'Erstes Rezept hinzufügen',
    nextDoctorAgenda: 'Themen für den nächsten Arztbesuch',
    recommendationPrefix: 'Empfehlung:',
    noClinicalAgendaDesc: 'Laden Sie einen Laborbericht hoch, um Diskussionspunkte zu generieren.',

    reportsVaultTitle: 'Medizinischer Berichte-Tresor',
    reportsVaultSubtitle: 'KI-gestützte Dokumentenanalyse & OCR',
    activeAnalysisSubTab: 'Aktuelle Berichtsanalyse',
    archiveVaultSubTab: 'Archiv-Tresor & Verlauf',
    scanWithCameraBtn: 'Mit Kamera scannen',
    recordPastTestBtn: 'Vergangenen Test erfassen',
    uploadReportBtn: 'Bericht hochladen & parsen',
    exportVaultBtn: 'Tresor-Backup exportieren',
    searchBiomarkers: 'Biomarker suchen...',
    statusFilterAll: 'Alle Status',
    statusFilterAbnormal: 'Nur auffällige',
    statusFilterNormal: 'Nur normale',
    allCategories: 'Alle Kategorien',
    noReportsFound: 'Keine Berichte gefunden',
    executiveSummaryTitle: 'Klinische Zusammenfassung',
    keyFindingsTitle: 'Wichtigste Diagnosebefunde',
    abnormalBiomarkersTitle: 'Behandlungsbedürftige Biomarker',
    allBiomarkersTestedTitle: 'Alle getesteten Laborwerte',
    doctorQuestionsTitle: 'Fragen an Ihren Arzt',
    lifestyleRecommendationsTitle: 'Ernährungs- und Lebensstil-Tipps',
    clinicalNotesTagsTitle: 'Persönliche Notizen & Schlagwörter',
    saveNotesBtn: 'Notizen speichern',
    deleteReportBtn: 'Bericht löschen',
    compareReportBtn: 'Mit Vorbericht vergleichen',
    askAiBiomarkerBtn: 'KI dazu befragen',

    compareTitle: 'Biomarker-Verlauf & Laborvergleich',
    compareSubtitle: 'Verfolgen Sie Glukose, Lipide und Organfunktionen im Zeitverlauf',
    selectFirstReport: 'Basisbericht (früher)',
    selectSecondReport: 'Vergleichsbericht (aktuell)',
    comparingReports: 'Vergleich von',
    deltaLabel: 'Veränderung / Delta',
    improvingStatus: 'Verbesserung',
    decliningStatus: 'Verschlechterung / Anstieg',
    stableStatus: 'Stabil',
    chartViewLabel: 'Grafische Verlaufsansicht',
    tableComparisonLabel: 'Detaillierte Vergleichstabelle',
    noCompareReportsDesc: 'Mindestens zwei Berichte erforderlich für einen longitudinalen Vergleich.',

    medicationsTitle: 'Medikamentenschrank & Arzneimittelsicherheit',
    medicationsSubtitle: 'Dosen, Wechselwirkungen und Einnahme-Erinnerungen verwalten',
    addMedicationBtn: 'Medikament hinzufügen',
    searchMedsPlaceholder: 'Medikamente suchen...',
    activeMedsTitle: 'Aktiver Einnahmeplan',
    safetyAlertsInteractions: 'Arzneimittel-Wechselwirkungs-Prüfung',
    testInteractionTitle: 'Paarweise Wechselwirkung testen',
    checkInteractionsBtn: 'Prüfen',
    severityLabel: 'Schweregrad',
    timingLabel: 'Einnahmezeitpunkt',
    frequencyLabel: 'Häufigkeit',
    reminderTimeLabel: 'Einnahme-Erinnerung',
    markTakenBtn: 'Als eingenommen markieren',
    takenStatus: 'Eingenommen',
    testAlarmBtn: 'Alarm testen',
    snoozeBtn: 'Schlummern',

    symptomCheckerTitle: 'Klinischer Symptom-Checker & Triage',
    symptomCheckerSubtitle: 'Symptome bewerten und Prioritäten setzen',
    selectBodyRegionTitle: '1. Körperregion auswählen',
    selectSymptomsTitle: '2. Symptome auswählen',
    severityTitle: '3. Schweregrad (1 - 10)',
    mild: 'Mild',
    moderate: 'Mäßig',
    severe: 'Schwer',
    durationTitle: '4. Dauer der Symptome',
    notesTitle: '5. Zusätzliche Angaben (optional)',
    runTriageBtn: 'Klinische Triage starten',
    evaluatingTriage: 'Symptome werden bewertet...',
    triageResultsTitle: 'Ergebnis der Triage',
    urgencyLabel: 'Dringlichkeit',
    possibleCausesTitle: 'Mögliche Ursachen',
    emergencyDisclaimer: 'Bei schweren Brustschmerzen oder Atemnot sofort den Notruf wählen.',

    dietTitle: 'Persönlicher Ernährungs- & Lebensstilplan',
    dietSubtitle: 'Abgestimmt auf Ihre aktuellen Laborwerte und Gesundheitsziele',
    sevenDayPlanTitle: '7-Tage-Ernährungsplan',
    breakfastLabel: 'Frühstück',
    lunchLabel: 'Mittagessen',
    dinnerLabel: 'Abendessen',
    snackLabel: 'Gesunder Snack',
    foodsToEmphasizeTitle: 'Empfohlene Lebensmittel',
    foodsToAvoidTitle: 'Zu meidende Lebensmittel',
    hydrationAdviceTitle: 'Flüssigkeitshaushalt',
    exerciseAdviceTitle: 'Körperliche Bewegung',
    sleepStressTitle: 'Schlaf & Stressregulation',

    emergencyModalTitle: 'Notfall-SOS Medizinischer Ausweis',
    callEmergencyBtn: 'Notruf anrufen (112)',
    emergencyIdCard: 'Notfallprofil des Patienten',
    doctorSummaryTitle: 'Klinische Übersicht für den Arztbesuch',
    printSummaryBtn: 'Zusammenfassung drucken',
    backupModalTitle: 'Gesundheits-Tresor & Datensicherung',
    exportBackupBtn: 'JSON-Backup herunterladen',
    importBackupBtn: 'JSON-Backup importieren',
    resetVaultBtn: 'Tresor zurücksetzen',
    alarmModalTitle: 'Fällige Medikamenteneinnahme',
    timeToTake: 'Jetzt einnehmen:',
    snooze10Min: '10 Minuten schlummern',
    dismissAlarm: 'Schließen',
    androidModalTitle: 'Auf Android installieren',

    // Personalized Health Tips
    dailyPersonalizedTips: 'Tägliche personalisierte Gesundheitstipps',
    todaysSynthesis: 'Heutige Synthese',
    dailyProgress: 'Täglicher Fortschritt',
    completedLabel: 'Abgeschlossen',
    allTips: 'Alle Empfehlungen',
    nutritionAndDiet: 'Ernährung & Diät',
    medicationProtocol: 'Medikamenten-Protokoll',
    lifestyleAndHabit: 'Lebensstil & Gewohnheiten',
    clinicalCaution: 'Klinische Vorsicht',

    // Chat View
    chatAssistantTitle: 'CuraMate KI Klinischer Assistent',
    chatDirectMode: 'Direkter & Einfacher Modus',
    chatPlaceholder: 'Stellen Sie eine Frage oder hängen Sie Laborberichte an...',
    listeningPlaceholder: 'Zuhören... Sprechen Sie Ihre Frage zu Laborberichten oder Symptomen...',
    voiceMicTooltip: 'Spracheingabe: Sprechen Sie, um Fragen zu stellen',
    sendMessage: 'Senden',
    dropFilesHere: 'Medizinische Berichtsdateien hier ablegen',
    clearConversation: 'Unterhaltung löschen',
    storedInVault: 'Im Tresor gespeichert',
    saveToVault: 'Im Gesundheits-Tresor speichern',
  },
};

export function getTranslation(lang?: string | Language | null): Translations {
  if (!lang) return translations.en;
  return (translations as Record<string, Translations>)[lang] || translations.en;
}
