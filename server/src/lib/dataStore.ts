import bcrypt from 'bcryptjs';
import {
  UserProfile,
  UserRole,
  AssessmentRequest,
  AssessmentResult,
  HealthcareFacility,
  Doctor,
  FeedbackReportItem,
} from '@careconnect/shared';
import {
  SYMPTOMS_SEED,
  DISEASES_SEED,
  ARTICLES_SEED,
  MEDICINES_SEED,
  FIRST_AID_PROTOCOLS_SEED,
  DiseaseSeed,
} from '../data/govtMedicalCatalog';

export interface TestStoredUser {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  resetToken?: string;
  resetTokenExpires?: Date;
  profile: UserProfile;
}

export interface TestStoredAssessment {
  id: string;
  userId?: string;
  timestamp: string;
  inputs: AssessmentRequest;
  result: AssessmentResult;
}

class TestStore {
  users: TestStoredUser[] = [];
  symptoms = [...SYMPTOMS_SEED];
  diseases: DiseaseSeed[] = [...DISEASES_SEED];
  articles = [...ARTICLES_SEED];
  medicines = [...MEDICINES_SEED];
  firstAid = [...FIRST_AID_PROTOCOLS_SEED];
  facilities: HealthcareFacility[] = [];
  doctors: Doctor[] = [];
  savedFacilities: { userId: string; facility: HealthcareFacility }[] = [];
  assessments: TestStoredAssessment[] = [];
  feedbackReports: FeedbackReportItem[] = [];
  auditLogs: { id: string; userId?: string; action: string; entity: string; entityId?: string; details?: any; createdAt: string }[] = [];

  constructor() {
    this.initTestAccounts();
  }

  private initTestAccounts() {
    const adminHash = bcrypt.hashSync('AdminPassword123!', 10);
    const patientHash = bcrypt.hashSync('UserPassword123!', 10);

    this.users = [
      {
        id: 'user_admin_1',
        email: 'admin@careconnect.health',
        passwordHash: adminHash,
        role: 'ADMIN',
        isActive: true,
        profile: {
          id: 'user_admin_1',
          email: 'admin@careconnect.health',
          fullName: 'CareConnect Clinical Administrator',
          role: 'ADMIN',
          city: 'Pune',
          state: 'Maharashtra',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
      {
        id: 'user_patient_1',
        email: 'user@example.com',
        passwordHash: patientHash,
        role: 'PATIENT',
        isActive: true,
        profile: {
          id: 'user_patient_1',
          email: 'user@example.com',
          fullName: 'Test Patient',
          role: 'PATIENT',
          age: 28,
          gender: 'male',
          city: 'Pune',
          state: 'Maharashtra',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    ];
  }
}

export const testStore = new TestStore();
