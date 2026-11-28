import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { Recipe } from '../types/recipe';
import { useRecipes } from '../context/RecipeContext';
import { SafeImage } from './SafeImage';

interface RecipeCardProps {
  recipe: Recipe;
  variant?: 'default' | 'featured';
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, variant = 'default' }) => {
  const { isFavourite, toggleFavourite } = useRecipes();
  const saved = isFavourite(recipe.id);

  if (variant === 'featured') {
    return (
      <article className="group grid grid-cols-1 overflow-hidden rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] shadow-[0_2px_12px_rgba(41,41,35,0.04)] transition-shadow duration-200 hover:shadow-[0_6px_24px_rgba(41,41,35,0.08)] lg:grid-cols-12 lg:items-stretch">
        <Link
          to={`/recipes/${recipe.slug}`}
          className="relative block aspect-[4/3] overflow-hidden lg:col-span-7 lg:aspect-auto lg:h-full"
        >
          <SafeImage
            src={recipe.imageUrl}
            alt={recipe.imageAlt}
            fallbackTitle={recipe.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </Link>
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium tracking-wide text-[#B66F50]">
                {recipe.cuisine} · {recipe.country} · {recipe.traditionType}
              </p>
              <button
                type="button"
                onClick={() => toggleFavourite(recipe.id)}
                aria-label={saved ? `Remove ${recipe.title} from favourites` : `Save ${recipe.title} to favourites`}
                aria-pressed={saved}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E6DFD1] bg-[#F8F5EE] text-[#292923] transition-colors hover:border-[#45583F] hover:text-[#45583F]"
              >
                <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#45583F] text-[#45583F]' : ''}`} />
              </button>
            </div>
            <h3 className="mt-3 font-serif text-2xl font-semibold leading-snug text-[#292923] sm:text-3xl">
              <Link to={`/recipes/${recipe.slug}`} className="hover:text-[#45583F] transition-colors">
                {recipe.title}
              </Link>
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57564E] line-clamp-3">
              {recipe.intro}
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-[#E6DFD1] pt-4 text-xs text-[#626158] tabular-nums">
            <span>
              {recipe.totalTimeMinutes} min total · Serves {recipe.servings} · {recipe.difficulty}
            </span>
            <Link
              to={`/recipes/${recipe.slug}`}
              className="font-semibold text-[#45583F] hover:text-[#B66F50] transition-colors whitespace-nowrap shrink-0"
            >
              Read recipe →
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] shadow-[0_2px_10px_rgba(41,41,35,0.03)] transition-shadow duration-200 hover:shadow-[0_6px_20px_rgba(41,41,35,0.08)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F1ECE0]">
        <Link to={`/recipes/${recipe.slug}`} className="block h-full w-full">
          <SafeImage
            src={recipe.imageUrl}
            alt={recipe.imageAlt}
            fallbackTitle={recipe.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleFavourite(recipe.id)}
          aria-label={saved ? `Remove ${recipe.title} from favourites` : `Save ${recipe.title} to favourites`}
          aria-pressed={saved}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-md border border-[#E6DFD1] bg-[#FFFDF8]/95 text-[#292923] shadow-sm transition-colors hover:border-[#45583F] hover:text-[#45583F]"
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#45583F] text-[#45583F]' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs font-medium text-[#B66F50]">
            {recipe.cuisine} · {recipe.country}
          </p>
          <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#292923]">
            <Link to={`/recipes/${recipe.slug}`} className="hover:text-[#45583F] transition-colors">
              {recipe.title}
            </Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#57564E] line-clamp-2">
            {recipe.intro}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E6DFD1] pt-3 text-xs text-[#626158] tabular-nums">
          <span>
            {recipe.totalTimeMinutes} min · {recipe.difficulty}
          </span>
          <span>
            {recipe.dietaryTags.length > 0 ? recipe.dietaryTags.slice(0, 2).join(' · ') : `Serves ${recipe.servings}`}
          </span>
        </div>
      </div>
    </article>
  );
};
