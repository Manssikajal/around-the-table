import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bookmark, Menu, Search, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useRecipes } from '../context/RecipeContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Recipes', to: '/recipes' },
  { label: 'Cuisines', to: '/cuisines' },
  { label: 'Countries', to: '/countries' },
  { label: 'Vegetarian', to: '/vegetarian' },
  { label: 'Desserts', to: '/desserts' },
  { label: 'About', to: '/about' },
];

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { favouriteIds } = useRecipes();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(trimmed ? `/recipes?q=${encodeURIComponent(trimmed)}` : '/recipes');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD1] bg-[#F8F5EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2"
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Main Navigation"
          className="hidden items-center gap-5 lg:flex xl:gap-7"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-[#45583F] text-[#292923]'
                    : 'border-transparent text-[#57564E] hover:border-[#B66F50]/60 hover:text-[#292923]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/saved"
            aria-label={`Saved recipes (${favouriteIds.length})`}
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-md border border-[#E6DFD1] bg-[#FFFDF8] px-3 text-xs font-medium text-[#292923] transition-colors hover:border-[#45583F] hover:text-[#45583F] whitespace-nowrap shrink-0 tabular-nums"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#B66F50]" aria-hidden="true" />
            <span>Saved ({favouriteIds.length})</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-expanded={searchOpen}
            aria-label="Toggle recipe search"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#45583F] px-4 text-xs font-medium text-[#FFFDF8] transition-colors hover:bg-[#374732] whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E6DFD1] bg-[#FFFDF8] text-[#292923] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E6DFD1] bg-[#FFFDF8] px-4 py-3 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-3xl items-center gap-2">
            <label htmlFor="header-recipe-search" className="sr-only">
              Search recipes, ingredients or cuisines
            </label>
            <input
              id="header-recipe-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes, ingredients or cuisines..."
              autoFocus
              className="h-11 flex-1 rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-4 text-sm text-[#292923] placeholder:text-[#747268] focus:border-[#45583F] focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 rounded-md bg-[#45583F] px-5 text-sm font-medium text-[#FFFDF8] transition-colors hover:bg-[#374732] whitespace-nowrap shrink-0"
            >
              Find Recipes
            </button>
          </form>
        </div>
      )}

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[#E6DFD1] bg-[#FFFDF8] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F8F5EE] text-[#45583F]'
                      : 'text-[#292923] hover:bg-[#F8F5EE]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/saved"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-md px-3 text-base font-medium text-[#292923] hover:bg-[#F8F5EE]"
            >
              <span>Saved Favourites</span>
              <span className="text-sm text-[#626158] tabular-nums">{favouriteIds.length}</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};
