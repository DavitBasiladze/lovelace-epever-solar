const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

test("mobile editor retains focus, stores full watt values and switches all card labels without changing mode values", async () => {
  const browser = await chromium.launch({
    headless:true,
    ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {}),
    args:["--no-sandbox"],
  });
  try {
    const context = await browser.newContext({
      viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true
    });
    const page = await context.newPage();
    await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;padding:8px;background:#101626;color:white;font:16px system-ui;--primary-text-color:white;--card-background-color:#18182d;--divider-color:#48485b;--secondary-text-color:#aaa}epever-solar-dashboard-editor{display:block;margin-bottom:16px}</style><button id="outside">Save</button><epever-solar-dashboard-editor></epever-solar-dashboard-editor><epever-solar-dashboard></epever-solar-dashboard>');
    await page.addScriptTag({path:path.join(__dirname,"../custom_components/epever_solar/epever-solar.js")});
    await page.evaluate(() => {
      const card = document.querySelector("epever-solar-dashboard");
      const editor = document.querySelector("epever-solar-dashboard-editor");
      const states = {}, entities = {};
      const add = (key,state,attributes={},domain="sensor") => {
        const entity_id=`${domain}.test_${key}`;
        entities[entity_id]={entity_id,device_id:"test",platform:"epever_solar",translation_key:key};
        states[entity_id]={state,attributes};
      };
      add("pv_power","1850"); add("battery_power","-200"); add("battery_state_of_charge","98");
      add("battery_voltage","52.4"); add("load_power","420"); add("grid_power","0");
      add("operating_mode","Normal"); add("grid_status","Normal"); add("charging_status","Boost");
      add("generation_today","3.5");
      add("load_usage_calculated_today","1.2",{partial:true,period_start:"2027-01-01",unit_of_measurement:"kWh"});
      add("connection_status","online"); add("connection_quality","100"); add("data_fresh","on",{},"binary_sensor");
      add("fault","on",{active_faults:["Battery undervoltage","PV1 overcurrent"]},"binary_sensor");
      add("charging_mode","Solar Only",{options:["Solar Only","Solar First","Utility and Solar","Utility First"]},"select");
      add("discharging_mode","PV-Bypass-Battery",{options:["PV-Bypass-Battery","PV-Battery-Bypass","Bypass-PV-Battery"]},"select");
      add("charge_control_mode","SOC",{options:["Voltage","SOC"]},"select");
      window.config = { ...card.constructor.getStubConfig({entities}), title:"Energy Flow" };
      window.changes = [];
      window.serviceCalls = [];
      const hass={entities,states,locale:{language:"en-US"},callService:async (...args)=>window.serviceCalls.push(args)};
      window.refreshEditor = () => editor.setConfig({...window.config});
      editor.setConfig(window.config);
      card.setConfig(window.config); card.hass=hass;
      editor.addEventListener("config-changed",event=>{
        window.changes.push(event.detail.config);
        window.config=event.detail.config;
        // Simulate Home Assistant echoing configuration back into the editor.
        editor.setConfig({...window.config});
        card.setConfig(window.config);
      });
    });

    const pv = page.locator("epever-solar-dashboard-editor #pv");
    await pv.focus();
    await pv.fill("");
    await pv.pressSequentially("45000");
    assert.equal(await pv.inputValue(),"45000");
    assert.equal(await pv.evaluate(el=>document.activeElement===el),true);
    assert.equal(await page.evaluate(()=>window.changes.length),0);
    // Even an unsolicited HA update may not replace the active input.
    await page.evaluate(()=>window.refreshEditor());
    assert.equal(await pv.inputValue(),"45000");
    assert.equal(await pv.evaluate(el=>document.activeElement===el),true);
    await page.locator("#outside").click();
    assert.equal(await page.evaluate(()=>window.config.pv_max_w),45000);
    assert.equal(await page.evaluate(()=>window.changes.length),1);

    const home=page.locator("epever-solar-dashboard-editor #home");
    await home.fill("12000"); await home.press("Enter");
    assert.equal(await page.evaluate(()=>window.config.home_max_w),12000);
    await home.fill("1000001"); await page.locator("#outside").click();
    assert.equal(await page.evaluate(()=>window.config.home_max_w),12000);
    assert.equal(await home.getAttribute("aria-invalid"),"true");
    await home.fill("3500"); await home.press("Enter");
    await page.locator('[data-step="home-up"]').click();
    assert.equal(await page.evaluate(()=>window.config.home_max_w),3501);

    const lang=page.locator("#dashboard-language");
    await lang.selectOption("ka");
    assert.equal(await page.evaluate(()=>window.config.language),"ka");
    assert.equal(await pv.inputValue(),"45000");
    const card=page.locator("epever-solar-dashboard");
    assert.equal(await card.locator("#title").innerText(),"ენერგიის ნაკადი");
    assert.equal(await card.locator("#connection").innerText(),"კავშირი აქტიურია");
    assert.equal(await card.locator("#chargingStatus").innerText(),"გაძლიერებული დატენვა");
    assert.match(await card.locator("#faultDetails").textContent(),/ბატარეის დაბალი ძაბვა/);
    assert.match(await card.locator("#statsLoad").textContent(),/არასრული/);
    assert.equal(await card.getByText("ენერგიის სტატისტიკა",{exact:true}).count(),1);
    assert.equal(await card.getByText("მზის პანელები",{exact:true}).count(),1);
    // Both old and new labels must be localized; keep the technical units.
    assert.equal(await card.getByText("Energy statistics",{exact:true}).count(),0);
    assert.equal(await card.getByText("Solar panels",{exact:true}).count(),0);
    const charge=card.locator('[data-mode="charging_mode"]');
    assert.equal(await charge.locator('option[value="Solar Only"]').textContent(),"მხოლოდ მზით");
    await charge.selectOption("Utility and Solar");
    assert.equal(await page.evaluate(()=>window.serviceCalls.at(-1)[2].option),"Utility and Solar");
    // Expand both sections for the mobile layout check.
    await card.getByText("კავშირის მდგომარეობა",{exact:true}).click();
    await card.getByText("ენერგიის სტატისტიკა",{exact:true}).click();
    assert.equal(await card.locator(".wrap").evaluate(el=>el.scrollWidth <= el.clientWidth),true);
    if (process.env.CARD_SCREENSHOT) await page.screenshot({path:process.env.CARD_SCREENSHOT,fullPage:true});
    await lang.selectOption("en");
    assert.equal(await card.locator("#title").innerText(),"Energy Flow");
    assert.equal(await charge.locator('option[value="Solar Only"]').textContent(),"Solar Only");
    assert.equal(await page.evaluate(()=>window.config.pv_max_w),45000);
    await page.evaluate(()=>{
      const card=document.querySelector("epever-solar-dashboard");
      card.setConfig({...window.config, language:"ka", title:"Custom title"});
    });
    assert.equal(await card.locator("#title").innerText(),"Custom title");
  } finally {
    await browser.close();
  }
});
