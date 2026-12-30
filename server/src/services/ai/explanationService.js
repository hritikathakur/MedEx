import { generateGeminiText } from './geminiClient.js';
import {
  BIOLOGY_SYSTEM_PROMPT,
  CHAT_SYSTEM_PROMPT,
  MEDICAL_DISCLAIMER,
  NUTRITION_SYSTEM_PROMPT,
  PRESCRIPTION_SYSTEM_PROMPT,
  REPORT_SYSTEM_PROMPT,
} from './prompts.js';

export async function askMedExChat({ message, history = [] }) {
  const contents = [
    ...history.slice(-8).map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const result = await generateGeminiText({
    systemInstruction: CHAT_SYSTEM_PROMPT,
    contents,
    temperature: 0.35,
    maxOutputTokens: 1024,
  });

  return {
    reply: result.text,
    model: result.model,
    usage: result.usage,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}

export async function explainMedicalReport({
  reportText,
  title = '',
  category = '',
}) {
  const promptParts = [];
  if (title) promptParts.push(`Report Title: ${title}`);
  if (category) promptParts.push(`Category: ${category}`);
  promptParts.push(`Report Text:\n"""\n${reportText}\n"""`);
  promptParts.push(
    'Please provide: (1) Plain-language summary, (2) Explanation of test names and terminology present, (3) Explanation of reported values/ranges and any High/Low flags explicitly shown, and (4) Suggested questions to ask the clinician. Do not invent missing values or diagnose.'
  );

  const result = await generateGeminiText({
    systemInstruction: REPORT_SYSTEM_PROMPT,
    contents: [{ role: 'user', parts: [{ text: promptParts.join('\n\n') }] }],
    temperature: 0.2,
    maxOutputTokens: 1400,
  });

  return {
    explanation: result.text,
    model: result.model,
    usage: result.usage,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}

export async function explainPrescription({
  prescriptionText = '',
  medications = [],
}) {
  const sections = [];
  if (medications.length > 0) {
    sections.push(
      `Structured Medication Entries:\n${JSON.stringify(medications, null, 2)}`
    );
  }
  if (prescriptionText) {
    sections.push(`Prescription Text:\n"""\n${prescriptionText}\n"""`);
  }
  sections.push(
    'Please explain each listed item as written, its general purpose only when reliably identifiable, exact supplied instructions, any clinical abbreviations present, and flag anything unclear or missing. Do not invent dosages or recommend changes.'
  );

  const result = await generateGeminiText({
    systemInstruction: PRESCRIPTION_SYSTEM_PROMPT,
    contents: [{ role: 'user', parts: [{ text: sections.join('\n\n') }] }],
    temperature: 0.15,
    maxOutputTokens: 1400,
  });

  return {
    explanation: result.text,
    model: result.model,
    usage: result.usage,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}

export async function getNutritionGuidance({ topic, question = '' }) {
  const prompt = question
    ? `Nutrient / Topic: ${topic}\nQuestion: ${question}\nProvide educational nutrition guidance without diagnosing deficiencies or recommending supplements as treatment.`
    : `Nutrient / Topic: ${topic}\nExplain its biological role, common food sources, general deficiency considerations, and dietary context in plain language.`;

  const result = await generateGeminiText({
    systemInstruction: NUTRITION_SYSTEM_PROMPT,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    temperature: 0.3,
    maxOutputTokens: 1200,
  });

  return {
    topic,
    guidance: result.text,
    model: result.model,
    usage: result.usage,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}

export async function explainBiology({ system, topic = '', depth = 'standard' }) {
  const prompt = `Body System: ${system}\n${
    topic ? `Specific Focus: ${topic}\n` : ''
  }Detail Level: ${depth}\nProvide a structured JSON explanation suitable for an educational Explore Your Body view.`;

  const result = await generateGeminiText({
    systemInstruction: BIOLOGY_SYSTEM_PROMPT,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    temperature: 0.25,
    maxOutputTokens: 1200,
    responseMimeType: 'application/json',
  });

  let structured = null;
  try {
    structured = JSON.parse(result.text);
  } catch {
    structured = {
      system,
      title: topic || system,
      overview: result.text,
      keyOrgans: [],
      howItWorks: [],
      relatedFunctions: [],
      commonAssociatedTests: [],
      funFactOrNote: '',
    };
  }

  return {
    explanation: structured,
    model: result.model,
    usage: result.usage,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}
