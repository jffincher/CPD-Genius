import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_ID = 'gemini-helium';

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

const MAX_TEXT_LENGTH = 5000;
const MAX_FIELD_LENGTH = 2000;

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

const getErrorStatusAndMessage = (error: unknown): { status: number; message: string } => {
  const fallback = { status: 500, message: 'Failed to communicate with Gemini API.' };
  if (!error || typeof error !== 'object') return fallback;

  const err = error as { status?: unknown; message?: unknown; code?: unknown };
  const rawMessage = typeof err.message === 'string' && err.message.trim() ? err.message : fallback.message;

  if (err.status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message: 'The Gemini API request was rejected. Please check your API key in Settings > Secrets.',
    };
  }
  if (err.status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Permission denied by the Gemini API. Please check your API key in Settings > Secrets.',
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

const startServer = async () => {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/gemini/parse-activity', async (req, res) => {
    const rawText = req.body?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      res.status(400).json({ error: 'Please provide an activity description to parse.' });
      return;
    }
    if (rawText.length > MAX_TEXT_LENGTH) {
      res.status(400).json({ error: `Activity description must be ${MAX_TEXT_LENGTH} characters or fewer.` });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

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
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(jsonText);
      res.json(parsed);
    } catch (error) {
      console.error('Gemini parse-activity error:', error);
      const { status, message } = getErrorStatusAndMessage(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/gemini/generate-reflection', async (req, res) => {
    const { title, category, type, description } = req.body ?? {};
    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      res.status(400).json({ error: 'Title and description are required to generate a reflection.' });
      return;
    }

    const safeCategory = typeof category === 'string' && category.trim() ? category.trim() : 'Other';
    const safeType = typeof type === 'string' && type.trim() ? type.trim() : 'Course/Workshop';

    if (
      title.length > MAX_FIELD_LENGTH ||
      description.length > MAX_TEXT_LENGTH ||
      safeCategory.length > 100 ||
      safeType.length > 100
    ) {
      res.status(400).json({ error: 'Input fields exceed the maximum allowed length.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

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
      res.json({ reflection });
    } catch (error) {
      console.error('Gemini generate-reflection error:', error);
      const { status, message } = getErrorStatusAndMessage(error);
      res.status(status).json({ error: message });
    }
  });

  app.all(/^\/api\/.*/, (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CPD Genius server running on http://localhost:${port}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
