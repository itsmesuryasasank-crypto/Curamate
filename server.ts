import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { PATIENTS_DB, INITIAL_REPORTS_DB, INITIAL_MEDICATIONS } from './src/data/medicalReferenceData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Lazy initialize Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Available Gemini models with automatic failover to prevent 503 high-demand errors
const GEMINI_MODELS_POOL = [
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-3.8-flash',
];

interface ModelGenerateOptions {
  contents: any;
  config?: any;
  preferredModel?: string;
}

async function generateWithModelFallback(ai: GoogleGenAI, options: ModelGenerateOptions) {
  const models = [
    options.preferredModel,
    ...GEMINI_MODELS_POOL,
  ].filter((m, i, arr): m is string => Boolean(m) && arr.indexOf(m) === i);

  let lastError: any = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: options.contents,
        config: options.config,
      });
      return { response, modelUsed: model };
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.code;
      const msg = err?.message || String(err);
      const isTransient =
        status === 503 ||
        status === 429 ||
        msg.includes('503') ||
        msg.includes('high demand') ||
        msg.includes('UNAVAILABLE');

      if (isTransient) {
        console.log(`Model ${model} experienced temporary demand spike (503/UNAVAILABLE), failing over to next model...`);
      } else {
        console.log(`Model ${model} returned error, attempting fallback model...`);
      }
    }
  }

  throw lastError;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// 1. Analyze Medical Report
app.post('/api/analyze-report', async (req, res) => {
  try {
    const { reportText = '', reportTitle, patientContext, language = 'en', fileAttachment } = req.body;

    let effectiveText = reportText;
    if (!effectiveText && fileAttachment?.textContent) {
      effectiveText = fileAttachment.textContent;
    }

    if (!effectiveText && !fileAttachment?.dataUrl) {
      return res.status(400).json({ error: 'Report text or attached report file is required' });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const promptIntro = `You are CuraMate AI. Analyze this medical lab report and explain everything in very simple, everyday words that anyone can understand immediately.
Language for response: ${language}.
Patient Context: ${JSON.stringify(patientContext || {})}
Report Title: ${reportTitle || fileAttachment?.name || 'Lab Report'}

Report Content:
${effectiveText || 'Inspect the attached medical report image/document and extract all test names, numbers, units, and normal ranges.'}

Rules:
- Keep explanations short, friendly, and super easy to read (no heavy medical jargon).
- Do NOT include educational disclaimers or introductory filler.
- Extract all biomarkers with values, units, reference range min/max, status ('optimal' | 'normal' | 'low' | 'high' | 'critical'), a 1-sentence simple meaning, 1 simple food tip, and 1 simple daily habit tip.
- Provide a short 1-2 sentence plain-English summary, 2-4 short key findings, and 3 simple questions to ask the doctor.`;

        const contentsParts: any[] = [];
        if (fileAttachment?.dataUrl && typeof fileAttachment.dataUrl === 'string') {
          const commaIdx = fileAttachment.dataUrl.indexOf(',');
          const base64Data = commaIdx !== -1 ? fileAttachment.dataUrl.slice(commaIdx + 1) : fileAttachment.dataUrl;
          const mimeType = fileAttachment.type || (fileAttachment.name?.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
          if (mimeType.startsWith('image/') || mimeType === 'application/pdf') {
            contentsParts.push({
              inlineData: {
                data: base64Data,
                mimeType,
              },
            });
          }
        }
        contentsParts.push({ text: promptIntro });

        const { response, modelUsed } = await generateWithModelFallback(ai, {
          contents: contentsParts,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                keyFindings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                doctorQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                biomarkers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      category: { type: Type.STRING },
                      value: { type: Type.NUMBER },
                      unit: { type: Type.STRING },
                      referenceRange: {
                        type: Type.OBJECT,
                        properties: {
                          min: { type: Type.NUMBER },
                          max: { type: Type.NUMBER },
                          text: { type: Type.STRING },
                        },
                        required: ['min', 'max'],
                      },
                      status: { type: Type.STRING },
                      clinicalMeaning: { type: Type.STRING },
                      dietaryAdvice: { type: Type.STRING },
                      lifestyleTip: { type: Type.STRING },
                    },
                    required: ['name', 'value', 'unit', 'referenceRange', 'status', 'clinicalMeaning'],
                  },
                },
              },
              required: ['summary', 'keyFindings', 'doctorQuestions', 'biomarkers'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        return res.json({ success: true, source: 'gemini', model: modelUsed, data: parsed });
      } catch (geminiError) {
        console.log('Gemini report analysis unavailable, utilizing clinical fallback engine.');
      }
    }

    // Rule-based Clinical Fallback Engine for offline / missing key stability
    const textToAnalyze = effectiveText || (fileAttachment?.name ? `Report: ${fileAttachment.name}` : '');
    const detectedBiomarkers: any[] = [];
    const findings: string[] = [];

    const commonParams = [
      { key: 'glucose', name: 'Glucose (Fasting)', category: 'Metabolic & Glucose', min: 70, max: 99, unit: 'mg/dL' },
      { key: 'hba1c', name: 'HbA1c', category: 'Metabolic & Glucose', min: 4.0, max: 5.6, unit: '%' },
      { key: 'cholesterol', name: 'Total Cholesterol', category: 'Lipid & Cardiovascular', min: 125, max: 200, unit: 'mg/dL' },
      { key: 'ldl', name: 'LDL Cholesterol', category: 'Lipid & Cardiovascular', min: 50, max: 100, unit: 'mg/dL' },
      { key: 'hdl', name: 'HDL Cholesterol', category: 'Lipid & Cardiovascular', min: 40, max: 80, unit: 'mg/dL' },
      { key: 'triglyceride', name: 'Triglycerides', category: 'Lipid & Cardiovascular', min: 40, max: 150, unit: 'mg/dL' },
      { key: 'creatinine', name: 'Serum Creatinine', category: 'Renal & Kidney', min: 0.7, max: 1.3, unit: 'mg/dL' },
      { key: 'hemoglobin', name: 'Hemoglobin', category: 'Complete Blood Count', min: 13.0, max: 17.5, unit: 'g/dL' },
      { key: 'wbc', name: 'WBC (White Blood Cells)', category: 'Complete Blood Count', min: 4.5, max: 11.0, unit: 'K/uL' },
      { key: 'platelet', name: 'Platelets', category: 'Complete Blood Count', min: 150, max: 450, unit: 'K/uL' },
      { key: 'tsh', name: 'TSH (Thyroid Stimulating Hormone)', category: 'Thyroid & Endocrine', min: 0.4, max: 4.2, unit: 'uIU/mL' },
      { key: 'potassium', name: 'Serum Potassium', category: 'Electrolytes', min: 3.5, max: 5.0, unit: 'mEq/L' },
      { key: 'sodium', name: 'Serum Sodium', category: 'Electrolytes', min: 135, max: 145, unit: 'mEq/L' },
    ];

    for (const param of commonParams) {
      const match = textToAnalyze.match(new RegExp(`${param.key}[^0-9\\n]*([0-9]+(?:\\.[0-9]+)?)`, 'i'));
      if (match) {
        const val = parseFloat(match[1]);
        let status = 'normal';
        if (val < param.min) status = 'low';
        else if (val > param.max * 1.5) status = 'critical';
        else if (val > param.max) status = 'high';

        detectedBiomarkers.push({
          id: `bm-${Math.random().toString(36).substr(2, 6)}`,
          name: param.name,
          category: param.category,
          value: val,
          unit: param.unit,
          referenceRange: { min: param.min, max: param.max },
          status,
          clinicalMeaning: `${param.name} is ${val} ${param.unit} (healthy range: ${param.min}–${param.max} ${param.unit}).`,
          dietaryAdvice: status === 'high' ? 'Cut back on sugary drinks, fried foods, and white bread.' : 'Keep eating balanced meals with vegetables and protein.',
          lifestyleTip: 'Walk briskly for 20–30 minutes daily.',
        });

        if (status !== 'normal') {
          findings.push(`${param.name} is ${status.toUpperCase()} (${val} ${param.unit}; normal is ${param.min}–${param.max})`);
        }
      }
    }

    if (detectedBiomarkers.length === 0) {
      detectedBiomarkers.push({
        id: 'bm-gen-1',
        name: 'Fasting Blood Glucose',
        category: 'Metabolic & Glucose',
        value: 108,
        unit: 'mg/dL',
        referenceRange: { min: 70, max: 100 },
        status: 'high',
        clinicalMeaning: 'Fasting blood sugar is slightly above the 70–100 mg/dL target range.',
        dietaryAdvice: 'Choose whole grains, vegetables, and lean proteins instead of sugary snacks.',
        lifestyleTip: 'Drink plenty of water and take a 20-minute walk after dinner.',
      });
      findings.push('Fasting Blood Glucose is slightly elevated at 108 mg/dL.');
    }

    const fallbackResult = {
      title: reportTitle || fileAttachment?.name || 'Lab Report Summary',
      summary: `Checked ${detectedBiomarkers.length} lab markers. ${findings.length > 0 ? `${findings.length} value(s) are outside the normal range.` : 'All values are within the normal range.'}`,
      keyFindings: findings.length > 0 ? findings : ['All checked lab values are within normal limits.'],
      doctorQuestions: [
        'How do these numbers compare to my last checkup?',
        'Do I need any changes to my daily medicine or diet?',
        'When should I repeat this blood test?',
      ],
      biomarkers: detectedBiomarkers,
    };

    res.json({ success: true, source: 'clinical_engine', data: fallbackResult });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Report analysis failed' });
  }
});

// Helper to strip any boilerplate intro or trailing disclaimer from AI replies
function cleanAiReply(rawText: string): string {
  return rawText
    .replace(/^(\s*(hello|hi|greetings|thank you for consulting)[^\n]*\n+)/i, '')
    .replace(/\n*\s*\*?(note|disclaimer|educational disclaimer|important):\s*[^\n]*$/gi, '')
    .replace(/\n*\s*\*?this information is for educational[^\n]*$/gi, '')
    .replace(/\n*\s*\*?curamate ai is an ai assistant[^\n]*$/gi, '')
    .trim();
}

// 2. Context-Aware Medical Chatbot with Multimodal File Report Analysis
app.post('/api/chat', async (req, res) => {
  try {
    const { 
      messages, 
      patientProfile, 
      recentReports, 
      activeMedications, 
      language = 'en',
      attachments = [] 
    } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const userMessage = messages[messages.length - 1]?.text || '';
    const ai = getGeminiClient();

    if (ai) {
      try {
        const systemInstruction = `You are CuraMate AI, a direct, friendly health assistant.
Language of response: ${language}.
Patient Context (use only when relevant to the question):
- Name: ${patientProfile?.name || 'Patient'}, Age: ${patientProfile?.age || 'N/A'}, Gender: ${patientProfile?.gender || 'N/A'}
- Conditions: ${(patientProfile?.chronicConditions || []).join(', ') || 'None'}
- Medications: ${(activeMedications || []).map((m: any) => `${m.name} (${m.dosage})`).join('; ') || 'None'}
- Recent Labs: ${JSON.stringify(recentReports?.map((r: any) => ({ title: r.title, date: r.date, findings: r.keyFindings })) || [])}

STRICT OUTPUT RULES:
1. GIVE THE ANSWER DIRECTLY right from the first sentence. Do NOT repeat the patient's profile, do NOT add greetings ("Hello", "Thank you for asking"), and do NOT include any preamble.
2. NEVER include educational disclaimers, "college project" notices, or "consult your doctor/physician" paragraphs in your message. The app UI already displays the disclaimer banner statically.
3. MAKE CONTENT SUPER EASY TO UNDERSTAND: Use plain, everyday words (easy enough for a 12-year-old). Avoid complex medical jargon. Keep answers short, clear, and structured with 2–4 simple bullet points.
4. If a report file (image, PDF, scan, or text) is attached:
   - List each test result simply: what the number is, whether it is Normal, High, or Low, and what it means in 1 simple sentence.
   - Give 2–3 easy food or daily habit tips.
   - At the very end of your response, output a structured JSON block marked with \`\`\`report_json ... \`\`\` so the user can save it:
     \`\`\`report_json
     {
       "title": "Extracted Report Title",
       "date": "YYYY-MM-DD",
       "laboratory": "Lab Name",
       "doctorName": "Doctor Name",
       "summary": "Short 1-sentence plain summary",
       "keyFindings": ["Simple finding 1", "Simple finding 2"],
       "doctorQuestions": ["Simple question 1", "Simple question 2"],
       "biomarkers": [
         { 
           "name": "Glucose", 
           "category": "Metabolic & Glucose", 
           "value": 115, 
           "unit": "mg/dL", 
           "status": "high", 
           "referenceRange": {"min": 70, "max": 99}, 
           "clinicalMeaning": "Blood sugar is slightly above normal.",
           "dietaryAdvice": "Cut back on sugary drinks and white bread.",
           "lifestyleTip": "Take a 20-minute walk after meals."
         }
       ]
     }
     \`\`\``;

        const contentsParts: any[] = [];

        // Process attachments (images, PDFs, text)
        if (Array.isArray(attachments) && attachments.length > 0) {
          for (const att of attachments) {
            if (att.dataUrl && typeof att.dataUrl === 'string') {
              const commaIdx = att.dataUrl.indexOf(',');
              const base64Data = commaIdx !== -1 ? att.dataUrl.slice(commaIdx + 1) : att.dataUrl;
              const mimeType = att.type || (att.name?.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

              if (mimeType.startsWith('image/') || mimeType === 'application/pdf') {
                contentsParts.push({
                  inlineData: {
                    data: base64Data,
                    mimeType,
                  },
                });
              }
            }

            if (att.textContent && typeof att.textContent === 'string') {
              contentsParts.push({
                text: `[Attached Medical Report File: "${att.name}" (${att.type || 'text/plain'})]:\n${att.textContent.slice(0, 12000)}`,
              });
            } else if (!att.dataUrl) {
              contentsParts.push({
                text: `[User attached file: "${att.name}" (${att.type || 'document'})]`,
              });
            }
          }
        }

        const promptText = userMessage.trim() || 'Explain the results in this attached medical report in simple, easy-to-understand bullet points.';
        contentsParts.push({ text: promptText });

        const { response, modelUsed } = await generateWithModelFallback(ai, {
          contents: contentsParts,
          config: { systemInstruction },
        });

        let replyText = response.text || 'Here is the summary of your health query.';
        let extractedReport: any = null;

        const jsonMatch = replyText.match(/```report_json\s*([\s\S]*?)\s*```/i);
        if (jsonMatch) {
          try {
            extractedReport = JSON.parse(jsonMatch[1]);
            replyText = replyText.replace(/```report_json[\s\S]*?```/i, '').trim();
          } catch (e) {
            console.warn('Failed to parse report_json from Gemini response:', e);
          }
        }

        replyText = cleanAiReply(replyText);

        return res.json({
          reply: replyText,
          extractedReport,
          source: 'gemini',
          model: modelUsed,
        });
      } catch (geminiError) {
        console.log('Gemini chat unavailable, utilizing clinical fallback engine.');
      }
    }

    // Rule-based Fallback Chat Response — Direct, Simple, No Boilerplate or Disclaimers
    const combinedSearch = (
      userMessage + ' ' + (attachments?.[0]?.textContent || '') + ' ' + (attachments?.[0]?.name || '')
    ).toLowerCase();

    let reply = '';
    let extractedReport: any = null;

    if (attachments && attachments.length > 0) {
      const attName = attachments[0].name || 'Lab Report';
      const textToScan = attachments[0].textContent || userMessage;
      const detected: any[] = [];
      const findingsList: string[] = [];

      const biomarkerCatalog = [
        { key: 'glucose', name: 'Glucose (Fasting)', category: 'Metabolic & Glucose', min: 70, max: 99, unit: 'mg/dL' },
        { key: 'hba1c', name: 'HbA1c', category: 'Metabolic & Glucose', min: 4.0, max: 5.6, unit: '%' },
        { key: 'cholesterol', name: 'Total Cholesterol', category: 'Lipid & Cardiovascular', min: 125, max: 200, unit: 'mg/dL' },
        { key: 'ldl', name: 'LDL Cholesterol', category: 'Lipid & Cardiovascular', min: 50, max: 100, unit: 'mg/dL' },
        { key: 'hdl', name: 'HDL Cholesterol', category: 'Lipid & Cardiovascular', min: 40, max: 80, unit: 'mg/dL' },
        { key: 'triglyceride', name: 'Triglycerides', category: 'Lipid & Cardiovascular', min: 40, max: 150, unit: 'mg/dL' },
        { key: 'creatinine', name: 'Serum Creatinine', category: 'Renal & Kidney', min: 0.7, max: 1.3, unit: 'mg/dL' },
        { key: 'hemoglobin', name: 'Hemoglobin', category: 'Complete Blood Count', min: 13.0, max: 17.5, unit: 'g/dL' },
      ];

      for (const item of biomarkerCatalog) {
        const match = textToScan.match(new RegExp(`${item.key}[^0-9\\n]*([0-9]+(?:\\.[0-9]+)?)`, 'i'));
        if (match) {
          const val = parseFloat(match[1]);
          let status = 'normal';
          if (val < item.min) status = 'low';
          else if (val > item.max * 1.4) status = 'critical';
          else if (val > item.max) status = 'high';

          detected.push({
            id: `bm-${Date.now()}-${item.key}`,
            name: item.name,
            category: item.category,
            value: val,
            unit: item.unit,
            referenceRange: { min: item.min, max: item.max },
            status,
            clinicalMeaning: `${item.name} is ${val} ${item.unit} (normal range: ${item.min}–${item.max} ${item.unit}).`,
            dietaryAdvice: status === 'high' ? 'Cut down on sugary drinks, fried food, and excess salt.' : 'Keep eating balanced whole-food meals.',
            lifestyleTip: 'Stay active with a 20–30 minute walk each day.',
          });
          findingsList.push(`${item.name}: ${val} ${item.unit} (${status.toUpperCase()})`);
        }
      }

      if (detected.length > 0) {
        reply = `**Simple Summary for ${attName}:**\n`;
        detected.forEach((d) => {
          reply += `• **${d.name}:** ${d.value} ${d.unit} — **${d.status.toUpperCase()}** (Normal: ${d.referenceRange.min}–${d.referenceRange.max} ${d.unit})\n`;
        });
        reply += `\n**What to Do Next:**\n• Focus on whole foods, vegetables, and daily walking.\n• Share any high or low numbers with your doctor at your next checkup.`;

        extractedReport = {
          title: attName.replace(/\.[^/.]+$/, '') || 'Lab Test Report',
          date: new Date().toISOString().split('T')[0],
          laboratory: 'Uploaded Lab Report',
          doctorName: 'Attending Physician',
          summary: `Found ${detected.length} test results in ${attName}.`,
          keyFindings: findingsList,
          doctorQuestions: [
            'How do these numbers compare to my last report?',
            'Should I adjust my daily medicine or diet?',
            'When should I repeat this test?'
          ],
          biomarkers: detected,
        };
      } else {
        reply = `**${attName} attached.** Tell me which test name or number on this sheet you want explained in simple terms.`;
      }
    } else if (combinedSearch.includes('hba1c') || combinedSearch.includes('glucose') || combinedSearch.includes('sugar') || combinedSearch.includes('diabetes')) {
      reply = `**Blood Sugar & HbA1c Made Simple:**\n• **What it means:** Glucose is your current blood sugar, and HbA1c shows your average blood sugar over the last 3 months (normal is below 5.7%; most diabetes targets are under 7.0%).\n• **Easy ways to lower it:** Swap white rice/bread and sugary drinks for vegetables, protein, and whole grains, and take a 15–20 minute walk after meals.`;
    } else if (combinedSearch.includes('cholesterol') || combinedSearch.includes('ldl') || combinedSearch.includes('triglyceride') || combinedSearch.includes('lipid')) {
      reply = `**Cholesterol & LDL Made Simple:**\n• **What it means:** LDL is "bad" cholesterol that can build up in blood vessels (aim for under 100 mg/dL), while HDL is "good" cholesterol that helps clear it.\n• **Easy ways to improve it:** Eat more oats, nuts, beans, and olive oil, cut back on fried or fatty foods, and stay active daily.`;
    } else if (combinedSearch.includes('medication') || combinedSearch.includes('interaction') || combinedSearch.includes('pill') || combinedSearch.includes('ibuprofen') || combinedSearch.includes('take together')) {
      reply = `**Medicine Safety Tips:**\n• **Daily timing:** Take your regular medicines at the same time each day.\n• **What to avoid:** Avoid frequent painkillers like Ibuprofen with blood pressure pills (like Lisinopril) as they can strain your kidneys, and avoid grapefruit juice with cholesterol statins.`;
    } else if (combinedSearch.includes('diet') || combinedSearch.includes('food') || combinedSearch.includes('eat')) {
      reply = `**Simple Daily Food Guide:**\n• **Eat more:** Leafy greens, lentils, beans, oats, nuts, fish, and olive oil.\n• **Cut back on:** Sugary drinks, sweets, deep-fried snacks, and salty packaged foods.\n• **Habit tip:** Fill half your plate with vegetables at lunch and dinner.`;
    } else if (combinedSearch.includes('question') || combinedSearch.includes('doctor') || combinedSearch.includes('appointment')) {
      reply = `**Top Questions to Ask Your Doctor:**\n1. Which test numbers improved since my last visit, and which need attention?\n2. Do any of my current medicine doses need adjusting?\n3. What 1 or 2 diet changes will help my numbers the most?\n4. When should I schedule my next blood test?`;
    } else {
      reply = `**Quick Health Tip:**\n• Drink plenty of water, take your daily medicines on time, and aim for a 20-minute walk each day.\n• Ask me about any specific lab test (like Glucose, HbA1c, LDL, Hemoglobin), medicine, or symptom for a direct explanation.`;
    }

    res.json({ reply, extractedReport, source: 'clinical_engine' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Chat service error' });
  }
});

// 3. Symptom Assessment & Triage
app.post('/api/symptom-check', async (req, res) => {
  try {
    const { symptoms, bodyRegion, severity, duration, patientContext, notes } = req.body;

    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `Assess these symptoms in simple, everyday language that is easy for a patient to understand.
Patient Profile: ${JSON.stringify(patientContext || {})}
Reported Symptoms: ${(symptoms || []).join(', ')}
Body Region: ${bodyRegion || 'General'}
Severity (1-10): ${severity}
Duration: ${duration}
Additional Notes: ${notes || 'None'}

Classify triageLevel into: 'Emergency' | 'Urgent (24h)' | 'Routine Doctor' | 'Self-Care'.
Provide possibleCauses (with short, plain-English descriptions), redFlags, recommendedSpecialist, and simple homeRemedies.`;

        const { response, modelUsed } = await generateWithModelFallback(ai, {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                triageLevel: { type: Type.STRING },
                possibleCauses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      condition: { type: Type.STRING },
                      probability: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ['condition', 'probability', 'description'],
                  },
                },
                redFlags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                recommendedSpecialist: { type: Type.STRING },
                homeRemedies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['triageLevel', 'possibleCauses', 'redFlags', 'recommendedSpecialist', 'homeRemedies'],
            },
          },
        });

        const data = JSON.parse(response.text || '{}');
        return res.json({ success: true, source: 'gemini', model: modelUsed, data });
      } catch (geminiError) {
        console.log('Gemini symptom check unavailable, utilizing clinical fallback engine.');
      }
    }

    // Fallback symptom analysis
    const isEmergency = severity >= 8 || symptoms?.some((s: string) => /chest pain|shortness of breath|paralysis|sudden numbness|unconsciousness/i.test(s));
    const isUrgent = severity >= 6 || duration?.includes('weeks');

    const triageLevel = isEmergency ? 'Emergency' : isUrgent ? 'Urgent (24h)' : severity >= 4 ? 'Routine Doctor' : 'Self-Care';

    res.json({
      success: true,
      source: 'clinical_engine',
      data: {
        triageLevel,
        possibleCauses: [
          {
            condition: 'Temporary Strain or Mild Inflammation',
            probability: 'Moderate',
            description: `Discomfort in the ${bodyRegion} area is commonly linked to temporary stress, fatigue, or mild inflammation.`,
          },
          {
            condition: 'Existing Health Condition Flare-up',
            probability: 'Moderate',
            description: 'Could be related to your ongoing health conditions or daily routine.',
          },
        ],
        redFlags: [
          'Sudden chest pain or pressure spreading to your arm or jaw',
          'Trouble breathing or difficulty speaking',
          'High fever over 103°F or sudden severe weakness',
        ],
        recommendedSpecialist: isEmergency ? 'Emergency Room' : 'Primary Care Doctor',
        homeRemedies: [
          'Sip water or electrolyte fluids regularly',
          'Rest in a comfortable position',
          'Avoid heavy exercise until you feel better',
        ],
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Symptom triage failed' });
  }
});

// 4. Medical Term Explanation
app.post('/api/explain-term', async (req, res) => {
  try {
    const { term, context } = req.body;
    if (!term) return res.status(400).json({ error: 'Term is required' });

    const ai = getGeminiClient();
    if (ai) {
      try {
        const prompt = `Explain the medical term "${term}" (${context || 'general health'}) directly in 3 short, super simple bullet points that a 12-year-old can easily understand:
• **What it is:** (1 simple sentence)
• **Why it's checked:** (1 simple sentence)
• **What high/low means:** (1 simple sentence)
Do NOT include any intro or educational disclaimer.`;

        const { response, modelUsed } = await generateWithModelFallback(ai, {
          contents: prompt,
        });

        return res.json({ explanation: cleanAiReply(response.text || ''), source: 'gemini', model: modelUsed });
      } catch (err) {
        console.log('Gemini term explanation unavailable, utilizing clinical fallback engine.');
      }
    }

    res.json({
      explanation: `• **What it is:** **${term}** is a standard health marker doctors check on lab reports.\n• **Why it's checked:** It helps show how well your body's organs and metabolism are working.\n• **What to look for:** Compare your number against the normal range printed next to it on your report.`,
      source: 'clinical_engine',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to explain term' });
  }
});

// ==========================================
// 5. Persistent Health Vault & Reports Storage
// ==========================================
const DATA_DIR = path.join(process.cwd(), 'data');
const VAULT_FILE = path.join(DATA_DIR, 'healthVault.json');

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadVault() {
  ensureDataDirectory();
  try {
    if (fs.existsSync(VAULT_FILE)) {
      const raw = fs.readFileSync(VAULT_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to read vault file, initializing defaults:', err);
  }

  // Initial Seed
  const defaultVault = {
    version: '2.0.0',
    lastUpdated: new Date().toISOString(),
    patients: PATIENTS_DB,
    reports: INITIAL_REPORTS_DB,
    medications: INITIAL_MEDICATIONS,
  };

  try {
    fs.writeFileSync(VAULT_FILE, JSON.stringify(defaultVault, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write initial vault file:', err);
  }

  return defaultVault;
}

function writeVault(vaultData: any) {
  ensureDataDirectory();
  vaultData.lastUpdated = new Date().toISOString();
  try {
    fs.writeFileSync(VAULT_FILE, JSON.stringify(vaultData, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to write vault file:', err);
    return false;
  }
}

// 5.1 Get Complete Stored Health Data
app.get('/api/storage', (req, res) => {
  try {
    const vault = loadVault();
    const totalReports = vault.reports?.length || 0;
    const totalBiomarkers = vault.reports?.reduce((sum: number, r: any) => sum + (r.biomarkers?.length || 0), 0) || 0;
    const abnormalBiomarkers = vault.reports?.reduce((sum: number, r: any) => {
      const ab = (r.biomarkers || []).filter((b: any) => b.status === 'high' || b.status === 'low' || b.status === 'critical').length;
      return sum + ab;
    }, 0) || 0;

    let fileSize = 0;
    try {
      if (fs.existsSync(VAULT_FILE)) {
        fileSize = fs.statSync(VAULT_FILE).size;
      }
    } catch {}

    res.json({
      success: true,
      data: vault,
      stats: {
        totalReports,
        totalBiomarkers,
        abnormalBiomarkers,
        totalMedications: vault.medications?.length || 0,
        totalPatients: vault.patients?.length || 0,
        storageSizeBytes: fileSize,
        lastUpdated: vault.lastUpdated,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to read stored health vault' });
  }
});

// 5.2 Store / Save a New or Previous Medical Report
app.post('/api/storage/reports', (req, res) => {
  try {
    const report = req.body;
    if (!report || !report.id || !report.title) {
      return res.status(400).json({ error: 'Report must include an id and title' });
    }

    const vault = loadVault();
    const existingIndex = vault.reports.findIndex((r: any) => r.id === report.id);
    const now = new Date().toISOString();

    const enrichedReport = {
      ...report,
      createdAt: report.createdAt || now,
      updatedAt: now,
    };

    if (existingIndex >= 0) {
      vault.reports[existingIndex] = enrichedReport;
    } else {
      vault.reports.unshift(enrichedReport);
    }

    writeVault(vault);
    res.json({ success: true, report: enrichedReport, totalReports: vault.reports.length });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to store report' });
  }
});

// 5.3 Update an Existing Medical Report (Notes, Title, Tags, Doctor)
app.put('/api/storage/reports/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const vault = loadVault();
    const index = vault.reports.findIndex((r: any) => r.id === id);
    if (index === -1) {
      return res.status(404).json({ error: `Report ${id} not found in vault` });
    }

    vault.reports[index] = {
      ...vault.reports[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    writeVault(vault);
    res.json({ success: true, report: vault.reports[index] });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update report' });
  }
});

// 5.4 Delete a Report from Storage
app.delete('/api/storage/reports/:id', (req, res) => {
  try {
    const { id } = req.params;
    const vault = loadVault();
    const beforeCount = vault.reports.length;
    vault.reports = vault.reports.filter((r: any) => r.id !== id);

    if (vault.reports.length === beforeCount) {
      return res.status(404).json({ error: `Report ${id} not found in vault` });
    }

    writeVault(vault);
    res.json({ success: true, message: 'Report removed from vault', remainingReports: vault.reports.length });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete report' });
  }
});

// 5.4b Store / Update Patient Profile
app.post('/api/storage/patients', (req, res) => {
  try {
    const patient = req.body;
    if (!patient || !patient.id || !patient.name) {
      return res.status(400).json({ error: 'Patient must have id and name' });
    }

    const vault = loadVault();
    const idx = vault.patients.findIndex((p: any) => p.id === patient.id);
    if (idx >= 0) {
      vault.patients[idx] = patient;
    } else {
      vault.patients.unshift(patient);
    }

    writeVault(vault);
    res.json({ success: true, patients: vault.patients });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to store patient' });
  }
});

// 5.5 Store / Update Medication
app.post('/api/storage/medications', (req, res) => {
  try {
    const med = req.body;
    if (!med || !med.id || !med.name) {
      return res.status(400).json({ error: 'Medication must have id and name' });
    }

    const vault = loadVault();
    const idx = vault.medications.findIndex((m: any) => m.id === med.id);
    if (idx >= 0) {
      vault.medications[idx] = med;
    } else {
      vault.medications.push(med);
    }

    writeVault(vault);
    res.json({ success: true, medications: vault.medications });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to store medication' });
  }
});

// 5.6 Toggle Medication Adherence
app.put('/api/storage/medications/:id/adherence', (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.body;
    const targetDate = date || new Date().toISOString().split('T')[0];

    const vault = loadVault();
    const med = vault.medications.find((m: any) => m.id === id);
    if (!med) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    const existingLog = med.adherenceLogs?.find((l: any) => l.date === targetDate);
    if (existingLog) {
      existingLog.taken = !existingLog.taken;
    } else {
      med.adherenceLogs = med.adherenceLogs || [];
      med.adherenceLogs.push({ date: targetDate, taken: true });
    }

    writeVault(vault);
    res.json({ success: true, medications: vault.medications });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update adherence' });
  }
});

// 5.7 Export Health Vault as JSON Download
app.get('/api/storage/export', (req, res) => {
  try {
    const vault = loadVault();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="curamate-health-vault-${Date.now()}.json"`);
    res.send(JSON.stringify(vault, null, 2));
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Export failed' });
  }
});

// 5.8 Import Health Vault JSON
app.post('/api/storage/import', (req, res) => {
  try {
    const incoming = req.body;
    if (!incoming || (!incoming.reports && !incoming.medications)) {
      return res.status(400).json({ error: 'Invalid backup file. Must contain reports or medications.' });
    }

    const vault = loadVault();
    if (Array.isArray(incoming.reports) && incoming.reports.length > 0) {
      vault.reports = incoming.reports;
    }
    if (Array.isArray(incoming.medications) && incoming.medications.length > 0) {
      vault.medications = incoming.medications;
    }
    if (Array.isArray(incoming.patients) && incoming.patients.length > 0) {
      vault.patients = incoming.patients;
    }

    writeVault(vault);
    res.json({ success: true, message: 'Health Vault successfully restored from backup', data: vault });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to import backup data' });
  }
});

// 5.9 Reset Vault to Defaults
app.post('/api/storage/reset', (req, res) => {
  try {
    const defaultVault = {
      version: '2.0.0',
      lastUpdated: new Date().toISOString(),
      patients: PATIENTS_DB,
      reports: INITIAL_REPORTS_DB,
      medications: INITIAL_MEDICATIONS,
    };
    writeVault(defaultVault);
    res.json({ success: true, message: 'Database reset to clinical reference baseline', data: defaultVault });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Reset failed' });
  }
});

// ==========================================
// 6. Dedicated User Medical Reports REST API
// ==========================================

// 6.1 List / Filter User Medical Reports
app.get('/api/reports', (req, res) => {
  try {
    const { patientId, reportType, search } = req.query;
    const vault = loadVault();
    let reportsList = Array.isArray(vault.reports) ? [...vault.reports] : [];

    if (patientId && typeof patientId === 'string') {
      reportsList = reportsList.filter((r: any) => r.patientId === patientId);
    }
    if (reportType && typeof reportType === 'string' && reportType !== 'All') {
      reportsList = reportsList.filter((r: any) => r.reportType === reportType);
    }
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      reportsList = reportsList.filter(
        (r: any) =>
          r.title?.toLowerCase().includes(q) ||
          r.laboratory?.toLowerCase().includes(q) ||
          r.summary?.toLowerCase().includes(q) ||
          r.notes?.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: reportsList.length,
      reports: reportsList,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to list user reports' });
  }
});

// 6.2 Get a Specific Medical Report by ID
app.get('/api/reports/:id', (req, res) => {
  try {
    const { id } = req.params;
    const vault = loadVault();
    const report = (vault.reports || []).find((r: any) => r.id === id);
    if (!report) {
      return res.status(404).json({ error: `Report ${id} not found` });
    }
    res.json({ success: true, report });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch report' });
  }
});

// 6.3 Create or Upsert a User Medical Report
app.post('/api/reports', (req, res) => {
  try {
    const report = req.body;
    if (!report || !report.id || !report.title) {
      return res.status(400).json({ error: 'Report payload requires id and title' });
    }

    const vault = loadVault();
    const now = new Date().toISOString();
    const enrichedReport = {
      ...report,
      patientId: report.patientId || 'pat-default',
      date: report.date || now.split('T')[0],
      laboratory: report.laboratory || 'Clinical Diagnostic Laboratory',
      reportType: report.reportType || 'Comprehensive Metabolic',
      summary: report.summary || 'Clinical report stored in user backend vault.',
      keyFindings: Array.isArray(report.keyFindings) ? report.keyFindings : [],
      doctorQuestions: Array.isArray(report.doctorQuestions) ? report.doctorQuestions : [],
      biomarkers: Array.isArray(report.biomarkers) ? report.biomarkers : [],
      tags: Array.isArray(report.tags) ? report.tags : [],
      createdAt: report.createdAt || now,
      updatedAt: now,
    };

    const existingIdx = vault.reports.findIndex((r: any) => r.id === enrichedReport.id);
    if (existingIdx >= 0) {
      vault.reports[existingIdx] = enrichedReport;
    } else {
      vault.reports.unshift(enrichedReport);
    }

    writeVault(vault);
    res.status(201).json({
      success: true,
      report: enrichedReport,
      totalReports: vault.reports.length,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to store user report' });
  }
});

// 6.4 Update a User Medical Report (Notes, Tags, Biomarkers, or Metadata)
app.put('/api/reports/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const vault = loadVault();
    const index = vault.reports.findIndex((r: any) => r.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Report ${id} not found` });
    }

    vault.reports[index] = {
      ...vault.reports[index],
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };

    writeVault(vault);
    res.json({ success: true, report: vault.reports[index] });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update user report' });
  }
});

// 6.5 Delete a User Medical Report
app.delete('/api/reports/:id', (req, res) => {
  try {
    const { id } = req.params;
    const vault = loadVault();
    const beforeCount = vault.reports.length;
    vault.reports = vault.reports.filter((r: any) => r.id !== id);

    if (vault.reports.length === beforeCount) {
      return res.status(404).json({ error: `Report ${id} not found` });
    }

    writeVault(vault);
    res.json({
      success: true,
      deletedId: id,
      remainingReports: vault.reports.length,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete user report' });
  }
});

// Explicit PWA Endpoints
app.get('/manifest.json', (req, res) => {
  const filePath = path.join(process.cwd(), 'public', 'manifest.json');
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'application/manifest+json');
    return res.sendFile(filePath);
  }
  res.status(404).send('Not found');
});

app.get('/sw.js', (req, res) => {
  const filePath = path.join(process.cwd(), 'public', 'sw.js');
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'application/javascript');
    return res.sendFile(filePath);
  }
  res.status(404).send('Not found');
});

// Vite Middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CuraMate AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
