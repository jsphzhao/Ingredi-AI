export type AmountSize = "small" | "medium" | "large";

export type AppStep =
  | "capture"
  | "detecting"
  | "confirm"
  | "recipes"
  | "recipe-detail";

export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  amountSize: AmountSize;
  almostEmpty: boolean;
}

export interface CapturedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

export interface RecipeSummary {
  id: string;
  title: string;
  description: string;
  matchScore: number;
  ingredientsUsed: string[];
  missingIngredients: string[];
  cookTimeMinutes: number;
  servings: number;
  tags: string[];
  popularityNote: string;
}

export interface RecipeDetail extends RecipeSummary {
  steps: string[];
  fullIngredients: { name: string; amount: string }[];
}

export interface PantryProfile {
  staples: string[];
  commonIngredients: string[];
  dietaryPreferences: string[];
  favoriteRecipeTitles: string[];
}

export const PANTRY_STAPLES = [
  "Salt",
  "Black pepper",
  "Olive oil",
  "Butter",
  "Garlic powder",
  "Flour",
  "Sugar",
  "Soy sauce",
] as const;

export const AMOUNT_LABELS: Record<AmountSize, string> = {
  small: "Small amount",
  medium: "Medium amount",
  large: "Large amount",
};
