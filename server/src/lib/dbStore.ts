import bcrypt from 'bcryptjs';
import { 
  Symptom, 
  DiseaseInfo, 
  HealthcareFacility, 
  Doctor, 
  HealthArticle, 
  UserProfile, 
  UserRole,
  AssessmentResult,
  AssessmentRequest
} from '@careconnect/shared';

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  profile: UserProfile;
}

export interface StoredAssessment {
  id: string;
  userId?: string;
  timestamp: string;
  inputs: AssessmentRequest;
  result: AssessmentResult;
}

// In-Memory Repository with Seed Datasets for Resilient Execution
class InMemoryStore {
  users: StoredUser[] = [];
  symptoms: Symptom[] = [];
  diseases: DiseaseInfo[] = [];
  facilities: HealthcareFacility[] = [];
  doctors: Doctor[] = [];
  articles: HealthArticle[] = [];
  assessments: StoredAssessment[] = [];

  constructor() {
    this.initSeeds();
  }

  private async initSeeds() {
    const adminHash = bcrypt.hashSync('AdminPassword123!', 10);
    const doctorHash = bcrypt.hashSync('DoctorPassword123!', 10);
    const userHash = bcrypt.hashSync('UserPassword123!', 10);

    // Initial Users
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
          fullName: 'Dr. System Administrator',
          role: 'ADMIN',
          city: 'Pune',
          state: 'Maharashtra',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      },
      {
        id: 'user_doctor_1',
        email: 'doctor@careconnect.health',
        passwordHash: doctorHash,
        role: 'DOCTOR',
        isActive: true,
        profile: {
          id: 'user_doctor_1',
          email: 'doctor@careconnect.health',
          fullName: 'Dr. Anand Deshpande',
          role: 'DOCTOR',
          city: 'Pune',
          state: 'Maharashtra',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      },
      {
        id: 'user_patient_1',
        email: 'user@example.com',
        passwordHash: userHash,
        role: 'PATIENT',
        isActive: true,
        profile: {
          id: 'user_patient_1',
          email: 'user@example.com',
          fullName: 'Rahul Sharma',
          role: 'PATIENT',
          age: 28,
          gender: 'male',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411004',
          bloodGroup: 'B+',
          emergencyContactName: 'Sunita Sharma',
          emergencyContactPhone: '+91 9876543210',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }
    ];

    // Curated Clinical Symptoms
    this.symptoms = [
      // Red Flags
      {
        id: 'chest_pain_severe',
        name: 'Severe / Crushing Chest Pain',
        category: 'cardiovascular',
        bodyArea: 'chest',
        description: 'Severe crushing or squeezing sensation in the chest, potentially radiating to left arm, neck, or jaw.',
        isRedFlag: true
      },
      {
        id: 'shortness_of_breath_acute',
        name: 'Acute Difficulty Breathing at Rest',
        category: 'respiratory',
        bodyArea: 'chest',
        description: 'Sudden gasping for breath, inability to speak full sentences, or blue lips/fingertips.',
        isRedFlag: true
      },
      {
        id: 'stroke_symptoms',
        name: 'Sudden Facial Droop / Arm Weakness / Slurred Speech',
        category: 'neurological',
        bodyArea: 'head',
        description: 'FAST stroke indicators: sudden unilateral weakness or sudden difficulty speaking.',
        isRedFlag: true
      },
      {
        id: 'hemoptysis',
        name: 'Coughing up Frank Blood',
        category: 'respiratory',
        bodyArea: 'chest',
        description: 'Expectoration of frank red blood from the respiratory tract.',
        isRedFlag: true
      },
      {
        id: 'fever_stiff_neck',
        name: 'High Fever with Stiff Neck & Confusion',
        category: 'neurological',
        bodyArea: 'head',
        description: 'High temperature accompanied by rigid neck and altered consciousness (suspected meningitis).',
        isRedFlag: true
      },
      {
        id: 'severe_abdominal_rigid',
        name: 'Sudden Agonizing Abdominal Pain (Board-like Rigidity)',
        category: 'gastrointestinal',
        bodyArea: 'abdomen',
        description: 'Sudden excruciating stomach pain where abdominal wall feels intensely hard and rigid.',
        isRedFlag: true
      },

      // Non-Red-Flag Clinical Symptoms
      {
        id: 'cough',
        name: 'Persistent Cough',
        category: 'respiratory',
        bodyArea: 'throat_neck',
        description: 'Frequent coughing with or without sputum production.',
        isRedFlag: false,
        commonQuestions: ['Is the cough dry or productive?', 'Has it lasted more than two weeks?']
      },
      {
        id: 'fever_mild_moderate',
        name: 'Fever / Elevated Body Temperature',
        category: 'general',
        bodyArea: 'whole_body',
        description: 'Oral temperature between 99°F (37.2°C) and 102°F (38.9°C).',
        isRedFlag: false
      },
      {
        id: 'sore_throat',
        name: 'Sore / Scratchy Throat',
        category: 'ent',
        bodyArea: 'throat_neck',
        description: 'Pain, irritation, or scratchiness of the throat that often worsens when swallowing.',
        isRedFlag: false
      },
      {
        id: 'fatigue',
        name: 'General Fatigue & Weakness',
        category: 'general',
        bodyArea: 'whole_body',
        description: 'Persistent feeling of tiredness, lethargy, or low energy not relieved by sleep.',
        isRedFlag: false
      },
      {
        id: 'headache',
        name: 'Headache (Mild to Moderate)',
        category: 'neurological',
        bodyArea: 'head',
        description: 'Dull ache or throbbing discomfort across forehead or temples.',
        isRedFlag: false
      },
      {
        id: 'nausea_vomiting',
        name: 'Nausea or Occasional Vomiting',
        category: 'gastrointestinal',
        bodyArea: 'abdomen',
        description: 'Queasiness or throwing up stomach contents.',
        isRedFlag: false
      },
      {
        id: 'diarrhea_acute',
        name: 'Watery Diarrhea',
        category: 'gastrointestinal',
        bodyArea: 'abdomen',
        description: 'Three or more loose or watery stools per day.',
        isRedFlag: false
      },
      {
        id: 'joint_muscle_pain',
        name: 'Body Aches & Joint Pain',
        category: 'musculoskeletal',
        bodyArea: 'limbs',
        description: 'Generalized tenderness or soreness in muscles and joints.',
        isRedFlag: false
      },
      {
        id: 'skin_rash',
        name: 'Skin Rash or Itching',
        category: 'dermatological',
        bodyArea: 'skin',
        description: 'Redness, patches, or itchy eruptions on the skin.',
        isRedFlag: false
      },
      {
        id: 'runny_nose',
        name: 'Nasal Congestion & Runny Nose',
        category: 'ent',
        bodyArea: 'head',
        description: 'Excessive nasal mucus drainage or blocked nasal passages.',
        isRedFlag: false
      }
    ];

    // Diseases
    this.diseases = [
      {
        id: 'acute_bronchitis',
        name: 'Acute Bronchitis',
        category: 'Respiratory',
        overview: 'Temporary inflammation of the bronchial tubes, commonly triggered by viral infections like colds or influenza.',
        causes: ['Viral respiratory infections', 'Secondary bacterial invasion', 'Air pollution and tobacco irritants'],
        commonSymptoms: ['Persistent Cough', 'Chest Soreness', 'Fatigue', 'Sore Throat', 'Mild Fever'],
        riskFactors: ['Smoking', 'Urban air pollution', 'Recent cold or flu', 'Weakened immunity'],
        prevention: ['Hand hygiene', 'Avoidance of smoke', 'Annual seasonal flu vaccine', 'N95 masks in high particulate pollution'],
        warningSigns: ['Coughing blood (hemoptysis)', 'Shortness of breath at rest', 'Fever over 102°F lasting > 3 days'],
        generalCare: ['Warm hydration (soups, herbal teas)', 'Room humidifier or steam inhalation', 'Adequate bed rest'],
        consultSpecialist: 'General Physician / Pulmonologist',
        references: [
          { sourceName: 'WHO', url: 'https://www.who.int' },
          { sourceName: 'NCDC India', url: 'https://ncdc.mohfw.gov.in' }
        ],
        reviewedBy: 'CareConnect Clinical Review Panel',
        lastReviewedDate: '2026-10-15'
      },
      {
        id: 'dengue_fever',
        name: 'Dengue Fever',
        category: 'Infectious / Vector-borne',
        overview: 'Mosquito-transmitted viral infection caused by the dengue virus (Aedes mosquito vector), endemic in Indian monsoon months.',
        causes: ['Dengue virus serotypes 1-4', 'Bites of infected Aedes aegypti mosquitoes'],
        commonSymptoms: ['High Fever', 'Severe Headache', 'Retro-orbital Pain', 'Severe Body & Joint Aches', 'Skin Rash'],
        riskFactors: ['Monsoon season water stagnation', 'Tropical urban centers', 'Lack of mosquito repellent use'],
        prevention: ['Eliminate stagnant water in coolers/pots', 'Use mosquito nets & repellent', 'Long-sleeved clothing'],
        warningSigns: ['Severe abdominal pain', 'Persistent vomiting', 'Bleeding from gums or nose', 'Sudden drop in platelets'],
        generalCare: ['Strict bed rest', 'Aggressive oral rehydration therapy (ORS, coconut water)', 'Paracetamol under medical advice'],
        consultSpecialist: 'Infectious Disease Specialist / Internal Medicine',
        references: [
          { sourceName: 'MoHFW India', url: 'https://www.mohfw.gov.in' },
          { sourceName: 'ICMR', url: 'https://www.icmr.gov.in' }
        ],
        reviewedBy: 'CareConnect Clinical Review Panel',
        lastReviewedDate: '2026-11-01'
      },
      {
        id: 'gastroenteritis_acute',
        name: 'Acute Gastroenteritis',
        category: 'Gastrointestinal',
        overview: 'Infection of the digestive tract causing watery diarrhea, abdominal cramps, nausea, and vomiting.',
        causes: ['Food or water-borne bacteria (E. coli, Salmonella)', 'Norovirus', 'Amebic parasites'],
        commonSymptoms: ['Watery Diarrhea', 'Stomach Cramps', 'Nausea & Vomiting', 'Low-Grade Fever', 'Thirst & Dry Mouth'],
        riskFactors: ['Untreated water consumption', 'Uncovered roadside food', 'Poor hand hygiene'],
        prevention: ['Boiled or filtered water', 'Handwashing with soap before meals', 'Avoid raw cut street food'],
        warningSigns: ['Severe dehydration (no urine for >8h, sunken eyes)', 'Bloody stools', 'Inability to retain liquids'],
        generalCare: ['Oral Rehydration Salts (ORS) solution', 'Bland diet (khichdi, curd, bananas, toast)', 'Rest'],
        consultSpecialist: 'Gastroenterologist / General Physician',
        references: [
          { sourceName: 'WHO Diarrhoeal Disease', url: 'https://www.who.int' },
          { sourceName: 'MoHFW National Health Portal', url: 'https://www.nhp.gov.in' }
        ],
        reviewedBy: 'CareConnect Clinical Review Panel',
        lastReviewedDate: '2026-09-20'
      },
      {
        id: 'allergic_rhinitis',
        name: 'Allergic Rhinitis',
        category: 'ENT / Allergy',
        overview: 'Allergic response causing sneezing, nasal congestion, runny nose, and itchy eyes upon exposure to airborne allergens.',
        causes: ['Pollen', 'Dust mites', 'Animal dander', 'Mold spores', 'Airborne particulates'],
        commonSymptoms: ['Runny Nose', 'Sneezing', 'Nasal Congestion', 'Itchy Eyes', 'Sore Throat'],
        riskFactors: ['Personal or family history of asthma or eczema', 'High pollen/dust environments'],
        prevention: ['Keep windows closed during high pollen counts', 'HEPA air purifiers', 'Wash bedding in hot water'],
        warningSigns: ['Facial pain and purulent yellow-green discharge indicating acute sinusitis', 'Wheezing'],
        generalCare: ['Saline nasal rinses', 'Avoid known allergen triggers', 'Adequate sleep'],
        consultSpecialist: 'ENT Specialist / Allergist',
        references: [
          { sourceName: 'Indian Journal of Otolaryngology', url: 'https://www.icmr.gov.in' }
        ],
        reviewedBy: 'CareConnect Clinical Review Panel',
        lastReviewedDate: '2026-10-10'
      }
    ];

    // Facilities
    this.facilities = [
      {
        id: 'fac_1',
        name: 'Sancheti Multi-Speciality Hospital',
        type: 'hospital',
        address: '16, Shivajinagar, JM Road, Pune, Maharashtra',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411005',
        coordinates: { lat: 18.5284, lng: 73.8517 },
        phoneNumber: '+91 20 2899 9999',
        emergencyNumber: '+91 20 2899 9112',
        openingHours: 'Open 24/7',
        isOpen24Hours: true,
        isVerified: true,
        source: 'AdminVerified',
        lastVerifiedDate: '2026-11-15',
        servicesAvailable: ['Emergency Trauma Unit', 'ICU', 'Orthopaedics', 'General Surgery', 'Cardiology', 'Pathology Lab'],
        website: 'https://www.sanchetihospital.org'
      },
      {
        id: 'fac_2',
        name: 'Ruby Hall Clinic',
        type: 'hospital',
        address: '40, Sassoon Road, Sangamvadi, Pune, Maharashtra',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        coordinates: { lat: 18.5312, lng: 73.8745 },
        phoneNumber: '+91 20 6645 5100',
        emergencyNumber: '+91 20 6645 5200',
        openingHours: 'Open 24/7',
        isOpen24Hours: true,
        isVerified: true,
        source: 'AdminVerified',
        lastVerifiedDate: '2026-11-10',
        servicesAvailable: ['24/7 Emergency Care', 'Cardiac Catheterization Lab', 'Oncology', 'Neurology', 'Radiology', 'Pharmacy'],
        website: 'https://rubyhall.com'
      },
      {
        id: 'fac_3',
        name: 'KEM Hospital & Research Centre',
        type: 'hospital',
        address: '489, Mudaliar Road, Rasta Peth, Pune, Maharashtra',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411011',
        coordinates: { lat: 18.5173, lng: 73.8698 },
        phoneNumber: '+91 20 6603 7300',
        emergencyNumber: '+91 20 6603 7333',
        openingHours: 'Open 24/7',
        isOpen24Hours: true,
        isVerified: true,
        source: 'AdminVerified',
        lastVerifiedDate: '2026-11-05',
        servicesAvailable: ['Neonatal ICU', 'Emergency Care', 'Dialysis Unit', 'Blood Bank', 'Infectious Disease Ward'],
        website: 'https://www.kemhospitalpune.org'
      },
      {
        id: 'fac_4',
        name: 'Apollo 24|7 Pharmacy & Health Clinic',
        type: 'pharmacy',
        address: 'Shop 4, Ferguson College Road, Deccan Gymkhana, Pune',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411004',
        coordinates: { lat: 18.5201, lng: 73.8412 },
        phoneNumber: '+91 20 2567 1122',
        openingHours: 'Open 24 Hours',
        isOpen24Hours: true,
        isVerified: true,
        source: 'AdminVerified',
        lastVerifiedDate: '2026-10-20',
        servicesAvailable: ['Prescription Medicines', 'First Aid Supplies', 'Blood Pressure Check', 'Glucometer Testing', 'Home Delivery']
      },
      {
        id: 'fac_5',
        name: 'Metropolis Healthcare Diagnostic Laboratory',
        type: 'diagnostic_center',
        address: 'CTS 1105, Senapati Bapat Road, Shivajinagar, Pune',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411016',
        coordinates: { lat: 18.5350, lng: 73.8320 },
        phoneNumber: '+91 20 4010 5000',
        openingHours: '7:00 AM - 9:00 PM',
        isOpen24Hours: false,
        isVerified: true,
        source: 'AdminVerified',
        lastVerifiedDate: '2026-10-25',
        servicesAvailable: ['Complete Blood Count (CBC)', 'Dengue NS1/IgM ELISA', 'Lipid Profile', 'HbA1c Testing', 'Home Sample Collection'],
        website: 'https://www.metropolisindia.com'
      }
    ];

    // Doctors
    this.doctors = [
      {
        id: 'doc_1',
        name: 'Dr. Anand Deshpande',
        specialization: 'Internal Medicine / General Physician',
        qualifications: 'MBBS, MD (Medicine), FICP',
        experienceYears: 18,
        associatedFacilityName: 'KEM Hospital & Research Centre',
        associatedFacilityId: 'fac_3',
        city: 'Pune',
        address: 'Rasta Peth, Pune',
        consultationFee: '₹600',
        contactNumber: '+91 20 6603 7300',
        availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isVerified: true,
        registrationNumber: 'MCI/1998/08742'
      },
      {
        id: 'doc_2',
        name: 'Dr. Sunita Kulkarni',
        specialization: 'Pulmonology (Chest Specialist)',
        qualifications: 'MBBS, DTCD, DNB (Respiratory Diseases)',
        experienceYears: 14,
        associatedFacilityName: 'Ruby Hall Clinic',
        associatedFacilityId: 'fac_2',
        city: 'Pune',
        address: 'Sassoon Road, Pune',
        consultationFee: '₹800',
        contactNumber: '+91 20 6645 5100',
        availableDays: ['Mon', 'Wed', 'Fri'],
        isVerified: true,
        registrationNumber: 'MMC/2004/11093'
      },
      {
        id: 'doc_3',
        name: 'Dr. Vikram Joshi',
        specialization: 'Cardiology',
        qualifications: 'MBBS, MD, DM (Cardiology), FACC',
        experienceYears: 22,
        associatedFacilityName: 'Sancheti Multi-Speciality Hospital',
        associatedFacilityId: 'fac_1',
        city: 'Pune',
        address: 'Shivajinagar, Pune',
        consultationFee: '₹1,000',
        contactNumber: '+91 20 2899 9999',
        availableDays: ['Tue', 'Thu', 'Sat'],
        isVerified: true,
        registrationNumber: 'MCI/1994/03211'
      }
    ];

    // Health Articles
    this.articles = [
      {
        id: 'art_1',
        title: 'Monsoon Health Guide: Preventing Dengue, Malaria, and Water-Borne Illnesses',
        slug: 'monsoon-health-guide-preventing-dengue-malaria',
        category: 'seasonal',
        summary: 'Essential preventive guidelines for safeguarding family health during the Indian monsoon season against vector-borne and enteric infections.',
        content: `The Indian monsoon brings much-needed respite from summer heat, but also creates ideal breeding grounds for vector-borne diseases like dengue and malaria, while increasing water contamination risks.\n\n### 1. Vector Management Around the Home\nAedes mosquitoes breed in clean, stagnant water inside coolers, pots, and plastic containers.\n- Empty and scrub air coolers once a week.\n- Ensure overhead water tanks are securely covered with tight-fitting lids.\n- Apply mosquito repellent creams containing DEET or Picaridin on exposed skin when outdoors.\n\n### 2. Water Safety & Food Hygiene\nHeavy rainfall frequently breaches municipal drainage systems, contaminating municipal water supplies.\n- Always boil drinking water for at least 3 minutes or use certified UV/RO water purifiers.\n- Strictly avoid raw, unpeeled salads and cut fruits from roadside vendors.\n- Keep cooked food covered and consume within 2 hours of preparation.\n\n### 3. When to Seek Medical Attention\nDo not self-medicate with antibiotics or pain relievers. If you experience fever with chills, persistent nausea, or body aches, consult a registered medical practitioner and obtain a diagnostic blood test.`,
        author: 'Dr. Neha Kulkarni, MBBS, DNB (Internal Medicine)',
        reviewedBy: 'CareConnect Medical Board',
        reviewDate: '2026-10-12',
        sourceReferences: [
          'Ministry of Health and Family Welfare (MoHFW India)',
          'National Vector Borne Disease Control Programme (NVBDCP)'
        ],
        readTimeMinutes: 5,
        publishedAt: '2026-10-15',
        isFeatured: true
      },
      {
        id: 'art_2',
        title: 'Recognizing Cardiac Red Flags: Heart Attack Signs vs. Acid Reflux',
        slug: 'recognizing-cardiac-red-flags-heart-attack-vs-gerd',
        category: 'general',
        summary: 'How to distinguish between gastrointestinal heartburn and life-threatening acute coronary syndrome, and why prompt triage saves lives.',
        content: `Chest discomfort is one of the most common reasons patients arrive at emergency facilities. Distinguishing benign acid reflux from an acute myocardial infarction (heart attack) is critical.\n\n### Key Characteristics of Cardiac Chest Pain\n- Heavy pressure, crushing sensation, or a feeling of an elephant sitting on the chest.\n- Frequently radiates to the left shoulder, arm, neck, jaw, or upper back.\n- Accompanied by cold diaphoresis (profuse sweating), shortness of breath, or nausea.\n\n### The Golden Rule\nNever attempt to self-diagnose severe chest discomfort. If chest pressure is new or accompanied by sweating, call National Emergency 112 or Ambulance 108 immediately.`,
        author: 'Dr. Rajesh Sharma, MD (Cardiology)',
        reviewedBy: 'CareConnect Clinical Review Panel',
        reviewDate: '2026-09-28',
        sourceReferences: [
          'Indian Heart Association',
          'World Health Organization Cardiovascular Disease Factsheet'
        ],
        readTimeMinutes: 4,
        publishedAt: '2026-10-01',
        isFeatured: true
      }
    ];
  }
}

export const dbStore = new InMemoryStore();
