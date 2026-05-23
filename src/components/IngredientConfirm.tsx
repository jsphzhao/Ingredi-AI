import { useState } from "react";
import {
  AMOUNT_LABELS,
  PANTRY_STAPLES,
  type AmountSize,
  type Ingredient,
} from "../types";

interface IngredientConfirmProps {
  ingredients: Ingredient[];
  pantryStaples: string[];
  onChange: (ingredients: Ingredient[]) => void;
  onContinue: () => void;
  onRetake: () => void;
  disabled?: boolean;
}

export function IngredientConfirm({
  ingredients,
  pantryStaples,
  onChange,
  onContinue,
  onRetake,
  disabled,
}: IngredientConfirmProps) {
  const [newName, setNewName] = useState("");

  const update = (id: string, patch: Partial<Ingredient>) => {
    onChange(
      ingredients.map((i) => (i.id === id ? { ...i, ...patch } : i))
    );
  };

  const remove = (id: string) => {
    onChange(ingredients.filter((i) => i.id !== id));
  };

  const addIngredient = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (ingredients.some((i) => i.name.toLowerCase() === trimmed.toLowerCase()))
      return;
    onChange([
      ...ingredients,
      {
        id: `ing-manual-${Date.now()}`,
        name: trimmed,
        quantity: "medium amount",
        amountSize: "medium",
        almostEmpty: false,
      },
    ]);
    setNewName("");
  };

  const addStaple = (staple: string) => {
    if (ingredients.some((i) => i.name.toLowerCase() === staple.toLowerCase()))
      return;
    onChange([
      ...ingredients,
      {
        id: `staple-${Date.now()}-${staple}`,
        name: staple,
        quantity: "pantry staple",
        amountSize: "medium",
        almostEmpty: false,
      },
    ]);
  };

  const availableStaples = Array.from(
    new Set([...PANTRY_STAPLES, ...pantryStaples])
  );

  return (
    <section className="card" aria-labelledby="confirm-heading">
      <h2 id="confirm-heading">3. Confirm your ingredients</h2>
      <p className="lead">
        We found these items. Remove mistakes, add missing ingredients, and
        adjust quantities before we suggest recipes.
      </p>

      {ingredients.length > 0 && (
        <p className="found-summary" aria-live="polite">
          <strong>We found:</strong>{" "}
          {ingredients.map((i) => i.name).join(", ")}. Is this correct?
        </p>
      )}

      <ul className="ingredient-list">
        {ingredients.map((ing) => (
          <li key={ing.id} className="ingredient-row">
            <div className="ingredient-fields">
              <input
                type="text"
                className="input"
                value={ing.name}
                onChange={(e) => update(ing.id, { name: e.target.value })}
                aria-label="Ingredient name"
                disabled={disabled}
              />
              <input
                type="text"
                className="input input-sm"
                value={ing.quantity}
                onChange={(e) => update(ing.id, { quantity: e.target.value })}
                placeholder="e.g. 2 eggs, half bag"
                aria-label="Quantity"
                disabled={disabled}
              />
              <select
                className="input input-sm"
                value={ing.amountSize}
                onChange={(e) =>
                  update(ing.id, { amountSize: e.target.value as AmountSize })
                }
                aria-label="Amount size"
                disabled={disabled}
              >
                {(Object.keys(AMOUNT_LABELS) as AmountSize[]).map((size) => (
                  <option key={size} value={size}>
                    {AMOUNT_LABELS[size]}
                  </option>
                ))}
              </select>
            </div>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={ing.almostEmpty}
                onChange={(e) =>
                  update(ing.id, { almostEmpty: e.target.checked })
                }
                disabled={disabled}
              />
              Almost empty
            </label>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => remove(ing.id)}
              disabled={disabled}
              aria-label={`Remove ${ing.name}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div className="add-row">
        <input
          type="text"
          className="input"
          placeholder="Add missing ingredient…"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addIngredient(newName);
            }
          }}
          disabled={disabled}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => addIngredient(newName)}
          disabled={disabled || !newName.trim()}
        >
          Add
        </button>
      </div>

      <div className="staples-section">
        <h3>Quick add pantry staples</h3>
        <div className="chip-row">
          {availableStaples.map((staple) => {
            const added = ingredients.some(
              (i) => i.name.toLowerCase() === staple.toLowerCase()
            );
            return (
              <button
                key={staple}
                type="button"
                className={`chip ${added ? "chip-added" : ""}`}
                onClick={() => addStaple(staple)}
                disabled={disabled || added}
              >
                {added ? "✓ " : "+ "}
                {staple}
              </button>
            );
          })}
        </div>
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={onContinue}
          disabled={disabled || ingredients.length === 0}
        >
          Find recipes
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onRetake}
          disabled={disabled}
        >
          Retake photos
        </button>
      </div>
    </section>
  );
}
