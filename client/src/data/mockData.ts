import { DiseaseInfo, HealthArticle, HealthcareFacility, Doctor } from '@careconnect/shared';

export const MOCK_DISEASES: DiseaseInfo[] = [
  {
    id: 'acute_bronchitis',
    name: 'Acute Bronchitis',
    category: 'Respiratory',
    overview: 'Temporary inflammation of the large airways (bronchi) in the lungs, typically developing after a viral respiratory infection such as the common cold or flu.',
    causes: [
      'Viral infections (rhinovirus, influenza, respiratory syncytial virus)',
      'Bacterial infections (in less than 10% of cases)',
      'Exposure to tobacco smoke, air pollution, or chemical irritants'
    ],
    commonSymptoms: [
      'Persistent cough (dry or with clear/yellowish mucus)',
      'Chest soreness or mild discomfort when coughing',
      'Fatigue and body aches',
      'Mild fever and chills',
      'Sore throat'
    ],
    riskFactors: [
      'Cigarette smoking or second-hand smoke exposure',
      'Recent cold or upper respiratory tract infection',
      'Seasonal changes and high urban air pollution',
      'Weakened immune system or chronic allergies'
    ],
    prevention: [
      'Frequent handwashing with soap and clean water',
      'Avoidance of active and passive cigarette smoke',
      'Annual influenza vaccination and seasonal immunization',
      'Wearing masks in high-particulate air pollution zones'
    ],
    warningSigns: [
      'Cough lasting more than 3 weeks',
      'Coughing up frank blood or dark brown sputum',
      'Shortness of breath or high fever exceeding 102°F (38.9°C)',
      'Underlying chronic heart or lung disease (COPD, asthma)'
    ],
    generalCare: [
      'Rest and adequate hydration (warm fluids, herbal teas, broths)',
      'Use of a clean room humidifier or steam inhalation',
      'Honey for throat soothing (for individuals over 1 year of age)',
      'Avoidance of cold or smoky environments'
    ],
    consultSpecialist: 'Pulmonologist / General Physician',
    references: [
      { sourceName: 'World Health Organization (WHO)', url: 'https://www.who.int' },
      { sourceName: 'National Centre for Disease Control (NCDC India)', url: 'https://ncdc.mohfw.gov.in' }
    ],
    reviewedBy: 'CareConnect Clinical Review Panel',
    lastReviewedDate: '2026-10-15'
  },
  {
    id: 'dengue_fever',
    name: 'Dengue Fever',
    category: 'Infectious / Vector-borne',
    overview: 'A mosquito-borne viral infection transmitted by female Aedes mosquitoes (principally Aedes aegypti), highly prevalent in tropical and subtropical regions including India.',
    causes: [
      'Dengue virus (DENV-1, DENV-2, DENV-3, DENV-4 serotypes)',
      'Bites of infected Aedes aegypti and Aedes albopictus mosquitoes'
    ],
    commonSymptoms: [
      'Sudden high-grade fever (104°F / 40°C)',
      'Severe headache and retro-orbital (behind the eye) pain',
      'Severe muscle and joint aches ("breakbone fever")',
      'Nausea, vomiting, and loss of appetite',
      'Mild skin rash emerging 2 to 5 days after fever onset'
    ],
    riskFactors: [
      'Living in or traveling to tropical urban and semi-urban areas in monsoon seasons',
      'Stagnant water accumulation around homes (coolers, flower pots, tires)',
      'Previous dengue infection with a different serotype (increases severe dengue risk)'
    ],
    prevention: [
      'Elimination of mosquito breeding sites by emptying standing water weekly',
      'Use of personal mosquito repellents (DEET or Picaridin based)',
      'Wearing long-sleeved clothing and sleeping under insecticide-treated bed nets',
      'Installation of fine mesh screens on windows and doors'
    ],
    warningSigns: [
      'Severe, persistent abdominal pain',
      'Persistent vomiting (unable to retain fluids)',
      'Bleeding gums, nosebleeds, or blood in stool/vomit',
      'Extreme fatigue, restlessness, or altered consciousness',
      'Rapid drop in blood platelet counts or clinical shock'
    ],
    generalCare: [
      'Strict bed rest and continuous oral rehydration therapy (ORS, coconut water, lemon water)',
      'Paracetamol for fever relief under medical advice (Avoid NSAIDs like aspirin or ibuprofen due to bleeding risk)',
      'Regular blood platelet and hematocrit monitoring under physician supervision'
    ],
    consultSpecialist: 'Infectious Disease Specialist / Internal Medicine',
    references: [
      { sourceName: 'Ministry of Health & Family Welfare (MoHFW India)', url: 'https://www.mohfw.gov.in' },
      { sourceName: 'ICMR Guidelines on Dengue Management', url: 'https://www.icmr.gov.in' }
    ],
    reviewedBy: 'CareConnect Clinical Review Panel',
    lastReviewedDate: '2026-11-01'
  },
  {
    id: 'gastroenteritis_acute',
    name: 'Acute Gastroenteritis',
    category: 'Gastrointestinal',
    overview: 'Inflammation of the stomach and intestines leading to watery diarrhea, abdominal cramping, and vomiting, commonly termed "stomach flu" or food poisoning.',
    causes: [
      'Viruses (norovirus, rotavirus)',
      'Bacterial contamination in food or water (E. coli, Salmonella, Campylobacter)',
      'Parasitic organisms (Giardia lamblia, Entamoeba histolytica)'
    ],
    commonSymptoms: [
      'Frequent watery loose stools',
      'Abdominal cramps and stomach pain',
      'Nausea and vomiting',
      'Low-grade fever and mild chills',
      'Dry mouth, thirst, and mild dizziness'
    ],
    riskFactors: [
      'Consumption of untreated tap water or street food with compromised hygiene',
      'Poor hand hygiene before eating or preparing meals',
      'Monsoon season contamination of local water supplies'
    ],
    prevention: [
      'Drinking boiled or filtered purified water',
      'Rigorous handwashing with soap before eating and after toilet use',
      'Consuming freshly cooked, hot food and avoiding uncovered roadside items',
      'Proper washing and peeling of raw vegetables and fruits'
    ],
    warningSigns: [
      'Signs of severe dehydration (dry mouth, sunken eyes, no urine for >8 hours)',
      'High fever (>102°F) or bloody/black stools',
      'Inability to keep any liquids down for over 12 hours',
      'Extreme lethargy or confusion'
    ],
    generalCare: [
      'Immediate Oral Rehydration Salts (ORS) solution consumption',
      'Bland diet (BRAT: bananas, rice, applesauce, toast / khichdi with curd)',
      'Avoidance of dairy, caffeine, alcohol, and spicy/oily food',
      'Adequate rest while monitoring hydration status'
    ],
    consultSpecialist: 'Gastroenterologist / General Physician',
    references: [
      { sourceName: 'WHO Guidelines on Diarrhoeal Disease', url: 'https://www.who.int' },
      { sourceName: 'MoHFW National Health Portal', url: 'https://www.nhp.gov.in' }
    ],
    reviewedBy: 'CareConnect Clinical Review Panel',
    lastReviewedDate: '2026-09-20'
  },
  {
    id: 'hypertension_primary',
    name: 'Essential Hypertension',
    category: 'Cardiovascular',
    overview: 'A long-term chronic condition in which the blood pressure in the systemic arteries is persistently elevated (≥140/90 mmHg), often dubbed the "silent killer" due to lack of early symptoms.',
    causes: [
      'Complex interaction of genetics, age, and lifestyle factors',
      'High dietary sodium intake and low dietary potassium',
      'Sedentary lifestyle and chronic mental stress',
      'Obesity and excessive alcohol or tobacco consumption'
    ],
    commonSymptoms: [
      'Often completely asymptomatic in early stages',
      'Occasional morning occipital headaches',
      'Dizziness or lightheadedness',
      'Shortness of breath on mild exertion',
      'Flushing or mild nosebleeds in severe spikes'
    ],
    riskFactors: [
      'Family history of high blood pressure or cardiovascular disease',
      'Age greater than 45 years',
      'High salt / processed food diet',
      'Diabetes mellitus or chronic kidney disease'
    ],
    prevention: [
      'DASH diet (Dietary Approaches to Stop Hypertension) rich in fruits, vegetables, and low-fat dairy',
      'Sodium restriction (less than 5 grams of salt per day)',
      'At least 150 minutes of moderate-intensity aerobic exercise weekly',
      'Cessation of tobacco smoking and moderation of alcohol'
    ],
    warningSigns: [
      'Severe headache accompanied by blurred vision or confusion',
      'Chest pain, shortness of breath, or numbness in limbs',
      'Systolic blood pressure reading exceeding 180 mmHg or diastolic exceeding 120 mmHg (Hypertensive Crisis)'
    ],
    generalCare: [
      'Regular home blood pressure monitoring and keeping a BP log',
      'Stress reduction through yoga, meditation, and structured sleep schedules',
      'Strict adherence to prescribed antihypertensive medications without abrupt stopping'
    ],
    consultSpecialist: 'Cardiologist / Internal Medicine Physician',
    references: [
      { sourceName: 'ICMR Consensus Document on Hypertension', url: 'https://www.icmr.gov.in' },
      { sourceName: 'World Health Organization (WHO) Hypertension Factsheet', url: 'https://www.who.int' }
    ],
    reviewedBy: 'CareConnect Clinical Review Panel',
    lastReviewedDate: '2026-10-05'
  }
];

export const MOCK_ARTICLES: HealthArticle[] = [
  {
    id: 'art_1',
    title: 'Monsoon Health Guide: Preventing Dengue, Malaria, and Water-Borne Illnesses',
    slug: 'monsoon-health-guide-preventing-dengue-malaria',
    category: 'seasonal',
    summary: 'Essential preventive guidelines for safeguarding family health during the Indian monsoon season against vector-borne and enteric infections.',
    content: `The Indian monsoon brings much-needed respite from summer heat, but also creates ideal breeding grounds for vector-borne diseases like dengue and malaria, while increasing water contamination risks.

### 1. Vector Management Around the Home
Aedes mosquitoes breed in clean, stagnant water inside coolers, pots, and plastic containers. 
- Empty and scrub air coolers once a week.
- Ensure overhead water tanks are securely covered with tight-fitting lids.
- Apply mosquito repellent creams containing DEET or Picaridin on exposed skin when outdoors.

### 2. Water Safety & Food Hygiene
Heavy rainfall frequently breaches municipal drainage systems, contaminating municipal water supplies.
- Always boil drinking water for at least 3 minutes or use certified UV/RO water purifiers.
- Strictly avoid raw, unpeeled salads and cut fruits from roadside vendors.
- Keep cooked food covered and consume within 2 hours of preparation.

### 3. When to Seek Medical Attention
Do not self-medicate with antibiotics or pain relievers. If you experience fever with chills, persistent nausea, or body aches, consult a registered medical practitioner and obtain a diagnostic blood test.`,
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
    content: `Chest discomfort is one of the most common reasons patients arrive at emergency facilities. Distinguishing benign acid reflux from an acute myocardial infarction (heart attack) is critical.

### Key Characteristics of Cardiac Chest Pain
- **Sensation:** Heavy pressure, crushing sensation, or a feeling of an elephant sitting on the chest.
- **Radiation:** Pain frequently radiates to the left shoulder, arm, neck, jaw, or upper back.
- **Accompanying Symptoms:** Cold diaphoresis (profuse sweating), unexplained shortness of breath, lightheadedness, or nausea.
- **Trigger:** Often provoked by physical exertion or intense stress, not relieved by antacids.

### Heartburn / Acid Reflux Features
- Burning retrosternal sensation rising towards the throat.
- Often worsens when lying flat or bending forward after a heavy, spicy meal.
- Typically relieved by antacid suspensions or sitting upright.

### The Golden Rule
Never attempt to self-diagnose severe chest discomfort at home. If the chest sensation is new, severe, crushing, or accompanied by sweating or shortness of breath, call National Emergency **112** or Ambulance **108** immediately.`,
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
  },
  {
    id: 'art_3',
    title: 'First Aid Protocols: Managing Burns, Heat Stroke, and Choking at Home',
    slug: 'first-aid-protocols-burns-heatstroke-choking',
    category: 'first_aid',
    summary: 'Step-by-step evidence-based first aid actions for everyday domestic emergencies before professional medical help arrives.',
    content: `First aid is the immediate, life-preserving assistance provided to an injured or ill individual before professional emergency medical services take over.

### 1. Thermal Burn Care
- **DO:** Immediately hold the burn under cool, running tap water for at least 10 to 15 minutes.
- **DO NOT:** Apply ice, butter, toothpaste, or turmeric, as these trap heat and induce tissue necrosis and infection.
- Cover loosely with a sterile, non-adherent dressing.

### 2. Heat Stroke Management
- Move the person into shade or an air-conditioned room immediately.
- Loosen tight clothing and apply cool, wet towels to the neck, armpits, and groin.
- Fan the person vigorously. If conscious, give small sips of cool water with a pinch of salt.
- Call 112 if body temperature exceeds 104°F or confusion occurs.

### 3. Adult Choking (Heimlich Maneuver)
- Stand behind the choking person and wrap your arms around their waist.
- Make a fist with one hand just above the navel. Grasp the fist with your other hand.
- Deliver quick, upward abdominal thrusts until the airway obstruction is expelled.`,
    author: 'CareConnect Public Health Team',
    reviewedBy: 'Red Cross India Certified Instructors',
    reviewDate: '2026-11-05',
    sourceReferences: [
      'St. John Ambulance India',
      'ICMR Emergency Medicine Guidelines'
    ],
    readTimeMinutes: 6,
    publishedAt: '2026-11-10',
    isFeatured: false
  }
];

export const MOCK_FACILITIES: HealthcareFacility[] = [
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

export const MOCK_DOCTORS: Doctor[] = [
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
