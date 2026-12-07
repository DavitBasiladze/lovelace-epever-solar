
# Epever Solar for Home Assistant

**Created by Davit Basiladze.**

Epever Solar is an independent Home Assistant integration and dashboard maintained by Davit Basiladze.

One Marketplace repository installs the Epever Solar integration and its dashboard card together. During setup, Home Assistant asks once for the inverter name, IP address, TCP port, and Modbus unit ID, then checks the connection. The integration creates the dashboard, links its sensors, and adds Charging Mode, Discharging Mode, and Battery Control (SOC/Voltage) selectors. No YAML, entity IDs, or separate card download are needed.

![Epever Solar dashboard preview](preview.svg)

## What it includes

- Live PV1, PV2, and total solar power, with voltage and current readings
- Battery voltage, current, power, state of charge, charging stage, and charge/discharge direction
- Grid and home/load voltage, current, frequency, and power
- Inverter operating and grid status, plus reported fault details
- Daily and lifetime energy totals when the inverter exposes those counters
- Home Assistant selectors for Charging Mode, Discharging Mode, and Battery Control Mode (Voltage/SOC)
- A bundled energy-flow dashboard, created automatically during integration setup

The dashboard shows solar, battery, grid, and home flow in one responsive view, plus detailed readings and energy totals. Its PV, home, and grid display ranges are editable in card settings: enter a whole-watt value or use the up/down controls to change it by 1 W. The configured limits stay hidden on the dashboard. Entity IDs are linked to the configured inverter automatically, including when the device has a custom name or entity IDs have been renamed. The dashboard is added to the sidebar without changing existing dashboards or the default home page.

## Compatibility

This release targets Epever HP-AH hybrid inverters using an Epever Wi-Fi adapter configured as a TCP Server. The confirmed device in development is an HP5542-AH hybrid inverter. Other models may use different Modbus registers and are not confirmed compatible.

The adapter must be reachable from Home Assistant on the local network. The default TCP port is 9999 and the default Modbus unit ID is 1.

## Install from the Home Assistant Marketplace

1. Open Settings → Marketplace → Add from link.
2. Enter this repository's GitHub URL and select Add.
3. If asked for a content type, choose Integration.
4. Open Epever Solar and select Install. Restart Home Assistant if requested.
5. Go to Settings → Devices & services → Add integration and search for Epever Solar.

During setup, enter:

| Field | Example | Purpose |
| --- | --- | --- |
| Device name | Epever Solar | Home Assistant device name and default entity prefix |
| IP address or hostname | your-inverter.local | Address of the Epever Wi-Fi adapter |
| TCP port | 9999 | Adapter TCP Server port |
| Modbus unit ID | 1 | Device address on the Modbus link |

The integration attempts a live read before saving. If it cannot connect, check the IP address, TCP Server mode, port, unit ID, and network access from Home Assistant. Each inverter needs its own network details. Once added, the Epever Solar dashboard appears in the sidebar with the live sensors and controls. Changing a selector writes the chosen mode to the inverter and refreshes the displayed value.

[dashboard-example.yaml](dashboard-example.yaml) is an optional example for placing the card in an existing dashboard; it is not needed for normal installation.

## HACS on Home Assistant 2026.10 and earlier

1. Open HACS → ⋮ → Custom repositories.
2. Add this GitHub repository URL and select Integration.
3. Download Epever Solar, restart Home Assistant, then add it from Settings → Devices & services → Add integration. Enter the inverter network details once; the dashboard is created automatically.

The bundled card is served by the integration. Install only this repository; do not add a second copy as a separate dashboard repository.

## Publishing to the default catalog

The repository can be installed directly by GitHub link. To appear in the default Marketplace catalog, it must be public, have a release, and pass Marketplace/HACS validation and Hassfest checks. The owner can then submit it to the community catalog for review; inclusion is a separate maintainer decision.

## License

MIT. See [LICENSE](LICENSE).
