/* Live Home Energy Cost Card - version 2.0.0 */
(() => {
'use strict';
const TAG='live-home-energy-cost-card';
const VERSION='2.0.0';
const THEMES={'Octopus Energy':['#fa72c0','#30152e'],'E.ON Next':['#ff656c','#39191e'],'EDF Energy':['#ffa63f','#372619'],'British Gas':['#56baff','#142b46'],'OVO Energy':['#70df85','#143524'],'ScottishPower':['#b6df5b','#26351a'],'Other / International':['#28e5ce','#092e32']};
const PRESETS={teal:{label:'Signature teal',colors:THEMES['Other / International']},pink:{label:'Pink',colors:THEMES['Octopus Energy']},red:{label:'Red',colors:THEMES['E.ON Next']},orange:{label:'Orange',colors:THEMES['EDF Energy']},blue:{label:'Blue',colors:THEMES['British Gas']},green:{label:'Green',colors:THEMES['OVO Energy']},lime:{label:'Lime green',colors:THEMES['ScottishPower']}};
const SECTIONS={history:'Weekly & annual costs',payment:'Monthly payment overview',graph:"Today's running cost",breakdown:'Cost breakdown',budget:'Monthly budget',tariff:'Tariff countdown',solar:'Solar & export'};
const defaults={title:'Live Home Energy Cost',supplier:'Other / International',theme:'teal',accent:'#28e5ce',background:'#092e32',currency:'GBP',power_unit:'auto',power_direction:'positive',rate_mode:'fixed',rate:27.1,offpeak_rate:8,offpeak_start:'23:30',offpeak_end:'05:30',rate_unit:'major',standing_charge:0,gauge_max:200,traffic_colors:false,show_supplier:true,show_summary:true,remember_sections:true,sections:{history:'collapsed',payment:'collapsed',graph:'collapsed',breakdown:'collapsed',budget:'collapsed',tariff:'collapsed',solar:'hidden'}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>v===null||v===undefined||String(v).trim()===''?null:Number.isFinite(Number(v))?Number(v):null;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
const timeMin=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t||'')?Number(t.slice(0,2))*60+Number(t.slice(3)):null;
const merge=c=>({...defaults,...c,sections:{...defaults.sections,...c.sections}});
const arc=f=>{const p=a=>[110+82*Math.cos(a*Math.PI/180),100+82*Math.sin(a*Math.PI/180)];const x=p(145),y=p(145+250*f);return 'M '+x.join(' ')+' A 82 82 0 '+(250*f>180?1:0)+' 1 '+y.join(' ');};
function nowParts(hass,date=new Date()){
 const zone=hass?.config?.time_zone;
 try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,x.value]));return {year:+p.year,month:+p.month,day:+p.day,minute:+p.hour*60 + +p.minute};}catch{return {year:date.getFullYear(),month:date.getMonth()+1,day:date.getDate(),minute:date.getHours()*60+date.getMinutes()};}
}
function state(h,id){return id?h?.states?.[id]:undefined;}
function powerKW(h,c){let s=state(h,c.power_entity),v=num(s?.state);if(v===null)return null;let u=c.power_unit==='auto'?String(s?.attributes?.unit_of_measurement||'').toLowerCase():c.power_unit.toLowerCase();if(u==='w')v/=1000;else if(u==='mw')v*=1000;else if(u!=='kw')return null;return Math.max(0,c.power_direction==='negative'?-v:v);}
function tariff(h,c,date=new Date()){
 let p=nowParts(h,date),start=timeMin(c.offpeak_start),end=timeMin(c.offpeak_end);
 if(c.rate_mode==='sensor'){
 const v=num(state(h,c.rate_entity)?.state),mult=c.rate_unit==='minor'?1:100;
 const n=state(h,c.next_rate_entity),nv=num(n?.state);
 const raw=c.next_rate_time_entity?state(h,c.next_rate_time_entity)?.state:n?.attributes?.[c.next_rate_start_attribute||'start'];
 const stamp=typeof raw==='string'&&/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)?Date.parse(raw):NaN;
 const future=Number.isFinite(stamp)&&stamp>date.getTime();
 let nextTime;
 if(future){try{nextTime=new Intl.DateTimeFormat(h?.locale?.language||'en-GB',{timeZone:h?.config?.time_zone,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(stamp));}catch{nextTime=new Date(stamp).toISOString();}}
 return {rate:v===null?null:v*mult,label:'Live tariff',nextRate:nv===null?null:nv*mult,nextTime,until:future?Math.ceil((stamp-date.getTime())/60000):undefined};}
 if(c.rate_mode==='dual'){
 if(start===null||end===null||start===end)return {rate:null,label:'Check tariff times'};
 const cheap=start<end?p.minute>=start&&p.minute<end:p.minute>=start||p.minute<end;
 const until=((cheap?end:start)-p.minute+1440)%1440;
 return {rate:num(cheap?c.offpeak_rate:c.rate),label:cheap?'Off-peak':'Peak',cheap,until};}
 return {rate:num(c.rate),label:'Fixed rate'};
}
function costEntity(h,id,c){const s=state(h,id),v=num(s?.state);if(v===null)return null;const u=String(s?.attributes?.unit_of_measurement||'').trim(),symbols={GBP:['£','GBP'],EUR:['€','EUR'],USD:['$','USD'],AUD:['$','AUD'],CAD:['$','CAD'],NZD:['$','NZD']};if(!u||symbols[c.currency]?.includes(u)||u===c.currency)return v;if(c.currency==='GBP'&&['p','pence','GBp'].includes(u))return v/100;if(['¢','cent','cents'].includes(u)&&c.currency!=='GBP')return v/100;return null;}
function palette(c){return c.theme==='supplier'?(THEMES[c.supplier]||THEMES['Other / International']):c.theme==='custom'?[hex(c.accent,'#28e5ce'),hex(c.background,'#092e32')]:(Object.prototype.hasOwnProperty.call(PRESETS,c.theme)?PRESETS[c.theme].colors:PRESETS.teal.colors);}
const ICONS={history:'mdi:calendar-month',payment:'mdi:wallet-outline',graph:'mdi:chart-line',breakdown:'mdi:receipt-text-outline',budget:'mdi:target',tariff:'mdi:clock-outline',solar:'mdi:white-balance-sunny'};
class EnergyCard extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this._expanded={};this._chart=null;this._lastChart=0;this._busy=false;this._key='';}
 static getConfigElement(){return document.createElement(TAG+'-editor');}
 static getStubConfig(){return {type:'custom:'+TAG,setup_mode:'quick',theme:'supplier',rate_mode:'fixed',rate:27.1};}
 setConfig(config){const next=merge(config);const key=JSON.stringify(next);if(key!==this._key){this._config=next;this._key=key;this._expanded={};this._layoutKey=this._makeLayoutKey(next);this._restoreLayout();this._chart=null;this._lastChart=0;this._signature='';}this._render();}
 _makeLayoutKey(c){const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;const data=JSON.stringify(stable(c));let hash=2166136261;for(let i=0;i<data.length;i++){hash=Math.imul(hash^data.charCodeAt(i),16777619);}return 'live-energy-layout:v1:'+String(window.location?.pathname||'')+':'+(hash>>>0).toString(36);}
 _restoreLayout(){if(!this._config.remember_sections||this.preview)return;try{const saved=JSON.parse(window.localStorage.getItem(this._layoutKey)||'{}');if(!saved||typeof saved!=='object')return;for(const id in SECTIONS){if(this._config.sections[id]!=='hidden'&&typeof saved[id]==='boolean')this._expanded[id]=saved[id];}}catch{}}
 _saveLayout(){if(!this._config.remember_sections||this.preview)return;try{const layout={};for(const id in SECTIONS){if(this._config.sections[id]!=='hidden')layout[id]=this._open(id);}window.localStorage.setItem(this._layoutKey,JSON.stringify(layout));}catch{}}

 set hass(h){this._hass=h;this._render();}
 connectedCallback(){this._timer=setInterval(()=>this._render(),30000);this._render();}
 disconnectedCallback(){clearInterval(this._timer);}
 getCardSize(){return 5;}
 getGridOptions(){return {columns:12,rows:'auto',min_columns:6};}
 _open(id){return this._expanded[id]??this._config.sections[id]==='expanded';}
 _money(v){if(v===null||!Number.isFinite(v))return '—';try{return new Intl.NumberFormat(this._hass?.locale?.language||'en-GB',{style:'currency',currency:this._config.currency}).format(v);}catch{return this._config.currency+' '+v.toFixed(2);}}
 _minor(v,dec=1){return v===null?'—':Number(v).toFixed(dec)+(this._config.currency==='GBP'?'p':'¢');}
 _cost(id){return costEntity(this._hass,this._config[id],this._config);}
 _render(){
 const c=this._config,h=this._hass;if(!c||!h)return;
 const p=powerKW(h,c),t=tariff(h,c),cost=p===null||t.rate===null?null:p*t.rate;
 const [accent,bg]=palette(c),color=c.traffic_colors&&cost!==null?(cost<=25?'#4ade80':cost<=75?'#f6c453':'#f87171'):accent;
 const today=this._cost('today_cost_entity'),yesterday=this._cost('yesterday_cost_entity'),month=this._cost('month_cost_entity'),week=this._cost('week_cost_entity'),year=this._cost('year_cost_entity');
 const standing=num(c.standing_charge),dd=c.direct_debit_entity?this._cost('direct_debit_entity'):num(c.direct_debit),budget=num(c.budget),exportToday=this._cost('today_export_entity'),exportMonth=this._cost('month_export_entity'),usage=this._cost('today_usage_cost_entity'),day=nowParts(h),days=new Date(Date.UTC(day.year,day.month,0)).getUTCDate();
 const net=month===null||(c.payment_net_export&&exportMonth===null)?null:month-(c.payment_net_export?exportMonth:0);
 const projected=net===null||day.day<1?null:net/day.day*days,remaining=net===null||dd===null?null:dd-net,delta=projected===null||dd===null?null:dd-projected;
 const pct=(v,total)=>v===null||total===null||total<=0?null:v/total*100;
 const bar=(value,total)=>{const f=pct(value,total);return f===null?'':'<div class="bar"><span style="width:'+clamp(f,0,100)+'%;background:'+(f>100?'#f87171':accent)+'"></span></div>';};
 const tile=(label,v)=>'<div class="tile"><div class="muted">'+esc(label)+'</div><strong>'+esc(v)+'</strong></div>';
 const row=(label,value,cls='')=>'<div class="line"><span class="muted">'+esc(label)+'</span><strong class="'+cls+'">'+esc(value)+'</strong></div>';
 const result=(v,positive,negative)=>v===null?'—':this._money(Math.abs(v))+' '+(v>=0?positive:negative);
 const empty=txt=>'<div class="note">'+esc(txt)+'</div>';
 const section=(id,summary,body)=>{if(compact?(id!=='payment'||(!c.direct_debit_entity&&dd===null)):c.sections[id]==='hidden')return '';const open=this._open(id);return '<section><button class="section-head" data-section="'+id+'" aria-expanded="'+open+'"><ha-icon icon="'+ICONS[id]+'"></ha-icon><span>'+esc(SECTIONS[id])+'</span><small>'+esc(summary||'')+'</small><ha-icon icon="mdi:chevron-'+(open?'up':'down')+'"></ha-icon></button>'+(open?'<div class="section-body">'+body+'</div>':'')+'</section>';};
 const fr=cost===null?0:clamp(cost/Math.max(1,num(c.gauge_max)||200),0,1);
 const live=cost===null?'—':Math.abs(cost)>=100?this._money(cost/100)+'/hr':this._minor(cost,0)+'/hr';
 const until=t.until===undefined?'':Math.floor(t.until/60)+'h '+String(t.until%60).padStart(2,'0')+'m';
 const compact=c.setup_mode==='quick';
 const graph=compact?'':this._graphHTML();
 const body=
 section('history',week===null?'':this._money(week)+' this week','<div class="tiles two">'+tile('This week',this._money(week))+tile('This year',this._money(year))+'</div>'+((week===null||year===null)?empty('Select weekly and annual cost sensors in the editor.'):''))
 +section('payment',result(remaining,'remaining','over payment'),'<div class="tiles two">'+tile('Direct debit',this._money(dd))+tile(c.payment_net_export?'Net cost this month':'Cost this month',this._money(net))+'</div>'+bar(net,dd)+row('Projected month-end cost',this._money(projected))+row('Projected '+(delta!==null&&delta<0?'shortfall':'surplus'),delta===null?'—':this._money(Math.abs(delta)),delta===null?'':delta<0?'negative':'positive')+(num(c.payment_day)!==null?row('Payment day (monthly)',String(c.payment_day)):'')+empty('Payment comparison only, not your supplier account balance. Forecast uses calendar-month daily average. Electricity-only payment.'))
 +section('graph','',graph)
 +section('breakdown',today===null?'':this._money(today),row('Electricity usage',this._money(usage))+row('Daily standing charge',standing===null?'—':this._money(standing/100))+row('Recorded total today',this._money(today))+empty('Today’s total is read from its cost sensor; the standing charge is not added twice.'))
 +section('budget',pct(month,budget)===null?'':Math.round(pct(month,budget))+'% used',row('Monthly budget',this._money(budget))+bar(month,budget)+row('Remaining / over budget',result(month===null||budget===null?null:budget-month,'remaining','over budget')))
 +section('tariff',until,row('Current tariff',t.label)+row('Current rate',t.rate===null?'—':this._minor(t.rate)+'/kWh')+(c.rate_mode==='dual'?row('Off-peak period',c.offpeak_start+' – '+c.offpeak_end)+row(t.cheap?'Off-peak ends in':'Off-peak starts in',until||'—'):c.rate_mode==='sensor'?(c.next_rate_entity?row('Next rate',t.nextRate===null?'—':this._minor(t.nextRate,2)+'/kWh')+(t.nextTime?row('Next tariff change',t.nextTime):'')+(until?row('Rate changes in',until):empty('Waiting for a valid future rate start time.')):empty('Select an optional next-rate sensor to show the countdown.')):empty('Fixed rate · No scheduled change.')))
 +section('solar',exportToday===null?'':this._money(exportToday)+' earned','<div class="tiles two">'+tile('Export income today',this._money(exportToday))+tile('Net cost today',this._money(today===null||exportToday===null?null:today-exportToday))+tile('Export income month',this._money(exportMonth))+tile('Net cost month',this._money(month===null||exportMonth===null?null:month-exportMonth))+'</div>');
 const html='<ha-card style="--accent:'+accent+';--bg:'+bg+'"><div class="wrap"><header><ha-icon icon="mdi:lightning-bolt"></ha-icon><strong>'+esc(c.title)+'</strong><span class="status">'+(cost===null?'Not ready':'● Live')+'</span></header>'+(c.show_supplier?'<div class="supplier">'+esc(c.supplier==='Other / International'?(String(c.custom_supplier_name||'').trim()||c.supplier):c.supplier)+'</div>':'')+'<div class="hero"><svg viewBox="0 0 220 160" role="img" aria-label="'+esc(live)+'"><path d="'+arc(1)+'" fill="none" stroke="#ffffff20" stroke-width="13" stroke-linecap="round"/>'+(fr>0?'<path d="'+arc(fr)+'" fill="none" stroke="'+color+'" stroke-width="13" stroke-linecap="round"/>':'')+'<text x="110" y="65" class="glabel">COST RIGHT NOW</text><text x="110" y="102" class="gcost" style="font-size:'+(live.length>10?'25':'31')+'px">'+esc(live)+'</text><text x="110" y="130" class="gpower">'+(p===null?'—':p.toFixed(2)+' kW')+'</text></svg><div class="metrics">'+tile('Current tariff',t.rate===null?'—':this._minor(t.rate)+'/kWh')+tile('Current power',p===null?'—':p.toFixed(2)+' kW')+'<small>Standing charge '+(standing===null?'—':esc(this._money(standing/100)))+'/day</small></div></div>'+(cost===null?empty('Select a valid power sensor and tariff in the card editor. Unknown readings are not treated as zero.'):'')+((compact||c.show_summary)?'<div class="tiles">'+tile('Today',this._money(today))+tile('Yesterday',this._money(yesterday))+tile('This month',this._money(month))+'</div>':'')+(compact?'':'<div class="actions"><button data-action="show">Show all</button><button data-action="collapse">Collapse all</button></div>')+'<div class="sections">'+body+'</div></div></ha-card>';
 if(html!==this._signature){this._signature=html;this.shadowRoot.innerHTML='<style>'+CSS+'</style>'+html;this.shadowRoot.querySelectorAll('[data-section]').forEach(el=>el.addEventListener('click',()=>{const id=el.dataset.section;this._expanded[id]=!this._open(id);this._saveLayout();this._render();this.shadowRoot.querySelector('[data-section="'+id+'"]')?.focus({preventScroll:true});}));this.shadowRoot.querySelectorAll('[data-action]').forEach(el=>el.addEventListener('click',()=>{for(const id in SECTIONS)this._expanded[id]=el.dataset.action==='show';this._saveLayout();this._render();}));}
 if(!compact&&c.sections.graph!=='hidden'&&this._open('graph'))this._loadGraph();
 }
 _graphHTML(){if(!this._config.graph_entity)return '<div class="note">Select a recorded live cost-per-hour sensor to display the graph.</div>';if(!this._chart)return '<div class="note">Loading recorded history…</div>';if(this._chart.error)return '<div class="note">'+esc(this._chart.error)+'</div>';const points=this._chart.points;if(!points||points.length<2)return '<div class="note">Not enough recorded history today.</div>';const max=Math.max(1,...points.map(p=>p.v)),min=Math.min(0,...points.map(p=>p.v)),range=Math.max(1,max-min),start=this._chart.start,end=this._chart.end;const coords=points.map(p=>[30+268*clamp((p.t-start)/(end-start),0,1),82-70*(p.v-min)/range]);return '<svg class="chart" viewBox="0 0 310 107" role="img" aria-label="Recorded cost per hour today"><line x1="30" y1="82" x2="298" y2="82" stroke="#ffffff30"/><text x="1" y="15">'+esc(max.toFixed(1))+'</text><text x="1" y="84">'+esc(min.toFixed(1))+'</text><polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/><text x="30" y="100">00:00</text><text x="298" y="100" text-anchor="end">Now</text></svg><div class="note">Recorded cost per hour, in minor currency units. Not a forecast.</div>';}
 async _loadGraph(){const c=this._config,h=this._hass;if(!c.graph_entity||!h.callApi||this._busy||Date.now()-this._lastChart<300000)return;this._busy=true;this._lastChart=Date.now();const key=this._key;try{const end=Date.now();const local=nowParts(h);const start=end-local.minute*60000-(end%60000);const path='history/period/'+new Date(start).toISOString()+'?filter_entity_id='+encodeURIComponent(c.graph_entity)+'&end_time='+encodeURIComponent(new Date(end).toISOString())+'&minimal_response&no_attributes';const data=await h.callApi('GET',path);const points=(data?.[0]||[]).map(x=>({t:Date.parse(x.last_changed||x.last_updated),v:num(x.state)})).filter(x=>Number.isFinite(x.t)&&x.v!==null).map(x=>({...x,v:x.v*(c.graph_unit==='major'?100:1)}));if(this._key===key)this._chart={points,start,end};}catch{if(this._key===key)this._chart={error:'Recorded history could not be loaded.'};}finally{this._busy=false;this._render();}}
}
const CSS=`
:host{display:block;min-width:0;font-family:var(--primary-font-family,system-ui,sans-serif);color:white}*{box-sizing:border-box}ha-card{background:var(--bg);color:white;overflow:hidden;border:1px solid color-mix(in srgb,var(--accent) 28%,transparent);border-radius:18px;box-shadow:none}.wrap{padding:14px;display:flex;flex-direction:column;gap:12px}header{display:flex;align-items:center;gap:8px}header strong{font-size:17px;line-height:1.2;flex:1}ha-icon{color:var(--accent);--mdc-icon-size:18px;flex:none}.status{color:#86efac;border:1px solid #4ade8040;border-radius:20px;padding:3px 7px;font-size:11px;white-space:nowrap}.supplier{color:var(--accent);font-size:13px;font-weight:600}.hero{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:center;gap:8px}.hero svg{width:100%;display:block}svg text{text-anchor:middle;font-family:inherit}.glabel{fill:#ffffffa0;font-size:11px}.gcost{fill:white;font-weight:750}.gpower{fill:var(--accent);font-size:17px}.metrics{display:grid;gap:8px}.metrics .tile{padding:0;background:none;border:0}.metrics small,.muted,.note{color:#ffffffa8;font-size:11px;line-height:1.4}.tile{min-width:0;border:1px solid #ffffff20;background:#ffffff08;padding:8px;border-radius:9px}.tile strong{font-size:clamp(13px,4vw,19px);display:block;line-height:1.25;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.metrics .tile strong{font-size:17px}.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.tiles.two{grid-template-columns:repeat(2,minmax(0,1fr))}.actions{display:flex;justify-content:flex-end;gap:8px}.actions button{background:none;color:var(--accent);font-size:11px;padding:4px;border:0;cursor:pointer}.sections{display:grid;gap:5px}section{background:#ffffff08;border:1px solid #ffffff0b;border-radius:9px;min-width:0}.section-head{display:flex;align-items:center;gap:6px;width:100%;min-height:42px;background:none;border:0;padding:7px;color:white;text-align:left;cursor:pointer;font:inherit;font-size:12px}.section-head span{flex:1;min-width:0}.section-head small{font-size:10px;color:var(--accent);text-align:right;max-width:35%;overflow-wrap:anywhere}.section-body{padding:6px 10px 12px;display:grid;gap:9px}.line{display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:13px}.line strong{text-align:right}.bar{height:8px;border-radius:9px;overflow:hidden;background:#ffffff20}.bar span{display:block;height:100%;border-radius:9px}.positive{color:#4ade80}.negative{color:#f87171}.chart{width:100%;display:block}.chart text{text-anchor:start;font-size:9px;fill:#ffffff90}.chart text:last-child{text-anchor:end}button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}@media(max-width:360px){.wrap{padding:10px}.hero{gap:0}.section-head small{font-size:9px}.metrics .tile strong{font-size:14px}}`;
class EnergyEditor extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});}
 setConfig(config){
 this._rawConfig=config;this._view=config.setup_mode==='quick'?'quick':'advanced';
 const key=JSON.stringify(config);if(key===this._rawKey)return;this._rawKey=key;this._config=merge(config);this._render();}
 set hass(h){
  this._hass=h;
  const ids=Object.keys(h?.states||{}).join('|');
  if(ids!==this._ids){
   this._ids=ids;
   this.shadowRoot.querySelectorAll('.picker').forEach(box=>box.refresh?.());
  }
 }
 _render(){if(!this._config)return;const c=this._config;const open=new Set([...this.shadowRoot.querySelectorAll('details[open]')].map(x=>x.dataset.group));const initial=!this.shadowRoot.querySelector('details');
 const opt=(v,l,selected)=>'<option value="'+esc(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+esc(l)+'</option>';
 const select=(key,label,choices)=>'<label>'+esc(label)+'<select data-key="'+key+'">'+choices.map(([v,l])=>opt(v,l,c[key])).join('')+'</select></label>';
 const input=(key,label,type='text',extra='')=>'<label>'+esc(label)+'<input data-key="'+key+'" type="'+type+'" value="'+esc(c[key]??'')+'" '+extra+'></label>';
 const check=(key,label)=>'<label class="check"><input data-key="'+key+'" type="checkbox" '+(c[key]?'checked':'')+'> '+esc(label)+'</label>';
 const entity=(key,label,kind='all')=>
  '<div class="picker" data-kind="'+kind+'" data-entity-key="'+key+'"><label id="label-'+key+'">'+esc(label)+'</label>'+
  '<button type="button" class="entity-toggle" aria-labelledby="label-'+key+' selected-'+key+'" aria-expanded="false" aria-controls="panel-'+key+'"><span id="selected-'+key+'" class="entity-selected"></span><span aria-hidden="true">▾</span></button>'+
  '<div class="entity-panel" id="panel-'+key+'" hidden><input type="search" aria-label="Search '+esc(label)+'" placeholder="Search by name or entity ID" autocomplete="off" spellcheck="false">'+
  '<button type="button" class="entity-apply" disabled>Apply exact entity ID</button><div class="entity-results" role="group" aria-label="Matching entities"></div><div class="entity-count" aria-live="polite"></div>'+
  '<button type="button" class="entity-clear">Clear selection</button></div></div>';
 const group=(id,title,body)=>'<details data-group="'+id+'" '+(open.has(id)||(initial&&id==='basics')?'open':'')+'><summary>'+esc(title)+'</summary><div class="group">'+body+'</div></details>';
 const minor=c.currency==='GBP'?'p':'¢';
 const major={GBP:'£',EUR:'€'}[c.currency]||'$';
 const quick=()=>{
  const rate=c.rate_mode==='sensor'
   ?entity('rate_entity','Current tariff sensor')+select('rate_unit','What does the sensor report?',[
    ['major',major+' per kWh (e.g. 0.27)'],['minor',minor+' per kWh (e.g. 27)']])
   :input('rate',(c.rate_mode==='dual'?'Peak':'Fixed')+' rate ('+minor+'/kWh)','number','step="any"')
    +(c.rate_mode==='dual'?input('offpeak_rate','Off-peak rate ('+minor+'/kWh)','number','step="any"')+
     input('offpeak_start','Off-peak starts','time')+input('offpeak_end','Off-peak ends','time'):'');
  return '<div class="group simple"><b>1 · Your electricity supply</b>'+
   select('supplier','Energy supplier',Object.keys(THEMES).map(x=>[x,x]))+
   (c.supplier==='Other / International'?input('custom_supplier_name','Supplier name (optional)','text','maxlength="80"'):'')+
   select('currency','Currency',['GBP','EUR','USD','AUD','CAD','NZD'].map(x=>[x,x]))+
   '<b>2 · Live power</b>'+entity('power_entity','Power sensor (W or kW)','power')+
   '<small>Choose grid import for the cost of electricity you buy. A battery may bring this down to zero.</small>'+
   '<b>3 · Your tariff</b>'+select('rate_mode','Tariff type',[['fixed','Fixed rate'],['sensor','Live rate from a sensor'],['dual','Peak and off-peak']])+rate+
   input('standing_charge','Standing charge ('+minor+'/day)','number','min="0" step="any"')+
   '<b>4 · Cost totals (optional)</b>'+
   entity('today_cost_entity','Today')+entity('yesterday_cost_entity','Yesterday')+
   entity('month_cost_entity','This month')+
   '<small>Choose totals in '+esc(c.currency)+'. Missing totals show a dash.</small>'+
   '<b>5 · Monthly payment overview</b>'+
   (c.direct_debit_entity?entity('direct_debit_entity','Direct Debit sensor'):input('direct_debit','Monthly Direct Debit ('+major+', optional)','number','min="0" step="0.01"'))+
   '<small>Enter your monthly payment to show the overview. Select This month above for a cost comparison.</small></div>';
 };
 const tabs=['quick','advanced'].map(v=>'<button type="button" data-view="'+v+'" aria-pressed="'+(this._view===v)+'">'+(v==='quick'?'Quick Setup':'Advanced Setup')+'</button>').join('');
 const groups=group('basics','Live power and appearance',input('title','Card title')+select('supplier','Energy supplier',Object.keys(THEMES).map(s=>[s,s]))+(c.supplier==='Other / International'?input('custom_supplier_name','Custom supplier name','text','maxlength="80" placeholder="e.g. Aussie Power Inc"'):'')+select('theme','Colour theme',[['supplier','Automatic supplier colours'],...Object.entries(PRESETS).map(([key,preset])=>[key,preset.label]),['custom','Custom colours']])+(c.theme==='custom'?input('accent','Accent (hex)','color')+input('background','Background (hex)','color'):'')+select('currency','Currency',['GBP','EUR','USD','AUD','CAD','NZD'].map(x=>[x,x]))+entity('power_entity','Live electricity power sensor','power')+select('power_unit','Power unit',[['auto','Detect sensor unit'],['w','Watts'],['kw','Kilowatts'],['mw','Megawatts']])+select('power_direction','Grid import sign',[['positive','Positive values = import'],['negative','Negative values = import']])+input('gauge_max','Gauge maximum (minor units/hr)','number','min="1" step="1"')+check('traffic_colors','Traffic-light gauge colours')+check('show_supplier','Show supplier')+check('show_summary','Show today / yesterday / month')+check('remember_sections','Remember expanded sections after refresh'))
 +group('tariff','Tariff and standing charge',select('rate_mode','Tariff type',[['fixed','Manual fixed rate'],['dual','Manual peak/off-peak'],['sensor','Automatic tariff sensor']])+(c.rate_mode==='sensor'?entity('rate_entity','Current tariff sensor')+select('rate_unit','Rate sensor units',[['major','Major currency per kWh (e.g. £0.27)'],['minor','Minor currency per kWh (e.g. 27p)']])+entity('next_rate_entity','Optional next tariff rate sensor (same units)')+(c.next_rate_entity?input('next_rate_start_attribute','Next-rate start attribute (default: start)')+entity('next_rate_time_entity','Optional separate next-change timestamp sensor'):''):input('rate','Fixed / peak rate (minor units/kWh)','number','step="0.001"')+(c.rate_mode==='dual'?input('offpeak_rate','Off-peak rate (minor units/kWh)','number','step="0.001"')+input('offpeak_start','Off-peak starts','time')+input('offpeak_end','Off-peak ends','time'):''))+input('standing_charge','Daily standing charge (minor units)','number','min="0" step="0.01"'))
 +group('costs','Recorded costs and graph',entity('today_cost_entity','Today total cost (including standing charge if applicable)')+entity('yesterday_cost_entity','Yesterday total cost')+entity('week_cost_entity','Current week total cost')+entity('month_cost_entity','Current month total cost')+entity('year_cost_entity','Current year total cost')+entity('today_usage_cost_entity','Today electricity usage cost (excluding standing charge)')+entity('graph_entity','Recorded live cost/hour sensor')+select('graph_unit','Graph sensor currency units',[['minor','Minor currency per hour'],['major','Major currency per hour']]))
 +group('money','Payments, budget and solar',input('direct_debit','Direct debit amount (major currency)','number','min="0" step="0.01"')+entity('direct_debit_entity','Optional direct debit sensor (overrides amount)')+select('payment_day','Monthly payment day',[['','Not set'],...Array.from({length:31},(_,i)=>[i+1,String(i+1)])])+input('budget','Monthly budget (major currency)','number','min="0" step="0.01"')+entity('today_export_entity','Today export income')+entity('month_export_entity','Current month export income')+check('payment_net_export','Subtract export from payment comparison'))
 +group('sections','Visible sections',Object.entries(SECTIONS).map(([id,label])=>'<label>'+esc(label)+'<select data-section="'+id+'">'+[['collapsed','Collapsed'],['expanded','Expanded'],['hidden','Hidden']].map(([v,l])=>opt(v,l,c.sections[id])).join('')+'</select></label>').join(''));
 this.shadowRoot.innerHTML='<style>:host{display:block;color:var(--primary-text-color)}details{border:1px solid var(--divider-color,#8885);border-radius:8px;margin:8px 0}summary{cursor:pointer;font-weight:600;padding:12px}.picker{display:grid;gap:4px;min-width:0}.group{grid-template-columns:minmax(0,1fr);padding:4px 12px 12px;display:grid;gap:10px}label{display:grid;gap:4px;font-size:13px}input,select{display:block;width:100%;box-sizing:border-box;min-width:0;padding:9px;border:1px solid var(--divider-color,#8885);border-radius:6px;background:var(--card-background-color,var(--primary-background-color));color:var(--primary-text-color);font:inherit}.entity-toggle,.entity-option,.entity-clear,.entity-apply{font:inherit;color:var(--primary-text-color);background:var(--card-background-color,var(--primary-background-color));border:1px solid var(--divider-color,#8885);border-radius:6px;padding:9px;min-height:40px;text-align:left;cursor:pointer;overflow-wrap:anywhere}.entity-toggle{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px}.entity-panel{display:grid;gap:6px}.entity-panel[hidden]{display:none}.entity-results{display:grid;gap:4px;max-height:240px;overflow:auto;overscroll-behavior:contain}.entity-option[aria-pressed="true"]{border-color:var(--primary-color);color:var(--primary-color)}.entity-option small{display:block;color:var(--secondary-text-color);font-size:11px}.entity-count{font-size:12px;color:var(--secondary-text-color)}.entity-toggle:focus-visible,.entity-option:focus-visible,.entity-clear:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px}.check{display:flex;align-items:center;gap:8px}.check input{width:auto}.note{font-size:12px;color:var(--secondary-text-color);padding:8px 0}.modes{display:flex;gap:4px;margin:8px 0}.modes button{flex:1;padding:10px 4px;border:1px solid var(--divider-color,#8885);border-radius:8px;background:transparent;color:inherit;cursor:pointer;font:inherit;font-size:14px}.modes button[aria-pressed=true]{background:var(--primary-color,#067099);color:var(--text-primary-color,white);font-weight:bold}.simple b{margin-top:10px}.simple small{color:var(--secondary-text-color);line-height:1.4}</style><div class="note">Live Home Energy Cost v'+VERSION+'</div><div class="modes">'+tabs+'</div>'+(this._view==='quick'?quick():groups);
 this.shadowRoot.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>{
  if(btn.dataset.view===this._view)return;
  this._view=btn.dataset.view;
  this._applyChange('setup_mode',this._view);
  this._render();
  this.shadowRoot.querySelector('[aria-pressed="true"][data-view]').focus();
 });
 this.shadowRoot.querySelectorAll('.picker').forEach(box=>{
  const key=box.dataset.entityKey, search=box.querySelector('input'), toggle=box.querySelector('.entity-toggle'),
   panel=box.querySelector('.entity-panel'), selected=box.querySelector('.entity-selected'),
   results=box.querySelector('.entity-results'), count=box.querySelector('.entity-count'), clear=box.querySelector('.entity-clear');
  const apply=box.querySelector('.entity-apply');
  const exactID=()=>{const query=search.value.trim().toLowerCase();return Object.keys(this._hass?.states||{}).find(id=>id.toLowerCase()===query&&/^(sensor|input_number|number)\./.test(id)&&(box.dataset.kind!=='power'||this._hass.states[id]?.attributes?.device_class==='power'||/^(w|kw|mw)$/i.test(String(this._hass.states[id]?.attributes?.unit_of_measurement||'').trim())));};
  const refresh=()=>{
   const current=this._config[key]||'', states=this._hass?.states||{};
   const currentState=states[current], currentName=currentState?.attributes?.friendly_name;
   selected.textContent=current?[currentName&&currentName!==current?currentName:null,current,currentState?.attributes?.unit_of_measurement,!currentState||currentState.state==='unavailable'?'Unavailable':currentState.state==='unknown'?'Unknown':null].filter(Boolean).join(' — '):'Not selected';
   clear.disabled=!current;
   if(panel.hidden)return;
   apply.disabled=!exactID();
   const query=search.value.trim().toLowerCase(), terms=query.split(/\s+/).filter(Boolean), rows=[];
   for(const id of new Set([...Object.keys(states),...(current?[current]:[])])){
    const state=states[id], a=state?.attributes||{}, unit=String(a.unit_of_measurement||'').trim();
    if(id!==current){
     if(!/^(sensor|input_number|number)\./.test(id))continue;
     if(box.dataset.kind==='power'&&a.device_class!=='power'&&!/^(w|kw|mw)$/i.test(unit))continue;
    }
    const status=!state||state.state==='unavailable'?'Unavailable':state.state==='unknown'?'Unknown':'';
    const direction=a.is_export===true?'Export':a.is_export===false?'Import':'';
    const name=String(a.friendly_name||id);
    const detail=[id,unit,status,direction].filter(Boolean).join(' — ');
    if(id===current||terms.every(t=>(name+' '+detail).toLowerCase().includes(t)))rows.push({id,name,detail,status});
   }
   rows.sort((a,b)=>Number(b.id.toLowerCase()===query)-Number(a.id.toLowerCase()===query)||Number(b.id===current)-Number(a.id===current)||Number(!!a.status)-Number(!!b.status)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
   const limit=60;
   results.innerHTML=rows.slice(0,limit).map(r=>'<button type="button" class="entity-option" data-entity="'+esc(r.id)+'" aria-pressed="'+(r.id===current)+'">'+esc(r.name)+'<small>'+esc(r.detail)+'</small></button>').join('');
   count.textContent=rows.length>limit?'Showing '+limit+' of '+rows.length+' entities. Search to narrow the list.':rows.length?rows.length+' matching '+(rows.length===1?'entity':'entities'):'No matching entities';
  };
  const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');search.value='';apply.disabled=true;};
  const choose=id=>{
   close();
   if(!this._applyChange(key,id))return;
   if(key==='next_rate_entity'||key==='direct_debit_entity')this._render();else{refresh();toggle.focus();}
  };
  box.refresh=refresh;
  toggle.addEventListener('click',event=>{
   event.stopPropagation();
   if(!panel.hidden){close();return;}
   this.shadowRoot.querySelectorAll('.picker').forEach(other=>{
    if(other===box)return;
    other.querySelector('.entity-panel').hidden=true;
    other.querySelector('.entity-toggle').setAttribute('aria-expanded','false');
    other.querySelector('input').value='';
   });
   panel.hidden=false;toggle.setAttribute('aria-expanded','true');refresh();search.focus();
  });
  search.addEventListener('input',event=>{event.stopPropagation();refresh();});
  search.addEventListener('change',event=>event.stopPropagation());
  search.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.stopPropagation();close();toggle.focus();}
   if(event.key==='Enter'){event.preventDefault();event.stopPropagation();const id=exactID();if(id)choose(id);}
  });
  apply.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();const id=exactID();if(id)choose(id);});
  results.addEventListener('click',event=>{const option=event.target.closest('button[data-entity]');if(option){event.preventDefault();event.stopPropagation();choose(option.dataset.entity);}});
  clear.addEventListener('click',event=>{event.stopPropagation();choose('');});
  refresh();
 });
 this.shadowRoot.querySelectorAll('[data-key],[data-section]').forEach(el=>el.addEventListener('change',event=>{
  event.stopPropagation();
  const key=el.dataset.key,value=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?undefined:Number(el.value)):el.value;
  if(!this._applyChange(key,value,el.dataset.section))return;
  if((key==='currency'&&this._view==='quick')||['rate_mode','theme','supplier'].includes(key))this._render();
 }));
 }
 _applyChange(key,value,section){
  const next={...this._rawConfig};
  if(section){next.sections={...next.sections};if(next.sections[section]===value)return false;next.sections[section]=value;}
  else if(value===undefined||value===''){if(!(key in next))return false;delete next[key];}
  else{if(next[key]===value)return false;next[key]=value;}
  this._rawConfig=next;this._config=merge(next);this._rawKey=JSON.stringify(next);
  this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));
  return true;
 }
}
if(!customElements.get(TAG))customElements.define(TAG,EnergyCard);
if(!customElements.get(TAG+'-editor'))customElements.define(TAG+'-editor',EnergyEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(x=>x.type===TAG))window.customCards.push({type:TAG,name:'Live Home Energy Cost',description:'Live cost gauge, tariff, payment overview and configurable energy sections',preview:true});
})();



