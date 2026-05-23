import { useCallback, useState } from "react";
import { IngredientConfirm } from "./components/IngredientConfirm";
import { PhoneAccessInfo } from "./components/PhoneAccessInfo";
import { PantryPanel } from "./components/PantryPanel";
import { PhotoCapture } from "./components/PhotoCapture";
import { RecipeDetailView } from "./components/RecipeDetail";
import { RecipeList } from "./components/RecipeList";
import {
  detectIngredients,
  fileToBase64,
  generateRecipes,
  generateRecipeSteps,
} from "./services/gemini";
import {
  addFavoriteRecipe,
  loadPantry,
  rememberIngredients,
  savePantry,
} from "./services/pantry";
import type {
  AppStep,
  CapturedPhoto,
  Ingredient,
  PantryProfile,
  RecipeDetail,
  RecipeSummary,
} from "./types";

const STEPS: { id: AppStep; label: string }[] = [
  { id: "capture", label: "Photo" },
  { id: "confirm", label: "Confirm" },
  { id: "recipes", label: "Recipes" },
  { id: "recipe-detail", label: "Cook" },
];

export default function App() {
  const [step, setStep] = useState<AppStep>("capture");
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeDetail | null>(
    null
  );
  const [pantry, setPantry] = useState<PantryProfile>(() => loadPantry());
  const [error, setError] = useState<string | null>(null);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [loadingSteps, setLoadingSteps] = useState(false);

  const clearPhotos = useCallback(() => {
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPhotos([]);
  }, [photos]);

  const handleDetect = useCallback(async () => {
    if (photos.length === 0) return;
    setError(null);
    setStep("detecting");

    try {
      const images = await Promise.all(
        photos.map(async (p) => ({
          base64: await fileToBase64(p.file),
          mimeType: p.file.type || "image/jpeg",
        }))
      );

      const detected = await detectIngredients(
        images,
        pantry.staples,
        pantry.commonIngredients
      );

      setIngredients(detected);
      setStep("confirm");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not detect ingredients."
      );
      setStep("capture");
    }
  }, [photos, pantry.staples, pantry.commonIngredients]);

  const handleFindRecipes = useCallback(async () => {
    if (ingredients.length === 0) return;
    setError(null);
    setLoadingRecipes(true);
    setStep("recipes");

    const updatedPantry = rememberIngredients(
      ingredients.map((i) => i.name)
    );
    setPantry(updatedPantry);

    try {
      const results = await generateRecipes(
        ingredients,
        updatedPantry.staples,
        updatedPantry.dietaryPreferences
      );
      setRecipes(results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate recipes."
      );
      setStep("confirm");
    } finally {
      setLoadingRecipes(false);
    }
  }, [ingredients]);

  const handleSelectRecipe = useCallback(
    async (recipe: RecipeSummary) => {
      setError(null);
      setLoadingSteps(true);
      try {
        const detail = await generateRecipeSteps(recipe, ingredients);
        setSelectedRecipe(detail);
        setStep("recipe-detail");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load recipe instructions."
        );
      } finally {
        setLoadingSteps(false);
      }
    },
    [ingredients]
  );

  const handleSaveFavorite = useCallback(() => {
    if (!selectedRecipe) return;
    setPantry(addFavoriteRecipe(selectedRecipe.title));
  }, [selectedRecipe]);

  const handleStartOver = useCallback(() => {
    clearPhotos();
    setIngredients([]);
    setRecipes([]);
    setSelectedRecipe(null);
    setError(null);
    setStep("capture");
  }, [clearPhotos]);

  const updatePantry = useCallback((profile: PantryProfile) => {
    savePantry(profile);
    setPantry(profile);
  }, []);

  const stepIndex = (id: AppStep) => {
    if (id === "detecting") return 0;
    if (id === "capture") return 0;
    if (id === "confirm") return 1;
    if (id === "recipes") return 2;
    return 3;
  };

  const currentStepIndex =
    step === "detecting" ? 0 : stepIndex(step);

  return (
    <div className="app">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              🥗
            </span>
            <div>
              <h1>Ingredi-AI</h1>
              <p className="tagline">
                Snap ingredients → confirm → get recipes &amp; step-by-step
                guides
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleStartOver}
          >
            Start over
          </button>
        </div>
      </header>

      <nav className="step-nav" aria-label="Progress">
        <ol>
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              className={
                i < currentStepIndex
                  ? "done"
                  : i === currentStepIndex
                    ? "active"
                    : ""
              }
            >
              <span className="step-dot">{i + 1}</span>
              {s.label}
            </li>
          ))}
        </ol>
      </nav>

      <main className="main">
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        <PhoneAccessInfo />
        <PantryPanel pantry={pantry} onUpdate={updatePantry} />

        {step === "capture" && (
          <PhotoCapture
            photos={photos}
            onPhotosChange={setPhotos}
            onDetect={handleDetect}
          />
        )}

        {step === "detecting" && (
          <section className="card" aria-busy="true">
            <h2>2. Detecting ingredients…</h2>
            <div className="loading" role="status">
              <span className="spinner" aria-hidden="true" />
              Analyzing your photos with AI vision…
            </div>
          </section>
        )}

        {step === "confirm" && (
          <IngredientConfirm
            ingredients={ingredients}
            pantryStaples={pantry.staples}
            onChange={setIngredients}
            onContinue={handleFindRecipes}
            onRetake={() => {
              setIngredients([]);
              setStep("capture");
            }}
          />
        )}

        {step === "recipes" && (
          <RecipeList
            recipes={recipes}
            onSelect={handleSelectRecipe}
            loading={loadingRecipes}
          />
        )}

        {step === "recipe-detail" && selectedRecipe && (
          <RecipeDetailView
            recipe={selectedRecipe}
            onBack={() => setStep("recipes")}
            onSaveFavorite={handleSaveFavorite}
            isFavorite={pantry.favoriteRecipeTitles.includes(
              selectedRecipe.title
            )}
          />
        )}

        {loadingSteps && (
          <div className="loading-overlay" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading cooking steps…
          </div>
        )}
      </main>

      <footer className="site-footer">
        <p>
          Ingredi-AI. AI suggestions may be inaccurate; verify ingredients,
          allergens, and food safety before cooking.
        </p>
      </footer>
    </div>
  );
}
