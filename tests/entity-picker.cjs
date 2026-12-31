const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
class MockNode {
 constructor(){this.events={};this.dataset={};this.value='';this.hidden=true;this.children={};this.textContent='';this.disabled=false;}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
 fire(k,extra={}){for(const fn of this.events[k]||[])fn({preventDefault(){},stopPropagation(){},target:this,...extra})}
 querySelector(s){return this.children[s]??=new MockNode()}
 querySelectorAll(){return []}
 setAttribute(k,v){this[k]=v}
 focus(){}
 set innerHTML(x){this.html=x}
 get innerHTML(){return this.html||''}
}
class MockRoot extends MockNode{
 set innerHTML(html){this.html=html;this.pickers=[...html.matchAll(/class="picker" data-kind="([^"]+)" data-entity-key="([^"]+)"/g)].map(m=>{let n=new MockNode();n.dataset={kind:m[1],entityKey:m[2]};return n;})}
 querySelectorAll(s){return s==='.picker'?this.pickers||[]:[]}
}
class HTMLElement{attachShadow(){this.shadowRoot=new MockRoot()}dispatchEvent(e){this.last=e.detail.config;this.listener?.(e);return true;}}
const registry={};const ctx={HTMLElement,CustomEvent:class{constructor(_,opts){Object.assign(this,opts)}},customElements:{get:k=>registry[k],define:(k,v)=>registry[k]=v},window:{},console};
const file=process.argv[2]||require('node:path').join(__dirname,'../live-home-energy-cost-card.js');
vm.runInNewContext(readFileSync(file,'utf8'),ctx);
const Editor=registry['live-home-energy-cost-card-editor'];
const editor=new Editor(), fields=['power_entity','rate_entity','next_rate_entity','next_rate_time_entity','today_cost_entity','yesterday_cost_entity','week_cost_entity','month_cost_entity','year_cost_entity','today_usage_cost_entity','graph_entity','direct_debit_entity','today_export_entity','month_export_entity'];
const states={};
for(const key of fields){states['sensor.test_'+key]={state:'2.34',attributes:{friendly_name:'Test '+key.replaceAll('_',' '),unit_of_measurement:key==='power_entity'?'kW':'GBP'}};states['sensor.other_'+key]={state:'1.99',attributes:{friendly_name:'Other '+key,unit_of_measurement:key==='power_entity'?'W':'GBP'}};}
states['sensor.previous_accumulative_cost']={state:'3.51',attributes:{friendly_name:'Import — Electricity Meter Previous Accumulative Cost Electricity',unit_of_measurement:'GBP',is_export:false}};
states['sensor.unavailable_cost']={state:'unavailable',attributes:{friendly_name:'Unavailable cost',unit_of_measurement:'GBP'}};
for(let i=0;i<90;i++)states['sensor.decoy_'+i]={state:'1',attributes:{friendly_name:'Decoy '+i,unit_of_measurement:'GBP'}};
const config={type:'custom:live-home-energy-cost-card',rate_mode:'sensor',standing_charge:49,direct_debit:60};
editor.setConfig(config);editor.hass={states};editor.listener=e=>editor.setConfig(JSON.parse(JSON.stringify(e.detail.config)));
const picker=key=>{const node=editor.shadowRoot.pickers.find(p=>p.dataset.entityKey===key);assert.ok(node,key);return node};
const open=(key,id)=>{const p=picker(key);p.querySelector('.entity-toggle').fire('click');p.querySelector('input').value=id;p.querySelector('input').fire('input');return p;};
for(const key of fields){
 let id='sensor.test_'+key,p=open(key,id);
 assert.ok(p.querySelector('.entity-results').innerHTML.includes('data-entity="'+id+'"'),key+' listed');
 p.querySelector('.entity-results').fire('click',{target:{closest:()=>({dataset:{entity:id}})}});
 assert.equal(editor.last[key],id,key+' selected');
 assert.ok(picker(key).querySelector('.entity-selected').textContent.includes(id),key+' retained');
 editor.hass={states:{...states,'sensor.refresh':{state:'1',attributes:{}}}};
 assert.equal(editor._config[key],id,key+' retained across state update');
 let other='sensor.other_'+key;p=open(key,other.toUpperCase());assert.equal(p.querySelector('.entity-apply').disabled,false);
 p.querySelector('.entity-apply').fire('click');assert.equal(editor.last[key],other,key+' exact ID replaced');
 p=open(key,'');p.querySelector('.entity-clear').fire('click');assert.equal(editor.last[key],undefined,key+' cleared');
 p=open(key,id);p.querySelector('input').fire('keydown',{key:'Enter'});assert.equal(editor.last[key],id,key+' keyboard selected');
}
for(const key of fields)assert.equal(editor._config[key],'sensor.test_'+key,key+' unaffected by other fields');
assert.equal(editor._config.standing_charge,49);assert.equal(editor._config.direct_debit,60);
let p=open('yesterday_cost_entity','sensor.previous_accumulative_cost');p.querySelector('.entity-apply').fire('click');assert.equal(editor.last.yesterday_cost_entity,'sensor.previous_accumulative_cost');
p=open('yesterday_cost_entity','sensor.unavailable_cost');p.querySelector('.entity-apply').fire('click');assert.match(picker('yesterday_cost_entity').querySelector('.entity-selected').textContent,/Unavailable/);
p=open('power_entity','sensor.unavailable_cost');assert.equal(p.querySelector('.entity-apply').disabled,true);assert.ok(!p.querySelector('.entity-results').innerHTML.includes('data-entity="sensor.unavailable_cost"'));
console.log('PASS: '+fields.length+' entity fields; search, click, exact-ID apply, clearing, keyboard, config echo, state refresh, preserving other settings, power filter, unavailable status.');
