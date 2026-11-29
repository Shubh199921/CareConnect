import { Symptom } from '@careconnect/shared';

export const SYMPTOM_CATALOG: Symptom[] = [
  // Emergency Red Flags
  {
    id: 'chest_pain_severe',
    name: 'Severe / Crushing Chest Pain',
    category: 'cardiovascular',
    bodyArea: 'chest',
    description: 'Heavy pressure or squeezing pain in chest radiating to left arm, shoulder, or jaw.',
    isRedFlag: true
  },
  {
    id: 'shortness_of_breath_acute',
    name: 'Acute Difficulty Breathing at Rest',
    category: 'respiratory',
    bodyArea: 'chest',
    description: 'Severe breathlessness, inability to complete a sentence, or gasping.',
    isRedFlag: true
  },
  {
    id: 'stroke_symptoms',
    name: 'Sudden Facial Droop / Arm Weakness / Slurred Speech',
    category: 'neurological',
    bodyArea: 'head',
    description: 'FAST signs of stroke: sudden weakness on one side of face or body, difficulty speaking.',
    isRedFlag: true
  },
  {
    id: 'hemoptysis',
    name: 'Coughing up Blood',
    category: 'respiratory',
    bodyArea: 'chest',
    description: 'Coughing up frank red blood or large blood clots from airways.',
    isRedFlag: true
  },
  {
    id: 'fever_stiff_neck',
    name: 'High Fever with Stiff Neck & Confusion',
    category: 'neurological',
    bodyArea: 'head',
    description: 'Elevated fever accompanied by inability to bend neck forward and altered alertness.',
    isRedFlag: true
  },
  {
    id: 'severe_abdominal_rigid',
    name: 'Severe Sudden Abdominal Pain (Board-like Rigidity)',
    category: 'gastrointestinal',
    bodyArea: 'abdomen',
    description: 'Sudden agonizing stomach pain with rigid, tender abdominal muscles.',
    isRedFlag: true
  },

  // General & Respiratory
  {
    id: 'cough',
    name: 'Persistent Cough',
    category: 'respiratory',
    bodyArea: 'throat_neck',
    description: 'Frequent coughing fits, dry or producing mucus.',
    isRedFlag: false,
    commonQuestions: ['Is the cough dry or productive?', 'Is it worse at night or in cold air?']
  },
  {
    id: 'fever_mild_moderate',
    name: 'Fever (Mild to Moderate)',
    category: 'general',
    bodyArea: 'whole_body',
    description: 'Body temperature between 99°F (37.2°C) and 102°F (38.9°C) with chills.',
    isRedFlag: false,
    commonQuestions: ['Does fever spike at a particular time of day?', 'Do you experience chills?']
  },
  {
    id: 'sore_throat',
    name: 'Sore / Scratchy Throat',
    category: 'ent',
    bodyArea: 'throat_neck',
    description: 'Pain, burning, or scratchiness in the throat that worsens on swallowing.',
    isRedFlag: false
  },
  {
    id: 'runny_nose',
    name: 'Runny Nose & Nasal Congestion',
    category: 'ent',
    bodyArea: 'head',
    description: 'Excessive nasal discharge, sneezing, or blocked nasal airflow.',
    isRedFlag: false
  },
  {
    id: 'fatigue',
    name: 'General Fatigue & Exhaustion',
    category: 'general',
    bodyArea: 'whole_body',
    description: 'Overwhelming tiredness, muscle weakness, or lack of physical stamina.',
    isRedFlag: false
  },
  {
    id: 'headache',
    name: 'Headache',
    category: 'neurological',
    bodyArea: 'head',
    description: 'Aching or throbbing pain in the forehead, temples, or back of the head.',
    isRedFlag: false
  },

  // Gastrointestinal
  {
    id: 'nausea_vomiting',
    name: 'Nausea or Vomiting',
    category: 'gastrointestinal',
    bodyArea: 'abdomen',
    description: 'Queasiness, loss of appetite, or throwing up food/liquids.',
    isRedFlag: false
  },
  {
    id: 'diarrhea_acute',
    name: 'Loose / Watery Stools',
    category: 'gastrointestinal',
    bodyArea: 'abdomen',
    description: 'Frequent watery diarrhea or intestinal cramping.',
    isRedFlag: false
  },
  {
    id: 'stomach_ache',
    name: 'Abdominal Cramping / Pain',
    category: 'gastrointestinal',
    bodyArea: 'abdomen',
    description: 'Mild to moderate cramping or dull ache in stomach or lower belly.',
    isRedFlag: false
  },

  // Musculoskeletal & Dermatological
  {
    id: 'joint_muscle_pain',
    name: 'Body Aches & Muscle/Joint Pain',
    category: 'musculoskeletal',
    bodyArea: 'limbs',
    description: 'Generalized stiffness or tenderness in muscles and joints.',
    isRedFlag: false
  },
  {
    id: 'skin_rash',
    name: 'Skin Rash or Itchiness',
    category: 'dermatological',
    bodyArea: 'skin',
    description: 'Red patches, bumps, hives, or itchy skin eruptions.',
    isRedFlag: false
  },
  {
    id: 'dizziness',
    name: 'Lightheadedness / Dizziness',
    category: 'neurological',
    bodyArea: 'head',
    description: 'Feeling faint, unsteadiness, or sensation of spinning upon standing.',
    isRedFlag: false
  }
];

export const BODY_AREAS = [
  { id: 'all', label: 'All Body Regions' },
  { id: 'head', label: 'Head & Face' },
  { id: 'throat_neck', label: 'Throat & Neck' },
  { id: 'chest', label: 'Chest & Breathing' },
  { id: 'abdomen', label: 'Stomach & Abdomen' },
  { id: 'limbs', label: 'Arms & Legs' },
  { id: 'skin', label: 'Skin' },
  { id: 'whole_body', label: 'Whole Body / General' },
];
