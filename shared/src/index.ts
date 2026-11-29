// ==========================================
// CareConnect Shared Domain Types & Contracts
// ==========================================

export const APP_CONFIG = {
  APP_NAME: 'CareConnect',
  TAGLINE: 'Smart Symptom-Based Healthcare Assistance & Facility Recommendation',
  VERSION: '1.0.0',
  DEFAULT_COUNTRY: 'India',
  DEFAULT_EMERGENCY_NUMBER: '112',
  AMBULANCE_NUMBER: '108',
  WOMEN_HELPLINE: '1091',
  DEFAULT_MAP_CENTER: {
    lat: 18.5204, // Pune default coordinates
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
  | 'ent';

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

export interface AssessmentRequest {
  age: number;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  symptoms: UserSymptomInput[];
  preExistingConditions?: string[];
  allergies?: string[];
  currentMedications?: string[];
  additionalNotes?: string;
}

export type TriageUrgency =
  | 'emergency' // Requires immediate 112 / Emergency Room visit
  | 'urgent'    // Requires urgent clinical consultation within 12-24 hours
  | 'routine'   // Routine doctor visit recommended
  | 'self_care';// Safe non-pharmacological monitoring & hydration

export interface ConditionMatch {
  diseaseId: string;
  diseaseName: string;
  matchScore: number; // 0 to 100 based on verified rule matrix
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
  source: 'OpenStreetMap' | 'AdminVerified' | 'CommunityReported' | 'DemoDataset';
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
}

// ------------------------------------------
// Health Library & Article Types
// ------------------------------------------

export interface HealthArticle {
  id: string;
  title: string;
  slug: string;
  category: 'seasonal' | 'infectious' | 'general' | 'preventive' | 'nutrition' | 'first_aid';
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
