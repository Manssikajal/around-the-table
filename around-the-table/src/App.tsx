/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { RecipeProvider } from './context/RecipeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { RecipesPage } from './pages/RecipesPage';
import { CuisinesPage } from './pages/CuisinesPage';
import { CountriesPage } from './pages/CountriesPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { EditorialPage } from './pages/EditorialPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-20 text-center">
    <p className="text-xs font-semibold uppercase tracking-wider text-[#B66F50]">404</p>
    <h1 className="mt-2 font-serif text-4xl font-semibold text-[#292923]">Page Not Found</h1>
    <p className="mt-3 text-sm text-[#57564E]">
      We could not locate that page. Return to the magazine cover or search our recipe archive.
    </p>
    <div className="mt-6 flex justify-center gap-3">
      <Link
        to="/"
        className="inline-flex h-11 items-center rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8]"
      >
        Return Home
      </Link>
      <Link
        to="/recipes"
        className="inline-flex h-11 items-center rounded-md border border-[#E6DFD1] bg-[#FFFDF8] px-6 text-sm font-medium text-[#292923]"
      >
        Browse Recipes
      </Link>
    </div>
  </div>
);

export default function App() {
  return (
    <RecipeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#F8F5EE] text-[#292923]">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/recipes" element={<RecipesPage mode="all" />} />
              <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
              <Route path="/cuisines" element={<CuisinesPage />} />
              <Route path="/cuisines/:slug" element={<CuisinesPage />} />
              <Route path="/countries" element={<CountriesPage />} />
              <Route path="/vegetarian" element={<RecipesPage mode="vegetarian" />} />
              <Route path="/desserts" element={<RecipesPage mode="desserts" />} />
              <Route path="/saved" element={<RecipesPage mode="saved" />} />

              <Route path="/about" element={<EditorialPage page="about" />} />
              <Route path="/contact" element={<EditorialPage page="contact" />} />
              <Route path="/privacy-policy" element={<EditorialPage page="privacy" />} />
              <Route path="/terms" element={<EditorialPage page="terms" />} />
              <Route path="/disclaimer" element={<EditorialPage page="disclaimer" />} />
              <Route path="/cookie-policy" element={<EditorialPage page="cookies" />} />
              <Route path="/editorial-policy" element={<EditorialPage page="editorial" />} />
              <Route
                path="/recipe-submission-policy"
                element={<EditorialPage page="submission" />}
              />

              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </RecipeProvider>
  );
}
