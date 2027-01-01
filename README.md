
# Epever Solar for Home Assistant

**Created by Davit Basiladze.**

Register behavior was checked with Solar Guardian and read-only data from the target inverter.

One Marketplace repository installs the Epever Solar integration and its dashboard card together. During device setup, Home Assistant asks once for the inverter name, IP address, TCP port, and Modbus unit ID, then checks the connection before adding the device. After setup, add the card from the dashboard card picker. It links the inverter's sensors and Charging Mode, Discharging Mode, and Battery Control (SOC/Voltage) controls automatically, so no YAML or entity IDs are needed.

![Epever Solar dashboard preview](preview.svg)

## What it includes

- Live PV1, PV2, and total solar power, with voltage and current readings
- Battery voltage, current, power, state of charge, charging stage, and charge/discharge direction
- Grid and home/load voltage, current, frequency, and power
- Inverter operating and grid status, plus reported fault details
- Daily and lifetime generated and load-used energy totals when the inverter exposes those counters
- Home Assistant selectors for Charging Mode, Discharging Mode, and Battery Control Mode (Voltage/SOC)
- A bundled energy-flow card, registered automatically and ready to add from the dashboard card picker

The card shows solar, battery, grid, and home flow in one responsive view, plus detailed readings and energy totals. Adding it does not create or modify a dashboard; you choose where it appears. Battery flow settles to **Idle** near zero while the inverter's raw flow status remains available in Diagnostics. The inverter output source and fault health are shown separately near the top of the card. Unverified register readings are kept in the collapsible Diagnostics section, and energy totals use the full card width.

The PV, home, and grid display ranges are editable in the card settings: type a whole-watt value, then press Done/Enter or tap outside the field. The up/down controls change it by 1 W. The editor preserves focus while typing, validates the range (1–1,000,000 W), and keeps the last valid value if the entry is invalid. These values set the visual scale for the PV bar and Home/Grid rings only; they do not limit inverter output, and remain hidden on the dashboard. Daily **Load used** is calculated from the change in the cumulative load-energy counter since local midnight, so it remains useful when an inverter's daily counter stays at zero. Raw daily counters remain available in Diagnostics. Home Assistant recorder history is used to find the counter value at the start of the day; if that history is unavailable, the card uses a non-zero daily counter when provided. When added from the card picker, entity IDs are linked to the configured inverter automatically, including when the device has a custom name or entity IDs have been renamed.

## Change the inverter IP address (1.0.19+)

Version 1.0.20 fixes an HTTP 500 error when opening the setup or Reconfigure form in the Home Assistant UI. It retains the existing entry and dashboard.

If DHCP changes the Wi-Fi adapter's IP address, there is no need to delete and re-add the integration. Go to **Settings → Devices & services → Epever Solar → ⋮ → Reconfigure** and edit the address (or hostname), TCP port or unit ID. Existing values are prefilled. The integration first tests the new connection with a read; if validation fails, the previous configuration is kept. A successful change reloads only that integration entry.

Use this for the **same physical inverter**: a responding Modbus endpoint does not establish a unique hardware serial number. Existing entity IDs, device identity, name, options, locally stored energy totals and Home Assistant history are retained; there can be a brief measurement gap during reload. The current address/port/unit ID is checked against other configured entries, and the original entry's unique ID is never reassigned. If a different inverter later uses a freed old address, adding it separately allocates a non-conflicting ID.

## Card language (1.0.18)

Open the dashboard in edit mode, edit the Epever Solar Dashboard card, and choose **Dashboard language / დეშბორდის ენა** in its Config tab: **English** or **ქართული**. The preview switches immediately; Save stores the selection with the individual card. Existing cards default to English and may be switched to Georgian at any time. All built-in card labels, messages, mode display names, diagnostics and statistics are translated. The raw entity states, service option values, entity IDs, settings and user-customized titles remain unchanged. Home Assistant's global UI language is independent; the integration also includes Georgian translations for its native setup/options and entity names.

For manual YAML, set `language: ka` for Georgian or `language: en` for English.

## Connection health and energy statistics (1.0.17)

The bundled card now includes two expandable sections: **Connection health** and **Energy statistics**. Existing dashboards are not rewritten.

- Connection status, last successful update, most recent response time, consecutive failed polls and success percentage over the last 20 polls.
- The first two consecutive failed polls retain the last valid measurement snapshot, visibly marked stale. The third marks live measurements unavailable. Successful polling recovers automatically. Data is also stale after 10 seconds without a successful poll.
- For automations require the new **Data Fresh** connectivity binary sensor to be On before using live readings. Existing mode controls reject writes while stale. Physical fault status is unavailable while stale; an old fault is not treated as current.
- Download diagnostics from the integration's three-dot menu: current register snapshot and up to 24 hours of raw register samples (one every five minutes in memory, reset on restart). No host address or credentials are included.

The **Today / Month / Year** tabs show generation, calculated load usage, battery charge/discharge, grid import and estimated direct solar savings. Calendar periods use the Home Assistant time zone. Native cumulative counters provide generation and load deltas; battery and grid energy are estimated from measured power. Missing samples are excluded, and periods with incomplete coverage are labelled partial. New statistics begin tracking after installation, not retroactively; native daily generation remains available where supported. In-progress accounting is saved locally about once per minute and on orderly unload; an abrupt power loss can lose the last minute of sampled energy.

For optional estimates, go to **Settings → Devices & services → Epever Solar → Configure** and enter the battery capacity in kWh, a display-only reserve SOC percentage and electricity tariff in your Home Assistant currency/kWh. A zero capacity or tariff disables its estimate. Runtime depends on reported SOC and current battery discharge power; it is not a cutoff or control. Estimated direct solar savings exclude battery storage, exports, fixed charges and other bill components. These options never change inverter settings.

The new sensors can also be used in other dashboards independently, including cumulative battery charge/discharge and grid import energy sensors. The bundled card auto-discovers them; there is no separate dashboard package to install.

## Compatibility

Supported PyModbus versions remain 3.11.2 through 3.17.x, including the 3.17.0 requirement in Home Assistant 2027.1. Starting with version 1.0.16, inverter data is polled every 3 seconds under normal communication conditions (previously 5 seconds). Existing sensor IDs and mode selectors are preserved; reads and writes remain serialized.

This release targets Epever HP-AH hybrid inverters using an Epever Wi-Fi adapter configured as a **TCP Server**. The confirmed device in the development setup is an HP5542-AH hybrid inverter. Other models may use different Modbus registers and are not claimed as compatible yet.

The adapter must be reachable from Home Assistant on the local network. The default port is `9999` and the default Modbus unit ID is `1`.

## Install from the Home Assistant Marketplace (2026.11 and later)

1. Open **Settings → Marketplace** and search for **Epever Solar**.
2. Open **Epever Solar** and select **Install**. Restart Home Assistant if prompted.
3. If the setup form does not open automatically, go to **Settings → Devices & services → Add integration** and search for **Epever Solar**.

If the listing has not appeared in your catalog yet, use **Settings → Marketplace → Add from link**. Paste `https://github.com/DavitBasiladze/lovelace-epever-solar`, select **Add**, and choose **Integration** if prompted. Then open the listing and install it.

Already installed from the GitHub link? No reinstall is needed. Marketplace treats the existing install as a catalog repository once it sees the listing.

The setup form asks for:

| Field | Example | Purpose |
| --- | --- | --- |
| Device name | `Epever Solar` | Home Assistant device and default dashboard entity prefix |
| IP address or hostname | `your-inverter.local` | Address of the Epever Wi-Fi adapter |
| TCP port | `9999` | Adapter's TCP Server port |
| Modbus unit ID | `1` | Device address on the Modbus link |

The integration attempts a live read before saving the device. If it cannot connect, check the IP, TCP Server mode, port, unit ID, and network access from Home Assistant. Each inverter needs its own network details. After the device is added, open a dashboard in edit mode, choose **Add card**, and select **Epever Solar Dashboard**. The card picker fills in the detected Epever entities automatically. Changing a control writes the selected mode to the inverter and refreshes its displayed value. The card editor lets you set the PV, home, and grid ranges; those limits stay hidden on the dashboard.

[`dashboard-example.yaml`](dashboard-example.yaml) is an optional manual example for people who want to place the card inside an existing dashboard. It is not part of the normal installation.

## HACS on Home Assistant 2026.10 and earlier

1. Open **HACS** and search for **Epever Solar**.
2. If it does not appear, open **HACS → ⋮ → Custom repositories**, paste the GitHub URL, and select **Integration**.
3. Download **Epever Solar**, restart Home Assistant, then add it from **Settings → Devices & services → Add integration**. Enter the inverter's network details once. Then add **Epever Solar Dashboard** from any dashboard's card picker; the card links the detected entities automatically.

The bundled card is served from the integration; install only this repository. Do not add a second copy as a separate dashboard repository.

## Community catalog

Epever Solar is listed in the default community catalog used by Marketplace and HACS. See the [merged catalog submission](https://github.com/hacs/default/pull/15884).

## License

MIT. See [`LICENSE`](LICENSE).
