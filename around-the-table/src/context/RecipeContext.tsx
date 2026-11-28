import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STARTER_RECIPES } from '../data/recipes';
import { PublishingAttemptLog, Recipe } from '../types/recipe';

const RECIPES_STORAGE_KEY = 'att_recipes_v1';
const FAVOURITES_STORAGE_KEY = 'att_favourites_v1';
const ADS_PREVIEW_STORAGE_KEY = 'att_ads_preview_v1';
const NEWSLETTER_STORAGE_KEY = 'att_newsletter_v1';
const APPROVAL_SETTING_KEY = 'att_require_human_approval_v1';

interface RecipeContextValue {
  allRecipes: Recipe[];
  publishedRecipes: Recipe[];
  favouriteIds: string[];
  toggleFavourite: (id: string) => void;
  isFavourite: (id: string) => boolean;
  upsertRecipe: (recipe: Recipe) => void;
  deleteRecipe: (id: string) => void;
  resetToStarterDataset: () => void;
  adsPreviewEnabled: boolean;
  setAdsPreviewEnabled: (enabled: boolean) => void;
  requireHumanApproval: boolean;
  setRequireHumanApproval: (required: boolean) => void;
  newsletterSubscribers: string[];
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };
  attemptLogs: PublishingAttemptLog[];
  logAttempt: (entry: Omit<PublishingAttemptLog, 'id' | 'timestamp'>) => void;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

function loadStoredRecipes(): Recipe[] {
  try {
    const raw = localStorage.getItem(RECIPES_STORAGE_KEY);
    if (!raw) return STARTER_RECIPES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return STARTER_RECIPES;
  } catch {
    return STARTER_RECIPES;
  }
}

export const RecipeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allRecipes, setAllRecipes] = useState<Recipe[]>(loadStoredRecipes);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVOURITES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [adsPreviewEnabled, setAdsPreviewEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADS_PREVIEW_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [requireHumanApproval, setRequireHumanApproval] = useState<boolean>(() => {
    try {
      const val = localStorage.getItem(APPROVAL_SETTING_KEY);
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  });
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [attemptLogs, setAttemptLogs] = useState<PublishingAttemptLog[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(allRecipes));
    } catch {
      // Ignore storage quota errors
    }
  }, [allRecipes]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favouriteIds));
    } catch {
      // Ignore
    }
  }, [favouriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(ADS_PREVIEW_STORAGE_KEY, String(adsPreviewEnabled));
    } catch {
      // Ignore
    }
  }, [adsPreviewEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(APPROVAL_SETTING_KEY, String(requireHumanApproval));
    } catch {
      // Ignore
    }
  }, [requireHumanApproval]);

  useEffect(() => {
    try {
      localStorage.setItem(NEWSLETTER_STORAGE_KEY, JSON.stringify(newsletterSubscribers));
    } catch {
      // Ignore
    }
  }, [newsletterSubscribers]);

  const publishedRecipes = useMemo(
    () =>
      allRecipes
        .filter((r) => r.publishing.status === 'published')
        .sort((a, b) => {
          const dateA = new Date(a.publishing.publishedAt || a.publishing.lastUpdatedAt).getTime();
          const dateB = new Date(b.publishing.publishedAt || b.publishing.lastUpdatedAt).getTime();
          return dateB - dateA;
        }),
    [allRecipes]
  );

  const toggleFavourite = (id: string) => {
    setFavouriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isFavourite = (id: string) => favouriteIds.includes(id);

  const upsertRecipe = (recipe: Recipe) => {
    setAllRecipes((prev) => {
      const idx = prev.findIndex((item) => item.id === recipe.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = recipe;
        return next;
      }
      return [recipe, ...prev];
    });
  };

  const deleteRecipe = (id: string) => {
    setAllRecipes((prev) => prev.filter((item) => item.id !== id));
  };

  const resetToStarterDataset = () => {
    setAllRecipes(STARTER_RECIPES);
  };

  const subscribeNewsletter = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(normalized)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (newsletterSubscribers.includes(normalized)) {
      return {
        ok: true,
        message: 'This address is already saved in your browser newsletter preview list.',
      };
    }
    setNewsletterSubscribers((prev) => [...prev, normalized]);
    return {
      ok: true,
      message:
        'Saved locally. Connect a Cloudflare Worker form endpoint to sync subscribers to your mailing list.',
    };
  };

  const logAttempt = (entry: Omit<PublishingAttemptLog, 'id' | 'timestamp'>) => {
    setAttemptLogs((prev) => [
      {
        ...entry,
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 24),
    ]);
  };

  return (
    <RecipeContext.Provider
      value={{
        allRecipes,
        publishedRecipes,
        favouriteIds,
        toggleFavourite,
        isFavourite,
        upsertRecipe,
        deleteRecipe,
        resetToStarterDataset,
        adsPreviewEnabled,
        setAdsPreviewEnabled,
        requireHumanApproval,
        setRequireHumanApproval,
        newsletterSubscribers,
        subscribeNewsletter,
        attemptLogs,
        logAttempt,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
};

export function useRecipes() {
  const ctx = useContext(RecipeContext);
  if (!ctx) {
    throw new Error('useRecipes must be used within a RecipeProvider');
  }
  return ctx;
}
