/* ================================================================
   ENTITY PAGE prototype — app layer (Devices, baseline = platform as of 27.11.2026)
   The kit (platform CSS, HELPERS, INSPECTORS, v5 upgrade, dock, navigation) comes from
   edge-management-ui/index.html; tools/build.py splices it around this file.
   ================================================================ */
(function(){
"use strict";
/* @@HELPERS@@ */

/* ================================================================
   DATA (demo: names / profiles from thingsboard.cloud, the rest invented)
   ================================================================ */
var DEVICES=[
 {id:"11ac4700-e383-11f1-ab8f-09854acec19a",n:"smart-home-energy-hub-002",p:"Smart Home Energy Hub",c:"2026-11-18 21:05:50",st:0,gr:[],gw:0,fw:"",sw:"",kind:"energy"},
 {id:"8d2f3b10-b1e4-11f1-9a4b-5d2c1e0f7a31",n:"Thermostat T-101",p:"Smart Thermostats",lbl:"Office 101",c:"2026-11-12 09:14:03",st:1,cust:"My New Customer",gr:["Office"],gw:0,fw:"thermostat-fw 2.1.0",sw:"",kind:"thermo"},
 {id:"6c41e2a0-a9f2-11f1-8b3b-037118875eb0",n:"AM308 Room 101",p:"AM308",lbl:"Room 101",c:"2026-10-30 16:22:41",st:1,cust:"My New Customer",gr:["Office","LoRaWAN"],gw:0,fw:"",sw:"",kind:"air"},
 {id:"4f0e9c70-9a01-11f1-a40e-2ba7ae4918b3",n:"CO2 Display Lite 01",p:"CO2 Display Lite Temperature and Humidity Sensor",lbl:"Meeting room",c:"2026-10-02 11:08:19",st:1,gr:["Office"],gw:0,fw:"",sw:"",kind:"air"},
 {id:"2b7d5e80-8fd3-11f1-b480-1301d0f2616d",n:"Gateway GW-01",p:"default",lbl:"Floor 1",c:"2026-09-21 08:47:55",st:1,gr:["Gateways"],gw:1,fw:"",sw:"gw-agent 3.6.2",kind:"gw"},
 {id:"11ac4700-e383-11f1-ab8f-09854acec19b",n:"smart-home-energy-hub-001",p:"Smart Home Energy Hub",c:"2026-07-29 13:04:40",st:0,gr:[],gw:0,fw:"",sw:"",kind:"energy"},
 {id:"06ad6380-89d2-11f1-a3bc-95bc3f4b3917",n:"refrigerated-delivery-truck-002",p:"Refrigerated Delivery Truck",c:"2026-07-27 18:44:17",st:0,gr:[],gw:0,fw:"",sw:"",kind:"truck"},
 {id:"06ad6380-89d2-11f1-a3bc-95bc3f4b3916",n:"refrigerated-delivery-truck-001",p:"Refrigerated Delivery Truck",c:"2026-07-27 18:43:59",st:0,gr:[],gw:0,fw:"",sw:"",kind:"truck"}
];
var TABS=["Details","Attributes","Latest telemetry","Calculated fields","Alarm rules","Alarms","Events","Relations","Audit logs","Version control"];

/* ================================================================
   STATE
   ================================================================ */
var KEY="entity-page-proto-v1";
var DEF={screen:"panel",dev:null,tab:0,edit:"0",insp:"",fold:0,size:"full"};
function clone(o){return JSON.parse(JSON.stringify(o))}
function load(){try{var j=JSON.parse(localStorage.getItem(KEY)||"null");if(j)return Object.assign(clone(DEF),j)}catch(e){}return clone(DEF)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var S=load();
/* every load opens on the entity: side panel of the first device, Details tab, view mode */
S.screen="panel";S.dev=DEVICES[0].id;S.tab=0;S.edit="0";
window.egS=function(){return S};window.egSave=save;
function dev(){return DEVICES.filter(function(d){return d.id===S.dev})[0]||DEVICES[0]}

/* ================================================================
   LIST — platform Devices table (devices-table-config.resolver.ts)
   ================================================================ */
function chipsCell(a){return a.map(function(g){return '<span class="eg-chip">'+g+'</span>'}).join(" ")}
var CB='<mat-checkbox class="mat-mdc-checkbox"><div class="mdc-checkbox"><div class="mdc-checkbox__background"></div></div></mat-checkbox>';
function renderList(){
  var cols=[["select",""],["created","Created time",1],["name","Name"],["profile","Device profile"],["label","Label"],["state","State"],["customer","Customer name"],["groups","Groups"],["gateway","Is gateway"],["actions",""]];
  var head='<mat-header-row class="mat-mdc-header-row mdc-data-table__header-row mat-row-select">'+cols.map(function(c){
    if(c[0]==="select")return '<mat-header-cell class="mat-mdc-header-cell mdc-data-table__header-cell mat-column-select">'+CB+'</mat-header-cell>';
    if(c[0]==="actions")return '<mat-header-cell class="mat-mdc-header-cell mdc-data-table__header-cell mat-column-actions"></mat-header-cell>';
    return '<mat-header-cell class="mat-mdc-header-cell mdc-data-table__header-cell mat-column-'+c[0]+'"><div class="mat-sort-header-container'+(c[2]?' sorted':'')+'"><div class="mat-sort-header-content">'+c[1]+'</div><div class="mat-sort-header-arrow">'+(c[2]?mi("arrow_downward","ep-sortic"):'')+'</div></div></mat-header-cell>'}).join("")+'</mat-header-row>';
  var q=(window.__epQ||"").toLowerCase();
  var list=DEVICES.filter(function(d){return !q||d.n.toLowerCase().indexOf(q)>=0});
  function cell(k,h){return '<mat-cell class="mat-mdc-cell mdc-data-table__cell mat-column-'+k+'">'+h+'</mat-cell>'}
  var rows=list.map(function(d){
    return '<mat-row class="mat-mdc-row mdc-data-table__row" data-dev="'+d.id+'">'+
      cell("select",CB)+cell("created",d.c)+cell("name",'<span class="ep-nm">'+d.n+'</span>')+cell("profile",d.p)+cell("label",d.lbl||"")+
      cell("state",tbStatus(d.st?"ok":"off",d.st?"Active":"Inactive"))+cell("customer",d.cust||"")+cell("groups",chipsCell(d.gr))+
      cell("gateway",mi(d.gw?"check_box":"check_box_outline_blank","ep-gwic"))+
      cell("actions",'<div class="ep-racts">'+ibtn("security","Manage credentials")+'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Generate dashboard with AI">'+SPARK+'</button>'+ibtn("delete","Delete device")+'</div>')+
    '</mat-row>'}).join("");
  $("#egTable").innerHTML='<div class="eg-tbl fixed ep-tbl">'+head+rows+'</div>';
  var rng=$("#epRange");if(rng)rng.textContent="1 – "+list.length+" of "+list.length;
}
var SPARK='<mat-icon class="mat-icon notranslate mat-icon-no-color ep-spark"><svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%" aria-hidden="true"><path d="M19,1L17.74,3.75L15,5L17.74,6.26L19,9L20.25,6.26L23,5L20.25,3.75M9,4L6.5,9.5L1,12L6.5,14.5L9,20L11.5,14.5L17,12L11.5,9.5M19,15L17.74,17.74L15,19L17.74,20.25L19,23L20.25,20.25L23,19L20.25,17.74"/></svg></mat-icon>';

/* ================================================================
   ENTITY DETAILS — one renderer for the side panel and the details page
   (tb-entity-details-panel: header, tabs, then per tab: actions + form / table)
   ================================================================ */
function fld(l,v,opt){opt=opt||{};
  if(S.edit==="1"&&!opt.ro)return '<div class="eg-ofield eg-ofin"><label'+(v?'':' class="ph"')+'>'+l+'</label><input class="v" value="'+(opt.raw||v||"").replace(/"/g,"&quot;")+'" placeholder="'+(v?'':l.replace(/\*$/,""))+'"></div>'+(opt.hint?'<div class="ep-hint">'+opt.hint+'</div>':'');
  return v?'<div class="eg-ofield"><label>'+l+'</label><div class="v">'+v+'</div></div>':'<div class="eg-ofield"><div class="v">'+l.replace(/\*$/,"")+'</div></div>'}
function sw(l,on){var dis=S.edit!=="1";
  return '<div class="ep-switch'+(dis?' dis':'')+'"><mat-slide-toggle class="mat-mdc-slide-toggle mat-primary'+(dis?' mat-disabled':'')+'"><div class="mdc-form-field mat-internal-form-field"><button class="mdc-switch '+(on?'mdc-switch--selected mdc-switch--checked':'mdc-switch--unselected')+(dis?' mdc-switch--disabled':'')+'" role="switch" type="button" aria-checked="'+(on?'true':'false')+'"'+(dis?' disabled':'')+'><span class="mdc-switch__track"></span><span class="mdc-switch__handle-track"><span class="mdc-switch__handle"><span class="mdc-switch__shadow"><span class="mdc-elevation-overlay"></span></span><span class="mdc-switch__ripple"></span><span class="mdc-switch__icons"><svg class="mdc-switch__icon mdc-switch__icon--on" viewBox="0 0 24 24"><path d="M19.69,5.23L8.96,15.96l-4.23-4.23L2.96,13.5l6,6L21.46,7L19.69,5.23z"></path></svg><svg class="mdc-switch__icon mdc-switch__icon--off" viewBox="0 0 24 24"><path d="M20 13H4v-2h16v2z"></path></svg></span></span></span></button><label class="mdc-label">'+l+'</label></div></mat-slide-toggle></div>'}
function abtn(label,cls,icon){return '<button class="mdc-button mdc-button--outlined ep-abtn'+(cls?' '+cls:'')+'">'+(icon||'')+'<span class="mdc-button__label">'+label+'</span></button>'}
function detailsBody(d,page){
  var acts=(page?'':abtn("Open details page","","",""))+abtn("Manage credentials")+abtn("Manage owner and groups")+abtn("Check connectivity")+abtn("Delete device","ep-del");
  var acts2=abtn("Generate dashboard with AI","ep-ai",SPARK)+'<button class="mdc-button mdc-button--outlined eg-copybtn ep-copy">'+mi("content_copy")+'<span class="mdc-button__label">Copy device Id</span></button>'+'<button class="mdc-button mdc-button--outlined eg-copybtn ep-copy">'+mi("content_copy")+'<span class="mdc-button__label">Copy access token</span></button>';
  var E=S.edit==="1";
  var form=fld("Name*",d.n,{raw:d.n})+
    (E?'<div class="eg-ofield eg-ofin ep-ac"><label>Device profile*</label><input class="v" value="'+d.p+'"><span class="ep-acbtns">'+mi("close")+mi("edit")+'</span></div>'
      :'<div class="eg-ofield"><label>Device profile*</label><div class="v"><a class="ep-link">'+d.p+'</a></div></div>')+
    fld("Label",d.lbl)+
    fld("Assigned firmware",d.fw,{hint:"Choose firmware that will be distributed to the devices"})+
    fld("Assigned software",d.sw,{hint:"Choose software that will be distributed to the devices"})+
    sw("Is gateway",d.gw)+
    (d.gw?sw("Overwrite activity time for connected device",0):"")+
    fld("Description",d.desc);
  return (E?'':'<div class="ep-acts">'+acts+'</div><div class="ep-acts">'+acts2+'</div>')+'<div class="ep-form">'+form+'</div>'}

/* ---- the other tabs: demo tables in the platform's entity-table look (kit: eg-td*) ---- */
function tabDemo(name,d){
  var ib=function(ic,t){return ibtn(ic,t)};
  var sel=function(lbl,val){return '<label class="eg-tdsel"><span class="l">'+lbl+'</span><span class="v">'+val+'</span>'+mi("arrow_drop_down")+'</label>'};
  var chip=function(t,c){return '<span class="eg-tdchip eg-td-'+c+'">'+t+'</span>'};
  var tm=function(m){var x=new Date(2026,10,27,10,32-m);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")+" "+String(x.getHours()).padStart(2,"0")+":"+String(x.getMinutes()).padStart(2,"0")+":"+String((m*17)%60).padStart(2,"0")};
  var frame=function(title,tools,cols,rows,empty){
    return '<div class="eg-tdframe"><div class="eg-tdhead"><label class="eg-search eg-tsearch eg-tdsearch">'+mi("search")+'<input placeholder="Search '+title.toLowerCase()+'"></label><span class="flex-1"></span>'+tools+'</div>'+
      (rows.length?'<div class="eg-tdtbl"><table><thead><tr><th class="eg-tdcb"><span class="eg-tdbox"></span></th>'+cols.map(function(c){return '<th>'+c+'</th>'}).join("")+'<th></th></tr></thead><tbody>'+
      rows.map(function(r){return '<tr><td class="eg-tdcb"><span class="eg-tdbox"></span></td>'+r.map(function(c){return '<td>'+c+'</td>'}).join("")+'<td class="eg-tdact">'+ib("more_vert","More")+'</td></tr>'}).join("")+'</tbody></table></div>'
      :'<div class="eg-tdempty">'+empty+'</div>')+
      '<div class="eg-tdfoot">'+(rows.length?'1 – '+rows.length+' of '+rows.length:'0 of 0')+'</div></div>'};
  var std=ib("refresh","Refresh"),act=!!d.st,T=name.toLowerCase();
  var TEL={energy:[["power","2.41 kW"],["voltage","229.8 V"],["current","10.5 A"],["energyToday","18.6 kWh"],["batterySoc","74 %"]],
    thermo:[["temperature","22.4"],["targetTemperature","22"],["humidity","41"],["mode","heat"]],
    air:[["co2","612"],["temperature","23.1"],["humidity","38"],["tvoc","118"],["pm2_5","7"]],
    gw:[["connectedDevices","14"],["msgCount","3,482"],["cpuUsage","23 %"],["memoryUsage","41 %"]],
    truck:[["latitude","50.4501"],["longitude","30.5234"],["cargoTemperature","-18.2"],["doorOpen","false"],["speed","62"]]}[d.kind]||[];
  if(T==="attributes")return frame("Attributes",sel("Attributes scope","Server attributes")+ib("add","Add attribute")+ib("search","Search")+std,["Last update time","Key","Value"],[
    [tm(1),"active",String(act)],[tm(2),"lastActivityTime",act?"1795767720000":"1795501920000"],[tm(64),"lastConnectTime",act?"1795763880000":"1795498200000"],[tm(65),"lastDisconnectTime","1795501980000"],[tm(4320),"inactivityAlarmTime","1795501980000"]]);
  if(T==="latest telemetry")return frame("Latest telemetry",ib("add","Add telemetry")+ib("search","Search")+std,["Last update time","Key","Value"],act?TEL.map(function(k,i){return [tm(1+i),k[0],k[1]]}):[],"No telemetry yet");
  if(T==="calculated fields")return frame("Calculated fields",ib("add","Add calculated field")+ib("file_upload","Import")+ib("search","Search")+std,["Created time","Title","Type","Expression"],d.kind==="air"?[[tm(9000),"Comfort index","Script",'<span class="eg-tdmono">return {comfort: …}</span>']]:[],"No calculated fields");
  if(T==="alarm rules")return frame("Alarm rules",ib("add","Add alarm rule")+ib("search","Search")+std,["Created time","Alarm type","Severity","Condition"],d.kind==="energy"||d.kind==="truck"?[[tm(12000),d.kind==="truck"?"Cargo temperature high":"Power overload",chip("Critical","critical"),d.kind==="truck"?"cargoTemperature > -15":"power > 5 kW"]]:[],"No alarm rules");
  if(T==="alarms"){var AL=[];if(!act)AL.push([tm(720),d.n,"Device inactive",chip("Warning","warning"),"Active Unacknowledged","Unassigned"]);
    if(d.kind==="energy")AL.push([tm(2880),d.n,"Power overload",chip("Critical","critical"),"Cleared Acknowledged","Tenant admin"]);
    return frame("Alarms",sel("Status","Any")+ib("filter_list","Filter")+ib("search","Search")+std,["Created time","Originator","Type","Severity","Status","Assignee"],AL,"No alarms found")}
  if(T==="events")return frame("Events",sel("Event type","Lifecycle event")+ib("search","Search")+std,["Event time","Server","Event","Status","Error"],[
    [tm(64),"tb-core-0","CONNECTED",chip("Success","ok"),""],[tm(65),"tb-core-0","DISCONNECTED",chip("Success","ok"),""],[tm(1450),"tb-core-1","CONNECTED",chip("Success","ok"),""],[tm(10080),"tb-core-0","STARTED",chip("Success","ok"),""]]);
  if(T==="relations")return frame("Relations",sel("Direction","From")+ib("add","Add relation")+ib("search","Search")+std,["Type","To entity type","To entity name"],d.gw?[["Created","Device","Thermostat T-101"],["Created","Device","AM308 Room 101"]]:[],"No relations");
  if(T==="audit logs")return frame("Audit logs",ib("search","Search")+std,["Timestamp","Entity type","Entity name","User","Type","Status"],[
    [tm(12),"Device",d.n,"tenant@thingsboard.org","Updated",chip("Success","ok")],[tm(2880),"Device",d.n,"tenant@thingsboard.org","Credentials updated",chip("Success","ok")],[tm(10080),"Device",d.n,"tenant@thingsboard.org","Added",chip("Success","ok")]]);
  if(T==="version control")return '<div class="eg-tdframe ep-vc"><div class="eg-tdempty"><b>Version control is not configured</b><span>Set up a Git repository in Settings → Repository to export this entity.</span></div></div>';
  return ""}

function tabsNav(cls){return '<div class="eg-tabsbar"><button class="eg-tabarrow" data-tarr="-1" tabindex="-1">'+mi("chevron_left")+'</button><nav class="'+cls+'">'+TABS.map(function(t,i){return '<a data-tab="'+i+'"'+(i===S.tab?' class="active"':'')+'>'+t+'</a>'}).join("")+'</nav><button class="eg-tabarrow" data-tarr="1" tabindex="-1">'+mi("chevron_right")+'</button></div>'}
function headBtns(){
  if(S.edit==="1")return '<button class="ep-fab ep-fab-ok is-disabled" title="Apply changes" data-ep="apply">'+mi("done")+'</button><button class="ep-fab" title="Decline changes" data-ep="decline">'+mi("close")+'</button>';
  return '<button class="tb-help-btn" title="Go to help page">'+mi("help")+'</button>'}
function bodyHtml(d,page){return S.tab===0||S.edit==="1"?detailsBody(d,page):'<div class="ep-tabbody">'+tabDemo(TABS[S.tab],d)+'</div>'}

function renderDrawer(d){var dr=$("#egDrawer");
  dr.innerHTML='<header class="tb-details-header"><div class="tb-details-titles"><span class="tb-details-title">'+d.n+'</span><span class="tb-details-sub">Device details</span></div><span class="flex-1"></span>'+headBtns()+
    (S.edit==="1"?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Close" data-ep="close">'+mi("close")+'</button><button class="ep-fab ep-fab-edit" title="Edit device" data-ep="edit">'+mi("edit")+'</button>')+'</header>'+
    (S.edit==="1"?'':tabsNav("tb-details-tabs"))+
    '<div class="tb-details-body ep-body">'+bodyHtml(d,false)+'</div>';
  dr.classList.toggle("ep-editing",S.edit==="1")}
function renderPage(d){var p=$("#epPage");
  p.innerHTML='<header class="tb-page-head"><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Back" data-ep="back">'+mi("arrow_back")+'</button><div class="tb-page-titles"><div class="ep-ttl"><h2 class="tb-page-h2">'+d.n+'</h2>'+(S.edit==="1"?'':'<button class="tb-help-btn ep-help-inline" title="Go to help page">'+mi("help")+'</button>')+'</div><span class="tb-page-sub">Device details</span></div><span class="flex-1"></span>'+
    (S.edit==="1"?headBtns():'<button class="ep-fab ep-fab-edit" title="Edit device" data-ep="edit">'+mi("edit")+'</button>')+'</header>'+
    (S.edit==="1"?'':tabsNav("tb-page-tabs"))+
    '<div class="tb-page-body ep-body">'+bodyHtml(d,true)+'</div>';
  $(".eg-pagecard").classList.toggle("ep-editing",S.edit==="1")}

/* ================================================================
   ROUTING
   ================================================================ */
function crumbs(d){var t=$("#egTitle");
  t.innerHTML=S.screen==="page"?'<span class="ep-crumb" data-ep="back">Devices</span><span class="ep-csep">›</span><span class="ep-crumb" data-ep="back">All</span><span class="ep-csep">›</span><span>'+d.n+'</span>':'Devices<span class="ep-csep">›</span>All'}
function show(){
  if(!S.dev)S.dev=DEVICES[0].id;
  var d=dev(),pg=S.screen==="page";
  $$(".eg-screen").forEach(function(s){s.classList.toggle("on",s.getAttribute("data-eg")===(pg?"page":"list"))});
  $(".tb-main").setAttribute("data-screen",pg?"page":"list");
  $("nav.tb-router-tabs").style.display=pg?"none":"";
  crumbs(d);renderList();
  var dr=$("#egDrawer");
  if(S.screen==="panel"){renderDrawer(d);requestAnimationFrame(function(){dr.classList.add("open")});var r=$('mat-row[data-dev="'+d.id+'"]');if(r)r.classList.add("selected")}
  else{dr.classList.remove("open")}
  if(pg)renderPage(d);
  renderControls();setTimeout(syncArrows,30)}
function go(sc){S.screen=sc;if(sc!=="panel"&&sc!=="page")S.edit="0";save();show()}
window.epGoList=function(){S.edit="0";go("list")};

/* tab strip arrows (mat-tab-header pagination): scroll by 3/4 of the visible width */
function syncArrows(){$$(".eg-tabsbar").forEach(function(b){var n=b.querySelector("nav"),a=b.querySelectorAll(".eg-tabarrow");if(!n)return;
  var over=n.scrollWidth>n.clientWidth+1;a.forEach(function(x){x.style.display=over?"":"none"});
  if(over){a[0].classList.toggle("off",n.scrollLeft<=0);a[1].classList.toggle("off",n.scrollLeft+n.clientWidth>=n.scrollWidth-1)}
  var act=n.querySelector("a.active");if(act&&!b.__sc){b.__sc=1;var l=act.offsetLeft,r=l+act.offsetWidth;if(r>n.scrollLeft+n.clientWidth)n.scrollLeft=r-n.clientWidth+24}})}
addEventListener("resize",function(){clearTimeout(window.__epR);window.__epR=setTimeout(syncArrows,100)});

document.addEventListener("click",function(ev){var t=ev.target;
  if(t.closest(".pd,.pd-pop"))return;
  var row=t.closest("#egTable mat-row");
  if(row&&!t.closest(".mat-column-select,.mat-column-actions")){S.dev=row.getAttribute("data-dev");S.tab=0;S.edit="0";go("panel");return}
  var tab=t.closest(".tb-details-tabs a,.tb-page-tabs a");if(tab){S.tab=+tab.getAttribute("data-tab");save();var bar=tab.closest(".eg-tabsbar"),sl=bar.querySelector("nav").scrollLeft;show();var nb=$(S.screen==="page"?"#epPage .eg-tabsbar nav":"#egDrawer .eg-tabsbar nav");if(nb){nb.parentNode.__sc=1;nb.scrollLeft=sl;syncArrows()}return}
  var arr=t.closest(".eg-tabarrow");if(arr){var n=arr.parentNode.querySelector("nav");n.scrollBy({left:(+arr.getAttribute("data-tarr"))*n.clientWidth*.75,behavior:"smooth"});setTimeout(syncArrows,350);return}
  var b=t.closest("[data-ep]");if(b){var a=b.getAttribute("data-ep");
    if(a==="close"){var dr=$("#egDrawer");dr.classList.remove("open");$$("mat-row.selected").forEach(function(r){r.classList.remove("selected")});S.screen="list";save();setTimeout(function(){if(S.screen==="list")renderControls()},0);return}
    if(a==="edit"){S.edit="1";save();show();return}
    if(a==="decline"||a==="apply"){S.edit="0";save();show();return}
    if(a==="back"){go("list");return}}
  var op=t.closest(".ep-abtn");if(op&&/Open details page/.test(op.textContent)){go("page");return}
},false);
$("#epQ")&&$("#epQ").addEventListener("input",function(e){window.__epQ=e.target.value;renderList()});

/* @@INSPECTORS@@ */

/* ================================================================
   PROTOTYPE CONTROLS (dock): Spacing, Styles, Task, Reset, navigation, A/B, fold
   ================================================================ */
var pd=$("#pd");
function closePops(){$$(".pd-pop.open").forEach(function(p){p.classList.remove("open")})}
window.egClosePops=closePops;
function openPop(pop,anchor){closePops();pop.classList.add("open");var r=anchor.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  pop.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.right-pw))+"px";pop.style.top=Math.max(8,r.top-ph-10)+"px"}
function renderControls(){
  pd.classList.add("designer");pd.classList.toggle("folded",!!S.fold);
  $('[data-pd="spacing"]').classList.toggle("on",S.insp==="spacing");$('[data-pd="styles"]').classList.toggle("on",S.insp==="styles");
  $$(".pd-segs [data-val]").forEach(function(x){var on=String(S[x.getAttribute("data-pd")])===x.getAttribute("data-val");x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false")})}
pd.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;var a=b.getAttribute("data-pd");if(!a)return;ev.preventDefault();
  if(b.hasAttribute("data-val")){var v=b.getAttribute("data-val");
    if(a==="screen"){S.edit="0";go(v);return}
    if(a==="edit"){S.edit=v;if(v==="1"&&S.screen==="list")S.screen="panel";if(v==="1")S.tab=0;save();show();return}
    S[a]=v;save();show();return}
  if(a==="spacing"||a==="styles"){S.insp=S.insp===a?"":a;if(!S.insp)hideInsp();save();renderControls();return}
  if(a==="task"){var tp=$("#pdTaskPop");if(tp.classList.contains("open"))closePops();else openPop(tp,b);return}
  if(a==="reset"){S=clone(DEF);save();hideInsp();closePops();show();return}
  if(a==="fold"){S.fold=S.fold?0:1;save();closePops();hideInsp();renderControls();return}});
document.addEventListener("click",function(ev){if(!ev.target.closest(".pd-pop,.pd"))closePops()});

show();
})();
