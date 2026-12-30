import { randomUUID } from 'node:crypto';

/**
 * Temporary in-memory data store for the MedEx hackathon prototype.
 * WARNING: All data lives only in Node.js process memory and resets on server restart.
 * Do NOT store real sensitive medical or personal information here.
 */

const now = () => new Date().toISOString();

export const DEMO_USER_ID = 'demo-user-001';

export const store = {
  users: [
    {
      _id: DEMO_USER_ID,
      fullName: 'Demo User',
      email: 'demo@medex.local',
      role: 'user',
      profile: {
        dateOfBirth: null,
        phone: '',
        preferredUnits: 'metric',
        preferredLanguage: 'en',
        notifications: {
          reportAlerts: false,
          reminderAlerts: false,
        },
      },
      isActive: true,
      lastLoginAt: null,
      createdAt: now(),
      updatedAt: now(),
    },
  ],
  reports: [],
  prescriptions: [],
  medicalHistory: [],
  // General educational reference entries only (no personal patient data)
  terminology: [
    {
      _id: 'term-cbc',
      term: 'Complete Blood Count',
      slug: 'complete-blood-count',
      category: 'hematology',
      shortDefinition:
        'A routine blood test that measures red blood cells, white blood cells, hemoglobin, and platelets.',
      detailedExplanation:
        'Used broadly during routine checkups to evaluate general health and detect a wide range of conditions such as anemia or infection.',
      abbreviations: ['CBC'],
      relatedTerms: ['Hemoglobin', 'Platelets'],
      tags: ['blood', 'panel'],
      bodySystem: 'Immune & Lymphatic',
      createdAt: now(),
      updatedAt: now(),
    },
    {
      _id: 'term-lipid',
      term: 'Lipid Panel',
      slug: 'lipid-panel',
      category: 'cardiology',
      shortDefinition:
        'A blood test that measures cholesterol and triglyceride levels in the bloodstream.',
      detailedExplanation:
        'Typically includes total cholesterol, LDL, HDL, and triglycerides to help clinicians assess cardiovascular risk.',
      abbreviations: ['LDL', 'HDL'],
      relatedTerms: ['Cholesterol', 'Triglycerides'],
      tags: ['heart', 'cholesterol'],
      bodySystem: 'Cardiovascular',
      createdAt: now(),
      updatedAt: now(),
    },
  ],
  nutrition: [
    {
      _id: 'nut-vit-d',
      name: 'Vitamin D',
      slug: 'vitamin-d',
      category: 'vitamins',
      summary:
        'A fat-soluble vitamin supporting calcium absorption, bone health, and immune function.',
      keyRoles: ['Calcium regulation', 'Bone strength', 'Immune support'],
      dietarySources: ['Fatty fish', 'Fortified milk', 'Egg yolks', 'Sunlight exposure'],
      deficiencyContext:
        'Often evaluated through a 25-hydroxyvitamin D blood test when discussing bone health or limited sun exposure.',
      relatedLabMarkers: ['25(OH)D', 'Calcium'],
      clinicalNotes:
        'General educational overview only. Consult a clinician before starting high-dose supplementation.',
      createdAt: now(),
      updatedAt: now(),
    },
    {
      _id: 'nut-iron',
      name: 'Iron',
      slug: 'iron',
      category: 'minerals',
      summary:
        'An essential mineral needed to produce hemoglobin, which carries oxygen in red blood cells.',
      keyRoles: ['Oxygen transport', 'Energy metabolism', 'Cellular function'],
      dietarySources: ['Lentils', 'Spinach', 'Lean meats', 'Fortified cereals'],
      deficiencyContext:
        'Clinicians commonly review iron alongside ferritin and hemoglobin levels when screening for low iron stores.',
      relatedLabMarkers: ['Ferritin', 'Hemoglobin', 'Serum Iron'],
      clinicalNotes:
        'General educational overview only. Always confirm supplementation needs with a healthcare provider.',
      createdAt: now(),
      updatedAt: now(),
    },
  ],
};

export function generateId(prefix = 'id') {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

export function getStorageStatus() {
  return {
    mode: 'in-memory',
    persistent: false,
    warning: 'Temporary prototype storage. Data resets when the server restarts.',
    counts: {
      users: store.users.length,
      reports: store.reports.length,
      prescriptions: store.prescriptions.length,
      terminology: store.terminology.length,
      nutrition: store.nutrition.length,
      medicalHistory: store.medicalHistory.length,
    },
  };
}
