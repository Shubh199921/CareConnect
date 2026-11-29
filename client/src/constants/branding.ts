import { APP_CONFIG } from '@careconnect/shared';

export const BRAND_CONFIG = {
  name: APP_CONFIG.APP_NAME || 'CareConnect',
  tagline: 'Smart Symptom-Based Healthcare Assistance & Facility Recommendation',
  subtitle: 'Connecting individuals with trusted health guidance, preliminary symptom insights, and nearby verified healthcare services across India.',
  academicTitle: 'To Study and Develop a Smart Symptom-Based Healthcare Assistance and Medical Facility Recommendation System',
  emergency: {
    national: '112',
    ambulance: '108',
    womenHelpline: '1091',
    seniorCitizen: '14567',
  },
  disclaimer: 'CareConnect is an academic and informational platform designed for preliminary health triage and facility discovery. It does not provide medical diagnoses, treatment prescriptions, or emergency intervention. Always seek prompt in-person medical evaluation from licensed healthcare providers for any health concerns.',
  contact: {
    email: 'support@careconnect.health',
    helpline: '1800-XXX-XXXX',
    location: 'Maharashtra, India'
  },
  links: {
    mohfw: 'https://www.mohfw.gov.in',
    who: 'https://www.who.int',
    icmr: 'https://www.icmr.gov.in'
  }
};
