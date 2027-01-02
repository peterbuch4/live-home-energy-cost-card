# Changelog

## 2.0.0 — Quick and Advanced Setup

Choose **Quick Setup** for a compact gauge, cost totals and an optional monthly payment overview. **Advanced Setup** gives you the full dashboard, including history, budget, tariff countdown and solar export.

New cards added through the visual picker start in Quick Setup. Existing dashboards keep their full layout without YAML changes. Switching modes preserves your sensor selections and advanced settings. Save the card to remember your choice.

## 1.1.2 — Entity selector reliability

- Added explicit **Apply exact entity ID** for every sensor field, plus keyboard entry and exact-match prioritisation.
- Display the loaded editor version and selected sensor's entity ID, unit and availability.
- Added regression coverage for all 14 entity fields, selection persistence, replacement and clearing.
- Existing YAML and cost calculations are unchanged.

## 1.1.1 — Visual editor entity selection fix

- Reworked entity fields into searchable, clickable lists that apply the chosen entity directly.
- Shows entity names, IDs and units, keeps the selected entity visible and supports clearing selections.
- No changes to the card type, existing YAML configuration or cost calculations.

## 1.1.0 — Searchable sensor lists

- Added searchable sensor lists and documented Marketplace installation.

## 1.0.0 — Initial public version

- Live electricity cost gauge with flexible power and tariff inputs.
- Fixed, peak/off-peak and sensor-based pricing; optional next tariff countdown.
- Historical costs, budget, payment comparison, running-cost graph and solar export sections.
- Seven colour presets, supplier and card names, custom colours and six currencies.
- Visual configuration editor, collapsible sections and optional local section memory.
- Public installation documentation, screenshots, MIT licence and HACS validation.

Based on the tested 0.1.4 card; no runtime behaviour was changed for this version.

## 0.1.4 — Private test

- Optional next tariff sensor and automatic countdown.
- Independent standard colour presets and custom supplier name.
- Browser-local expanded-section memory.
- Original live gauge, visual editor, cost summaries, payment forecast, budget, recorded history and solar net-cost sections.

Not a public release.
