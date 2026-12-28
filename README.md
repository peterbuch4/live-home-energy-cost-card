# Live Home Energy Cost Card

A supplier-independent Home Assistant dashboard card for monitoring the cost of electricity as you use it.

**Private test version 0.1.4.** This project is not released publicly or submitted to HACS yet.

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

## Manual installation (testing)

1. Copy `live-home-energy-cost-card.js` into the Home Assistant configuration directory's `www` folder.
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

## Development status

Tested with simulated energy sensors in Home Assistant, including the visual editor, supplier themes, section expand/collapse, browser refresh persistence, iPhone scrolling, recorded-history graph and next tariff countdown. Testing with live installations and final release documentation remain outstanding. No public release has been created.

This is an independent community project and is not affiliated with any energy supplier or Home Assistant. Supplier names are used for identification; colour presets are not official branding.
