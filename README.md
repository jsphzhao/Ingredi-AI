# Ingredi-AI

AI-powered cooking assistant for CS311. Photograph ingredients, confirm what you have, get ranked recipe suggestions, and follow step-by-step cooking instructions.

Based on the Ingredi-AI high-fidelity prototype spec.

## Features

1. **Photo capture** — Upload or take photos (multiple supported), with tips for good lighting and label visibility
2. **Ingredient detection** — Gemini vision identifies ingredients and reads packaged labels
3. **Confirmation** — Edit, remove, add ingredients; set quantities and “almost empty”; quick-add pantry staples
4. **Quantity estimates** — Rough amounts (small / medium / large) plus free-text quantities
5. **Recipe matching** — AI-generated recipes ranked by ingredient match, cook time, missing items, and preferences
6. **Step-by-step guide** — Detailed instructions when you pick a recipe
7. **Pantry profile** — Saved in `localStorage` (staples, dietary prefs, recent ingredients, favorites)

## Setup

```bash
cd Ingredi-AI
npm install
```

Copy `.env.example` to `.env` and add your Gemini API key:

```
VITE_GEMINI_API_KEY=your_key_here
```

You can reuse the same key as other CS311 projects in this folder.

```bash
npm run dev
```

Open http://localhost:5173

### Testing on your phone

```bash
npm run dev -- --host
```

1. Connect your phone and computer to the **same Wi‑Fi**.
2. Open the **Network** URL from the terminal on your phone.
3. The app shows a **Use on your phone** banner on desktop with a copyable link when you visit via the network URL.

**Camera on your phone:** Browsers block live camera preview over plain HTTP (except on `localhost`). Use the **Take photo** button—it opens your phone’s built-in camera and works without HTTPS.

If the page does not load, allow incoming connections for Node or your terminal in **System Settings → Network → Firewall** (macOS).

## Build

```bash
npm run build
npm run preview
```

## Security note

The API key is bundled in the client for this prototype. Use a backend proxy in production. Do not commit `.env`.
