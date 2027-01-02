# Live Home Energy Cost Card

A supplier-independent Home Assistant dashboard card for monitoring the cost of electricity as you use it.

**Works with compatible Home Assistant power and tariff sensors, regardless of your energy supplier.** No supplier-specific integration is required. The card does not fetch tariffs or account balances from suppliers directly.

[Buy Me a Coffee](https://buymeacoffee.com/peterbuch4)

## Choose your setup

Choose **Quick Setup** for a compact gauge, cost totals and an optional monthly payment overview. **Advanced Setup** gives you the full dashboard, including history, budget, tariff countdown and solar export.

New cards added through the visual picker start in Quick Setup. Existing dashboards keep their full layout without YAML changes. Switching modes preserves your sensor selections and advanced settings. Save the card to remember your choice.

Select a power sensor and tariff. Add cost sensors for today, yesterday and this month. Enter a monthly Direct Debit for the payment comparison. The projection uses the current calendar month’s daily average.

For YAML, set `setup_mode: quick` or `setup_mode: advanced`. Omitting this setting keeps the full layout.

## Screenshots

![Octopus Energy, British Gas and EDF Energy themes](screenshots-uk-suppliers.jpg)

![OVO Energy, ScottishPower and the expanded E.ON Next view](screenshots-more-themes.jpg)

![Example US dollar, Australian dollar and Canadian dollar configurations](screenshots-international.jpg)

The screenshots use illustrative data and are not official supplier tariffs. International examples show live pricing; historical totals are blank until compatible cost sensors in the selected currency are configured. GBP, EUR, USD, AUD, CAD and NZD are supported.

## Features

- Live cost per hour, with a configurable gauge and W/kW/MW power conversion.
- Manual fixed-rate, peak/off-peak or automatic tariff-sensor pricing.
- Optional next-rate sensor and countdown, including a separate timestamp sensor where needed.
- Today, yesterday, weekly, monthly and yearly recorded costs.
- Daily usage and standing-charge breakdown, monthly budget, direct debit comparison and estimated month-end costs.
- Recorded cost-per-hour graph and optional solar/export income with net costs.
- Seven independent colour presets, automatic supplier colours and custom colours.
- Custom supplier and card names; GBP, EUR, USD, AUD, CAD and NZD.
- Configurable expanded, collapsed and hidden sections. Optional browser-local section memory.
- Visual configuration editor; no required supplier-specific integration.

## Find a sensor in the visual editor

Click an entity field to open its searchable list. Type part of a name or entity ID, then click the matching result to apply it. Results update as you type. The list shows up to 60 matches; search to narrow it further. Try `next_rate` or combine words such as `import next rate`. Your current selection stays visible until you choose a replacement or clear it.

For a tariff countdown, choose the next **import** rate for the same meter as your current rate. The editor labels import and export when the sensor provides that information. Unknown and unavailable sensors appear after available ones (except the current selection). Use **Clear selection** to remove an optional entity. If you know the exact entity ID, paste it into the search field and click **Apply exact entity ID** (or press Enter). The editor displays its loaded version above the settings; if you still see the old native dropdown after updating, refresh Home Assistant and check for duplicate or outdated JavaScript resources.

## Install from Marketplace

1. Open **Settings → Marketplace** in Home Assistant.
2. Search for **Live Home Energy Cost Card** and download it.
3. Refresh the browser, add the card to a dashboard, and configure your power sensor and tariff using the visual editor.

No custom repository is required: the card is included in the default Marketplace catalogue.

If the card does not appear yet, allow time for the Marketplace catalogue to refresh, or open **Custom repositories** and add `https://github.com/peterbuch4/live-home-energy-cost-card` as a **Dashboard** repository (Plugin in older versions).

## Manual installation

1. Download `live-home-energy-cost-card.js` from the [releases page](https://github.com/peterbuch4/live-home-energy-cost-card/releases) (or the repository root) and copy it into the Home Assistant configuration directory's `www` folder.
2. In **Settings → Dashboards → Resources**, register `/local/live-home-energy-cost-card.js` as a JavaScript module.
3. Refresh the browser and add **Live Home Energy Cost** using the card picker or manual YAML editor.
4. Choose your electricity power sensor and tariff configuration in the visual editor.

Example minimal configuration (replace the entity and rate with your own):

```yaml
type: custom:live-home-energy-cost-card
power_entity: sensor.your_grid_import_power
power_unit: auto
power_direction: positive
currency: GBP
rate_mode: fixed
rate: 27.1
theme: teal
```

If the sensor reports negative values when importing, select **Negative values = import**. Live cost reflects the configured power measurement; use actual grid import power for purchased-electricity cost, not whole-house load if solar or battery supplies the house.

### Optional data

For historical totals, select compatible monetary sensors that report the actual costs for each period, in the chosen currency. Costs are not retrospectively estimated using the current tariff. If a total includes standing charges, the card does not add them again. The graph requires a recorded live-cost-per-hour sensor, and it may initially be sparse if Recorder has only recently started collecting history.

For automatic tariff mode, specify the current rate sensor's units (major or minor currency units per kWh). A next-rate sensor can optionally provide its future start using a time-zone-aware ISO timestamp attribute (default `start`) or a separate timestamp sensor.

The monthly payment forecast uses a simple calendar-month daily average. It compares electricity-only payment with electricity costs and does not represent the supplier account balance. Solar export income can optionally be included in the payment comparison.

## Regression tests

Run `node tests/entity-picker.cjs` to exercise all 14 sensor fields, including selection, replacement, clearing, exact-ID entry and configuration persistence with mocked Home Assistant state. For browser testing, install Playwright and Chromium, then run `node tests/entity-picker-browser.cjs`.

## Development status

Tested with simulated energy sensors in Home Assistant, including the visual editor, supplier themes, section expand/collapse, browser refresh persistence, iPhone scrolling, recorded-history graph and next tariff countdown. Feedback from live installations and different countries is welcome. Please report issues with your Home Assistant version, card version, sensor units and a redacted card configuration; never include credentials or personal data.

This is an independent community project and is not affiliated with any energy supplier or Home Assistant. Supplier names are used for identification; colour presets are not official branding.

## Licence

MIT — see [LICENSE](LICENSE).


## Support development

If you find this card useful and would like to support future development, you are welcome to buy me a coffee. All contributions are entirely optional and the card will always remain free.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/peterbuch4)
