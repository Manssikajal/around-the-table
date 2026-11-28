import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  DietaryTag,
  DifficultyLevel,
  MealCategory,
  Recipe,
} from '../types/recipe';
import { RecipeCard } from './RecipeCard';

interface RecipeExplorerProps {
  recipes: Recipe[];
  initialQuery?: string;
  initialDietary?: DietaryTag[];
  initialMealCategory?: MealCategory | '';
  initialQuickOnly?: boolean;
  initialCuisine?: string;
  lockCuisine?: boolean;
  pageSize?: number;
}

const DIETARY_OPTIONS: DietaryTag[] = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
];

const MEAL_OPTIONS: MealCategory[] = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Desserts & Baking',
];

const DIFFICULTY_OPTIONS: DifficultyLevel[] = ['Easy', 'Medium', 'Challenging'];

export function matchesRecipeQuery(recipe: Recipe, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  if (recipe.title.toLowerCase().includes(q)) return true;
  if (recipe.intro.toLowerCase().includes(q)) return true;
  if (recipe.cuisine.toLowerCase().includes(q)) return true;
  if (recipe.country.toLowerCase().includes(q)) return true;
  if (recipe.region.toLowerCase().includes(q)) return true;
  if (recipe.dietaryTags.some((tag) => tag.toLowerCase().includes(q))) return true;
  if (recipe.mealCategories.some((cat) => cat.toLowerCase().includes(q))) return true;
  if (
    recipe.ingredients.some(
      (ing) =>
        ing.name.toLowerCase().includes(q) ||
        (ing.notes && ing.notes.toLowerCase().includes(q))
    )
  ) {
    return true;
  }
  return false;
}

export const RecipeExplorer: React.FC<RecipeExplorerProps> = ({
  recipes,
  initialQuery = '',
  initialDietary = [],
  initialMealCategory = '',
  initialQuickOnly = false,
  initialCuisine = '',
  lockCuisine = false,
  pageSize = 6,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedDietary, setSelectedDietary] = useState<DietaryTag[]>(initialDietary);
  const [selectedMeal, setSelectedMeal] = useState<MealCategory | ''>(initialMealCategory);
  const [quickMealsOnly, setQuickMealsOnly] = useState(initialQuickOnly);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | ''>('');
  const [maxCookTime, setMaxCookTime] = useState<number>(0);
  const [selectedCuisine, setSelectedCuisine] = useState<string>(initialCuisine);
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const availableCuisines = useMemo(() => {
    const map = new Map<string, string>();
    recipes.forEach((r) => map.set(r.cuisineSlug, r.cuisine));
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [recipes]);

  const toggleDietary = (tag: DietaryTag) => {
    setVisibleCount(pageSize);
    setSelectedDietary((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setQuery('');
    setSelectedDietary([]);
    setSelectedMeal('');
    setQuickMealsOnly(false);
    setSelectedDifficulty('');
    setMaxCookTime(0);
    if (!lockCuisine) setSelectedCuisine('');
    setVisibleCount(pageSize);
  };

  const filtered = useMemo(() => {
    return recipes.filter((recipe) => {
      if (!matchesRecipeQuery(recipe, query)) return false;
      if (selectedCuisine && recipe.cuisineSlug !== selectedCuisine) return false;
      if (selectedMeal && !recipe.mealCategories.includes(selectedMeal)) return false;
      if (quickMealsOnly && recipe.totalTimeMinutes > 35) return false;
      if (selectedDifficulty && recipe.difficulty !== selectedDifficulty) return false;
      if (maxCookTime > 0 && recipe.cookTimeMinutes > maxCookTime) return false;
      if (
        selectedDietary.length > 0 &&
        !selectedDietary.every((tag) => recipe.dietaryTags.includes(tag))
      ) {
        return false;
      }
      return true;
    });
  }, [
    recipes,
    query,
    selectedCuisine,
    selectedMeal,
    quickMealsOnly,
    selectedDifficulty,
    maxCookTime,
    selectedDietary,
  ]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedDietary.length > 0 ||
    Boolean(selectedMeal) ||
    quickMealsOnly ||
    Boolean(selectedDifficulty) ||
    maxCookTime > 0 ||
    (!lockCuisine && Boolean(selectedCuisine));

  const visibleRecipes = filtered.slice(0, visibleCount);

  return (
    <div>
      <div className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <label htmlFor="explorer-search" className="sr-only">
              Search recipes, ingredients, country or cuisine
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#626158]"
              aria-hidden="true"
            />
            <input
              id="explorer-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(pageSize);
              }}
              placeholder="Search recipes, ingredients or cuisines..."
              className="h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] pl-10 pr-4 text-sm text-[#292923] placeholder:text-[#747268] focus:border-[#45583F] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
            {!lockCuisine && (
              <div>
                <label htmlFor="filter-cuisine" className="sr-only">
                  Cuisine
                </label>
                <select
                  id="filter-cuisine"
                  value={selectedCuisine}
                  onChange={(e) => {
                    setSelectedCuisine(e.target.value);
                    setVisibleCount(pageSize);
                  }}
                  className="h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923] focus:border-[#45583F] focus:outline-none"
                >
                  <option value="">All Cuisines</option>
                  {availableCuisines.map(([slug, name]) => (
                    <option key={slug} value={slug}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="filter-meal" className="sr-only">
                Meal Category
              </label>
              <select
                id="filter-meal"
                value={selectedMeal}
                onChange={(e) => {
                  setSelectedMeal(e.target.value as MealCategory | '');
                  setVisibleCount(pageSize);
                }}
                className="h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923] focus:border-[#45583F] focus:outline-none"
              >
                <option value="">All Meals</option>
                {MEAL_OPTIONS.map((meal) => (
                  <option key={meal} value={meal}>
                    {meal}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-difficulty" className="sr-only">
                Difficulty
              </label>
              <select
                id="filter-difficulty"
                value={selectedDifficulty}
                onChange={(e) => {
                  setSelectedDifficulty(e.target.value as DifficultyLevel | '');
                  setVisibleCount(pageSize);
                }}
                className="h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923] focus:border-[#45583F] focus:outline-none"
              >
                <option value="">Any Difficulty</option>
                {DIFFICULTY_OPTIONS.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-cooktime" className="sr-only">
                Cooking Time
              </label>
              <select
                id="filter-cooktime"
                value={maxCookTime}
                onChange={(e) => {
                  setMaxCookTime(Number(e.target.value));
                  setVisibleCount(pageSize);
                }}
                className="h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923] focus:border-[#45583F] focus:outline-none"
              >
                <option value={0}>Any Cook Time</option>
                <option value={15}>Cook ≤ 15 min</option>
                <option value={25}>Cook ≤ 25 min</option>
                <option value={35}>Cook ≤ 35 min</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DFD1] pt-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Dietary and speed filters">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#626158] mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters:
            </span>
            {DIETARY_OPTIONS.map((tag) => {
              const active = selectedDietary.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleDietary(tag)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                      : 'border-[#E6DFD1] bg-[#F8F5EE] text-[#292923] hover:border-[#45583F]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setQuickMealsOnly((prev) => !prev);
                setVisibleCount(pageSize);
              }}
              aria-pressed={quickMealsOnly}
              className={`min-h-[40px] rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                quickMealsOnly
                  ? 'border-[#B66F50] bg-[#B66F50] text-[#FFFDF8]'
                  : 'border-[#E6DFD1] bg-[#F8F5EE] text-[#292923] hover:border-[#B66F50]'
              }`}
            >
              Quick Meals (≤ 35 min)
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#626158] tabular-nums">
            <span>
              Showing {visibleRecipes.length} of {filtered.length} recipes
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 font-medium text-[#B66F50] hover:bg-[#F8F5EE] transition-colors whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] px-6 py-14 text-center">
          <h3 className="font-serif text-2xl font-semibold text-[#292923]">
            No matching recipes found
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57564E]">
            Try broadening your search terms or clearing one of the active dietary, cuisine, or time
            filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8] transition-colors hover:bg-[#374732]"
          >
            Show All Recipes
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + pageSize)}
                className="inline-flex h-11 items-center justify-center rounded-md border border-[#45583F] bg-[#FFFDF8] px-7 text-sm font-medium text-[#45583F] transition-colors hover:bg-[#45583F] hover:text-[#FFFDF8]"
              >
                Load More Recipes ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
