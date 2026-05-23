import { useState } from "react";
import type { PantryProfile } from "../types";

interface PantryPanelProps {
  pantry: PantryProfile;
  onUpdate: (pantry: PantryProfile) => void;
}

export function PantryPanel({ pantry, onUpdate }: PantryPanelProps) {
  const [open, setOpen] = useState(false);
  const [prefsInput, setPrefsInput] = useState(
    pantry.dietaryPreferences.join(", ")
  );

  return (
    <aside className="pantry-panel">
      <button
        type="button"
        className="pantry-toggle"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {open ? "Hide" : "My pantry"} profile
      </button>

      {open && (
        <div className="pantry-content card">
          <h2>7. Your pantry profile</h2>
          <p className="lead">
            Saved locally so future scans are faster. Add staples and preferences
            you usually have on hand.
          </p>

          <h3>Pantry staples</h3>
          <p className="hint">Comma-separated — e.g. salt, oil, pepper</p>
          <input
            type="text"
            className="input"
            value={pantry.staples.join(", ")}
            onChange={(e) =>
              onUpdate({
                ...pantry,
                staples: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />

          <h3>Dietary preferences</h3>
          <input
            type="text"
            className="input"
            placeholder="vegetarian, gluten-free, low sodium…"
            value={prefsInput}
            onChange={(e) => setPrefsInput(e.target.value)}
            onBlur={() =>
              onUpdate({
                ...pantry,
                dietaryPreferences: prefsInput
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />

          {pantry.commonIngredients.length > 0 && (
            <>
              <h3>Recently used ingredients</h3>
              <p className="chip-row">
                {pantry.commonIngredients.slice(0, 12).map((item) => (
                  <span key={item} className="tag">
                    {item}
                  </span>
                ))}
              </p>
            </>
          )}

          {pantry.favoriteRecipeTitles.length > 0 && (
            <>
              <h3>Favorite recipes</h3>
              <ul className="favorites-list">
                {pantry.favoriteRecipeTitles.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
