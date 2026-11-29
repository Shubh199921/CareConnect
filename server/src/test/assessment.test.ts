import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

const app = createApp();

describe('Clinical Assessment Engine API', () => {
  it('triggers EMERGENCY triage when red-flag symptom is reported', async () => {
    const res = await request(app)
      .post('/api/assessments/submit')
      .send({
        age: 52,
        gender: 'male',
        symptoms: [
          {
            symptomId: 'chest_pain_severe',
            symptomName: 'Severe / Crushing Chest Pain',
            severity: 'severe',
            durationDays: 1,
            progression: 'worsening',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const assessment = res.body.data;
    expect(assessment.isEmergency).toBe(true);
    expect(assessment.urgency).toBe('emergency');
    expect(assessment.emergencyReason).toBeDefined();
    expect(assessment.emergencyHotlines.some((h: any) => h.number === '112')).toBe(true);
    expect(assessment.recommendedFacilityTypes).toContain('hospital');
  });

  it('evaluates routine presentation (cough + mild fever) correctly', async () => {
    const res = await request(app)
      .post('/api/assessments/submit')
      .send({
        age: 26,
        gender: 'female',
        symptoms: [
          {
            symptomId: 'cough',
            symptomName: 'Persistent Cough',
            severity: 'moderate',
            durationDays: 3,
            progression: 'stable',
          },
          {
            symptomId: 'fever_mild_moderate',
            symptomName: 'Fever / Elevated Body Temperature',
            severity: 'mild',
            durationDays: 2,
            progression: 'stable',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const assessment = res.body.data;
    expect(assessment.isEmergency).toBe(false);
    expect(['routine', 'urgent', 'self_care']).toContain(assessment.urgency);
    expect(assessment.disclaimer).toBeDefined();
    expect(assessment.generalPrecautions.length).toBeGreaterThan(0);
    expect(assessment.recommendedSpecialists.length).toBeGreaterThan(0);
  });
});
