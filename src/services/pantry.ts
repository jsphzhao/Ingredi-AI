import type { PantryProfile } from "../types";

const STORAGE_KEY = "ingredi-ai-pantry";

const DEFAULT_PANTRY: PantryProfile = {
  staples: ["Salt", "Black pepper", "Olive oil", "Butter"],
  commonIngredients: [],
  dietaryPreferences: [],
  favoriteRecipeTitles: [],
};

export function loadPantry(): PantryProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PANTRY };
    return { ...DEFAULT_PANTRY, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PANTRY };
  }
}

export function savePantry(profile: PantryProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function addFavoriteRecipe(title: string): PantryProfile {
  const pantry = loadPantry();
  if (!pantry.favoriteRecipeTitles.includes(title)) {
    pantry.favoriteRecipeTitles = [title, ...pantry.favoriteRecipeTitles].slice(
      0,
      20
    );
    savePantry(pantry);
  }
  return pantry;
}

export function rememberIngredients(names: string[]): PantryProfile {
  const pantry = loadPantry();
  const merged = new Set([
    ...pantry.commonIngredients.map((n) => n.toLowerCase()),
    ...names.map((n) => n.toLowerCase()),
  ]);
  pantry.commonIngredients = [...merged].map(
    (lower) =>
      names.find((n) => n.toLowerCase() === lower) ??
      pantry.commonIngredients.find((n) => n.toLowerCase() === lower) ??
      lower
  );
  savePantry(pantry);
  return pantry;
}

export function updatePantryStaples(staples: string[]): PantryProfile {
  const pantry = loadPantry();
  pantry.staples = staples;
  savePantry(pantry);
  return pantry;
}

export function updateDietaryPreferences(prefs: string[]): PantryProfile {
  const pantry = loadPantry();
  pantry.dietaryPreferences = prefs;
  savePantry(pantry);
  return pantry;
}
