-- Cloudflare D1 Schema for Around the Table Editorial Pipeline

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  intro TEXT NOT NULL,
  cuisine TEXT NOT NULL,
  cuisine_slug TEXT NOT NULL,
  country TEXT NOT NULL,
  region TEXT NOT NULL,
  tradition_type TEXT NOT NULL CHECK (tradition_type IN ('Traditional Recipe', 'Modern Adaptation')),
  prep_time_minutes INTEGER NOT NULL,
  cook_time_minutes INTEGER NOT NULL,
  total_time_minutes INTEGER NOT NULL,
  servings INTEGER NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Challenging')),
  meal_categories_json TEXT NOT NULL,
  dietary_tags_json TEXT NOT NULL,
  ingredients_json TEXT NOT NULL,
  instructions_json TEXT NOT NULL,
  cooking_tips_json TEXT NOT NULL,
  substitutions_json TEXT NOT NULL,
  seo_json TEXT NOT NULL,
  image_url TEXT,
  image_alt TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'scheduled', 'published', 'rejected')),
  human_approved INTEGER NOT NULL DEFAULT 0,
  scheduled_publish_utc TEXT,
  time_zone TEXT DEFAULT 'UTC',
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_recipes_status_schedule
  ON recipes (status, scheduled_publish_utc);

CREATE TABLE IF NOT EXISTS publish_logs (
  id TEXT PRIMARY KEY,
  recipe_id TEXT NOT NULL,
  action TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'skipped', 'failed')),
  detail TEXT,
  attempted_at TEXT NOT NULL DEFAULT (datetime('now'))
);
