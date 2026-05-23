import type { RecipeDetail as RecipeDetailType } from "../types";

interface RecipeDetailProps {
  recipe: RecipeDetailType;
  onBack: () => void;
  onSaveFavorite: () => void;
  isFavorite: boolean;
}

export function RecipeDetailView({
  recipe,
  onBack,
  onSaveFavorite,
  isFavorite,
}: RecipeDetailProps) {
  return (
    <section className="card recipe-detail" aria-labelledby="detail-heading">
      <button type="button" className="btn btn-ghost back-btn" onClick={onBack}>
        ← Back to recipes
      </button>

      <h2 id="detail-heading">6. {recipe.title}</h2>
      <p className="lead">{recipe.description}</p>

      <div className="detail-meta">
        <span>{recipe.cookTimeMinutes} min</span>
        <span>{recipe.servings} servings</span>
        <span>{recipe.matchScore}% ingredient match</span>
      </div>

      <h3>Ingredients</h3>
      <ul className="detail-ingredients">
        {recipe.fullIngredients.map((item) => (
          <li key={item.name}>
            <strong>{item.amount}</strong> {item.name}
          </li>
        ))}
      </ul>

      <h3>Step-by-step instructions</h3>
      <ol className="steps-list">
        {recipe.steps.map((step, i) => (
          <li key={i}>
            <span className="step-num">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onSaveFavorite}
          disabled={isFavorite}
        >
          {isFavorite ? "Saved to favorites" : "Save to favorites"}
        </button>
      </div>
    </section>
  );
}
