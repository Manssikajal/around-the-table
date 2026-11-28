export type PublicationStatus =
  | 'draft'
  | 'pending_review'
  | 'scheduled'
  | 'published'
  | 'rejected';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Challenging';

export type MealCategory =
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Desserts & Baking';

export type DietaryTag =
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-Free'
  | 'Dairy-Free';

export type BaseUnit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'oz'
  | 'cup'
  | 'tbsp'
  | 'tsp'
  | 'unit';

export type MeasurementMode = 'original' | 'metric' | 'cups' | 'oz';

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: BaseUnit;
  unitLabel?: string;
  notes?: string;
  group?: string;
  gramsPerCup?: number;
  gramsPerTbsp?: number;
  gramsPerUnit?: number;
  isLiquid?: boolean;
}

export interface InstructionStep {
  stepNumber: number;
  title?: string;
  text: string;
}

export interface NutritionEstimate {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  note: string;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  intro: string;
  cuisine: string;
  cuisineSlug: string;
  country: string;
  region: string;
  traditionType: 'Traditional Recipe' | 'Modern Adaptation';
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  servings: number;
  difficulty: DifficultyLevel;
  mealCategories: MealCategory[];
  dietaryTags: DietaryTag[];
  featured?: boolean;
  trending?: boolean;
  imageUrl: string;
  imageAlt: string;
  ingredients: Ingredient[];
  instructions: InstructionStep[];
  cookingTips: string[];
  substitutions: { original: string; substitute: string }[];
  nutritionEstimate?: NutritionEstimate;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
  publishing: {
    status: PublicationStatus;
    publishedAt?: string;
    scheduledDate?: string;
    scheduledTime?: string;
    timeZone?: string;
    lastUpdatedAt: string;
    authorNote?: string;
  };
}

export interface CuisineInfo {
  slug: string;
  name: string;
  country: string;
  region: 'Asia' | 'Europe' | 'Americas' | 'Middle East & Africa';
  tagline: string;
  introduction: string;
  pantryStaples: string[];
}

export interface PublishingAttemptLog {
  id: string;
  recipeId: string;
  recipeTitle: string;
  timestamp: string;
  outcome: 'local_edit' | 'not_connected';
  message: string;
}
