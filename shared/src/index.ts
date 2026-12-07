// ==========================================
// CareConnect Shared Domain Types & Contracts
// ==========================================

export const APP_CONFIG = {
  APP_NAME: 'CareConnect',
  TAGLINE: 'Smart Symptom-Based Healthcare Assistance & Facility Recommendation',
  VERSION: '2.0.0',
  DEFAULT_COUNTRY: 'India',
  DEFAULT_EMERGENCY_NUMBER: '112',
  AMBULANCE_NUMBER: '108',
  HEALTH_HELPLINE: '104',
  WOMEN_HELPLINE: '1091',
  TELE_MANAS: '14416',
  DEFAULT_MAP_CENTER: {
    lat: 18.5204,
    lng: 73.8567,
    zoom: 13
  }
} as const;

// ------------------------------------------
// User & Auth Types
// ------------------------------------------

export type UserRole = 'PATIENT' | 'DOCTOR' | 'ADMIN';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  age?: number;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  city?: string;
  state?: string;
  pincode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  bloodGroup?: string;
  medicalHistory?: string[];
  allergies?: string[];
  currentMedications?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: UserProfile;
  token: string;
}

// ------------------------------------------
// Symptom & Assessment Types
// ------------------------------------------

export type SymptomSeverity = 'mild' | 'moderate' | 'severe';

export type BodyArea =
  | 'head'
  | 'chest'
  | 'abdomen'
  | 'limbs'
  | 'back'
  | 'skin'
  | 'throat_neck'
  | 'whole_body';

export type SymptomCategory =
  | 'general'
  | 'respiratory'
  | 'cardiovascular'
  | 'neurological'
  | 'gastrointestinal'
  | 'musculoskeletal'
  | 'dermatological'
  | 'ent'
  | 'urological'
  | 'ophthalmological';

export interface Symptom {
  id: string;
  name: string;
  category: SymptomCategory;
  bodyArea: BodyArea;
  description: string;
  isRedFlag: boolean;
  commonQuestions?: string[];
}

export interface UserSymptomInput {
  symptomId: string;
  symptomName: string;
  severity: SymptomSeverity;
  durationDays: number;
  progression: 'improving' | 'stable' | 'worsening';
  notes?: string;
}

export interface FollowUpAnswer {
  symptomId: string;
  question: string;
  answer: string;
}

export interface AssessmentRequest {
  age: number;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  symptoms: UserSymptomInput[];
  followUpAnswers?: FollowUpAnswer[];
  preExistingConditions?: string[];
  allergies?: string[];
  currentMedications?: string[];
  additionalNotes?: string;
}

export type TriageUrgency =
  | 'emergency'
  | 'urgent'
  | 'routine'
  | 'self_care';

export interface SafetyWarning {
  severity: 'critical' | 'caution';
  title: string;
  message: string;
  source: string;
}

export interface ConditionMatch {
  diseaseId: string;
  diseaseName: string;
  matchScore: number;
  matchedSymptoms: string[];
  overview: string;
  precautions: string[];
  recommendedSpecialist: string;
  sourceReferences: string[];
}

export interface AssessmentResult {
  id: string;
  timestamp: string;
  urgency: TriageUrgency;
  isEmergency: boolean;
  emergencyReason?: string;
  emergencyHotlines: {
    title: string;
    number: string;
  }[];
  summary: string;
  safetyWarnings: SafetyWarning[];
  possibleConditions: ConditionMatch[];
  generalPrecautions: string[];
  warningSignsToMonitor: string[];
  recommendedFacilityTypes: FacilityType[];
  recommendedSpecialists: string[];
  disclaimer: string;
  assessmentInputs: AssessmentRequest;
}

// ------------------------------------------
// Healthcare Facilities Types
// ------------------------------------------

export type FacilityType = 'hospital' | 'clinic' | 'pharmacy' | 'diagnostic_center';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface HealthcareFacility {
  id: string;
  externalOsmId?: string;
  name: string;
  type: FacilityType;
  address: string;
  city: string;
  state: string;
  pincode: string;
  coordinates: Coordinates;
  phoneNumber?: string;
  emergencyNumber?: string;
  openingHours?: string;
  isOpen24Hours: boolean;
  isVerified: boolean;
  source: 'OpenStreetMap' | 'AdminVerified' | 'CommunityReported';
  lastVerifiedDate?: string;
  distanceKm?: number;
  servicesAvailable?: string[];
  website?: string;
}

export interface FacilityFilterParams {
  type?: FacilityType;
  query?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  isVerifiedOnly?: boolean;
  isOpen24HoursOnly?: boolean;
}

// ------------------------------------------
// Doctor Directory Types
// ------------------------------------------

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualifications: string;
  experienceYears: number;
  associatedFacilityName: string;
  associatedFacilityId?: string;
  city: string;
  address: string;
  consultationFee?: string;
  contactNumber?: string;
  availableDays: string[];
  isVerified: boolean;
  registrationNumber?: string;
  verificationSource?: string;
}

// ------------------------------------------
// Health Library, Medicine & First Aid Types
// ------------------------------------------

export interface HealthArticle {
  id: string;
  title: string;
  slug: string;
  category: 'seasonal' | 'infectious' | 'general' | 'preventive' | 'nutrition' | 'hygiene' | 'first_aid';
  summary: string;
  content: string;
  author: string;
  reviewedBy?: string;
  reviewDate?: string;
  sourceReferences: string[];
  readTimeMinutes: number;
  publishedAt: string;
  isFeatured: boolean;
}

export interface DiseaseInfo {
  id: string;
  name: string;
  category: string;
  overview: string;
  causes: string[];
  commonSymptoms: string[];
  riskFactors: string[];
  prevention: string[];
  warningSigns: string[];
  generalCare: string[];
  consultSpecialist: string;
  references: {
    sourceName: string;
    url: string;
  }[];
  reviewedBy: string;
  lastReviewedDate: string;
}

export interface MedicineInfo {
  id: string;
  genericName: string;
  category: string;
  activeIngredient: string;
  generalPurpose: string;
  commonPrecautions: string[];
  possibleSideEffects: string[];
  storageInfo: string;
  prescriptionStatus: 'Prescription Only (Schedule H/H1)' | 'Over-the-Counter (OTC)' | 'Restricted / Consult Physician';
  relatedConditions: string[];
  sourceName: string;
  sourceUrl: string;
  lastReviewedDate: string;
}

export interface FirstAidProtocol {
  id: string;
  title: string;
  category: string;
  urgencyLevel: 'critical' | 'urgent';
  summary: string;
  doSteps: string[];
  dontSteps: string[];
  whenToCallEmergency: string;
  sourceName: string;
  sourceUrl: string;
  lastReviewedDate: string;
}

export interface FeedbackReportItem {
  id: string;
  type: 'facility_correction' | 'content_correction' | 'bug_report' | 'general';
  subject: string;
  message: string;
  targetEntityId?: string;
  status: 'PENDING' | 'REVIEWED' | 'RESOLVED';
  resolution?: string;
  createdAt: string;
}

// ------------------------------------------
// API Generic Response Envelope
// ------------------------------------------

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
