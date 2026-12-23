import { GoogleGenAI } from '@google/genai';

const MODEL_ID = 'gemini-helium';
const MAX_TEXT_LENGTH = 5000;

const CATEGORIES = [
  'Technical Skill',
  'Soft Skill',
  'Leadership',
  'Ethics & Compliance',
  'Mentoring',
  'Other',
];

const ACTIVITY_TYPES = [
  'Course/Workshop',
  'Reading',
  'Conference',
  'Project Work',
  'Volunteering',
  'Webinar',
];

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

  let body: { text?: unknown };
  try {
    body = (await req.json()) as { text?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const rawText = body?.text;
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return jsonResponse({ error: 'Please provide an activity description to parse.' }, 400);
  }
  if (rawText.length > MAX_TEXT_LENGTH) {
    return jsonResponse({ error: `Activity description must be ${MAX_TEXT_LENGTH} characters or fewer.` }, 400);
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

  const today = new Date().toISOString().split('T')[0];

  try {
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      input: `Extract CPD activity details from this text: "${rawText.trim()}".
Infer the best fitting Category and ActivityType from the allowed enum values.
Convert duration to minutes. Use today's date (${today}) if not specified.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            date: { type: 'string', description: 'YYYY-MM-DD format' },
            durationMinutes: { type: 'integer' },
            category: { type: 'string', enum: CATEGORIES },
            type: { type: 'string', enum: ACTIVITY_TYPES },
            description: { type: 'string' },
          },
          required: ['title', 'durationMinutes', 'category', 'type'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      return jsonResponse({ error: 'Gemini returned an empty response.' }, 502);
    }

    return jsonResponse(JSON.parse(jsonText));
  } catch (error) {
    console.error('Gemini parse-activity error:', error);
    const { status, message } = getErrorStatusAndMessage(error);
    return jsonResponse({ error: message }, status);
  }
};
