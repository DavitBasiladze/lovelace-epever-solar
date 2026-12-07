# Epever Solar for Home Assistant

**Created by Davit Basiladze.**

Register behavior was identified with Solar Guardian and read-only data from the target inverter; Epever Wi-Fi adapter behavior was also cross-checked against the open-source [ha-epever project](https://github.com/zuzkins/ha-epever).

One Marketplace repository installs both the Epever Solar integration and its bundled dashboard card. During device setup, Home Assistant asks for the inverter name, IP address, TCP port, and Modbus unit ID, then checks the connection before adding the device.

![Epever Solar dashboard preview](preview.svg)

## What it includes

- Live PV1, PV2, and total solar power, with voltage and current readings
- Battery voltage, current, power, state of charge, charging stage, and charge/discharge direction
- Grid and home/load voltage, current, frequency, and power
- Inverter operating and grid status, plus reported fault details
- Daily and lifetime energy totals when the inverter exposes those counters
- Home Assistant selectors for Charging Mode, Discharging Mode, and Battery Control Mode (Voltage/SOC)
- A bundled energy-flow dashboard card, registered automatically when the integration is set up

The card shows solar, battery, grid, and home flow in one responsive view. Its PV, home, and grid display ranges are editable in the card settings and stay hidden on the dashboard. With the default device name **Epever Solar**, the card finds the integration's entities automatically.

## Compatibility

This release targets Epever HP-AH hybrid inverters using an Epever Wi-Fi adapter configured as a **TCP Server**. The confirmed device in the development setup is an HP5542-AH hybrid inverter. Other models may use different Modbus registers and are not claimed as compatible yet.

The adapter must be reachable from Home Assistant on the local network. The default port is `9999` and the default Modbus unit ID is `1`.

## Install from the Home Assistant Marketplace

1. Open **Settings → Marketplace → Add from link**.
2. Enter this repository's GitHub URL and select **Add**.
3. If asked for a content type, choose **Integration**.
4. Open **Epever Solar** and select **Install**. If Home Assistant asks for a restart, restart first; otherwise it opens the integration setup directly.
5. If the setup form did not open, go to **Settings → Devices & services → Add integration**, then search for **Epever Solar**.

The setup form asks for:

| Field | Example | Purpose |
| --- | --- | --- |
| Device name | `Epever Solar` | Home Assistant device and default dashboard entity prefix |
| IP address or hostname | `your-inverter.local` | Address of the Epever Wi-Fi adapter |
| TCP port | `9999` | Adapter's TCP Server port |
| Modbus unit ID | `1` | Device address on the Modbus link |

The integration attempts a live read before saving the device. If it cannot connect, check the IP, TCP Server mode, port, unit ID, and network access from Home Assistant. This setup form is where each person enters the details for their own inverter.

Adding the integration does not create a dashboard automatically. It registers the bundled **Epever Solar Dashboard** card so you can add it to a dashboard. To use the complete view, create a dashboard and import the provided [`dashboard-example.yaml`](dashboard-example.yaml): open the new dashboard's menu, choose **Edit dashboard → Raw configuration editor**, then paste the file contents and save. With the default device name **Epever Solar**, its entity IDs are prefilled. If a different device name created different entity IDs, replace those IDs in the YAML with the ones shown under **Settings → Devices & services → Entities**.

The card includes selectors for Charging Mode, Discharging Mode, and Battery Control (SOC/Voltage). Selecting an option writes it to the inverter and refreshes the displayed value. Its editor lets you set PV, home, and grid ring ranges; the maximum values stay out of the live dashboard.

## HACS on Home Assistant 2026.10 and earlier

1. Open **HACS → ⋮ → Custom repositories**.
2. Add the GitHub repository URL and select **Integration**.
3. Download **Epever Solar**, restart Home Assistant, then add it from **Settings → Devices & services → Add integration**.

The bundled card is served from the integration; install only this repository. Do not add a second copy as a separate dashboard repository.

## Publishing to the default catalog

The repository can first be installed by its GitHub link. To appear in the default Marketplace catalog, it must be public, have a release, and pass the Marketplace/HACS validation and Hassfest checks; then its owner can submit it to the community catalog for review. Catalog inclusion is a separate maintainer review.

## License

MIT. See [`LICENSE`](LICENSE).
