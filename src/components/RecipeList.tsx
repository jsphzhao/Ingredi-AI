import type { RecipeSummary } from "../types";

interface RecipeListProps {
  recipes: RecipeSummary[];
  onSelect: (recipe: RecipeSummary) => void;
  loading?: boolean;
}

export function RecipeList({ recipes, onSelect, loading }: RecipeListProps) {
  if (loading) {
    return (
      <section className="card" aria-busy="true">
        <h2>5. Finding recipes for you…</h2>
        <div className="loading" role="status">
          <span className="spinner" aria-hidden="true" />
          Matching ingredients to recipes…
        </div>
      </section>
    );
  }

  return (
    <section className="card" aria-labelledby="recipes-heading">
      <h2 id="recipes-heading">5. Choose a recipe</h2>
      <p className="lead">
        Ranked by how many of your ingredients they use, cook time, and what you
        might still need.
      </p>

      <ol className="recipe-list">
        {recipes.map((recipe, index) => (
          <li key={recipe.id}>
            <article className="recipe-card">
              <div className="recipe-rank">{index + 1}</div>
              <div className="recipe-body">
                <h3>{recipe.title}</h3>
                <p>{recipe.description}</p>
                <div className="recipe-meta">
                  <span className="badge badge-match">
                    {recipe.matchScore}% match
                  </span>
                  <span>{recipe.cookTimeMinutes} min</span>
                  <span>{recipe.servings} servings</span>
                </div>
                <p className="recipe-note">{recipe.popularityNote}</p>
                <p className="recipe-ingredients">
                  <strong>Uses:</strong> {recipe.ingredientsUsed.join(", ")}
                </p>
                {recipe.missingIngredients.length > 0 && (
                  <p className="recipe-missing">
                    <strong>Missing:</strong>{" "}
                    {recipe.missingIngredients.join(", ")}
                  </p>
                )}
                {recipe.tags.length > 0 && (
                  <div className="chip-row">
                    {recipe.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onSelect(recipe)}
                >
                  View steps
                </button>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
