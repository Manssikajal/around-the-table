import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  Bookmark,
  Check,
  Minus,
  Plus,
  Printer,
  Share2,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { MeasurementMode } from '../types/recipe';
import { formatIngredient } from '../utils/measurements';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { RecipeCard } from '../components/RecipeCard';
import { AdSlot } from '../components/AdSlot';
import { SeoHead } from '../components/SeoHead';

export const RecipeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { publishedRecipes, isFavourite, toggleFavourite } = useRecipes();

  const recipe = useMemo(
    () => publishedRecipes.find((r) => r.slug === slug),
    [publishedRecipes, slug]
  );

  const [targetServings, setTargetServings] = useState<number | null>(null);
  const [measurementMode, setMeasurementMode] = useState<MeasurementMode>('original');
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  if (!recipe) {
    return (
      <>
        <SeoHead
          title="Recipe Not Found – Around the Table"
          description="The requested recipe could not be found."
          canonicalPath={`/recipes/${slug || ''}`}
          noIndex
        />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl font-semibold text-[#292923]">
            Recipe Not Found
          </h1>
          <p className="mt-3 text-sm text-[#57564E]">
            This recipe may have moved or is not currently published. Browse our full international
            archive to discover similar dishes.
          </p>
          <Link
            to="/recipes"
            className="mt-6 inline-flex h-11 items-center rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8]"
          >
            Browse All Recipes
          </Link>
        </div>
      </>
    );
  }

  const activeServings = targetServings ?? recipe.servings;
  const scaleFactor = activeServings / recipe.servings;
  const saved = isFavourite(recipe.id);

  const relatedRecipes = useMemo(() => {
    const sameCuisine = publishedRecipes.filter(
      (r) => r.id !== recipe.id && r.cuisineSlug === recipe.cuisineSlug
    );
    const others = publishedRecipes.filter(
      (r) => r.id !== recipe.id && r.cuisineSlug !== recipe.cuisineSlug
    );
    return [...sameCuisine, ...others].slice(0, 3);
  }, [publishedRecipes, recipe]);

  const groupedIngredients = useMemo(() => {
    const groups: Array<{ groupName: string; items: typeof recipe.ingredients }> = [];
    recipe.ingredients.forEach((ing) => {
      const label = ing.group || 'Ingredients';
      const existing = groups.find((g) => g.groupName === label);
      if (existing) {
        existing.items.push(ing);
      } else {
        groups.push({ groupName: label, items: [ing] });
      }
    });
    return groups;
  }, [recipe]);

  const handleToggleStep = (stepNumber: number) => {
    setCheckedSteps((prev) =>
      prev.includes(stepNumber)
        ? prev.filter((s) => s !== stepNumber)
        : [...prev, stepNumber]
    );
  };

  const handleToggleIngredient = (id: string) => {
    setCheckedIngredients((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: recipe.title,
          text: recipe.intro,
          url: shareUrl,
        });
        setShareFeedback('Shared');
        setTimeout(() => setShareFeedback(null), 2500);
        return;
      } catch {
        // User cancelled or native share unsupported; fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback('Link copied');
      setTimeout(() => setShareFeedback(null), 2500);
    } catch {
      setShareFeedback('Copy URL from address bar');
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const recipeJsonLd: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: recipe.cuisine,
          item: `${origin}/cuisines/${recipe.cuisineSlug}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: recipe.title,
          item: `${origin}/recipes/${recipe.slug}`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Recipe',
      name: recipe.title,
      description: recipe.intro,
      image: recipe.imageUrl ? [`${origin}${recipe.imageUrl}`] : undefined,
      author: {
        '@type': 'Organization',
        name: 'Around the Table Editorial Kitchen',
      },
      datePublished: recipe.publishing.publishedAt || recipe.publishing.lastUpdatedAt,
      dateModified: recipe.publishing.lastUpdatedAt,
      prepTime: `PT${recipe.prepTimeMinutes}M`,
      cookTime: `PT${recipe.cookTimeMinutes}M`,
      totalTime: `PT${recipe.totalTimeMinutes}M`,
      recipeYield: `${recipe.servings} servings`,
      recipeCuisine: recipe.cuisine,
      recipeCategory: recipe.mealCategories.join(', '),
      keywords: recipe.seo.keywords.join(', '),
      recipeIngredient: recipe.ingredients.map((ing) => {
        const formatted = formatIngredient(ing, 1, 'original');
        return `${formatted.amountText} ${formatted.unitText} ${ing.name}`.trim();
      }),
      recipeInstructions: recipe.instructions.map((step) => ({
        '@type': 'HowToStep',
        name: step.title || `Step ${step.stepNumber}`,
        text: step.text,
      })),
      ...(recipe.nutritionEstimate
        ? {
            nutrition: {
              '@type': 'NutritionInformation',
              calories: `${recipe.nutritionEstimate.calories} calories`,
              proteinContent: `${recipe.nutritionEstimate.proteinGrams} g`,
              carbohydrateContent: `${recipe.nutritionEstimate.carbsGrams} g`,
              fatContent: `${recipe.nutritionEstimate.fatGrams} g`,
              fiberContent: `${recipe.nutritionEstimate.fiberGrams} g`,
            },
          }
        : {}),
    },
  ];

  return (
    <>
      <SeoHead
        title={recipe.seo.metaTitle || `${recipe.title} – Around the Table`}
        description={recipe.seo.metaDescription || recipe.intro}
        canonicalPath={`/recipes/${recipe.slug}`}
        ogType="article"
        imageUrl={recipe.imageUrl}
        jsonLd={recipeJsonLd}
      />

      <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Cuisines', to: '/cuisines' },
            { label: recipe.cuisine, to: `/cuisines/${recipe.cuisineSlug}` },
            { label: recipe.title },
          ]}
        />

        {/* Editorial Recipe Header */}
        <header className="border-b border-[#E6DFD1] pb-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#B66F50]">
            <Link
              to={`/cuisines/${recipe.cuisineSlug}`}
              className="hover:text-[#45583F] transition-colors"
            >
              {recipe.cuisine} Cuisine
            </Link>
            <span aria-hidden="true">·</span>
            <span>{recipe.country}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#45583F]">{recipe.traditionType}</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#292923] sm:text-5xl">
            {recipe.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#57564E] sm:text-lg">
            {recipe.intro}
          </p>

          {/* Action Toolbar */}
          <div className="no-print mt-6 flex flex-wrap items-center gap-2.5">
            <a
              href="#recipe-card-section"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#45583F] px-4 text-xs font-medium text-[#FFFDF8] transition-colors hover:bg-[#374732] whitespace-nowrap shrink-0"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              Jump to Recipe
            </a>
            <button
              type="button"
              onClick={() => toggleFavourite(recipe.id)}
              aria-pressed={saved}
              className={`inline-flex h-10 items-center gap-2 rounded-md border px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                saved
                  ? 'border-[#45583F] bg-[#45583F]/10 text-[#45583F]'
                  : 'border-[#E6DFD1] bg-[#FFFDF8] text-[#292923] hover:border-[#45583F]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-[#45583F]' : ''}`} aria-hidden="true" />
              {saved ? 'Saved to Favourites' : 'Save Favourite'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E6DFD1] bg-[#FFFDF8] px-4 text-xs font-medium text-[#292923] transition-colors hover:border-[#45583F] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print Recipe
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E6DFD1] bg-[#FFFDF8] px-4 text-xs font-medium text-[#292923] transition-colors hover:border-[#45583F] whitespace-nowrap shrink-0"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {shareFeedback || 'Share'}
            </button>
          </div>
        </header>

        {/* Main Dish Photograph */}
        <figure className="mt-8 overflow-hidden rounded-lg border border-[#E6DFD1] bg-[#F1ECE0]">
          <SafeImage
            src={recipe.imageUrl}
            alt={recipe.imageAlt}
            eager
            fallbackTitle={recipe.title}
            className="aspect-[4/3] w-full object-cover max-h-[560px]"
          />
          <figcaption className="border-t border-[#E6DFD1] bg-[#FFFDF8] px-4 py-2.5 text-xs italic text-[#626158]">
            {recipe.imageAlt}
          </figcaption>
        </figure>

        {/* Quick Reference Facts Strip */}
        <section
          aria-label="Recipe timing and overview"
          className="mt-8 grid grid-cols-2 divide-y divide-[#E6DFD1] rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] sm:grid-cols-5 sm:divide-x sm:divide-y-0"
        >
          <div className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#626158]">
              Prep Time
            </p>
            <p className="mt-1 text-base font-semibold text-[#292923] tabular-nums">
              {recipe.prepTimeMinutes} min
            </p>
          </div>
          <div className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#626158]">
              Cook Time
            </p>
            <p className="mt-1 text-base font-semibold text-[#292923] tabular-nums">
              {recipe.cookTimeMinutes} min
            </p>
          </div>
          <div className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#626158]">
              Total Time
            </p>
            <p className="mt-1 text-base font-semibold text-[#292923] tabular-nums">
              {recipe.totalTimeMinutes} min
            </p>
          </div>
          <div className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#626158]">
              Servings
            </p>
            <p className="mt-1 text-base font-semibold text-[#292923] tabular-nums">
              {activeServings} {activeServings === 1 ? 'serving' : 'servings'}
            </p>
          </div>
          <div className="col-span-2 p-4 sm:col-span-1">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#626158]">
              Difficulty
            </p>
            <p className="mt-1 text-base font-semibold text-[#292923]">{recipe.difficulty}</p>
          </div>
        </section>

        {/* Dietary & Category Summary */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#626158]">
          <span>
            <strong className="font-semibold text-[#292923]">Meal:</strong>{' '}
            {recipe.mealCategories.join(', ')}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold text-[#292923]">Dietary:</strong>{' '}
            {recipe.dietaryTags.length > 0
              ? recipe.dietaryTags.join(', ')
              : 'Standard (see substitutions for adaptations)'}
          </span>
        </div>

        {/* Interactive Recipe Workspace: Scaling + Unit Conversions + Ingredients & Instructions */}
        <section
          id="recipe-card-section"
          className="mt-10 rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-5 sm:p-8"
        >
          {/* Interactive Controls Bar */}
          <div className="no-print flex flex-col justify-between gap-5 border-b border-[#E6DFD1] pb-6 lg:flex-row lg:items-center">
            {/* Serving Adjuster */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                Adjust Servings
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-md border border-[#D8D0C0] bg-[#F8F5EE]">
                  <button
                    type="button"
                    onClick={() => setTargetServings(Math.max(1, activeServings - 1))}
                    aria-label="Decrease servings"
                    className="flex h-10 w-10 items-center justify-center text-[#292923] hover:text-[#45583F]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3rem] text-center text-sm font-semibold text-[#292923] tabular-nums">
                    {activeServings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTargetServings(Math.min(32, activeServings + 1))}
                    aria-label="Increase servings"
                    className="flex h-10 w-10 items-center justify-center text-[#292923] hover:text-[#45583F]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {[0.5, 1, 2, 3].map((mult) => {
                  const presetValue = Math.max(1, Math.round(recipe.servings * mult));
                  const isActive = activeServings === presetValue;
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setTargetServings(presetValue)}
                      className={`h-10 rounded-md border px-3 text-xs font-medium transition-colors tabular-nums ${
                        isActive
                          ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                          : 'border-[#E6DFD1] bg-[#F8F5EE] text-[#292923] hover:border-[#45583F]'
                      }`}
                    >
                      {mult}×
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Measurement Conversion Selector */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                Measurement Units
              </p>
              <div
                role="group"
                aria-label="Measurement conversion mode"
                className="mt-2 flex flex-wrap gap-1.5 rounded-md border border-[#E6DFD1] bg-[#F8F5EE] p-1"
              >
                {(
                  [
                    { id: 'original', label: 'Original' },
                    { id: 'metric', label: 'Metric (g/kg · ml/L)' },
                    { id: 'cups', label: 'Cups & Tbsp' },
                    { id: 'oz', label: 'Ounces (oz)' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMeasurementMode(option.id)}
                    aria-pressed={measurementMode === option.id}
                    className={`min-h-[36px] rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      measurementMode === option.id
                        ? 'bg-[#FFFDF8] text-[#45583F] shadow-sm'
                        : 'text-[#57564E] hover:text-[#292923]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs text-[#626158]">
            Unit note: Volume-to-weight conversions are calculated per ingredient using individual
            ingredient densities (for example, flour at 125 g/cup vs. butter at 227 g/cup) rather
            than a universal multiplier.
          </p>

          {/* Ingredients & Method Grid */}
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Ingredients Column */}
            <div className="lg:col-span-5">
              <h2 className="font-serif text-2xl font-semibold text-[#292923]">Ingredients</h2>
              <div className="mt-4 space-y-6">
                {groupedIngredients.map((group) => (
                  <div key={group.groupName}>
                    {groupedIngredients.length > 1 && (
                      <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#B66F50]">
                        {group.groupName}
                      </h3>
                    )}
                    <ul className="divide-y divide-[#E6DFD1]/70">
                      {group.items.map((ing) => {
                        const formatted = formatIngredient(ing, scaleFactor, measurementMode);
                        const checked = checkedIngredients.includes(ing.id);
                        return (
                          <li key={ing.id} className="py-2.5">
                            <button
                              type="button"
                              onClick={() => handleToggleIngredient(ing.id)}
                              className="flex w-full items-start gap-3 text-left"
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                  checked
                                    ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                                    : 'border-[#C9C1B0] bg-[#F8F5EE]'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5" />}
                              </span>
                              <span
                                className={`text-[15px] leading-snug ${
                                  checked ? 'text-[#8B877C] line-through' : 'text-[#292923]'
                                }`}
                              >
                                <strong className="font-semibold tabular-nums">
                                  {formatted.amountText}
                                  {formatted.unitText ? ` ${formatted.unitText}` : ''}
                                </strong>{' '}
                                {ing.name}
                                {formatted.conversionNote && (
                                  <span className="ml-1.5 text-xs text-[#626158]">
                                    ({formatted.conversionNote})
                                  </span>
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructions Column */}
            <div className="lg:col-span-7">
              <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                Cooking Instructions
              </h2>
              <ol className="mt-4 space-y-6">
                {recipe.instructions.map((step) => {
                  const done = checkedSteps.includes(step.stepNumber);
                  return (
                    <li
                      key={step.stepNumber}
                      className={`rounded-lg border p-4 transition-colors ${
                        done
                          ? 'border-[#E6DFD1] bg-[#F8F5EE]/70 text-[#747268]'
                          : 'border-[#E6DFD1] bg-[#F8F5EE]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-serif text-lg font-semibold text-[#B66F50] tabular-nums">
                            {String(step.stepNumber).padStart(2, '0')}.
                          </span>
                          {step.title && (
                            <h3 className="font-serif text-lg font-semibold text-[#292923]">
                              {step.title}
                            </h3>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleStep(step.stepNumber)}
                          aria-pressed={done}
                          aria-label={`Mark step ${step.stepNumber} as ${done ? 'incomplete' : 'complete'}`}
                          className={`no-print flex h-8 shrink-0 items-center gap-1 rounded border px-2.5 text-xs font-medium transition-colors ${
                            done
                              ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                              : 'border-[#D8D0C0] bg-[#FFFDF8] text-[#57564E] hover:border-[#45583F]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{done ? 'Done' : 'Check'}</span>
                        </button>
                      </div>
                      <p className="mt-2 text-[15px] leading-relaxed">{step.text}</p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* Cooking Tips, Substitutions & Nutrition Estimate */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#292923]">Cooking Tips</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#57564E]">
              {recipe.cookingTips.map((tip, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="font-semibold text-[#45583F]">·</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#292923]">
              Ingredient Substitutions
            </h2>
            <dl className="mt-4 divide-y divide-[#E6DFD1] text-sm">
              {recipe.substitutions.map((sub, idx) => (
                <div key={idx} className="py-2.5 first:pt-0 last:pb-0">
                  <dt className="font-semibold text-[#292923]">{sub.original}</dt>
                  <dd className="mt-0.5 text-[#57564E]">Swap with: {sub.substitute}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {recipe.nutritionEstimate && (
          <section className="mt-6 rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-[#292923]">
                Estimated Nutrition per Serving
              </h2>
              <p className="text-xs text-[#626158]">{recipe.nutritionEstimate.note}</p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[
                { label: 'Calories', value: `${recipe.nutritionEstimate.calories} kcal` },
                { label: 'Protein', value: `${recipe.nutritionEstimate.proteinGrams} g` },
                { label: 'Carbohydrates', value: `${recipe.nutritionEstimate.carbsGrams} g` },
                { label: 'Fat', value: `${recipe.nutritionEstimate.fatGrams} g` },
                { label: 'Fiber', value: `${recipe.nutritionEstimate.fiberGrams} g` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-md border border-[#E6DFD1] bg-[#F8F5EE] p-3">
                  <p className="text-xs text-[#626158]">{stat.label}</p>
                  <p className="mt-1 text-base font-semibold text-[#292923] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* AdSense Slot placed cleanly outside recipe instructions and interactive controls */}
        <AdSlot
          slotId="recipe-below-content"
          placementLabel="Post-Recipe Editorial Slot"
          format="in-article"
        />

        {/* Related Recipes */}
        {relatedRecipes.length > 0 && (
          <section className="no-print mt-12 border-t border-[#E6DFD1] pt-10">
            <h2 className="font-serif text-3xl font-semibold text-[#292923]">
              Related Recipes to Explore Next
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedRecipes.map((rel) => (
                <RecipeCard key={rel.id} recipe={rel} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
};
