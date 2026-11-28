import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Globe, Search } from 'lucide-react';
import { CUISINES } from '../data/cuisines';
import { HERO_TABLE_IMAGE } from '../data/recipes';
import { useRecipes } from '../context/RecipeContext';
import { RecipeCard } from '../components/RecipeCard';
import { SafeImage } from '../components/SafeImage';
import { matchesRecipeQuery } from '../components/RecipeExplorer';
import { AdSlot } from '../components/AdSlot';
import { SeoHead } from '../components/SeoHead';

export const HomePage: React.FC = () => {
  const { publishedRecipes, subscribeNewsletter } = useRecipes();
  const [heroQuery, setHeroQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterFeedback, setNewsletterFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const navigate = useNavigate();

  const liveSuggestions = useMemo(() => {
    if (heroQuery.trim().length < 2) return [];
    return publishedRecipes.filter((r) => matchesRecipeQuery(r, heroQuery)).slice(0, 5);
  }, [heroQuery, publishedRecipes]);

  const featuredRecipes = useMemo(
    () => publishedRecipes.filter((r) => r.featured),
    [publishedRecipes]
  );

  const trendingRecipes = useMemo(
    () => publishedRecipes.filter((r) => r.trending).slice(0, 3),
    [publishedRecipes]
  );

  const quickMeals = useMemo(
    () => publishedRecipes.filter((r) => r.totalTimeMinutes <= 35).slice(0, 3),
    [publishedRecipes]
  );

  const vegRecipes = useMemo(
    () =>
      publishedRecipes
        .filter(
          (r) =>
            r.dietaryTags.includes('Vegetarian') || r.dietaryTags.includes('Vegan')
        )
        .slice(0, 3),
    [publishedRecipes]
  );

  const dessertAndBaking = useMemo(
    () =>
      publishedRecipes.filter((r) =>
        r.mealCategories.includes('Desserts & Baking')
      ),
    [publishedRecipes]
  );

  const recentlyPublished = useMemo(
    () => publishedRecipes.slice(0, 3),
    [publishedRecipes]
  );

  const cuisineCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishedRecipes.forEach((r) => {
      counts[r.cuisineSlug] = (counts[r.cuisineSlug] || 0) + 1;
    });
    return counts;
  }, [publishedRecipes]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/recipes?q=${encodeURIComponent(q)}` : '/recipes');
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = subscribeNewsletter(newsletterEmail);
    setNewsletterFeedback(result);
    if (result.ok) setNewsletterEmail('');
  };

  const leadFeatured = featuredRecipes[0] || publishedRecipes[0];
  const secondaryFeatured = featuredRecipes.slice(1, 4);

  return (
    <>
      <SeoHead
        title="Around the Table – International Recipe Magazine"
        description="Good food brings the world together. Discover international recipes from every continent with interactive serving adjustments and ingredient-specific unit conversions."
        canonicalPath="/"
        imageUrl={HERO_TABLE_IMAGE}
      />

      {/* Hero Section */}
      <section className="border-b border-[#E6DFD1] bg-[#FFFDF8]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B66F50]">
                Around the Table · International Recipe Magazine
              </p>
              <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#292923] sm:text-5xl">
                Discover the World, One Recipe at a Time.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#57564E] sm:text-lg">
                Good food brings the world together. Explore thoughtfully written home recipes
                across global cuisines, complete with serving scaling and ingredient-accurate
                measurements.
              </p>

              <div className="relative mt-7 max-w-xl">
                <form onSubmit={handleHeroSearch} className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <label htmlFor="hero-search-input" className="sr-only">
                      Search recipes, ingredients or cuisines
                    </label>
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#626158]"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-search-input"
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder="Search recipes, ingredients or cuisines..."
                      className="h-12 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] pl-10 pr-4 text-sm text-[#292923] placeholder:text-[#747268] focus:border-[#45583F] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8] transition-colors hover:bg-[#374732] whitespace-nowrap shrink-0"
                  >
                    Search Recipes
                  </button>
                </form>

                {liveSuggestions.length > 0 && (
                  <ul
                    aria-label="Matching recipes"
                    className="absolute left-0 right-0 top-full z-20 mt-1.5 divide-y divide-[#E6DFD1] rounded-md border border-[#E6DFD1] bg-[#FFFDF8] shadow-lg"
                  >
                    {liveSuggestions.map((recipe) => (
                      <li key={recipe.id}>
                        <Link
                          to={`/recipes/${recipe.slug}`}
                          className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[#F8F5EE]"
                        >
                          <span className="font-medium text-[#292923]">{recipe.title}</span>
                          <span className="text-xs text-[#626158]">
                            {recipe.cuisine} · {recipe.totalTimeMinutes} min
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#626158]">
                <span className="font-medium text-[#292923]">Popular searches:</span>
                {['Pasta', 'Ramen', 'Butter Chicken', 'Vegan', 'Quick Meals'].map((term) => (
                  <Link
                    key={term}
                    to={
                      term === 'Vegan'
                        ? '/recipes?diet=Vegan'
                        : term === 'Quick Meals'
                        ? '/recipes?quick=true'
                        : `/recipes?q=${encodeURIComponent(term)}`
                    }
                    className="underline decoration-[#D8D0C0] underline-offset-4 hover:text-[#45583F] hover:decoration-[#45583F]"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-lg border border-[#E6DFD1] bg-[#F1ECE0]">
                <SafeImage
                  src={HERO_TABLE_IMAGE}
                  alt="An international shared dinner table featuring bowls of curry, pasta, warm flatbreads, fresh herbs, and linen napkins"
                  eager
                  fallbackTitle="Around the Table"
                  className="aspect-[16/10] w-full object-cover lg:h-full lg:aspect-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Cuisines */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
              Culinary Atlas
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
              Explore Cuisines
            </h2>
          </div>
          <Link
            to="/cuisines"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#45583F] hover:text-[#B66F50] transition-colors whitespace-nowrap shrink-0"
          >
            All 18 cuisines <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {CUISINES.slice(0, 12).map((cuisine) => {
            const count = cuisineCounts[cuisine.slug] || 0;
            return (
              <Link
                key={cuisine.slug}
                to={`/cuisines/${cuisine.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-4 transition-colors hover:border-[#45583F]"
              >
                <div>
                  <span className="text-xs text-[#626158]">{cuisine.country}</span>
                  <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#292923] group-hover:text-[#45583F]">
                    {cuisine.name}
                  </h3>
                </div>
                <span className="mt-3 text-xs text-[#B66F50] tabular-nums">
                  {count > 0 ? `${count} ${count === 1 ? 'recipe' : 'recipes'}` : 'Guide ready'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Recipes */}
      {leadFeatured && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
                Editor&apos;s Selection
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
                Featured Recipes
              </h2>
            </div>
            <Link
              to="/recipes"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#45583F] hover:text-[#B66F50] transition-colors whitespace-nowrap shrink-0"
            >
              Browse full archive <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 space-y-8">
            <RecipeCard recipe={leadFeatured} variant="featured" />
            {secondaryFeatured.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {secondaryFeatured.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Optional AdSense Placement (Inactive until enabled/approved) */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdSlot slotId="home-mid-leaderboard" placementLabel="Homepage Mid-Page Banner" />
      </div>

      {/* Trending Recipes */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
              Reader Favorites
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
              Trending Recipes
            </h2>
          </div>
          <Link
            to="/recipes"
            className="text-sm font-medium text-[#45583F] hover:text-[#B66F50] whitespace-nowrap"
          >
            View all →
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trendingRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* Quick and Easy Meals */}
      <section className="border-y border-[#E6DFD1] bg-[#FFFDF8]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
                35 Minutes or Less
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
                Quick &amp; Easy Meals
              </h2>
            </div>
            <Link
              to="/recipes?quick=true"
              className="text-sm font-medium text-[#45583F] hover:text-[#B66F50] whitespace-nowrap"
            >
              All quick meals →
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {quickMeals.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      </section>

      {/* Vegetarian and Vegan + Desserts & Baking Split Rhythm */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
              Plant-Forward Kitchen
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
              Vegetarian &amp; Vegan Recipes
            </h2>
          </div>
          <Link
            to="/vegetarian"
            className="text-sm font-medium text-[#45583F] hover:text-[#B66F50] whitespace-nowrap"
          >
            Explore vegetarian →
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vegRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* Desserts & Baking */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
              Sweet &amp; Griddle Table
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
              Desserts &amp; Baking
            </h2>
          </div>
          <Link
            to="/desserts"
            className="text-sm font-medium text-[#45583F] hover:text-[#B66F50] whitespace-nowrap"
          >
            Desserts &amp; baking →
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {dessertAndBaking.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} variant="featured" />
            ))}
          </div>
          <div className="flex flex-col justify-between rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6 lg:col-span-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#45583F]">
                Baking Desk Note
              </p>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#292923]">
                Precision Weights for Better Baking
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#57564E]">
                Every sweet and baking recipe on Around the Table includes ingredient-specific
                gram, ounce, and cup conversions so flour, butter, and liquids scale cleanly
                across kitchens worldwide.
              </p>
            </div>
            <div className="mt-6 border-t border-[#E6DFD1] pt-4">
              <Link
                to="/desserts"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#45583F] hover:text-[#B66F50]"
              >
                Open Desserts &amp; Baking collection <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Published Recipes */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
              Fresh from the Issue
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
              Recently Published Recipes
            </h2>
          </div>
          <Link
            to="/recipes"
            className="text-sm font-medium text-[#45583F] hover:text-[#B66F50] whitespace-nowrap"
          >
            All recipes →
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recentlyPublished.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* Explore by Country */}
      <section className="border-t border-[#E6DFD1] bg-[#FFFDF8]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD1] pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#B66F50]">
                Global Pantry
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#292923]">
                Explore by Country
              </h2>
            </div>
            <Link
              to="/countries"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#45583F] hover:text-[#B66F50] whitespace-nowrap"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              Full country directory
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {CUISINES.map((item) => (
              <Link
                key={item.country}
                to={`/cuisines/${item.slug}`}
                className="flex items-center justify-between rounded-md border border-[#E6DFD1] bg-[#F8F5EE] px-4 py-3 text-sm font-medium text-[#292923] transition-colors hover:border-[#45583F] hover:text-[#45583F]"
              >
                <span className="truncate">{item.country}</span>
                <span className="ml-2 text-xs text-[#626158] shrink-0">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-[#45583F] text-[#FFFDF8]">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6DFD1]">
            Weekly Dispatch
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#FFFDF8] sm:text-4xl">
            Receive New Recipes Around the Table
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#E6DFD1] sm:text-base">
            Seasonal menus, regional pantry notes, and thoughtfully scaled home recipes delivered
            when our editorial desk publishes new features.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 flex-1 rounded-md border border-[#FFFDF8]/25 bg-[#FFFDF8] px-4 text-sm text-[#292923] placeholder:text-[#747268] focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 rounded-md bg-[#B66F50] px-6 text-sm font-medium text-[#FFFDF8] transition-colors hover:bg-[#9E5D41] whitespace-nowrap shrink-0"
            >
              Subscribe
            </button>
          </form>
          {newsletterFeedback && (
            <p
              role="status"
              className={`mt-3 text-xs ${
                newsletterFeedback.ok ? 'text-[#FFFDF8]' : 'text-[#FDE68A]'
              }`}
            >
              {newsletterFeedback.message}
            </p>
          )}
        </div>
      </section>
    </>
  );
};
