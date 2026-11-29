# CareConnect Database Architecture & Schema Specification

## 1. Entity-Relationship Overview

The database is built on PostgreSQL with Prisma ORM.

```mermaid
erDiagram
    User ||--o| Profile : "has one"
    User ||--o{ AssessmentSession : "performs"
    User ||--o{ SavedFacility : "saves"
    User ||--o{ FeedbackReport : "submits"
    User ||--o{ AuditLog : "triggers"

    AssessmentSession ||--o{ AssessmentResponse : "contains"
    AssessmentSession ||--o| AssessmentResult : "generates"

    SymptomCategory ||--o{ Symptom : "groups"
    Symptom ||--o{ DiseaseSymptom : "associates"
    Disease ||--o{ DiseaseSymptom : "characterized by"
    Disease ||--o{ DiseasePrecaution : "has"
    Disease ||--o{ MedicalReference : "cites"

    FacilityCategory ||--o{ HealthcareFacility : "classifies"
    HealthcareFacility ||--o{ FacilityService : "provides"
    HealthcareFacility ||--o{ SavedFacility : "saved by"
    HealthcareFacility ||--o{ Doctor : "employs"

    DoctorSpecialization ||--o{ Doctor : "categorizes"

    ArticleCategory ||--o{ HealthArticle : "categorizes"
```

---

## 2. Table Dictionaries

### 2.1 Users & Authentication (`User`, `Profile`)
- **`User`**: Core account identity.
  - `id`: UUID (Primary Key)
  - `email`: VARCHAR(255) (Unique, Indexed)
  - `passwordHash`: VARCHAR(255)
  - `role`: Enum (`PATIENT`, `DOCTOR`, `ADMIN`)
  - `isActive`: BOOLEAN (Default: true)
  - `createdAt`, `updatedAt`: TIMESTAMPTZ
- **`Profile`**: Extended demographic & health context.
  - `id`: UUID (Primary Key)
  - `userId`: UUID (Foreign Key -> User.id, Unique)
  - `fullName`: VARCHAR(150)
  - `age`: INT
  - `gender`: VARCHAR(30)
  - `city`, `state`, `pincode`: VARCHAR(100)
  - `emergencyContactName`, `emergencyContactPhone`: VARCHAR(50)
  - `bloodGroup`: VARCHAR(10)
  - `allergies`: TEXT[]
  - `medicalHistory`: TEXT[]
  - `currentMedications`: TEXT[]

### 2.2 Clinical Assessment Engine (`Symptom`, `Disease`, `DiseaseSymptom`, `Assessment*`)
- **`SymptomCategory`**: Structural grouping (e.g., Respiratory, Gastrointestinal, Neurological).
- **`Symptom`**: Verified clinical symptom catalog.
  - `id`: VARCHAR(100) (Primary Key, e.g., 'cough', 'chest_pain')
  - `name`: VARCHAR(150)
  - `categoryId`: Foreign Key -> SymptomCategory.id
  - `bodyArea`: Enum (`head`, `chest`, `abdomen`, `limbs`, `back`, `skin`, `throat_neck`, `whole_body`)
  - `description`: TEXT
  - `isRedFlag`: BOOLEAN (Emergency trigger flag)
  - `commonQuestions`: JSONB (Contextual follow-up questions)
- **`Disease`**: Curated health condition catalog.
  - `id`: VARCHAR(100) (Primary Key, e.g., 'acute_bronchitis', 'type_2_diabetes')
  - `name`: VARCHAR(200)
  - `category`: VARCHAR(100)
  - `overview`: TEXT
  - `causes`: TEXT[]
  - `riskFactors`: TEXT[]
  - `warningSigns`: TEXT[]
  - `generalCare`: TEXT[]
  - `consultSpecialist`: VARCHAR(150)
  - `reviewedBy`: VARCHAR(150)
  - `lastReviewedDate`: DATE
- **`DiseaseSymptom`**: Association mapping with clinical weights.
  - `id`: UUID (Primary Key)
  - `diseaseId`: Foreign Key -> Disease.id
  - `symptomId`: Foreign Key -> Symptom.id
  - `weight`: DECIMAL(3, 2) (Clinical correlation score, e.g., 0.85)
  - `isMandatory`: BOOLEAN (Must be present for strong match)
- **`AssessmentSession` & `AssessmentResult`**:
  - `id`: UUID (Primary Key)
  - `userId`: Optional Foreign Key (allows anonymous assessments with session token)
  - `age`: INT
  - `gender`: VARCHAR(30)
  - `urgency`: Enum (`emergency`, `urgent`, `routine`, `self_care`)
  - `isEmergency`: BOOLEAN
  - `emergencyReason`: TEXT
  - `summary`: TEXT
  - `resultData`: JSONB (Full snapshot of matched conditions, score breakdown, precautions)
  - `createdAt`: TIMESTAMPTZ

### 2.3 Healthcare Facilities & Doctors (`HealthcareFacility`, `Doctor`)
- **`HealthcareFacility`**: Geocoded healthcare locations.
  - `id`: UUID (Primary Key)
  - `name`: VARCHAR(255) (Indexed)
  - `type`: Enum (`hospital`, `clinic`, `pharmacy`, `diagnostic_center`)
  - `address`: TEXT
  - `city`: VARCHAR(100) (Indexed)
  - `state`: VARCHAR(100)
  - `pincode`: VARCHAR(20) (Indexed)
  - `latitude`: DOUBLE PRECISION
  - `longitude`: DOUBLE PRECISION
  - `phoneNumber`: VARCHAR(50)
  - `emergencyNumber`: VARCHAR(50)
  - `openingHours`: VARCHAR(100)
  - `isOpen24Hours`: BOOLEAN
  - `isVerified`: BOOLEAN (Default: false)
  - `source`: VARCHAR(100) (e.g. 'OpenStreetMap', 'AdminVerified', 'DemoDataset')
  - `servicesAvailable`: TEXT[]
- **`Doctor`**: Medical specialist directory.
  - `id`: UUID (Primary Key)
  - `name`: VARCHAR(150)
  - `specialization`: VARCHAR(150)
  - `qualifications`: VARCHAR(200)
  - `experienceYears`: INT
  - `facilityId`: Optional Foreign Key -> HealthcareFacility.id
  - `associatedFacilityName`: VARCHAR(255)
  - `city`: VARCHAR(100)
  - `isVerified`: BOOLEAN (Default: false)
  - `registrationNumber`: VARCHAR(100) (Medical Council registration number)

### 2.4 Health Awareness & Governance (`HealthArticle`, `AuditLog`)
- **`HealthArticle`**: Educational resources.
  - `id`: UUID (Primary Key)
  - `title`: VARCHAR(255)
  - `slug`: VARCHAR(255) (Unique)
  - `category`: VARCHAR(50)
  - `summary`: TEXT
  - `content`: TEXT
  - `author`: VARCHAR(100)
  - `reviewedBy`: VARCHAR(100)
  - `sourceReferences`: TEXT[]
  - `isFeatured`: BOOLEAN
  - `isPublished`: BOOLEAN
- **`AuditLog`**: Compliance tracking.
  - `id`: UUID (Primary Key)
  - `userId`: Foreign Key -> User.id
  - `action`: VARCHAR(100) (e.g. 'CREATE_DISEASE', 'VERIFY_FACILITY', 'UPDATE_RULE')
  - `entity`: VARCHAR(100)
  - `entityId`: VARCHAR(100)
  - `details`: JSONB
  - `createdAt`: TIMESTAMPTZ
