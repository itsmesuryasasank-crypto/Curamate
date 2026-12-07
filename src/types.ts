export type Language = 'en' | 'ml' | 'hi' | 'te' | 'fr' | 'de';

export type BiomarkerCategory = 
  | 'Metabolic & Glucose'
  | 'Lipid & Cardiovascular'
  | 'Complete Blood Count'
  | 'Renal & Kidney'
  | 'Hepatic & Liver'
  | 'Thyroid & Endocrine'
  | 'Electrolytes'
  | 'Inflammation & Immunity';

export type BiomarkerStatus = 'optimal' | 'normal' | 'low' | 'high' | 'critical';

export interface Biomarker {
  id: string;
  name: string;
  code?: string;
  category: BiomarkerCategory;
  value: number;
  unit: string;
  referenceRange: {
    min: number;
    max: number;
    text?: string;
  };
  status: BiomarkerStatus;
  clinicalMeaning: string;
  dietaryAdvice?: string;
  lifestyleTip?: string;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  title: string;
  date: string;
  laboratory: string;
  doctorName?: string;
  reportType: 'Comprehensive Metabolic' | 'Lipid Panel' | 'Complete Blood Count' | 'Thyroid Panel' | 'Full Health Checkup' | 'Renal Profile' | string;
  summary: string;
  keyFindings: string[];
  doctorQuestions: string[];
  biomarkers: Biomarker[];
  rawText?: string;
  notes?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  fileAttachmentName?: string;
  documentPhotoUrl?: string;
}

export interface HealthVaultData {
  version: string;
  lastUpdated: string;
  patients: PatientProfile[];
  reports: MedicalReport[];
  medications: Medication[];
}

export interface Medication {
  id: string;
  patientId?: string;
  name: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  timing: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'With Meals' | 'Before Sleep';
  purpose: string;
  prescribedBy?: string;
  startDate: string;
  endDate?: string;
  remainingPills: number;
  refillThreshold: number;
  adherenceLogs: { date: string; taken: boolean; notes?: string }[];
  reminderTime?: string; // 24-hr format HH:mm, e.g. "08:00"
  alarmEnabled?: boolean; // whether alarm should ring at reminderTime
  snoozedUntil?: string | null; // HH:mm if snoozed for current cycle
}

export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: 'Major' | 'Moderate' | 'Minor';
  description: string;
  mechanism: string;
  actionRequired: string;
}

export interface PatientProfile {
  id: string;
  name: string;
  identifier?: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  heightCm: number;
  weightKg: number;
  chronicConditions: string[];
  allergies: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface ChatAttachment {
  id: string;
  name: string;
  type: string; // e.g. 'application/pdf', 'image/png', 'image/jpeg', 'text/plain', 'application/json', 'vault-report'
  size: number;
  dataUrl?: string; // base64 data url for images/PDFs
  textContent?: string; // extracted text content for prompt injection
  isExistingVaultReport?: boolean;
  vaultReportId?: string;
  thumbnailUrl?: string;
}

export interface AIVoicePersona {
  id: string;
  name: string;
  title: string;
  role: string;
  gender: 'female' | 'male' | 'neutral';
  tone: string;
  description: string;
  defaultPitch: number;
  defaultRate: number;
  avatarColor: string;
  preferredVoiceKeywords: string[];
}

export interface AIVoiceConfig {
  personaId: string;
  voiceName?: string;
  pitch: number; // 0.7 to 1.3
  rate: number;  // 0.75 to 1.5
  volume: number; // 0.1 to 1.0
  autoSpeak: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  attachments?: ChatAttachment[];
  reportReferences?: string[];
  suggestedActions?: string[];
  disclaimer?: boolean;
  extractedReport?: Partial<MedicalReport>;
}

export interface SymptomAssessment {
  id: string;
  date: string;
  symptoms: string[];
  bodyRegion: string;
  severity: number; // 1-10
  duration: string;
  notes?: string;
  triageLevel: 'Emergency' | 'Urgent (24h)' | 'Routine Doctor' | 'Self-Care';
  possibleCauses: { condition: string; probability: 'High' | 'Moderate' | 'Low'; description: string }[];
  redFlags: string[];
  recommendedSpecialist: string;
  homeRemedies: string[];
}

export interface MedicalGlossaryTerm {
  term: string;
  pronunciation?: string;
  category: string;
  plainEnglishDefinition: string;
  clinicalSignificance: string;
  typicalNormalValue?: string;
  relatedBiomarkers?: string[];
}

export type MedicalTerm = MedicalGlossaryTerm;

export interface DatasetItem {
  id: string;
  name: string;
  description: string;
  category: string;
  format: 'csv' | 'json' | 'tsv';
  rowCount: number;
  columns: string[];
  dataTypes: Record<string, string>;
  sampleData: Record<string, any>[];
  uploadDate: string;
  source: 'Built-in Clinical Model' | 'User Provided';
}
