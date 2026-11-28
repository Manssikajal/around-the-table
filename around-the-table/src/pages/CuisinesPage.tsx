import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CUISINES } from '../data/cuisines';
import { useRecipes } from '../context/RecipeContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { RecipeCard } from '../components/RecipeCard';
import { RecipeExplorer } from '../components/RecipeExplorer';
import { SeoHead } from '../components/SeoHead';

export const CuisinesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { publishedRecipes } = useRecipes();
  const [regionFilter, setRegionFilter] = useState<string>('All');

  const cuisineCounts = useMemo(() => {
    const map: Record<string, number> = {};
    publishedRecipes.forEach((r) => {
      map[r.cuisineSlug] = (map[r.cuisineSlug] || 0) + 1;
    });
    return map;
  }, [publishedRecipes]);

  if (slug) {
    const cuisine = CUISINES.find((c) => c.slug === slug);
    if (!cuisine) {
      return (
        <>
          <SeoHead
            title="Cuisine Not Found – Around the Table"
            description="Browse our international cuisine directory."
            canonicalPath={`/cuisines/${slug}`}
            noIndex
          />
          <div className="mx-auto max-w-3xl px-4 py-20 text-center">
            <h1 className="font-serif text-3xl font-semibold text-[#292923]">
              Cuisine Category Not Found
            </h1>
            <p className="mt-3 text-sm text-[#57564E]">
              We could not find that cuisine category. Explore all 18 regional traditions below.
            </p>
            <Link
              to="/cuisines"
              className="mt-6 inline-flex h-11 items-center rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8]"
            >
              View All Cuisines
            </Link>
          </div>
        </>
      );
    }

    const cuisineRecipes = publishedRecipes.filter((r) => r.cuisineSlug === cuisine.slug);
    const featured = cuisineRecipes[0];

    return (
      <>
        <SeoHead
          title={`${cuisine.name} Recipes – Around the Table`}
          description={`${cuisine.tagline} Explore ${cuisine.name} recipes, pantry staples, and home cooking techniques.`}
          canonicalPath={`/cuisines/${cuisine.slug}`}
          imageUrl={featured?.imageUrl}
        />

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Cuisines', to: '/cuisines' },
              { label: cuisine.name },
            ]}
          />

          <div className="grid grid-cols-1 gap-8 border-b border-[#E6DFD1] pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
                {cuisine.country} · {cuisine.region}
              </p>
              <h1 className="mt-1 font-serif text-4xl font-semibold text-[#292923]">
                {cuisine.name} Cuisine
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#57564E] max-w-2xl">
                {cuisine.introduction}
              </p>
            </div>
            <div className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-5 lg:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#45583F]">
                Essential Pantry Staples
              </h2>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-[#292923]">
                {cuisine.pantryStaples.map((staple) => (
                  <li key={staple} className="truncate">
                    · {staple}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {featured && (
            <section className="mt-10">
              <h2 className="mb-4 font-serif text-2xl font-semibold text-[#292923]">
                Featured {cuisine.name} Dish
              </h2>
              <RecipeCard recipe={featured} variant="featured" />
            </section>
          )}

          <section className="mt-12">
            <h2 className="mb-5 font-serif text-2xl font-semibold text-[#292923]">
              Browse {cuisine.name} Recipes
            </h2>
            {cuisineRecipes.length > 0 ? (
              <RecipeExplorer
                key={cuisine.slug}
                recipes={cuisineRecipes}
                initialCuisine={cuisine.slug}
                lockCuisine
                pageSize={6}
              />
            ) : (
              <div className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-8 text-center">
                <h3 className="font-serif text-2xl font-semibold text-[#292923]">
                  Upcoming {cuisine.name} Editorial Features
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#57564E]">
                  Our {cuisine.name} category is active and ready for upcoming publications in the
                  editorial queue. Meanwhile, explore dishes from neighboring {cuisine.region}{' '}
                  kitchens or browse the full archive.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/recipes"
                    className="inline-flex h-11 items-center rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8] hover:bg-[#374732]"
                  >
                    Browse All Recipes
                  </Link>
                  <Link
                    to="/admin"
                    className="inline-flex h-11 items-center rounded-md border border-[#E6DFD1] bg-[#F8F5EE] px-6 text-sm font-medium text-[#292923] hover:border-[#45583F]"
                  >
                    Add {cuisine.name} Recipe in Admin
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </>
    );
  }

  const regions = ['All', 'Asia', 'Europe', 'Americas', 'Middle East & Africa'];
  const visibleCuisines =
    regionFilter === 'All'
      ? CUISINES
      : CUISINES.filter((c) => c.region === regionFilter);

  return (
    <>
      <SeoHead
        title="World Cuisines Directory – Around the Table"
        description="Browse 18 international cuisines from Indian, Italian, Japanese, Korean, and Thai to Ethiopian, Lebanese, Turkish, French, and Mexican kitchens."
        canonicalPath="/cuisines"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Cuisines' }]} />

        <div className="border-b border-[#E6DFD1] pb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
            Expandable Culinary Directory
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#292923] sm:text-4xl">
            World Cuisines
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#57564E]">
            Explore culinary traditions, signature pantry staples, and home-friendly recipes across
            regions.
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter cuisines by region">
            {regions.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                aria-pressed={regionFilter === region}
                className={`min-h-[40px] rounded-md border px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  regionFilter === region
                    ? 'border-[#45583F] bg-[#45583F] text-[#FFFDF8]'
                    : 'border-[#E6DFD1] bg-[#FFFDF8] text-[#292923] hover:border-[#45583F]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCuisines.map((cuisine) => {
            const count = cuisineCounts[cuisine.slug] || 0;
            return (
              <Link
                key={cuisine.slug}
                to={`/cuisines/${cuisine.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6 transition-colors hover:border-[#45583F]"
              >
                <div>
                  <p className="text-xs font-medium text-[#B66F50]">
                    {cuisine.country} · {cuisine.region}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#292923] group-hover:text-[#45583F]">
                    {cuisine.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#57564E]">
                    {cuisine.tagline}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E6DFD1] pt-3 text-xs text-[#626158] tabular-nums">
                  <span>
                    {count > 0
                      ? `${count} published ${count === 1 ? 'recipe' : 'recipes'}`
                      : 'Pantry guide & upcoming'}
                  </span>
                  <span className="font-semibold text-[#45583F]">Explore →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
};
