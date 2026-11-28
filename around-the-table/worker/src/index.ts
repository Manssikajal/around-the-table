/**
 * Reference Cloudflare Worker for Around the Table Automated Publishing Pipeline.
 *
 * Deployment targets: Cloudflare Workers + Cloudflare D1 + Cron Triggers.
 * Secrets (configured via `wrangler secret put`):
 *   - GEMINI_API_KEY
 *   - ADMIN_API_TOKEN
 */

export interface Env {
  DB: D1DatabaseMinimal;
  GEMINI_API_KEY: string;
  ADMIN_API_TOKEN: string;
  REQUIRE_HUMAN_APPROVAL: string;
  ALLOWED_ORIGIN: string;
}

interface D1DatabaseMinimal {
  prepare(query: string): {
    bind(...values: unknown[]): {
      all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
      first<T = Record<string, unknown>>(): Promise<T | null>;
      run(): Promise<{ success: boolean }>;
    };
  };
}

interface DraftPayload {
  title: string;
  slug: string;
  intro: string;
  cuisine: string;
  country: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  ingredients: Array<{ name: string; quantity: number; unit: string }>;
  instructions: Array<{ stepNumber: number; title: string; text: string }>;
  seo: { metaTitle: string; metaDescription: string; keywords: string[] };
}

function validateRecipeDraft(data: Partial<DraftPayload>): string[] {
  const errors: string[] = [];
  if (!data.title || data.title.trim().length < 4) errors.push('Missing or short title');
  if (!data.slug || !/^[a-z0-9-]+$/.test(data.slug)) errors.push('Invalid slug format');
  if (!data.intro || data.intro.trim().length < 20) errors.push('Missing editorial intro');
  if (!data.cuisine || !data.country) errors.push('Missing cuisine or country');
  if (!Array.isArray(data.ingredients) || data.ingredients.length < 2) {
    errors.push('At least 2 ingredients required');
  }
  if (!Array.isArray(data.instructions) || data.instructions.length < 2) {
    errors.push('At least 2 instruction steps required');
  }
  if (!data.seo?.metaTitle || !data.seo?.metaDescription) {
    errors.push('Missing SEO metadata');
  }
  return errors;
}

async function generateGeminiDraft(apiKey: string, cuisine: string, topic: string): Promise<DraftPayload> {
  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Create an original home-cookable ${cuisine} recipe draft on the theme "${topic}". Do not fabricate historical claims or claim personal testing. Return strict JSON matching fields: title, slug, intro, cuisine, country, prepTimeMinutes, cookTimeMinutes, servings, ingredients, instructions, seo.`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API request failed with status ${response.status}`);
  }

  const json = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API returned empty content');
  }
  return JSON.parse(rawText) as DraftPayload;
}

async function publishDueScheduledRecipes(env: Env): Promise<void> {
  const nowIso = new Date().toISOString();
  const requireApproval = env.REQUIRE_HUMAN_APPROVAL !== 'false';

  const due = await env.DB.prepare(
    `SELECT id, title, human_approved, scheduled_publish_utc
     FROM recipes
     WHERE status = 'scheduled' AND scheduled_publish_utc IS NOT NULL AND scheduled_publish_utc <= ?`
  )
    .bind(nowIso)
    .all<{ id: string; title: string; human_approved: number; scheduled_publish_utc: string }>();

  for (const row of due.results) {
    if (requireApproval && row.human_approved !== 1) {
      await env.DB.prepare(
        `INSERT INTO publish_logs (id, recipe_id, action, status, detail) VALUES (?, ?, 'cron_publish', 'skipped', ?)`
      )
        .bind(crypto.randomUUID(), row.id, 'Skipped: human_approved flag is not set.')
        .run();
      continue;
    }

    try {
      await env.DB.prepare(
        `UPDATE recipes SET status = 'published', published_at = ?, updated_at = ? WHERE id = ?`
      )
        .bind(nowIso, nowIso, row.id)
        .run();

      await env.DB.prepare(
        `INSERT INTO publish_logs (id, recipe_id, action, status, detail) VALUES (?, ?, 'cron_publish', 'success', ?)`
      )
        .bind(crypto.randomUUID(), row.id, `Published ${row.title} on schedule (${row.scheduled_publish_utc}).`)
        .run();
    } catch (err) {
      await env.DB.prepare(
        `INSERT INTO publish_logs (id, recipe_id, action, status, detail) VALUES (?, ?, 'cron_publish', 'failed', ?)`
      )
        .bind(crypto.randomUUID(), row.id, err instanceof Error ? err.message : 'Unknown error')
        .run();
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    };

    if (url.pathname === '/api/health') {
      return new Response(JSON.stringify({ ok: true, requireHumanApproval: env.REQUIRE_HUMAN_APPROVAL !== 'false' }), { headers });
    }

    if (url.pathname === '/api/admin/generate-draft' && request.method === 'POST') {
      const auth = request.headers.get('Authorization');
      if (!env.ADMIN_API_TOKEN || auth !== `Bearer ${env.ADMIN_API_TOKEN}`) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
      }

      const body = (await request.json()) as { cuisine?: string; topic?: string };
      const draft = await generateGeminiDraft(
        env.GEMINI_API_KEY,
        body.cuisine || 'Italian',
        body.topic || 'Seasonal weeknight dinner'
      );

      const validationErrors = validateRecipeDraft(draft);
      if (validationErrors.length > 0) {
        return new Response(JSON.stringify({ error: 'Validation failed', details: validationErrors }), {
          status: 422,
          headers,
        });
      }

      const initialStatus = env.REQUIRE_HUMAN_APPROVAL === 'false' ? 'draft' : 'pending_review';
      const id = `rec-${crypto.randomUUID()}`;

      await env.DB.prepare(
        `INSERT INTO recipes (id, slug, title, intro, cuisine, cuisine_slug, country, region, tradition_type, prep_time_minutes, cook_time_minutes, total_time_minutes, servings, difficulty, meal_categories_json, dietary_tags_json, ingredients_json, instructions_json, cooking_tips_json, substitutions_json, seo_json, status, human_approved)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Modern Adaptation', ?, ?, ?, ?, 'Medium', '["Dinner"]', '[]', ?, ?, '[]', '[]', ?, ?, 0)`
      )
        .bind(
          id,
          draft.slug,
          draft.title,
          draft.intro,
          draft.cuisine,
          draft.cuisine.toLowerCase().replace(/\s+/g, '-'),
          draft.country,
          'Global',
          draft.prepTimeMinutes,
          draft.cookTimeMinutes,
          draft.prepTimeMinutes + draft.cookTimeMinutes,
          draft.servings,
          JSON.stringify(draft.ingredients),
          JSON.stringify(draft.instructions),
          JSON.stringify(draft.seo),
          initialStatus
        )
        .run();

      return new Response(JSON.stringify({ ok: true, id, status: initialStatus }), { status: 201, headers });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers });
  },

  async scheduled(_event: unknown, env: Env): Promise<void> {
    await publishDueScheduledRecipes(env);
  },
};
