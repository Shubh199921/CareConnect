import { Request, Response, NextFunction } from 'express';
import { dbStore, StoredAssessment } from '../lib/dbStore';
import { 
  AssessmentRequest, 
  AssessmentResult, 
  ConditionMatch, 
  TriageUrgency,
  APP_CONFIG
} from '@careconnect/shared';

export const submitAssessment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inputs: AssessmentRequest = req.body;
    const { symptoms, age } = inputs;

    // 1. Check for Emergency Red-Flag Symptoms
    const redFlagIds = [
      'chest_pain_severe',
      'shortness_of_breath_acute',
      'stroke_symptoms',
      'hemoptysis',
      'fever_stiff_neck',
      'severe_abdominal_rigid'
    ];

    const detectedRedFlags = symptoms.filter((s) => {
      const dbSymptom = dbStore.symptoms.find((sym) => sym.id === s.symptomId);
      return redFlagIds.includes(s.symptomId) || (dbSymptom && dbSymptom.isRedFlag);
    });

    const isEmergency = detectedRedFlags.length > 0;
    const assessmentId = `assess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const timestamp = new Date().toISOString();

    let urgency: TriageUrgency = 'routine';
    let emergencyReason: string | undefined = undefined;
    const possibleConditions: ConditionMatch[] = [];
    const generalPrecautions: string[] = [];
    const warningSignsToMonitor: string[] = [];
    const recommendedSpecialists: string[] = [];

    if (isEmergency) {
      urgency = 'emergency';
      emergencyReason = `Critical red-flag symptom reported (${detectedRedFlags.map((r) => r.symptomName).join(', ')}). Immediate emergency clinical evaluation is essential.`;
      
      warningSignsToMonitor.push(
        'Severe acute chest pressure or radiating left-side pain',
        'Acute respiratory distress or cyanosis (blue lips)',
        'FAST stroke symptoms: unilateral weakness or slurred speech'
      );

      recommendedSpecialists.push('Emergency Medicine / Trauma Specialist', 'Cardiologist');
    } else {
      // 2. Non-Emergency Evaluation: Match Symptoms with Disease Matrix
      for (const disease of dbStore.diseases) {
        let matchedCount = 0;
        const matchedSymptoms: string[] = [];
        let scoreAccumulator = 0;

        for (const inputSymp of symptoms) {
          const inputName = inputSymp.symptomName.toLowerCase();
          const matches = disease.commonSymptoms.some((cs) => {
            const csLower = cs.toLowerCase();
            return csLower.includes(inputName) || inputName.includes(csLower);
          });

          if (matches) {
            matchedCount++;
            matchedSymptoms.push(inputSymp.symptomName);

            // Severity multiplier
            let multiplier = 1.0;
            if (inputSymp.severity === 'moderate') multiplier = 1.15;
            if (inputSymp.severity === 'severe') multiplier = 1.30;
            if (inputSymp.progression === 'worsening') multiplier *= 1.20;

            scoreAccumulator += multiplier;
          }
        }

        if (matchedCount > 0 && disease.commonSymptoms.length > 0) {
          const baseRatio = (scoreAccumulator / disease.commonSymptoms.length);
          const computedScore = Math.min(95, Math.round(baseRatio * 100));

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

      // Sort by match score descending
      possibleConditions.sort((a, b) => b.matchScore - a.matchScore);

      // Determine Urgency Level
      const hasSevere = symptoms.some((s) => s.severity === 'severe');
      const hasProlonged = symptoms.some((s) => s.durationDays > 7);
      const isVulnerableAge = age < 2 || age > 65;

      if (hasSevere || (hasProlonged && isVulnerableAge)) {
        urgency = 'urgent';
      } else if (symptoms.every((s) => s.severity === 'mild' && s.durationDays <= 3)) {
        urgency = 'self_care';
      } else {
        urgency = 'routine';
      }

      // General Precautions
      generalPrecautions.push(
        'Ensure plenty of fluid hydration (clean drinking water, electrolyte broths, ORS)',
        'Get adequate physical rest and avoid intense physical exertion',
        'Monitor your body temperature twice daily if fever is present',
        'Avoid self-medicating with unprescribed antibiotics or heavy analgesics'
      );

      // Warning Signs to Monitor
      warningSignsToMonitor.push(
        'High fever exceeding 102°F (38.9°C) that persists over 48 hours',
        'Difficulty breathing or rapid respiratory rate',
        'Inability to tolerate liquids or keep foods down',
        'Appearance of new unexplained rashes or skin bleeding spots'
      );
    }

    // Determine facility types based on urgency
    const recommendedFacilityTypes: ('hospital' | 'clinic' | 'pharmacy' | 'diagnostic_center')[] = [];
    if (urgency === 'emergency') {
      recommendedFacilityTypes.push('hospital');
    } else if (urgency === 'urgent') {
      recommendedFacilityTypes.push('hospital', 'clinic');
    } else if (urgency === 'routine') {
      recommendedFacilityTypes.push('clinic', 'diagnostic_center', 'pharmacy');
    } else {
      recommendedFacilityTypes.push('pharmacy', 'clinic');
    }

    const summaryText = isEmergency
      ? 'Emergency escalation triggered due to critical reported warning signs. Immediate in-person medical evaluation is required.'
      : possibleConditions.length > 0
      ? `Identified ${possibleConditions.length} potential health-related explanation(s) based on your symptom profile. Discuss these with a licensed physician.`
      : 'Your symptoms are non-specific and do not strongly match a single documented condition in our catalog. An in-person clinical examination by a General Physician is advised.';

    const result: AssessmentResult = {
      id: assessmentId,
      timestamp,
      urgency,
      isEmergency,
      emergencyReason,
      emergencyHotlines: [
        { title: 'National Emergency', number: APP_CONFIG.DEFAULT_EMERGENCY_NUMBER },
        { title: 'National Ambulance Service', number: APP_CONFIG.AMBULANCE_NUMBER },
        { title: 'Women Helpline', number: APP_CONFIG.WOMEN_HELPLINE }
      ],
      summary: summaryText,
      possibleConditions,
      generalPrecautions,
      warningSignsToMonitor,
      recommendedFacilityTypes,
      recommendedSpecialists: recommendedSpecialists.length > 0 ? recommendedSpecialists : ['General Physician'],
      disclaimer: 'This assessment is purely informational and preliminary. It is not a medical diagnosis or treatment plan. Always consult a licensed healthcare professional for medical decisions.',
      assessmentInputs: inputs,
    };

    // Store in records
    const storedRecord: StoredAssessment = {
      id: assessmentId,
      userId: req.user?.id,
      timestamp,
      inputs,
      result,
    };
    dbStore.assessments.push(storedRecord);

    return res.status(200).json({
      success: true,
      message: 'Assessment completed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const userAssessments = dbStore.assessments
      .filter((a) => a.userId === req.user!.id)
      .map((a) => a.result)
      .reverse();

    return res.status(200).json({
      success: true,
      data: userAssessments,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const assessment = dbStore.assessments.find((a) => a.id === id);

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment report not found' });
    }

    return res.status(200).json({
      success: true,
      data: assessment.result,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAssessment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const index = dbStore.assessments.findIndex(
      (a) => a.id === id && (!req.user || a.userId === req.user.id || req.user.role === 'ADMIN')
    );

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Assessment not found or unauthorized' });
    }

    dbStore.assessments.splice(index, 1);
    return res.status(200).json({
      success: true,
      message: 'Assessment record deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
