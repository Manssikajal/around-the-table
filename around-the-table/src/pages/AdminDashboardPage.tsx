import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Layers,
  Plus,
  RotateCcw,
  Save,
  ServerOff,
  Settings,
  Trash2,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { CUISINES } from '../data/cuisines';
import {
  BaseUnit,
  DietaryTag,
  DifficultyLevel,
  Ingredient,
  MealCategory,
  PublicationStatus,
  Recipe,
} from '../types/recipe';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

type AdminTab = 'overview' | 'recipes' | 'editor' | 'calendar' | 'backend';

const STATUS_LABELS: Record<PublicationStatus, string> = {
  published: 'Published',
  scheduled: 'Scheduled',
  pending_review: 'Pending Review',
  draft: 'Draft',
  rejected: 'Rejected',
};

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Madrid',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Asia/Bangkok',
  'Australia/Sydney',
];

function createBlankRecipe(): Recipe {
  const firstCuisine = CUISINES[0];
  return {
    id: `rec-${Date.now()}`,
    slug: '',
    title: '',
    intro: '',
    cuisine: firstCuisine.name,
    cuisineSlug: firstCuisine.slug,
    country: firstCuisine.country,
    region: firstCuisine.region,
    traditionType: 'Modern Adaptation',
    prepTimeMinutes: 15,
    cookTimeMinutes: 25,
    totalTimeMinutes: 40,
    servings: 4,
    difficulty: 'Easy',
    mealCategories: ['Dinner'],
    dietaryTags: [],
    featured: false,
    trending: false,
    imageUrl: '',
    imageAlt: '',
    ingredients: [
      {
        id: `ing-${Date.now()}`,
        name: 'Extra-virgin olive oil',
        quantity: 2,
        unit: 'tbsp',
        isLiquid: true,
        gramsPerTbsp: 13.5,
      },
    ],
    instructions: [
      {
        stepNumber: 1,
        title: 'Prepare aromatics',
        text: 'Warm olive oil in a wide skillet over medium heat.',
      },
    ],
    cookingTips: ['Taste and adjust seasoning right before serving.'],
    substitutions: [],
    seo: {
      metaTitle: '',
      metaDescription: '',
      keywords: [],
    },
    publishing: {
      status: 'draft',
      scheduledDate: '',
      scheduledTime: '09:00',
      timeZone: 'UTC',
      lastUpdatedAt: new Date().toISOString(),
      authorNote: '',
    },
  };
}

export const AdminDashboardPage: React.FC = () => {
  const {
    allRecipes,
    upsertRecipe,
    deleteRecipe,
    resetToStarterDataset,
    adsPreviewEnabled,
    setAdsPreviewEnabled,
    requireHumanApproval,
    setRequireHumanApproval,
    attemptLogs,
    logAttempt,
    newsletterSubscribers,
  } = useRecipes();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusFilter, setStatusFilter] = useState<PublicationStatus | 'all'>('all');
  const [editingRecipe, setEditingRecipe] = useState<Recipe>(createBlankRecipe);
  const [editorMessage, setEditorMessage] = useState<string | null>(null);
  const [backendNotice, setBackendNotice] = useState<string | null>(null);

  const workerEndpoint = import.meta.env.VITE_WORKER_API_URL as string | undefined;
  const backendConnected = Boolean(workerEndpoint);

  const counts = useMemo(() => {
    const map: Record<PublicationStatus, number> = {
      published: 0,
      scheduled: 0,
      pending_review: 0,
      draft: 0,
      rejected: 0,
    };
    allRecipes.forEach((r) => {
      map[r.publishing.status] = (map[r.publishing.status] || 0) + 1;
    });
    return map;
  }, [allRecipes]);

  const filteredRecipes = useMemo(() => {
    if (statusFilter === 'all') return allRecipes;
    return allRecipes.filter((r) => r.publishing.status === statusFilter);
  }, [allRecipes, statusFilter]);

  const calendarItems = useMemo(() => {
    return allRecipes
      .filter((r) => r.publishing.status === 'scheduled' || r.publishing.status === 'published')
      .sort((a, b) => {
        const dA =
          a.publishing.scheduledDate ||
          (a.publishing.publishedAt ? a.publishing.publishedAt.slice(0, 10) : '9999-12-31');
        const dB =
          b.publishing.scheduledDate ||
          (b.publishing.publishedAt ? b.publishing.publishedAt.slice(0, 10) : '9999-12-31');
        return dA.localeCompare(dB);
      });
  }, [allRecipes]);

  const startNewRecipe = () => {
    setEditingRecipe(createBlankRecipe());
    setEditorMessage(null);
    setActiveTab('editor');
  };

  const startEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(JSON.parse(JSON.stringify(recipe)));
    setEditorMessage(null);
    setActiveTab('editor');
  };

  const handleStatusChange = (recipe: Recipe, nextStatus: PublicationStatus) => {
    if (
      requireHumanApproval &&
      (nextStatus === 'scheduled' || nextStatus === 'published') &&
      recipe.publishing.status === 'draft'
    ) {
      setBackendNotice(
        `Human Approval Gate is enabled: "${recipe.title}" must pass Pending Review before moving directly from Draft to ${STATUS_LABELS[nextStatus]}.`
      );
      return;
    }

    const updated: Recipe = {
      ...recipe,
      publishing: {
        ...recipe.publishing,
        status: nextStatus,
        publishedAt:
          nextStatus === 'published'
            ? recipe.publishing.publishedAt || new Date().toISOString()
            : recipe.publishing.publishedAt,
        lastUpdatedAt: new Date().toISOString(),
      },
    };
    upsertRecipe(updated);
    logAttempt({
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      outcome: 'local_edit',
      message: `Updated local browser status to ${STATUS_LABELS[nextStatus]}.`,
    });
    setBackendNotice(null);
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = editingRecipe.title.trim();
    if (!cleanTitle) {
      setEditorMessage('Recipe title is required.');
      return;
    }

    const cleanSlug =
      editingRecipe.slug.trim() ||
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    if (
      requireHumanApproval &&
      editingRecipe.publishing.status === 'scheduled' &&
      (!editingRecipe.publishing.scheduledDate || !editingRecipe.publishing.scheduledTime)
    ) {
      setEditorMessage(
        'Scheduled recipes require both a publication date and time.'
      );
      return;
    }

    const finalRecipe: Recipe = {
      ...editingRecipe,
      title: cleanTitle,
      slug: cleanSlug,
      totalTimeMinutes:
        Number(editingRecipe.prepTimeMinutes) + Number(editingRecipe.cookTimeMinutes),
      seo: {
        ...editingRecipe.seo,
        metaTitle: editingRecipe.seo.metaTitle.trim() || `${cleanTitle} – Around the Table`,
        metaDescription:
          editingRecipe.seo.metaDescription.trim() || editingRecipe.intro.slice(0, 155),
      },
      publishing: {
        ...editingRecipe.publishing,
        publishedAt:
          editingRecipe.publishing.status === 'published'
            ? editingRecipe.publishing.publishedAt || new Date().toISOString()
            : editingRecipe.publishing.publishedAt,
        lastUpdatedAt: new Date().toISOString(),
      },
    };

    upsertRecipe(finalRecipe);
    logAttempt({
      recipeId: finalRecipe.id,
      recipeTitle: finalRecipe.title,
      outcome: 'local_edit',
      message: `Saved "${finalRecipe.title}" (${STATUS_LABELS[finalRecipe.publishing.status]}) to browser localStorage.`,
    });
    setEditorMessage('Saved in local browser state. (Remote Cloudflare D1 backend is not connected.)');
  };

  const handleTestAutomationWorker = () => {
    logAttempt({
      recipeId: 'system',
      recipeTitle: 'Cloudflare Worker Cron Check',
      outcome: 'not_connected',
      message:
        'Automation backend not connected: VITE_WORKER_API_URL is unset. Deploy /worker with D1 and Cron Triggers to enable automated runs.',
    });
    setBackendNotice(
      'Automation backend is not connected. No scheduled publish or AI generation ran. See the Backend Setup tab for Cloudflare Worker + D1 deployment instructions.'
    );
  };

  return (
    <>
      <SeoHead
        title="Editorial Admin – Around the Table"
        description="Editorial workflow, recipe management, scheduling calendar, and Cloudflare Worker architecture."
        canonicalPath="/admin"
        noIndex
      />

      <div className="min-h-[80vh] bg-[#F4F1EA]">
        {/* Honest Backend Status Banner */}
        <div className="border-b border-[#D8D0C0] bg-[#FFFDF8]">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="flex items-start gap-3">
              <ServerOff className="mt-0.5 h-5 w-5 shrink-0 text-[#B66F50]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#292923]">
                  Automation Backend Status:{' '}
                  <span className="text-[#B66F50]">
                    {backendConnected ? 'Configured' : 'Not Connected (Local Preview Mode)'}
                  </span>
                </p>
                <p className="text-xs text-[#57564E]">
                  Changes made here save to your browser&apos;s localStorage. Scheduled dates,
                  Cloudflare Cron Triggers, and Gemini draft generation will not execute
                  automatically until the Cloudflare Worker backend is deployed and linked.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleTestAutomationWorker}
                className="h-10 rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3.5 text-xs font-medium text-[#292923] hover:border-[#45583F] whitespace-nowrap"
              >
                Check Worker Connection
              </button>
              <button
                type="button"
                onClick={startNewRecipe}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#45583F] px-4 text-xs font-medium text-[#FFFDF8] hover:bg-[#374732] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Create Recipe
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Admin workspace sections"
            className="mb-8 flex flex-wrap gap-1.5 rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-1.5"
          >
            {(
              [
                { id: 'overview', label: 'Overview', icon: Layers },
                { id: 'recipes', label: 'Recipe Management', icon: FileText },
                { id: 'editor', label: 'Create / Edit Recipe', icon: Save },
                { id: 'calendar', label: 'Publication Calendar', icon: Calendar },
                { id: 'backend', label: 'Cloudflare Backend Setup', icon: Settings },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#45583F] text-[#FFFDF8]'
                      : 'text-[#57564E] hover:bg-[#F8F5EE] hover:text-[#292923]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {backendNotice && (
            <div
              role="alert"
              className="mb-6 flex items-start justify-between gap-4 rounded-lg border border-[#B66F50]/40 bg-[#FFFDF8] p-4 text-sm text-[#292923]"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B66F50]" aria-hidden="true" />
                <p>{backendNotice}</p>
              </div>
              <button
                type="button"
                onClick={() => setBackendNotice(null)}
                className="text-xs font-semibold text-[#57564E] hover:text-[#292923]"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total Entries', value: allRecipes.length },
                  { label: 'Published', value: counts.published },
                  { label: 'Scheduled', value: counts.scheduled },
                  { label: 'Pending Review', value: counts.pending_review },
                  { label: 'Drafts', value: counts.draft },
                  { label: 'Rejected', value: counts.rejected },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-4"
                  >
                    <p className="text-xs font-medium text-[#626158]">{stat.label}</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#292923] tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Editorial Safety & AdSense Controls */}
                <section className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6">
                  <h2 className="font-serif text-xl font-semibold text-[#292923]">
                    Editorial &amp; Monetization Controls
                  </h2>
                  <div className="mt-5 space-y-5">
                    <label className="flex items-start justify-between gap-4">
                      <div>
                        <span className="block text-sm font-semibold text-[#292923]">
                          Require Human Approval Before Publishing
                        </span>
                        <span className="mt-0.5 block text-xs text-[#57564E]">
                          Safety gate preventing Draft recipes from skipping Pending Review. Never
                          auto-publishes unverified recipes.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={requireHumanApproval}
                        onChange={(e) => setRequireHumanApproval(e.target.checked)}
                        className="mt-1 h-5 w-5 accent-[#45583F]"
                      />
                    </label>

                    <label className="flex items-start justify-between gap-4 border-t border-[#E6DFD1] pt-4">
                      <div>
                        <span className="block text-sm font-semibold text-[#292923]">
                          Preview AdSense Reservation Slots
                        </span>
                        <span className="mt-0.5 block text-xs text-[#57564E]">
                          Shows non-intrusive ad placement boxes on public pages for layout review.
                          Keep off for regular visitors until AdSense approval.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={adsPreviewEnabled}
                        onChange={(e) => setAdsPreviewEnabled(e.target.checked)}
                        className="mt-1 h-5 w-5 accent-[#45583F]"
                      />
                    </label>

                    <div className="flex items-center justify-between border-t border-[#E6DFD1] pt-4">
                      <div>
                        <p className="text-sm font-semibold text-[#292923]">
                          Local Newsletter Preview Subscribers
                        </p>
                        <p className="text-xs text-[#57564E] tabular-nums">
                          {newsletterSubscribers.length} address(es) saved locally in this browser.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          resetToStarterDataset();
                          setBackendNotice('Restored the default 12 published + 3 pipeline recipes.');
                        }}
                        className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#E6DFD1] bg-[#F8F5EE] px-3.5 text-xs font-medium text-[#292923] hover:border-[#B66F50]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset Dataset
                      </button>
                    </div>
                  </div>
                </section>

                {/* Attempt & Activity Log */}
                <section className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6">
                  <h2 className="font-serif text-xl font-semibold text-[#292923]">
                    Editorial &amp; Automation Attempt Log
                  </h2>
                  {attemptLogs.length === 0 ? (
                    <p className="mt-4 text-sm text-[#57564E]">
                      No recent admin actions in this session. Edit a recipe status or check the
                      Worker connection to inspect real attempt logs.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#E6DFD1] text-xs">
                      {attemptLogs.map((log) => (
                        <li key={log.id} className="py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#292923]">{log.recipeTitle}</span>
                            <span
                              className={`font-mono ${
                                log.outcome === 'not_connected'
                                  ? 'text-[#B66F50]'
                                  : 'text-[#45583F]'
                              }`}
                            >
                              {log.outcome === 'not_connected' ? 'NOT_CONNECTED' : 'LOCAL_EDIT'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[#57564E]">{log.message}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* RECIPE MANAGEMENT TAB */}
          {activeTab === 'recipes' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by publication status">
                  {(
                    [
                      ['all', `All (${allRecipes.length})`],
                      ['published', `Published (${counts.published})`],
                      ['scheduled', `Scheduled (${counts.scheduled})`],
                      ['pending_review', `Pending Review (${counts.pending_review})`],
                      ['draft', `Drafts (${counts.draft})`],
                      ['rejected', `Rejected (${counts.rejected})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatusFilter(key)}
                      className={`min-h-[38px] rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                        statusFilter === key
                          ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                          : 'border-[#E6DFD1] bg-[#FFFDF8] text-[#292923] hover:border-[#45583F]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E6DFD1] bg-[#FFFDF8]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E6DFD1] bg-[#F8F5EE] text-xs uppercase tracking-wider text-[#626158]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Recipe</th>
                      <th className="px-4 py-3 font-semibold">Cuisine / Country</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Schedule</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DFD1]">
                    {filteredRecipes.map((recipe) => (
                      <tr key={recipe.id} className="hover:bg-[#F8F5EE]/60">
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-[#292923]">{recipe.title}</div>
                          <div className="font-mono text-xs text-[#626158]">/recipes/{recipe.slug}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#57564E]">
                          {recipe.cuisine} · {recipe.country}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            aria-label={`Publication status for ${recipe.title}`}
                            value={recipe.publishing.status}
                            onChange={(e) =>
                              handleStatusChange(recipe, e.target.value as PublicationStatus)
                            }
                            className="h-9 rounded border border-[#D8D0C0] bg-[#F8F5EE] px-2 text-xs font-medium text-[#292923]"
                          >
                            <option value="draft">Draft</option>
                            <option value="pending_review">Pending Review</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="published">Published</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#57564E] tabular-nums">
                          {recipe.publishing.scheduledDate
                            ? `${recipe.publishing.scheduledDate} ${recipe.publishing.scheduledTime || ''} (${recipe.publishing.timeZone || 'UTC'})`
                            : recipe.publishing.publishedAt
                            ? `Live since ${recipe.publishing.publishedAt.slice(0, 10)}`
                            : 'Unscheduled'}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {recipe.publishing.status === 'published' && (
                              <Link
                                to={`/recipes/${recipe.slug}`}
                                aria-label={`View ${recipe.title}`}
                                className="inline-flex h-9 items-center gap-1 rounded border border-[#E6DFD1] px-2.5 text-xs text-[#45583F] hover:border-[#45583F]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                View
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => startEditRecipe(recipe)}
                              className="h-9 rounded border border-[#E6DFD1] px-3 text-xs font-medium text-[#292923] hover:border-[#45583F]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteRecipe(recipe.id)}
                              aria-label={`Delete ${recipe.title}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#E6DFD1] text-[#B66F50] hover:border-[#B66F50]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CREATE / EDIT RECIPE TAB */}
          {activeTab === 'editor' && (
            <form
              onSubmit={handleSaveEditor}
              className="space-y-8 rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DFD1] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                    {allRecipes.some((r) => r.id === editingRecipe.id)
                      ? `Edit Recipe: ${editingRecipe.title || 'Untitled'}`
                      : 'Create New Recipe'}
                  </h2>
                  <p className="mt-1 text-xs text-[#626158]">
                    Includes editorial metadata, image management, SEO tags, and scheduling fields.
                  </p>
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-[#45583F] px-5 text-sm font-medium text-[#FFFDF8] hover:bg-[#374732]"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Recipe Locally
                </button>
              </div>

              {editorMessage && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-md border border-[#45583F]/30 bg-[#45583F]/10 px-4 py-3 text-sm text-[#292923]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#45583F]" aria-hidden="true" />
                  <span>{editorMessage}</span>
                </div>
              )}

              {/* Basic & Editorial Details */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#292923]">Recipe Title *</label>
                  <input
                    type="text"
                    required
                    value={editingRecipe.title}
                    onChange={(e) =>
                      setEditingRecipe({ ...editingRecipe, title: e.target.value })
                    }
                    placeholder="e.g. Moroccan Chickpea & Preserved Lemon Tagine"
                    className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292923]">
                    SEO URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingRecipe.slug}
                    onChange={(e) =>
                      setEditingRecipe({ ...editingRecipe, slug: e.target.value })
                    }
                    placeholder="auto-generated-from-title"
                    className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 font-mono text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#292923]">
                    Editorial Introduction *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editingRecipe.intro}
                    onChange={(e) =>
                      setEditingRecipe({ ...editingRecipe, intro: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#292923]">Cuisine</label>
                  <select
                    value={editingRecipe.cuisineSlug}
                    onChange={(e) => {
                      const found = CUISINES.find((c) => c.slug === e.target.value);
                      if (found) {
                        setEditingRecipe({
                          ...editingRecipe,
                          cuisine: found.name,
                          cuisineSlug: found.slug,
                          country: found.country,
                          region: found.region,
                        });
                      }
                    }}
                    className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                  >
                    {CUISINES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name} ({c.country})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#292923]">
                    Culinary Classification
                  </label>
                  <select
                    value={editingRecipe.traditionType}
                    onChange={(e) =>
                      setEditingRecipe({
                        ...editingRecipe,
                        traditionType: e.target.value as Recipe['traditionType'],
                      })
                    }
                    className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                  >
                    <option value="Traditional Recipe">Traditional Recipe</option>
                    <option value="Modern Adaptation">Modern Adaptation</option>
                  </select>
                </div>

                <div className="grid grid-cols-4 gap-3 sm:col-span-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">Prep (min)</label>
                    <input
                      type="number"
                      min={1}
                      value={editingRecipe.prepTimeMinutes}
                      onChange={(e) =>
                        setEditingRecipe({
                          ...editingRecipe,
                          prepTimeMinutes: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">Cook (min)</label>
                    <input
                      type="number"
                      min={0}
                      value={editingRecipe.cookTimeMinutes}
                      onChange={(e) =>
                        setEditingRecipe({
                          ...editingRecipe,
                          cookTimeMinutes: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">Servings</label>
                    <input
                      type="number"
                      min={1}
                      value={editingRecipe.servings}
                      onChange={(e) =>
                        setEditingRecipe({ ...editingRecipe, servings: Number(e.target.value) })
                      }
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">Difficulty</label>
                    <select
                      value={editingRecipe.difficulty}
                      onChange={(e) =>
                        setEditingRecipe({
                          ...editingRecipe,
                          difficulty: e.target.value as DifficultyLevel,
                        })
                      }
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Challenging">Challenging</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Dietary & Meal Categories */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#E6DFD1] pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                    Meal Categories
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {(['Breakfast', 'Lunch', 'Dinner', 'Desserts & Baking'] as MealCategory[]).map(
                      (cat) => {
                        const checked = editingRecipe.mealCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setEditingRecipe({
                                ...editingRecipe,
                                mealCategories: checked
                                  ? editingRecipe.mealCategories.filter((c) => c !== cat)
                                  : [...editingRecipe.mealCategories, cat],
                              })
                            }
                            className={`min-h-[38px] rounded-md border px-3 text-xs font-medium ${
                              checked
                                ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                                : 'border-[#E6DFD1] bg-[#F8F5EE] text-[#292923]'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                    Dietary Categories
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {(['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free'] as DietaryTag[]).map(
                      (tag) => {
                        const checked = editingRecipe.dietaryTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              setEditingRecipe({
                                ...editingRecipe,
                                dietaryTags: checked
                                  ? editingRecipe.dietaryTags.filter((t) => t !== tag)
                                  : [...editingRecipe.dietaryTags, tag],
                              })
                            }
                            className={`min-h-[38px] rounded-md border px-3 text-xs font-medium ${
                              checked
                                ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                                : 'border-[#E6DFD1] bg-[#F8F5EE] text-[#292923]'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              {/* Image Management */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#E6DFD1] pt-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <h3 className="font-serif text-xl font-semibold text-[#292923]">
                    Image Management
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">
                      Image Asset Path or Licensed URL
                    </label>
                    <input
                      type="text"
                      value={editingRecipe.imageUrl}
                      onChange={(e) =>
                        setEditingRecipe({ ...editingRecipe, imageUrl: e.target.value })
                      }
                      placeholder="/src/assets/images/..."
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">
                      Descriptive Image Alt Text
                    </label>
                    <input
                      type="text"
                      value={editingRecipe.imageAlt}
                      onChange={(e) =>
                        setEditingRecipe({ ...editingRecipe, imageAlt: e.target.value })
                      }
                      placeholder="Describe the plated dish, tableware, and garnishes accurately"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                    />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <p className="mb-2 text-xs font-semibold text-[#626158]">Image Preview</p>
                  <div className="overflow-hidden rounded-lg border border-[#E6DFD1]">
                    <SafeImage
                      src={editingRecipe.imageUrl}
                      alt={editingRecipe.imageAlt || 'Recipe preview'}
                      fallbackTitle={editingRecipe.title || 'Recipe Photograph'}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Ingredients & Instructions Quick Editor */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#E6DFD1] pt-6 lg:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold text-[#292923]">Ingredients</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingRecipe({
                          ...editingRecipe,
                          ingredients: [
                            ...editingRecipe.ingredients,
                            {
                              id: `ing-${Date.now()}`,
                              name: '',
                              quantity: 100,
                              unit: 'g',
                              gramsPerCup: 140,
                            },
                          ],
                        })
                      }
                      className="text-xs font-semibold text-[#45583F] hover:text-[#B66F50]"
                    >
                      + Add Ingredient
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {editingRecipe.ingredients.map((ing: Ingredient, idx: number) => (
                      <div key={ing.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="number"
                          step="0.25"
                          value={ing.quantity}
                          onChange={(e) => {
                            const next = [...editingRecipe.ingredients];
                            next[idx] = { ...ing, quantity: Number(e.target.value) };
                            setEditingRecipe({ ...editingRecipe, ingredients: next });
                          }}
                          aria-label="Quantity"
                          className="col-span-2 h-10 rounded border border-[#D8D0C0] bg-[#F8F5EE] px-2 text-xs tabular-nums"
                        />
                        <select
                          value={ing.unit}
                          onChange={(e) => {
                            const next = [...editingRecipe.ingredients];
                            next[idx] = { ...ing, unit: e.target.value as BaseUnit };
                            setEditingRecipe({ ...editingRecipe, ingredients: next });
                          }}
                          aria-label="Unit"
                          className="col-span-3 h-10 rounded border border-[#D8D0C0] bg-[#F8F5EE] px-1.5 text-xs"
                        >
                          <option value="g">g</option>
                          <option value="kg">kg</option>
                          <option value="ml">ml</option>
                          <option value="l">l</option>
                          <option value="oz">oz</option>
                          <option value="cup">cup</option>
                          <option value="tbsp">tbsp</option>
                          <option value="tsp">tsp</option>
                          <option value="unit">unit</option>
                        </select>
                        <input
                          type="text"
                          value={ing.name}
                          onChange={(e) => {
                            const next = [...editingRecipe.ingredients];
                            next[idx] = { ...ing, name: e.target.value };
                            setEditingRecipe({ ...editingRecipe, ingredients: next });
                          }}
                          placeholder="Ingredient name"
                          className="col-span-6 h-10 rounded border border-[#D8D0C0] bg-[#F8F5EE] px-2.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingRecipe({
                              ...editingRecipe,
                              ingredients: editingRecipe.ingredients.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Remove ingredient"
                          className="col-span-1 flex h-10 items-center justify-center rounded border border-[#E6DFD1] text-[#B66F50]"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold text-[#292923]">Instructions</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingRecipe({
                          ...editingRecipe,
                          instructions: [
                            ...editingRecipe.instructions,
                            {
                              stepNumber: editingRecipe.instructions.length + 1,
                              title: '',
                              text: '',
                            },
                          ],
                        })
                      }
                      className="text-xs font-semibold text-[#45583F] hover:text-[#B66F50]"
                    >
                      + Add Step
                    </button>
                  </div>
                  <div className="mt-3 space-y-3">
                    {editingRecipe.instructions.map((step, idx) => (
                      <div key={idx} className="rounded border border-[#E6DFD1] bg-[#F8F5EE] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={step.title || ''}
                            onChange={(e) => {
                              const next = [...editingRecipe.instructions];
                              next[idx] = { ...step, title: e.target.value };
                              setEditingRecipe({ ...editingRecipe, instructions: next });
                            }}
                            placeholder={`Step ${step.stepNumber} heading`}
                            className="h-9 flex-1 rounded border border-[#D8D0C0] bg-[#FFFDF8] px-2.5 text-xs font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = editingRecipe.instructions
                                .filter((_, i) => i !== idx)
                                .map((s, i) => ({ ...s, stepNumber: i + 1 }));
                              setEditingRecipe({ ...editingRecipe, instructions: next });
                            }}
                            className="text-xs text-[#B66F50]"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={step.text}
                          onChange={(e) => {
                            const next = [...editingRecipe.instructions];
                            next[idx] = { ...step, text: e.target.value };
                            setEditingRecipe({ ...editingRecipe, instructions: next });
                          }}
                          placeholder="Clear step-by-step instruction..."
                          className="mt-2 w-full rounded border border-[#D8D0C0] bg-[#FFFDF8] p-2 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SEO Metadata & Publishing Schedule */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#E6DFD1] pt-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[#292923]">
                    SEO Information
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">
                      Meta Title ({editingRecipe.seo.metaTitle.length}/60 recommended)
                    </label>
                    <input
                      type="text"
                      value={editingRecipe.seo.metaTitle}
                      onChange={(e) =>
                        setEditingRecipe({
                          ...editingRecipe,
                          seo: { ...editingRecipe.seo, metaTitle: e.target.value },
                        })
                      }
                      className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#292923]">
                      Meta Description ({editingRecipe.seo.metaDescription.length}/160 recommended)
                    </label>
                    <textarea
                      rows={2}
                      value={editingRecipe.seo.metaDescription}
                      onChange={(e) =>
                        setEditingRecipe({
                          ...editingRecipe,
                          seo: { ...editingRecipe.seo, metaDescription: e.target.value },
                        })
                      }
                      className="mt-1.5 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] p-3 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[#292923]">
                    Publishing &amp; Scheduling
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#292923]">
                        Publication Status
                      </label>
                      <select
                        value={editingRecipe.publishing.status}
                        onChange={(e) =>
                          setEditingRecipe({
                            ...editingRecipe,
                            publishing: {
                              ...editingRecipe.publishing,
                              status: e.target.value as PublicationStatus,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                      >
                        <option value="draft">Draft</option>
                        <option value="pending_review">Pending Review</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="published">Published</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#292923]">
                        Time Zone
                      </label>
                      <select
                        value={editingRecipe.publishing.timeZone || 'UTC'}
                        onChange={(e) =>
                          setEditingRecipe({
                            ...editingRecipe,
                            publishing: {
                              ...editingRecipe.publishing,
                              timeZone: e.target.value,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#292923]">
                        Scheduled Publication Date
                      </label>
                      <input
                        type="date"
                        value={editingRecipe.publishing.scheduledDate || ''}
                        onChange={(e) =>
                          setEditingRecipe({
                            ...editingRecipe,
                            publishing: {
                              ...editingRecipe.publishing,
                              scheduledDate: e.target.value,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#292923]">
                        Scheduled Publication Time
                      </label>
                      <input
                        type="time"
                        value={editingRecipe.publishing.scheduledTime || ''}
                        onChange={(e) =>
                          setEditingRecipe({
                            ...editingRecipe,
                            publishing: {
                              ...editingRecipe.publishing,
                              scheduledTime: e.target.value,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* PUBLICATION CALENDAR TAB */}
          {activeTab === 'calendar' && (
            <div className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6">
              <div className="border-b border-[#E6DFD1] pb-4">
                <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                  Editorial Publication Calendar
                </h2>
                <p className="mt-1 text-xs text-[#57564E]">
                  Chronological view of published issues and upcoming scheduled slots. Note:
                  Scheduled entries remain queued locally until connected to Cloudflare Cron
                  Triggers.
                </p>
              </div>

              <div className="mt-6 divide-y divide-[#E6DFD1]">
                {calendarItems.map((item) => {
                  const dateLabel =
                    item.publishing.scheduledDate ||
                    (item.publishing.publishedAt ? item.publishing.publishedAt.slice(0, 10) : 'TBD');
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-4">
                        <div className="min-w-[110px] rounded border border-[#E6DFD1] bg-[#F8F5EE] px-3 py-2 text-center font-mono text-xs text-[#292923] tabular-nums">
                          <div>{dateLabel}</div>
                          {item.publishing.scheduledTime && (
                            <div className="mt-0.5 text-[11px] text-[#626158]">
                              {item.publishing.scheduledTime} {item.publishing.timeZone || 'UTC'}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#B66F50]">
                            {STATUS_LABELS[item.publishing.status]} · {item.cuisine}
                          </p>
                          <h3 className="font-serif text-lg font-semibold text-[#292923]">
                            {item.title}
                          </h3>
                          {item.publishing.authorNote && (
                            <p className="mt-0.5 text-xs text-[#57564E]">
                              {item.publishing.authorNote}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => startEditRecipe(item)}
                        className="h-9 self-start rounded-md border border-[#E6DFD1] bg-[#F8F5EE] px-3.5 text-xs font-medium text-[#292923] hover:border-[#45583F] sm:self-center"
                      >
                        Edit Schedule
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CLOUDFLARE BACKEND ARCHITECTURE TAB */}
          {activeTab === 'backend' && (
            <div className="space-y-6 rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6 sm:p-8">
              <div className="border-b border-[#E6DFD1] pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B66F50]">
                  Separated Automation Blueprint
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#292923]">
                  Cloudflare Workers + D1 + Cron Triggers Architecture
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#57564E]">
                  The public Around the Table frontend runs as a fast static site on Cloudflare
                  Pages with zero API keys or private credentials. Automated drafting and scheduled
                  publishing live in the separate <code className="font-mono text-xs">/worker</code>{' '}
                  package included in this repository.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-lg border border-[#E6DFD1] bg-[#F8F5EE] p-5">
                  <h3 className="font-serif text-lg font-semibold text-[#292923]">
                    1. Required Backend Secrets &amp; Bindings
                  </h3>
                  <ul className="mt-3 space-y-2 font-mono text-xs text-[#292923]">
                    <li>GEMINI_API_KEY=&quot;...&quot; (Cloudflare Worker Secret)</li>
                    <li>ADMIN_API_TOKEN=&quot;...&quot; (Bearer auth for admin mutations)</li>
                    <li>REQUIRE_HUMAN_APPROVAL=&quot;true&quot; (Safety gate)</li>
                    <li>DB (Cloudflare D1 binding in wrangler.toml)</li>
                  </ul>
                  <p className="mt-3 text-xs text-[#57564E]">
                    Never place <code className="font-mono">GEMINI_API_KEY</code> in{' '}
                    <code className="font-mono">VITE_*</code> frontend environment variables.
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6DFD1] bg-[#F8F5EE] p-5">
                  <h3 className="font-serif text-lg font-semibold text-[#292923]">
                    2. Safe Automated Pipeline Steps
                  </h3>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#57564E]">
                    <li>Worker calls Gemini API server-side to draft structured recipe JSON.</li>
                    <li>Validates required fields (title, ingredients, steps, cuisine, SEO).</li>
                    <li>
                      Saves to D1 as <code className="font-mono">pending_review</code> when{' '}
                      <code className="font-mono">REQUIRE_HUMAN_APPROVAL=true</code>.
                    </li>
                    <li>
                      Cron Trigger runs hourly, publishing only{' '}
                      <code className="font-mono">scheduled</code> rows whose UTC timestamp has
                      passed and logging attempts in <code className="font-mono">publish_logs</code>.
                    </li>
                  </ol>
                </div>
              </div>

              <div className="rounded-lg border border-[#E6DFD1] bg-[#292923] p-5 text-[#F8F5EE]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E6DFD1]">
                  CLI Setup Commands (Included in /worker)
                </p>
                <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed">
{`cd worker
npx wrangler d1 create around-the-table-db
npx wrangler d1 execute around-the-table-db --file=./schema.sql
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put ADMIN_API_TOKEN
npx wrangler deploy`}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
