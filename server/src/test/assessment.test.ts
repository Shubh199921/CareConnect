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
            symptomName: 'Severe / Crushing Chest Pain or Pressure',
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

  it('triggers critical NSAID bleeding safety alert when high fever + Ibuprofen reported', async () => {
    const res = await request(app)
      .post('/api/assessments/submit')
      .send({
        age: 26,
        gender: 'female',
        currentMedications: ['Ibuprofen'],
        symptoms: [
          {
            symptomId: 'high_fever',
            symptomName: 'High Fever (Above 101.5°F / 38.6°C)',
            severity: 'moderate',
            durationDays: 3,
            progression: 'worsening',
          },
          {
            symptomId: 'retro_orbital_pain',
            symptomName: 'Pain Behind the Eyes (Retro-Orbital Pain)',
            severity: 'moderate',
            durationDays: 2,
            progression: 'stable',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const assessment = res.body.data;
    expect(assessment.isEmergency).toBe(false);
    expect(assessment.urgency).toBe('urgent');
    expect(assessment.safetyWarnings.some((w: any) => w.severity === 'critical')).toBe(true);
    expect(assessment.possibleConditions.some((c: any) => c.diseaseId === 'dengue_fever')).toBe(true);
  });

  it('triggers NTEP TB screening advisory when cough persists >= 14 days', async () => {
    const res = await request(app)
      .post('/api/assessments/submit')
      .send({
        age: 38,
        symptoms: [
          {
            symptomId: 'cough',
            symptomName: 'Persistent Cough',
            severity: 'moderate',
            durationDays: 18,
            progression: 'stable',
          },
          {
            symptomId: 'night_sweats',
            symptomName: 'Drenching Night Sweats',
            severity: 'moderate',
            durationDays: 10,
            progression: 'stable',
          },
        ],
      });

    expect(res.status).toBe(200);
    const assessment = res.body.data;
    expect(assessment.safetyWarnings.some((w: any) => w.title.includes('NTEP'))).toBe(true);
    expect(assessment.possibleConditions.some((c: any) => c.diseaseId === 'pulmonary_tuberculosis')).toBe(true);
  });
});
