const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = readFileSync(
  path.join(__dirname, "../custom_components/epever_solar/epever-solar.js"),
  "utf8",
);
const elements = new Map();
const context = {
  HTMLElement: class HTMLElement {},
  customElements: {
    define: (name, element) => elements.set(name, element),
    get: name => elements.get(name),
  },
  document: { createElement: () => ({}) },
  window: { customCards: [] },
};
vm.runInNewContext(source, context, { filename: "epever-solar.js" });
const Card = elements.get("epever-solar-dashboard");

function registryEntity(entityId, deviceId, translationKey, platform = "epever_solar") {
  return { entity_id: entityId, device_id: deviceId, platform, translation_key: translationKey };
}

function createCard(config, hass) {
  const card = Object.create(Card.prototype);
  card._config = { ...config, entities: config.entities || {} };
  card._hass = hass;
  card._resolvedEntities = new Map();
  card._refreshEntityRegistry();
  return card;
}

test("card picker maps custom-named device entities by translation key and device ID", () => {
  const hass = {
    entities: {
      "sensor.cabin_pv_total": registryEntity("sensor.cabin_pv_total", "device-cabin", "pv_power"),
      "sensor.cabin_load": registryEntity("sensor.cabin_load", "device-cabin", "load_power"),
      "select.cabin_battery_control": registryEntity("select.cabin_battery_control", "device-cabin", "charge_control_mode"),
      "sensor.garage_pv_total": registryEntity("sensor.garage_pv_total", "device-garage", "pv_power"),
      "sensor.foreign_power": registryEntity("sensor.foreign_power", "device-foreign", "pv_power", "other_integration"),
    },
  };

  const config = Card.getStubConfig(hass);

  assert.equal(config.integration_device_id, "device-cabin");
  assert.equal(config.entities.pv_power, "sensor.cabin_pv_total");
  assert.equal(config.entities.load_power, "sensor.cabin_load");
  assert.equal(config.entities.home_power, "sensor.cabin_load");
  assert.equal(config.entities.charge_control_mode, "select.cabin_battery_control");
  assert.equal(config.entities["sensor.garage_pv_total"], undefined);
  assert.equal(config.entities["sensor.foreign_power"], undefined);
});

test("card picker maps every integration entity without relying on unique_id", () => {
  const sensorSource = readFileSync(
    path.join(__dirname, "../custom_components/epever_solar/sensor.py"),
    "utf8",
  );
  const sensorKeys = [...sensorSource.matchAll(/Measurement\("([^"]+)"/g)].map(match => match[1]);
  const keys = [...sensorKeys, "charging_mode", "discharging_mode", "charge_control_mode", "fault"];
  const entities = {};
  for (const key of keys) {
    const domain = key === "fault" ? "binary_sensor" :
      ["charging_mode", "discharging_mode", "charge_control_mode"].includes(key) ? "select" : "sensor";
    const entityId = key === "charge_control_mode"
      ? "select.epever_solar_battery_control_mode"
      : `${domain}.custom_inverter_${key}`;
    entities[`registry-${key}`] = registryEntity(entityId, "device-custom", key);
  }

  const config = Card.getStubConfig({ entities });

  assert.equal(config.integration_device_id, "device-custom");
  for (const key of keys) assert.equal(config.entities[key], entities[`registry-${key}`].entity_id, key);
  assert.equal(config.entities.home_power, "sensor.custom_inverter_load_power");
  assert.equal(config.entities.soc, "sensor.custom_inverter_battery_state_of_charge");
});

test("legacy registry entries without translation_key recover from entity ID suffixes", () => {
  const hass = {
    entities: {
      "sensor.cabin_custom_pv_power": {
        entity_id: "sensor.cabin_custom_pv_power",
        device_id: "device-cabin",
        platform: "epever_solar",
      },
      "select.epever_solar_battery_control_mode": {
        entity_id: "select.epever_solar_battery_control_mode",
        device_id: "device-cabin",
        platform: "epever_solar",
      },
    },
  };

  const config = Card.getStubConfig(hass);

  assert.equal(config.integration_device_id, "device-cabin");
  assert.equal(config.entities.pv_power, "sensor.cabin_custom_pv_power");
  assert.equal(config.entities.charge_control_mode, "select.epever_solar_battery_control_mode");
});

test("refresh follows renamed entities and resolves the actual battery control selector", () => {
  const hass = {
    entities: {
      "sensor.cabin_pv_total": registryEntity("sensor.cabin_pv_total", "device-cabin", "pv_power"),
      "select.epever_solar_battery_control_mode": registryEntity("select.epever_solar_battery_control_mode", "device-cabin", "charge_control_mode"),
      "sensor.garage_pv_total": registryEntity("sensor.garage_pv_total", "device-garage", "pv_power"),
    },
    states: {
      "sensor.cabin_pv_total": { state: "1200" },
      "select.epever_solar_battery_control_mode": { state: "SOC" },
      "sensor.garage_pv_total": { state: "800" },
    },
  };
  const card = createCard({
    integration_device_id: "device-cabin",
    entities: {
      pv_power: "sensor.old_pv_name",
      charge_control_mode: "select.epever_solar_charge_control_mode",
    },
  }, hass);

  assert.equal(card._entityId("pv_power"), "sensor.cabin_pv_total");
  assert.equal(card._entityId("charge_control_mode"), "select.epever_solar_battery_control_mode");

  const renamedEntity = hass.entities["sensor.cabin_pv_total"];
  renamedEntity.entity_id = "sensor.roof_array_output";
  delete hass.states["sensor.cabin_pv_total"];
  hass.states["sensor.roof_array_output"] = { state: "1350" };
  card._refreshEntityRegistry();

  assert.equal(card._entityId("pv_power"), "sensor.roof_array_output");
  assert.equal(card._entityId("charge_control_mode"), "select.epever_solar_battery_control_mode");
});

test("a valid manually selected entity remains the user's choice", () => {
  const hass = {
    entities: {
      "sensor.cabin_pv_total": registryEntity("sensor.cabin_pv_total", "device-cabin", "pv_power"),
      "sensor.external_pv_total": registryEntity("sensor.external_pv_total", "device-other", "pv_power", "other_integration"),
    },
    states: {
      "sensor.cabin_pv_total": { state: "900" },
      "sensor.external_pv_total": { state: "1200" },
    },
  };
  const card = createCard({
    integration_device_id: "device-cabin",
    entities: { pv_power: "sensor.external_pv_total" },
  }, hass);

  assert.equal(card._entityId("pv_power"), "sensor.external_pv_total");
});

test("an existing empty card can recover automatically when only one Epever device exists", () => {
  const hass = {
    entities: {
      "sensor.cabin_pv_total": registryEntity("sensor.cabin_pv_total", "device-cabin", "pv_power"),
    },
    states: { "sensor.cabin_pv_total": { state: "900" } },
  };
  const card = createCard({ entities: {} }, hass);

  assert.equal(card._config.integration_device_id, "device-cabin");
  assert.equal(card._entityId("pv_power"), "sensor.cabin_pv_total");
});

test("an unassigned legacy card stays unlinked when multiple Epever devices make it ambiguous", () => {
  const hass = {
    entities: {
      "sensor.cabin_pv_total": registryEntity("sensor.cabin_pv_total", "device-cabin", "pv_power"),
      "sensor.garage_pv_total": registryEntity("sensor.garage_pv_total", "device-garage", "pv_power"),
    },
    states: {
      "sensor.cabin_pv_total": { state: "900" },
      "sensor.garage_pv_total": { state: "700" },
    },
  };
  const card = createCard({ entities: {} }, hass);

  assert.equal(card._config.integration_device_id, undefined);
  assert.equal(card._entityId("pv_power"), null);
});

test("telemetry links to the same custom-named inverter and renders partial statistics", () => {
  const entities = {}, states = {};
  const add = (key, state, attributes = {}, domain = "sensor") => {
    const id = `${domain}.cabin_${key}`;
    entities[id] = registryEntity(id, "cabin", key);
    states[id] = {state, attributes};
    return id;
  };
  const pv = add("pv_power", "2000");
  const fresh = add("data_fresh", "off", {}, "binary_sensor");
  add("connection_status", "reconnecting");
  add("connection_quality", "75");
  add("generation_this_month", "12", {unit_of_measurement:"kWh", partial:true, period_start:"2027-01-01"});
  add("battery_charge_energy_this_month", "2", {estimated:true, unit_of_measurement:"kWh"});
  add("battery_runtime_remaining", "3");
  const card = createCard({entities:{pv_power:pv}}, {entities,states});
  assert.equal(card._entityId("data_fresh"), fresh);
  const badge = {dataset:{}};
  card.shadowRoot = {getElementById: () => badge, querySelectorAll: () => []};
  const rendered = {};
  card._text = (key, value) => rendered[key] = value;
  card._statsPeriod = "month";
  card._updateTelemetry();
  assert.equal(rendered.connection, "RECONNECTING · STALE");
  assert.equal(badge.dataset.status, "reconnecting");
  assert.equal(rendered.statsRuntime, "—");
  assert.equal(rendered.statsGeneration, "12 kWh · partial");
  assert.equal(rendered.statsCharge, "≈ 2 kWh");
  assert.match(rendered.statsCoverage, /2027-01-01/);
});

test("Georgian translates previously existing and new text while retaining canonical states", () => {
  const card = createCard({language:"ka",entities:{pv_power:"sensor.pv"}}, {
    entities:{}, states:{"sensor.pv":{state:"1500"}},
  });
  assert.equal(card._t("Solar panels"),"მზის პანელები");
  assert.equal(card._t("Energy statistics"),"ენერგიის სტატისტიკა");
  assert.equal(card._t("PV-Battery-Bypass"),"მზე → ბატარეა → ქსელი");
  assert.equal(card._raw("pv_power"),"1500");
  assert.equal(card._t("Battery undervoltage"),"ბატარეის დაბალი ძაბვა");
  assert.equal(card._t("custom entity label"),"custom entity label");
  card._config.language = "en";
  assert.equal(card._t("Energy statistics"),"Energy statistics");
});

test("every declared fault and mode option has a Georgian display translation", () => {
  const card = createCard({language:"ka"},{entities:{},states:{}});
  const faultSource = readFileSync(path.join(__dirname,"../custom_components/epever_solar/binary_sensor.py"),"utf8");
  const faultBits = faultSource.split("NOTICE_BITS:")[0];
  const faults = [...faultBits.matchAll(/\d+: "([^"]+)"/g)].map(match=>match[1]);
  for (const fault of faults) assert.notEqual(card._t(fault),fault,fault);
  const modeSource = readFileSync(path.join(__dirname,"../custom_components/epever_solar/const.py"),"utf8");
  const modeOptions = modeSource.split("MODE_OPTIONS = {")[1].split("MODE_NAMES")[0];
  const options = [...modeOptions.matchAll(/"([^"]+)": \d+/g)].map(match=>match[1]);
  for (const option of options) assert.notEqual(card._t(option),option,option);
});

test("scale validation accepts complete values and rejects empty, decimal and out-of-range drafts", () => {
  const validate = vm.runInContext ? vm.runInNewContext("epeverScaleValue",context) : null;
  // The browser test covers actual focus and edit events; this covers the parser.
  assert.equal(validate("15000"),15000);
  assert.equal(validate("45000"),45000);
  assert.equal(validate(1000000),1000000);
  for (const v of ["", "0", "1000001", "12.5","12a","-5"]) assert.equal(validate(v),null);
});

test("native Georgian translation has the same complete keys as English",()=>{
  const translations=path.join(__dirname,"../custom_components/epever_solar/translations");
  const en=JSON.parse(readFileSync(path.join(translations,"en.json"),"utf8"));
  const ka=JSON.parse(readFileSync(path.join(translations,"ka.json"),"utf8"));
  const leaves=(object,prefix="")=>Object.entries(object).flatMap(([key,value])=>typeof value==="object"?leaves(value,`${prefix}${key}.`):[`${prefix}${key}`]).sort();
  assert.deepEqual(leaves(ka),leaves(en));
});
