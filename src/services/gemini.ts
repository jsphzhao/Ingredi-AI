import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AmountSize, Ingredient, RecipeDetail, RecipeSummary } from "../types";

function getApiKey(): string {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key?.trim()) {
    throw new Error(
      "Missing Gemini API key. Add VITE_GEMINI_API_KEY to your .env file."
    );
  }
  return key.trim();
}

function extractJsonString(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

function parseJson<T>(raw: string, context: string): T {
  const jsonStr = extractJsonString(raw);
  if (!jsonStr) {
    throw new Error(`No ${context} data received from the AI. Please try again.`);
  }

  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    throw new Error(
      `Could not read ${context}. The AI response was incomplete — please try again.`
    );
  }
}

function getModel(temperature = 0.4, jsonMode = true) {
  const genAI = new GoogleGenerativeAI(getApiKey());
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature,
      maxOutputTokens: 8192,
      ...(jsonMode ? { responseMimeType: "application/json" as const } : {}),
    },
  });
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      if (!base64) reject(new Error("Failed to read image data."));
      else resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read the image file."));
    reader.readAsDataURL(file);
  });
}

export async function detectIngredients(
  images: { base64: string; mimeType: string }[],
  pantryStaples: string[],
  knownIngredients: string[]
): Promise<Ingredient[]> {
  const model = getModel(0.2);

  const imageParts = images.flatMap((img) => [
    { inlineData: { mimeType: img.mimeType, data: img.base64 } },
  ]);

  const prompt = `You are a kitchen vision assistant. Analyze ALL provided photos of ingredients (fridge, pantry, countertop, etc.).

Identify every visible food ingredient. For packaged items, read labels via OCR when possible (e.g. "black beans", "Greek yogurt", "soy sauce").

The user may already have these pantry staples available (do NOT list these unless clearly visible in photos): ${pantryStaples.join(", ") || "none"}.
Previously seen ingredients: ${knownIngredients.join(", ") || "none"}.

Respond ONLY with valid JSON (no markdown):
{
  "ingredients": [
    {
      "name": "string — common name, lowercase except proper nouns",
      "quantity": "string — rough estimate e.g. '2 eggs', 'half bag', '1 cup', 'small amount'",
      "amountSize": "small" | "medium" | "large",
      "almostEmpty": boolean
    }
  ]
}

Rules:
- Combine duplicates across multiple photos.
- Be honest about uncertainty; prefer fewer accurate items over guesses.
- Include 3-15 items when visible.`;

  const result = await model.generateContent([
    { text: prompt },
    ...imageParts,
    { text: "List all ingredients you can identify from these images." },
  ]);

  const text = result.response.text();
  if (!text) throw new Error("No response from Gemini.");

  const parsed = parseJson<{
    ingredients: {
      name: string;
      quantity?: string;
      amountSize?: AmountSize;
      almostEmpty?: boolean;
    }[];
  }>(text, "ingredient detection");

  return (parsed.ingredients ?? []).map((item, i) => ({
    id: `ing-${Date.now()}-${i}`,
    name: item.name,
    quantity: item.quantity ?? "medium amount",
    amountSize: item.amountSize ?? "medium",
    almostEmpty: item.almostEmpty ?? false,
  }));
}

export async function generateRecipes(
  ingredients: Ingredient[],
  pantryStaples: string[],
  dietaryPreferences: string[]
): Promise<RecipeSummary[]> {
  const model = getModel(0.5);

  const ingredientList = ingredients
    .map(
      (i) =>
        `${i.name} (${i.quantity}, ${i.amountSize}${i.almostEmpty ? ", almost empty" : ""})`
    )
    .join("; ");

  const prompt = `You are a creative home cooking assistant. Generate exactly 4 recipe suggestions using the user's confirmed ingredients.

User ingredients: ${ingredientList}
Pantry staples they usually have: ${pantryStaples.join(", ") || "none"}
Dietary preferences: ${dietaryPreferences.join(", ") || "none specified"}

Return JSON with this shape:
{
  "recipes": [
    {
      "id": "recipe-1",
      "title": "short title",
      "description": "one sentence",
      "matchScore": 85,
      "ingredientsUsed": ["from user list"],
      "missingIngredients": [],
      "cookTimeMinutes": 25,
      "servings": 2,
      "tags": ["quick"],
      "popularityNote": "uses 4/5 ingredients"
    }
  ]
}

Keep descriptions and notes brief. Rank by ingredient match, missing items, cook time, and dietary fit. Sort matchScore descending.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text?.trim()) {
    throw new Error("No recipe suggestions received. Please try again.");
  }

  const parsed = parseJson<{ recipes: RecipeSummary[] }>(text, "recipes");
  const recipes = parsed.recipes ?? [];
  if (recipes.length === 0) {
    throw new Error("No recipes were generated. Please try again.");
  }
  return recipes
    .map((r, i) => ({
      ...r,
      id: r.id || `recipe-${i + 1}`,
      tags: Array.isArray(r.tags) ? r.tags : [],
      ingredientsUsed: Array.isArray(r.ingredientsUsed) ? r.ingredientsUsed : [],
      missingIngredients: Array.isArray(r.missingIngredients)
        ? r.missingIngredients
        : [],
    }))
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
}

export async function generateRecipeSteps(
  recipe: RecipeSummary,
  ingredients: Ingredient[]
): Promise<RecipeDetail> {
  const model = getModel(0.3);

  const prompt = `Create detailed cooking instructions for: "${recipe.title}".

User has: ${ingredients.map((i) => i.name).join(", ")}
Recipe uses: ${recipe.ingredientsUsed.join(", ")}
Missing (user may skip or substitute): ${recipe.missingIngredients.join(", ") || "none"}

Respond ONLY with valid JSON (no markdown):
{
  "steps": ["string — clear numbered-style steps, 5-10 steps, beginner friendly"],
  "fullIngredients": [
    { "name": "string", "amount": "string" }
  ]
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text) throw new Error("No response from Gemini.");

  const parsed = parseJson<{
    steps: string[];
    fullIngredients: { name: string; amount: string }[];
  }>(text, "cooking instructions");

  return {
    ...recipe,
    steps: parsed.steps ?? [],
    fullIngredients: parsed.fullIngredients ?? [],
  };
}
