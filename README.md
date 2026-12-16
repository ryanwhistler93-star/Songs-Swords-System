# Songs & Swords

A custom d100 tabletop roleplaying system for Foundry VTT v14.

## Structure

- `system.json` — Foundry system package metadata
- `template.json` — default actor and item templates
- `scripts/system.js` — registration and bootstrapping logic
- `templates/` — actor and item sheet templates
- `styles/` — `system.css` (base), `parchment.css` (paper look), `layout.css` and `compact.css` (dense layout)
- `assets/paper-texture.webp` — seamless paper texture tile
- `macros/` — GM helper macros
- `lang/en.json` — localization strings

## Installation

1. In Foundry VTT, go to **Game Systems → Install System**.
2. Paste the manifest URL: `https://github.com/ryanwhistler93-star/Songs-Swords-System/releases/latest/download/system.json`
3. Create a world using **Songs & Swords** and enjoy.

## Highlights

- Parchment-styled, compact sheets with a collapsible stats sidebar, Favorites tab, item preview tooltips and a compact mode.
- Specializations: each Profession can define any number of Specializations with features (level, action, resource gain/loss, placeable area). Characters choose one from level 11; features appear on the sheet, in chat and in the HUD.
- Token HUD above the hotbar with attributes, skills, weapons, spells, effects and Profession/Specialization/Race features.

## Notes

Built around Character, NPC, and Hazard/Trap actor sheets, with a growing library of custom mechanics: Conditions, Weapon Techniques, Category traits, shared Trackers, and more.

