/* Epever Solar dashboard card — a single-file, configurable Lovelace card. */
// The selected Lovelace card language is independent from Home Assistant's own UI.
const EPEVER_KA = Object.freeze({
  "ENERGY MANAGEMENT": "ენერგიის მართვა",
  "EPEVER · SOLAR SYSTEM": "EPEVER · მზის ენერგია",
  "LIVE MONITORING": "კავშირი აქტიურია",
  "Energy Flow": "ენერგიის ნაკადი",
  "Solar generation · Battery · Grid · Home load": "მზის გენერაცია · ბატარეა · ქსელი · სახლი",
  "Inverter output": "ინვერტორის გამომავალი",
  "Battery flow": "ბატარეის რეჟიმი",
  "Idle": "უმოქმედო",
  "Fault status": "შეცდომის სტატუსი",
  "Solar panels": "მზის პანელები",
  "Total PV output": "მზის ჯამური სიმძლავრე",
  "Solar output": "მზის გამომავალი",
  "Battery": "ბატარეა",
  "State of charge": "დამუხტვის დონე",
  "Voltage": "ძაბვა",
  "Grid": "ქსელი",
  "Grid import": "ქსელიდან მიღებული",
  "Home": "სახლი",
  "Current load": "მიმდინარე მოხმარება",
  "Daily energy": "დღის ენერგია",
  "Generated": "გენერაცია",
  "Load used": "მოხმარება",
  "Select any reading to view its history": "ისტორიის სანახავად შეეხეთ მონაცემს",
  "☼ &nbsp;Solar panels · PV1 / PV2 / Total": "☼ &nbsp;მზის პანელები · PV1 / PV2 / ჯამი",
  "PV1 voltage": "PV1 ძაბვა",
  "PV1 current": "PV1 დენი",
  "PV1 power": "PV1 სიმძლავრე",
  "PV2 voltage": "PV2 ძაბვა",
  "PV2 current": "PV2 დენი",
  "PV2 power": "PV2 სიმძლავრე",
  "Panel temperature": "პანელის ტემპერატურა",
  "PV total": "PV ჯამი",
  "▰ &nbsp;Battery sensors": "▰ &nbsp;ბატარეის მონაცემები",
  "Current": "დენი",
  "Power": "სიმძლავრე",
  "Charging status": "დატენვის სტატუსი",
  "⌁ &nbsp;Grid sensors": "⌁ &nbsp;ქსელის მონაცემები",
  "Frequency": "სიხშირე",
  "Grid status": "ქსელის სტატუსი",
  "Output source": "გამომავალი წყარო",
  "Battery control": "ბატარეის კონტროლი",
  "⌂ &nbsp;Home load": "⌂ &nbsp;სახლის მოხმარება",
  "Diagnostics · raw status, counters, and unverified readings": "დიაგნოსტიკა · ნედლი სტატუსი, მრიცხველები და დაუდასტურებელი მონაცემები",
  "Raw battery flow · 0x3038": "ბატარეის ნედლი რეჟიმი · 0x3038",
  "Fault details": "შეცდომის დეტალები",
  "Controller load used today · 0x102A": "კონტროლერის დღიური მოხმარება · 0x102A",
  "Additional usage today · 0x104E": "დამატებითი მოხმარება დღეს · 0x104E",
  "Additional usage total · 0x1054": "დამატებითი მოხმარების ჯამი · 0x1054",
  "Battery temperature · 0x3030": "ბატარეის ტემპერატურა · 0x3030",
  "DC bus voltage · 0x3020": "DC სალტის ძაბვა · 0x3020",
  "Load power register · 0x301B": "დატვირთვის სიმძლავრის რეგისტრი · 0x301B",
  "Temperature register 3 · 0x3032": "ტემპერატურის რეგისტრი 3 · 0x3032",
  "Temperature register 4 · 0x3033": "ტემპერატურის რეგისტრი 4 · 0x3033",
  "▤ &nbsp;Energy totals": "▤ &nbsp;ენერგიის ჯამები",
  "PV1 today": "PV1 დღეს",
  "PV1 total": "PV1 ჯამი",
  "PV2 today": "PV2 დღეს",
  "PV2 total": "PV2 ჯამი",
  "Grid charge today": "ქსელით დატენვა დღეს",
  "Grid charge total": "ქსელით დატენვის ჯამი",
  "Load used today · calculated": "დღიური მოხმარება · გამოთვლილი",
  "Load use total": "მოხმარების ჯამი",
  "Generation today": "გენერაცია დღეს",
  "Generation total": "გენერაციის ჯამი",
  "Connection health": "კავშირის მდგომარეობა",
  "Status": "სტატუსი",
  "Poll quality": "კავშირის ხარისხი",
  "Response": "რეაგირების დრო",
  "Failed polls": "წარუმატებელი მოთხოვნები",
  "Last successful poll": "ბოლო წარმატებული მოთხოვნა",
  "Fresh data": "აქტუალური მონაცემი",
  "Quality is based on the last 20 polls. Download the full register diagnostics from the integration menu.": "ხარისხი ეფუძნება ბოლო 20 მოთხოვნას. რეგისტრების სრული დიაგნოსტიკა ჩამოტვირთეთ ინტეგრაციის მენიუდან.",
  "Energy statistics": "ენერგიის სტატისტიკა",
  "Today": "დღეს",
  "Month": "თვე",
  "Year": "წელი",
  "Solar generation": "მზის გენერაცია",
  "Home usage": "სახლის მოხმარება",
  "Battery charged": "ბატარეაში მიღებული",
  "Battery discharged": "ბატარეიდან დახარჯული",
  "Solar savings": "დაზოგილი თანხა",
  "Battery runtime now": "ბატარეის დარჩენილი დრო",
  "≈ estimated from measured power; gaps excluded. Savings count direct solar contribution only. Configure battery capacity, reserve and tariff in the integration options. Runtime uses reported SOC and current draw; it is not a protection setting.": "≈ სიმძლავრის მიხედვით გამოთვლილი; გამოტოვებული ინტერვალები არ ითვლება. ეკონომიაში მხოლოდ მზის პირდაპირი წვლილი შედის. ბატარეის მოცულობა, რეზერვი და ტარიფი მიუთითეთ ინტეგრაციის პარამეტრებში. დარჩენილი დრო ეფუძნება SOC-სა და მიმდინარე დატვირთვას; ეს არ არის დაცვის პარამეტრი.",
  "Charging:": "დატენვა:",
  "Discharging:": "განმუხტვა:",
  "Battery:": "ბატარეა:",
  "Waiting…": "მოლოდინი…",
  "Live energy readings": "ენერგიის მიმდინარე მონაცემები",
  "Grid ring indicator": "ქსელის მაჩვენებელი",
  "Home ring indicator": "სახლის მაჩვენებელი",
  "Statistics period": "სტატისტიკის პერიოდი",
  "Inverter mode controls": "ინვერტორის რეჟიმების მართვა",
  "Charging mode": "დატენვის რეჟიმი",
  "Discharging mode": "განმუხტვის რეჟიმი",
  "Battery control mode": "ბატარეის კონტროლის რეჟიმი",
  "Show reading history": "მონაცემის ისტორიის ჩვენება",
  "No options available": "არჩევანი მიუწვდომელია",
  "Entity not found": "სენსორი ვერ მოიძებნა",
  "Waiting for fresh inverter data.": "ინვერტორის აქტუალური მონაცემების მოლოდინი.",
  "Could not apply this mode:": "რეჟიმის შეცვლა ვერ მოხერხდა:",
  "DEGRADED": "კავშირი არასტაბილურია",
  "RECONNECTING · STALE": "ხელახლა დაკავშირება · მოძველებული",
  "OFFLINE": "კავშირი გათიშულია",
  "Waiting for data": "მონაცემების მოლოდინი",
  "Yes": "დიახ",
  "No": "არა",
  "Data is not current. Any retained measurements are the last known readings. Mode controls are blocked.": "მონაცემები მოძველებულია. ნაჩვენებია ბოლო მიღებული მნიშვნელობები. რეჟიმების შეცვლა დაბლოკილია.",
  "partial": "არასრული",
  "Period starts:": "პერიოდის დასაწყისი:",
  "Partial = tracking started late or measurements were missing.": "არასრული = აღრიცხვა გვიან დაიწყო ან მონაცემები გამოტოვებულია.",
  "Statistics become available after the integration starts tracking.": "სტატისტიკა ხელმისაწვდომი გახდება აღრიცხვის დაწყების შემდეგ.",
  "Not charging": "არ იტენება",
  "Float": "შემანარჩუნებელი დატენვა",
  "Equalize": "გამათანაბრებელი დატენვა",
  "Boost": "გაძლიერებული დატენვა",
  "Charging": "იტენება",
  "Discharging": "განიმუხტება",
  "Current battery voltage": "ბატარეის მიმდინარე ძაბვა",
  "Normal": "ნორმალური",
  "Abnormal": "არანორმალური",
  "Bypass": "ქსელის გავლით (Bypass)",
  "Epever inverter": "Epever ინვერტორი",
  "Inverter": "ინვერტორი",
  "unknown": "უცნობი",
  "Unknown": "უცნობი",
  "Unavailable": "მიუწვდომელია",
  "unavailable": "მიუწვდომელია",
  "Fault": "შეცდომა",
  "Active fault reported": "აღმოჩენილია აქტიური შეცდომა",
  "No active faults": "აქტიური შეცდომა არ არის",
  "Solar Only": "მხოლოდ მზით",
  "Solar First": "მზე პრიორიტეტულია",
  "Utility and Solar": "ქსელი და მზე",
  "Utility First": "ქსელი პრიორიტეტულია",
  "PV-Bypass-Battery": "მზე → ქსელი → ბატარეა",
  "PV-Battery-Bypass": "მზე → ბატარეა → ქსელი",
  "Bypass-PV-Battery": "ქსელი → მზე → ბატარეა",
  "SOC": "დამუხტვის დონე (SOC)",
  "Dashboard language": "დეშბორდის ენა",
  "PV bar maximum (W)": "მზის ინდიკატორის მაქსიმუმი (W)",
  "Home ring maximum (W)": "სახლის ინდიკატორის მაქსიმუმი (W)",
  "Grid ring maximum (W)": "ქსელის ინდიკატორის მაქსიმუმი (W)",
  "Type a whole number; finish with Done, Enter, or tap outside the field. Use ↑/↓ to adjust by 1 W. Valid range: 1–1,000,000 W. These values only scale the indicators and do not limit inverter output.": "შეიყვანეთ მთელი რიცხვი; დასასრულებლად დააჭირეთ Done/Enter-ს ან შეეხეთ ველის გარეთ. ↑/↓ ცვლის 1 ვატით. დასაშვები დიაპაზონი: 1–1 000 000 W. ეს მნიშვნელობები მხოლოდ ინდიკატორის მასშტაბს ცვლის და ინვერტორის სიმძლავრეს არ ზღუდავს.",
  "Enter a whole number from 1 to 1,000,000 W. The previous valid value is retained.": "შეიყვანეთ მთელი რიცხვი 1-დან 1 000 000 W-მდე. წინა სწორი მნიშვნელობა შენარჩუნებულია.",
  "Increase": "გაზრდა",
  "Decrease": "შემცირება",
  "DC bus overvoltage": "DC სალტის გადაჭარბებული ძაბვა",
  "Inverter output overcurrent": "ინვერტორის გამოსასვლელზე ჭარბი დენი",
  "Battery overvoltage": "ბატარეის გადაჭარბებული ძაბვა",
  "Battery undervoltage": "ბატარეის დაბალი ძაბვა",
  "DC bus undervoltage": "DC სალტის დაბალი ძაბვა",
  "Inverter output overvoltage": "ინვერტორის გამოსასვლელზე გადაჭარბებული ძაბვა",
  "Utility overvoltage": "ქსელის გადაჭარბებული ძაბვა",
  "Utility overcurrent": "ქსელის ჭარბი დენი",
  "Inverter over temperature": "ინვერტორის გადახურება",
  "Battery over temperature": "ბატარეის გადახურება",
  "Ambient over temperature": "გარემოს გადაჭარბებული ტემპერატურა",
  "PV module 1 over temperature": "PV1 მოდულის გადახურება",
  "PV module 2 over temperature": "PV2 მოდულის გადახურება",
  "PV1 overvoltage": "PV1 გადაჭარბებული ძაბვა",
  "PV1 undervoltage": "PV1 დაბალი ძაბვა",
  "PV1 overcurrent": "PV1 ჭარბი დენი",
  "PV2 overvoltage": "PV2 გადაჭარბებული ძაბვა",
  "PV2 undervoltage": "PV2 დაბალი ძაბვა",
  "PV2 overcurrent": "PV2 ჭარბი დენი",
  "Battery or bus hardware overvoltage": "ბატარეის ან სალტის აპარატურული გადაჭარბებული ძაბვა",
  "Inverter hardware overvoltage": "ინვერტორის აპარატურული გადაჭარბებული ძაბვა",
  "Inverter hardware overcurrent": "ინვერტორის აპარატურული ჭარბი დენი",
  "DC bus hardware overcurrent": "DC სალტის აპარატურული ჭარბი დენი",
  "Utility undervoltage": "ქსელის დაბალი ძაბვა",
  "Utility pre-charge timeout": "ქსელის წინასწარი დატენვის დრო ამოიწურა",
  "Utility relay adhesion": "ქსელის რელეს კონტაქტის მიწებება",
  "PV module hardware fault": "PV მოდულის აპარატურული დაზიანება",
  "Utility frequency error": "ქსელის სიხშირის შეცდომა",
  "Inverter voltage offset error": "ინვერტორის ძაბვის ნულოვანი წერტილის შეცდომა",
  "Load current offset error": "დატვირთვის დენის ნულოვანი წერტილის შეცდომა",
  "Inverter current offset error": "ინვერტორის დენის ნულოვანი წერტილის შეცდომა",
  "DC bus current offset error": "DC სალტის დენის ნულოვანი წერტილის შეცდომა",
  "Battery overcurrent": "ბატარეის ჭარბი დენი",
  "Boost drive error": "Boost მართვის შეცდომა",
  "Battery disconnected": "ბატარეა გათიშულია",
  "Auxiliary power supply error": "დამხმარე კვების წყაროს შეცდომა",
  "Load overload": "დატვირთვის გადატვირთვა",
  "Inverter undervoltage": "ინვერტორის დაბალი ძაბვა",
  "Battery undervoltage alarm": "ბატარეის დაბალი ძაბვის გაფრთხილება",
  "Load wiring error": "დატვირთვის გაყვანილობის შეცდომა",
  "PV1 pre-charge timeout": "PV1 წინასწარი დატენვის დრო ამოიწურა",
  "PV2 pre-charge timeout": "PV2 წინასწარი დატენვის დრო ამოიწურა",
  "EEPROM error": "EEPROM მეხსიერების შეცდომა",
  "Load overload lock": "გადატვირთვის გამო დაბლოკილია",
  "Battery activation failed": "ბატარეის გააქტიურება ვერ მოხერხდა",
  "Booster module over temperature": "Booster მოდულის გადახურება",
  "AFCI arc detected": "AFCI: აღმოჩენილია ელექტრული რკალი"
});
const epeverLanguage = config => config?.language === "ka" ? "ka" : "en";
const epeverTranslate = (language, value) =>
  language === "ka" && Object.hasOwn(EPEVER_KA, value) ? EPEVER_KA[value] : value;

const EPEVER_ENTITY_KEYS = new Set([
  "grid_voltage", "grid_current", "grid_frequency", "grid_power",
  "load_voltage", "load_current", "load_frequency", "load_power",
  "battery_voltage", "battery_current", "battery_state_of_charge", "battery_power",
  "pv1_voltage", "pv2_voltage", "pv1_current", "pv2_current", "pv1_power", "pv2_power",
  "pv_temperature", "charging_status", "battery_flow", "operating_mode", "grid_status",
  "load_power_raw", "dc_bus_voltage", "battery_temperature", "temperature_3", "temperature_4",
  "pv_power", "pv1_energy_today", "pv1_energy_total", "pv2_energy_today", "pv2_energy_total",
  "utility_charging_today", "utility_charging_total", "load_usage_today", "load_usage_total",
  "generation_today", "generation_total", "usage_today", "usage_total",
  "charging_mode", "discharging_mode", "charge_control_mode", "fault", "data_fresh",
  "connection_status", "connection_quality", "response_time", "consecutive_failures",
  "last_successful_update", "battery_runtime_remaining", "generation_this_month", "generation_this_year",
  "load_usage_calculated_today", "load_usage_calculated_this_month", "load_usage_calculated_this_year", "battery_charge_energy_today",
  "battery_charge_energy_this_month", "battery_charge_energy_this_year", "battery_charge_energy_total", "battery_discharge_energy_today",
  "battery_discharge_energy_this_month", "battery_discharge_energy_this_year", "battery_discharge_energy_total", "grid_import_energy_today",
  "grid_import_energy_this_month", "grid_import_energy_this_year", "grid_import_energy_total", "direct_solar_energy_today",
  "direct_solar_energy_this_month", "direct_solar_energy_this_year", "direct_solar_energy_total", "estimated_savings_today",
  "estimated_savings_this_month", "estimated_savings_this_year",
]);

const EPEVER_ENTITY_ID_SUFFIXES = [
  ...[...EPEVER_ENTITY_KEYS].map(key => [key, key]),
  ["battery_control_mode", "charge_control_mode"],
].sort(([a], [b]) => b.length - a.length);

function getEpeverEntityKey(entity) {
  if (EPEVER_ENTITY_KEYS.has(entity?.translation_key)) return entity.translation_key;
  const objectId = String(entity?.entity_id || "").split(".").pop();
  const suffix = EPEVER_ENTITY_ID_SUFFIXES.find(([idSuffix]) =>
    objectId === idSuffix || objectId.endsWith(`_${idSuffix}`)
  );
  return suffix?.[1] || null;
}

function collectEpeverDevices(registry) {
  const devices = new Map();
  for (const [registryId, entity] of Object.entries(registry || {})) {
    const key = getEpeverEntityKey(entity);
    const deviceId = entity.device_id;
    if (entity.platform !== "epever_solar" || !deviceId || !key) continue;
    if (!devices.has(deviceId)) devices.set(deviceId, new Map());
    devices.get(deviceId).set(key, entity.entity_id || registryId);
  }
  return devices;
}

function addEpeverAliases(entities) {
  for (const [alias, key] of Object.entries({
    home_power: "load_power",
    home_voltage: "load_voltage",
    home_current: "load_current",
    home_frequency: "load_frequency",
    soc: "battery_state_of_charge",
  })) {
    if (entities[key]) entities[alias] = entities[key];
  }
  return entities;
}

class EpeverSolarDashboard extends HTMLElement {
  setConfig(config) {
    this._config = { ...config, entities: config.entities || {} };
    this._resolvedEntities = new Map();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._render();
    this._refreshEntityRegistry();
    if (this._hass) this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._refreshEntityRegistry();
    if (this._config && this.shadowRoot) this._update();
  }

  static getConfigElement() { return document.createElement("epever-solar-dashboard-editor"); }
  static getStubConfig(hass, _entities = [], _entitiesFallback = []) {
    const devices = collectEpeverDevices(hass?.entities);
    const firstDeviceId = devices.keys().next().value;
    const deviceEntities = firstDeviceId ? devices.get(firstDeviceId) : null;
    return {
      title:"Energy Flow",
      language:"en",
      pv_max_w:15000,
      home_max_w:15000,
      grid_max_w:10000,
      entities: addEpeverAliases(Object.fromEntries(deviceEntities || [])),
      ...(firstDeviceId ? { integration_device_id: firstDeviceId } : {}),
    };
  }
  getCardSize() { return 9; }

  _t(value) { return epeverTranslate(epeverLanguage(this._config), value); }

  _render() {
    const language = epeverLanguage(this._config);
    const t = value => epeverTranslate(language, value);
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; color:#f5f8ff; --muted:#a1b0c6; --line:rgba(167,190,221,.14); }
        * { box-sizing:border-box; }
        ha-card { overflow:hidden; border:1px solid rgba(165,194,232,.16); border-radius:26px; color:#f5f8ff;
          background:radial-gradient(ellipse at 10% 0%,rgba(44,111,151,.24),transparent 36%),linear-gradient(145deg,#101a2a,#101626 60%,#121b2c);
          box-shadow:0 22px 60px rgba(2,8,20,.22); }
        .wrap { padding:clamp(18px,3vw,30px); }
        .top { display:flex; align-items:center; justify-content:space-between; gap:14px; margin-bottom:22px; }
        .brand { display:flex; align-items:center; gap:13px; min-width:0; }
        .mark { width:42px;height:42px;border-radius:14px;display:grid;place-items:center;color:#101a2a;background:linear-gradient(145deg,#a8f0da,#5bd5c7);box-shadow:0 8px 24px #36c9b342; }
        .mark svg { width:24px;height:24px; }
        .eyebrow { color:#8ea6bc;font-size:10px;letter-spacing:2px;font-weight:800;text-transform:uppercase; }
        .brand-name { font-size:15px;font-weight:850;letter-spacing:1.4px;line-height:1.35; }
        .live { display:flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--line);border-radius:99px;background:#ffffff08;color:#b8c8d9;font-size:11px;white-space:nowrap; }
        .dot { width:7px;height:7px;border-radius:50%;background:#54e0ae;box-shadow:0 0 12px #54e0ae; }
        .headline { display:flex;justify-content:space-between;align-items:end;gap:18px;margin-bottom:20px; }
        h2 { margin:0;font-size:clamp(24px,4vw,36px);letter-spacing:-1.2px;line-height:1.06;font-weight:760; }
        .sub { color:var(--muted);font-size:13px;margin-top:8px; }
        .mode { border:1px solid #52d9bb42;background:#36c9b313;color:#a5f0db;border-radius:14px;padding:10px 13px;text-align:right;min-width:125px; }
        .mode small { display:block;color:#8ea6bc;text-transform:uppercase;letter-spacing:1.2px;font-size:9px;margin-bottom:4px; }
        .mode strong { font-size:13px; }
        .fault-mode small {display:flex;align-items:center;justify-content:flex-end;gap:6px;}
        .fault-mode .status-dot {width:6px;height:6px;border-radius:50%;background:#55d9b7;}
        .fault-mode.has-fault {border-color:#ff718566;background:#ff718512;color:#ffb1bb;}
        .fault-mode.has-fault .status-dot {background:#ff7185;box-shadow:0 0 10px #ff7185;}
        .fault-mode.unknown {border-color:var(--line);background:#ffffff05;color:#b8c8d9;}
        .fault-mode.unknown .status-dot {background:#91a0b2;box-shadow:none;}
        .status-group { display:flex;justify-content:flex-end;gap:9px;flex-wrap:wrap; }
        .source-mode { border-color:#56d8b466;background:#56d8b413;color:#a7f0d7; }
        .source-mode.bypass { border-color:#f4c66c66;background:#f4c66c12;color:#ffe2a1; }
        .source-mode.unknown { border-color:var(--line);background:#ffffff05;color:#b8c8d9; }
        .flow { position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:18px;border:1px solid var(--line);border-radius:22px;
          background:linear-gradient(125deg,#ffffff08,#ffffff03); }
        .node { min-width:0;position:relative;padding:15px 14px 13px;border:1px solid rgba(176,199,226,.12);border-radius:18px;background:linear-gradient(150deg,#182538,#131d2c); }
        .node-head { display:flex;align-items:center;gap:8px;color:#9cb0c5;font-size:10px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase; }
        .icon { width:25px;height:25px;display:grid;place-items:center;border-radius:9px;color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,transparent); }
        .icon svg { width:16px;height:16px; }
        .value { margin-top:12px;font-size:clamp(20px,3vw,27px);letter-spacing:-.8px;font-weight:760;white-space:nowrap; }
        .unit { color:#9aadc2;font-size:12px;font-weight:650;margin-left:3px; }
        .caption { margin-top:4px;color:#8499ae;font-size:11px;min-height:15px; }
        .bar {height:5px;margin-top:13px;border-radius:99px;background:#ffffff12;overflow:hidden;}
        .bar > i {display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#f6c86e,#ffe19a);box-shadow:0 0 14px #f2c66b66;transition:width .5s ease;}
        .battery-visual { display:flex;align-items:center;gap:10px;margin-top:10px; }
        .battery-shell { position:relative;width:37px;height:21px;padding:2px;border:1.5px solid #55d9b7;border-radius:6px; }
        .battery-shell:after { content:"";position:absolute;right:-5px;top:6px;width:3px;height:7px;border-radius:0 3px 3px 0;background:#55d9b7; }
        .battery-level {height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#33bd9f,#8cf1c5);transition:width .5s ease;}
        .soc {font-size:12px;font-weight:800;color:#b4f2d9;}
        .ring { --p:0; width:37px;height:37px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--accent) calc(var(--p)*1%),#ffffff12 0); }
        .ring:before { content:"";width:27px;height:27px;border-radius:50%;background:#172435; }
        .node-foot {display:flex;align-items:center;justify-content:space-between;gap:7px;margin-top:10px;color:#8fa4b9;font-size:10px;}
        .energy-strip { display:flex;justify-content:space-between;align-items:center;gap:10px;margin:15px 3px 0;color:#8fa4b9;font-size:10px; }
        .energy-strip strong {color:#e7f3ff;font-size:11px;}
        .energy-title {font-weight:800;letter-spacing:1.25px;text-transform:uppercase;}
        .details {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:18px;}
        .detail {padding:13px 14px;border:1px solid var(--line);border-radius:16px;background:#ffffff05;min-width:0;}
        .energy-totals {grid-column:1/-1;}
        .telemetry {grid-column:1/-1;}
        .telemetry summary {cursor:pointer;}
        .telemetry[open] summary {margin-bottom:12px;}
        .telemetry .mini-grid {grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;}
        .stats-tabs {display:flex;gap:6px;margin:0 0 12px;}
        .stats-tabs button {flex:1;border:1px solid #ffffff20;background:#ffffff08;color:inherit;padding:8px;border-radius:8px;font:inherit;cursor:pointer;}
        .stats-tabs button[aria-pressed="true"] {background:#55d9b721;border-color:#55d9b7;color:#8af0c9;}
        .telemetry-note {font-size:11px;line-height:1.5;color:#99a9bd;margin:10px 0 0;}
        .live[data-status="reconnecting"], .live[data-status="degraded"] {color:#ffd080;}
        .live[data-status="offline"] {color:#ff8796;}
        .live[data-status="reconnecting"] .dot, .live[data-status="degraded"] .dot {background:#ffd080;box-shadow:none;animation:none;}
        .live[data-status="offline"] .dot {background:#ff8796;box-shadow:none;animation:none;}
        #connectionNote:empty {display:none;}
        #connectionNote {color:#ffd080;font-size:11px;margin:0 0 8px;}
        .energy-totals .mini-grid {grid-template-columns:repeat(6,minmax(0,1fr));gap:9px 14px;}
        .energy-totals .mini-grid > div {min-width:0;padding:5px 0;border-bottom:1px solid #ffffff0a;}
        .diagnostics {grid-column:1/-1;padding:0;overflow:hidden;}
        .diagnostics summary {list-style:none;cursor:pointer;margin:0;padding:13px 14px;}
        .diagnostics summary::-webkit-details-marker {display:none;}
        .diagnostics summary::after {content:"+";margin-left:auto;font-size:16px;}
        .diagnostics[open] summary::after {content:"−";}
        .diagnostics .mini-grid {padding:0 14px 14px;}
        .detail-title {display:flex;align-items:center;gap:7px;color:#8fa4b9;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:11px;}
        .mini-grid {display:grid;grid-template-columns:1fr 1fr;gap:10px;}
        .mini-label {display:block;color:#7f94aa;font-size:9px;margin-bottom:3px;}
        .mini-value {font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
        .bottom {display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:15px;}
        .chip {display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid var(--line);border-radius:99px;background:#ffffff05;color:#b6c6d8;font-size:10px;}
        .chip b {color:#eaf3fb;font-weight:750;}
        .chip .tiny {width:6px;height:6px;border-radius:50%;background:#55d9b7;}
        .mode-chip {max-width:100%;}
        .mode-select {max-width:210px;min-width:76px;padding:0;border:0;outline:0;background:transparent;color:#eaf3fb;font:750 10px system-ui,sans-serif;cursor:pointer;}
        .mode-select option {background:#182538;color:#f5f8ff;}
        .mode-select:disabled {opacity:.62;}
        .mode-error {min-height:15px;margin:8px 0 0;color:#ff9ba9;font-size:11px;}
        .history-value {cursor:pointer;border-radius:4px;}
        .history-value:hover {color:#83ddff;text-decoration:underline;text-underline-offset:3px;}
        .history-value:focus-visible {outline:2px solid #71c9ff;outline-offset:3px;}
        .wrap[lang="ka"] .eyebrow,.wrap[lang="ka"] .brand-name,.wrap[lang="ka"] .node-head,.wrap[lang="ka"] .detail-title,.wrap[lang="ka"] .energy-title,.wrap[lang="ka"] .mode small,.wrap[lang="ka"] .history-hint {letter-spacing:0;}
        .wrap[lang="ka"] .live {white-space:normal;max-width:48%;overflow-wrap:anywhere;}
        .wrap[lang="ka"] .dot {flex:none;}
        .wrap[lang="ka"] .mark,.wrap[lang="ka"] .icon {flex-shrink:0;}
        .wrap[lang="ka"] .mini-value {white-space:normal;overflow:visible;overflow-wrap:anywhere;}
        .wrap[lang="ka"] .battery-visual,.wrap[lang="ka"] .energy-strip {flex-wrap:wrap;}
        .wrap[lang="ka"] .mode-select {max-width:250px;min-width:0;}
        .wrap[lang="ka"] .mode-chip {min-width:0;}
        .wrap[lang="ka"] .node-head,.wrap[lang="ka"] .mini-label,.wrap[lang="ka"] .brand-name {overflow-wrap:anywhere;}
        .wrap[lang="ka"] .mode strong {overflow-wrap:anywhere;}
        .history-hint {margin:8px 3px 0;text-align:right;color:#7f94aa;font-size:9px;letter-spacing:.7px;text-transform:uppercase;}
        @media(max-width:760px){.flow{grid-template-columns:repeat(2,minmax(0,1fr));}.details{grid-template-columns:repeat(2,minmax(0,1fr));}.energy-totals .mini-grid{grid-template-columns:repeat(3,minmax(0,1fr));}.headline{align-items:start;flex-direction:column}.mode{text-align:left}.fault-mode small{justify-content:flex-start;}}
        @media(max-width:560px){.mode-select{max-width:145px}}
        @media(max-width:420px){.wrap{padding:16px}.flow{gap:8px;padding:10px}.node{padding:12px 10px}.details{gap:7px}.detail{padding:11px 10px}.energy-totals .mini-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.live{font-size:10px}}
      </style>
      <ha-card>
        <div class="wrap" lang="${language}">
          <header class="top">
            <div class="brand"><div class="mark"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 17.5 7.2 6h9.6L20 17.5H4Z" stroke="currentColor" stroke-width="1.8"/><path d="M7.2 10h9.6M6.1 14h11.8M9 6l-1 11.5M15 6l1 11.5" stroke="currentColor" stroke-width="1.3"/><path d="M12 2.5v2M3 4.5l1.4 1.4M21 4.5l-1.4 1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
              <div><div class="eyebrow">${t("ENERGY MANAGEMENT")}</div><div class="brand-name">${t("EPEVER · SOLAR SYSTEM")}</div></div></div>
            <div class="live" id="connectionBadge"><span class="dot"></span><span id="connection">${t("LIVE MONITORING")}</span></div>
          </header>
          <div class="headline"><div><h2 id="title">${t("Energy Flow")}</h2><div class="sub">${t("Solar generation · Battery · Grid · Home load")}</div></div>
            <div class="status-group"><div class="mode source-mode unknown" id="sourceModeCard"><small>${t("Inverter output")}</small><strong id="outputSource">—</strong></div>
              <div class="mode"><small>${t("Battery flow")}</small><strong id="flowMode">${t("Idle")}</strong></div>
              <div class="mode fault-mode unknown" id="faultModeCard"><small><i class="status-dot" id="faultDot"></i>${t("Fault status")}</small><strong id="faultStatus">—</strong></div></div>
          </div>
          <section class="flow" aria-label="${t("Live energy readings")}">
            <article class="node" style="--accent:#f4c66c"><div class="node-head"><span class="icon"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.6" stroke="currentColor" stroke-width="1.7"/><path d="M12 2v3m0 14v3M4.9 4.9 7 7m10 10 2.1 2.1M2 12h3m14 0h3M4.9 19.1 7 17m10-10 2.1-2.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span>${t("Solar panels")}</div>
              <div class="value"><span id="pvPower">—</span><span class="unit">W</span></div><div class="caption">${t("Total PV output")}</div><div class="bar"><i id="pvBar"></i></div><div class="node-foot"><span>${t("Solar output")}</span><strong>PV1 + PV2</strong></div></article>
            <article class="node" style="--accent:#56d8b4"><div class="node-head"><span class="icon"><svg viewBox="0 0 24 24" fill="none"><rect x="4" y="7" width="15" height="11" rx="2.4" stroke="currentColor" stroke-width="1.7"/><path d="M20 10v5M7 10v5m4-5v5m4-5v5" stroke="currentColor" stroke-width="1.4"/></svg></span>${t("Battery")}</div>
              <div class="value"><span id="batteryValue">—</span><span class="unit" id="batteryUnit">%</span></div><div class="caption" id="batteryCaption">${t("State of charge")}</div><div class="battery-visual"><div class="battery-shell"><div class="battery-level" id="batteryLevel"></div></div><span class="soc" id="socText">—%</span><span class="caption" id="batteryFlow">${t("Idle")}</span></div><div class="node-foot"><span>${t("Voltage")}</span><strong id="batteryVoltage">— V</strong></div></article>
            <article class="node" style="--accent:#71c9ff"><div class="node-head"><span class="icon"><svg viewBox="0 0 24 24" fill="none"><path d="M4 5v14m16-14v14M8 8h8m-8 8h8M10 5v6m4 2v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>${t("Grid")}</div>
              <div class="value"><span id="gridPower">—</span><span class="unit">W</span></div><div class="caption">${t("Grid import")}</div><div class="node-foot"><span class="ring" id="gridRing" role="img" aria-label="${t("Grid ring indicator")}"></span><span class="mini-value" id="gridVoltage">— V</span></div></article>
            <article class="node" style="--accent:#8bc9ff"><div class="node-head"><span class="icon"><svg viewBox="0 0 24 24" fill="none"><path d="m3 11 9-7 9 7v9H3v-9Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 20v-6h6v6M12 8v3m-1.5-1.5h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span>${t("Home")}</div>
              <div class="value"><span id="loadPower">—</span><span class="unit">W</span></div><div class="caption">${t("Current load")}</div><div class="node-foot"><span class="ring" id="loadRing" role="img" aria-label="${t("Home ring indicator")}"></span><span class="mini-value" id="loadVoltage">— V</span></div></article>
          </section>
          <div class="energy-strip"><span class="energy-title">${t("Daily energy")}</span><span>${t("Generated")} <strong id="todayGenerated">— kWh</strong></span><span>${t("Load used")} <strong id="todayUsed">— kWh</strong></span></div>
          <div class="history-hint">${t("Select any reading to view its history")}</div>
          <section class="details">
            <article class="detail"><div class="detail-title">${t("☼ &nbsp;Solar panels · PV1 / PV2 / Total")}</div><div class="mini-grid"><div><span class="mini-label">${t("PV1 voltage")}</span><span class="mini-value" id="pv1Voltage">— V</span></div><div><span class="mini-label">${t("PV1 current")}</span><span class="mini-value" id="pv1Current">— A</span></div><div><span class="mini-label">${t("PV1 power")}</span><span class="mini-value" id="pv1Power">— W</span></div><div><span class="mini-label">${t("PV2 voltage")}</span><span class="mini-value" id="pv2Voltage">— V</span></div><div><span class="mini-label">${t("PV2 current")}</span><span class="mini-value" id="pv2Current">— A</span></div><div><span class="mini-label">${t("PV2 power")}</span><span class="mini-value" id="pv2Power">— W</span></div><div><span class="mini-label">${t("Panel temperature")}</span><span class="mini-value" id="pvTemp">— °C</span></div><div><span class="mini-label">${t("PV total")}</span><span class="mini-value" id="pvTotalSmall">— W</span></div></div></article>
            <article class="detail"><div class="detail-title">${t("▰ &nbsp;Battery sensors")}</div><div class="mini-grid"><div><span class="mini-label">${t("State of charge")}</span><span class="mini-value" id="batterySocDetail">— %</span></div><div><span class="mini-label">${t("Voltage")}</span><span class="mini-value" id="batteryVoltageSmall">— V</span></div><div><span class="mini-label">${t("Current")}</span><span class="mini-value" id="batteryCurrent">— A</span></div><div><span class="mini-label">${t("Power")}</span><span class="mini-value" id="batteryPowerDetail">— W</span></div><div><span class="mini-label">${t("Charging status")}</span><span class="mini-value" id="chargingStatus">—</span></div><div><span class="mini-label">${t("Battery flow")}</span><span class="mini-value" id="batteryFlowDetail">—</span></div></div></article>
            <article class="detail"><div class="detail-title">${t("⌁ &nbsp;Grid sensors")}</div><div class="mini-grid"><div><span class="mini-label">${t("Voltage")}</span><span class="mini-value" id="gridVoltageDetail">— V</span></div><div><span class="mini-label">${t("Current")}</span><span class="mini-value" id="gridCurrent">— A</span></div><div><span class="mini-label">${t("Frequency")}</span><span class="mini-value" id="gridFrequency">— Hz</span></div><div><span class="mini-label">${t("Power")}</span><span class="mini-value" id="gridPowerDetail">— W</span></div><div><span class="mini-label">${t("Grid status")}</span><span class="mini-value" id="gridStatus">—</span></div><div><span class="mini-label">${t("Output source")}</span><span class="mini-value" id="operatingMode">—</span></div><div><span class="mini-label">${t("Battery control")}</span><span class="mini-value" id="controlModeDetail">—</span></div></div></article>
            <article class="detail"><div class="detail-title">${t("⌂ &nbsp;Home load")}</div><div class="mini-grid"><div><span class="mini-label">${t("Power")}</span><span class="mini-value" id="loadPowerDetail">— W</span></div><div><span class="mini-label">${t("Voltage")}</span><span class="mini-value" id="loadVoltageDetail">— V</span></div><div><span class="mini-label">${t("Current")}</span><span class="mini-value" id="loadCurrent">— A</span></div><div><span class="mini-label">${t("Frequency")}</span><span class="mini-value" id="loadFrequency">— Hz</span></div></div></article>
            <details class="detail diagnostics"><summary class="detail-title">${t("Diagnostics · raw status, counters, and unverified readings")}</summary><div class="mini-grid"><div><span class="mini-label">${t("Raw battery flow · 0x3038")}</span><span class="mini-value" id="batteryFlowRaw">—</span></div><div><span class="mini-label">${t("Fault details")}</span><span class="mini-value" id="faultDetails">—</span></div><div><span class="mini-label">${t("Controller load used today · 0x102A")}</span><span class="mini-value" id="loadUsageTodayRaw">— kWh</span></div><div><span class="mini-label">${t("Additional usage today · 0x104E")}</span><span class="mini-value" id="usageTodayDetail">— kWh</span></div><div><span class="mini-label">${t("Additional usage total · 0x1054")}</span><span class="mini-value" id="usageTotalDetail">— kWh</span></div><div><span class="mini-label">${t("Battery temperature · 0x3030")}</span><span class="mini-value" id="batteryTemp">— °C</span></div><div><span class="mini-label">${t("DC bus voltage · 0x3020")}</span><span class="mini-value" id="dcBusVoltage">— V</span></div><div><span class="mini-label">${t("Load power register · 0x301B")}</span><span class="mini-value" id="loadPowerRaw">— W</span></div><div><span class="mini-label">${t("Temperature register 3 · 0x3032")}</span><span class="mini-value" id="temperature3">— °C</span></div><div><span class="mini-label">${t("Temperature register 4 · 0x3033")}</span><span class="mini-value" id="temperature4">— °C</span></div></div></details>
            <article class="detail energy-totals"><div class="detail-title">${t("▤ &nbsp;Energy totals")}</div><div class="mini-grid"><div><span class="mini-label">${t("PV1 today")}</span><span class="mini-value" id="pv1EnergyToday">— kWh</span></div><div><span class="mini-label">${t("PV1 total")}</span><span class="mini-value" id="pv1EnergyTotal">— kWh</span></div><div><span class="mini-label">${t("PV2 today")}</span><span class="mini-value" id="pv2EnergyToday">— kWh</span></div><div><span class="mini-label">${t("PV2 total")}</span><span class="mini-value" id="pv2EnergyTotal">— kWh</span></div><div><span class="mini-label">${t("Grid charge today")}</span><span class="mini-value" id="utilityChargeToday">— kWh</span></div><div><span class="mini-label">${t("Grid charge total")}</span><span class="mini-value" id="utilityChargeTotal">— kWh</span></div><div><span class="mini-label">${t("Load used today · calculated")}</span><span class="mini-value" id="loadUsageToday">— kWh</span></div><div><span class="mini-label">${t("Load use total")}</span><span class="mini-value" id="loadUsageTotal">— kWh</span></div><div><span class="mini-label">${t("Generation today")}</span><span class="mini-value" id="generationTodayDetail">— kWh</span></div><div><span class="mini-label">${t("Generation total")}</span><span class="mini-value" id="generationTotalDetail">— kWh</span></div></div></article>
            <details class="detail telemetry"><summary class="detail-title">${t("Connection health")}</summary><div class="mini-grid"><div><span class="mini-label">${t("Status")}</span><span class="mini-value" id="connectionDetail">—</span></div><div><span class="mini-label">${t("Poll quality")}</span><span class="mini-value" id="connectionQuality">—</span></div><div><span class="mini-label">${t("Response")}</span><span class="mini-value" id="connectionResponse">—</span></div><div><span class="mini-label">${t("Failed polls")}</span><span class="mini-value" id="connectionFailures">—</span></div><div><span class="mini-label">${t("Last successful poll")}</span><span class="mini-value" id="connectionLastSuccess">—</span></div><div><span class="mini-label">${t("Fresh data")}</span><span class="mini-value" id="connectionFresh">—</span></div></div><p class="telemetry-note" id="connectionNote"></p><p class="telemetry-note">${t("Quality is based on the last 20 polls. Download the full register diagnostics from the integration menu.")}</p></details>
            <details class="detail telemetry"><summary class="detail-title">${t("Energy statistics")}</summary><div class="stats-tabs" aria-label="${t("Statistics period")}"><button type="button" data-stats-period="day" aria-pressed="true">${t("Today")}</button><button type="button" data-stats-period="month" aria-pressed="false">${t("Month")}</button><button type="button" data-stats-period="year" aria-pressed="false">${t("Year")}</button></div><div class="mini-grid"><div><span class="mini-label">${t("Solar generation")}</span><span class="mini-value" id="statsGeneration">—</span></div><div><span class="mini-label">${t("Home usage")}</span><span class="mini-value" id="statsLoad">—</span></div><div><span class="mini-label">${t("Battery charged")}</span><span class="mini-value" id="statsCharge">—</span></div><div><span class="mini-label">${t("Battery discharged")}</span><span class="mini-value" id="statsDischarge">—</span></div><div><span class="mini-label">${t("Grid import")}</span><span class="mini-value" id="statsGrid">—</span></div><div><span class="mini-label">${t("Solar savings")}</span><span class="mini-value" id="statsSavings">—</span></div><div><span class="mini-label">${t("Battery runtime now")}</span><span class="mini-value" id="statsRuntime">—</span></div></div><p class="telemetry-note" id="statsCoverage"></p><p class="telemetry-note">${t("≈ estimated from measured power; gaps excluded. Savings count direct solar contribution only. Configure battery capacity, reserve and tariff in the integration options. Runtime uses reported SOC and current draw; it is not a protection setting.")}</p></details>
          </section>
          <footer class="bottom" aria-label="${t("Inverter mode controls")}">
            <label class="chip mode-chip"><i class="tiny"></i><span>${t("Charging:")}</span><select class="mode-select" data-mode="charging_mode" aria-label="${t("Charging mode")}"><option value="">${t("Waiting…")}</option></select></label>
            <label class="chip mode-chip"><i class="tiny"></i><span>${t("Discharging:")}</span><select class="mode-select" data-mode="discharging_mode" aria-label="${t("Discharging mode")}"><option value="">${t("Waiting…")}</option></select></label>
            <label class="chip mode-chip"><i class="tiny"></i><span>${t("Battery:")}</span><select class="mode-select" data-mode="charge_control_mode" aria-label="${t("Battery control mode")}"><option value="">${t("Waiting…")}</option></select></label>
          </footer>
          <p class="mode-error" id="modeError" aria-live="polite"></p>
        </div>
      </ha-card>`;
    const title = this.shadowRoot.getElementById("title");
    if (title && this._config.title) title.textContent = this._config.title === "Energy Flow" ? t("Energy Flow") : this._config.title;
    this._bindHistoryTargets();
    this.shadowRoot.querySelectorAll("[data-stats-period]").forEach(button => {
      button.addEventListener("click", () => {
        this._statsPeriod = button.dataset.statsPeriod;
        if (this._hass) this._updateTelemetry();
      });
    });
    this.shadowRoot.querySelectorAll("[data-mode]").forEach(control => {
      control.addEventListener("change", () => this._applyMode(control));
    });
  }

  _bindHistoryTargets() {
    const targets = {
      pvPower:"pv_power", gridPower:"grid_power", loadPower:"home_power",
      batteryValue:"battery_voltage", batteryVoltage:"battery_voltage", gridVoltage:"grid_voltage", loadVoltage:"home_voltage",
      todayGenerated:"generation_today", todayUsed:"load_usage_total", outputSource:"operating_mode",
      socText:"soc", pv1Voltage:"pv1_voltage",
      pv1Current:"pv1_current", pv1Power:"pv1_power", pv2Voltage:"pv2_voltage",
      pv2Current:"pv2_current", pv2Power:"pv2_power", pvTemp:"pv_temperature",
      pvTotalSmall:"pv_power", batterySocDetail:"soc", batteryVoltageSmall:"battery_voltage",
      batteryCurrent:"battery_current", batteryPowerDetail:"battery_power", batteryFlowRaw:"battery_flow",
      batteryTemp:"battery_temperature", dcBusVoltage:"dc_bus_voltage",
      chargingStatus:"charging_status", batteryFlow:"battery_flow", batteryFlowDetail:"battery_flow",
      flowMode:"battery_flow", gridVoltageDetail:"grid_voltage", gridCurrent:"grid_current",
      gridFrequency:"grid_frequency", gridPowerDetail:"grid_power", gridStatus:"grid_status",
      operatingMode:"operating_mode", controlModeDetail:"charge_control_mode", faultDetails:"fault",
      loadPowerDetail:"home_power", loadVoltageDetail:"home_voltage", loadCurrent:"home_current",
      loadFrequency:"home_frequency", loadPowerRaw:"load_power_raw", temperature3:"temperature_3",
      temperature4:"temperature_4", pv1EnergyToday:"pv1_energy_today", pv1EnergyTotal:"pv1_energy_total",
      pv2EnergyToday:"pv2_energy_today", pv2EnergyTotal:"pv2_energy_total",
      utilityChargeToday:"utility_charging_today", utilityChargeTotal:"utility_charging_total",
      loadUsageToday:"load_usage_total", loadUsageTodayRaw:"load_usage_today", loadUsageTotal:"load_usage_total",
      generationTodayDetail:"generation_today", generationTotalDetail:"generation_total",
      usageTodayDetail:"usage_today", usageTotalDetail:"usage_total", faultStatus:"fault",
    };
    for (const [id, entityKey] of Object.entries(targets)) {
      const element = this.shadowRoot.getElementById(id);
      if (!element) continue;
      element.dataset.historyEntity = entityKey;
      element.classList.add("history-value");
      element.setAttribute("role", "button");
      element.tabIndex = 0;
      element.setAttribute("aria-label", epeverLanguage(this._config) === "ka" ? this._t("Show reading history") : `Show ${entityKey.replaceAll("_", " ")} history`);
    }
    if (this._historyEventsBound) return;
    const findTarget = event => event.composedPath().find(node => node?.dataset?.historyEntity);
    this.shadowRoot.addEventListener("click", event => {
      const target = findTarget(event);
      if (target) this._showEntityHistory(target.dataset.historyEntity);
    });
    this.shadowRoot.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = findTarget(event);
      if (!target) return;
      event.preventDefault();
      this._showEntityHistory(target.dataset.historyEntity);
    });
    this._historyEventsBound = true;
  }

  _showEntityHistory(key) {
    const entityId = this._entityId(key);
    if (!entityId || !this._hass?.states?.[entityId]) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      detail: { entityId },
      bubbles: true,
      composed: true,
    }));
  }

  _haDayWindow(now = new Date()) {
    const timeZone = this._hass?.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone, year:"numeric", month:"2-digit", day:"2-digit",
      hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23",
    });
    const parts = date => Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));
    const local = parts(now);
    const year = Number(local.year), month = Number(local.month), day = Number(local.day);
    const midnightWallTime = Date.UTC(year, month - 1, day);
    let midnight = midnightWallTime;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const atMidnight = parts(new Date(midnight));
      const formattedWallTime = Date.UTC(Number(atMidnight.year), Number(atMidnight.month) - 1,
        Number(atMidnight.day), Number(atMidnight.hour), Number(atMidnight.minute), Number(atMidnight.second));
      midnight += midnightWallTime - formattedWallTime;
    }
    return { dayKey:`${local.year}-${local.month}-${local.day}`, startTime:new Date(midnight) };
  }

  _refreshDailyLoadUsage() {
    const entityId = this._entityId("load_usage_total");
    const total = this._num("load_usage_total");
    if (!entityId || total === null || typeof this._hass?.callWS !== "function") return;
    const { dayKey, startTime } = this._haDayWindow();
    if (this._dailyLoadUsage?.dayKey !== dayKey) {
      this._dailyLoadUsage = { dayKey, value:null, fetchedAt:0, pending:false };
    }
    const cache = this._dailyLoadUsage;
    if (cache.pending || Date.now() - cache.fetchedAt < 60_000) return;
    cache.pending = true;
    const hass = this._hass;
    hass.callWS({
      type:"history/history_during_period",
      start_time:startTime.toISOString(),
      end_time:new Date().toISOString(),
      entity_ids:[entityId],
      minimal_response:true,
      no_attributes:true,
      significant_changes_only:false,
      include_start_time_state:true,
    }).then(history => {
      if (this._hass !== hass || this._dailyLoadUsage !== cache) return;
      const states = history?.[entityId] || [];
      const baseline = states.map(state => Number.parseFloat(state.s))
        .find(value => Number.isFinite(value));
      const current = this._num("load_usage_total");
      cache.value = baseline !== undefined && current !== null ? Math.max(0, current - baseline) : null;
    }).catch(() => {
      cache.value = null;
    }).finally(() => {
      cache.pending = false;
      cache.fetchedAt = Date.now();
      if (this._hass === hass && this._dailyLoadUsage === cache) this._update();
    });
  }

  _raw(key) {
    const id = this._entityId(key);
    const entity = id && this._hass.states[id];
    if (!entity || ["unknown", "unavailable", "none"].includes(String(entity.state).toLowerCase())) return null;
    return entity.state;
  }

  _entityId(key) {
    const configured = this._config.entities?.[key];
    if (configured && this._hass?.states?.[configured]) return configured;
    const names = {
      home_power: ["load_power"],
      home_voltage: ["load_voltage"],
      home_current: ["load_current"],
      home_frequency: ["load_frequency"],
      soc: ["battery_state_of_charge"],
      fault: ["fault"],
    }[key] || [key];
    const domain = ["fault", "data_fresh"].includes(key) ? "binary_sensor" :
      ["charging_mode", "discharging_mode", "charge_control_mode"].includes(key) ? "select" : "sensor";
    for (const name of names) {
      const registered = this._resolvedEntities.get(name);
      if (registered && registered.startsWith(`${domain}.`)) return registered;
    }
    if (configured) return configured;
    for (const name of names) {
      for (const prefix of ["epever_solar", "epever"]) {
        const id = `${domain}.${prefix}_${name}`;
        if (this._hass?.states[id]) return id;
      }
    }
    return null;
  }

  _refreshEntityRegistry() {
    const registry = this._hass?.entities || {};
    if (!this._config) return;
    this._resolvedEntities = new Map();
    const devices = collectEpeverDevices(registry);

    let deviceId = this._config.integration_device_id;
    if (!deviceId) {
      const configuredEntities = new Set(Object.values(this._config.entities || {}));
      const matchingDevices = [...devices].filter(([, entities]) =>
        [...entities.values()].some(entityId => configuredEntities.has(entityId))
      );
      if (matchingDevices.length === 1) {
        [deviceId] = matchingDevices[0];
      } else if (configuredEntities.size === 0 && devices.size === 1) {
        [deviceId] = devices.keys();
      }
      if (deviceId) this._config.integration_device_id = deviceId;
    }
    const entities = devices.get(deviceId);
    if (entities) this._resolvedEntities = entities;
  }

  _num(key, fallback = null) {
    const raw = this._raw(key);
    if (raw === null) return fallback;
    const number = Number.parseFloat(raw);
    return Number.isFinite(number) ? number : fallback;
  }

  _fmt(value, digits = 0) {
    if (value === null || value === undefined) return "—";
    return new Intl.NumberFormat(epeverLanguage(this._config) === "ka" ? "ka-GE" : "en-US", { maximumFractionDigits:digits, minimumFractionDigits:0 }).format(value);
  }

  _text(id, value) {
    const node = this.shadowRoot.getElementById(id);
    if (node) node.textContent = value ?? "—";
  }

  _updateModeControls() {
    for (const field of ["charging_mode", "discharging_mode", "charge_control_mode"]) {
      const control = this.shadowRoot.querySelector(`[data-mode="${field}"]`);
      if (!control) continue;
      const entityId = this._entityId(field);
      const entity = entityId && this._hass.states[entityId];
      const options = entity?.attributes?.options || [];
      const current = entity?.state;
      const unavailable = !entity || ["unknown", "unavailable"].includes(String(current).toLowerCase());
      if (!entity || options.length === 0) {
        const message = this._t(entity ? "No options available" : "Entity not found");
        if (control.options.length !== 1 || control.options[0].textContent !== message) {
          control.replaceChildren(new Option(message, ""));
        }
        control.disabled = true;
        continue;
      }
      const existing = Array.from(control.options, option => option.value);
      if (JSON.stringify(existing) !== JSON.stringify(options) || Array.from(control.options).some(option => option.textContent !== this._t(option.value))) {
        control.replaceChildren(...options.map(option => new Option(this._t(option), option)));
      }
      control.disabled = unavailable || this._raw("data_fresh") === "off";
      if (current && options.includes(current)) control.value = current;
    }
  }

  async _applyMode(control) {
    const field = control.dataset.mode;
    const entityId = this._entityId(field);
    const previous = this._raw(field);
    if (!entityId || !control.value) return;
    if (this._raw("data_fresh") === "off") {
      control.value = previous || "";
      this._text("modeError", this._t("Waiting for fresh inverter data."));
      return;
    }
    control.disabled = true;
    this._text("modeError", "");
    try {
      await this._hass.callService("select", "select_option", {
        entity_id: entityId,
        option: control.value,
      });
    } catch (error) {
      control.value = previous || "";
      this._text("modeError", `${this._t("Could not apply this mode:")} ${error.message || error}`);
    } finally {
      this._updateModeControls();
    }
  }

  _updateTelemetry() {
    const status = this._raw("connection_status");
    const online = ["pv_power", "battery_voltage", "grid_power", "load_power", "home_power"].some(key => this._raw(key) !== null);
    const labels = {online:"LIVE MONITORING", degraded:"DEGRADED", reconnecting:"RECONNECTING · STALE", offline:"OFFLINE"};
    this._text("connection", this._t(labels[status] || (online ? "LIVE MONITORING" : "Waiting for data")));
    const badge = this.shadowRoot.getElementById("connectionBadge");
    if (badge) badge.dataset.status = status || (online ? "online" : "offline");
    const fresh = this._raw("data_fresh");
    this._text("connectionDetail", status ? this._t(labels[status] || status) : "—");
    const valueWithUnit = (key, unit, digits=0) => {
      const value = this._num(key);
      return value === null ? "—" : `${this._fmt(value, digits)} ${unit}`;
    };
    this._text("connectionQuality", valueWithUnit("connection_quality", "%", 1));
    this._text("connectionResponse", valueWithUnit("response_time", "ms"));
    this._text("connectionFailures", this._fmt(this._num("consecutive_failures")));
    const last = this._raw("last_successful_update");
    const date = last && new Date(last);
    this._text("connectionLastSuccess", date && Number.isFinite(date.getTime()) ? date.toLocaleString(epeverLanguage(this._config) === "ka" ? "ka-GE" : "en-US") : "—");
    this._text("connectionFresh", this._t(fresh === "on" ? "Yes" : fresh === "off" ? "No" : "—"));
    this._text("connectionNote", fresh === "off" ? this._t("Data is not current. Any retained measurements are the last known readings. Mode controls are blocked.") : "");
    const period = this._statsPeriod || "day";
    const suffix = {day:"today",month:"this_month",year:"this_year"}[period] || "today";
    this.shadowRoot.querySelectorAll("[data-stats-period]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.statsPeriod === period));
    });
    const metrics = [
      ["statsGeneration", "generation"], ["statsLoad", "load_usage_calculated"],
      ["statsCharge", "battery_charge_energy"], ["statsDischarge", "battery_discharge_energy"],
      ["statsGrid", "grid_import_energy"], ["statsSavings", "estimated_savings"],
    ];
    const coverage = new Set();
    for (const [id, metric] of metrics) {
      const key = `${metric}_${suffix}`;
      const entity = this._hass.states[this._entityId(key)];
      const value = this._num(key);
      const attrs = entity?.attributes || {};
      const unit = attrs.unit_of_measurement || (metric === "estimated_savings" ? "" : "kWh");
      if (attrs.period_start) coverage.add(attrs.period_start);
      const qualifier = attrs.partial ? ` · ${this._t("partial")}` : "";
      const estimate = attrs.estimated ? "≈ " : "";
      this._text(id, value === null ? "—" : `${estimate}${this._fmt(value, 3)} ${unit}${qualifier}`.trim());
    }
    this._text("statsCoverage", coverage.size ? `${this._t("Period starts:")} ${[...coverage].join(", ")}. ${this._t("Partial = tracking started late or measurements were missing.")}` : this._t("Statistics become available after the integration starts tracking."));
    const runtime = this._num("battery_runtime_remaining");
    this._text("statsRuntime", fresh === "off" || runtime === null ? "—" : `≈ ${this._fmt(runtime, 2)} h`);
  }

  _update() {
    this._refreshDailyLoadUsage();
    const n = key => this._num(key);
    const label = key => this._raw(key) ?? "—";
    const pv = n("pv_power"), grid = n("grid_power"), home = n("home_power");
    const batteryPower = n("battery_power"), batteryCurrent = n("battery_current"), soc = n("soc");
    const homeMax = Math.max(1, Number(this._config.home_max_w) || 15000);
    const gridMax = Math.max(1, Number(this._config.grid_max_w) || 10000);
    const pvMax = Math.max(1, Number(this._config.pv_max_w) || 15000);
    const flowText = String(label("battery_flow")).toLowerCase();
    const previousFlow = this._stableBatteryFlow || "Idle";
    let flowCandidate = "Idle";
    if (batteryPower !== null) {
      const magnitude = Math.abs(batteryPower);
      if (magnitude >= 20) flowCandidate = batteryPower < 0 ? "Discharging" : "Charging";
      else if (magnitude > 10 && previousFlow !== "Idle") flowCandidate = previousFlow;
      else if (magnitude <= 10 && batteryCurrent !== null && Math.abs(batteryCurrent) >= 0.5)
        flowCandidate = batteryCurrent < 0 ? "Discharging" : "Charging";
    } else if (batteryCurrent !== null) {
      const magnitude = Math.abs(batteryCurrent);
      if (magnitude >= 0.5) flowCandidate = batteryCurrent < 0 ? "Discharging" : "Charging";
      else if (magnitude > 0.25 && previousFlow !== "Idle") flowCandidate = previousFlow;
    } else if (flowText.includes("discharg")) flowCandidate = "Discharging";
    else if (flowText.includes("charg")) flowCandidate = "Charging";
    if (flowCandidate === "Idle") {
      this._stableBatteryFlow = "Idle";
      this._pendingBatteryFlow = null;
      this._pendingBatteryFlowCount = 0;
    } else if (flowCandidate === previousFlow) {
      this._pendingBatteryFlow = null;
      this._pendingBatteryFlowCount = 0;
    } else {
      if (this._pendingBatteryFlow === flowCandidate) this._pendingBatteryFlowCount += 1;
      else { this._pendingBatteryFlow = flowCandidate; this._pendingBatteryFlowCount = 1; }
      if (this._pendingBatteryFlowCount >= 2) {
        this._stableBatteryFlow = flowCandidate;
        this._pendingBatteryFlow = null;
        this._pendingBatteryFlowCount = 0;
      }
    }
    const flow = this._stableBatteryFlow || "Idle";
    const voltageMode = String(label("charge_control_mode")).toLowerCase().includes("volt");
    const shownBattery = voltageMode ? n("battery_voltage") : soc;
    const shownUnit = voltageMode ? "V" : "%";
    const shownCaption = voltageMode ? "Current battery voltage" : "State of charge";
    const operatingMode = String(label("operating_mode"));
    const operatingModeLower = operatingMode.toLowerCase();
    const isBypass = operatingModeLower.includes("bypass");
    const isEpever = operatingModeLower === "normal" || operatingModeLower.includes("inverter");
    const outputSource = isBypass ? "Bypass" : isEpever ? "Epever inverter" : operatingMode;
    this._updateTelemetry();
    this._text("pvPower", this._fmt(pv));
    this._text("gridPower", this._fmt(grid));
    this._text("loadPower", this._fmt(home));
    this._text("flowMode", this._t(flow));
    this._text("batteryFlow", this._t(flow));
    this._text("batteryFlowRaw", this._t(label("battery_flow")));
    this._text("batteryValue", this._fmt(shownBattery, voltageMode ? 1 : 0));
    const batteryValue = this.shadowRoot.getElementById("batteryValue");
    if (batteryValue) batteryValue.dataset.historyEntity = voltageMode ? "battery_voltage" : "soc";
    this._text("batteryUnit", shownUnit);
    this._text("batteryCaption", this._t(shownCaption));
    this._text("socText", `${this._fmt(soc)}%`);
    const socText = this.shadowRoot.getElementById("socText");
    if (socText) socText.style.display = voltageMode ? "none" : "";
    this._text("batteryVoltage", `${this._fmt(n("battery_voltage"),1)} V`);
    this._text("batteryVoltageSmall", `${this._fmt(n("battery_voltage"),1)} V`);
    this._text("batteryCurrent", `${this._fmt(batteryCurrent,1)} A`);
    this._text("pvVoltage", `${this._fmt(n("pv_voltage"),1)} V`);
    this._text("pvCurrent", `${this._fmt(n("pv_current"),1)} A`);
    this._text("pv1Voltage", `${this._fmt(n("pv1_voltage"),1)} V`);
    this._text("pv1Current", `${this._fmt(n("pv1_current"),1)} A`);
    this._text("pv1Power", `${this._fmt(n("pv1_power"))} W`);
    this._text("pv2Voltage", `${this._fmt(n("pv2_voltage"),1)} V`);
    this._text("pv2Current", `${this._fmt(n("pv2_current"),1)} A`);
    this._text("pv2Power", `${this._fmt(n("pv2_power"))} W`);
    this._text("pvTotalSmall", `${this._fmt(pv)} W`);
    this._text("pvTemp", `${this._fmt(n("pv_temperature"),1)} °C`);
    this._text("gridVoltage", `${this._fmt(n("grid_voltage"),1)} V`);
    this._text("gridVoltageDetail", `${this._fmt(n("grid_voltage"),1)} V`);
    this._text("gridCurrent", `${this._fmt(n("grid_current"),1)} A`);
    this._text("gridFrequency", `${this._fmt(n("grid_frequency"),1)} Hz`);
    this._text("gridPowerDetail", `${this._fmt(grid)} W`);
    this._text("gridStatus", this._t(label("grid_status")));
    this._text("loadVoltage", `${this._fmt(n("load_voltage"),1)} V`);
    this._text("loadVoltageDetail", `${this._fmt(n("load_voltage"),1)} V`);
    this._text("loadCurrent", `${this._fmt(n("load_current"),1)} A`);
    this._text("loadFrequency", `${this._fmt(n("load_frequency"),1)} Hz`);
    this._text("loadPowerDetail", `${this._fmt(home)} W`);
    this._text("batterySocDetail", `${this._fmt(soc)} %`);
    this._text("batteryPowerDetail", `${this._fmt(batteryPower)} W`);
    this._text("batteryFlowDetail", this._t(flow));
    this._text("chargingStatus", this._t(label("charging_status")));
    this._text("operatingMode", this._t(outputSource));
    this._text("outputSource", this._t(outputSource));
    const sourceCard = this.shadowRoot.getElementById("sourceModeCard");
    if (sourceCard) {
      sourceCard.classList.toggle("bypass", isBypass);
      sourceCard.classList.toggle("unknown", !isBypass && !isEpever);
      sourceCard.classList.toggle("source-mode", true);
    }
    this._text("batteryTemp", `${this._fmt(n("battery_temperature"),1)} °C`);
    this._text("dcBusVoltage", `${this._fmt(n("dc_bus_voltage"),1)} V`);
    this._text("loadPowerRaw", `${this._fmt(n("load_power_raw"))} W`);
    this._text("temperature3", `${this._fmt(n("temperature_3"),1)} °C`);
    this._text("temperature4", `${this._fmt(n("temperature_4"),1)} °C`);
    this._text("totalGenerated", `${this._fmt(n("generation_total"),2)} kWh`);
    this._text("totalUsed", `${this._fmt(n("load_usage_total"),2)} kWh`);
    this._text("todayGenerated", `${this._fmt(n("generation_today"),2)} kWh`);
    const loadUsageTodayRaw = n("load_usage_today");
    const loadUsageTotal = n("load_usage_total");
    const usageToday = n("usage_today");
    const usageTotal = n("usage_total");
    const loadUsageToday = this._dailyLoadUsage?.value ??
      (loadUsageTodayRaw > 0 ? loadUsageTodayRaw : usageToday > 0 ? usageToday : n("load_usage_calculated_today"));
    this._text("todayUsed", `${this._fmt(loadUsageToday,2)} kWh`);
    this._text("usedSmall", `${this._fmt(loadUsageToday,2)} kWh`);
    this._text("pv1EnergyToday", `${this._fmt(n("pv1_energy_today"),2)} kWh`);
    this._text("pv1EnergyTotal", `${this._fmt(n("pv1_energy_total"),2)} kWh`);
    this._text("pv2EnergyToday", `${this._fmt(n("pv2_energy_today"),2)} kWh`);
    this._text("pv2EnergyTotal", `${this._fmt(n("pv2_energy_total"),2)} kWh`);
    this._text("utilityChargeToday", `${this._fmt(n("utility_charging_today"),2)} kWh`);
    this._text("utilityChargeTotal", `${this._fmt(n("utility_charging_total"),2)} kWh`);
    this._text("loadUsageToday", `${this._fmt(loadUsageToday,2)} kWh`);
    this._text("loadUsageTodayRaw", `${this._fmt(loadUsageTodayRaw,2)} kWh`);
    this._text("loadUsageTotal", `${this._fmt(loadUsageTotal,2)} kWh`);
    this._text("generationTodayDetail", `${this._fmt(n("generation_today"),2)} kWh`);
    this._text("generationTotalDetail", `${this._fmt(n("generation_total"),2)} kWh`);
    this._text("usageTodayDetail", `${this._fmt(usageToday,2)} kWh`);
    this._text("usageTotalDetail", `${this._fmt(usageTotal,2)} kWh`);
    this._text("chargeMode", this._t(label("charging_mode")));
    this._text("dischargeMode", this._t(label("discharging_mode")));
    this._text("controlMode", this._t(label("charge_control_mode")));
    this._text("controlModeDetail", this._t(label("charge_control_mode")));
    this._updateModeControls();
    const fault = String(label("fault")).toLowerCase();
    const faultEntityId = this._entityId("fault");
    const reportedFaults = faultEntityId
      ? this._hass.states[faultEntityId]?.attributes?.active_faults || []
      : [];
    const activeFaults = Array.isArray(reportedFaults) ? reportedFaults : [];
    const hasFault = this._raw("data_fresh") !== "off" && (fault === "on" || fault === "true" || activeFaults.length > 0);
    const faultNormal = this._raw("data_fresh") !== "off" && (fault === "off" || fault === "false");
    const faultDisplay = hasFault ? "Fault" : faultNormal ? "Normal" : "Unavailable";
    this._text("faultStatus", this._t(faultDisplay));
    this._text("faultDetails", hasFault && activeFaults.length ? activeFaults.map(fault => this._t(fault)).join(", ") : this._t(hasFault ? "Active fault reported" : faultNormal ? "No active faults" : label("fault")));
    const faultModeCard = this.shadowRoot.getElementById("faultModeCard");
    if (faultModeCard) {
      faultModeCard.classList.toggle("has-fault", hasFault);
      faultModeCard.classList.toggle("unknown", !hasFault && !faultNormal);
    }
    const faultDot = this.shadowRoot.getElementById("faultDot");
    if (faultDot) faultDot.style.background = hasFault ? "#ff7185" : faultNormal ? "#55d9b7" : "#91a0b2";
    const percent = (value, max) => Math.max(0, Math.min(100, (value ?? 0) / max * 100));
    const pvBar = this.shadowRoot.getElementById("pvBar");
    if (pvBar) pvBar.style.width = `${percent(pv, pvMax)}%`;
    const batteryLevel = this.shadowRoot.getElementById("batteryLevel");
    if (batteryLevel) batteryLevel.style.width = `${percent(soc, 100)}%`;
    for (const [id, value, max] of [["loadRing",home,homeMax],["gridRing",grid,gridMax]]) {
      const ring = this.shadowRoot.getElementById(id);
      if (ring) ring.style.setProperty("--p", percent(value, max));
    }
    const flowNode = this.shadowRoot.getElementById("batteryFlow");
    if (flowNode) flowNode.style.color = flow === "Charging" ? "#8af0c9" : flow === "Discharging" ? "#7fd2ff" : "#8499ae";
  }
}

const EPEVER_SCALE_FIELDS = [
  ["pv", "pv_max_w", 15000, "PV bar maximum (W)"],
  ["home", "home_max_w", 15000, "Home ring maximum (W)"],
  ["grid", "grid_max_w", 10000, "Grid ring maximum (W)"],
];
function epeverScaleValue(raw) {
  const value = Number(raw);
  return /^\d+$/.test(String(raw).trim()) && Number.isSafeInteger(value) && value >= 1 && value <= 1000000 ? value : null;
}

class EpeverSolarDashboardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    const language = epeverLanguage(config);
    // Home Assistant calls setConfig after config-changed and while rendering
    // its preview. Never replace a focused input just to sync a value.
    if (this._renderedLanguage !== language || !this.querySelector("#pv")) {
      this._render();
    } else {
      for (const [id, key, fallback] of EPEVER_SCALE_FIELDS) {
        const input = this.querySelector(`#${id}`);
        if (input && !input.matches(":focus") && input.dataset.dirty !== "true")
          input.value = String(epeverScaleValue(this._config[key]) ?? fallback);
      }
    }
  }
  set hass(hass) { this._hass = hass; }

  _emitConfig(changes) {
    if (Object.entries(changes).every(([key, value]) => this._config[key] === value)) return;
    this._config = { ...this._config, ...changes };
    this.dispatchEvent(new CustomEvent("config-changed", { detail:{ config:this._config }, bubbles:true, composed:true }));
  }

  _render() {
    const language = epeverLanguage(this._config);
    this._renderedLanguage = language;
    const t = value => epeverTranslate(language, value);
    const fields = EPEVER_SCALE_FIELDS.map(([id,key,fallback,label]) => `
      <label>${t(label)}<span class="range-entry"><input id="${id}" type="text" inputmode="numeric" enterkeyhint="done" pattern="[0-9]*" autocomplete="off" spellcheck="false" value="${epeverScaleValue(this._config[key]) ?? fallback}" aria-describedby="${id}-error"><span class="range-arrows"><button type="button" data-step="${id}-up" aria-label="${t("Increase")} · ${t(label)}">↑</button><button type="button" data-step="${id}-down" aria-label="${t("Decrease")} · ${t(label)}">↓</button></span></span><small class="field-error" id="${id}-error" aria-live="polite"></small></label>`).join("");
    this.innerHTML = `<style>
      .settings { display:grid;grid-template-columns:repeat(3,minmax(160px,1fr));gap:14px;padding:10px 0 4px; }
      label { display:flex;flex-direction:column;gap:7px;font-size:14px;color:var(--primary-text-color); }
      .language-field { grid-column:1/-1; }
      .range-entry { position:relative;display:flex;width:100%; }
      input, select { box-sizing:border-box;width:100%;min-height:44px;padding:9px 12px;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit; }
      input {padding-right:38px;font-size:16px;}
      input[aria-invalid="true"] { border-color:var(--error-color,#d94b5b); }
      .range-arrows { position:absolute;right:4px;top:4px;bottom:4px;display:flex;flex-direction:column; }
      .range-arrows button { flex:1;width:27px;border:0;border-radius:5px;background:transparent;color:var(--primary-text-color);font-size:11px;line-height:1;cursor:pointer; }
      .range-arrows button:hover,.range-arrows button:focus-visible { background:var(--divider-color);outline:none; }
      .field-error { min-height:14px;color:var(--error-color,#d94b5b);font-size:11px; }
      .hint { grid-column:1/-1;margin:0;color:var(--secondary-text-color);font-size:12px; }
      @media(max-width:760px){.settings{grid-template-columns:repeat(2,minmax(160px,1fr))}}
      @media(max-width:560px){.settings{grid-template-columns:1fr}.hint,.language-field{grid-column:auto}}
    </style><div class="settings" lang="${language}">
      <label class="language-field">${t("Dashboard language")}<select id="dashboard-language"><option value="en">English</option><option value="ka">ქართული</option></select></label>
      ${fields}
      <p class="hint">${t("Type a whole number; finish with Done, Enter, or tap outside the field. Use ↑/↓ to adjust by 1 W. Valid range: 1–1,000,000 W. These values only scale the indicators and do not limit inverter output.")}</p>
    </div>`;
    const languageSelect = this.querySelector("#dashboard-language");
    languageSelect.value = language;
    languageSelect.addEventListener("change", () => {
      const next = languageSelect.value === "ka" ? "ka" : "en";
      if (next === language) return;
      // Store the language as a card config property; preview and saved card
      // switch immediately, without changing HA's global language.
      this._config = { ...this._config, language:next };
      this._render();
      this.dispatchEvent(new CustomEvent("config-changed", { detail:{ config:this._config }, bubbles:true, composed:true }));
    });
    for (const [id,key,fallback] of EPEVER_SCALE_FIELDS) {
      const input = this.querySelector(`#${id}`);
      const error = this.querySelector(`#${id}-error`);
      const validate = () => {
        const value = epeverScaleValue(input.value);
        input.setAttribute("aria-invalid", String(value === null));
        error.textContent = value === null ? t("Enter a whole number from 1 to 1,000,000 W. The previous valid value is retained.") : "";
        return value;
      };
      const commit = () => {
        const value = validate();
        if (value === null) return;
        input.dataset.dirty = "false";
        input.value = String(value);
        this._emitConfig({ [key]:value });
      };
      const step = amount => {
        const current = epeverScaleValue(input.value) ?? epeverScaleValue(this._config[key]) ?? fallback;
        input.value = String(Math.min(1000000, Math.max(1, current + amount)));
        commit();
      };
      input.addEventListener("input", () => {
        input.dataset.dirty = "true";
        validate(); // local feedback only while the user types
      });
      input.addEventListener("change", commit);
      input.addEventListener("blur", commit);
      input.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
          input.blur();
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          step(event.key === "ArrowUp" ? 1 : -1);
        }
      });
      for (const [direction, amount] of [["up",1],["down",-1]]) {
        const button = this.querySelector(`[data-step="${id}-${direction}"]`);
        // Pointer steps do not steal the text caret or trigger a second commit.
        button.addEventListener("pointerdown", event => event.preventDefault());
        button.addEventListener("click", () => step(amount));
      }
    }
  }
}

if (!customElements.get("epever-solar-dashboard")) {
  customElements.define("epever-solar-dashboard", EpeverSolarDashboard);
  customElements.define("epever-solar-dashboard-editor", EpeverSolarDashboardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({ type:"epever-solar-dashboard", name:"Epever Solar Dashboard", description:"Branded solar, battery, grid and home energy overview", preview:true });
}
