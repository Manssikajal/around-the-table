import React from 'react';
import { Link } from 'react-router-dom';
import { CONTINENT_GROUPS, CUISINES } from '../data/cuisines';
import { useRecipes } from '../context/RecipeContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';

export const CountriesPage: React.FC = () => {
  const { publishedRecipes } = useRecipes();

  return (
    <>
      <SeoHead
        title="Explore Recipes by Country – Around the Table"
        description="Browse international cooking traditions by country and continent—from India, Japan, and South Korea to Italy, France, Mexico, Lebanon, and Ethiopia."
        canonicalPath="/countries"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Countries' }]} />

        <div className="border-b border-[#E6DFD1] pb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
            Culinary Geography
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#292923] sm:text-4xl">
            Explore by Country &amp; Region
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#57564E]">
            Navigate our international table by country of culinary association to discover local
            pantry foundations and published dishes.
          </p>
        </div>

        <div className="mt-10 space-y-12">
          {CONTINENT_GROUPS.map((group) => {
            const groupCuisines = CUISINES.filter((c) => c.region === group.region);
            return (
              <section key={group.region}>
                <div className="mb-5">
                  <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                    {group.region}
                  </h2>
                  <p className="mt-1 text-sm text-[#57564E]">{group.description}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groupCuisines.map((cuisine) => {
                    const recipes = publishedRecipes.filter(
                      (r) => r.cuisineSlug === cuisine.slug
                    );
                    return (
                      <div
                        key={cuisine.slug}
                        className="flex flex-col justify-between rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-5"
                      >
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-serif text-xl font-semibold text-[#292923]">
                              {cuisine.country}
                            </h3>
                            <span className="text-xs text-[#626158] tabular-nums">
                              {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#B66F50]">
                            {cuisine.name} Kitchen
                          </p>
                          <p className="mt-2 text-sm text-[#57564E]">{cuisine.tagline}</p>

                          {recipes.length > 0 && (
                            <ul className="mt-4 space-y-1.5 border-t border-[#E6DFD1] pt-3">
                              {recipes.map((r) => (
                                <li key={r.id}>
                                  <Link
                                    to={`/recipes/${r.slug}`}
                                    className="text-sm font-medium text-[#45583F] hover:text-[#B66F50]"
                                  >
                                    {r.title} →
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="mt-4 pt-2">
                          <Link
                            to={`/cuisines/${cuisine.slug}`}
                            className="text-xs font-semibold text-[#292923] underline decoration-[#D8D0C0] underline-offset-4 hover:text-[#45583F]"
                          >
                            Open {cuisine.country} culinary guide
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
};
