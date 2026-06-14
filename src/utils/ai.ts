import { GoogleGenAI } from '@google/genai';

const API_KEY = (process.env.GEMINI_API_KEY as string | undefined) ?? '';

const DEFAULT_SYSTEM =
  'Tu es un expert pédagogique en algorithmique et Python. Réponds toujours en français, de façon claire, bienveillante et pédagogique.';

let _ai: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!API_KEY) return null;
  if (!_ai) _ai = new GoogleGenAI({ apiKey: API_KEY });
  return _ai;
}

export async function callAI(prompt: string, systemInstruction = DEFAULT_SYSTEM): Promise<string> {
  const ai = getAI();
  if (!ai) return "Service IA non configuré. Veuillez définir GEMINI_API_KEY dans votre fichier .env.";
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      config: { systemInstruction },
      contents: prompt,
    });
    return response.text ?? 'Erreur IA';
  } catch (err) {
    console.error('[AI] Gemini error:', err);
    const msg = err instanceof Error ? err.message : String(err);
    return `Service IA indisponible : ${msg}`;
  }
}
