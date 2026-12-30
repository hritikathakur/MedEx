export interface ReferenceCategory {
  id: string;
  title: string;
  description: string;
  scope: string[];
}

export const TERMINOLOGY_CATEGORIES: ReferenceCategory[] = [
  {
    id: 'hematology',
    title: 'Blood & Hematology',
    description: 'Common terms appearing on complete blood counts and clotting panels.',
    scope: ['Blood cell indices', 'Platelet terminology', 'Coagulation markers'],
  },
  {
    id: 'metabolic',
    title: 'Metabolic & Chemistry',
    description: 'Words related to electrolytes, organ function tests, and blood chemistry.',
    scope: ['Electrolytes', 'Kidney & liver markers', 'Glucose terminology'],
  },
  {
    id: 'imaging',
    title: 'Imaging & Diagnostics',
    description: 'Frequent phrases found in X-ray, ultrasound, CT, and MRI summaries.',
    scope: ['Radiology terms', 'Anatomical directions', 'Report findings'],
  },
  {
    id: 'cardiology',
    title: 'Cardiovascular',
    description: 'Terminology covering heart rhythm, blood pressure, and lipid panels.',
    scope: ['Lipid abbreviations', 'Cardiac assessments', 'Vascular terms'],
  },
  {
    id: 'endocrine',
    title: 'Hormones & Endocrine',
    description: 'Terms associated with thyroid, metabolic regulation, and endocrine panels.',
    scope: ['Thyroid panels', 'Hormone abbreviations', 'Endocrine glands'],
  },
  {
    id: 'abbreviations',
    title: 'Clinical Abbreviations',
    description: 'Standard shorthand used in discharge notes, charts, and prescriptions.',
    scope: ['Dosing shorthand', 'Lab units', 'Chart notations'],
  },
];

export const NUTRITION_CATEGORIES: ReferenceCategory[] = [
  {
    id: 'vitamins',
    title: 'Vitamins',
    description: 'Fat-soluble and water-soluble vitamins, their roles, and reference scope.',
    scope: ['B-complex family', 'Vitamin D, A, E & K', 'Vitamin C'],
  },
  {
    id: 'minerals',
    title: 'Minerals & Electrolytes',
    description: 'Essential macro- and trace minerals that support cellular and organ function.',
    scope: ['Iron & ferritin context', 'Calcium & magnesium', 'Zinc, iodine & potassium'],
  },
  {
    id: 'macronutrients',
    title: 'Macronutrients',
    description: 'Overview of proteins, carbohydrates, dietary fats, and hydration balance.',
    scope: ['Amino acids & protein', 'Fiber & carbohydrates', 'Essential fatty acids'],
  },
  {
    id: 'deficiency-patterns',
    title: 'Deficiency Overview',
    description: 'How nutritional gaps are evaluated alongside clinical context and lab tests.',
    scope: ['Screening basics', 'Dietary factors', 'Follow-up questions for clinicians'],
  },
];

export interface BodySystem {
  id: string;
  name: string;
  summary: string;
  focusAreas: string[];
  relatedReports: string[];
}

export const BODY_SYSTEMS: BodySystem[] = [
  {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    summary: 'The heart and blood vessels responsible for circulating oxygen and nutrients.',
    focusAreas: ['Heart chambers & valves', 'Arteries & veins', 'Circulation & pressure'],
    relatedReports: ['Lipid Profile', 'ECG Summary', 'Blood Pressure Log'],
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    summary: 'Airways and lungs that manage gas exchange between the body and environment.',
    focusAreas: ['Upper & lower airways', 'Lung tissue', 'Oxygenation'],
    relatedReports: ['Chest Imaging', 'Pulmonary Function Test'],
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    summary: 'The brain, spinal cord, and peripheral nerves coordinating signals and reflexes.',
    focusAreas: ['Central nervous system', 'Peripheral nerves', 'Sensory pathways'],
    relatedReports: ['Neurological Imaging', 'Clinical Exam Notes'],
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    summary: 'Organs involved in breaking down food, absorbing nutrients, and metabolic processing.',
    focusAreas: ['GI tract', 'Liver & gallbladder', 'Pancreas'],
    relatedReports: ['Liver Function Panel', 'Nutritional Screening'],
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    summary: 'Hormone-producing glands that regulate metabolism, growth, and internal balance.',
    focusAreas: ['Thyroid & parathyroid', 'Adrenal glands', 'Pancreatic hormones'],
    relatedReports: ['Thyroid Panel', 'Metabolic Panel'],
  },
  {
    id: 'renal',
    name: 'Renal & Urinary System',
    summary: 'Kidneys and urinary tract that filter blood and balance fluids and electrolytes.',
    focusAreas: ['Filtration units', 'Fluid balance', 'Electrolyte regulation'],
    relatedReports: ['Basic Metabolic Panel', 'Urinalysis'],
  },
  {
    id: 'immune',
    name: 'Immune & Lymphatic System',
    summary: 'Cells, tissues, and vessels supporting immune response and fluid drainage.',
    focusAreas: ['White blood cells', 'Lymph nodes', 'Inflammatory markers'],
    relatedReports: ['Complete Blood Count', 'Inflammation Panels'],
  },
  {
    id: 'musculoskeletal',
    name: 'Musculoskeletal System',
    summary: 'Bones, joints, and muscles that provide structure, protection, and movement.',
    focusAreas: ['Skeletal structure', 'Joints & cartilage', 'Muscle tissue'],
    relatedReports: ['Bone Density Scan', 'Joint Imaging'],
  },
];

export const ASK_PROMPT_STARTERS: { label: string; prompt: string }[] = [
  {
    label: 'Explain a lab term',
    prompt: 'What does a medical term or abbreviation on a lab report mean?',
  },
  {
    label: 'Clarify a prescription',
    prompt: 'How should I read timing and dosage instructions on a prescription?',
  },
  {
    label: 'Understand a nutrient',
    prompt: 'What role do essential vitamins and minerals play in overall health?',
  },
  {
    label: 'Prepare for a visit',
    prompt: 'What questions should I ask my doctor when reviewing diagnostic results?',
  },
];
