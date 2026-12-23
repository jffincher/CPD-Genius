import { GoogleGenAI } from '@google/genai';

const MODEL_ID = 'gemini-helium';
const MAX_TEXT_LENGTH = 5000;
const MAX_FIELD_LENGTH = 2000;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const getErrorStatusAndMessage = (error: unknown): { status: number; message: string } => {
  const fallback = { status: 500, message: 'Failed to communicate with Gemini API.' };
  if (!error || typeof error !== 'object') return fallback;

  const err = error as { status?: unknown; message?: unknown };
  const rawMessage = typeof err.message === 'string' && err.message.trim() ? err.message : fallback.message;

  if (err.status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message: 'The Gemini API request was rejected. Please check GEMINI_API_KEY in your Netlify environment variables.',
    };
  }
  if (err.status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Permission denied by the Gemini API. Please check GEMINI_API_KEY in your Netlify environment variables.',
    };
  }
  if (err.status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API quota exceeded. Please try again later or check your API key tier.',
    };
  }
  if (err.status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'The configured Gemini model was not found.',
    };
  }
  return { status: 500, message: rawMessage };
};

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  let body: { title?: unknown; category?: unknown; type?: unknown; description?: unknown };
  try {
    body = (await req.json()) as {
      title?: unknown;
      category?: unknown;
      type?: unknown;
      description?: unknown;
    };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const { title, category, type, description } = body ?? {};
  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof description !== 'string' ||
    !description.trim()
  ) {
    return jsonResponse({ error: 'Title and description are required to generate a reflection.' }, 400);
  }

  const safeCategory = typeof category === 'string' && category.trim() ? category.trim() : 'Other';
  const safeType = typeof type === 'string' && type.trim() ? type.trim() : 'Course/Workshop';

  if (
    title.length > MAX_FIELD_LENGTH ||
    description.length > MAX_TEXT_LENGTH ||
    safeCategory.length > 100 ||
    safeType.length > 100
  ) {
    return jsonResponse({ error: 'Input fields exceed the maximum allowed length.' }, 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY is not configured in the server environment.' },
      500
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  try {
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      input: `Write a brief, professional first-person reflection statement (approximately 50-80 words) for a CPD log entry.

Activity: ${title.trim()}
Type: ${safeType}
Category: ${safeCategory}
Details: ${description.trim()}

Focus on what might have been learned and how it applies to professional practice. Return only the reflection paragraph without quotation marks or preamble.`,
      store: false,
    });

    const reflection = interaction.output_text?.trim() || '';
    return jsonResponse({ reflection });
  } catch (error) {
    console.error('Gemini generate-reflection error:', error);
    const { status, message } = getErrorStatusAndMessage(error);
    return jsonResponse({ error: message }, status);
  }
};
