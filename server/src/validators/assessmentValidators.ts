import { z } from 'zod';

export const userSymptomInputSchema = z.object({
  symptomId: z.string().min(1, 'Symptom identifier is required'),
  symptomName: z.string().min(1, 'Symptom name is required'),
  severity: z.enum(['mild', 'moderate', 'severe']).default('moderate'),
  durationDays: z.number().int().min(1).max(365).default(1),
  progression: z.enum(['improving', 'stable', 'worsening']).default('stable'),
  notes: z.string().max(500).optional(),
});

export const followUpAnswerSchema = z.object({
  symptomId: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1).max(300),
});

export const assessmentRequestSchema = z.object({
  age: z.number().int().min(0, 'Age must be non-negative').max(125, 'Invalid age'),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  symptoms: z.array(userSymptomInputSchema).min(1, 'Please select at least one symptom for assessment'),
  followUpAnswers: z.array(followUpAnswerSchema).optional(),
  preExistingConditions: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  currentMedications: z.array(z.string()).optional(),
  additionalNotes: z.string().max(1000).optional(),
});
