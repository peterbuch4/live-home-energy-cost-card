const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try {
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 const page=await browser.newPage({viewport,hasTouch:viewport.width<500,isMobile:viewport.width<500});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<main></main>'); await page.addScriptTag({path:process.argv[2]||path.join(__dirname,'../live-home-energy-cost-card.js')});
 const fields=['power_entity','rate_entity','next_rate_entity','next_rate_time_entity','today_cost_entity','yesterday_cost_entity','week_cost_entity','month_cost_entity','year_cost_entity','today_usage_cost_entity','graph_entity','direct_debit_entity','today_export_entity','month_export_entity'];
 await page.evaluate(fields=>{
  const states={};
  for(const key of fields){const id='sensor.test_'+key;states[id]={state:'2.34',attributes:{friendly_name:'Test '+key.replaceAll('_',' '),unit_of_measurement:key==='power_entity'?'kW':'GBP'}};}
  states['sensor.previous_accumulative_cost']={state:'3.51',attributes:{friendly_name:'Import — Electricity Meter Previous Accumulative Cost Electricity',unit_of_measurement:'GBP',is_export:false}};
  states['sensor.export_previous_accumulative_cost']={state:'8',attributes:{friendly_name:'Export — Electricity Meter Previous Accumulative Cost Electricity',unit_of_measurement:'GBP',is_export:true}};
  states['sensor.unavailable_cost']={state:'unavailable',attributes:{friendly_name:'Unavailable cost',unit_of_measurement:'GBP'}};
  for(let i=0;i<90;i++) states['sensor.decoy_'+i]={state:'1',attributes:{friendly_name:'Decoy '+i,unit_of_measurement:'GBP'}};
  window.hass={states,config:{time_zone:'Europe/London'},locale:{language:'en-GB'}};
  window.config={type:'custom:live-home-energy-cost-card',rate_mode:'sensor',standing_charge:49,sections:{graph:'hidden'},direct_debit:60};
  window.editor=document.createElement('live-home-energy-cost-card-editor'); window.editor.setConfig(window.config);window.editor.hass=window.hass;
  window.card=document.createElement('live-home-energy-cost-card');window.card.setConfig(window.config);window.card.hass=window.hass;
  window.events=[];
  editor.addEventListener('config-changed',e=>{window.config=structuredClone(e.detail.config);window.events.push(window.config);card.setConfig(window.config);editor.setConfig(structuredClone(window.config));});
  document.querySelector('main').append(editor,card);
 },fields);
 const editor=page.locator('live-home-energy-cost-card-editor');
 const picker=key=>editor.locator('[data-entity-key="'+key+'"]');
 const open=async key=>{await picker(key).evaluate(el=>el.closest('details').open=true);await picker(key).locator('.entity-toggle').click();};
 for(const key of fields){
  await open(key);
  const id=key==='yesterday_cost_entity'?'sensor.previous_accumulative_cost':'sensor.test_'+key;
  await picker(key).locator('input').fill(id);
  await picker(key).locator('[data-entity="'+id+'"]').click();
  assert.equal(await page.evaluate(key=>window.config[key],key),id,key+' emitted saved config');
  assert.match(await picker(key).locator('.entity-selected').innerText(),new RegExp(id.replace('.','\\.')));
  await page.evaluate(()=>{editor.hass={...hass,states:{...hass.states,'sensor.live_refresh':{state:'1',attributes:{}}}};editor.setConfig(structuredClone(window.config));});
  assert.equal(await page.evaluate(key=>window.config[key],key),id);
 }
 assert.equal(await page.locator('live-home-energy-cost-card').locator('.tiles .tile').filter({hasText:'Yesterday'}).locator('strong').first().innerText(),'£3.51');
 // Exact-ID path, clearing and replacement preserve existing fields.
 await open('yesterday_cost_entity');await picker('yesterday_cost_entity').locator('.entity-clear').click();
 assert.equal(await page.evaluate(()=>window.config.yesterday_cost_entity),undefined);
 await open('yesterday_cost_entity');await picker('yesterday_cost_entity').locator('input').fill('SENSOR.PREVIOUS_ACCUMULATIVE_COST');
 await picker('yesterday_cost_entity').locator('.entity-apply').click();
 assert.equal(await page.evaluate(()=>window.config.yesterday_cost_entity),'sensor.previous_accumulative_cost');
 await open('yesterday_cost_entity');await picker('yesterday_cost_entity').locator('input').fill('sensor.unavailable_cost');
 await picker('yesterday_cost_entity').locator('.entity-apply').click();
 assert.match(await picker('yesterday_cost_entity').locator('.entity-selected').innerText(),/Unavailable/);
 assert.equal(await page.locator('live-home-energy-cost-card').locator('.tiles .tile').filter({hasText:'Yesterday'}).locator('strong').first().innerText(),'—');
 await open('yesterday_cost_entity');await picker('yesterday_cost_entity').locator('input').fill('sensor.previous_accumulative_cost');await picker('yesterday_cost_entity').locator('input').press('Enter');
 assert.equal(await page.evaluate(()=>window.config.yesterday_cost_entity),'sensor.previous_accumulative_cost');
 assert.equal(await page.evaluate(()=>window.config.today_cost_entity),'sensor.test_today_cost_entity');
 assert.equal(await page.evaluate(()=>window.config.standing_charge),49);
 assert.equal(await page.evaluate(()=>window.config.direct_debit),60);
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS '+viewport.width+'px: all '+fields.length+' sensor fields, state refresh, config echo, live preview, exact ID, clear, replace, unavailable and keyboard');
 await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
