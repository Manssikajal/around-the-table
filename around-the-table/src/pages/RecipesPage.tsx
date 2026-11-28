import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useRecipes } from '../context/RecipeContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { RecipeExplorer } from '../components/RecipeExplorer';
import { SeoHead } from '../components/SeoHead';
import { DietaryTag } from '../types/recipe';

interface RecipesPageProps {
  mode?: 'all' | 'vegetarian' | 'desserts' | 'saved';
}

export const RecipesPage: React.FC<RecipesPageProps> = ({ mode = 'all' }) => {
  const [searchParams] = useSearchParams();
  const { publishedRecipes, favouriteIds } = useRecipes();

  const urlQuery = searchParams.get('q') || '';
  const urlDiet = searchParams.get('diet') as DietaryTag | null;
  const urlQuick = searchParams.get('quick') === 'true';

  const savedRecipes = publishedRecipes.filter((r) => favouriteIds.includes(r.id));

  const pageMeta = {
    all: {
      title: 'All International Recipes – Around the Table',
      h1: 'International Recipe Archive',
      description:
        'Search and filter every recipe by cuisine, country, ingredient, cooking time, difficulty, or dietary preference.',
      canonical: '/recipes',
      initialDietary: urlDiet ? [urlDiet] : ([] as DietaryTag[]),
      initialMeal: '' as const,
      initialQuick: urlQuick,
      dataset: publishedRecipes,
    },
    vegetarian: {
      title: 'Vegetarian & Vegan Recipes – Around the Table',
      h1: 'Vegetarian & Vegan Kitchen',
      description:
        'Plant-forward dishes from Italian, Japanese, Korean, Indian, Mexican, and French kitchens—naturally vibrant and deeply flavorful.',
      canonical: '/vegetarian',
      initialDietary: ['Vegetarian'] as DietaryTag[],
      initialMeal: '' as const,
      initialQuick: false,
      dataset: publishedRecipes,
    },
    desserts: {
      title: 'Desserts & Baking Recipes – Around the Table',
      h1: 'Desserts & Baking',
      description:
        'Griddle cakes, weekend bakes, and sweet finishes with ingredient-accurate weight and volume measurements.',
      canonical: '/desserts',
      initialDietary: [] as DietaryTag[],
      initialMeal: 'Desserts & Baking' as const,
      initialQuick: false,
      dataset: publishedRecipes,
    },
    saved: {
      title: 'Saved Favourites – Around the Table',
      h1: 'Your Saved Recipes',
      description:
        'Recipes you have bookmarked on this browser for quick kitchen access.',
      canonical: '/saved',
      initialDietary: [] as DietaryTag[],
      initialMeal: '' as const,
      initialQuick: false,
      dataset: savedRecipes,
    },
  }[mode];

  return (
    <>
      <SeoHead
        title={pageMeta.title}
        description={pageMeta.description}
        canonicalPath={pageMeta.canonical}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: pageMeta.h1 },
          ]}
        />

        <div className="mb-8 border-b border-[#E6DFD1] pb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
            Around the Table Collection
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#292923] sm:text-4xl">
            {pageMeta.h1}
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#57564E]">
            {pageMeta.description}
          </p>
        </div>

        {mode === 'saved' && savedRecipes.length === 0 ? (
          <div className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] px-6 py-14 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#292923]">
              No saved recipes yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#57564E]">
              Click the bookmark icon on any recipe card or recipe page to keep your favorite
              dishes handy in this browser.
            </p>
            <Link
              to="/recipes"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8] transition-colors hover:bg-[#374732]"
            >
              Browse All Recipes
            </Link>
          </div>
        ) : (
          <RecipeExplorer
            key={`${mode}-${urlQuery}-${urlDiet}-${urlQuick}`}
            recipes={pageMeta.dataset}
            initialQuery={urlQuery}
            initialDietary={pageMeta.initialDietary}
            initialMealCategory={pageMeta.initialMeal}
            initialQuickOnly={pageMeta.initialQuick}
            pageSize={6}
          />
        )}
      </div>
    </>
  );
};
