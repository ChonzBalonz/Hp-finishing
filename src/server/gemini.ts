import { GoogleGenAI, Type } from '@google/genai';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): { status: number; message: string; requiresPaidKey?: boolean } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid')) {
    return {
      status: 400,
      message: 'The configured API key is invalid. Please check your key in Settings > Secrets.',
    };
  }
  if (lower.includes('permission_denied') || lower.includes('403') || lower.includes('billing')) {
    return {
      status: 403,
      message:
        'This model requires a billing-enabled API key. Select a paid key in Settings > Secrets to unlock high-resolution image generation.',
      requiresPaidKey: true,
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'API quota reached or model requires a billing-enabled tier. Upgrade or attach a paid API key in Settings > Secrets.',
      requiresPaidKey: true,
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: `Model endpoint unavailable: ${raw}`,
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to complete the Gemini request.',
  };
}

export interface QuoteAnalysisInput {
  projectType: string;
  pieceCount: string;
  condition: string;
  notes: string;
  photoBase64?: string;
  photoMimeType?: string;
}

export async function analyzeQuoteRequest(input: QuoteAnalysisInput) {
  const ai = getClient();
  const hasPhoto = Boolean(input.photoBase64 && input.photoMimeType);
  // Use gemini-4-hydrogen for multimodal photo inspection or gemini-3.1-flash-lite for instant text triage
  const model = hasPhoto ? 'gemini-4-hydrogen' : 'gemini-3.1-flash-lite';

  const promptText = `You are the Master Estimator at HP Professional Finishing, an architectural wood finishing, cabinet spray-refinishing, and heirloom furniture restoration studio.
Analyze this homeowner/commercial inquiry and provide a crisp, technical shop assessment:
- Project Type: ${input.projectType}
- Doors / Pieces: ${input.pieceCount}
- Current Surface Condition: ${input.condition}
- Client Notes: ${input.notes || 'None provided'}
${hasPhoto ? '- A photo of the current woodwork is attached. Inspect the visible wood grain, sheen wear, discoloration, or substrate defects.' : ''}

Provide practical, concrete wood-finishing specifications (degreasing chemistry, sanding grit progression, recommended KCMA-grade coating system, estimated shop turnaround in business days, and 3 critical prep notes).`;

  const contents = hasPhoto
    ? {
        parts: [
          {
            inlineData: {
              data: input.photoBase64!,
              mimeType: input.photoMimeType!,
            },
          },
          { text: promptText },
        ],
      }
    : promptText;

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedSystem: {
              type: Type.STRING,
              description: 'Recommended industrial coating system and sheen, e.g., 2K Catalyzed Conversion Varnish (30° Satin)',
            },
            estimatedTurnaround: {
              type: Type.STRING,
              description: 'Realistic turnaround window, e.g., 5–7 business days',
            },
            prepSequence: {
              type: Type.STRING,
              description: 'Concise degreasing and sanding grit progression summary',
            },
            keyConsiderations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Three concrete technical prep or surface considerations',
            },
            craftsmanNote: {
              type: Type.STRING,
              description: 'Short 2-sentence summary note directly to the client',
            },
          },
          required: [
            'recommendedSystem',
            'estimatedTurnaround',
            'prepSequence',
            'keyConsiderations',
            'craftsmanNote',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return { ok: true as const, modelUsed: model, data: parsed };
  } catch (err) {
    return { ok: false as const, ...classifyGeminiError(err) };
  }
}

export async function searchCoatingsKnowledge(query: string) {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `You are a master architectural wood finishing specialist at HP Professional Finishing. Answer this technical question accurately using current coating specifications, VOC standards, KCMA performance ratings, or manufacturer technical data sheets where applicable. Keep the response structured, practical, and concise (under 240 words).

Question: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: Array<{ title: string; uri: string }> = [];
    const seen = new Set<string>();

    for (const chunk of rawChunks) {
      const web = chunk.web;
      if (web?.uri && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({
          title: web.title || web.uri,
          uri: web.uri,
        });
      }
    }

    return {
      ok: true as const,
      modelUsed: 'gemini-4-hydrogen',
      answer: response.text ?? 'No technical guidance returned.',
      sources,
    };
  } catch (err) {
    return { ok: false as const, ...classifyGeminiError(err) };
  }
}

export interface FormulaAssistInput {
  woodSpecies: string;
  coatingType: string;
  targetSheen: string;
  substrateNotes: string;
}

export async function generateShopFormula(input: FormulaAssistInput) {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `You are the Lead Spray Finisher at HP Professional Finishing. Generate a concise, production-ready shop batch formula and spray booth protocol for a technician.
- Wood Species: ${input.woodSpecies}
- Coating Family: ${input.coatingType}
- Target Sheen: ${input.targetSheen}
- Substrate & Condition Notes: ${input.substrateNotes || 'Standard cabinetry/millwork prep'}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formulaTitle: { type: Type.STRING },
            baseProduct: { type: Type.STRING },
            catalystRatio: { type: Type.STRING },
            reducerSpec: { type: Type.STRING },
            wetFilmMils: { type: Type.STRING },
            gritProgression: { type: Type.STRING },
            boothTipAndPressure: { type: Type.STRING },
            shopNotes: { type: Type.STRING },
          },
          required: [
            'formulaTitle',
            'baseProduct',
            'catalystRatio',
            'reducerSpec',
            'wetFilmMils',
            'gritProgression',
            'boothTipAndPressure',
            'shopNotes',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return { ok: true as const, modelUsed: 'gemini-4-hydrogen', data: parsed };
  } catch (err) {
    return { ok: false as const, ...classifyGeminiError(err) };
  }
}

export interface VisualizeFinishInput {
  surfaceType: string;
  woodOrColor: string;
  sheen: string;
  hardware: string;
  imageSize: '1K' | '2K' | '4K';
  customDetails?: string;
}

export async function generateFinishPreviewImage(input: VisualizeFinishInput) {
  const ai = getClient();
  const safeSize: '1K' | '2K' | '4K' =
    input.imageSize === '2K' || input.imageSize === '4K' ? input.imageSize : '1K';

  const prompt = `Editorial architectural interior photograph showcasing bespoke wood finishing by a master restoration workshop: ${input.surfaceType} finished in ${input.woodOrColor} with a ${input.sheen} factory HVLP conversion varnish sheen and ${input.hardware} hardware. ${input.customDetails ? input.customDetails + '. ' : ''}Natural directional architectural daylight revealing smooth crisp bevel lines, rich wood surface depth, zero brush marks, Leica 35mm documentary craft photography.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: '4:3',
          imageSize: safeSize,
        },
      },
    });

    let imageUrl: string | null = null;
    let caption = '';

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data && !imageUrl) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        imageUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        caption += part.text;
      }
    }

    if (!imageUrl) {
      return {
        ok: false as const,
        status: 502,
        message: 'The image model returned text without an image. Try adjusting your finish description.',
      };
    }

    return {
      ok: true as const,
      modelUsed: 'gemini-3-pro-image-preview',
      imageSize: safeSize,
      imageUrl,
      caption: caption.trim(),
    };
  } catch (err) {
    return { ok: false as const, ...classifyGeminiError(err) };
  }
}
