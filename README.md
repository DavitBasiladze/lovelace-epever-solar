
# Epever Solar Dashboard

A polished, English-language Home Assistant Lovelace card for Epever solar systems. It brings PV production, battery state, grid import, home load, operating modes, and energy totals into one responsive view. The card is a single JavaScript file and has no external card dependencies.

**Created by Davit Basiladze.**

![Epever Solar Dashboard preview](preview.svg)

## Features

- Live PV total with an adjustable 0–15,000 W production bar by default, plus separate PV1 and PV2 readings; the maximum is hidden on the dashboard
- Battery state display that switches between state of charge and voltage according to the selected battery control mode
- Three separate Home Assistant select tiles for changing charging mode, discharging mode, and battery control mode
- Circular grid and home load indicators; set their scale limits in the card editor
- Battery, grid, PV and home voltage/current/power readings, available statuses, and temperatures
- Daily and lifetime energy totals, when those sensors are available
- Responsive layout for desktop and mobile

The design is an original dashboard style and does not contain Epever logos or proprietary artwork.

## Install from HACS

This is a Dashboard (frontend card) repository, separate from the Epever integration repository because HACS assigns each repository a single category.

Until it is accepted into the HACS default catalog, install it using HACS custom repositories:

1. In HACS, open the three-dot menu and choose Custom repositories.
2. Add https://github.com/DavitBasiladze/lovelace-epever-solar and choose Dashboard.
3. Download Epever Solar Dashboard.
4. Add the card resource if HACS does not register it automatically: /hacsfiles/lovelace-epever-solar/epever-solar.js, type JavaScript module.
5. Add the card using custom:epever-solar-dashboard, or adapt dashboard-example.yaml to create a new view.

After the HACS maintainers accept the repository into the default catalog, it will be searchable under HACS → Dashboard after their catalog scan.

For manual installation, copy epever-solar.js into /config/www/ and register /local/epever-solar.js as a JavaScript module resource.

## Configure entity IDs

The YAML example uses placeholder entity IDs such as sensor.epever_pv_power. Entity IDs differ between Home Assistant installations. Replace them with the IDs shown under Settings → Devices & services → Entities. Remove any optional mapping that your controller does not provide.

The main live values use these keys:

| Key | Purpose |
| --- | --- |
| pv_power | Total live PV production |
| grid_power | Current grid import |
| home_power | Current home/load power |
| battery_power | Signed battery power: positive while charging and negative while discharging |
| battery_flow | Battery charge/discharge status |
| soc | Battery state of charge from 0 to 100 |
| battery_voltage | Current battery voltage |
| charge_control_mode | Selector whose state includes Voltage or SOC |

All other mappings in the example are optional. If a selector or sensor has a different entity ID in your setup, update the corresponding value.

## Scale settings

Open the card editor to set PV bar maximum (W), Home ring maximum (W), and Grid ring maximum (W). The scale numbers appear in the editor only; the dashboard shows the PV bar and circular indicators without their maximum values. Defaults are 15,000 W for PV, 15,000 W for home, and 10,000 W for grid. Each value can be set from 1 to 1,000,000 W.

## Change inverter modes

The main card reports the currently selected charging mode, discharging mode, and battery control mode. To change them from the same dashboard, use the three separate select tiles in dashboard-example.yaml, located below the energy card. Map those tiles to the write-capable select entities provided by your Epever integration. The card editor changes display scales only; it does not change inverter modes.

## License

MIT. See LICENSE.

---

Created by **Davit Basiladze**.
