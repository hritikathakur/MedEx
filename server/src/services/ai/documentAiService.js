import { generateGeminiText } from './geminiClient.js';
import { MEDICAL_DISCLAIMER } from './prompts.js';

const REPORT_EXTRACTION_PROMPT = `You are a careful medical document transcription and extraction assistant.
Inspect the attached medical report document (PDF or image, which may be text-based or scanned).
Return ONLY a valid JSON object matching this exact schema:
{
  "documentType": "text_pdf" | "scanned_pdf" | "image",
  "patientDetails": {
    "name": string | null,
    "age": string | null,
    "sex": string | null,
    "id": string | null
  },
  "reportDate": string | null,
  "laboratoryName": string | null,
  "tests": [
    {
      "name": string,
      "value": string | null,
      "unit": string | null,
      "referenceRange": string | null,
      "flag": "normal" | "high" | "low" | "abnormal" | "unspecified"
    }
  ],
  "observations": string[],
  "unclearItems": string[],
  "rawTextSummary": string
}
Strict rules:
- Extract ONLY facts visibly present in the document.
- NEVER invent missing values, units, reference ranges, dates, or diagnoses.
- Mark flag as "high" / "low" / "abnormal" ONLY if explicitly indicated by the laboratory or clearly outside the printed reference range; otherwise "unspecified".
- If any text is blurry or unreadable, list it inside "unclearItems".
- Output raw JSON only with no markdown fences.`;

const PRESCRIPTION_EXTRACTION_PROMPT = `You are a careful prescription transcription assistant.
Inspect the attached prescription document (PDF or image, which may include handwriting).
Return ONLY a valid JSON object matching this exact schema:
{
  "prescriptionDate": string | null,
  "doctorName": string | null,
  "medications": [
    {
      "name": string,
      "dosage": string | null,
      "frequency": string | null,
      "duration": string | null,
      "administration": string | null,
      "uncertain": boolean,
      "uncertaintyNote": string | null
    }
  ],
  "doctorInstructions": string[],
  "unclearItems": string[],
  "rawTextSummary": string
}
Strict rules:
- Transcribe medicine names, dosages, frequencies, and durations strictly as written.
- NEVER guess or invent unclear medicine names or dosages.
- If handwriting or text is unclear, set "uncertain": true and explain why in "uncertaintyNote" so the user knows to verify it with their pharmacist or doctor.
- Output raw JSON only with no markdown fences.`;

const EXPLAIN_EXTRACTED_REPORT_PROMPT = `You are MedEx, explaining a structured medical report for patient education.
Rules:
- Use clear, calm, plain language suitable for non-medical users.
- Clearly separate extracted report facts from your general educational explanations.
- Explain medical terminology and what each test generally measures.
- Explain values marked High or Low by the laboratory and what the printed reference ranges mean.
- Highlight findings that may be worth discussing with a healthcare professional.
- NEVER diagnose diseases, confirm conditions, or invent missing values/ranges.`;

const EXPLAIN_EXTRACTED_PRESCRIPTION_PROMPT = `You are MedEx, explaining a structured prescription for patient education.
Rules:
- Use clear, calm, plain language.
- Explain what each reliably identified medicine is generally used for.
- If a medicine is marked uncertain/unclear, explicitly tell the user to verify it with a pharmacist or prescriber before assuming its identity.
- Explain written dosage, frequency, duration, and administration instructions strictly as provided.
- Provide helpful questions the patient can ask their doctor or pharmacist.
- NEVER recommend changing dosages, substituting medicines, or stopping medication.`;

function safeParseJson(text, fallback) {
  const cleaned = String(text)
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    return fallback;
  }
}

export async function extractDocumentWithGemini({
  buffer,
  mimeType,
  category,
}) {
  const base64Data = buffer.toString('base64');
  const isReport = category === 'report';

  const result = await generateGeminiText({
    systemInstruction: isReport
      ? REPORT_EXTRACTION_PROMPT
      : PRESCRIPTION_EXTRACTION_PROMPT,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: isReport
              ? 'Extract all readable medical report information into the requested JSON structure. Do not invent missing values.'
              : 'Extract all readable prescription information into the requested JSON structure. Flag any unclear handwriting as uncertain.',
          },
        ],
      },
    ],
    temperature: 0.1,
    maxOutputTokens: 2048,
    responseMimeType: 'application/json',
  });

  const fallback = isReport
    ? {
        documentType: mimeType === 'application/pdf' ? 'scanned_pdf' : 'image',
        patientDetails: { name: null, age: null, sex: null, id: null },
        reportDate: null,
        laboratoryName: null,
        tests: [],
        observations: [],
        unclearItems: ['Structured parsing failed; please review raw summary.'],
        rawTextSummary: result.text,
      }
    : {
        prescriptionDate: null,
        doctorName: null,
        medications: [],
        doctorInstructions: [],
        unclearItems: ['Structured parsing failed; please verify document manually.'],
        rawTextSummary: result.text,
      };

  const parsed = safeParseJson(result.text, fallback);

  return {
    extractedData: parsed,
    rawExtractedText: parsed.rawTextSummary || result.text,
    extractionMethod:
      mimeType === 'application/pdf' ? 'gemini_pdf' : 'gemini_vision',
    model: result.model,
    usage: result.usage,
  };
}

export async function explainExtractedDocumentWithGemini({
  category,
  extractedData,
  rawText,
}) {
  const isReport = category === 'report';
  const prompt = isReport
    ? `Here is the structured medical report data extracted from the user's document:\n${JSON.stringify(
        extractedData || { rawText },
        null,
        2
      )}\n\nPlease provide:\n1. Simple overview distinguishing extracted facts from explanation\n2. Plain-language explanation of each test and medical term\n3. Reference range and High/Low flag guidance (only for values explicitly present)\n4. Topics to discuss with a healthcare professional`
    : `Here is the structured prescription data extracted from the user's document:\n${JSON.stringify(
        extractedData || { rawText },
        null,
        2
      )}\n\nPlease provide:\n1. General purpose of each reliably identified medicine\n2. Clear explanation of written dosage, frequency, duration, and instructions\n3. Any uncertain or unclear items requiring pharmacist/doctor verification\n4. Helpful questions to ask a doctor or pharmacist`;

  const result = await generateGeminiText({
    systemInstruction: isReport
      ? EXPLAIN_EXTRACTED_REPORT_PROMPT
      : EXPLAIN_EXTRACTED_PRESCRIPTION_PROMPT,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    temperature: 0.2,
    maxOutputTokens: 1600,
  });

  return {
    explanation: result.text,
    model: result.model,
    disclaimer: MEDICAL_DISCLAIMER,
    usage: result.usage,
  };
}
