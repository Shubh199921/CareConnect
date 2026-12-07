import {
  AssessmentRequest,
  AssessmentResult,
  ConditionMatch,
  FacilityType,
  SafetyWarning,
  TriageUrgency,
  APP_CONFIG,
} from '@careconnect/shared';
import { DiseaseSeed } from '../data/govtMedicalCatalog';

const RED_FLAG_IDS = new Set([
  'chest_pain_severe',
  'shortness_of_breath_acute',
  'stroke_symptoms',
  'hemoptysis',
  'fever_stiff_neck',
  'severe_abdominal_rigid',
  'bleeding_gums_epistaxis',
  'loss_of_consciousness',
]);

export function runClinicalAssessment(
  assessmentId: string,
  inputs: AssessmentRequest,
  diseasesCatalog: DiseaseSeed[],
  redFlagSymptomIdsFromDb: Set<string>
): AssessmentResult {
  const { age, symptoms, preExistingConditions = [], allergies = [], currentMedications = [], followUpAnswers = [] } =
    inputs;
  const timestamp = new Date().toISOString();

  // 1. Immediate Red-Flag Emergency Screening
  const detectedRedFlags = symptoms.filter(
    (s) => RED_FLAG_IDS.has(s.symptomId) || redFlagSymptomIdsFromDb.has(s.symptomId)
  );
  const isEmergency = detectedRedFlags.length > 0;

  // 2. Active Comorbidity, Allergy & Medication Safety Cross-Checks
  const safetyWarnings: SafetyWarning[] = [];
  const lowerConds = preExistingConditions.map((c) => c.toLowerCase());
  const lowerMeds = currentMedications.map((m) => m.toLowerCase());
  const lowerAllergies = allergies.map((a) => a.toLowerCase());
  const symptomIds = new Set(symptoms.map((s) => s.symptomId));

  const hasFeverOrDengueSigns =
    symptomIds.has('high_fever') ||
    symptomIds.has('retro_orbital_pain') ||
    symptomIds.has('bleeding_gums_epistaxis');

  const takingNsaid = lowerMeds.some((m) =>
    ['ibuprofen', 'aspirin', 'diclofenac', 'combiflam', 'naproxen', 'brufen', 'voveran'].some((k) => m.includes(k))
  );

  if (hasFeverOrDengueSigns && takingNsaid) {
    safetyWarnings.push({
      severity: 'critical',
      title: 'Medication Bleeding Risk Warning (NCVBDC / ICMR Advisory)',
      message:
        'You listed an NSAID painkiller (e.g., Ibuprofen/Aspirin/Diclofenac) alongside high fever or retro-orbital symptoms. Per Government of India NCVBDC Dengue guidelines, avoid NSAIDs until dengue is ruled out due to severe bleeding risk. Consult a doctor immediately.',
      source: 'NCVBDC / ICMR Clinical Guidelines',
    });
  } else if (hasFeverOrDengueSigns) {
    safetyWarnings.push({
      severity: 'caution',
      title: 'Fever Self-Medication Precaution',
      message:
        'Avoid unprescribed NSAIDs (Aspirin, Ibuprofen, Diclofenac) during undiagnosed high fever in monsoon/endemic regions until dengue is excluded by a physician.',
      source: 'NCVBDC India',
    });
  }

  if (lowerConds.some((c) => c.includes('diabetes')) || lowerMeds.some((m) => m.includes('metformin') || m.includes('insulin'))) {
    if (symptomIds.has('high_fever') || symptomIds.has('diarrhea_acute') || symptomIds.has('nausea_vomiting')) {
      safetyWarnings.push({
        severity: 'caution',
        title: 'Diabetes + Acute Illness Escalation Notice',
        message:
          'Infections, vomiting, or dehydration can rapidly destabilize blood glucose. Monitor blood sugar frequently and seek early physician care if unable to keep fluids down.',
        source: 'ICMR Diabetes Management Guidelines',
      });
    }
  }

  if (lowerConds.some((c) => c.includes('asthma') || c.includes('copd'))) {
    if (symptomIds.has('cough') || symptomIds.has('wheezing') || symptomIds.has('shortness_of_breath_exertion')) {
      safetyWarnings.push({
        severity: 'caution',
        title: 'Airway Condition Precaution',
        message:
          'With underlying Asthma/COPD, respiratory infections can trigger sudden bronchospasm. Keep your prescribed rescue inhaler accessible and seek urgent care if breathing worsens.',
        source: 'WHO / ICMR Respiratory Guidelines',
      });
    }
  }

  if (lowerConds.some((c) => c.includes('hypertension') || c.includes('bp'))) {
    if (symptomIds.has('headache') || symptomIds.has('dizziness') || symptomIds.has('blurred_vision')) {
      safetyWarnings.push({
        severity: 'caution',
        title: 'Blood Pressure Check Recommended',
        message:
          'Headache, dizziness, or blurred vision with known hypertension warrants an immediate blood pressure reading to rule out hypertensive urgency (≥ 180/120 mmHg).',
        source: 'ICMR IHCI Hypertension Guidelines',
      });
    }
  }

  if (lowerAllergies.length > 0 && lowerAllergies.some((a) => a.trim().length > 0)) {
    safetyWarnings.push({
      severity: 'caution',
      title: 'Documented Allergies Flagged for Consulting Doctor',
      message: `Ensure your consulting physician reviews your stated allergies (${allergies.join(', ')}) before prescribing any treatment.`,
      source: 'Patient Safety Protocol',
    });
  }

  // Check prolonged cough (>14 days) for NTEP TB screening advisory
  const coughSymptom = symptoms.find((s) => s.symptomId === 'cough');
  const coughOver14Days =
    (coughSymptom && coughSymptom.durationDays >= 14) ||
    followUpAnswers.some(
      (f) => f.symptomId === 'cough' && f.question.toLowerCase().includes('14 days') && f.answer.toLowerCase() === 'yes'
    );

  if (coughOver14Days) {
    safetyWarnings.push({
      severity: 'caution',
      title: 'Prolonged Cough (≥ 14 Days) — NTEP Screening Advisory',
      message:
        'Per India’s National Tuberculosis Elimination Programme (NTEP), any cough lasting 2 weeks or more should be evaluated with free sputum/NAAT molecular testing at a Government TB Centre or clinic.',
      source: 'NTEP / MoHFW India',
    });
  }

  let urgency: TriageUrgency = 'routine';
  let emergencyReason: string | undefined;
  const possibleConditions: ConditionMatch[] = [];
  const generalPrecautions: string[] = [];
  const warningSignsToMonitor: string[] = [];
  const recommendedSpecialists: string[] = [];

  if (isEmergency) {
    urgency = 'emergency';
    emergencyReason = `Critical red-flag indicator reported (${detectedRedFlags
      .map((r) => r.symptomName)
      .join(', ')}). Immediate emergency medical evaluation is required.`;

    warningSignsToMonitor.push(
      'Severe or worsening chest pressure, radiating arm/jaw pain, or cold sweating',
      'Inability to speak in full sentences or bluish discoloration of lips/nails',
      'Sudden unilateral facial droop, arm weakness, or slurred speech (FAST)',
      'Loss of consciousness, seizures, or spontaneous bleeding'
    );

    recommendedSpecialists.push('Emergency Medicine / Casualty', 'Cardiology / Trauma Care');
  } else {
    // 3. Weighted DiseaseSymptom Matrix Scoring
    const inputMap = new Map(symptoms.map((s) => [s.symptomId, s]));

    for (const disease of diseasesCatalog) {
      if (!disease.symptomWeights || disease.symptomWeights.length === 0) continue;

      const totalWeight = disease.symptomWeights.reduce((sum, sw) => sum + sw.weight, 0);
      if (totalWeight <= 0) continue;

      let matchedWeight = 0;
      const matchedSymptoms: string[] = [];
      let mandatoryMissing = false;

      for (const sw of disease.symptomWeights) {
        const userInput = inputMap.get(sw.symptomId);
        if (userInput) {
          let multiplier = 1.0;
          if (userInput.severity === 'moderate') multiplier = 1.15;
          if (userInput.severity === 'severe') multiplier = 1.3;
          if (userInput.progression === 'worsening') multiplier *= 1.2;
          if (userInput.progression === 'improving') multiplier *= 0.95;

          // Duration boost for prolonged TB cough
          if (disease.id === 'pulmonary_tuberculosis' && sw.symptomId === 'cough' && userInput.durationDays >= 14) {
            multiplier *= 1.25;
          }

          matchedWeight += sw.weight * multiplier;
          matchedSymptoms.push(userInput.symptomName);
        } else if (sw.isMandatory) {
          mandatoryMissing = true;
        }
      }

      if (matchedSymptoms.length > 0) {
        let rawScore = (matchedWeight / totalWeight) * 100;
        if (mandatoryMissing) rawScore *= 0.65;
        const computedScore = Math.min(95, Math.round(rawScore));

        if (computedScore >= 35) {
          possibleConditions.push({
            diseaseId: disease.id,
            diseaseName: disease.name,
            matchScore: computedScore,
            matchedSymptoms,
            overview: disease.overview,
            precautions: disease.prevention.slice(0, 3),
            recommendedSpecialist: disease.consultSpecialist,
            sourceReferences: disease.references.map((r) => `${r.sourceName}: ${r.url}`),
          });

          if (!recommendedSpecialists.includes(disease.consultSpecialist)) {
            recommendedSpecialists.push(disease.consultSpecialist);
          }
        }
      }
    }

    possibleConditions.sort((a, b) => b.matchScore - a.matchScore);

    // 4. Triage Urgency Classification
    const hasSevere = symptoms.some((s) => s.severity === 'severe');
    const hasWorseningHighFever = symptoms.some((s) => s.symptomId === 'high_fever' && s.progression === 'worsening');
    const hasProlonged = symptoms.some((s) => s.durationDays >= 7);
    const isVulnerableAge = age <= 5 || age >= 65;

    if (
      hasSevere ||
      hasWorseningHighFever ||
      (hasProlonged && isVulnerableAge) ||
      safetyWarnings.some((w) => w.severity === 'critical')
    ) {
      urgency = 'urgent';
    } else if (symptoms.every((s) => s.severity === 'mild' && s.durationDays <= 3 && s.progression !== 'worsening')) {
      urgency = 'self_care';
    } else {
      urgency = 'routine';
    }

    generalPrecautions.push(
      'Maintain continuous hydration with clean water, WHO-formula ORS, or clear electrolyte fluids',
      'Rest adequately and monitor body temperature or symptom progression twice daily',
      'Do NOT self-prescribe antibiotics or painkillers without qualified medical consultation',
      'Carry your printed/PDF assessment report and current medication list when visiting a doctor'
    );

    warningSignsToMonitor.push(
      'Fever exceeding 102°F (38.9°C) lasting over 48 hours or unresponsive to rest',
      'New difficulty breathing, chest pain, dizziness on standing, or confusion',
      'Inability to retain oral fluids for > 12 hours or absence of urination for > 8 hours',
      'Any bleeding from gums/nose, blood in stool/vomit, or worsening skin rash'
    );
  }

  const recommendedFacilityTypes: FacilityType[] =
    urgency === 'emergency'
      ? ['hospital']
      : urgency === 'urgent'
      ? ['hospital', 'clinic']
      : urgency === 'routine'
      ? ['clinic', 'diagnostic_center', 'pharmacy']
      : ['pharmacy', 'clinic'];

  const summaryText = isEmergency
    ? 'EMERGENCY ESCALATION TRIGGERED: Critical warning signs detected. Seek immediate emergency room care or dial 112 / 108.'
    : possibleConditions.length > 0
    ? `Identified ${possibleConditions.length} documented condition pattern(s) matching your symptom profile (Non-Diagnostic). Review these with a qualified physician.`
    : 'Your reported symptoms do not strongly align with a specific condition in our clinical matrix. An in-person evaluation by a General Physician is recommended.';

  return {
    id: assessmentId,
    timestamp,
    urgency,
    isEmergency,
    emergencyReason,
    emergencyHotlines: [
      { title: 'National Emergency', number: APP_CONFIG.DEFAULT_EMERGENCY_NUMBER },
      { title: 'Ambulance (India)', number: APP_CONFIG.AMBULANCE_NUMBER },
      { title: 'Health Helpline', number: APP_CONFIG.HEALTH_HELPLINE },
      { title: 'Tele-MANAS Mental Health', number: APP_CONFIG.TELE_MANAS },
    ],
    summary: summaryText,
    safetyWarnings,
    possibleConditions: possibleConditions.slice(0, 5),
    generalPrecautions,
    warningSignsToMonitor,
    recommendedFacilityTypes,
    recommendedSpecialists: recommendedSpecialists.length > 0 ? recommendedSpecialists : ['General Physician'],
    disclaimer:
      'MANDATORY MEDICAL DISCLAIMER: This CareConnect report is strictly informational and preliminary, generated from a rule-based reference matrix grounded in MoHFW/NCDC/ICMR/WHO guidelines. It is NOT a medical diagnosis or prescription.',
    assessmentInputs: inputs,
  };
}
