/* 18.12 cleanup, stage 1: every post-render step registers here and runs in one pass (epSettle, at the end of this file),
   synchronously after each render and once more after other DOM changes. It replaces twenty separate observers that each
   waited for a frame or a timer, so what is painted after a render is already the final state. */
var EPS=[];function epStep(f){EPS.push(f)}
/* ================================================================
   NEW VERSIONS (research.md): A · summary + grouped tabs (panel and page) · B · two columns (page) · C · side navigation (page)
   P1 header = identity + 1–2 actions + Manage ▾ + ⋮ (Delete last, red) · P2 summary with ID + copy · P3 ≤ 7 tabs, one row,
   siblings merged with a segmented switch · P4 edit in place per section · P5 panel = quick look, page = full width · P6 same blocks
   ================================================================ */
/* review 27.11: versions per screen — side panel: Current · D · E · F; details page: Current · C · E · F (A and B stay in the code, not offered) */
var PANELV=["cur","g","d","e","f","h"],PAGEV=["cur","g","c","e","f","h"]; /* review 02.12: G · All — today's tabs and actions in the new style (default) */
/* review 02.12: the details page has its own version, side navigation (C) by default; the side panel keeps S.ver */
function V(){var pg=S.screen==="page",v=pg?(S.pver||"g"):(S.ver||"g"),ok=pg?PAGEV:PANELV;return ok.indexOf(v)>=0?v:"g"}

/* 02.12 (review): edge — the "Manage … groups / rule chains / integrations / scheduler events" actions move into a "Manage entities" tab
   (side navigation by entity type + assigned-entities table), as in the Edge management prototype; the current platform version keeps them as actions */
var EDGE_MNG=/^Manage (user groups|asset groups|device groups|entity view groups|dashboard groups|scheduler events|rule chains|integrations)$/;
var EDGE_ASG=[["devices_other","Devices",12,"Device profile",["default","thermostat","pump","meter"]],["domain","Assets",6,"Asset profile",["default","building","line"]],["view_quilt","Entity views",2,"Type",["default"]],["dashboard","Dashboards",4,"Public",["No","Yes"]],["settings_ethernet","Rule chains",5,"Root",["No"]],["input","Integrations",2,"Type",["MQTT","HTTP","OPC-UA","Modbus"]],["schedule","Scheduler events",3,"Type",["Report","Update attributes","Send RPC"]],["account_circle","User groups",2,"Owner",["Tenant"]]];
var E0=E;E=function(){var e=E0();if(S.ent!=="edge"||V()==="cur")return e;
  var t=e.tabs.slice();if((S.mng||"menu")==="tab"&&t.indexOf("Manage entities")<0)t.splice(1,0,"Manage entities");
  return Object.assign({},e,{tabs:t,acts:e.acts.map(function(row){return row.filter(function(a){return !EDGE_MNG.test(a)})})})};
/* review 01.12: the side panel can be expanded to (almost) the whole page; the list stays next to it, narrowed (no checkboxes, name · type · status).
   The details page itself has no list. */
function PGLIST(){return S.screen==="panel"&&!!S.pmax&&["d","e","f","g"].indexOf(V())>=0}
function maxBtn(){return '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="'+(S.pmax?'Collapse panel':'Expand panel')+'" data-ep="pmax">'+mi(S.pmax?"fullscreen_exit":"fullscreen")+'</button>'}
function ROWS(){var v=V();return v==="c"||v==="d"||v==="e"||v==="f"||v==="g"||v==="h"}
function NEW(){return V()!=="cur"}
/* review 27.11: "More ▾" is not a fix — at most 5 tabs that always fit, even in the narrowest panel (560px):
   Details (+ entity-specific config as sub-views) · Data · Alarms · Relations · Activity; a group with one member takes that member's name */
var GRP=[["Data",["Attributes","Latest telemetry","Calculated fields"]],["Alarms",["Alarms","Alarm rules"]],["Relations",["Relations"]],["Activity",["Events","Audit logs","Downlinks","Version control"]]];
var GROUPED={};GRP.forEach(function(g){g[1].forEach(function(n){GROUPED[n]=g[0]})});
function gTabs(){var t=E().tabs,det=["Details"];
  t.forEach(function(n){if(n!=="Details"&&!GROUPED[n])det.push(n)});
  var out=[["Details",det]];
  GRP.forEach(function(g){var m=g[1].filter(function(n){return t.indexOf(n)>=0});if(m.length)out.push([m.length===1?m[0]:g[0],m])});return out}
var CNAV=[["Data",["Attributes","Latest telemetry","Calculated fields"]],["Alarms",["Alarms","Alarm rules"]],["Connections",["Relations","Downlinks"]],["History",["Events","Audit logs","Version control"]]];
function cNav(){var t=E().tabs,used={},out=[];CNAV.forEach(function(g){g[1].forEach(function(n){used[n]=1})});
  out.push(["General",t.filter(function(n){return !used[n]})]);
  CNAV.forEach(function(g){var m=g[1].filter(function(n){return t.indexOf(n)>=0});if(m.length)out.push([g[0],m])});return out}
function uuid(){var h=7,k=S.ent+"-"+S.row;for(var i=0;i<k.length;i++)h=(Math.imul(h,31)+k.charCodeAt(i))>>>0;var x=function(n,l){var o="";for(var j=0;j<l;j++){h=(Math.imul(h,1103515245)+12345)>>>0;o+="0123456789abcdef"[(h>>>16)%16]}return o};return x(0,8)+"-"+x(0,4)+"-11f1-"+x(0,4)+"-"+x(0,12)}
/* copy: sentence case, Id → ID, a bare verb gets its object (audit #17, #18) */
function sc(t){var e=E();t=t.charAt(0)+t.slice(1).toLowerCase();t=t.replace(/\bai\b/g,"AI").replace(/\bjavascript\b/g,"JavaScript").replace(/\biot hub\b/g,"IoT Hub").replace(/\bota\b/g,"OTA").replace(/\bid\b/g,"ID").replace(/^login as/,"Log in as");if(/^(Export|Delete)$/.test(t))t+=" "+e.name.toLowerCase();return t}
var MICON=[[/^Check connectivity/,"network_check"],[/credentials$/i,"security"],[/owner and groups$/i,"group"],[/^(Users|User groups)$/,"account_circle"],[/^Customers$/,"supervisor_account"],[/^(Assets|Asset groups)$/,"domain"],[/^(Devices|Device groups)$/,"devices_other"],[/^(Entity views|Entity view groups)$/,"view_quilt"],[/^Edges$/,"router"],[/^Agents$/,"memory"],[/^(Dashboards|Dashboard groups)$/,"dashboard"],[/^Scheduler events$/,"schedule"],[/^Rule chains$/,"settings_ethernet"],[/^Integrations$/,"input"],[/^Manage /,"tune"],[/^Export/,"file_download"],[/^Make .* default/,"flag"],[/^Copy/,"content_copy"],[/^Generate dashboard/,"spark"],[/^Sync/,"sync"],[/^Managed application/,"apps"],[/^Install/,"info_outline"],[/^Disable/,"block"],[/^Login|^Log in/,"login"],[/^Delete/,"delete"]];
function micon(t){for(var i=0;i<MICON.length;i++)if(MICON[i][0].test(t))return MICON[i][1];return ""}
function plainAct(a){var t=a.replace(/^[#*]/,"");var m=/^([a-z_]+):(.*)$/.exec(t);return m?m[2]:t}
function actModel(){var e=E(),x=EXT[S.ent]||{},all=[].concat.apply([],e.acts).map(plainAct),prim=x.primary||[];
  var mng=all.filter(function(a){return /^Manage /.test(a)});
  var rest=all.filter(function(a){return a!=="Open details page"&&prim.indexOf(a)<0&&!/^Delete/.test(a)&&!/^Copy .*(Id|key|secret)$/.test(a)&&(mng.length<2||!/^Manage /.test(a))});
  return {prim:prim,mng:mng.length>=2?mng:[],more:rest,del:all.filter(function(a){return /^Delete/.test(a)})}}
function menuHtml(items){return items.map(function(it){if(it==="-")return '<div class="tb-hmenu-sep"></div>';var ic=it.ic||micon(it.t);return '<button class="'+(it.danger?'ep2-danger':'')+'" data-mi="1">'+(ic?icon(ic):'<span class="ep2-noic"></span>')+'<span>'+it.t+'</span></button>'}).join("")}
function openMenu(anchor,items){closeMenu();var m=document.createElement("div");m.className="tb-hmenu eg-rowmenu ep2-menu";m.innerHTML=menuHtml(items);document.body.appendChild(m);
  var r=anchor.getBoundingClientRect();m.style.top=Math.min(innerHeight-m.offsetHeight-8,r.bottom+4)+"px";m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,r.right-m.offsetWidth))+"px"}
function closeMenu(){$$(".ep2-menu").forEach(function(m){m.remove()})}
function menuItems(kind){var am=actModel();
  if(kind==="manage"){var own=am.mng.filter(function(a){return /owner and groups/.test(a)}),oth=am.mng.filter(function(a){return !/owner and groups/.test(a)});
    return oth.map(function(a){return {t:sc(a.replace(/^Manage /,""))}}).concat(own.length&&oth.length?["-"]:[]).concat(own.map(function(a){return {t:sc(a.replace(/^Manage /,""))}}))}
  if(kind==="more")return am.more.map(function(a){return {t:sc(a)}}).concat(am.del.length?["-"]:[]).concat(am.del.map(function(a){return {t:sc(a),danger:1}}));
  if(kind==="rowacts"){var ra=E().racts,nd=ra.filter(function(a){return !/^Delete/.test(a[1])}),dl=ra.filter(function(a){return /^Delete/.test(a[1])});return nd.map(function(a){return {t:a[1],ic:a[0]}}).concat(nd.length&&dl.length?["-"]:[]).concat(dl.map(function(a){return {t:a[1],danger:1}}))} /* 03.12 review: each Manage … item keeps its own icon (as in the row) */
  if(kind==="tabs")return (window.__epHid||[]).map(function(n){return {t:n}});if(kind==="moreD")return menuD();if(kind==="moreE")return menuE();return []}
/* review 27.11: the entity type is a caption, not a pill; only statuses are pills */
function chipsFor(r){var e=E(),h='<span class="ep2-cap">'+e.name+'</span>';
  if(S.ent==="device")h+=tbStatus(r.st?"ok":"off",r.st?"Active":"Inactive");
  if(S.ent==="integration")h+=tbStatus("off",r.st);
  if(r.def)h+='<span class="ep2-type ep2-def">Default</span>';return h}
function head2(r,page){var am=actModel();
  return '<header class="ep2-head">'+(page?'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep2-back" title="Back to '+E().title.toLowerCase()+'" data-ep="back">'+mi("arrow_back")+'</button>':'')+
    '<div class="ep2-titles"><h2 class="ep2-title" title="'+q(r.n)+'">'+r.n+'</h2><div class="ep2-chips">'+chipsFor(r)+'</div></div><span class="flex-1"></span>'+
    '<div class="ep2-acts">'+am.prim.map(function(a){return '<button class="mdc-button mdc-button--outlined">'+(micon(a)?icon(micon(a)):'')+'<span class="mdc-button__label">'+sc(a)+'</span></button>'}).join("")+
    (am.mng.length?'<button class="mdc-button mdc-button--outlined ep2-mbtn" data-menu="manage"><span class="mdc-button__label">Manage</span>'+mi("arrow_drop_down")+'</button>':'')+
    '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="More actions" data-menu="more">'+mi("more_vert")+'</button>'+
    (page?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Open details page" data-ep="page">'+mi("open_in_full")+'</button>')+
    '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Go to help page">'+mi("help_outline")+'</button>'+
    (page?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Close" data-ep="close">'+mi("close")+'</button>')+'</div></header>'}
function kvVal(v,kind){if(kind==="state")return tbStatus(v?"ok":"off",v?"Active":"Inactive");if(kind==="istatus")return tbStatus("off",v);
  if(v==null||v==="")return '<span class="ep2-none">—</span>';if(kind==="link")return '<a class="ep-link">'+v+'</a>';return String(v)}
function summary2(r){var x=EXT[S.ent]||{},items=(x.sum?x.sum(r):[]).concat([["Created",r.c],["ID",'<span class="ep2-mono">'+uuid()+'</span><button class="mdc-icon-button mat-mdc-icon-button ep2-copy" title="Copy ID">'+mi("content_copy")+'</button>',"raw"]]);
  return '<div class="ep2-sum">'+items.map(function(i){return '<div class="ep2-kv"><span class="k">'+i[0]+'</span><span class="v">'+(i[2]==="raw"?i[1]:kvVal(i[1],i[2]))+'</span></div>'}).join("")+'</div>'}
/* details as titled sections; read = key-value, edit = the platform's outlined inputs, only in the section being edited */
function sections(r,filter){var f=E().fields(r).map(function(x){x=x.slice();if(x[1]==="Title*")x[1]="Name*";if(x[1]==="Profile name")x[1]="Name";return x}),out=[],cur=null;
  /* twin entities, same order: Name → profile → … (audit #16) */
  var pi=-1;f.forEach(function(x,i){if(pi<0&&x[0]==="L"&&/profile/i.test(x[1]))pi=i});if(pi>1){var pf=f.splice(pi,1)[0];f.splice(1,0,pf)}
  f.forEach(function(x){if(x[0]==="H"){cur={t:x[1],f:[]};out.push(cur);return}if(!cur){cur={t:"General",f:[]};out.push(cur)}cur.f.push(x)});
  out.forEach(function(s,i){s.i=i;if(s.t==="General")s.t="Details"}); /* 03.12 review: "General" is called "Details" */
  out=out.filter(function(s){return s.f.length});
  return filter?out.filter(filter):out}
var COMPLEX={X:1,ARGS:1,PERM:1,SEG:1};
function isComplex(sec){return sec.f.some(function(x){return COMPLEX[x[0]]})}
function kvField(x){var k=x[0],l=String(x[1]).replace(/\*$/,""),v=x[2];
  if(COMPLEX[k])return '<div class="ep2-full">'+field(x)+'</div>';
  if(k==="T")return '<div class="ep2-kv"><span class="k">'+l+'</span><span class="v">'+(v?"Yes":"No")+'</span></div>';
  if(k==="P")return '<div class="ep2-kv"><span class="k">'+l+'</span><span class="v">••••••••</span></div>';
  if(k==="K")return '<div class="ep2-kv"><span class="k">'+l+'</span><span class="v"><span class="ep2-mono">'+v+'</span><button class="mdc-icon-button mat-mdc-icon-button ep2-copy" title="Copy">'+mi("content_copy")+'</button></span></div>';
  return '<div class="ep2-kv"><span class="k">'+l+'</span><span class="v">'+kvVal(v,k==="L"?"link":"")+'</span></div>'}
/* review 27.11: read view doesn't repeat what the header and the summary already show (Name, profile, label …); edit shows every field */
function normL(l){l=String(l).replace(/\*$/,"").trim().toLowerCase();return {"is gateway":"gateway","title":"name","profile name":"name","uplink data converter":"uplink converter"}[l]||l}
function shownAbove(){if(ROWS())return {};var x=EXT[S.ent]||{},set={name:1};(x.sum?x.sum(rec()):[]).forEach(function(i){set[normL(i[0])]=1});return set}
function sectionHtml(s){var ed=S.editSec===s.i;EDF=ed;var above=shownAbove();
  var rf=s.f.filter(function(x){return COMPLEX[x[0]]||!above[normL(x[1])]});
  var body=ed?s.f.map(field).join(""):(rf.length?'<div class="ep2-kvgrid">'+rf.map(kvField).join("")+'</div>':'<div class="ep2-above">Shown above — Edit to change.</div>');EDF=false;
  return '<div class="tb-form-panel ep2-sec'+(ed?' editing':'')+'"><div class="ep2-sech"><span class="tb-form-panel-title">'+s.t+'</span><span class="flex-1"></span>'+
    (ed?'':'<button class="mdc-button ep2-edit" data-sec="'+s.i+'"'+(S.editSec>=0?' disabled':'')+'>'+mi("edit")+'<span class="mdc-button__label">Edit</span></button>')+'</div>'+
    '<div class="ep2-secb'+(ed?' ep-form':'')+'">'+body+'</div>'+
    (ed?'<div class="ep2-secf"><button class="mdc-button" data-sec-cancel="1"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated" data-sec-save="1"><span class="mdc-button__label">Save</span></button></div>':'')+'</div>'}
function memberHtml(n,r){return n==="Details"?sections(r).map(sectionHtml).join(""):tabDemo(n,r)}
function groupBody(g,r){if(g[1].length===1)return memberHtml(g[1][0],r);
  var cur=g[1].indexOf(S.sub)>=0?S.sub:g[1][0];
  return '<div class="tb-toggle-header ep2-subs">'+g[1].map(function(n){return '<span class="tb-toggle'+(n===cur?' checked':'')+'" data-sub="'+n+'">'+n+'</span>'}).join("")+'</div>'+memberHtml(cur,r)}
function tabs2(list,cls){var cur=list.map(function(g){return g[0]}).indexOf(S.gtab)>=0?S.gtab:list[0][0];S.gtab=cur;
  return '<nav class="'+cls+' ep2-tabs">'+list.map(function(g){return '<a data-gtab="'+g[0]+'"'+(g[0]===cur?' class="active"':'')+'>'+g[0]+'</a>'}).join("")+'</nav>'}
function curGroup(list){return list.filter(function(g){return g[0]===S.gtab})[0]||list[0]}
/* Overview for B: what changes (telemetry, alarms) next to the details column */
function overviewB(r){var t=telOf(r),tabs=E().tabs,h="";
  if(t.length)h+='<div class="ep2-tiles">'+t.map(function(k){return '<div class="ep2-tile"><span class="k">'+k[0]+'</span><span class="v">'+k[1]+'</span></div>'}).join("")+'</div>';
  h+=sections(r,isComplex).map(sectionHtml).join("");
  if(tabs.indexOf("Alarms")>=0&&(t.length||S.ent==="edge"||S.ent==="customer"))h+='<div class="ep2-blk"><div class="tb-form-panel-title">Active alarms</div>'+tabDemo("Alarms",r)+'</div>';
  return h}
function bTabs(r){var all=gTabs(),spec=all[0][1].slice(1).map(function(n){return [n,[n]]}),g=all.slice(1),ov=overviewB(r);return (ov?[["Overview",["__ov"]]]:[]).concat(spec,g)}
function bodyB(g,r){return g[1][0]==="__ov"?overviewB(r):groupBody(g,r)}
function renderDrawer2(r){var dr=$("#egDrawer"),list=gTabs(),g;
  var tabsH=tabs2(list,"tb-details-tabs");g=curGroup(list);
  dr.innerHTML=head2(r,false)+summary2(r)+'<div class="ep2-tabbar">'+tabsH+'</div><div class="tb-details-body ep-body ep2-body">'+groupBody(g,r)+'</div>';
  dr.classList.remove("ep-editing")}
function renderPage2(r){var p=$("#epPage"),v=V(),h=head2(r,true)+summary2(r);
  if(v==="a"){var list=gTabs(),th=tabs2(list,"tb-page-tabs");h+='<div class="ep2-tabbar">'+th+'</div><div class="tb-page-body ep-body ep2-body">'+groupBody(curGroup(list),r)+'</div>'}
  if(v==="b"){var bl=bTabs(r),bt=tabs2(bl,"tb-page-tabs"),side=sections(r,function(s){return !isComplex(s)});
    h+='<div class="ep2-cols"><div class="ep2-main"><div class="ep2-tabbar">'+bt+'</div><div class="ep2-mainb ep-body">'+bodyB(curGroup(bl),r)+'</div></div><aside class="ep2-side">'+side.map(sectionHtml).join("")+'</aside></div>'}
  if(v==="c"){var nav=cNav(),all=[].concat.apply([],nav.map(function(g){return g[1]})),cur=all.indexOf(S.gtab)>=0?S.gtab:all[0];S.gtab=cur;
    h+='<div class="ep2-cnav"><nav class="ep2-vnav">'+nav.map(function(g){return '<div class="ep2-vgrp">'+g[0]+'</div>'+g[1].map(function(n){return '<a data-gtab="'+n+'" class="'+(n===cur?'active':'')+'">'+n+'</a>'}).join("")}).join("")+'</nav><div class="ep2-cbody ep-body">'+memberHtml(cur,r)+'</div></div>'}
  p.innerHTML=h;$(".eg-pagecard").classList.toggle("ep2-page",true);$(".eg-pagecard").setAttribute("data-ver",v)}
/* one row of tabs, no scroll: what doesn't fit goes into More ▾ (Carbon / SAP overflow) */
function fitTabs(){window.__epHid=[];$$(".ep2-tabs").forEach(function(nav){var links=$$("a[data-gtab]",nav),more=$(".ep2-moretab",nav);if(more)more.remove();links.forEach(function(a){a.style.display=""});
  if(nav.scrollWidth<=nav.clientWidth+1)return;
  var m=document.createElement("a");m.className="ep2-moretab";m.setAttribute("data-menu","tabs");m.innerHTML='More'+mi("arrow_drop_down");nav.appendChild(m);
  var act=links.filter(function(a){return a.classList.contains("active")})[0];
  for(var i=links.length-1;i>0&&nav.scrollWidth>nav.clientWidth+1;i--){if(links[i]===act)continue;links[i].style.display="none";window.__epHid.unshift(links[i].getAttribute("data-gtab"))}})}
addEventListener("resize",function(){clearTimeout(window.__epF);window.__epF=setTimeout(fitTabs,100)});
document.addEventListener("click",function(ev){var t=ev.target;if(!NEW())return;
  var mi_=t.closest(".ep2-menu button[data-mi]");if(mi_){var lab=mi_.textContent.trim(),hid=(window.__epHid||[]).indexOf(lab)>=0;closeMenu();if(hid){S.gtab=lab;S.sub="";save();show()}return}
  var mb=t.closest("[data-menu]");if(mb){ev.stopPropagation();if($(".ep2-menu")&&window.__epMenuFor===mb){closeMenu();window.__epMenuFor=null;return}window.__epMenuFor=mb;openMenu(mb,menuItems(mb.getAttribute("data-menu")));return}
  if(!t.closest(".ep2-menu"))closeMenu();
  var gt=t.closest("[data-gtab]");if(gt){ev.stopPropagation();S.gtab=gt.getAttribute("data-gtab");S.sub=gt.getAttribute("data-gsub")||"";S.editSec=-1;save();show();return}
  var as=t.closest(".ep-entnav [data-asg]");if(as){ev.preventDefault();ev.stopPropagation();S.asg=as.getAttribute("data-asg");save();show();return}
  var sb=t.closest("[data-sub]");if(sb){ev.stopPropagation();S.sub=sb.getAttribute("data-sub");save();show();return}
  var ed=t.closest("[data-sec]");if(ed&&!ed.disabled){ev.stopPropagation();S.editSec=+ed.getAttribute("data-sec");save();show();return}
  if(t.closest("[data-sec-cancel],[data-sec-save]")){ev.stopPropagation();S.editSec=-1;save();show();return}
  var pgb=t.closest('[data-ep="page"]');if(pgb){ev.stopPropagation();S.editSec=-1;go("page");return}},true);

/* ================================================================
   D · EPISODES DRAWER (from "Episodes prototype v3", panel variant "proposal" + "⋮ menu")
   header: entity icon, name + status, type under it; ⋮ · help · close · no summary strip
   Details: sections as rows "label | value"; Edit mode for the whole tab → Cancel / Save in the same place; tabs stay
   ================================================================ */
var EICON={entityView:"view_quilt",ota:"system_update_alt",resource:"folder",jsResource:"javascript",agentProfile:"memory",device:"devices_other",asset:"domain",deviceProfile:"description",assetProfile:"description",customer:"supervisor_account",user:"account_circle",role:"security",integration:"input",converter:"transform",calcField:"functions",edge:"router"};
var SICON=[[/^General/,"info"],[/Connection/,"lan"],[/Argument/,"tune"],[/Expression|decoding/i,"code"],[/Output/,"output"],[/Converter type/,"swap_horiz"],[/data converter/i,"input"],[/Permission/,"lock"],[/Identity/,"badge"]];
function sicon(t){for(var i=0;i<SICON.length;i++)if(SICON[i][0].test(t))return SICON[i][1];return "tune"}
function statusChip(r){if(S.ent==="device")return tbStatus(r.st?"ok":"off",r.st?"Active":"Inactive");if(S.ent==="integration")return tbStatus("off",r.st);if(r.def)return '<span class="ep2-type ep2-def">Default</span>';return ""}
function headD(r,page){var e=E();
  return '<header class="epd-head">'+(page?'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep2-back" title="Back to '+e.title.toLowerCase()+'" data-ep="back">'+mi("arrow_back")+'</button>':'')+
    '<span class="epd-av" data-ent="'+S.ent+'">'+mi(EICON[S.ent]||"category")+'</span><div class="epd-titles"><div class="epd-tline"><h2 class="epd-title" title="'+q(r.n)+'">'+r.n+'</h2>'+statusChip(r)+'</div><span class="epd-sub">'+e.name+'</span></div><span class="flex-1"></span>'+
    '<div class="epd-acts"><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="More actions" data-menu="moreD">'+mi("more_vert")+'</button>'+
    (page?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Open details page" data-ep="page">'+mi("open_in_full")+'</button>')+
    '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Go to help page">'+mi("help")+'</button>'+
    (page?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Close" data-ep="close">'+mi("close")+'</button>')+'</div></header>'}
/* ⋮ in D holds everything: primary actions, Manage …, the rest, Delete last */
function menuD(){var am=actModel(),it=[];am.prim.forEach(function(a){it.push({t:sc(a)})});
  var mng=am.mng.length?am.mng:[];if(mng.length){if(it.length)it.push("-");mng.forEach(function(a){it.push({t:sc(a)})})}
  if(am.more.length){if(it.length)it.push("-");am.more.forEach(function(a){it.push({t:sc(a)})})}
  if(am.del.length){it.push("-");am.del.forEach(function(a){it.push({t:sc(a),danger:1})})}return it}
function segLabel(x){if(x[2]&&x[2].indexOf("Process right away")>=0)return "Strategy";return x[2]&&x[2].indexOf("Uplink")>=0?"Type":x[2]&&x[2].indexOf("TBEL")>=0?"Language":"Mode"}
/* review 27.11: D edits one section at a time (Edit in the section header); S.dEdit = index of that section or false */
var DEDF=false;function dEd(){return typeof S.dEdit==="number"}
/* 03.12 (review): code window — language toggle (TBEL / JavaScript) in the header, Copy, light syntax colours, line numbers */
var JSKW=/^(var|let|const|function|return|if|else|for|while|do|switch|case|break|continue|new|throw|try|catch|finally|typeof|instanceof|in|of|export|import|from|default|class|this|true|false|null|undefined)$/;
function hlCode(src){var out="",re=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([\s\S])/g,m,prev="";
  var esc=function(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;")};
  while((m=re.exec(src))){var t=m[0],c="";
    if(m[1])c="cm";else if(m[2])c="st";else if(m[3])c="nu";
    else if(m[4]){if(JSKW.test(t))c="kw";else if(/^\s*\(/.test(src.slice(re.lastIndex)))c="fn";else if(prev===".")c="pr"}
    out+=c?'<span class="x-'+c+'">'+esc(t)+'</span>':esc(t);if(!/\s/.test(t))prev=t}
  return out}
function codeBox(x,ed){var langs=x[3]&&x[3].length?x[3]:["JavaScript"],alt=x[4]||{},cur=langs[0];
  var SH={JavaScript:"JS"},lang=langs.length>1?'<div class="tb-toggle-header epx-langs'+(ed?'':' dis')+'">'+langs.map(function(n){return '<span class="tb-toggle'+(n===cur?' checked':'')+'"'+(ed?' data-xlang="'+n+'"':'')+'>'+(SH[n]||n)+'</span>'}).join("")+'</div>':'<span class="epx-lang">'+(SH[cur]||cur)+'</span>';
  var sig=alt.sig?'<span class="epx-sig">'+hlCode(alt.sig)+'</span>':'<span class="epx-sig epx-lbl">'+String(x[1]).replace(/\*$/,"")+'</span>';
  var ib=function(ic,t,a){return '<button class="mdc-icon-button mat-mdc-icon-button epx-ib" title="'+t+'"'+(a||"")+'>'+mi(ic)+'</button>'};
  /* 03.12 review: lines wrap (no horizontal scroll); each line keeps its number on its first visual row */
  var vars=langs.map(function(n,i){var code=i===0?String(x[2]):String(alt[n]||x[2]);
    return '<div class="epx-var'+(n===cur?' on':'')+'" data-lang="'+n+'"><div class="epx-src"'+(ed?' contenteditable="plaintext-only" spellcheck="false"':'')+'>'+code.split("\n").map(function(ln,j){return '<div class="epx-ln"><span class="n" contenteditable="false">'+(j+1)+'</span><span class="c">'+(hlCode(ln)||"\u200b")+'</span></div>'}).join("")+'</div></div>'}).join("");
  return '<div class="epx'+(ed?' epx-ed':'')+'"><div class="epx-h">'+sig+'<span class="flex-1"></span>'+lang+(ed?'<button class="mdc-button epx-tidy"><span class="mdc-button__label">Tidy</span></button>':'')+
    ib("content_copy","Copy"," data-xcopy")+(alt.test?ib("bug_report",alt.test," data-xtest"):"")+ib("help_outline","Help")+ib("fullscreen","Fullscreen")+'</div><div class="epx-b">'+vars+'</div>'+(alt.sig?'<div class="epx-f"><span class="epx-sig">}</span></div>':'')+'</div>'}
document.addEventListener("click",function(ev){var t=ev.target;
  var lg=t.closest&&t.closest("[data-xlang]");if(lg){ev.stopPropagation();var box=lg.closest(".epx"),n=lg.getAttribute("data-xlang");
    [].forEach.call(box.querySelectorAll("[data-xlang]"),function(e){e.classList.toggle("checked",e===lg)});
    [].forEach.call(box.querySelectorAll(".epx-var"),function(e){e.classList.toggle("on",e.getAttribute("data-lang")===n)});return}
  var cp=t.closest&&t.closest("[data-xcopy]");if(cp){ev.stopPropagation();var src=cp.closest(".epx").querySelector(".epx-var.on .epx-src");
    try{navigator.clipboard&&navigator.clipboard.writeText([].map.call(src.querySelectorAll(".epx-ln .c"),function(c){return c.textContent.replace(/\u200b/g,"")}).join("\n"))}catch(e){}
    var ic=cp.querySelector(".mat-icon");if(ic){ic.textContent="check";cp.title="Copied";cp.classList.add("done");setTimeout(function(){ic.textContent="content_copy";cp.title="Copy";cp.classList.remove("done")},1500)}}},true);
function rowD(x){var k=x[0],l=String(x[1]).replace(/\*$/,""),v=x[2],ed=DEDF,val;
  if(HIDEEMPTY&&!ed&&((/^(F|L|K|P)$/.test(k)&&(v===""||v==null))||k==="IMG"))return ""; /* 03.12 review: variant 3 overview hides empty rows (edit shows every field) */
  if(k==="I")return '<div class="epd-row epd-full epd-note">'+infoBox(x[1],v)+'</div>';
  if(k==="CMD")return '<div class="epd-row epd-full epd-note">'+cmdBox(v)+'</div>';
  if(k==="IMG")return '<div class="epd-row"><span class="epd-k">'+l+'</span><span class="epd-v"><div class="ep-img">No image</div></span></div>';
  if(k==="ARGS"){EDF=ed;var h='<div class="epd-row epd-full">'+field(x)+'</div>';EDF=false;return h}
  if(k==="SEG"&&x[2]&&x[2].indexOf("TBEL")>=0)return ""; /* 03.12: the script language lives in the code window header */
  if(k==="SEG"){l=segLabel(x);val=ed?'<div class="tb-toggle-header">'+v.map(function(o){return '<span class="tb-toggle'+(o===x[3]?' checked':'')+'">'+o+'</span>'}).join("")+'</div>':x[3]}
  else if(k==="X")return '<div class="epd-row epd-full epd-xrow">'+codeBox(x,ed)+'</div>';
  else if(k==="DBG"){val='<button class="epd-dbg'+(ed?'':' ro')+'"'+(ed?'':' tabindex="-1"')+' title="Debug configuration">'+mi("bug_report")+'<span>'+v+'</span></button>'}
  else if(k==="KEYS"){val='<div class="ep-chips epd-keys'+(ed?' ed':'')+'">'+(v||[]).map(function(o){return '<span class="epd-kchip">'+o+(ed?mi("cancel"):'')+'</span>'}).join("")+(ed?'<input class="epd-kadd" placeholder="Add">':'')+'</div>'}
  else if(k==="PERM"){l="Operations";val='<div class="ep-chips">'+(v||[]).map(function(o){return '<span class="ep-opchip epd-chip">'+o+'</span>'}).join("")+'</div>'}
  else if(ed&&k==="T")val=swHtml("",v).replace(' dis"','"');
  else if(ed&&(k==="F"||k==="L"))val='<input class="epd-in" value="'+q(v)+'" placeholder="'+l+'">';
  else if(ed&&k==="P")val='<input class="epd-in" type="password" value="'+q(v)+'">';
  else if(k==="T")val=v?"Yes":"No";
  else if(k==="P")val="••••••••";
  else if(k==="K"){var sec=/key|secret|token|password/i.test(l); /* 03.12 review: keys and secrets masked; eye + copy at the end of the row */
    val='<span class="epk"><span class="ep2-mono epk-v"'+(sec?' data-secret="'+q(v)+'"':'')+'>'+(sec?'••••••••••••••••':v)+'</span><span class="epk-acts">'+(sec?'<button class="mdc-icon-button mat-mdc-icon-button epk-eye" title="Show" data-reveal>'+mi("visibility")+'</button>':'')+'<button class="mdc-icon-button mat-mdc-icon-button ep2-copy" title="Copy">'+mi("content_copy")+'</button></span></span>'}
  else val=kvVal(v,k==="L"?"link":"");
  var hint=((k==="F"||k==="KEYS"||k==="DBG")&&x[3])?'<span class="epd-hint">'+x[3]+'</span>':'';
  return '<div class="epd-row'+(k==="X"?' epd-top':'')+(hint?' epd-hrow':'')+'"><span class="epd-k">'+l+(ed&&/\*$/.test(x[1])?'<b>*</b>':'')+hint+'</span><span class="epd-v">'+val+'</span></div>'}
function detailsD(r){return detailsSecs(r).join("")}
function detailsSecs(r){var secs=sections(r),cur=dEd()?S.dEdit:-1;
  /* ID and Created belong to General here (no summary strip in D); read-only, so hidden while General is being edited */
  if(secs.length&&cur!==0){secs[0]=Object.assign({},secs[0],{f:secs[0].f.concat(V()==="h"?[["F","Created",r.c]]:[["F","Created",r.c],["K","ID",uuid()]])}) /* 03.12 review: variant 3 — ID moves to a Copy ID button */}
  /* review 27.11: no "Details" heading — it only repeated the active tab's name */
  return secs.map(function(s,j){var ed=cur===j;DEDF=ed;
      var h='<div class="epd-sec'+(ed?' editing':'')+'"><div class="epd-sech">'+mi(sicon(s.t))+'<span>'+s.t+'</span><span class="flex-1"></span>'+
        (ed?'':'<button class="mdc-button epd-edit" data-dmode="edit" data-j="'+j+'"'+(cur>=0?' disabled':'')+'>'+mi("edit")+'<span class="mdc-button__label">Edit</span></button>')+'</div>'+
        s.f.map(rowD).join("")+
        (ed?'<div class="epd-sfoot"><button class="mdc-button mdc-button--outlined" data-dmode="cancel"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated epd-save" data-dmode="save" disabled><span class="mdc-button__label">Save</span></button></div>':'')+'</div>';
      DEDF=false;return h})}
function memberD(n,r){return n==="Details"?detailsD(r):n==="Overview"?(V()==="h"?overviewH(r):overviewF(r)):tabDemo(n,r)}
function bodyD(r){var list=TABS(),g=curGroup(list),first=g===list[0];
  if(g[1].length===1)return first?memberD(g[1][0],r):groupBody(g,r);
  var cur=g[1].indexOf(S.sub)>=0?S.sub:g[1][0];
  return '<div class="tb-toggle-header ep2-subs">'+g[1].map(function(n){return '<span class="tb-toggle'+(n===cur?' checked':'')+'" data-sub="'+n+'">'+n+'</span>'}).join("")+'</div>'+memberD(cur,r)}
function renderDrawerD(r){var dr=$("#egDrawer"),list=TABS();
  /* review 01.12: switching tabs keeps the header (and its buttons) as they are — no re-render, no flash of button states */
  var hh=HEAD(r,false),rest='<div class="ep2-tabbar">'+tabs2(list,"tb-details-tabs")+'</div><div class="tb-details-body ep-body ep2-body epd-body">'+bodyD(r)+'</div>';
  if(dr.__head===hh&&dr.firstElementChild){while(dr.children.length>(dr.querySelector(".epe-bar")?2:1))dr.removeChild(dr.lastElementChild);dr.insertAdjacentHTML("beforeend",rest)}else{dr.innerHTML=hh+rest;dr.__head=hh}
  dr.classList.remove("ep-editing")}
function renderPageD(r){var p=$("#epPage"),list=TABS();
  if(V()==="c"){var all=cFlat(),cur=all.indexOf(S.gtab)>=0?S.gtab:all[0];S.gtab=cur;
    p.innerHTML=headE(r,true)+'<div class="ep2-cnav epc-nav"><nav class="ep2-vnav">'+cNavC().map(function(g){return (g[0]?'<div class="ep2-vgrp">'+g[0]+'</div>':'')+g[1].map(function(n){return '<a data-gtab="'+n+'" class="'+(n===cur?'active':'')+'">'+n+'</a>'}).join("")}).join("")+'</nav><div class="ep2-cbody ep-body epd-body">'+memberD(cur,r)+'</div></div>';
    $(".eg-pagecard").classList.toggle("ep2-page",true);$(".eg-pagecard").setAttribute("data-ver","c");return}
  p.innerHTML=HEAD(r,true)+'<div class="ep2-tabbar">'+tabs2(list,"tb-page-tabs")+'</div><div class="tb-page-body ep-body ep2-body epd-body">'+bodyD(r)+'</div>';
  $(".eg-pagecard").classList.toggle("ep2-page",true);$(".eg-pagecard").setAttribute("data-ver",V())}
document.addEventListener("click",function(ev){var t=ev.target;if(!ROWS())return;
  var sw=t.closest(".epd-v .mdc-switch,.epd-v .tb-toggle");if(sw&&dEd()&&sw.closest(".epd-sec.editing")){if(sw.classList.contains("tb-toggle")){$$(".tb-toggle",sw.parentNode).forEach(function(x){x.classList.toggle("checked",x===sw)})}else{var on=sw.getAttribute("aria-checked")!=="true";sw.setAttribute("aria-checked",on?"true":"false");sw.classList.toggle("mdc-switch--selected",on);sw.classList.toggle("mdc-switch--checked",on);sw.classList.toggle("mdc-switch--unselected",!on)}$$(".epd-save").forEach(function(b){b.disabled=false;b.classList.remove("mat-mdc-button-disabled")});return}
  var b=t.closest("[data-dmode]");if(b){ev.stopPropagation();if(b.disabled)return;var a=b.getAttribute("data-dmode");S.dEdit=a==="edit"?+(b.getAttribute("data-j")||0):false;save();show()}},true);
/* Save turns on after the first change, as in Episodes */
document.addEventListener("input",function(ev){if(!ROWS()||!dEd())return;$$(".epd-save").forEach(function(b){b.disabled=false;b.classList.remove("mat-mdc-button-disabled")})},true);
document.addEventListener("change",function(ev){if(!ROWS()||!dEd())return;$$(".epd-save").forEach(function(b){b.disabled=false;b.classList.remove("mat-mdc-button-disabled")})},true);

/* ================================================================
   E · TASKS and F · OVERVIEW (review 27.11): the main actions are buttons under the title (1 primary + up to 2, the rest in ⋮,
   Delete last); type + status under the name, no summary block; tabs rethought, a tab always keeps its group's name
   E: Details (+ entity config, Relations) · Data · Alarms · Rules · History — state / configuration / history apart
   F: Overview (key fields + latest telemetry + active alarms) · Data · Alarms · Relations · Activity
   ================================================================ */
var EGRP=[["Attributes",["Attributes"]],["Latest telemetry",["Latest telemetry"]],["Alarms",["Alarms"]],["Logic",["Calculated fields","Alarm rules"]] /* review 10.12: not "Rules" — reads as alarm rules only */,["Relations",["Relations"]],["Activity",["Events","Audit logs","Version control","Downlinks"]]]; /* review 10.12: attributes and telemetry as their own tabs, Relations its own tab, History → Activity */
var FGRP=[["Data",["Attributes","Latest telemetry","Calculated fields"]],["Alarms",["Alarms","Alarm rules"]],["Relations",["Relations"]],["Activity",["Events","Audit logs","Version control","Downlinks"]]];
function grpTabs(first,grp,extraFirst){var t=E().tabs,used={};grp.forEach(function(g){g[1].forEach(function(n){used[n]=1})});
  var f=[first];t.forEach(function(n){if(n!=="Details"&&!used[n]&&extraFirst.indexOf(n)<0)f.push(n)});extraFirst.forEach(function(n){if(t.indexOf(n)>=0)f.push(n)});
  var out=[[first,f]];grp.forEach(function(g){var m=g[1].filter(function(n){return t.indexOf(n)>=0});if(m.length)out.push([g[0],m])});return out}
function eTabs(){return grpTabs("Details",EGRP,[])}
function fTabs(){return grpTabs("Overview",FGRP,[])}
/* review 10.12: H gets the E tabs — Overview · Attributes · Latest telemetry · Alarms · Rules · Relations · Activity; tabs outside these groups stay on their own */
function hTabs(){var t=E().tabs,used={},out=[["Overview",["Overview"]]];EGRP.forEach(function(g){g[1].forEach(function(n){used[n]=1})});
  EGRP.forEach(function(g){var m=g[1].filter(function(n){return t.indexOf(n)>=0});if(m.length)out.push([g[0],m])});
  t.forEach(function(n){if(n!=="Details"&&!used[n])out.splice(out.length-(out[out.length-1][0]==="Activity"?1:0),0,[n,[n]])});return out}
function TABS(){var v=V();return v==="h"?hTabs():v==="g"?E().tabs.map(function(n){return [n,[n]]}):v==="e"?eTabs():v==="f"?fTabs():gTabs()}
function HEAD(r,page){return V()==="h"?headH(r,page):V()==="d"?headD(r,page):headE(r,page)}
/* review 27.11: C · Side nav — header and actions as in E, no summary strip, one flat list of sections (no group captions), details as rows */
/* review 27.11: C nav — the main items stay flat; only related entities and technical info get a caption */
var CGRP=[["Related entities",["Relations"]],["Technical",["Events","Audit logs","Version control","Downlinks"]]];
function cNavC(){var t=E().tabs,used={};CGRP.forEach(function(g){g[1].forEach(function(n){used[n]=1})});
  var ORD=["Details","Attributes","Latest telemetry","Calculated fields","Alarms","Alarm rules"],main=t.filter(function(n){return !used[n]}).sort(function(x,y){var a=ORD.indexOf(x),b=ORD.indexOf(y);return (a<0?(x==="Details"?0:0.5):a)-(b<0?0.5:b)||t.indexOf(x)-t.indexOf(y)});
  var out=[["",main]];CGRP.forEach(function(g){var m=g[1].filter(function(n){return t.indexOf(n)>=0});if(m.length)out.push([g[0],m])});return out}
function cFlat(){return [].concat.apply([],cNavC().map(function(g){return g[1]}))}
/* actions under the title: [buttons…], the first one filled when it is the entity's main task; the rest go to ⋮ */
var BAR={device:["Check connectivity","Manage credentials","Manage owner and groups"],asset:["Manage owner and groups"],deviceProfile:["Make device profile default","Export device profile"],assetProfile:["Make asset profile default","Export asset profile"],
  customer:["Manage users","Manage devices","Manage assets"],user:["Login as Customer User","Disable User Account","Manage owner and groups"],role:[],integration:[],converter:["Export converter"],calcField:["Export"],
  edge:["Sync Edge","Install & Connect Instructions","Manage rule chains"],entityView:["Manage owner and groups"],ota:["Download package"],resource:["Download resource"],jsResource:["Download JavaScript resource"],agentProfile:[]};
var BARFILL={device:1,customer:1,user:1,edge:1};
var BARLBL={"Manage credentials":"Credentials","Manage owner and groups":"Owner and groups","Login as Customer User":"Log in as user","Disable User Account":"Disable account","Install & Connect Instructions":"Install instructions",
  "Make device profile default":"Make default","Make asset profile default":"Make default","Export device profile":"Export","Export asset profile":"Export","Export converter":"Export","Export":"Export","Manage rule chains":"Rule chains","Sync Edge":"Sync edge"};
function allActs(){return [].concat.apply([],E().acts).map(plainAct).filter(function(a){return a!=="Open details page"&&!/^Copy .*(Id|key|secret)$/i.test(a)})}
function barActs(){var r=rec(),all=allActs();if(V()==="g"){var b=(BAR[S.ent]||[]).filter(function(a){return all.indexOf(a)>=0});return b.concat(all.filter(function(a){return b.indexOf(a)<0&&!/^Delete/.test(a)})).concat(all.filter(function(a){return /^Delete/.test(a)})).filter(function(a){return !(r.def&&(/default$/.test(a)||/^Delete .*profile$/.test(a)))})}
  return (BAR[S.ent]||[]).filter(function(a){return all.indexOf(a)>=0&&!(r.def&&/default$/.test(a))})}
function menuE(){var bar=barActs(),hid=window.__epBarHid||[],it=[];
  hid.forEach(function(a){it.push({t:sc(a)})});
  var rest=allActs().filter(function(a){return bar.indexOf(a)<0&&!/^Delete/.test(a)}),mng=rest.filter(function(a){return /^Manage /.test(a)}),oth=rest.filter(function(a){return !/^Manage /.test(a)});
  if(oth.length){if(it.length)it.push("-");oth.forEach(function(a){it.push({t:sc(a)})})}
  if(mng.length){if(it.length)it.push("-");mng.forEach(function(a){it.push({t:sc(a)})})}
  var del=allActs().filter(function(a){return /^Delete/.test(a)});if(del.length){if(it.length)it.push("-");del.forEach(function(a){it.push({t:sc(a),danger:1})})}return it}
function headE(r,page){var e=E(),bar=barActs();
  return '<header class="epd-head epe-head">'+(page?'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep2-back" title="Back to '+e.title.toLowerCase()+'" data-ep="back">'+mi("arrow_back")+'</button>':'')+
    '<span class="epd-av" data-ent="'+S.ent+'">'+mi(EICON[S.ent]||"category")+'</span><div class="epd-titles"><div class="epd-tline"><h2 class="epd-title" title="'+q(r.n)+'">'+r.n+'</h2>'+statusChip(r)+'</div><span class="epd-sub">'+e.name+'</span></div><span class="flex-1"></span>'+
    '<div class="epd-acts">'+(page?'':'<a class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-newtab" title="Open in a new tab" href="javascript:void(0)" data-ptab-open>'+mi("tab")+'</a><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Open details page" data-ep="page">'+mi("open_in_full")+'</button>')+
    '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Go to help page">'+mi("help")+'</button>'+
    (page?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Close" data-ep="close">'+mi("close")+'</button>')+'</div></header>'+
    '<div class="epe-bar'+(page?' epe-page':'')+'">'+bar.map(function(a,i){var ic=micon(a);return '<button class="mdc-button '+(i===0&&BARFILL[S.ent]?'mdc-button--unelevated':'mdc-button--outlined')+' epe-btn" data-act="'+q(a)+'" title="'+q(sc(a))+'">'+(ic?icon(ic):'')+'<span class="mdc-button__label">'+(BARLBL[a]||sc(a))+'</span></button>'}).join("")+
    (V()==="g"?'':'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base epe-more" title="More actions" data-menu="moreE">'+mi("more_vert")+'</button>')+'</div>'}
/* buttons that don't fit the panel width move into ⋮ (last first) */
function fitBar(){window.__epBarHid=[];if(V()==="g"){$$(".epe-bar .epe-btn").forEach(function(x){x.style.display=""});return}$$(".epe-bar").forEach(function(b){var btns=$$(".epe-btn",b);btns.forEach(function(x){x.style.display=""});
  /* the bar starts where the name starts (panel and page, with or without the back button) */
  /* review 27.11: no extra side padding — the bar starts at the header edge */b.style.paddingLeft="";
  for(var i=btns.length-1;i>=0&&b.scrollWidth>b.clientWidth+1;i--){btns[i].style.display="none";window.__epBarHid.unshift(btns[i].getAttribute("data-act"))}})}
addEventListener("resize",function(){clearTimeout(window.__epFB);window.__epFB=setTimeout(fitBar,60)});
/* F · Overview: what changes (latest telemetry, active alarms) first, then the field sections */
function activeAlarms(r){var a=[];if(S.ent==="device"&&r.st===0)a.push(["Device inactive","warning","Warning"]);if(S.ent==="edge"&&r.st===0)a.push(["Edge disconnected","major","Major"]);return a}
function overviewF(r){var t=E().tabs,secs=detailsSecs(r),cards="";
  if(t.indexOf("Latest telemetry")>=0){var tel=r.st!==0?telOf(r):[];
    cards+='<div class="epd-sec epf-card"><div class="epd-sech">'+mi("timeline")+'<span>Latest telemetry</span><span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="Data" data-gsub="Latest telemetry"><span class="mdc-button__label">View all</span></button></div>'+
      (tel.length?tel.slice(0,4).map(function(k,i){return '<div class="epd-row"><span class="epd-k">'+k[0]+'</span><span class="epd-v">'+k[1]+'<span class="epf-time">'+(i+1)+' min ago</span></span></div>'}).join(""):'<div class="epd-row epf-empty">No telemetry yet</div>')+'</div>'}
  if(t.indexOf("Alarms")>=0){var al=activeAlarms(r);
    cards+='<div class="epd-sec epf-card"><div class="epd-sech">'+mi("notifications")+'<span>Active alarms</span>'+(al.length?'<span class="epf-count">'+al.length+'</span>':'')+'<span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="Alarms"><span class="mdc-button__label">View all</span></button></div>'+
      (al.length?al.map(function(a){return '<div class="epd-row"><span class="epd-k">'+a[0]+'</span><span class="epd-v"><span class="eg-tdchip eg-td-'+a[1]+'">'+a[2]+'</span><span class="epf-time">12 h ago</span></span></div>'}).join(""):'<div class="epd-row epf-empty">No active alarms</div>')+'</div>'}
  /* what changes comes first; the fields follow */
  return cards+secs.join("")}

/* the earlier aside list on the details page was replaced by the real list (PGLIST); this only cleans it up */
function pageListOff(){var old=$("#eplList");if(old)old.remove();var pc=$(".eg-pagecard");if(pc)pc.classList.remove("epl-on")}


/* ================================================================
   AI ASSISTANT (review 01.12): a small ✦ button in the entity header opens the assistant as a column on the right
   (as in the platform: New chat ▾ · new chat · close; empty state, suggestions for this entity, input)
   ================================================================ */
var AISUG={device:["Suggest alarm rules","Device inactivity alarm"],asset:["Suggest calculated fields","Create a dashboard"],deviceProfile:["Suggest alarm rules","Explain transport configuration"],assetProfile:["Suggest alarm rules","Suggest calculated fields"],
  customer:["Create a customer dashboard","Notify on new alarms"],user:["Explain this user's permissions","Notify this user on alarms"],role:["Explain these permissions","Create a read-only role"],integration:["Why is it pending?","Check the uplink converter"],
  converter:["Explain this decoder","Test with a sample payload"],calcField:["Explain this expression","Suggest an output key"],edge:["Why is it inactive?","Sync this edge"]};
var AIBOT='<svg class="ep-aibot" viewBox="0 0 64 64" width="72" height="72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M14 30a18 18 0 0 1 36 0"/><rect x="9" y="27" width="6" height="12" rx="3" fill="currentColor" stroke="none"/><rect x="49" y="27" width="6" height="12" rx="3" fill="currentColor" stroke="none"/><rect x="20" y="22" width="24" height="24" rx="2"/><path d="M26 22v-6M38 22v-6M26 46v8M38 46v8M14 40h6M44 40h6"/><circle cx="28" cy="33" r="2" fill="currentColor"/><circle cx="36" cy="33" r="2" fill="currentColor"/><path d="M28 39q4 3 8 0"/><path d="M50 38q0 8-12 8"/><circle cx="35" cy="46" r="3" fill="currentColor" stroke="none"/></svg>';
/* review 01.12: floating, movable window by default (as in Grafana Assistant); can be docked as a column on the right */
function aiFloat(){return (S.aiMode||"float")==="float"}
function aiPlace(x,y){var el=$("#epAi");if(!el)return;x=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,x));y=Math.max(8,Math.min(innerHeight-el.offsetHeight-8,y));el.style.left=x+"px";el.style.top=y+"px";return [x,y]}
/* review 02.12: the assistant is the platform's own chat panel (ThingsBoard ui-ngx: tb-ai-chat variant="panel", docked) —
   same markup, classes and compiled styles; welcome copy and examples per entity type come from its en_US locale */
var TBW={device:{t:"Ask about {{name}}",l:"Its telemetry, alarms and settings, or what to set up next.",s:"How is this device doing?",x:[["Show its latest telemetry","Show the latest telemetry of this device."],["Set up an alarm","Set up an alarm rule for this device."],["Build its dashboard","Build a dashboard for this device."]]},
  asset:{t:"Ask about {{name}}",l:"Its telemetry, alarms and calculated fields, or a dashboard for it.",s:"How is this asset doing?",x:[["Show its latest telemetry","Show the latest telemetry of this asset."],["Add a calculated field","Add a calculated field to this asset."],["Build its dashboard","Build a dashboard for this asset."]]},
  deviceProfile:{t:"Ask about {{name}}",l:"Alarm rules and calculated fields for its devices.",s:"Set up an alarm rule for this device profile.",x:[["List its devices","Which devices use this profile?"],["Set up an alarm","Set up an alarm rule for this device profile."],["Add a calculated field","Add a calculated field to this device profile."]]},
  assetProfile:{t:"Ask about {{name}}",l:"Alarm rules and calculated fields for its assets.",s:"Set up an alarm rule for this asset profile.",x:[["List its assets","Which assets use this profile?"],["Set up an alarm","Set up an alarm rule for this asset profile."]]},
  customer:{t:"Ask about {{name}}",l:"Its users, what it can see, its devices and dashboards.",s:"Add a user to this customer",x:[["Add a user","Add a read-only user to this customer."],["Share a dashboard","Share a dashboard with this customer, with the devices it shows."],["List its devices","Which devices does this customer own?"]]},
  user:{t:"Ask about {{name}}",l:"What this user can see and do, and the notifications it gets.",s:"What can this user see and do?",x:[["Check their access","What can this user see and do?"],["Notify this user","Notify this user when a critical alarm is raised."]]},
  role:{t:"Ask about {{name}}",l:"What it allows, and who has it.",s:"What does this role allow, and who has it?",x:[["Explain it","What does this role allow, and who has it?"]]},
  integration:{t:"Ask about {{name}}",l:"Connect devices through it.",s:"Help me connect a device through this integration.",x:[["Connect a device","Help me connect a device through this integration."]]},
  converter:{t:"Ask about {{name}}",l:"Connect devices through an integration that uses it.",s:"Help me connect a device using this converter.",x:[["Connect a device","Help me connect a device using this converter."]]},
  calcField:{t:"Ask about {{name}}",l:"What it computes, or how to change it.",s:"Explain this calculated field",x:[["Explain this field","Explain what this calculated field computes and from which keys."]]},
  edge:{t:"Ask about {{name}}",l:"Its connection, what is assigned to it, and how to install or upgrade it.",s:"Is this edge connected, and is anything waiting to reach it?",x:[["Connection","Is this edge connected, and are any downlinks failing?"],["What it receives","What is assigned to this edge, and is anything missing?"],["Install it","How do I install this edge with Docker?"]]}};
var TBWL={device:{t:"Ask about your devices",l:"Find devices, check how they are doing, or connect a new one.",s:"Which of my devices are inactive?",x:[["Find inactive devices","Which of my devices are inactive?"]]},
  asset:{t:"Ask about your assets",l:"Their telemetry and alarms, or a dashboard to watch them.",s:"Build a dashboard for my assets.",x:[["Find assets with alarms","Which of my assets have active alarms?"],["Build a hierarchy","Create an asset for each of my buildings and put their devices under them."]]},
  deviceProfile:{t:"Ask about your device profiles",l:"Alarm rules and calculated fields for the devices of a profile.",s:"Suggest alarm rules for my device profiles.",x:[["Find profiles without alarms","Which of my device profiles have no alarm rules?"]]},
  assetProfile:{t:"Ask about your asset profiles",l:"Alarm rules and calculated fields for the assets of a profile.",s:"Suggest alarm rules for my asset profiles.",x:[["Find profiles without alarms","Which of my asset profiles have no alarm rules?"],["Create a profile","Create an asset profile for buildings with its own default dashboard."]]},
  customer:{t:"Ask about your customers",l:"Add customers and their users, share devices and dashboards with them, or see how their equipment is doing.",s:"Create customer bob@acme.com",x:[["Add a customer","Create a customer Acme with an administrator user bob@acme.com."],["Find customers with alarms","Which customers have devices with active alarms?"]]},
  user:{t:"Ask about your users",l:"Add users, give them the right access, or see who gets notified.",s:"Add a user john@acme.com to customer Acme",x:[["Add a user","Add a tenant administrator user."],["Find who gets alarms","Which users receive alarm notifications?"]]},
  role:{t:"Ask about your roles",l:"What each role allows, or a new role for what your users need.",s:"Which roles do I have, and what do they allow?",x:[["Create a role","Create a role that can see devices and dashboards but change nothing."],["Explain the roles","Which roles do I have, and what do they allow?"]]},
  integration:{t:"Ask about your integrations",l:"Connect devices through an integration.",s:"Help me connect a device through an integration.",x:[["Connect a device","Help me connect a device through an integration."]]},
  converter:{t:"Ask about your converters",l:"Connect devices through an integration and its converters.",s:"Help me connect a device through an integration.",x:[["Connect a device","Help me connect a device through an integration."]]},
  calcField:{t:"Ask about calculated fields",l:"What they compute, or a new one worth setting up.",s:"Review my devices and suggest calculated fields worth setting up.",x:[]},
  edge:{t:"Ask about your edges",l:"Check which edges are connected, add one, or set up what each edge receives.",s:"Which of my edges are offline?",x:[["Offline edges","Which of my edges are offline, and since when?"],["Add an edge","Add a new edge and tell me how to install it with Docker."]]}};
function tbWelcome(){var list=S.screen==="list",w=(list?TBWL:TBW)[S.ent];
  if(!w)return {t:"Ask about this page",l:"What is on it, what to change, or something new.",s:null,x:[]};
  return {t:w.t.replace("{{name}}",list?"":rec().n),l:w.l,s:w.s,x:w.x}}
/* review 02.12: the panel markup is the one from the Edge management prototype (pd-fx116: the platform's side panel ported from ui-ngx —
   ai-assistant-panel, ai-chat panel variant, ai-prompt-input docked, ai-mark, ai-spark), so both prototypes show the same assistant */
function aipIc(n,c){return '<mat-icon class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color'+(c?' '+c:'')+'">'+n+'</mat-icon>'}
var AIP_STARS={big:[9.1,11.85,6.8],top:[17.8,5.95,3.6],low:[17.8,17.75,3.6]},aipN=0;
function aipSp(cx,cy,r,w,tip){w=w==null?.55:w;tip=tip==null?.1:tip;var f=function(p){return p[0].toFixed(2)+" "+p[1].toFixed(2)},inner=r*w,T=[],C=[],i;
  for(i=0;i<4;i++){var a=i*90*Math.PI/180;T.push([cx+r*Math.sin(a),cy-r*Math.cos(a)]);var b=(i*90+45)*Math.PI/180,d=2*inner-r/Math.SQRT2;C.push([cx+d*Math.sin(b),cy-d*Math.cos(b)])}
  var al=function(p0,c,p2,t){return [(1-t)*(1-t)*p0[0]+2*(1-t)*t*c[0]+t*t*p2[0],(1-t)*(1-t)*p0[1]+2*(1-t)*t*c[1]+t*t*p2[1]]},A=[],B=[];
  for(i=0;i<4;i++){var n=(i+1)%4;A[i]=al(T[i],C[i],T[n],tip);B[n]=al(T[i],C[i],T[n],1-tip)}
  var s="M"+f(A[0]);for(i=0;i<4;i++){var n2=(i+1)%4;s+="Q"+f(C[i])+" "+f(B[n2])+"Q"+f(T[n2])+" "+f(A[n2])}return s+"Z"}
function aipSt(k,w,t){var v=AIP_STARS[k];return aipSp(v[0],v[1],v[2],w,t)}
function aipSpark(){var id="epAipInk"+(++aipN),ph=-(Date.now()%8000),pin=function(k){return [aipSt(k),aipSt(k,.51),aipSt(k),aipSt(k,.51),aipSt(k)]};
  var parts=[[[aipSt("big"),aipSt("big",.61,.14),aipSt("big")],ph],[pin("top"),ph],[pin("low"),ph+2000]];
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="22" y2="22"><stop offset="0"/><stop offset=".5"/><stop offset="1"/></linearGradient></defs>'+
    parts.map(function(p){var fr=p[0];return '<path d="'+fr[0]+'" fill="url(#'+id+')"><animate attributeName="d" dur="8000ms" repeatCount="indefinite" calcMode="spline" begin="'+p[1]+'ms" keyTimes="'+fr.map(function(_,i){return (i/(fr.length-1)).toFixed(3)}).join(";")+'" keySplines="'+fr.slice(1).map(function(){return "0.42 0 0.58 1"}).join(";")+'" values="'+fr.join(";")+'"/></path>'}).join("")+'</svg>'}
function aipGlyph(){var id="epAipG"+(++aipN);return '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="22" y2="22"><stop offset="0"/><stop offset=".5"/><stop offset="1"/></linearGradient></defs><path fill="url(#'+id+')" d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"/></svg>'}
function aipMark(sz){return '<span class="tb-mk'+(sz>=44?' lg':'')+'" style="--m:'+sz+'px" aria-hidden="true">'+(sz>=44?aipSpark():aipGlyph())+'</span>'}
function aiHtml(){var w=tbWelcome(),msgs=window.__epAiMsgs||[],fl=aiFloat(),el=$("#epAi"),full=!!(el&&el.classList.contains("full"));
  var body=msgs.length?'<div class="eg-aip-log">'+msgs.map(function(m){return m[0]==="user"?'<div class="eg-aip-user"><div class="msg">'+m[1]+'</div></div>':'<div class="eg-aip-bot">'+aipMark(24)+'<div>'+m[1]+'</div></div>'}).join("")+'</div>':
    '<div class="eg-aip-new">'+aipMark(44)+'<h3>'+q(w.t)+'</h3><p>'+q(w.l)+'</p>'+(w.x.length?'<div class="eg-aip-prompts" role="list">'+w.x.map(function(x){return '<button type="button" class="eg-aip-prompt" role="listitem" data-aia="ask" data-msg="'+q(x[1])+'">'+aipIc("chat_bubble_outline")+'<span>'+q(x[0])+'</span>'+aipIc("arrow_upward","go")+'</button>'}).join("")+'</div>':'')+'</div>';
  var ghost=msgs.length?"Add something, or ask what happened…":(w.s||"Ask about your devices, dashboards and alarms, or connect something new…");
  return (fl||full?'':'<div class="eg-aip-grip" title="Drag to resize · double-click to reset"></div>')+
    '<header class="eg-aip-head" title="'+(fl?'Drag to move':'')+'">'+aipMark(32)+'<span class="eg-aip-name">'+(msgs.length?String(msgs[0][1]).replace(/<[^>]+>/g,"").slice(0,40):"New chat")+'</span><div class="eg-aip-acts">'+
      '<button type="button" class="eg-aip-ib more" title="Chats and this chat" data-aia="menu">'+aipIc("more_vert")+'</button>'+
      (fl?'':'<button type="button" class="eg-aip-ib" title="'+(full?'Exit full screen':'Open full screen')+'" data-aia="full">'+aipIc(full?"fullscreen_exit":"fullscreen")+'</button>')+
      (full?'':'<button type="button" class="eg-aip-ib" title="Close" data-aia="close">'+aipIc("close")+'</button>')+'</div></header>'+
    '<div class="eg-aip-body'+(msgs.length?'':' empty')+'">'+body+
      '<div class="eg-aip-composer"><div class="eg-aip-cmp"><div class="eg-aip-row"><span class="eg-aip-chev" aria-hidden="true"></span>'+
        '<div class="eg-aip-ghost" aria-hidden="true"><span>'+q(ghost)+'</span>'+(msgs.length||!w.s?'':'<kbd>Tab</kbd>')+'</div>'+
        '<textarea rows="2" spellcheck="false" aria-label="Ask the assistant"></textarea>'+
        '<button type="button" class="eg-aip-send" title="Send" data-aia="send"><svg viewBox="0 0 24 24"><path d="M20 4v7a4 4 0 0 1-4 4H4"/><polyline points="9 10 4 15 9 20"/></svg></button></div>'+
      '<div class="eg-aip-foot"><button type="button" class="eg-aip-tool" title="Add files">'+aipIc("attach_file")+'</button>'+
        '<label class="eg-aip-auto'+(window.__epAiAuto?' on':'')+'" data-aia="auto" title="Approve every action without asking"><span class="track"><span class="knob">'+aipIc("bolt")+'</span></span><span class="label">Auto-approve</span></label>'+
        '<span class="sp"></span><button type="button" class="eg-aip-tool" title="Keyboard shortcuts">'+aipIc("keyboard")+'</button></div></div></div></div>'}
/* review 01.12: the AI button lives in the platform header (top toolbar), next to Fullscreen / Notifications */
function aiTopBtn(){var t=$("#epAiTop");if(!t){var fs=$('.tb-main-toolbar .mat-toolbar-tools button[title="Fullscreen"]');if(!fs)return;fs.insertAdjacentHTML("beforebegin",'<button type="button" class="ep-aibtn eg-aibtn eg-aimarkbtn" id="epAiTop" title="AI assistant" aria-label="AI assistant" data-ep="ai"><span class="eg-aimark" aria-hidden="true"><svg viewBox="0 0 24 24"><defs><linearGradient id="epAiTopInk" gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="22" y2="22"><stop offset="0"/><stop offset=".5"/><stop offset="1"/></linearGradient></defs><path fill="url(#epAiTopInk)" d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"/></svg></span></button>');t=$("#epAiTop")}
  t.style.display=NEW()?"":"none";t.classList.toggle("on",!!S.ai&&NEW());t.classList.toggle("eg-aibtn-on",!!S.ai&&NEW())}
window.aiW=function(){return aiW()};window.aiFloat=function(){return aiFloat()};function aiW(){var m=$(".tb-main"),left=m?m.getBoundingClientRect().left:0,max=Math.max(320,innerWidth-left-(window.epMinContent?epMinContent():560));return Math.max(320,Math.min(S.aiW||364,max))}
/* docked = the platform's side panel: full height on the right, the whole page (top bar included) makes room; floating = a window you drag by its header */
function renderAI(){var root=$(".tb-root"),el=$("#epAi");var on=!!S.ai&&NEW(),fl=aiFloat();if(!on||fl)root.classList.remove("ep-aion","ep-aiover");aiTopBtn();
  if(window.epRelayout)epRelayout();document.documentElement.style.setProperty("--ep-aiw",aiW()+"px");
  if(!on){if(el&&!el.classList.contains("ep-ai-leave")){el.classList.add("ep-ai-leave");el.classList.remove("open");setTimeout(function(){if(el.parentNode&&!S.ai)el.remove()},420)}return}
  var fresh=!el||el.classList.contains("ep-ai-leave");if(el&&el.classList.contains("ep-ai-leave"))el.remove();
  if(fresh){el=document.createElement("aside");el.id="epAi";el.setAttribute("aria-label","AI Assistant");document.body.appendChild(el)}
  var wasOpen=!fresh&&el.classList.contains("open");
  el.className="eg-aip"+(fl?" ep-aipfloat":"")+(fl&&S.rad==="12"?" ep-r12-ai":"")+(wasOpen?" open":"");if(!fl){el.style.left="";el.style.top=""}
  if(window.__epAiKey!==S.ent+"/"+S.row+"/"+S.screen){window.__epAiMsgs=[];window.__epAiKey=S.ent+"/"+S.row+"/"+S.screen}
  el.innerHTML=aiHtml();$$(".ep-aibtn").forEach(function(b){b.classList.toggle("on",on)});
  if(fl){if(S.aiPos)aiPlace(S.aiPos[0],S.aiPos[1]);else aiPlace(innerWidth-el.offsetWidth-24,innerHeight-el.offsetHeight-88)}
  el.classList.toggle("ep-aipover",!fl&&root.classList.contains("ep-aiover"));
  if(!wasOpen){void el.offsetWidth;el.classList.add("open")}}
/* drag by the header (floating only) */
(function(){var st=null;
  document.addEventListener("pointerdown",function(ev){var h=ev.target.closest&&ev.target.closest("#epAi.ep-aipfloat .eg-aip-head");if(!h||ev.target.closest("button"))return;var el=$("#epAi"),r=el.getBoundingClientRect();st={dx:ev.clientX-r.left,dy:ev.clientY-r.top};el.classList.add("dragging");ev.preventDefault()});
  document.addEventListener("pointermove",function(ev){if(st)aiPlace(ev.clientX-st.dx,ev.clientY-st.dy)});
  document.addEventListener("pointerup",function(){if(!st)return;var el=$("#epAi"),r=el.getBoundingClientRect();S.aiPos=[Math.round(r.left),Math.round(r.top)];save();st=null;el.classList.remove("dragging")});
  addEventListener("resize",function(){var el=$("#epAi");if(el&&aiFloat()&&S.aiPos)aiPlace(S.aiPos[0],S.aiPos[1])})})();
function aiRe(){var el=$("#epAi");if(!el)return;el.innerHTML=aiHtml();var b=$(".eg-aip-body",el);if(b&&(window.__epAiMsgs||[]).length)b.scrollTop=b.scrollHeight}
function aiSend(text){text=(text||"").trim();if(!text)return;var r=rec(),e=E();window.__epAiMsgs=(window.__epAiMsgs||[]).concat([["user",q(text)],["bot","Looking at <b>"+q(S.screen==="list"?e.name:r.n)+"</b> ("+e.name.toLowerCase()+") … In the prototype the assistant doesn't answer — this shows where the conversation goes."]]);aiRe()}
document.addEventListener("click",function(ev){var o=ev.target.closest&&ev.target.closest(".ep-ai-o");if(o&&NEW()){ev.stopPropagation();S.ai=1;save();renderAI();return}});
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("#epAi [data-aia]"),menu=$("#epAi .eg-aip-menu");
  if(menu&&!(ev.target.closest&&ev.target.closest(".eg-aip-menu"))&&!(t&&t.getAttribute("data-aia")==="menu"))menu.remove();
  if(!t)return;ev.stopPropagation();var k=t.getAttribute("data-aia"),el=$("#epAi");
  if(k==="menu"){if(menu){menu.remove();return}$(".eg-aip-head",el).insertAdjacentHTML("beforeend",'<div class="eg-aip-menu"><button type="button" data-aia="new">'+aipIc("add")+'New chat</button><button type="button" data-aia="none">'+aipIc("history")+'All chats</button><button type="button" data-aia="mode">'+aipIc(aiFloat()?"view_sidebar":"picture_in_picture")+(aiFloat()?'Dock to the side':'Open as a window')+'</button></div>');return}
  if(k==="none"){if(menu)menu.remove();return}
  if(k==="new"){window.__epAiMsgs=[];aiRe();return}
  if(k==="mode"){S.aiMode=aiFloat()?"dock":"float";save();var keep=window.__epAiMsgs;el.remove();renderAI();window.__epAiMsgs=keep;aiRe();setTimeout(function(){try{dispatchEvent(new Event("resize"))}catch(e){}},420);return}
  if(k==="full"){var on=!el.classList.contains("full"),m=$(".tb-main");if(on){el.style.left=(m?m.getBoundingClientRect().left:0)+"px";el.style.width="auto"}else{el.style.left="";el.style.width=""}el.classList.toggle("full",on);aiRe();return}
  if(k==="close"){window.__epAiMsgs=[];el.classList.remove("full");el.style.left="";el.style.width="";S.ai=0;save();renderAI();setTimeout(function(){try{dispatchEvent(new Event("resize"))}catch(e){}},420);return}
  if(k==="ask"){aiSend(t.getAttribute("data-msg"));return}
  if(k==="send"){var ta=$("#epAi textarea");aiSend(ta&&ta.value);return}
  if(k==="auto"){ev.preventDefault();window.__epAiAuto=!window.__epAiAuto;t.classList.toggle("on",!!window.__epAiAuto);return}},true);
document.addEventListener("input",function(ev){var ta=ev.target.closest&&ev.target.closest("#epAi textarea");if(ta)ta.closest(".eg-aip-cmp").classList.toggle("has-text",!!ta.value.trim())});
document.addEventListener("keydown",function(ev){var ta=ev.target.closest&&ev.target.closest("#epAi textarea");if(!ta)return;var w=tbWelcome();
  if(ev.key==="Tab"&&!ta.value&&!(window.__epAiMsgs||[]).length&&w.s){ev.preventDefault();ta.value=w.s;ta.closest(".eg-aip-cmp").classList.add("has-text");return}
  if(ev.key==="Enter"&&!ev.shiftKey){ev.preventDefault();aiSend(ta.value)}});
/* resize by the grip on the panel's left edge; double-click resets to 364px */
(function(){var st=null;
  document.addEventListener("pointerdown",function(ev){var g=ev.target.closest&&ev.target.closest("#epAi .eg-aip-grip");if(!g)return;st={x:ev.clientX,w:aiW()};$("#epAi").classList.add("resizing");$(".tb-root").classList.add("ep-airesizing");ev.preventDefault()});
  document.addEventListener("pointermove",function(ev){if(!st)return;var max=window.epAiMax?epAiMax():720;
    S.aiW=Math.round(Math.max(320,Math.min(Math.max(320,max),st.w+(st.x-ev.clientX))));document.documentElement.style.setProperty("--ep-aiw",S.aiW+"px");if(window.epRelayout)epRelayout()});
  document.addEventListener("pointerup",function(){if(!st)return;st=null;save();$("#epAi").classList.remove("resizing");$(".tb-root").classList.remove("ep-airesizing");try{dispatchEvent(new Event("resize"))}catch(e){}});
  document.addEventListener("dblclick",function(ev){if(ev.target.closest&&ev.target.closest("#epAi .eg-aip-grip")){S.aiW=0;save();document.documentElement.style.setProperty("--ep-aiw","364px");if(window.epRelayout)epRelayout()}})})();
addEventListener("resize",function(){if(S.ai&&!aiFloat()){document.documentElement.style.setProperty("--ep-aiw",aiW()+"px")}});

/* audit 02.12: one content transition everywhere. Whatever replaces the content under the tabs — another tab, a sub-tab, another row,
   another entity type, a group in the list — enters the same way (fade + 6px rise, --ep-dur-in). Side panel, details page, every version. */
(function(){var last={};
  function play(el){if(!el)return;el.classList.remove("ep-cin");void el.offsetWidth;el.classList.add("ep-cin")}
  document.addEventListener("animationend",function(ev){if(ev.animationName==="epCin"&&ev.target.classList)ev.target.classList.remove("ep-cin")},true);
  function bodies(root){return [].filter.call(root.querySelectorAll(".ep-body,.tb-details-body,.tb-page-body,.ep2-cbody"),function(b){return b.offsetParent&&!(b.parentElement.closest(".ep-body,.tb-details-body,.tb-page-body,.ep2-cbody"))})}
  function run(){var scr=S.screen,k={view:scr+"|"+S.ver,row:S.ent+"|"+S.row,tab:S.tab+"|"+S.gtab,sub:String(S.sub||"")+"|"+(S.relv||""),list:S.ent+"|"+(S.grp||"")+"|"+(S.own||"")+"|"+S.data};
    var root=scr==="panel"?$("#egDrawer"):scr==="page"?$('.eg-screen[data-eg="page"] .eg-pagecard'):null,first=!last.view;
    if(!first&&k.list!==last.list){play($('.eg-screen[data-eg="list"] .ep-tbl')||$('.eg-screen[data-eg="list"] mat-table'))}
    if(!first&&root&&k.view!==last.view&&window.epSkelShow){var bd0=bodies(root)[0];if(bd0)window.epSkelShow(bd0,function(){play(bd0)})}
    if(!first&&root&&k.view===last.view){
      if(k.row!==last.row){var bd=bodies(root)[0];if(bd&&window.epSkelShow){window.epSkelShow(bd,function(){play(bd)})}
        [].forEach.call(root.children,function(c){if(c.offsetParent&&c!==bd)play(c)})}
      else if(k.tab!==last.tab){bodies(root).forEach(play)}
      else if(k.sub!==last.sub){bodies(root).forEach(function(b){[].forEach.call(b.children,function(c){if(!c.classList.contains("ep2-subs")&&!c.classList.contains("tb-toggle-header"))play(c)})})}}
    last=k}
  var T=0,mo=new MutationObserver(function(){if(T)return;T=1;Promise.resolve().then(function(){T=0;try{run()}catch(e){}})});
  function arm(){var d=$("#egDrawer"),pc=$('.eg-screen[data-eg="page"] .eg-pagecard'),l=$('.eg-screen[data-eg="list"]');[d,pc,l].forEach(function(x){if(x)mo.observe(x,{childList:true,subtree:true})});run()}
  if(document.readyState==="complete")arm();else addEventListener("load",arm,{once:true})})();

/* 03.12 review: multi-page view — "Open in a new tab" adds a browser-like page tab above the header; tabs switch between pages, + adds a page, × closes */
(function(){
  var ICO={device:"devices_other",asset:"domain",edge:"router",customer:"supervisor_account",user:"account_circle",entityView:"view_quilt",deviceProfile:"memory",assetProfile:"domain",integration:"input",converter:"transform",calcField:"functions",role:"security",ota:"system_update",resource:"folder",jsResource:"javascript",agentProfile:"smart_toy"};
  var KEYS=["ent","row","screen","gtab","sub","tab"];
  function snap(){var o={};KEYS.forEach(function(k){o[k]=S[k]});return o}
  function load(o){KEYS.forEach(function(k){if(o[k]!==undefined)S[k]=o[k]});S.edit="0";S.editSec=-1;S.dEdit=false}
  function title(o){var e=ENT[o.ent];if(!e)return "Page";if(o.screen!=="page")return e.title;var r=e.rows[o.row]||e.rows[0];return r?r.n:e.name}
  function ensure(){if(!S.ptabs||!S.ptabs.length){S.ptabs=[snap()];S.pti=0}}
  function render(){var m=document.querySelector(".tb-main");if(!m)return;var bar=document.getElementById("epPTabs"),on=S.ptabs&&S.ptabs.length>1;
    document.querySelector(".tb-root").classList.toggle("ep-ptabs",!!on);
    if(!on){if(bar)bar.remove();return}
    S.ptabs[S.pti]=snap();
    if(!bar){bar=document.createElement("div");bar.id="epPTabs";m.insertBefore(bar,m.firstChild)}
    bar.innerHTML=S.ptabs.map(function(o,i){var t=title(o);return '<div class="ep-ptab'+(i===S.pti?' on':'')+'" data-pti="'+i+'" title="'+q(t)+'">'+mi(o.screen!=="page"?"list":(ICO[o.ent]||"article"))+'<span class="t">'+t+'</span><button class="ep-ptx" data-ptx="'+i+'" title="Close tab">'+mi("close")+'</button></div>'}).join("")+
      '<span class="ep-ptsp"></span><button class="ep-ptmore" data-ptmore title="Tab options">'+mi("more_vert")+'</button>'}
  var sh=show;show=function(){var r=sh.apply(this,arguments);try{render()}catch(e){}return r};
  function sw(i){S.ptabs[S.pti]=snap();S.pti=i;load(S.ptabs[i]);save();show()}
  document.addEventListener("click",function(ev){var t=ev.target;
    var op=t.closest&&t.closest("[data-ptab-open]");if(op){ev.preventDefault();ev.stopPropagation();ensure();S.ptabs[S.pti]=snap();
      var o=snap();o.screen="page";S.ptabs.push(o);S.pti=S.ptabs.length-1;load(o);save();show();return}
    var x=t.closest&&t.closest("[data-ptx]");if(x){ev.preventDefault();ev.stopPropagation();var i=+x.getAttribute("data-ptx");S.ptabs[S.pti]=snap();S.ptabs.splice(i,1);
      if(i<S.pti||S.pti>=S.ptabs.length)S.pti=Math.max(0,S.pti-(i<S.pti?1:0));if(S.pti>=S.ptabs.length)S.pti=S.ptabs.length-1;load(S.ptabs[S.pti]);save();show();return}
    var ad=t.closest&&t.closest("[data-ptadd]");if(ad){ev.preventDefault();ev.stopPropagation();ensure();S.ptabs[S.pti]=snap();var o2={ent:S.ent,row:0,screen:"list",gtab:"Details",sub:"",tab:0};S.ptabs.push(o2);S.pti=S.ptabs.length-1;load(o2);save();show();return}
    var pm=t.closest&&t.closest("[data-ptmore]");if(pm){ev.preventDefault();ev.stopPropagation();var old=$(".ep-ptmenu");if(old){old.remove();return}
      var r=pm.getBoundingClientRect(),m=document.createElement("div");m.className="ep-ptmenu";m.innerHTML='<button data-ptall="others">Close other tabs</button><button data-ptall="all">Close all tabs</button>';
      m.style.top=(r.bottom+4)+"px";m.style.right=(innerWidth-r.right)+"px";document.body.appendChild(m);return}
    var pa=t.closest&&t.closest("[data-ptall]");if(pa){ev.preventDefault();ev.stopPropagation();var md=pa.getAttribute("data-ptall");$(".ep-ptmenu").remove();
      if(md==="others"){S.ptabs=[snap()];S.pti=0}else{S.ptabs=[];S.pti=0;S.screen="list";S.edit="0"}save();show();return}
    if(!(t.closest&&t.closest(".ep-ptmenu"))){var om=$(".ep-ptmenu");if(om)om.remove()}
    var tb=t.closest&&t.closest("[data-pti]");if(tb){ev.preventDefault();ev.stopPropagation();var j=+tb.getAttribute("data-pti");if(j!==S.pti)sw(j)}},true);
  try{render()}catch(e){}
})();

/* ================================================================
   H · Overview (review 03.12, preset 3) — as the Edge overview page, without a dashboard:
   each entity type gets its own overview (key numbers, what changes, related items, recent activity).
   Full page: the header lives in the top bar (breadcrumbs, name, status, main action + ⋮); no avatar, no icons.
   Side panel: the same blocks in one column.
   ================================================================ */
var bodyD0=bodyD;bodyD=function(r){if(V()!=="h")return bodyD0(r);var g=curGroup(TABS());if(g[1].length===1)return memberD(g[1][0],r);
  /* review 10.12: grouped tabs (Rules, Activity) — sub-tabs as in E */
  var cur=g[1].indexOf(S.sub)>=0?S.sub:g[1][0];
  return subTabsH(g[1],cur)+memberD(cur,r)};
/* review 10.12: sub-tabs as a second row of tabs (not toggle chips) — H and E */
function subTabsH(L,cur){return '<nav class="ep2-subtabs">'+L.map(function(n){return '<a data-sub="'+n+'"'+(n===cur?' class="active"':'')+'>'+n+'</a>'}).join("")+'</nav>'}
var bodyDsub=bodyD;bodyD=function(r){var h=bodyDsub(r);if(V()!=="e")return h;
  return h.replace(/^<div class="tb-toggle-header ep2-subs">([\s\S]*?)<\/div>/,function(m,inner){var L=[],cur="";inner.replace(/<span class="tb-toggle( checked)?" data-sub="([^"]+)">/g,function(x,c,n){L.push(n);if(c)cur=n});return subTabsH(L,cur)})};
function hMain(){var all=allActs(),b=(BAR[S.ent]||[]).filter(function(a){return all.indexOf(a)>=0&&!/^Delete/.test(a)});return b[0]||""}
function hMoreItems(){var m=hMain(),all=allActs().filter(function(a){return a!==m}),nd=all.filter(function(a){return !/^Delete/.test(a)}),dl=all.filter(function(a){return /^Delete/.test(a)});
  return nd.map(function(a){return {t:BARLBL[a]||sc(a)}}).concat(nd.length&&dl.length?["-"]:[]).concat(dl.map(function(a){return {t:sc(a),danger:1}}))}
var menuItems0=menuItems;menuItems=function(k){if(k==="mngX"){var ic={"Manage agents":"smart_toy"};(E().racts||[]).forEach(function(a){ic[a[1]]=a[0]});return hMngList().map(function(a){var n=sc(a.replace(/^Manage /,""));return {t:n.charAt(0).toUpperCase()+n.slice(1),ic:ic[a]||micon(a)||"tune"}})}return k==="moreH"?hMoreItems():k==="delH"?hAll().filter(function(a){return /^Delete/.test(a)}).map(function(a){return {t:sc(a),ic:"delete",danger:1}}):menuItems0(k)};
function hActs(){var m=hMain();return (m?'<button class="mdc-button mdc-button--outlined eph-main" data-act="'+q(m)+'"><span class="mdc-button__label">'+(BARLBL[m]||sc(m))+'</span></button>':'')+
  '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base eph-more" title="More actions" data-menu="moreH">'+mi("more_vert")+'</button>'}
function headH(r,page){if(page)return "";var e=E();
  return '<header class="epd-head eph-head"><div class="epd-titles"><div class="epd-tline"><h2 class="epd-title" title="'+q(r.n)+'">'+r.n+'</h2>'+statusChip(r)+'</div><span class="epd-sub">'+e.name+'</span></div><span class="flex-1"></span>'+
    '<div class="epd-acts">'+hDelMore()+
    '<a class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-newtab" title="Open in a new tab" href="javascript:void(0)" data-ptab-open>'+mi("tab")+'</a>'+
    '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Open details page" data-ep="page">'+mi("open_in_full")+'</button>'+
    '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Close" data-ep="close">'+mi("close")+'</button></div></header>'+
    /* 03.12 review: actions under the header as small buttons (as in G / E) */
    '<div class="epe-bar eph-bar">'+hBtns()+'</div>'}
/* 03.12 review: variant 3 — every action is a button (nothing in ⋮), Delete last */
function hAll(){var r=rec(),all=allActs(),b=(BAR[S.ent]||[]).filter(function(a){return all.indexOf(a)>=0});
  return b.concat(all.filter(function(a){return b.indexOf(a)<0&&!/^Delete/.test(a)})).concat(all.filter(function(a){return /^Delete/.test(a)})).filter(function(a){return !(r.def&&(/default$/.test(a)||/^Delete .*profile$/.test(a)))})}
function hMngList(){return hAll().filter(function(a){return /^Manage /.test(a)&&!/owner and groups|credentials/i.test(a)})}
function hBtns(){var mg=hMngList(),grp=mg.length>1;return hAll().filter(function(a){return !/^Delete/.test(a)&&!(grp&&mg.indexOf(a)>=0)}).map(function(a){return '<button class="mdc-button mdc-button--outlined epe-btn" data-act="'+q(a)+'" title="'+q(sc(a))+'"><span class="mdc-button__label">'+(BARLBL[a]||sc(a))+'</span></button>'}).join("")+(grp?'<button class="mdc-button mdc-button--outlined epe-btn eph-mng" data-menu="mngX"><span class="mdc-button__label">Manage</span>'+mi("arrow_drop_down")+'</button>':'')+'<button class="mdc-button mdc-button--outlined epe-btn" data-copyid title="Copy '+E().name.toLowerCase()+' ID"><span class="mdc-button__label">Copy ID</span></button>'}
function hActsSmall0(){var m=hMain();return (m?'<button class="mdc-button mdc-button--outlined epe-btn" data-act="'+q(m)+'"><span class="mdc-button__label">'+(BARLBL[m]||sc(m))+'</span></button>':'')+
  '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base epe-more" title="More actions" data-menu="moreH">'+mi("more_vert")+'</button>'}
/* full page: status next to the name in the top bar, main action + ⋮ on its right */
function hTopBar(){var tools=$(".tb-main-toolbar>.mat-toolbar-tools");if(!tools)return;var on=V()==="h"&&S.screen==="page",st=$("#epTopH"),ac=$("#epTopA");
  $(".tb-root").classList.toggle("ep-vhpage",on);
  if(!on){if(st)st.remove();if(ac)ac.remove();var b0=$("#epTopBack");if(b0)b0.remove();return}
  var r=rec(),bc=tools.querySelector(".tb-breadcrumb"),ai=$("#epAiTop");
  if(!st){st=document.createElement("div");st.id="epTopH";if(bc)bc.after(st);else tools.prepend(st)}
  if(!ac){ac=document.createElement("div");ac.id="epTopA";tools.insertBefore(ac,ai||null)}
  /* 03.12 review: back button before the title, as on the Edge page */
  var bk=$("#epTopBack");if(!bk){bk=document.createElement("button");bk.id="epTopBack";bk.className="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base";bk.setAttribute("data-ep","back");tools.insertBefore(bk,bc||tools.firstChild)}
  bk.title="Back to "+E().title.toLowerCase();bk.innerHTML=mi("arrow_back");
  st.innerHTML=statusChip(r);ac.innerHTML=hBtns()+hDelMore()}
var show0h=show;show=function(){var x=show0h.apply(this,arguments);try{hTopBar();var rt=$(".tb-root");rt.classList.toggle("ep-vh",V()==="h");["1","2","3"].forEach(function(k){rt.classList.toggle("ep-pre"+k,String(S.preset)===k)})}catch(e){}return x};

/* --- overview building blocks --- */
function hAgo(k){return ["just now","2 min ago","14 min ago","1 h ago","3 h ago","Yesterday, 18:20","2 d ago","Nov 28, 09:12"][k%8]}
function hStats(a){return '<div class="eph-stats">'+a.map(function(x){return '<div class="eph-stat"><span class="l">'+x[0]+'</span><span class="v'+(x[3]?' '+x[3]:'')+'">'+x[1]+'</span>'+(x[2]?'<span class="s">'+x[2]+'</span>':'')+'</div>'}).join("")+'</div>'}
function hCard(t,body,link,cls){return '<div class="epd-sec eph-card'+(cls?' '+cls:'')+'"><div class="epd-sech"><span>'+t+'</span><span class="flex-1"></span>'+(link?'<button class="mdc-button epd-edit" data-gtab="'+link+'"><span class="mdc-button__label">View all</span></button>':'')+'</div>'+body+'</div>'}
function hRows(a,empty){return a.length?a.map(function(x){return '<div class="epd-row"><span class="epd-k">'+x[0]+'</span><span class="epd-v">'+x[1]+(x[2]?'<span class="epf-time">'+x[2]+'</span>':'')+'</span></div>'}).join(""):'<div class="epd-row epf-empty">'+(empty||"Nothing yet")+'</div>'}
function hBars(seed,label,err){var b="";for(var i=0;i<24;i++){var v=20+((seed*31+i*17)%70)+(i>16?((i*7)%20):0),e=err&&((i*13+seed)%11===0);b+='<i style="height:'+Math.min(100,v)+'%"'+(e?' class="e"':'')+'></i>'}
  return '<div class="eph-flow"><div class="eph-bars">'+b+'</div><div class="eph-axis"><span>24 h ago</span><span>12 h</span><span>now</span></div><div class="eph-leg"><span><b></b>'+label+'</span>'+(err?'<span><b class="e"></b>Errors</span>':'')+'</div></div>'}
function hAct(a){return hRows(a.map(function(x,k){return [x,"",hAgo(k+1)]}))}
function hSevPills(al){var c={};al.forEach(function(a){c[a[1]]=(c[a[1]]||0)+1});return '<span class="eph-pills">'+[["critical","Critical"],["major","Major"],["minor","Minor"],["warning","Warning"]].filter(function(x){return c[x[0]]}).map(function(x){return '<span class="eg-tdchip eg-td-'+x[0]+'">'+c[x[0]]+' '+x[1]+'</span>'}).join("")+'</span>'}
/* 03.12 review: the destructive action lives in a ⋮ next to the panel controls (full page: after the buttons) */
function hDelMore(){var d=hAll().filter(function(a){return /^Delete/.test(a)});return d.length?'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base eph-delmore" title="More" data-menu="delH">'+mi("more_vert")+'</button>':''}
var HIDEEMPTY=false;function hDetails(r){HIDEEMPTY=true;try{return detailsD(r)+(S.ent==="edge"?hEdgeConn(r):"")}finally{HIDEEMPTY=false}}
function hEdgeConn(r){var on=((S.row||0)%2)===1;
  return '<div class="epd-sec eph-conn"><div class="epd-sech"><span>Connection</span></div>'+
    [["Status",on?tbStatus("ok","Active"):tbStatus("off","Inactive")],["Last connected",on?"Today, 09:47":"Nov 10, 08:12"],["Last disconnected",on?"Today, 09:46 <span class=\"eph-dim\">– offline 1 min</span>":"Today, 12:32 <span class=\"eph-dim\">– 2 h ago</span>"],["Sync",'Idle <span class="eph-dim">– last full sync 3 d ago</span>'],["Stats reporting","Uplink every 1 min, downlink every 10 min"]].map(function(x){return '<div class="epd-row"><span class="epd-k">'+x[0]+'</span><span class="epd-v">'+x[1]+'</span></div>'}).join("")+'</div>'}
function hChip(t,k){return '<span class="eph-chip'+(k?' '+k:'')+'">'+t+'</span>'}
function hSt(on){return on?tbStatus("ok","Active"):tbStatus("off","Inactive")}

function overviewH(r){var i=S.row||0,e=E(),k=S.ent,st=[],cards=[],D=(ENT.device||{}).rows||[],A=(ENT.asset||{}).rows||[];
  var al=activeAlarms(r),alRows=al.map(function(a){return [a[0],'<span class="eg-tdchip eg-td-'+a[1]+'">'+a[2]+'</span>',"12 h ago"]});
  if(k==="device"){st=[["Status",r.st?"Active":"Inactive",r.st?"Last activity 2 min ago":"Inactive for 3 days",r.st?"ok":"off"],["Active alarms",al.length?hSevPills(al):"0",al.length?"":"All clear",""],["Device profile",r.p||"default"],["Customer",r.cust||"—","Owner: Tenant"]];
    var tel=r.st!==0?telOf(r):[];cards=[hCard("Latest telemetry",hRows(tel.map(function(t,j){return [t[0],t[1],hAgo(j+1)]}),"No telemetry yet"),"Latest telemetry"),hCard("Active alarms",hRows(alRows,"No active alarms"),"Alarms"),
      hCard("Recent activity",hAct(r.st?["Telemetry received","Attributes updated","Credentials updated"]:["Alarm created: Device inactive","Attributes updated"]),"Audit logs")]}
  else if(k==="asset"){var rel=D.slice(i%3,i%3+3);st=[["Related devices",String(rel.length),rel.filter(function(d){return d.st}).length+" active"],["Active alarms","0","All clear"],["Asset profile",r.p||"default"],["Customer","—","Owner: Tenant"]];
    cards=[hCard("Related devices",hRows(rel.map(function(d){return [d.n,hSt(d.st)]}),"No related devices"),"Relations"),hCard("Latest telemetry",hRows(telOf(r).map(function(t,j){return [t[0],t[1],hAgo(j+2)]}),"No telemetry yet"),"Latest telemetry"),hCard("Recent activity",hAct(["Relation added","Attributes updated","Created"]),"Audit logs")]}
  else if(k==="deviceProfile"||k==="assetProfile"){var src=k==="deviceProfile"?D:A,us=src.filter(function(x){return x.p===r.n});if(!us.length)us=src.slice(0,2);
    st=[[k==="deviceProfile"?"Devices":"Assets",String(us.length*7+i),"use this profile"],["Default rule chain","Root Rule Chain"],["Queue","Main"],["Alarm rules",String((i+1)%3),r.def?"Default profile":""]];
    cards=[hCard((k==="deviceProfile"?"Devices":"Assets")+" with this profile",hRows(us.slice(0,4).map(function(d){return [d.n,k==="deviceProfile"?hSt(d.st):""]})),""),hCard("Alarm rules",hRows((i+1)%3?[["High temperature",'<span class="eg-tdchip eg-td-critical">Critical</span>'],["Low battery",'<span class="eg-tdchip eg-td-warning">Warning</span>']].slice(0,(i+1)%3):[],"No alarm rules"),"Alarm rules"),hCard("Recent changes",hAct(["Transport configuration updated","Alarm rule added","Created"]),"Audit logs")]}
  else if(k==="customer"){st=[["Devices",String(12+i),"9 active"],["Assets",String(5+i)],["Users",String(3+i%2)],["Dashboards","2"]];
    var us2=((ENT.user||{}).rows||[]).slice(0,3);cards=[hCard("Active alarms",hRows([["Device inactive",'<span class="eg-tdchip eg-td-warning">Warning</span>',"smart-home-energy-hub-002"]]),""),hCard("Users",hRows(us2.map(function(u){return [u.n,u.fn||"",""]}),"No users"),""),hCard("Recent activity",hAct(["User logged in","Device assigned","Dashboard shared"]),"Audit logs")]}
  else if(k==="user"){st=[["Status","Active","Activated Jun 29","ok"],["Last login","Today, 09:41"],["Authority","Customer user"],["Customer",r.cust||"—"]];
    cards=[hCard("Groups",hRows((r.gr||[]).map(function(g){return [g,""]}),"No groups"),""),hCard("Recent activity",hAct(["Logged in","Password changed","Dashboard opened"]),"Audit logs")]}
  else if(k==="role"){st=[["Role type",r.rt||"Generic"],["Permissions",String((r.ops||[]).length)],["Assigned to","2 user groups"]];
    cards=[hCard("Permissions",'<div class="eph-chips">'+(r.ops||[]).map(function(o){return hChip(o)}).join("")+'</div>',""),hCard("Assigned to",hRows([["Customer Users",""],["Tenant Administrators",""]]),""),hCard("Recent changes",hAct(["Permissions updated","Created"]),"Audit logs")]}
  else if(k==="integration"){st=[["Status",r.st||"Active",r.st==="Pending"?"Waiting for the first message":"",r.st==="Pending"?"warn":"ok"],["Errors · 24 h",String(i%3),"from debug events",i%3?"warn":""],["Uplink converter",r.up?"1":"—"]];
    /* 03.12 review: no Message flow chart — the platform keeps no per-integration message counts (debug keeps failures, all messages only for 15 min) */
    cards=[hCard("Converters",hRows([["Uplink",'<a class="ep-link">'+(r.up||"—")+'</a>'],["Downlink","—"]]),""),hCard("Recent errors",hRows(i%3?[["Converter error: payload is not JSON","",hAgo(2)]]:[],"No errors"),"Events")]}
  else if(k==="converter"){st=[["Errors · 24 h",String((i+1)%3),"from debug events",(i+1)%3?"warn":""],["Used by","1 integration"],["Debug mode","Failures"]];
    cards=[hCard("Used by",hRows([[r.it||"Integration",tbStatus("warn","Pending")]]),""),hCard("Recent debug events",hRows([["Error","Cannot read property 'device_id'",hAgo(3)]]),"Events")]}
  else if(k==="calcField"){st=[["Last calculated",hAgo(1)],["Output key",r.key||"result"],["Errors · 24 h","0","","ok"],["Arguments",String((r.args||[]).length)]];
    cards=[hCard("Latest output",hRows([[r.key||"result","63.2 %",hAgo(1)]]),"",""),hCard("Arguments",hRows((r.args||[]).map(function(a){return [a[0],a[2]+' · '+a[3]]}),"No arguments"),""),hCard("Recent debug events",hRows([["Out",(r.key||"result")+": 63.2",hAgo(1)],["In","depth: 1.42",hAgo(1)]]),"Events")]}
  else if(k==="edge"){var on=(i%2)===1;
    /* 03.12 review (from the Edge management prototype): no tiles — connection facts live in the Details card; Traffic, then Activity */
    st=[];
    cards=[hCard("Traffic",hEdgeTraffic(r,i),"",'eph-wide eph-trf'),hCard("Activity",hEdgeActivity(r,i,on),"",'eph-wide eph-act')]}
  else if(k==="entityView"){st=[["Target entity",r.target||"—"],["Time window","Unlimited"],["Telemetry keys","3"],["Attribute keys","2"]];
    cards=[hCard("Latest telemetry",hRows([["cargoTemperature","-18.2",hAgo(1)],["doorOpen","false",hAgo(2)]]),"Latest telemetry"),hCard("Recent activity",hAct(["Keys updated","Created"]),"Audit logs")]}
  else if(k==="ota"){st=[["Version",r.v||"1"],["Type",r.t||"Firmware"],["Device profile",r.p||"—"],["Size",(r.size||"0")+" B"]];
    cards=[hCard("Rollout",'<div class="eph-prog"><div class="eph-pbar"><i style="width:75%"></i><i class="e" style="width:8%"></i></div><div class="eph-leg"><span><b></b>Updated 9</span><span><b class="e"></b>Failed 1</span><span><b class="q"></b>Queued 2</span></div></div>',""),hCard("Recent activity",hAct(["Assigned to profile","Uploaded"]),"Audit logs")]}
  else if(k==="resource"||k==="jsResource"){st=[["Type",r.t||"—"],["File",r.file||r.n],["Used by",String(1+i%3)+" widgets"],["Updated",r.c||"—"]];
    cards=[hCard("Used by",hRows([["Smart energy widget",""],["Tank level card",""]].slice(0,1+i%2)),""),hCard("Recent changes",hAct(["Updated","Created"]),"Audit logs")]}
  else if(k==="agentProfile"){st=[["Type",r.t||"—"],["Agents","3","2 online"],["Applications","2"]];
    cards=[hCard("Agents",hRows([["agent-kyiv-01",hSt(1)],["agent-lviv-02",hSt(1)],["agent-test",hSt(0)]]),""),hCard("Recent activity",hAct(["Application deployed","Agent connected"]),"Audit logs")]}
  else{cards=[hCard("Recent activity",hAct(["Updated","Created"]),"Audit logs")]}
  /* 03.12 review: side panel — the overview as rows with dividers, like Details (no tiles or cards) */
  if(S.screen!=="page")return hDetails(r)+(st.length?hCard("Summary",hRows(st.map(function(x){return [x[0],'<span class="eph-rv'+(x[3]?' '+x[3]:'')+'">'+x[1]+'</span>',x[2]||""]})),"",'eph-row'):'')+cards.join("").replace(/epd-sec eph-card/g,'epd-sec eph-row');
  var ov='<div class="eph-ov">'+(st.length?hStats(st):'')+'<div class="eph-grid">'+cards.join("")+'</div></div>';
  /* 03.12 review: on the full page all the entity info sits in a side card next to the overview, as rows (as in the Edge overview); no separate Details tab */
  if(S.screen==="page")return '<div class="eph-pg"><div class="eph-main">'+ov+'</div><aside class="eph-side">'+hDetails(r)+'</aside></div>';
  return ov}

/* 03.12 review: Edge traffic infographic, as in the Edge management prototype ("Statistics"):
   per direction — status pill, pending now + trend, last-24-h totals; chart: added vs delivered, pending, retries on one time axis */
function hEdgeTraffic(r,i){var on=(i%2)===1,seed=i*7+3,N=96;
  function rnd(k){var x=Math.sin(seed*99+k*12.9898)*43758.5453;return x-Math.floor(x)}
  function wave(k,b,a){return b+a*Math.sin(k/7+seed)+a*.6*Math.sin(k/3.1+seed*2)+(rnd(k)-.5)*a*.8}
  function dir(up){var delayed=up&&on,onset=delayed?Math.round(N*.86):-1,A=[],D=[],P=[],R=[],pend=0,ret=0,del=0;
    for(var k=0;k<N;k++){var base=up?wave(k,11,3):wave(k,5,1.5);if(!on&&k>N*.7)base=0;var a=Math.max(0,base);A.push(a);
      if(onset>=0&&k>=onset){D.push(Math.max(.5,a*.12));pend+=(a-a*.12)*15;var rr=2+Math.round(rnd(k+50)*6);R.push(rr);ret+=rr}else{D.push(a);R.push(0)}
      P.push(pend);del+=D[k]*15}
    return {up:up,A:A,D:D,P:P,R:R,onset:onset,pend:Math.round(pend),ret:ret,del:Math.round(del)}}
  function fmt(n){return n.toLocaleString("en-US")}
  function clock(k){var m=(14*60+32-1440+1440*(k+1)/N);m=((Math.round(m)%1440)+1440)%1440;return ("0"+Math.floor(m/60)).slice(-2)+":"+("0"+m%60).slice(-2)}
  function chart(d){var W=760,L=40,RW=92,CW=W-L-RW,T1=24,H1=150,T2=T1+H1+18,H2=56,T3=T2+H2+12,H3=24,HH=T3+H3+22,mx=Math.max.apply(null,d.A)*1.15||1,
      x=function(k){return L+CW*k/(N-1)},y1=function(v){return T1+H1-H1*v/mx},pm=Math.max(1,d.pend),y2=function(v){return T2+H2-H2*v/pm};
    var pts=function(arr,f){return arr.map(function(v,k){return x(k).toFixed(1)+","+f(v).toFixed(1)}).join(" ")},s='';
    var c="#00695c",cl="rgba(0,105,92,.08)";
    s+='<text x="'+(L-6)+'" y="'+(T1+4)+'" text-anchor="end" class="ax">'+Math.round(mx)+'/min</text><text x="'+(L-6)+'" y="'+(T1+H1)+'" text-anchor="end" class="ax">0</text>';
    s+='<polygon points="'+x(0)+','+(T1+H1)+' '+pts(d.D,y1)+' '+x(N-1)+','+(T1+H1)+'" fill="'+cl+'"/>';
    if(d.onset>=0){var seg=[];for(var k=d.onset;k<N;k++)seg.push(k);
      s+='<polygon points="'+seg.map(function(k){return x(k).toFixed(1)+","+y1(d.A[k]).toFixed(1)}).join(" ")+' '+seg.slice().reverse().map(function(k){return x(k).toFixed(1)+","+y1(d.D[k]).toFixed(1)}).join(" ")+'" fill="rgba(209,39,48,.1)"/>';
      s+='<polyline points="'+seg.map(function(k){return x(k).toFixed(1)+","+y1(d.A[k]).toFixed(1)}).join(" ")+'" fill="none" stroke="'+c+'" stroke-width="1.5" stroke-dasharray="2 3" opacity=".7"/>';
      var xo=x(d.onset);s+='<line x1="'+xo+'" x2="'+xo+'" y1="'+(T1-8)+'" y2="'+(T3+H3)+'" stroke="rgba(0,0,0,.38)" stroke-dasharray="2 3"/><text x="'+(xo-6)+'" y="'+(T1-10)+'" text-anchor="end" class="ax">Behind started at '+clock(d.onset)+'</text>'}
    s+='<polyline points="'+pts(d.D,y1)+'" fill="none" stroke="'+c+'" stroke-width="1.6"/>';
    var ya=y1(d.A[N-1]),yd=y1(d.D[N-1]);if(d.onset<0){ya=yd-8;yd=yd+8}
    s+='<text x="'+(L+CW+8)+'" y="'+(ya+4)+'" class="lb">added</text><text x="'+(L+CW+8)+'" y="'+(yd+4)+'" class="lb dk">delivered</text>';
    /* pending */
    s+='<text x="'+(L-6)+'" y="'+(T2+4)+'" text-anchor="end" class="ax">'+(d.pend?fmt(Math.round(pm/1000))+'k':'2')+'</text><text x="'+(L-6)+'" y="'+(T2+H2)+'" text-anchor="end" class="ax">0</text>';
    if(d.pend){var pp=[];for(k=0;k<N;k++)pp.push(x(k).toFixed(1)+","+y2(d.P[k]).toFixed(1));s+='<polygon points="'+x(d.onset)+','+(T2+H2)+' '+pp.slice(d.onset).join(" ")+' '+x(N-1)+','+(T2+H2)+'" fill="rgba(230,81,0,.08)"/><polyline points="'+pp.join(" ")+'" fill="none" stroke="#e65100" stroke-width="1.6"/>'}
    else s+='<line x1="'+L+'" x2="'+(L+CW)+'" y1="'+(T2+H2)+'" y2="'+(T2+H2)+'" stroke="rgba(0,0,0,.38)" stroke-width="1.6"/>';
    s+='<text x="'+(L+CW+8)+'" y="'+(y2(d.P[N-1])+2)+'" class="lb dk">'+fmt(d.pend)+'</text><text x="'+(L+CW+8)+'" y="'+(y2(d.P[N-1])+16)+'" class="lb">pending</text>';
    /* retries */
    s+='<text x="'+(L-6)+'" y="'+(T3+H3)+'" text-anchor="end" class="ax">0</text><line x1="'+L+'" x2="'+(L+CW)+'" y1="'+(T3+H3)+'" y2="'+(T3+H3)+'" stroke="rgba(0,0,0,.12)"/>';
    for(k=0;k<N;k++)if(d.R[k])s+='<rect x="'+(x(k)-1.5).toFixed(1)+'" y="'+(T3+H3-H3*d.R[k]/8).toFixed(1)+'" width="3" height="'+(H3*d.R[k]/8).toFixed(1)+'" fill="#ffc107"/>';
    s+='<text x="'+(L+CW+8)+'" y="'+(T3+H3)+'" class="lb rt">retries</text>';
    [0,16,32,48,64,80].forEach(function(k){s+='<text x="'+x(k)+'" y="'+(HH-4)+'" class="ax" text-anchor="'+(k?'middle':'start')+'">'+clock(k)+'</text>'});s+='<text x="'+x(N-1)+'" y="'+(HH-4)+'" class="ax" text-anchor="end">now</text>';
    return '<svg class="eph-trsvg" viewBox="0 0 '+W+' '+HH+'" preserveAspectRatio="xMidYMid meet">'+s+'</svg>'}
  function secEmpty(up){return '<div class="eph-trs eph-trempty"><div class="eph-trl"><div class="eph-trh"><span class="t">'+(up?"Uplink":"Downlink")+'</span><span class="s">'+(up?"Edge → cloud":"Cloud → edge")+'</span></div><span class="eph-vpill off">'+mi("cloud_off")+'Inactive</span>'+
      '<div class="eph-trnow"><div class="big zero">—</div><div class="u">pending now</div></div><div class="eph-trtot"><div class="k">Last 24 hours</div><div class="row"><span>Delivered</span><b class="zero">0</b></div><div class="row"><span>Retries</span><b class="zero">0</b></div><div class="row"><span>Failed</span><b class="zero">0</b></div></div></div>'+
      '<div class="eph-trr"><div class="eph-msempty"><b>No messages in the last 24 hours</b><span>The edge is inactive. Last data received today at 12:32.</span></div></div></div>'}
  function sec(d){var pill=!on?'<span class="eph-vpill off">'+mi("cloud_off")+'Inactive</span>':d.pend?'<span class="eph-vpill warn">'+mi("warning")+'Delayed</span>':'<span class="eph-vpill ok">'+mi("check_circle")+'All delivered</span>';
    return '<div class="eph-trs"><div class="eph-trl"><div class="eph-trh"><span class="t">'+(d.up?"Uplink":"Downlink")+'</span><span class="s">'+(d.up?"Edge → cloud":"Cloud → edge")+'</span></div>'+pill+
      '<div class="eph-trnow"><div class="big'+(d.pend?'':' zero')+'">'+fmt(d.pend)+'</div><div class="u">pending now</div>'+(d.pend?'<div class="tr">+'+fmt(Math.round(d.pend/(N-d.onset)*4))+'/h since '+clock(d.onset)+'</div>':'')+'</div>'+
      '<div class="eph-trtot"><div class="k">Last 24 hours</div><div class="row"><span>Delivered</span><b>'+fmt(d.del)+'</b></div><div class="row"><span>Retries</span><b class="'+(d.ret?'warn':'zero')+'">'+fmt(d.ret)+'</b></div><div class="row"><span>Failed</span><b class="zero">0</b></div></div></div>'+
      '<div class="eph-trr">'+chart(d)+'</div></div>'}
  if(!on)return '<div class="eph-trf-in">'+secEmpty(true)+'<div class="eph-trdiv"></div>'+secEmpty(false)+'</div>'; /* 03.12 review: inactive edge — empty state, as in the Edge prototype */
  return '<div class="eph-trf-in">'+sec(dir(true))+'<div class="eph-trdiv"></div>'+sec(dir(false))+'</div>'}

/* 03.12 review: preset names — the active one is spelled out next to 1 · 2 · 3; the Flat/Cards and entity switches follow it */
var PRENAME={"1":"","2":"Groups sidebar","3":"Groups dropdown · Overview"};
function preLayout(){var n=$("#epPreName");if(n){var t=PRENAME[String(S.preset)]||"";n.textContent=t;n.style.display=t?"":"none"}
  var pr=$(".pd .ep-preset:not(.ep-layseg)"),ls=$(".pd .ep-layseg"),eb=$(".pd .ep-entbtn");if(!pr||!ls)return;
  var r=pr.getBoundingClientRect();if(!r.width)return;ls.style.setProperty("left",(r.right+8)+"px","important");
  if(eb){var r2=ls.getBoundingClientRect();eb.style.setProperty("left",(r2.right+8)+"px","important")}}
var show0p=show;show=function(){var x=show0p.apply(this,arguments);try{preLayout()}catch(e){}return x};
setTimeout(function(){try{preLayout()}catch(e){}},50);

/* 03.12 review (from the Edge management prototype): Overview widgets load one by one — a spinner each, 0.1–0.8 s,
   then the chart lines sweep in from the left and the bars grow; runs when an entity's Overview opens */
(function(){var Q=[],last="";
  function sweep(sv){[].forEach.call(sv.querySelectorAll("polyline,polygon,line"),function(el){try{el.animate([{clipPath:"inset(-20px 100% -20px 0)"},{clipPath:"inset(-20px 0 -20px 0)"}],{duration:700,easing:"cubic-bezier(.4,0,.2,1)"})}catch(e){}});
    var W=(sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width)||1000;
    [].forEach.call(sv.querySelectorAll("rect"),function(el){var x=+el.getAttribute("x")||0;el.style.transformBox="fill-box";el.style.transformOrigin="50% 100%";try{el.animate([{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:320,delay:x/W*520,easing:"cubic-bezier(.4,0,.2,1)",fill:"backwards"})}catch(e){}})}
  function bars(b){[].forEach.call(b.querySelectorAll("i"),function(el,k,all){el.style.transformOrigin="50% 100%";try{el.animate([{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:320,delay:k/all.length*520,easing:"cubic-bezier(.4,0,.2,1)",fill:"backwards"})}catch(e){}})}
  function run(){Q.forEach(clearTimeout);Q=[];var ws=$$(".eph-ov .eph-stat,.eph-trr,.eph-flow,.eph-row:not(.eph-trf) .epd-row,.eph-side .epd-sec").filter(function(w){return w.offsetParent});
    ws.forEach(function(w){w.classList.add("ep-wl");Q.push(setTimeout(function(){w.classList.remove("ep-wl");var sv=w.querySelector("svg.eph-trsvg");if(sv)sweep(sv);var bb=w.querySelector(".eph-bars");if(bb)bars(bb)},120+Math.round(Math.random()*700)))})}
  var sh=show;show=function(){var x=sh.apply(this,arguments);try{if(V()==="h"&&S.gtab==="Overview"){var k=[S.ent,S.row,S.screen].join("|");if(k!==last){last=k;setTimeout(run,0)}}else last=""}catch(e){}return x};
})();

/* 03.12 review (as the platform / Edge tabs): the active-tab underline slides from the old tab to the new one */
(function(){var prev=null;
  document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest(".ep2-tabs [data-gtab]");if(!a)return;var nav=a.closest(".ep2-tabs"),cur=nav.querySelector("a.active .mdc-tab-indicator__content,a.mdc-tab--active .mdc-tab-indicator__content");
    prev=cur?{r:cur.getBoundingClientRect(),inPanel:!!nav.closest("#egDrawer")}:null},true);
  var sh=show;show=function(){var x=sh.apply(this,arguments);if(prev){var p0=prev;prev=null;try{var nav=$(p0.inPanel?"#egDrawer .ep2-tabs":"#epPage .ep2-tabs"),el=nav&&nav.querySelector("a.active .mdc-tab-indicator__content,a.mdc-tab--active .mdc-tab-indicator__content");
      if(el){var r=el.getBoundingClientRect();if(r.width&&p0.r.width&&Math.abs(r.left-p0.r.left)>1){el.style.transformOrigin="left";el.animate([{transform:"translateX("+(p0.r.left-r.left)+"px) scaleX("+(p0.r.width/r.width)+")"},{transform:"none"}],{duration:250,easing:"cubic-bezier(.4,0,.2,1)"})}}}catch(e){}}return x};
})();

/* 03.12 review: variant 3 full page — the action buttons sit under the header (not in the top bar) */
function hPageBar(){return '<div class="epe-bar eph-bar eph-pbar">'+hBtns()+mngBtn()+'<span class="flex-1"></span>'+hDelMore()+'</div>'}
var hTopBar0=hTopBar;hTopBar=function(){hTopBar0();var ac=$("#epTopA");if(ac)ac.innerHTML=""};
var renderPageD0=renderPageD;renderPageD=function(r){
  $(".tb-root").classList.remove("ep-asgpage");if(S.asgFull&&S.ent==="edge"&&NEW()){return asgFullPage(r)}
  renderPageD0(r);if(V()==="h"){var p=$("#epPage"),tb=p.querySelector(".ep2-tabbar");if(tb&&!p.querySelector(".eph-pbar"))tb.insertAdjacentHTML("beforebegin",hPageBar())}};
/* panel bar gets the Manage entities ▾ button in menu mode */
var hBtns0=hBtns;hBtns=function(){return hBtns0()+(S.screen!=="page"?mngBtn():"")};

/* 03.12 review: A/B "Manage entities" — Tab (as now) or Menu → page: a button with a dropdown of entity types; picking one opens its table on the full page */
function mngBtn(){if(S.ent!=="edge"||(S.mng||"menu")!=="menu")return "";return '<button class="mdc-button mdc-button--outlined epe-btn eph-mng" data-menu="mngH"><span class="mdc-button__label">Manage entities</span>'+mi("arrow_drop_down")+'</button>'}
var menuItems1=menuItems;menuItems=function(k){if(k==="mngH")return EDGE_ASG.map(function(a){return {t:a[1]+"  ·  "+a[2],ic:a[0],asg:a[1]}});return menuItems1(k)};
var menuHtml0=menuHtml;menuHtml=function(items){var h=menuHtml0(items);items.forEach(function(it){if(it&&it.asg)h=h.replace('data-mi="1">'+(it.ic?icon(it.ic):''),'data-mi="1" data-asgfull="'+it.asg+'">'+(it.ic?icon(it.ic):''))});return h};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-asgfull]");if(!b)return;ev.stopPropagation();closeMenu();S.asgFull=b.getAttribute("data-asgfull");S.asgFrom=S.screen;S.screen="page";S.asg=S.asgFull;save();show()},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-asgback]");if(!b)return;ev.stopPropagation();S.asgFull="";S.screen=S.asgFrom||"panel";save();show()},true);
function asgFullPage(r){$(".tb-root").classList.add("ep-asgpage");var p=$("#epPage"),cur=EDGE_ASG.filter(function(a){return a[1]===S.asgFull})[0]||EDGE_ASG[0];
  /* 03.12 review: no second header — the top bar carries "Edge: Type" and its back arrow returns to the edge */
  p.innerHTML=(V()==="h"?'':'<header class="epd-head eph-asgh"><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" data-asgback title="Back to '+q(r.n)+'">'+mi("arrow_back")+'</button></header>')+
    '<div class="tb-page-body ep-body ep2-body epd-body eph-asgbody">'+tabDemo("manage entities",r).replace(/<nav class="eg-entnav[\s\S]*?<\/nav>/,"")+'</div>';
  $(".eg-pagecard").classList.toggle("ep2-page",true);$(".eg-pagecard").setAttribute("data-ver",V())}

var crumbsB=crumbs;crumbs=function(r){crumbsB(r);if(S.asgFull&&S.screen==="page"&&S.ent==="edge"){var t=$("#egTitle .ep-tt2");if(t)t.textContent=r.n+": "+S.asgFull}};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("#epTopBack");if(!b||!S.asgFull)return;ev.stopPropagation();ev.preventDefault();S.asgFull="";S.screen=S.asgFrom||"panel";save();show()},true);

document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-copyid]");if(!b)return;ev.stopPropagation();try{navigator.clipboard&&navigator.clipboard.writeText(uuid())}catch(e){}
  var l=b.querySelector(".mdc-button__label");if(l){l.textContent="Copied";setTimeout(function(){l.textContent="Copy ID"},1500)}},true);

document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-reveal]");if(!b)return;ev.stopPropagation();var w=b.closest(".epk"),v=w&&w.querySelector(".epk-v");if(!v)return;
  var on=b.classList.toggle("on");v.textContent=on?v.getAttribute("data-secret"):"••••••••••••••••";b.title=on?"Hide":"Show";var ic=b.querySelector(".mat-icon");if(ic)ic.textContent=on?"visibility_off":"visibility"},true);

/* 03.12 review: Edge Activity (Application logs | Notifications, Live), as in the Edge management prototype */
var EDGELOGS=[["14:32:05.118","I","CloudStatsService","Reported cloud stats: added=127, pushed=104, tmpFailed=1, lag=1240"],["14:31:58.402","W","GrpcCloudEventUplinkSender","Uplink batch not acknowledged within 10s, retrying (attempt 2/10)"],["14:31:47.950","I","BaseGrpcClientManager","Uplink response received: 100 msgs acknowledged"],["14:31:05.007","I","CloudStatsService","Reported cloud stats: added=131, pushed=109, tmpFailed=2, lag=1197"],["14:30:42.981","I","BaseGrpcClientManager","Reconnected to cloud tb.example.com:7070"],["14:30:41.662","E","BaseGrpcClientManager","Stream error: UNAVAILABLE: io exception (connection reset by peer)"],["14:30:05.121","I","CloudStatsService","Reported cloud stats: added=126, pushed=118, tmpFailed=0, lag=1140"],["14:29:12.554","I","DownlinkMessageService","Processed downlink: 28 msgs (ATTRIBUTES_UPDATED, RPC_CALL)"]];
var EDGENOTES=[["Today, 12:32","Edge disconnected","Edge was disconnected from the cloud"],["Today, 09:47","Edge connected","Edge is connected to the cloud"],["Yesterday, 18:20","Edge communication failure","Uplink batch not acknowledged within 10s"],["Nov 30, 08:12","Edge connected","Edge is connected to the cloud"]];
function hEdgeActivity(r,i,on){var tab=S.eact||"logs",LV={I:["Info","off"],W:["Warn","warn"],E:["Error","err"]};
  var head='<div class="eph-acth"><nav class="eph-acttabs"><a data-eact="logs" class="'+(tab==="logs"?'on':'')+'">Application logs</a><a data-eact="notes" class="'+(tab==="notes"?'on':'')+'">Notifications <b>'+EDGENOTES.length+'</b></a></nav><span class="flex-1"></span>'+(on?'<span class="eph-live"><i></i>Live</span>':'<span class="eph-live off"><i></i>Offline</span>')+'</div>';
  var body=tab==="logs"?(on?'<table class="eph-logt"><thead><tr><th>Time</th><th>Level</th><th>Source</th><th>Message</th></tr></thead><tbody>'+EDGELOGS.map(function(l){var v=LV[l[1]];return '<tr><td class="t">'+l[0]+'</td><td><span class="eph-lv '+v[1]+'">'+v[0]+'</span></td><td class="src">'+l[2]+'</td><td class="msg">'+l[3]+'</td></tr>'}).join("")+'</tbody></table>':'<div class="eph-actempty"><b>No logs</b><span>The edge is inactive. Logs stream only while it is connected.</span></div>')
    :'<table class="eph-logt"><thead><tr><th>Created time</th><th>Subject</th><th>Message</th></tr></thead><tbody>'+EDGENOTES.map(function(n){return '<tr><td class="t">'+n[0]+'</td><td>'+n[1]+'</td><td class="msg">'+n[2]+'</td></tr>'}).join("")+'</tbody></table>';
  return head+'<div class="eph-actb">'+body+'</div>'}
document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("[data-eact]");if(!a)return;ev.stopPropagation();S.eact=a.getAttribute("data-eact");save();var c=a.closest(".eph-act");if(c){var on=((S.row||0)%2)===1;var tmp=document.createElement("div");tmp.innerHTML=hEdgeActivity(rec(),S.row||0,on);var h=c.querySelector(".eph-acth"),b=c.querySelector(".eph-actb");h.replaceWith(tmp.firstChild);b.replaceWith(tmp.firstChild)}},true);
/* 04.12 review: A/B — actions in the header bar, or inside the Overview next to the data they act on */
function AOV(){return V()==="h"&&(S.actpos||"head")==="ov"}
var HCTX={"check connectivity":"Connection","manage credentials":"Connection","copy access token":"-","generate dashboard with ai":"Latest telemetry","sync edge":"Connection","install & connect instructions":"Connection"};
function hActBtn(a){return '<button class="mdc-button mdc-button--outlined epe-btn" data-act="'+q(a)+'" title="'+q(sc(a))+'"><span class="mdc-button__label">'+(BARLBL[a]||sc(a))+'</span></button>'}
var hBtnsHead=hBtns;hBtns=function(){return AOV()?"":hBtnsHead()};
var mngBtnHead=mngBtn;mngBtn=function(){return AOV()?"":mngBtnHead()};
var hPageBarHead=hPageBar;hPageBar=function(){return AOV()?"":hPageBarHead()};
var hTopBarHead=hTopBar;hTopBar=function(){hTopBarHead();var ac=$("#epTopA");if(ac&&AOV())ac.innerHTML=hDelMore()};
function hDevConn(r){var on=!!r.st;
  return '<div class="epd-sec eph-conn"><div class="epd-sech"><span>Connection</span></div>'+
    [["Last connected",on?"Today, 09:47":"Nov 30, 08:12"],["Last disconnected",on?"Today, 09:46":"Nov 30, 12:40"],["Inactivity timeout",'10 min <span class="eph-dim">– default</span>'],
     ["Credentials",'Access token <span class="epk-act"><button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-act="Copy access token" title="Copy access token">'+mi("content_copy")+'</button></span>']]
    .map(function(x){return '<div class="epd-row"><span class="epd-k">'+x[0]+'</span><span class="epd-v">'+x[1]+'</span></div>'}).join("")+'</div>'}
var hDetailsHead=hDetails;hDetails=function(r){var h=hDetailsHead(r);return AOV()&&S.ent==="device"?h+hDevConn(r):h};
function hPutActs(h,t,btns){var a='<span>'+t+'</span><span class="flex-1"></span>',b='<span>'+t+'</span></div>',i=h.indexOf(a);
  if(i>=0)return h.slice(0,i+a.length)+'<span class="eph-cacts">'+btns+'</span>'+h.slice(i+a.length);
  i=h.indexOf(b);if(i>=0)return h.slice(0,i)+'<span>'+t+'</span><span class="flex-1"></span><span class="eph-cacts">'+btns+'</span></div>'+h.slice(i+b.length);return null}
var overviewHHead=overviewH;overviewH=function(r){var h=overviewHHead(r);if(!AOV())return h;
  var mg=hMngList(),grp=mg.length>1,ctx={},order=[],rest=[];
  hAll().forEach(function(a){if(/^Delete/.test(a)||(grp&&mg.indexOf(a)>=0))return;var t=HCTX[a.toLowerCase()];if(t==="-")return;if(t){if(!ctx[t]){ctx[t]=[];order.push(t)}ctx[t].push(a)}else rest.push(a)});
  order.forEach(function(t){var x=hPutActs(h,t,ctx[t].map(hActBtn).join(""));if(x)h=x;else rest=rest.concat(ctx[t])});
  /* Copy ID sits on the Details card, next to Edit */
  var cid='<button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-copyid title="Copy '+E().name.toLowerCase()+' ID">'+mi("content_copy")+'</button>',x=hPutActs(h,"Details",cid);if(x)h=x;
  var q2=rest.map(hActBtn).join("")+(grp?'<button class="mdc-button mdc-button--outlined epe-btn eph-mng" data-menu="mngX"><span class="mdc-button__label">Manage</span>'+mi("arrow_drop_down")+'</button>':'')+mngBtnHead()+(x?'':'<button class="mdc-button mdc-button--outlined epe-btn" data-copyid><span class="mdc-button__label">Copy ID</span></button>');
  if(q2){var qa='<div class="eph-qacts">'+q2+'</div>';if(h.indexOf('<div class="eph-main">')>=0)h=h.replace('<div class="eph-main">','<div class="eph-main">'+qa);else h=qa+h}
  return h};
/* 08.12 decision (after the CS and dev interviews): the Overview shows the keys the user pinned as favourites — telemetry and attributes — always in the same place.
   Pinned per device / asset profile, so one choice works for every entity of that profile. Pin with the star in Latest telemetry or Attributes. */
function favKey(r){return S.ent+":"+(r.p||"default")}
function favDef(r){var t=telOf(r).map(function(x){return x[0]}),a=attrsOf(r).map(function(x){return x[0]}).filter(function(k){return !/^(active|last\w*Time)$/.test(k)});return {t:t.slice(0,2),a:a.slice(0,2)}}
function favOf(r){S.fav=S.fav||{};return S.fav[favKey(r)]||favDef(r)}
function favHas(r,kind,k){return favOf(r)[kind].indexOf(k)>=0}
function favToggle(r,kind,k){var f=favOf(r),c={t:f.t.slice(),a:f.a.slice()},i=c[kind].indexOf(k);if(i>=0)c[kind].splice(i,1);else c[kind].push(k);S.fav=S.fav||{};S.fav[favKey(r)]=c;save()}
function favStar(kind,k,on){return '<button class="mdc-icon-button mat-mdc-icon-button eph-star'+(on?' on':'')+'" data-fav="'+kind+'|'+q(k)+'" title="'+(on?'Unpin from Overview':'Pin to Overview')+'">'+mi(on?"star":"star_border")+'</button>'}
function favCard(r){var f=favOf(r),act=r.st!==0,tel=telOf(r),at=attrsOf(r),ago=function(j){return act?hAgo(j+1):'<span class="eph-stale">3 d ago</span>'};
  var tr=f.t.map(function(k,j){var v=(tel.filter(function(x){return x[0]===k})[0]||[k,"—"])[1];return '<div class="epd-row eph-fav"><span class="epd-k">'+favStar("t",k,1)+k+'</span><span class="epd-v">'+v+'<span class="epf-time">'+ago(j)+'</span><button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-hist" title="Show history">'+mi("show_chart")+'</button></span></div>'}).join("");
  var ar=f.a.map(function(k){var a=at.filter(function(x){return x[0]===k})[0]||[k,"—",0];return '<div class="epd-row eph-fav"><span class="epd-k">'+favStar("a",k,1)+k+'</span><span class="epd-v">'+a[1]+'<span class="epf-time">'+(a[2]>=4000?"Updated "+Math.round(a[2]/1440)+" d ago":hAgo(1))+'</span></span></div>'}).join("");
  var empty=function(kind){return '<div class="epd-row epf-empty eph-favempty">No '+kind+' pinned. Use ☆ in <a class="ep-link" data-gtab="'+(kind==="telemetry"?"Latest telemetry":"Attributes")+'">'+(kind==="telemetry"?"Latest telemetry":"Attributes")+'</a>.</div>'};
  return '<div class="epd-sec eph-card eph-favcard"><div class="epd-sech"><span>Favorites</span><span class="flex-1"></span></div>'+
    '<div class="eph-favnote">Pinned for all '+(S.ent==="asset"?"assets":"devices")+' with profile '+(r.p||"default")+'</div>'+
    '<div class="eph-favsub">Telemetry</div>'+(tr||empty("telemetry"))+'<div class="eph-favsub">Attributes</div>'+(ar||empty("attributes"))+'</div>'}
var overviewHFav=overviewH;overviewH=function(r){var h=overviewHFav(r);if(["device","asset"].indexOf(S.ent)<0)return h;
  /* replace the Latest telemetry card with Favorites (both page and panel) */
  var fc=favCard(r);if(S.screen!=="page")fc=fc.replace('epd-sec eph-card eph-favcard','epd-sec eph-row eph-favcard');
  var lt=h.search(/<div class="epd-sec eph-(card|row)[^"]*"><div class="epd-sech"><span>Latest telemetry<\/span>/),m=lt>=0;
  if(m){var d=0,j=lt,re=/<div\b|<\/div>/g,x;re.lastIndex=lt;while((x=re.exec(h))){d+=x[0]==="</div>"?-1:1;if(d===0){j=re.lastIndex;break}}h=h.slice(0,lt)+fc+h.slice(j)}
  else if(h.indexOf('<div class="eph-grid">')>=0)h=h.replace('<div class="eph-grid">','<div class="eph-grid">'+fc);else h+=fc;
  /* side panel: favourites right after Details / Connection, before Summary */
  var sm='<div class="epd-sec eph-row"><div class="epd-sech"><span>Summary</span>';if(S.screen!=="page"&&h.indexOf(sm)>=0&&h.indexOf(fc)>h.indexOf(sm)){h=h.replace(fc,"");h=h.replace(sm,fc+sm)}
  return h};
HCTX["generate dashboard with ai"]="Favorites";
/* stars in the Attributes and Latest telemetry tabs */
var tabDemoFav=tabDemo;tabDemo=function(name,r){var h=tabDemoFav(name,r),T=name.toLowerCase(),kind=T==="attributes"?"a":T==="latest telemetry"?"t":"";
  if(!kind||["device","asset"].indexOf(S.ent)<0||V()!=="h")return h;
  return h.replace(/(<tr><td class="eg-tdcb"><span class="eg-tdbox"><\/span><\/td><td>[^<]*<\/td><td>)([^<]+)(<\/td>)/g,function(_,a,k,b){return a+favStar(kind,k,favHas(r,kind,k))+k+b})};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-fav]");if(!b)return;ev.stopPropagation();ev.preventDefault();var p=b.getAttribute("data-fav").split("|");favToggle(rec(),p[0],p.slice(1).join("|"));show()},true);
/* 08.12 (platform check): selecting rows in Latest telemetry / Attributes gives "N telemetry units selected" with Create widget and Generate dashboard with AI;
   we add "Add to favorites" there, so pinning several keys is one step */
var tdSelPlat=tdSel;tdSel=function(fr){tdSelPlat(fr);var bar=fr.querySelector(".ep-tdselbar");if(!bar)return;var inp=fr.querySelector(".eg-tdsearch input"),ph=inp?inp.placeholder:"",kind=/telemetry/.test(ph)?"t":/attributes/.test(ph)?"a":"";if(!kind)return;
  var n=fr.querySelectorAll("tbody tr.ep-tdchk").length;bar.querySelector(".ep-selt").textContent=n+(kind==="t"?" telemetry units selected":" attributes selected");
  if(!bar.querySelector(".ep-favsel")){var del=bar.querySelector('[title="Delete selected"]');
    var fav=(V()==="h"&&["device","asset"].indexOf(S.ent)>=0)?'<button class="mdc-button ep-selbtn ep-favsel" data-favsel="'+kind+'">'+mi("star_border")+'<span class="mdc-button__label">Pin to Overview</span></button>':'';
    (del||bar.lastChild).insertAdjacentHTML("afterend",fav+'<button class="mdc-button ep-selbtn ep-selwid">'+mi("show_chart")+'<span class="mdc-button__label">Create widget</span></button>'+(kind==="t"?'<button class="mdc-button ep-selbtn ep-selai">'+mi("auto_awesome")+'<span class="mdc-button__label">Generate dashboard with AI</span></button>':''))}};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-favsel]");if(!b)return;ev.stopPropagation();ev.preventDefault();var kind=b.getAttribute("data-favsel"),fr=b.closest(".eg-tdframe"),r=rec(),f=favOf(r),c={t:f.t.slice(),a:f.a.slice()};
  fr.querySelectorAll("tbody tr.ep-tdchk [data-fav]").forEach(function(s){var k=s.getAttribute("data-fav").split("|").slice(1).join("|");if(c[kind].indexOf(k)<0)c[kind].push(k)});S.fav=S.fav||{};S.fav[favKey(r)]=c;save();show()},true);
/* favourites: a 24 h sparkline per pinned telemetry key (few keys → charts make sense, unlike 20 mini-charts for every key) */
function favSpark(k,act){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;
  /* 08.12 review: the sparkline from the Edge management table (spark / sparkSer): 48x24, 16 points, filled area;
     inactive: grey, the line stops where the device went offline */
  var W=48,H=24,K=16,a=[];for(i=0;i<K;i++)a.push(Math.max(.1,Math.min(.95,(.45+.3*Math.sin(i/3+h))*.6+(((Math.sin(h*99+i*12.9898)*43758.5453)%1+1)%1)*.45)));
  var n=K;if(!act)a=a.slice(0,Math.max(2,Math.floor(K*.6)));var mx=Math.max.apply(null,a)||1,xe=((a.length-1)/(n-1)*W).toFixed(1);
  var d=a.map(function(v,i){return (i/(n-1)*W).toFixed(1)+","+(H-2-v/mx*(H-5)).toFixed(1)}).join(" ");
  if(!act)return '<svg class="eg-spark eph-spark" width="'+W+'" height="'+H+'"><polygon points="0,'+H+' '+d+' '+xe+','+H+'" fill="rgba(0,0,0,.06)"/><polyline points="'+d+'" fill="none" stroke="rgba(0,0,0,.38)" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  return '<svg class="eg-spark eph-spark" width="'+W+'" height="'+H+'"><polygon points="0,'+H+' '+d+' '+W+','+H+'" fill="rgba(0,105,92,.12)"/><polyline points="'+d+'" fill="none" stroke="#00695c" stroke-width="1.2" stroke-linejoin="round"/></svg>'}
var favCardSpark=favCard;favCard=function(r){var act=r.st!==0;return favCardSpark(r).replace(/<span class="epd-k">(<button[^>]*data-fav="t\|([^"]+)"[\s\S]*?)<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-hist" title="Show history">[\s\S]*?<\/button>/g,function(m0,a,k){var sp='<button class="eph-sparkbtn" title="'+(act?'Last 24 h':'Last 24 h, offline since Nov 30')+' · open as widget">'+favSpark(k,act)+'</button>';return m0.replace(/<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-hist"[\s\S]*?<\/button>$/,'').replace('<span class="epd-v">','<span class="epd-v">'+sp)})};
/* 08.12: device action dialogs, rebuilt from the platform templates (thingsboard/ui-ngx):
   device-credentials-dialog + device-credentials, device-check-connectivity-dialog, manage-owner-and-groups-dialog + owner-and-groups,
   ai-no-telemetry-modal (Generate dashboard with AI when there is no telemetry), the entity delete confirm. Copy texts from locale.constant-en_US.json */
var DLG={cred:"token",proto:"HTTP",os:"MacOS",sec:"noSec"};
function dlgTok(r){var h=0,s=r.n||"d";for(var i=0;i<s.length;i++)h=(h*33+s.charCodeAt(i))%2147483647;var a="abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",o="";for(i=0;i<20;i++){h=(h*48271)%2147483647;o+=a[h%a.length]}return o}
function dlgToast(t){var x=document.createElement("div");x.className="ep-toast";x.textContent=t;document.body.appendChild(x);setTimeout(function(){x.classList.add("out")},1800);setTimeout(function(){x.remove()},2200)}
function dlgClose(){$$(".ep-dlg-bd").forEach(function(b){b.remove()})}
function dlgOpen(title,body,foot,cls){dlgClose();var bd=document.createElement("div");bd.className="ep-dlg-bd";
  bd.innerHTML='<div class="ep-dlg'+(cls?' '+cls:'')+'" role="dialog" aria-label="'+q(title)+'"><div class="ep-dlg-head"><h2>'+title+'</h2><span class="flex-1"></span><button class="mdc-icon-button mat-mdc-icon-button ep-dlg-x" data-dlg="close" title="Close">'+mi("close")+'</button></div>'+
    '<div class="ep-dlg-body">'+body+'</div><div class="ep-dlg-foot">'+foot+'</div></div>';document.body.appendChild(bd)}
function dlgBtn(t,k,primary,dis){return '<button class="mdc-button '+(primary?'mdc-button--unelevated ep-dlg-pri':'ep-dlg-txt')+'"'+(k?' data-dlg="'+k+'"':'')+(dis?' disabled':'')+'><span class="mdc-button__label">'+t+'</span></button>'}
/* 15.12 review: the rule engine queue comes from the device profile — Main by default; some profiles use HighPriority or SequentialByOriginator */
var QPROF={"Smart Thermostats":"HighPriority","Refrigerated Delivery Truck":"SequentialByOriginator","Smart Home Energy Hub":"HighPriority"};
var QTIP={Main:"Default queue for all messages",HighPriority:"Separate queue for urgent messages — processed ahead of the Main queue",SequentialByOriginator:"Messages from one device are processed strictly one by one, in order"};
function qOf(r){return (r&&QPROF[r.p])||"Main"}
function qRC(r){return r&&r.p==="Refrigerated Delivery Truck"?"Cold chain rule chain":"Root Rule Chain"}
function qChip(r){var k=qOf(r);return k==="Main"?'<span class="eph-q">Main</span>':'<span class="eph-qchip" title="'+QTIP[k]+'">'+mi(k==="HighPriority"?"priority_high":"format_list_numbered")+k+'</span>'}
function dlgToggle(key,opts,cur){return '<div class="ep-tgl" role="tablist">'+opts.map(function(o){return '<button class="'+(o===cur?'on':'')+'" data-dlgset="'+key+'|'+o+'">'+o+'</button>'}).join("")+'</div>'}
function dlgField(label,val,suffix,area){return '<label class="ep-ofield'+(area?' area':'')+'"><span class="l">'+label+'</span>'+(area?'<textarea rows="6" spellcheck="false">'+val+'</textarea>':'<input value="'+q(val)+'" spellcheck="false">')+(suffix||'')+'</label>'}
function dlgCode(cmd){return '<div class="ep-cmd"><pre>'+cmd.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</pre><button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-dlgcopy="'+q(cmd)+'" title="Copy">'+mi("content_copy")+'</button></div>'}
/* Device Credentials (Manage credentials) */
function dlgCred(r){var t=dlgTok(r),c=DLG.cred,body='<div class="ep-dlg-sub">Credentials type</div>'+dlgToggle("cred",["Access token","X.509","MQTT Basic"],{token:"Access token",x509:"X.509",mqtt:"MQTT Basic"}[c]);
  if(c==="token")body+=dlgField("Access token*",t,'<button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-dlgcopy="'+t+'" title="Copy Access token">'+mi("content_copy")+'</button>');
  if(c==="x509")body+=dlgField("Certificate in PEM format*","-----BEGIN CERTIFICATE-----\nMIIBsjCCAVigAwIBAgIUQ...\n-----END CERTIFICATE-----","",1);
  if(c==="mqtt")body+=dlgField("Client ID","")+dlgField("User Name","")+dlgField("Password","",'<button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Show">'+mi("visibility")+'</button>')+'<div class="ep-dlg-hint">Client ID and/or User Name are necessary</div>';
  dlgOpen("Device Credentials",body,dlgBtn("Cancel","close")+dlgBtn("Save","save",1,1),"ep-dlg-cred")}
/* Check connectivity */
function dlgConn(r){var t=dlgTok(r),host="thingsboard.cloud",p=DLG.proto,os=DLG.os,body='';
  var CMD={HTTP:{noSec:'curl -v -X POST http://'+host+'/api/v1/'+t+'/telemetry --header Content-Type:application/json --data "{temperature:25}"',sec:'curl -v -X POST https://'+host+'/api/v1/'+t+'/telemetry --header Content-Type:application/json --data "{temperature:25}"',l:["HTTP","HTTPs"]},
    MQTT:{noSec:'mosquitto_pub -d -q 1 -h '+host+' -p 1883 -t v1/devices/me/telemetry -u "'+t+'" -m "{temperature:25}"',sec:'mosquitto_pub -d -q 1 --cafile ca-root.pem -h '+host+' -p 8883 -t v1/devices/me/telemetry -u "'+t+'" -m "{temperature:25}"',l:["MQTT","MQTTs"]},
    CoAP:{noSec:'coap-client -v 6 -m POST coap://'+host+':5683/api/v1/'+t+'/telemetry -t json -e "{temperature:25}"',sec:'coap-client-openssl -v 6 -m POST coaps://'+host+':5684/api/v1/'+t+'/telemetry -t json -e "{temperature:25}"',l:["CoAP","CoAPs"]}};
  var INST={HTTP:{Windows:"Starting Windows 10 b17063, cURL is available by default",MacOS:"Starting Mac OS X 10.2 6C115 (Jaguar), cURL is available by default",Linux:"$sudo apt-get install curl"},
    MQTT:{Windows:"Use the instructions to download, install, setup and run mosquitto_pub",MacOS:"$brew install mosquitto",Linux:"$sudo apt-get install mosquitto-clients"},
    CoAP:{Windows:"Use the instructions to download, install, setup and run coap-client",MacOS:"$brew install libcoap",Linux:"$sudo apt-get install -y libcoap-1-0-bin"}};
  var ins=INST[p][os],c=CMD[p];
  body+=dlgToggle("proto",["HTTP","MQTT","CoAP"],p)+
    '<div class="ep-ostabs">'+["Windows","MacOS","Linux"].map(function(o){return '<button class="'+(o===os?'on':'')+'" data-dlgset="os|'+o+'">'+mi(o==="Windows"?"window":o==="MacOS"?"laptop_mac":"terminal")+o+'</button>'}).join("")+'</div>'+
    '<div class="ep-fpanel"><div class="ep-fpanel-t">Step 1. Install necessary client tools</div>'+(ins[0]==="$"?dlgCode(ins.slice(1)):'<div class="ep-fpanel-x">'+ins+'</div>')+'</div>'+
    '<div class="ep-fpanel"><div class="ep-fpanel-row"><div class="ep-fpanel-t">Step 2. Execute the following command</div>'+dlgToggle("sec",c.l,DLG.sec==="sec"?c.l[1]:c.l[0])+'</div>'+dlgCode(DLG.sec==="sec"?c.sec:c.noSec)+'</div>';
  var act=r.st!==0,tel=act?telOf(r):[];
  body+='<div class="ep-fpanel"><div class="ep-fpanel-row"><div class="ep-fpanel-t">State</div><span class="ep-cstate'+(act?'':' off')+'">'+(act?"Active":"Inactive")+'</span></div><div class="ep-fpanel-x">Latest telemetry</div>'+
    '<div class="ep-ftbl"><div class="h"><span>Time</span><span>Key</span><span>Value</span></div>'+(tel.length?tel.map(function(x,j){return '<div class="r"><span>2026-12-08 09:'+String(50-j*3).padStart(2,"0")+':12</span><span>'+x[0]+'</span><span>'+x[1]+'</span></div>'}).join(""):'<div class="e">No latest telemetry</div>')+'</div></div>';
  dlgOpen("Check connectivity",body,'<span class="flex-1"></span>'+dlgBtn("Close","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="ai">'+mi("auto_awesome")+'<span class="mdc-button__label">Generate dashboard with AI</span></button>',"ep-dlg-conn")}
/* Manage owner and groups */
function dlgOwner(r){var own=r.cust||"Tenant",gr=(r.gr&&r.gr.length?r.gr:[]);
  var body=dlgField("Owner*",own,mi("arrow_drop_down"))+'<label class="ep-ofield ep-chips"><span class="l">Groups</span><span class="cs">'+gr.map(function(g){return '<span class="ep-chip">'+g+mi("cancel")+'</span>'}).join("")+'<input placeholder="'+(gr.length?'':'Enter group name')+'"></span></label>';
  dlgOpen("Manage owner and groups",body,dlgBtn("Cancel","close")+dlgBtn("Update","save",1,1),"ep-dlg-owner")}
/* Generate dashboard with AI: no telemetry → the platform's modal; otherwise the assistant gets the prompt */
function dlgAi(r){var has=r.st!==0&&telOf(r).length;if(has){dlgClose();S.ai=1;save();renderAI();var ta=$("#epAi textarea");try{aiSend("Build a dashboard for "+r.n)}catch(e){if(ta){ta.value="Build a dashboard for "+r.n;ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus()}}return}
  dlgOpen("No telemetry data found",'<div class="ep-nodata">'+mi("sensors_off")+'<span>This device has not sent any telemetry yet.<br>Please send telemetry from the device first, then generate the dashboard.</span></div>',dlgBtn("Cancel","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="conn">'+mi("send")+'<span class="mdc-button__label">Send telemetry</span></button>',"ep-dlg-small")}
/* Delete device: the confirm dialog */
function dlgDel(r){dlgOpen("Are you sure you want to delete the device '"+r.n+"'?",'<div class="ep-dlg-x2">Be careful, after the confirmation the device and all related data will become unrecoverable.</div>',dlgBtn("No","close")+dlgBtn("Yes","del",1),"ep-dlg-small ep-dlg-confirm")}
var DLGMAP={"check connectivity":dlgConn,"manage credentials":dlgCred,"credentials":dlgCred,"manage owner and groups":dlgOwner,"generate dashboard with ai":dlgAi,"delete device":dlgDel};
document.addEventListener("click",function(ev){if(S.ent!=="device")return;var t=ev.target.closest&&ev.target.closest("[data-act],.ep2-menu button[data-mi]");if(!t)return;
  var a=(t.getAttribute("data-act")||t.textContent||"").trim().toLowerCase().replace(/^(delete|cancel|trash)+\s*/,function(m){return /delete/.test(m)?"delete ":""});
  if(a==="copy access token"){ev.stopPropagation();ev.preventDefault();try{navigator.clipboard&&navigator.clipboard.writeText(dlgTok(rec()))}catch(e){}dlgToast("Device access token has been copied to clipboard");return}
  var f=DLGMAP[a];if(!f)return;ev.stopPropagation();ev.preventDefault();if(t.closest(".ep2-menu"))closeMenu();f(rec())},true);
document.addEventListener("click",function(ev){var bd=ev.target.closest&&ev.target.closest(".ep-dlg-bd");if(!bd)return;var r=rec();
  if(ev.target===bd){dlgClose();return}
  var s=ev.target.closest("[data-dlgset]");if(s){var p=s.getAttribute("data-dlgset").split("|");if(p[0]==="cred"){DLG.cred={"Access token":"token","X.509":"x509","MQTT Basic":"mqtt"}[p[1]];dlgCred(r)}
    else if(p[0]==="proto"){DLG.proto=p[1];DLG.sec="noSec";dlgConn(r)}else if(p[0]==="os"){DLG.os=p[1];dlgConn(r)}else if(p[0]==="sec"){DLG.sec=/s$/.test(p[1])?"sec":"noSec";dlgConn(r)}return}
  var cp=ev.target.closest("[data-dlgcopy]");if(cp){try{navigator.clipboard&&navigator.clipboard.writeText(cp.getAttribute("data-dlgcopy"))}catch(e){}dlgToast("Copied to clipboard");return}
  var b=ev.target.closest("[data-dlg]");if(!b)return;var k=b.getAttribute("data-dlg");
  if(k==="close"||k==="save")dlgClose();else if(k==="ai")dlgAi(r);else if(k==="conn")dlgConn(r);else if(k==="del"){dlgClose();dlgToast("Prototype: the device is not deleted")}});
document.addEventListener("input",function(ev){var d=ev.target.closest&&ev.target.closest(".ep-dlg");if(!d)return;var s=d.querySelector('[data-dlg="save"]');if(s)s.disabled=false});
document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&$(".ep-dlg-bd"))dlgClose()});
/* 08.12 review: no duplicates on device / asset Overview — Status lives in Connection, the profile in Details, so the Summary rows (panel) and
   tiles (page) go; the customer moves to Details as "Owner: <name> (Customer)" (tech support: assigning to a customer is the owner, not a relation) */
function cutBlock(h,i){if(i<0)return h;var d=0,re=/<div\b|<\/div>/g,x;re.lastIndex=i;while((x=re.exec(h))){d+=x[0]==="</div>"?-1:1;if(d===0)return h.slice(0,i)+h.slice(re.lastIndex)}return h}
var overviewHDedup=overviewH;overviewH=function(r){var h=overviewHDedup(r);if(["device","asset"].indexOf(S.ent)<0)return h;
  h=cutBlock(h,h.search(/<div class="epd-sec [^"]*"><div class="epd-sech"><span>Summary<\/span>/));h=cutBlock(h,h.indexOf('<div class="eph-stats">'));
  var own=r.cust?r.cust+' <span class="eph-dim">(Customer)</span>':'Tenant',row='<div class="epd-row"><span class="epd-k">Owner</span><span class="epd-v">'+own+'</span></div>';
  var c=h.indexOf('<span class="epd-k">Created</span>');if(c>=0&&h.indexOf('<span class="epd-k">Owner</span>')<0){var s=h.lastIndexOf('<div class="epd-row',c);if(s>=0)h=h.slice(0,s)+row+h.slice(s)}
  return h};
/* 08.12 (tech support #1): device health in the header — status + last activity (any message, incl. keepalive) + last telemetry (newest key timestamp).
   Together they show "connected but sends no data". The Connection block keeps the rest (connect / disconnect, timeout, credentials). */
function hHealth(r){if(S.ent!=="device")return "";var on=r.st!==0,nodata=on&&r.kind==="gw";
  var la=on?"2 min ago":"3 d ago",lt=on?(nodata?"1 h ago":"2 min ago"):"3 d ago";
  return '<span class="eph-health"><span>Last activity <b'+(on?'':' class="warn"')+'>'+la+'</b></span><span class="sep">·</span><span>Last telemetry <b'+(on&&!nodata?'':' class="warn"')+'>'+lt+'</b></span>'+(nodata?'<span class="eph-hwarn" title="The device is active (keepalive) but has not sent telemetry for 1 h">'+mi("warning")+'Active, no telemetry</span>':'')+'</span>'}
var headHHealth=headH;headH=function(r,page){var h=headHHealth(r,page);if(S.ent!=="device"||!h)return h;return h.replace(/<span class="epd-sub">[^<]*<\/span>/,'<span class="epd-sub">'+hHealth(r)+'</span>')};
var hTopBarHealth=hTopBar;hTopBar=function(){hTopBarHealth();var st=$("#epTopH");if(st&&S.ent==="device"&&V()==="h"&&S.screen==="page"&&!st.querySelector(".eph-health"))st.insertAdjacentHTML("beforeend",hHealth(rec()))};
/* tech support: Details shows what the device gets from its profile (rule chain, queue, rules) */
function blockEnd(h,i){var d=0,re=/<div\b|<\/div>/g,x;re.lastIndex=i;while((x=re.exec(h))){d+=x[0]==="</div>"?-1:1;if(d===0)return re.lastIndex}return -1}
var overviewHProf=overviewH;overviewH=function(r){var h=overviewHProf(r);if(S.ent!=="device")return h;var k=h.indexOf('<span class="epd-k">Device profile');if(k<0||h.indexOf('<span class="epd-k">Rule chain')>=0)return h;
  var s0=h.lastIndexOf('<div class="epd-row',k),e0=blockEnd(h,s0);if(e0<0)return h;
  var al=r.kind==="energy"||r.kind==="truck"?1:0,cf=r.kind==="air"||r.p==="Smart Thermostats"?1:0;
  var row='<div class="epd-row epd-hrow"><span class="epd-k">Rule chain<span class="epd-hint">Set by the device profile</span></span><span class="epd-v eph-fromprof"><a class="ep-link">'+qRC(r)+'</a></span></div>'+'<div class="epd-row epd-hrow"><span class="epd-k">Queue<span class="epd-hint">Rule engine queue for this device’s messages. Set in the device profile; Main is the default.</span></span><span class="epd-v">'+qChip(r)+'</span></div>';
  return h.slice(0,e0)+row+h.slice(e0)};
/* tech support #3: `active` is computed by the server — editing it by hand is ignored; warn before editing */
/* #4: a chart icon next to ⋮ in Latest telemetry builds a chart for that key (today: select rows → Create widget → pick a bundle) */
/* #7: Relations — both directions at once and the hierarchy path, instead of the From / To dropdown */
var tabDemoRel=tabDemo;tabDemo=function(name,r){var T=name.toLowerCase();
  if(T==="relations"&&V()==="h"&&["device","asset"].indexOf(S.ent)>=0)return relTab(r);
  var h=tabDemoRel(name,r);if(V()!=="h"||S.ent!=="device")return h;
  if(T==="attributes")h=h.replace(/(<\/button>active<\/td><td>)(true|false)(<\/td><td class="eg-tdact">)/,function(_,a,v,b){return a+v+'<span class="eph-sys" title="Computed by the server">'+mi("lock")+'Computed by the server</span>'+b.replace('<td class="eg-tdact">','<td class="eg-tdact" data-activewarn>')});
  if(T==="latest telemetry")h=h.replace(/<\/button>([A-Za-z0-9_]+)<\/td>([\s\S]*?)<td class="eg-tdact">/g,function(m,k,mid){return '</button>'+k+'</td>'+mid+'<td class="eg-tdact"><button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-kchart" data-kchart="'+k+'" title="Show '+k+' on a chart">'+mi("show_chart")+'</button>'});
  return h};
function relTab(r){var up=[],down=[],path=[];
  if(S.ent==="device"){var lb=r.lbl||"Room 101";path=/^Floor/.test(lb)?["Building A",lb]:["Building A","Floor 2",lb];up=[["Contains","Asset",r.lbl||"Room 101"]];if(r.kind!=="gw")up.push(["Manages","Asset","HVAC line 1"]);if(r.gw)down=[["Created","Device","Thermostat T-101"],["Created","Device","AM308 Room 101"]];
    /* the platform adds a "Created" relation from a gateway to each device it created — the child shows its gateway among the parents */
    if(!r.gw&&(r.n==="Thermostat T-101"||r.n==="AM308 Room 101"))up.push(["Created","Device","Gateway GW-01"])}
  else{path=["Building A","Floor 2"];up=[["Contains","Asset","Floor 2"]];down=[["Contains","Device","AM308 Room 101"],["Contains","Device","Thermostat T-101"]]}
  ((S.relx||{})[S.ent+"|"+r.n]||[]).forEach(function(x){(x[0]==="up"?up:down).push([x[1],x[2],x[3]])}); /* relations added in the prototype */
  var rows=up.map(function(x){return [mi("hub")+'Parent',x[0],x[1],'<a class="ep-link">'+x[2]+'</a>']}).concat(down.map(function(x){return [mi("workspaces")+'Child',x[0],x[1],'<a class="ep-link">'+x[2]+'</a>']}));
  var tr=rows.map(function(x){return '<tr><td class="eg-tdcb"><span class="eg-tdbox"></span></td>'+x.map(function(c,i){return '<td'+(i===0?' class="eph-rdir"':'')+'>'+c+'</td>'}).join("")+'<td class="eg-tdact"><button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="More">'+mi("more_vert")+'</button></td></tr>'}).join("");
  var rv=S.relv||"diagram",tg='<div class="tb-toggle-header eph-relv" data-seg>'+[["diagram","Diagram"],["tables","Tables"],["table","List"]].map(function(x){return '<span class="tb-toggle'+(rv===x[0]?' checked':'')+'" data-relv="'+x[0]+'">'+x[1]+'</span>'}).join("")+'</div>';
  if(rv==="tables")return '<div class="eg-tdframe eph-relframe"><div class="eg-tdhead">'+tg+'<span class="flex-1"></span>'+
    '<button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Add relation" data-reladd>'+mi("add")+'</button><button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Refresh">'+mi("refresh")+'</button></div>'+relTables(r,up,down)+'</div>';
  if(rv==="diagram")return '<div class="eg-tdframe eph-relframe"><div class="eg-tdhead">'+tg+'<span class="flex-1"></span>'+
    '<button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Add relation" data-reladd>'+mi("add")+'</button><button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Refresh">'+mi("refresh")+'</button></div>'+relFlow(r,up,down)+'</div>';
  return '<div class="eph-relpath">'+mi("account_tree")+path.map(function(p){return '<a class="ep-link">'+p+'</a>'}).join('<span class="sep">›</span>')+'<span class="sep">›</span><b>'+r.n+'</b>'+(down.length?'<span class="sep">›</span><span class="eph-dim">'+down.length+' children</span>':'')+'</div>'+
    '<div class="eg-tdframe"><div class="eg-tdhead">'+tg+'<label class="eg-search eg-tsearch eg-tdsearch">'+mi("search")+'<input placeholder="Search relations"></label><span class="flex-1"></span>'+
    '<button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Add relation" data-reladd>'+mi("add")+'</button><button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Refresh">'+mi("refresh")+'</button></div>'+
    (tr?'<div class="eg-tdtbl"><table><thead><tr><th class="eg-tdcb"><span class="eg-tdbox"></span></th><th>Direction</th><th>Type</th><th>Entity type</th><th>Entity name</th><th></th></tr></thead><tbody>'+tr+'</tbody></table></div>':'<div class="eg-tdempty">No relations</div>')+
    '<div class="eg-tdfoot">1 – '+rows.length+' of '+rows.length+'</div></div>'}
/* 14.12 review: "Tables" variant — the same parents → this → children flow, but parents and children are small tables (scales to many relations) */
function relTables(r,up,down){var IC={Asset:"domain",Device:"devices_other",Customer:"supervisor_account"},me=S.ent==="device"?"This device":"This asset";
  var tbl=function(dir,ic,ttl,rows,add){var body=rows.length?rows.map(function(x){return '<tr data-rnode="'+x[1]+'|'+x[2]+'"><td><span class="eph-rtname">'+mi(IC[x[1]]||"category")+'<span class="eph-rtn">'+x[2]+'</span></span></td><td>'+x[1]+'</td><td>'+x[0]+'</td><td class="eg-tdact"><button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-rmore" title="More" data-rmore="'+dir+'">'+mi("more_vert")+'</button></td></tr>'}).join(""):'<tr class="eph-rtempty"><td colspan="4">No '+ttl.toLowerCase()+'</td></tr>';
    return '<div class="eph-rtbl"><div class="eph-rth">'+mi(ic)+'<b>'+ttl+'</b><span class="eph-dim">'+rows.length+'</span><span class="flex-1"></span><button class="mdc-button eph-rtadd" data-reladd>'+mi("add")+'<span>'+add+'</span></button></div>'+
      '<div class="eph-rtsc"><table><thead><tr><th>Entity</th><th>Type</th><th>Relation</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div></div>'};
  return '<div class="eph-rflow eph-rtflow">'+tbl("up","hub","Parents",up,"Add parent")+'<i class="eph-rv eph-rarr"></i>'+
    '<div class="eph-rnode eph-rself">'+mi(IC[S.ent==="device"?"Device":"Asset"])+'<span class="t"><b>'+r.n+'</b><small>'+me+'</small></span></div>'+
    '<i class="eph-rv eph-rarr"></i>'+tbl("down","workspaces","Children",down,"Add child")+'</div>'}
function relFlow(r,up,down){var IC={Asset:"domain",Device:"devices_other",Customer:"supervisor_account"};
  function node(x,dir){return '<div class="eph-rnode" data-rnode="'+x[1]+'|'+x[2]+'" tabindex="0">'+mi(IC[x[1]]||"category")+'<span class="t"><a class="ep-link">'+x[2]+'</a><small>'+x[1]+'</small></span><button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-rmore" title="More" data-rmore="'+dir+'">'+mi("more_vert")+'</button></div>'}
  function chip(t,dir){return '<span class="eph-rtype" title="'+(dir==="up"?t+' → this':'this → '+t)+'">'+t+'</span>'}
  function ghost(t){return '<div class="eph-rcell eph-rghost-c"><div class="eph-rnode eph-rghost" data-reladd>'+mi("add")+'<span class="t">'+t+'</span></div></div>'}
  var me=S.ent==="device"?"This device":"This asset";
  function add(t){return '<div class="eph-rcell eph-rghost-c eph-raddc"><div class="eph-rnode eph-rghost" data-reladd title="'+t+'">'+mi("add")+'<span class="t">'+t+'</span></div></div>'}
  function lbl(ic,t,n){return '<span class="eph-rlbl2">'+mi(ic)+t+'<b>'+n+'</b></span>'}
  var ups=up.length?up.map(function(x){return '<div class="eph-rcell">'+node(x,"up")+'<i class="eph-rv"></i>'+chip(x[0],"up")+'<i class="eph-rv"></i></div>'}).join("")+add("Add parent"):ghost("Add parent");
  var dns=down.length?down.map(function(x){return '<div class="eph-rcell">'+'<i class="eph-rv"></i>'+chip(x[0],"down")+'<i class="eph-rv eph-rarr"></i>'+node(x,"down")+'</div>'}).join("")+add("Add child"):ghost("Add child");
  return '<div class="eph-rflow">'+
    '<div class="eph-rrow eph-rup'+(up.length?' hasadd':' empty')+'">'+ups+'</div>'+
    '<div class="eph-rselfc"><i class="eph-rv'+(up.length?'':' dash')+'"></i>'+lbl("hub","Parents",up.length)+'<i class="eph-rv eph-rarr'+(up.length?'':' dash')+'"></i>'+
    '<div class="eph-rnode eph-rself">'+mi(IC[S.ent==="device"?"Device":"Asset"])+'<span class="t"><b>'+r.n+'</b><small>'+me+'</small></span></div>'+
    '<i class="eph-rv'+(down.length?'':' dash')+'"></i>'+lbl("workspaces","Children",down.length)+'<i class="eph-rv'+(down.length?'':' dash')+'"></i></div>'+
    '<div class="eph-rrow eph-rdown'+(down.length?' hasadd':' empty')+'">'+dns+'</div></div>'}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var v=t.closest("[data-relv]");if(v){ev.stopPropagation();ev.preventDefault();S.relv=v.getAttribute("data-relv");save();show();return}
  var ra=t.closest("[data-reladd]");if(ra){ev.stopPropagation();ev.preventDefault();dlgRelAdd(/child/i.test(ra.textContent)?"down":"up");return}
  if(t.closest("[data-rmore]")){ev.stopPropagation();ev.preventDefault();dlgToast("Relation menu: Edit relation, Delete relation");return}
  var n=t.closest("[data-rnode]");if(n){ev.stopPropagation();ev.preventDefault();var a=n.getAttribute("data-rnode").split("|");relOpen(a[0],a[1])}},true);
function kChart(k,tw){var r=rec(),act=r.st!==0,N={"1 h":60,"24 h":96,"7 d":84}[tw],W=720,H=220,L=40,B=24,h0=0;for(var i=0;i<k.length;i++)h0=(h0*31+k.charCodeAt(i))%9973;
  var pts=[],stop=act?N:Math.round(N*.6);for(i=0;i<stop;i++){var v=.5+.25*Math.sin(i/6+h0)+.12*Math.sin(i/1.7+h0*2)+.05*Math.sin(i*1.3);pts.push([L+i*(W-L-8)/(N-1),10+(1-v)*(H-B-20)])}
  var d=pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" "),grid="";for(i=0;i<=4;i++){var y=10+i*(H-B-20)/4;grid+='<line x1="'+L+'" x2="'+(W-8)+'" y1="'+y+'" y2="'+y+'" stroke="rgba(0,0,0,.08)"/>'}
  var lbl={"1 h":["10:00","10:30","now"],"24 h":["Dec 7, 10:00","22:00","now"],"7 d":["Dec 1","Dec 4","now"]}[tw];
  return '<svg viewBox="0 0 '+W+' '+H+'" class="eph-kchart-svg">'+grid+'<polygon points="'+L+','+(H-B-10)+' '+d+' '+pts[pts.length-1][0].toFixed(1)+','+(H-B-10)+'" fill="'+(act?'rgba(0,105,92,.08)':'rgba(0,0,0,.05)')+'"/><polyline points="'+d+'" fill="none" stroke="'+(act?'#00695c':'rgba(0,0,0,.38)')+'" stroke-width="1.6"/>'+
    '<text x="'+L+'" y="'+(H-6)+'" class="ax">'+lbl[0]+'</text><text x="'+((W+L)/2)+'" y="'+(H-6)+'" class="ax" text-anchor="middle">'+lbl[1]+'</text><text x="'+(W-8)+'" y="'+(H-6)+'" class="ax" text-anchor="end">'+lbl[2]+'</text></svg>'}
function dlgKChart(k,tw){tw=tw||"24 h";var r=rec(),v=(telOf(r).filter(function(x){return x[0]===k})[0]||[k,"—"])[1];
  dlgOpen(k,'<div class="eph-kchead"><span class="v">'+v+'</span><span class="eph-dim">'+(r.st!==0?'Updated 2 min ago':'Last value 3 d ago')+'</span><span class="flex-1"></span>'+dlgToggle("ktw",["1 h","24 h","7 d"],tw)+'</div>'+kChart(k,tw),
    '<span class="flex-1"></span>'+dlgBtn("Close","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="close">'+mi("dashboard")+'<span class="mdc-button__label">Add to dashboard</span></button>',"ep-dlg-conn ep-dlg-kchart");$(".ep-dlg").setAttribute("data-k",k)}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-kchart]");if(b){ev.stopPropagation();ev.preventDefault();dlgKChart(b.getAttribute("data-kchart"));return}
  var s=ev.target.closest&&ev.target.closest('[data-dlgset^="ktw|"]');if(s){ev.stopPropagation();dlgKChart($(".ep-dlg").getAttribute("data-k"),s.getAttribute("data-dlgset").split("|")[1]);return}
  var a=ev.target.closest&&ev.target.closest("[data-activewarn] button:not(.eph-star):not([data-menu])");if(a){ev.stopPropagation();ev.preventDefault();
    dlgOpen("Edit attribute 'active'?",'<div class="ep-warnbox">'+mi("warning")+'<div>This value is computed by the server (device activity service). A manual change is ignored and will be overwritten by the next message from the device.<br><br>To recalculate the status, change <b>inactivityTimeout</b> instead.</div></div>',dlgBtn("Cancel","close")+dlgBtn("Edit anyway","close"),"ep-dlg-small")}},true);
/* the favourites sparkline opens the same key chart */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-sparkbtn");if(!b)return;var row=b.closest(".eph-fav"),f=row&&row.querySelector('[data-fav^="t|"]');if(!f)return;ev.stopPropagation();dlgKChart(f.getAttribute("data-fav").slice(2))},true);
/* 08.12 review: favourites as value cards (as the platform's Value card widget) at the top of the Overview, above Details;
   the Name row is not repeated in Details (it is the header) unless the section is being edited */
function vcSpark(k,act){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;var W=160,H=32,K=24,a=[];
  for(i=0;i<K;i++)a.push(Math.max(.1,Math.min(.95,(.45+.3*Math.sin(i/3+h))*.6+(((Math.sin(h*99+i*12.9898)*43758.5453)%1+1)%1)*.45)));
  if(!act)a=a.slice(0,Math.floor(K*.6));var mx=Math.max.apply(null,a)||1,xe=((a.length-1)/(K-1)*W).toFixed(1);
  var d=a.map(function(v,i){return (i/(K-1)*W).toFixed(1)+","+(H-2-v/mx*(H-6)).toFixed(1)}).join(" "),c=act?"#00695c":"rgba(0,0,0,.38)",f=act?"rgba(0,105,92,.1)":"rgba(0,0,0,.05)";
  return '<svg class="eph-vcspark" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><polygon points="0,'+H+' '+d+' '+xe+','+H+'" fill="'+f+'"/><polyline points="'+d+'" fill="none" stroke="'+c+'" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>'}
favCard=function(r){var f=favOf(r),act=r.st!==0,tel=telOf(r),at=attrsOf(r);
  var tc=f.t.map(function(k,j){var v=(tel.filter(function(x){return x[0]===k})[0]||[k,"—"])[1],m=String(v).match(/^(-?[\d.,]+)\s*(.*)$/);
    return '<div class="eph-vc eph-fav">'+'<div class="t"><span>'+k+'</span>'+favStar("t",k,1)+'</div><div class="v">'+(m?m[1]+(m[2]?'<span class="u">'+m[2]+'</span>':''):v)+'</div>'+
      '<div class="s'+(act?'':' stale')+'">'+(act?hAgo(j+1):"3 d ago")+'</div><button class="eph-sparkbtn eph-vcbtn" title="Show '+k+' on a chart">'+vcSpark(k,act)+'</button></div>'}).join("");
  var ac=f.a.map(function(k){var a=at.filter(function(x){return x[0]===k})[0]||[k,"—",0];
    return '<div class="eph-vc eph-vca eph-fav"><div class="t"><span>'+k+'</span>'+favStar("a",k,1)+'</div><div class="v sm">'+a[1]+'</div><div class="s">Attribute · updated '+(a[2]>=1440?Math.round(a[2]/1440)+" d ago":hAgo(1))+'</div></div>'}).join("");
  var add='';
  return '<div class="epd-sec eph-favcard eph-favcards"><div class="epd-sech"><span>Favorites</span><span class="eph-favnote2">Pinned for all '+(S.ent==="asset"?"assets":"devices")+' with profile '+(r.p||"default")+'</span><span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="Latest telemetry"><span class="mdc-button__label">Pin a key</span></button></div>'+
    (tc?'<div class="eph-vcgrid">'+tc+'</div>':'')+(ac?'<div class="eph-vcgrid eph-vcgrid-a">'+ac+'</div>':'')+'</div>'};
var overviewHVC=overviewH;overviewH=function(r){var h=overviewHVC(r);if(["device","asset"].indexOf(S.ent)<0)return h;
  var i=h.search(/<div class="epd-sec [^"]*eph-favcard/);if(i>=0){var e=blockEnd(h,i),fc=h.slice(i,e);h=h.slice(0,i)+h.slice(e);
    if(S.screen==="page"&&h.indexOf('<div class="eph-ov">')>=0)h=h.replace('<div class="eph-ov">','<div class="eph-ov">'+fc.replace("epd-sec ","epd-sec eph-card "));else{var qa=h.indexOf('<div class="eph-qacts">');if(qa===0){var qe=blockEnd(h,0);h=h.slice(0,qe)+fc+h.slice(qe)}else h=fc+h}}
  if(S.editSec<0&&!(typeof S.dEdit==="number")){var n=h.indexOf('<span class="epd-k">Name</span>');if(n>=0){var s0=h.lastIndexOf('<div class="epd-row',n);h=h.slice(0,s0)+h.slice(blockEnd(h,s0))}}
  return h};
/* 08.12 review: value cards get a real chart (as the platform's Value and chart card): data around the current value, min / max on the Y axis,
   time on the X axis, last point marked, hover shows the value and time */
function vcSeries(k,v,act){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;var n=parseFloat(String(v).replace(/,/g,""));if(isNaN(n))return null;
  var N=48,amp=Math.max(Math.abs(n)*.08,1),a=[];for(i=0;i<N;i++){var w=Math.sin(i/7+h)*.6+Math.sin(i/2.3+h*2)*.25+((((Math.sin(h*99+i*12.9898)*43758.5453)%1)+1)%1-.5)*.3;a.push(n+w*amp)}
  var sh=n-a[N-1];a=a.map(function(x){return x+sh});var dec=/\./.test(String(v))?(String(v).split(".")[1]||"").replace(/\D.*/,"").length:0;
  a=a.map(function(x){return +x.toFixed(dec)});return {a:a,N:N,dec:dec}}
function vcChart(k,v,act){var s=vcSeries(k,v,act);if(!s)return "";var a=s.a,N=s.N,W=200,H=64,mn=Math.min.apply(null,a),mx=Math.max.apply(null,a);if(mx===mn){mx+=1;mn-=1}
  var x=function(i){return i/(N-1)*W},y=function(val){return 4+(1-(val-mn)/(mx-mn))*(H-8)},pts=a.map(function(val,i){return x(i).toFixed(1)+","+y(val).toFixed(1)}).join(" ");
  var c=act?"#00695c":"rgba(0,0,0,.38)",f=act?"rgba(0,105,92,.1)":"rgba(0,0,0,.05)",li=a.length-1,fmt=function(n){return n.toLocaleString("en-US",{maximumFractionDigits:s.dec})};
  return '<div class="eph-vchart" data-k="'+q(k)+'" data-s="'+a.join(",")+'" data-n="'+N+'" data-act="'+(act?1:0)+'"><div class="yl"><span>'+fmt(mx)+'</span><span>'+fmt(mn)+'</span></div>'+
    '<div class="pl"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><line x1="0" x2="'+W+'" y1="4" y2="4" class="g"/><line x1="0" x2="'+W+'" y1="'+(H/2)+'" y2="'+(H/2)+'" class="g"/><line x1="0" x2="'+W+'" y1="'+(H-4)+'" y2="'+(H-4)+'" class="g"/>'+
    '<polygon points="0,'+H+' '+pts+' '+x(li).toFixed(1)+','+H+'" fill="'+f+'"/><polyline points="'+pts+'" fill="none" stroke="'+c+'" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>'+
    '<i class="dot'+(act?'':' off')+'" style="left:'+(x(li)/W*100).toFixed(2)+'%;top:'+y(a[li]).toFixed(1)+'px"></i><i class="hl"></i><span class="tip"></span>'+
    (act?'<div class="xl"><span>24 h ago</span><span>12 h</span><span>now</span></div>':'<div class="xl"><span>Dec 4</span><span>offline since '+fmtT(tAt(1-SCN[5].la/1440))+'</span></div>')+'</div></div>'}
var favCardVC=favCard;favCard=function(r){var act=r.st!==0,h=favCardVC(r),tel=telOf(r);
  return h.replace(/<button class="eph-sparkbtn eph-vcbtn" title="Show ([^"]+) on a chart">[\s\S]*?<\/button>/g,function(m,k){var v=(tel.filter(function(x){return x[0]===k})[0]||[k,"—"])[1],c=vcChart(k,v,act);
    return c?'<button class="eph-sparkbtn eph-vcbtn" title="Open the '+k+' chart">'+c+'</button>':''})};
document.addEventListener("mousemove",function(ev){var c=ev.target.closest&&ev.target.closest(".eph-vchart .pl");if(!c)return;var w=c.closest(".eph-vchart"),a=w.getAttribute("data-s").split(",").map(Number),N=+w.getAttribute("data-n");
  var rc=c.getBoundingClientRect(),i=Math.max(0,Math.min(a.length-1,Math.round((ev.clientX-rc.left)/rc.width*(N-1)))),hl=c.querySelector(".hl"),tp=c.querySelector(".tip");
  var mins=(N-1-i)*30,t=mins<60?(mins?mins+" min ago":"now"):Math.floor(mins/60)+" h "+(mins%60?mins%60+" min ":"")+"ago";if(w.getAttribute("data-act")==="0")t=t.replace("now","Dec 5, 11:00").replace(/ago$/,"before offline");
  hl.style.left=(i/(N-1)*100)+"%";hl.style.display="block";tp.style.display="block";tp.textContent=a[i]+" · "+t;var tl=i/(N-1)*rc.width;tp.style.left=Math.min(Math.max(tl,40),rc.width-40)+"px"});
document.addEventListener("mouseout",function(ev){var c=ev.target.closest&&ev.target.closest(".eph-vchart .pl");if(!c||c.contains(ev.relatedTarget))return;c.querySelector(".hl").style.display="none";c.querySelector(".tip").style.display="none"});
/* 08.12 review: back to sparklines in the value cards (the full chart opens on click) */
favCard=favCardVC;
/* with sparklines the cards are compact again: telemetry and attributes share one row */
var favCardOne=favCard;favCard=function(r){return favCardOne(r).replace('</div><div class="eph-vcgrid eph-vcgrid-a">','')};
/* 08.12 review: connectivity as a status timeline — green = active, red = inactive, over the last 24 h / 7 d.
   Data: the server raises ACTIVITY / INACTIVITY events (lastConnectTime / lastDisconnectTime keep only the last ones) — a history needs them saved (rule chain or backend) */
function connSegs(r,tw){var on=r.st!==0,h=0,s=r.n||"";for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%997;
  if(!on)return tw==="7 d"?[[0,.42,1],[.42,.47,0],[.47,.58,1],[.58,1,0]]:[[0,1,0]];
  if(r.kind==="gw")return [[0,.3,1],[.3,.34,0],[.34,1,1]];
  var g=[[0,.18,1],[.18,.21,0],[.21,.64,1],[.64,.655,0],[.655,1,1]];if(h%3===0)g=[[0,1,1]];return g}
function connBar(r,tw){tw=tw||S.ctw||"24 h";var g=connSegs(r,tw),span=tw==="7 d"?7*24*60:24*60,now=new Date(2026,11,8,10,0);
  var fmt=function(f){var d=new Date(now.getTime()-(1-f)*span*60000);return (tw==="7 d"?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]+" ":"")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
  var dur=function(a,b){var m=Math.round((b-a)*span);return m<60?m+" min":m<1440?Math.round(m/60)+" h":Math.round(m/1440)+" d"};
  var up=g.filter(function(x){return x[2]}).reduce(function(t,x){return t+x[1]-x[0]},0),offs=g.filter(function(x){return !x[2]}).length;
  var bar=g.map(function(x){return '<i class="'+(x[2]?'on':'off')+'" style="left:'+(x[0]*100)+'%;width:'+((x[1]-x[0])*100)+'%" title="'+(x[2]?'Active':'Inactive')+' · '+fmt(x[0])+' – '+(x[1]>=1?'now':fmt(x[1]))+' ('+dur(x[0],x[1])+')"></i>'}).join("");
  return '<div class="eph-cbar"><div class="eph-cbar-h"><span class="eph-cbar-sum">'+(up>=.999?'Active the whole period':up<=.001?'<span class="warn">Inactive the whole period</span>':Math.round(up*1000)/10+'% active · '+offs+' outage'+(offs===1?'':'s'))+'</span><span class="flex-1"></span>'+dlgToggle("ctw",["24 h","7 d"],tw)+'</div>'+
    '<div class="eph-cbar-t'+(tw==="7 d"?' dense':'')+'">'+connBuckets(g,tw,fmt)+'</div>'+connTicks(g,fmt)+
    '<div class="eph-cbar-l"><span><b class="on"></b>Active</span><span><b class="off"></b>Inactive</span></div></div>'}
/* 08.12 review: the axis shows the times when the status changed (not 24 h ago / 12 h / now) */
function connTicks(g,fmt){var t=[],used=[],put=function(f,txt,cls){if(used.some(function(u){return Math.abs(u-f)<.12}))return;used.push(f);t.push('<span style="left:'+(f*100)+'%"'+(cls?' class="'+cls+'"':f>.9?' class="r"':f<.06?' class="l"':'')+'>'+txt+'</span>')};
  g.forEach(function(x){if(x[2])return;var a=x[0],b=x[1];if(a<=0&&b>=1){put(0,'Inactive since '+fmtT(tAt(1-SCN[5].la/1440)),'l');return}
    if(b>=1){put(a,fmt(a)+' →');return}if(b-a<.12)put((a+b)/2,fmt(a)+'–'+fmt(b).split(" ").pop());else{put(a,fmt(a));put(b,fmt(b))}});
  return '<div class="eph-cbar-x eph-cbar-xt">'+t.join("")+'</div>'}
/* 08.12 review: status-page style — one thin bar per time slot (24 h: 15 min, 7 d: 1 h); green active, amber partly inactive, red inactive */
function connBuckets(g,tw,fmt){var N=tw==="7 d"?168:96,o="";for(var i=0;i<N;i++){var a=i/N,b=(i+1)/N,up=0;g.forEach(function(x){if(x[2])up+=Math.max(0,Math.min(b,x[1])-Math.max(a,x[0]))});var fr=up/(b-a),c=fr>=.999?"on":fr<=.001?"off":"part";
  o+='<i class="'+c+'" title="'+fmt(a)+' – '+(b>=1?'now':fmt(b))+' · '+(c==="on"?"Active":c==="off"?"Inactive":Math.round((1-fr)*100)+"% inactive")+'"></i>'}return o}
var hDevConnBar=hDevConn;hDevConn=function(r){var h=hDevConnBar(r);return h.replace('<div class="epd-sech"><span>Connection</span></div>','<div class="epd-sech"><span>Connection</span></div><div class="epd-row eph-cbar-row">'+connBar(r)+'</div>')};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-cbar [data-dlgset^="ctw|"]');if(!b)return;ev.stopPropagation();ev.preventDefault();S.ctw=b.getAttribute("data-dlgset").split("|")[1];save();
  $$(".eph-cbar").forEach(function(c){c.outerHTML=connBar(rec(),S.ctw)})},true);
/* 08.12 review: not "Favorites" — two sections, Telemetry and Attributes, with the keys pinned to the Overview.
   A/B (Variants → Pinned keys): rows with sparklines, or cards with charts */
favCard=function(r){var f=favOf(r),act=r.st!==0,tel=telOf(r),at=attrsOf(r),cards=(S.pinv||"rows")==="cards";
  var tv=function(k){return (tel.filter(function(x){return x[0]===k})[0]||[k,"—"])[1]},av=function(k){return at.filter(function(x){return x[0]===k})[0]||[k,"—",0]};
  var age=function(j){return act?hAgo(j+1):"3 d ago"},upd=function(m){return m>=1440?Math.round(m/1440)+" d ago":hAgo(1)};
  var head=function(t,tab,note){return '<div class="epd-sech eph-pinh"><span>'+t+'</span>'+(note?'<span class="eph-favnote2">'+note+'</span>':'')+'<span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="'+tab+'"><span class="mdc-button__label">View all</span></button></div>'};
  var empty=function(tab,what){return '<div class="epd-row epf-empty eph-favempty">No '+what+' pinned. Use ☆ in <a class="ep-link" data-gtab="'+tab+'">'+tab+'</a>.</div>'};
  var T,A;
  if(cards){
    T=f.t.map(function(k,j){var v=tv(k),m=String(v).match(/^(-?[\d.,]+)\s*(.*)$/);return '<div class="eph-vc eph-fav"><div class="t"><span>'+k+'</span>'+favStar("t",k,1)+'</div><div class="v">'+(m?m[1]+(m[2]?'<span class="u">'+m[2]+'</span>':''):v)+'</div>'+
      '<div class="s'+(act?'':' stale')+'">'+age(j)+'</div>'+(vcSeries(k,v,act)?'<button class="eph-sparkbtn eph-vcbtn eph-vcchart" title="Open the '+k+' chart">'+vcChart(k,v,act)+'</button>':'')+'</div>'}).join("");
    A=f.a.map(function(k){var a=av(k);return '<div class="eph-vc eph-vca eph-fav"><div class="t"><span>'+k+'</span>'+favStar("a",k,1)+'</div><div class="v sm">'+a[1]+'</div><div class="s">Updated '+upd(a[2])+'</div></div>'}).join("");
    T=T?'<div class="eph-vcgrid eph-vcgrid-t">'+T+'</div>':empty("Latest telemetry","telemetry");A=A?'<div class="eph-vcgrid eph-vcgrid-a">'+A+'</div>':empty("Attributes","attributes")}
  else{
    T=f.t.map(function(k,j){return '<div class="epd-row eph-fav eph-pinrow"><span class="epd-k">'+favStar("t",k,1)+k+'</span><span class="epd-v"><button class="eph-sparkbtn" title="Open the '+k+' chart">'+favSpark(k,act)+'</button>'+tv(k)+'<span class="epf-time'+(act?'':' eph-stale')+'">'+age(j)+'</span></span></div>'}).join("")||empty("Latest telemetry","telemetry");
    A=f.a.map(function(k){var a=av(k);return '<div class="epd-row eph-fav eph-pinrow"><span class="epd-k">'+favStar("a",k,1)+k+'</span><span class="epd-v">'+a[1]+'<span class="epf-time">Updated '+upd(a[2])+'</span></span></div>'}).join("")||empty("Attributes","attributes")}
  var note='Pinned for all '+(S.ent==="asset"?"assets":"devices")+' with profile '+(r.p||"default");
  return '<div class="epd-sec eph-favcard eph-pinwrap'+(cards?' eph-pincards':' eph-pinrows')+'"><div class="eph-pinsec">'+head("Telemetry","Latest telemetry",note)+T+'</div><div class="eph-pinsec">'+head("Attributes","Attributes")+A+'</div></div>'};
/* 08.12 review: side panel — Details first, then the pinned Telemetry / Attributes; "Overwrite activity time for connected device" (gateway setting)
   moves from Details to Connection, next to the activity facts it changes */
var overviewHOrder=overviewH;overviewH=function(r){var h=overviewHOrder(r);if(["device","asset"].indexOf(S.ent)<0)return h;
  var ow=h.indexOf('Overwrite activity time'),owRow="";if(ow>=0){var s0=h.lastIndexOf('<div class="epd-row',ow),e0=blockEnd(h,s0);owRow=h.slice(s0,e0);h=h.slice(0,s0)+h.slice(e0)}
  if(owRow){var cn=h.indexOf('<span class="epd-k">Inactivity timeout</span>');if(cn>=0){var c0=h.lastIndexOf('<div class="epd-row',cn);
    owRow='<div class="epd-row epd-hrow"><span class="epd-k">Overwrite activity time<span class="epd-hint">Devices connected through this gateway</span></span><span class="epd-v">'+(owRow.match(/<span class="epd-v">([\s\S]*?)<\/span><\/div>$/)||[0,"No"])[1]+'</span></div>';
    h=h.slice(0,blockEnd(h,c0))+owRow+h.slice(blockEnd(h,c0))}}
  if(S.screen!=="page"){var p=h.search(/<div class="epd-sec [^"]*eph-favcard/);if(p>=0){var pe=blockEnd(h,p),pin=h.slice(p,pe);h=h.slice(0,p)+h.slice(pe);
    var dt=h.indexOf('<span>Details</span>'),d=dt>=0?Math.max(h.lastIndexOf('<div class="epd-sec"',dt),h.lastIndexOf('<div class="epd-sec ',dt)):-1;if(d>=0){var de=blockEnd(h,d);h=h.slice(0,de)+pin+h.slice(de)}else h=pin+h}}
  return h};
/* 08.12 review: up to 4 telemetry keys and 4 attributes can be pinned */
var FAVMAX=4,favToggleLim=favToggle;favToggle=function(r,kind,k){var f=favOf(r);if(f[kind].indexOf(k)<0&&f[kind].length>=FAVMAX){dlgToast("Up to "+FAVMAX+" "+(kind==="t"?"telemetry keys":"attributes")+" can be pinned. Unpin one first.");return}favToggleLim(r,kind,k)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-favsel]");if(!b)return;var kind=b.getAttribute("data-favsel"),fr=b.closest(".eg-tdframe"),f=favOf(rec()),add=0;
  fr.querySelectorAll("tbody tr.ep-tdchk [data-fav]").forEach(function(x){var k=x.getAttribute("data-fav").split("|").slice(1).join("|");if(f[kind].indexOf(k)<0)add++});
  if(f[kind].length+add>FAVMAX){ev.stopPropagation();ev.preventDefault();dlgToast("Up to "+FAVMAX+" "+(kind==="t"?"telemetry keys":"attributes")+" can be pinned — "+(FAVMAX-f[kind].length)+" left.")}},true);
var favCardLim=favCard;favCard=function(r){var f=favOf(r),h=favCardLim(r);
  return h.replace('<span>Telemetry</span>','<span>Telemetry</span><span class="eph-pincount">'+f.t.length+' / '+FAVMAX+'</span>').replace('<span>Attributes</span>','<span>Attributes</span><span class="eph-pincount">'+f.a.length+' / '+FAVMAX+'</span>')};
/* 08.12 review:
   - demo defaults show up to 4 pinned telemetry keys and 0–4 attributes (varies per profile), no counter;
   - a section with nothing pinned is not shown (no empty state);
   - charts only for numeric keys that change over time (no chart for booleans, strings, coordinates, set-points);
   - connectivity slots are either active or inactive (any inactivity in a slot marks it inactive) */
favDef=function(r){var t=telOf(r).map(function(x){return x[0]}),a=attrsOf(r).map(function(x){return x[0]}).filter(function(k){return !/^(active|last\w*Time)$/.test(k)});
  var na={thermo:2,energy:0,air:4,gw:1,truck:3,room:2,tank:2}[r.kind];if(na==null)na=2;return {t:t.slice(0,4),a:a.slice(0,na)}};
function keyCharts(k,v){return !isNaN(parseFloat(String(v).replace(/,/g,"")))&&!/^(true|false)$/i.test(String(v))&&!/^(latitude|longitude|lat|lon|lng|target|setpoint|heading)/i.test(k)}
var favCardFinal=favCardLim;favCard=function(r){var tel=telOf(r),h=favCardFinal(r);
  h=h.replace(/<span class="eph-pincount">[^<]*<\/span>/g,"");
  /* drop the sections with nothing pinned */
  ["Telemetry","Attributes"].forEach(function(t){var i=h.indexOf('<span>'+t+'</span>');if(i<0)return;var s0=h.lastIndexOf('<div class="eph-pinsec">',i),e0=blockEnd(h,s0),sec=h.slice(s0,e0);if(/eph-favempty/.test(sec))h=h.slice(0,s0)+h.slice(e0)});
  /* no chart for keys where a chart means nothing */
  h=h.replace(/<button class="eph-sparkbtn[^"]*" title="Open the ([^"]+) chart">[\s\S]*?<\/svg>(<\/div>(<i [^>]*><\/i>)*<span class="tip"><\/span>(<div class="xl">[\s\S]*?<\/div>)<\/div><\/div>)?<\/button>/g,function(m,k){var v=(tel.filter(function(x){return x[0]===k})[0]||[k,""])[1];return keyCharts(k,v)?m:''});
  if(!/eph-pinsec/.test(h))return "";return h};
var overviewHEmpty=overviewH;overviewH=function(r){var h=overviewHEmpty(r);return h.replace(/<div class="epd-sec [^"]*eph-favcard[^"]*"><\/div>/,"")};
var connBucketsBin=connBuckets;connBuckets=function(g,tw,fmt){return connBucketsBin(g,tw,fmt).replace(/class="part" title="([^"]*?) · (\d+)% inactive"/g,'class="off" title="$1 · Inactive $2% of the slot"')};
/* cards variant follows the same rule: no chart for booleans, strings, coordinates, set-points */
var vcSeriesK=vcSeries;vcSeries=function(k,v,act){return keyCharts(k,v)?vcSeriesK(k,v,act):null};
/* 08.12 review: cards grid — all in one row when the width allows, otherwise 2 per row (4 → 2×2, never 3 + 1) */
var favCardGrid=favCard;favCard=function(r){var h=favCardGrid(r);
  return h.replace(/<div class="eph-vcgrid ([^"]*)">([\s\S]*?)<\/div><\/div>(?=<\/div>|<div class="eph-pinsec">)/g,function(m,cls,inner){return m});};
var favCardGrid2=favCard;favCard=function(r){var h=favCardGrid2(r),out="",i=0,re=/<div class="eph-vcgrid ([^"]*)">/g,x;
  while((x=re.exec(h))){var s0=x.index,e0=blockEnd(h,s0),blk=h.slice(s0,e0),n=(blk.match(/class="eph-vc /g)||[]).length;out+=h.slice(i,s0)+blk.replace('class="eph-vcgrid '+x[1]+'"','class="eph-vcgrid '+x[1]+' eph-n'+Math.min(n,4)+'"');i=e0;re.lastIndex=e0}
  return out+h.slice(i)};
/* 08.12 review: one clean version of the pinned sections.
   Values of keys that only exist in the stress-test table take the base key's value; a key with no data shows an empty chart ("No data in the last 24 h") */
function baseKey(k){return k.replace(/(_with_a_long_key_name)?_\d+$/,"")}
function telValue(r,k){var t=telOf(r),f=t.filter(function(x){return x[0]===k})[0]||t.filter(function(x){return x[0]===baseKey(k)})[0];return f?f[1]:null}
function attrValue(r,k){var a=attrsOf(r),f=a.filter(function(x){return x[0]===k})[0]||a.filter(function(x){return x[0]===baseKey(k)})[0];return f||[k,null,0]}
function emptySpark(){return '<svg class="eg-spark eph-spark" width="48" height="24"><line x1="0" x2="48" y1="21" y2="21" stroke="rgba(0,0,0,.24)" stroke-dasharray="2 2"/></svg>'}
function emptyChart(){return '<div class="eph-vchart eph-vchart-empty"><div class="yl"><span></span><span></span></div><div class="pl"><div class="eph-nochart">No data in the last 24 h</div><div class="xl"><span>24 h ago</span><span>12 h</span><span>now</span></div></div></div>'}
favCard=function(r){var f=favOf(r),act=r.st!==0,cards=(S.pinv||"rows")==="cards";
  var age=function(j){return act?hAgo(j+1):"3 d ago"},upd=function(m){return m>=1440?Math.round(m/1440)+" d ago":hAgo(1)};
  var head=function(t,tab,note){return '<div class="epd-sech eph-pinh"><span>'+t+'</span>'+(note?'<span class="eph-favnote2">'+note+'</span>':'')+'<span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="'+tab+'"><span class="mdc-button__label">View all</span></button></div>'};
  var grid=function(cls,items){var n=Math.min(items.length,4);return '<div class="eph-vcgrid '+cls+' eph-n'+n+'">'+items.join("")+'</div>'};
  var T=f.t.map(function(k,j){var v=telValue(r,k),has=v!=null,ch=has?keyCharts(k,v):true,val=has?v:"—";
    if(cards){var m=String(val).match(/^(-?[\d.,]+)\s*(.*)$/);
      return '<div class="eph-vc eph-fav"><div class="t"><span>'+k+'</span>'+favStar("t",k,1)+'</div><div class="v">'+(m?m[1]+(m[2]?'<span class="u">'+m[2]+'</span>':''):val)+'</div><div class="s'+(act&&has?'':' stale')+'">'+(has?age(j):"No data")+'</div>'+
        (ch?'<button class="eph-sparkbtn eph-vcbtn eph-vcchart" title="Open the '+k+' chart">'+(has?vcChart(k,v,act):emptyChart())+'</button>':'')+'</div>'}
    return '<div class="epd-row eph-fav eph-pinrow"><span class="epd-k">'+favStar("t",k,1)+k+'</span><span class="epd-v">'+(ch?'<button class="eph-sparkbtn" title="'+(has?'Open the '+k+' chart':'No data in the last 24 h')+'">'+(has?favSpark(k,act):emptySpark())+'</button>':'')+val+'<span class="epf-time'+(act&&has?'':' eph-stale')+'">'+(has?age(j):"No data")+'</span></span></div>'});
  var A=f.a.map(function(k){var a=attrValue(r,k),val=a[1]==null?"—":a[1];
    if(cards)return '<div class="eph-vc eph-vca eph-fav"><div class="t"><span>'+k+'</span>'+favStar("a",k,1)+'</div><div class="v sm">'+val+'</div><div class="s">'+(a[1]==null?"No value":"Updated "+upd(a[2]))+'</div></div>';
    return '<div class="epd-row eph-fav eph-pinrow"><span class="epd-k">'+favStar("a",k,1)+k+'</span><span class="epd-v">'+val+'<span class="epf-time">'+(a[1]==null?"No value":"Updated "+upd(a[2]))+'</span></span></div>'});
  if(!T.length&&!A.length)return "";var note='Pinned for all '+(S.ent==="asset"?"assets":"devices")+' with profile '+(r.p||"default");
  var secT=T.length?'<div class="eph-pinsec">'+head("Telemetry","Latest telemetry",note)+(cards?grid("eph-vcgrid-t",T):T.join(""))+'</div>':'';
  var secA=A.length?'<div class="eph-pinsec">'+head("Attributes","Attributes",T.length?"":note)+(cards?grid("eph-vcgrid-a",A):A.join(""))+'</div>':'';
  return '<div class="epd-sec eph-favcard eph-pinwrap'+(cards?' eph-pincards':' eph-pinrows')+'">'+secT+secA+'</div>'};
/* 08.12 review (from the Edge management prototype): pinned charts and the connectivity bars load — a spinner each (0.15–0.9 s),
   then the line and area sweep in from the left and the status bars grow one after another */
(function(){var Q=[],last="",E="cubic-bezier(.4,0,.2,1)";
  function sweep(el){[].forEach.call(el.querySelectorAll("polyline,polygon"),function(p){try{p.animate([{clipPath:"inset(-20px 100% -20px 0)"},{clipPath:"inset(-20px 0 -20px 0)"}],{duration:700,easing:E})}catch(e){}});
    [].forEach.call(el.querySelectorAll(".dot"),function(d){try{d.animate([{opacity:0,transform:"scale(.4)"},{opacity:0,offset:.7},{opacity:1,transform:"scale(1)"}],{duration:900,easing:E})}catch(e){}})}
  function grow(t){var b=t.querySelectorAll("i"),n=b.length;[].forEach.call(b,function(el,k){el.style.transformOrigin="50% 100%";try{el.animate([{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:260,delay:k/n*520,easing:E,fill:"backwards"})}catch(e){}})}
  function run(){Q.forEach(clearTimeout);Q=[];
    $$(".eph-pinwrap .eph-sparkbtn,.eph-cbar-t").filter(function(w){return w.offsetParent}).forEach(function(w){w.classList.add("ep-wl","ep-wlc");
      Q.push(setTimeout(function(){w.classList.remove("ep-wl","ep-wlc");if(w.classList.contains("eph-cbar-t"))grow(w);else sweep(w)},150+Math.round(Math.random()*750)))})}
  var sh=show;show=function(){var x=sh.apply(this,arguments);try{if(V()==="h"&&S.gtab==="Overview"){var k=[S.ent,S.row,S.screen,S.pinv].join("|");if(k!==last){last=k;setTimeout(run,0)}}else last=""}catch(e){}return x};
  document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-cbar [data-dlgset^="ctw|"]');if(b)setTimeout(function(){$$(".eph-cbar-t").forEach(grow)},0)});
})();
/* attributes that hold a time (…Time, epoch ms) read as a date */
var attrValueTs=attrValue;attrValue=function(r,k){var a=attrValueTs(r,k);if(/Time$/.test(k)&&/^\d{13}$/.test(String(a[1]))){var d=new Date(+a[1]);a=[a[0],d.toLocaleString("en-US",{month:"short",day:"numeric"})+", "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),a[2]]}return a};
/* 08.12 review: never more than 4 + 4 (also for sets saved before the limit); "Pin to Overview" on a selection is checked before it pins;
   demo defaults: 1–2 telemetry keys and 0–2 attributes */
var favOfMax=favOf;favOf=function(r){var f=favOfMax(r);return {t:f.t.slice(0,FAVMAX),a:f.a.slice(0,FAVMAX)}};
favDef=function(r){var t=telOf(r).map(function(x){return x[0]}),a=attrsOf(r).map(function(x){return x[0]}).filter(function(k){return !/^(active|last\w*Time)$/.test(k)});
  var n={thermo:[2,1],energy:[2,0],air:[2,2],gw:[1,1],truck:[1,2],room:[1,0],tank:[2,1]}[r.kind]||[1,1];return {t:t.slice(0,n[0]),a:a.slice(0,n[1])}};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-favsel]");if(!b)return;var kind=b.getAttribute("data-favsel"),fr=b.closest(".eg-tdframe"),f=favOf(rec()),add=[];
  fr.querySelectorAll("tbody tr.ep-tdchk [data-fav]").forEach(function(x){var k=x.getAttribute("data-fav").split("|").slice(1).join("|");if(f[kind].indexOf(k)<0)add.push(k)});
  if(f[kind].length+add.length>FAVMAX){ev.stopPropagation();ev.preventDefault();var left=FAVMAX-f[kind].length;
    dlgToast(left>0?"You can pin "+left+" more "+(kind==="t"?"telemetry key":"attribute")+(left===1?"":"s")+" (up to "+FAVMAX+"). Select fewer rows.":"Up to "+FAVMAX+" "+(kind==="t"?"telemetry keys":"attributes")+" are pinned. Unpin one first.")}},true);
/* about half of the profiles have nothing pinned (no Telemetry / Attributes sections at all) */
favDef=function(r){var t=telOf(r).map(function(x){return x[0]}),a=attrsOf(r).map(function(x){return x[0]}).filter(function(k){return !/^(active|last\w*Time)$/.test(k)});
  var n={thermo:[2,1],energy:[0,0],air:[1,2],gw:[0,0],truck:[0,0],room:[0,0],tank:[2,1]}[r.kind]||[0,0];return {t:t.slice(0,n[0]),a:a.slice(0,n[1])}};
/* 08.12 review: no Recent activity and no Active alarms cards on the device / asset Overview */
var overviewHNoAct=overviewH;overviewH=function(r){var h=overviewHNoAct(r);if(["device","asset"].indexOf(S.ent)<0)return h;
  ["Recent activity","Active alarms"].forEach(function(t){var i;while((i=h.indexOf('<span>'+t+'</span>'))>=0){var s0=Math.max(h.lastIndexOf('<div class="epd-sec"',i),h.lastIndexOf('<div class="epd-sec ',i));if(s0<0)break;h=h.slice(0,s0)+h.slice(blockEnd(h,s0))}});
  return h.replace('<div class="eph-grid"></div>','')};
/* 08.12 decision: the device page is for checks and debugging (monitoring lives on dashboards).
   Pinned keys — default "Values": value + age, the chart opens on demand (icon). "Arrival": when the data comes in — messages per 30 min over 24 h,
   the usual interval and the gaps. "Sparklines" and "Cards + charts" stay as variants. */
function arrivalOf(r,k){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;var act=r.st!==0,N=48,modes=[1,1,5,10,0],iv=/^target|setpoint|^door|Open$/i.test(k)?0:modes[h%modes.length],c=[];
  for(i=0;i<N;i++){var n=iv?Math.round(30/iv):((((Math.sin(h*7+i*12.9898)*43758.5453)%1)+1)%1<.12?1:0);c.push(act?n:0)}
  var gaps=0;if(act&&iv&&h%3!==0){var g0=(h%26)+8;for(i=g0;i<g0+3+(h%3);i++){c[i]=0}gaps=1;if(h%4===0){c[g0+10]=0;c[g0+11]=0;gaps=2}}
  var total=c.reduce(function(a,b){return a+b},0);return {c:c,iv:iv,gaps:gaps,total:total,act:act}}
function arrivalStrip(r,k){var a=arrivalOf(r,k),W=144,H=20,N=a.c.length,bw=W/N,o='<line x1="0" x2="'+W+'" y1="'+(H-.5)+'" y2="'+(H-.5)+'" stroke="rgba(0,0,0,.16)"/>';
  /* one encoding for every key: green bar = messages in that 30 min, empty = none; a red line under empty slots = a gap (messages expected but missing) */
  a.c.forEach(function(n,i){var x=(i*bw).toFixed(1);if(n)o+='<rect x="'+x+'" y="4" width="'+Math.max(1,bw-1).toFixed(1)+'" height="'+(H-5)+'" fill="#00695c" opacity=".75"/>';
    else if(a.iv&&a.act)o+='<rect x="'+x+'" y="'+(H-2)+'" width="'+bw.toFixed(1)+'" height="2" fill="#e5484d"/>'});
  var t1=!a.act?'No messages in 24 h':a.iv?'every '+a.iv+' min':'on change · '+a.total+' in 24 h',t2=a.act&&a.gaps?a.gaps+' gap'+(a.gaps>1?'s':'')+' · up to '+(a.gaps>1?'2 h':'1.5 h'):'';
  return '<span class="eph-arr" title="'+(a.iv?'Green: messages in that 30 min. Red line: no messages where they were expected (gap)':'Sent only when the value changes: green marks a change, empty time is expected')+'"><svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">'+o+'</svg>'+
    '<span class="eph-arr-txt"><span class="eph-arr-t'+(a.act?'':' warn')+'">'+t1+'</span>'+(t2?'<span class="eph-arr-g">'+t2+'</span>':'')+'</span></span>'}
var favCardVariants=favCard;favCard=function(r){var v=S.pinv||"plain";if(v==="rows"||v==="cards")return favCardVariants(r);
  var keep=S.pinv;S.pinv="rows";var h=favCardVariants(r);S.pinv=keep;
  h=h.replace('eph-pinrows','eph-pinrows eph-pin-'+v);
  /* rows: drop the sparkline; add the chart icon (and the arrival strip) */
  return h.replace(/<div class="epd-row eph-fav eph-pinrow"><span class="epd-k">(<button[^>]*data-fav="t\|([^"]+)"[\s\S]*?)<\/span><span class="epd-v">([\s\S]*?)<\/span><\/div>/g,function(m,kh,k,vh){
    var v2=vh.replace(/<button class="eph-sparkbtn"[\s\S]*?<\/button>/,'');var val=telValue(r,k),ch=val==null||keyCharts(k,val);
    var icon=ch&&val!=null?'<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-kchart2" data-kchart="'+k+'" title="Show '+k+' on a chart">'+mi("show_chart")+'</button>':'<span class="eph-kchart2 eph-icph"></span>';
    return '<div class="epd-row eph-fav eph-pinrow"><span class="epd-k">'+kh+'</span><span class="epd-v">'+(v==="arrival"?'<span class="eph-vv">'+v2+'</span>'+arrivalStrip(r,k):v2)+icon+'</span></div>'})};
/* 08.12 review: five consistent data scenarios — the header, Connection (facts + bars), Arrival strips and the ages of pinned values
   all come from the same scenario, so they never contradict each other. Now = Dec 8, 10:00; the 24 h window starts Dec 7, 10:00.
   1 Healthy · 2 One outage earlier · 3 Connected, no data (keepalive only for 3 h) · 4 Flapping (3 short outages) · 5 Offline for 3 days */
var SCN={1:{name:"Healthy",la:2,lt:2,out:[]},
  2:{name:"One outage",la:2,lt:2,out:[[.25,.3125]]},
  3:{name:"Active, no telemetry",la:1,lt:180,out:[],stop:1-180/1440},
  4:{name:"Flapping",la:2,lt:2,out:[[.2083,.2292],[.5208,.5417],[.8125,.8333]]},
  5:{name:"Offline",la:4260,lt:4262,off:1}};
function scnOf(r){if(r.st===0)return 5;var n=r.n||"";if(/^Thermostat/.test(n))return 1;if(/^AM308/.test(n))return 2;if(/^Gateway/.test(n))return 3;if(/^CO2/.test(n))return 4;
  var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%997;return 1+h%4}
var NOW=new Date(2026,11,8,10,0);
function tAt(f,span){return new Date(NOW.getTime()-(1-f)*(span||1440)*60000)}
function fmtT(d,withDay){var t=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");if(!withDay&&d.getDate()===NOW.getDate())return "Today, "+t;if(!withDay&&d.getDate()===NOW.getDate()-1)return "Yesterday, "+t;return d.toLocaleString("en-US",{month:"short",day:"numeric"})+", "+t}
function agoTxt(m){return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago"}
function durTxt(m){return m<60?m+" min":(Math.round(m/30)/2)+" h"}
/* header */
hHealth=function(r){if(S.ent!=="device")return "";var s=SCN[scnOf(r)],nodata=scnOf(r)===3;
  return '<span class="eph-health"><span>Last activity <b'+(s.off?' class="warn"':'')+'>'+agoTxt(s.la)+'</b></span><span class="sep">·</span><span>Last telemetry <b'+(s.off||nodata?' class="warn"':'')+'>'+agoTxt(s.lt)+'</b></span>'+
    (nodata?'<span class="eph-hwarn" title="The device is active (keepalive) but has sent no telemetry for 3 h">'+mi("warning")+'Active, no telemetry</span>':'')+'</span>'};
/* Connection: segments for 24 h / 7 d */
connSegs=function(r,tw){var s=SCN[scnOf(r)],seven=tw==="7 d";
  if(s.off){var f=seven?1-s.la/(7*1440):0;return f>0?[[0,f,1],[f,1,0]]:[[0,1,0]]}
  var out=s.out.map(function(o){return seven?[6/7+o[0]/7,6/7+o[1]/7]:o}),g=[],p=0;
  out.forEach(function(o){if(o[0]>p)g.push([p,o[0],1]);g.push([o[0],o[1],0]);p=o[1]});if(p<1)g.push([p,1,1]);return g};
hDevConnBar=function(r){var s=SCN[scnOf(r)],o=s.out,lastOut=o.length?o[o.length-1]:null;
  var lc=s.off?fmtT(tAt(1-(s.la+2900)/1440)):lastOut?fmtT(tAt(lastOut[1])):"Dec 3, 08:12",ld=s.off?fmtT(tAt(1-s.la/1440))+' <span class="eph-dim">– '+agoTxt(s.la)+'</span>':lastOut?fmtT(tAt(lastOut[0])):"Dec 3, 08:11";
  var rows=[["Last connected",lc],["Last disconnected",ld],["Inactivity timeout",'10 min <span class="eph-dim">– default</span>'],
    ["Credentials",'Access token <span class="epk-act"><button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-act="Copy access token" title="Copy access token">'+mi("content_copy")+'</button></span>']];
  return '<div class="epd-sec eph-conn"><div class="epd-sech"><span>Connection</span></div>'+rows.map(function(x){return '<div class="epd-row"><span class="epd-k">'+x[0]+'</span><span class="epd-v">'+x[1]+'</span></div>'}).join("")+'</div>'};
/* Arrival: messages per 30 min, from the same outages */
function keyIv(k){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;return /^target|setpoint|^door|Open$/i.test(k)?0:[1,5,10,5][h%4]}
arrivalOf=function(r,k){var s=SCN[scnOf(r)],N=48,iv=keyIv(k),c=[],h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;
  for(i=0;i<N;i++){var a=i/N,b=(i+1)/N,down=s.off||s.out.some(function(o){return o[0]<b&&o[1]>a})||(s.stop!=null&&a>=s.stop);
    var n=down?0:iv?Math.round(30/iv):((((Math.sin(h*7+i*12.9898)*43758.5453)%1)+1)%1<.12?1:0);c.push(n)}
  var runs=[],run=0;if(iv&&!s.off)c.forEach(function(n,i){if(!n)run++;else{if(run)runs.push([i-run,run]);run=0}});var trailing=run;
  var gaps=runs.filter(function(x){return x[0]>0}),mx=gaps.reduce(function(m,x){return Math.max(m,x[1])},0);
  var total=c.reduce(function(x,y){return x+y},0),l1,l2="";
  if(s.off){l1="No messages in 24 h"}else if(trailing){l1="No messages for "+durTxt(trailing*30);l2=iv?"usually every "+iv+" min":""}
  else{l1=iv?"every "+iv+" min":"on change · "+total+" in 24 h";if(gaps.length)l2=gaps.length+" gap"+(gaps.length>1?"s":"")+" · "+(gaps.length>1?(gaps.every(function(x){return x[1]===mx})?durTxt(mx*30)+" each":"up to "+durTxt(mx*30)):durTxt(mx*30))}
  return {c:c,iv:iv,act:!s.off,l1:l1,l2:l2,warn:!!(s.off||trailing),total:total}};
arrivalStrip=function(r,k){var a=arrivalOf(r,k),W=144,H=20,N=a.c.length,bw=W/N,o='<line x1="0" x2="'+W+'" y1="'+(H-.5)+'" y2="'+(H-.5)+'" stroke="rgba(0,0,0,.16)"/>';
  a.c.forEach(function(n,i){var x=(i*bw).toFixed(1);if(n)o+='<rect x="'+x+'" y="4" width="'+Math.max(1,bw-1).toFixed(1)+'" height="'+(H-5)+'" fill="#00695c" opacity=".75"/>';
    else if(a.iv&&a.act)o+='<rect x="'+x+'" y="'+(H-2)+'" width="'+bw.toFixed(1)+'" height="2" fill="#e5484d"/>'});
  return '<span class="eph-arr" title="'+(a.iv?'Green: messages in that 30 min. Red line: no messages where they were expected':'Sent only when the value changes: green marks a change, empty time is expected')+'"><svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">'+o+'</svg>'+
    '<span class="eph-arr-txt"><span class="eph-arr-t'+(a.warn?' warn':'')+'">'+a.l1+'</span>'+(a.l2?'<span class="'+(a.warn?'eph-arr-t':'eph-arr-g')+'">'+a.l2+'</span>':'')+'</span></span>'};
/* pinned values: the age follows the scenario (periodic keys: last telemetry; on-change keys: the last change) */
function keyAgeMin(r,k){var s=SCN[scnOf(r)];if(s.off)return s.lt;var a=arrivalOf(r,k);for(var i=a.c.length-1;i>=0;i--)if(a.c[i])return a.iv?Math.max(s.lt,Math.round((a.c.length-1-i)*30)):Math.round((a.c.length-1-i)*30+((k.length*7)%25)+3);return 1440}
var favCardScn=favCard;favCard=function(r){var h=favCardScn(r);if(S.ent!=="device")return h;
  h=h.replace(/(<div class="epd-row eph-fav eph-pinrow">(?:(?!<div class="epd-row)[\s\S])*?data-fav="t\|([^"]+)"(?:(?!<div class="epd-row)[\s\S])*?<span class="epf-time)([^"]*)">([^<]*)(<\/span>)/g,function(m,a,k,cls,t,e){var mn=keyAgeMin(r,k),ar=arrivalOf(r,k);return a+((!ar.act||(ar.iv&&mn>ar.iv*2.5))?' eph-stale':'')+'">'+agoTxt(mn)+e});
  h=h.replace(/(<div class="eph-vc eph-fav">(?:(?!<div class="eph-vc)[\s\S])*?data-fav="t\|([^"]+)"(?:(?!<div class="eph-vc)[\s\S])*?<div class="s)([^"]*)">([^<]*)(<\/div>)/g,function(m,a,k,cls,t,e){var mn=keyAgeMin(r,k),ar=arrivalOf(r,k);return a+((!ar.act||(ar.iv&&mn>ar.iv*2.5))?' stale':'')+'">'+agoTxt(mn)+e});
  return h};
/* outages aligned to the 30-min slots so the bars, the gap labels and the times agree */
SCN[2].out=[[12/48,15/48]];SCN[4].out=[[10/48,11/48],[25/48,26/48],[39/48,40/48]];SCN[3].stop=1-6/48;SCN[5].out=[];
var arrivalOfEps=arrivalOf;arrivalOf=function(r,k){var s=SCN[scnOf(r)],keep=s.out;s.out=(keep||[]).map(function(o){return [o[0]+1e-6,o[1]-1e-6]});try{return arrivalOfEps(r,k)}finally{s.out=keep}};
/* 08.12 review: variant "Timeline" (as the Memfault device timeline): one time axis for the last 24 h; a Connection lane, then a lane per pinned key.
   Each point is a message (30-min slot), the line breaks where nothing arrived, a red line marks a gap where messages were expected; on-change keys
   hold their last value (step). Hover: a cursor across all lanes with the time and each key's value at that moment. */
function tlLane(r,k){var a=arrivalOf(r,k),N=a.c.length,v=telValue(r,k),num=v!=null&&!isNaN(parseFloat(String(v).replace(/,/g,""))),bool=/^(true|false)$/i.test(String(v)),vals=[],i;
  var ser=num?vcSeriesK(k,v,true):null,base=num?parseFloat(String(v).replace(/,/g,"")):0;
  if(a.iv){for(i=0;i<N;i++)vals.push(a.c[i]?(ser?ser.a[i]:v):null)}
  else{var cur=bool?(String(v)==="true"):base,hist=[],last=null;for(i=N-1;i>=0;i--){hist[i]=cur;if(a.c[i]){cur=bool?!cur:+(cur+(i%2?.5:-.5)).toFixed(1)}}
    for(i=0;i<N;i++)vals.push(a.act?(bool?String(hist[i]):hist[i]):null)}
  var nums=vals.map(function(x){return x==null?null:(x==="true"?1:x==="false"?0:+x)}),ok=nums.filter(function(x){return x!=null}),mn=Math.min.apply(null,ok),mx=Math.max.apply(null,ok);if(!(mx>mn)){mx=mn+1;mn=mn-1}
  var X=function(i){return (i+.5)/N*100},Y=function(x){return 4+(1-(x-mn)/(mx-mn))*20},path="",dots="",seg=[];
  nums.forEach(function(x,i){if(x==null){if(seg.length)path+='<polyline points="'+seg.join(" ")+'"/>';seg=[];return}
    if(!a.iv&&seg.length){var py=seg[seg.length-1].split(",")[1];seg.push(X(i).toFixed(2)+","+py)}seg.push(X(i).toFixed(2)+","+Y(x).toFixed(1));
    if(a.iv||a.c[i])dots+='<i style="left:'+X(i).toFixed(2)+'%;top:'+(Y(x)/28*100).toFixed(1)+'%"></i>'});
  if(seg.length)path+='<polyline points="'+seg.join(" ")+'"/>';
  var gaps="";if(a.iv&&a.act)a.c.forEach(function(n,i){if(!n)gaps+='<b style="left:'+(i/N*100).toFixed(2)+'%;width:'+(100/N).toFixed(2)+'%"></b>'});
  var mins=keyAgeMin(r,k),empty=!ok.length;
  return '<div class="eph-tl-lane" data-vals="'+q(vals.map(function(x){return x==null?"":x}).join("|"))+'"><span class="l" title="'+q(k)+'">'+k+'</span><div class="pl">'+
    (empty?'<span class="eph-tl-none">No data in the last 24 h</span>':'<svg viewBox="0 0 100 28" preserveAspectRatio="none">'+path+'</svg>'+dots)+gaps+
    '</div><span class="r"><b>'+(v==null?"—":v)+'</b><small'+((!a.act||(a.iv&&mins>a.iv*2.5))?' class="stale"':'')+'>'+agoTxt(mins)+'</small></span></div>'}
function tlConn(r){var g=connSegs(r,"24 h");return '<div class="eph-tl-lane eph-tl-conn"><span class="l">State</span><div class="pl">'+g.map(function(x){return '<em class="'+(x[2]?'on':'off')+'" style="left:'+(x[0]*100)+'%;width:'+((x[1]-x[0])*100)+'%"></em>'}).join("")+'</div><span class="r"><b class="'+(r.st!==0?'ok':'off')+'">'+(r.st!==0?'Active':'Inactive')+'</b></span></div>'}
function tlAxis(){var t="";for(var hh=4;hh<24;hh+=4){var d=tAt(hh/24),lbl=String(d.getHours()).padStart(2,"0")+":00";if(d.getHours()===0)lbl=d.toLocaleString("en-US",{month:"short",day:"numeric"});t+='<span style="left:'+(hh/24*100)+'%">'+lbl+'</span>'}
  return '<div class="eph-tl-axis"><span class="l"></span><div class="pl">'+t+'<span class="now" style="left:100%">now</span><span class="cur"></span></div><span class="r"></span></div>'}
var favCardTL=favCard;favCard=function(r){if((S.pinv||"plain")!=="timeline")return favCardTL(r);var keep=S.pinv;S.pinv="rows";var h=isProfEnt()?"":favCardTL(r);S.pinv=keep;
  /* profiles: the fleet timeline — no pinned rows of its own, the header is synthesized */
  if(isProfEnt())h='<div class="epd-sec'+(S.screen==="page"?' eph-card eph-wide':'')+' eph-favcard eph-pinwrap eph-pinrows eph-fleet"><div class="eph-pinsec"><div class="epd-sech eph-pinh"><span>Telemetry</span><span class="flex-1"></span><button class="mdc-button epd-edit"><span class="mdc-button__label">View all</span></button></div></div></div>';
  /* nothing pinned: a device still gets the timeline with Connection and Alarms */
  if(!h&&S.ent==="device")h='<div class="epd-sec eph-favcard eph-pinwrap eph-pinrows"><div class="eph-pinsec"><div class="epd-sech eph-pinh"><span>Telemetry</span><span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="Latest telemetry"><span class="mdc-button__label">View all</span></button></div></div></div>';
  if(!h)return h;
  /* 17.12: only attributes pinned — the device still gets its timeline (Connection, Alarms); without this the page fell back to the old Connection block */
  if(S.ent==="device"&&h.indexOf('<span>Telemetry</span>')<0){var w0=h.indexOf('>',h.indexOf('eph-pinwrap'))+1;if(w0>0)h=h.slice(0,w0)+'<div class="eph-pinsec"><div class="epd-sech eph-pinh"><span>Telemetry</span><span class="flex-1"></span><button class="mdc-button epd-edit" data-gtab="Latest telemetry"><span class="mdc-button__label">View all</span></button></div></div>'+h.slice(w0)}
  h=h.replace('eph-pinrows','eph-pinrows eph-pin-timeline');var i=h.indexOf('<span>Telemetry</span>');if(i<0)return h;
  var s0=h.lastIndexOf('<div class="eph-pinsec">',i),e0=blockEnd(h,s0),hd=h.indexOf('<div class="epd-sech eph-pinh">',s0),he=blockEnd(h,hd);
  var keys=favOf(r).t,tl='<div class="eph-tl">'+tlAxis()+tlConn(r)+keys.map(function(k){return tlLane(r,k)}).join("")+'<i class="eph-tl-cursor"></i></div>';
  return h.slice(0,he)+tl+h.slice(e0-6,e0)+h.slice(e0)};
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;var pl=tl.querySelector(".eph-tl-lane .pl");if(!pl)return;
  var rc=pl.getBoundingClientRect(),tr=tl.getBoundingClientRect(),f=tlF(tl,ev,(ev.clientX-rc.left)/rc.width),cur=tl.querySelector(".eph-tl-cursor"),ax=tl.querySelector(".eph-tl-axis .cur");
  if(f<0||f>1){cur.style.display="none";ax.style.display="none";tl.querySelectorAll(".eph-tl-hov,.eph-tl-tip").forEach(function(x){x.style.display="none"});tl.querySelectorAll(".eph-tl-lane[data-vals] .r b").forEach(function(b){if(b.dataset.v!=null){b.textContent=b.dataset.v;delete b.dataset.v}});return}
  var N=48,i=Math.min(N-1,Math.floor(f*N));cur.style.display="block";cur.style.left=(ev.clientX-tr.left)+"px";var d=tAt(f);ax.style.display="block";ax.style.left=(f*100)+"%";ax.textContent=fmtT(d);
  tl.querySelectorAll(".eph-tl-lane[data-pts]").forEach(function(l){tlHover(l,f)})});
document.addEventListener("mouseleave",function(ev){},true);
document.addEventListener("mouseout",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl||tl.contains(ev.relatedTarget))return;var c=tl.querySelector(".eph-tl-cursor"),ax=tl.querySelector(".eph-tl-axis .cur");if(c)c.style.display="none";if(ax)ax.style.display="none";
  tl.querySelectorAll(".eph-tl-hov,.eph-tl-tip").forEach(function(x){x.style.display="none"})});
/* 08.12 review: more varied telemetry — every key has its own rhythm (15 min, 30 min, 1 h, 2 h, or irregular bursts), some keys have their own
   gaps in the middle (sensor silent for a while), on top of the device outages. Empty time is just empty space (no red marks).
   One message list per key drives the Timeline points, the Arrival strip, the interval label and the value age. */
function keyRhythm(k){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;if(/^target|setpoint|^door|Open$/i.test(k))return {iv:0,h:h};return {iv:[15,60,30,120,-1][h%5],h:h}}
function msgsOf(r,k){var s=SCN[scnOf(r)],R=keyRhythm(k),h=R.h,T=1440,out=s.out||[],m=[],t;
  var down=function(f){return s.off||out.some(function(o){return f>o[0]&&f<o[1]})||(s.stop!=null&&f>s.stop)};
  var own=(h%3===0)?[(h%40+20)/96,(h%40+20+4+h%5)/96]:null; /* the key's own silence: 1–2 h somewhere in the middle */
  var rnd=function(n){var x=Math.sin(h*99+n*12.9898)*43758.5453;return x-Math.floor(x)};
  if(R.iv>0){for(t=R.iv*rnd(1);t<T;t+=R.iv){var f=(t+(rnd(t)-.5)*R.iv*.15)/T;if(f<0||f>1)continue;if(down(f)||(own&&f>own[0]&&f<own[1]))continue;m.push(f)}}
  else if(R.iv===-1){for(var b=0;b<9;b++){var c=rnd(b+3);for(var j=0;j<2+Math.floor(rnd(b+7)*6);j++){var f2=c+j*4/T;if(f2<1&&!down(f2))m.push(f2)}}m.sort()}
  else{for(var n=0;n<7;n++){var f3=rnd(n+11);if(rnd(n+21)<.6&&!down(f3))m.push(f3)}m.sort()}
  return {m:m,iv:R.iv,own:own,h:h}}
arrivalOf=function(r,k){var s=SCN[scnOf(r)],M=msgsOf(r,k),N=48,c=[];for(var i=0;i<N;i++)c.push(0);M.m.forEach(function(f){c[Math.min(N-1,Math.floor(f*N))]++});
  var last=M.m.length?M.m[M.m.length-1]:null,sinceMin=last==null?1440:Math.round((1-last)*1440),iv=M.iv>0?M.iv:0,l1,l2="",warn=false;
  var gaps=0,mx=0;if(iv){var prev=0;M.m.concat([last!=null&&sinceMin<iv*2.5?1:null]).forEach(function(f){if(f==null)return;var d=(f-prev)*1440;if(prev&&d>iv*2.5){gaps++;mx=Math.max(mx,d)}prev=f})}
  if(s.off){l1="No messages in 24 h";warn=true}
  else if(iv&&sinceMin>iv*2.5){l1="No messages for "+durTxt(Math.round(sinceMin/30)*30);l2="usually every "+durTxt(iv);warn=true}
  else{l1=iv?"every "+durTxt(iv):M.iv===-1?"irregular · "+M.m.length+" in 24 h":"on change · "+M.m.length+" in 24 h";if(gaps)l2=gaps+" gap"+(gaps>1?"s":"")+" · "+(gaps>1?"up to ":"")+durTxt(Math.round(mx/30)*30)}
  return {c:c,iv:iv,act:!s.off,l1:l1,l2:l2,warn:warn,total:M.m.length,m:M.m}};
/* no red marks: empty time is empty */
arrivalStrip=function(r,k){var a=arrivalOf(r,k),W=144,H=20,N=a.c.length,bw=W/N,o='<line x1="0" x2="'+W+'" y1="'+(H-.5)+'" y2="'+(H-.5)+'" stroke="rgba(0,0,0,.16)"/>',mx=Math.max.apply(null,a.c)||1;
  a.c.forEach(function(n,i){if(n){var hh=Math.max(5,Math.round(Math.min(1,n/Math.max(2,mx))*(H-4)));o+='<rect x="'+(i*bw).toFixed(1)+'" y="'+(H-1-hh)+'" width="'+Math.max(1,bw-1).toFixed(1)+'" height="'+hh+'" fill="#00695c" opacity=".75"/>'}});
  return '<span class="eph-arr" title="Each bar: messages in 30 min over the last 24 h (taller = more messages); empty = nothing arrived"><svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">'+o+'</svg>'+
    '<span class="eph-arr-txt"><span class="eph-arr-t'+(a.warn?' warn':'')+'">'+a.l1+'</span>'+(a.l2?'<span class="'+(a.warn?'eph-arr-t':'eph-arr-g')+'">'+a.l2+'</span>':'')+'</span></span>'};
keyAgeMin=function(r,k){var s=SCN[scnOf(r)];if(s.off)return s.lt;var a=arrivalOf(r,k);var last=a.m.length?a.m[a.m.length-1]:null;return last==null?1440:Math.max(1,Math.round((1-last)*1440))};
/* Timeline lane: one point per message at its real time */
tlLane=function(r,k){var a=arrivalOf(r,k),v=telValue(r,k),num=v!=null&&!isNaN(parseFloat(String(v).replace(/,/g,""))),bool=/^(true|false)$/i.test(String(v)),base=num?parseFloat(String(v).replace(/,/g,"")):0,M=a.m,h=0;
  for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;var dec=/\./.test(String(v))?(String(v).split(".")[1]||"").replace(/\D.*/,"").length:0,amp=Math.max(Math.abs(base)*.08,1);
  var valAt=function(f){return +(base+amp*(Math.sin((f+(window.TLDAY||0))*14+h)*.6+Math.sin((f+(window.TLDAY||0))*41+h*2)*.25-(Math.sin(14+h)*.6+Math.sin(41+h*2)*.25))).toFixed(dec)};
  var pts=[];if(a.iv||!bool&&!(!a.iv&&keyRhythm(k).iv===0)){M.forEach(function(f){pts.push([f,num?valAt(f):null])})}
  var step=keyRhythm(k).iv===0;if(step){var cur=bool?(String(v)==="true"):base;var hist=[];for(i=M.length-1;i>=0;i--){hist.unshift([M[i],cur]);cur=bool?!cur:+(cur+(i%2?.5:-.5)).toFixed(1)}pts=[[0,cur]].concat(hist)}
  var nums=pts.map(function(p){return p[1]===true?1:p[1]===false?0:p[1]}).filter(function(x){return x!=null}),mn=Math.min.apply(null,nums),mx=Math.max.apply(null,nums);if(!(mx>mn)){mx=mn+1;mn=mn-1}
  /* 16.12 review: the value axis starts at 0 */if(!bool&&mn>0)mn=0;if(!(mx>mn))mx=mn+1;
  var Y=function(x){x=x===true?1:x===false?0:x;return x==null?14:4+(1-(x-mn)/(mx-mn))*20},X=function(f){return f*100},path="",dots="",seg=[],gapLim=a.iv?a.iv*2.5/1440:(keyRhythm(k).iv===-1?120/1440:2);
  pts.forEach(function(p,i){var pr=pts[i-1];if(pr&&!step&&p[0]-pr[0]>gapLim){if(seg.length>1)path+='<polyline points="'+seg.join(" ")+'"/>';seg=[]}
    if(step&&seg.length){seg.push(X(p[0]).toFixed(2)+","+seg[seg.length-1].split(",")[1])}seg.push(X(p[0]).toFixed(2)+","+Y(p[1]).toFixed(1));
    if(!(step&&i===0))dots+='<i style="left:'+X(p[0]).toFixed(2)+'%;top:'+(Y(p[1])/28*100).toFixed(1)+'%"></i>'});
  if(step&&a.act&&seg.length)seg.push("100,"+seg[seg.length-1].split(",")[1]);if(seg.length>1)path+='<polyline points="'+seg.join(" ")+'"/>';
  /* hover values per 30-min slot */
  var N=48,vals=[];for(i=0;i<N;i++){var inS=pts.filter(function(p){return p[0]>=i/N&&p[0]<(i+1)/N});vals.push(inS.length?String(inS[inS.length-1][1]==null?v:inS[inS.length-1][1]):"")}
  if(step)for(i=0;i<N;i++)if(vals[i]===""){var pv=pts.filter(function(p){return p[0]<(i+1)/N});vals[i]=pv.length?String(pv[pv.length-1][1]):""}
  var mins=keyAgeMin(r,k),empty=!M.length;
  return '<div class="eph-tl-lane" data-vals="'+q(vals.join("|"))+'"><span class="l" title="'+q(k)+'">'+k+'<small>'+(a.iv?'every '+durTxt(a.iv):keyRhythm(k).iv===-1?'irregular':'on change')+'</small></span><div class="pl">'+
    (empty?'<span class="eph-tl-none">No data in the last 24 h</span>':'<svg viewBox="0 0 100 28" preserveAspectRatio="none">'+path+'</svg>'+dots)+
    '</div><span class="r"><b>'+(v==null?"—":v)+'</b><small'+((!a.act||(a.iv&&mins>a.iv*2.5))?' class="stale"':'')+'>'+agoTxt(mins)+'</small></span></div>'};
/* 08.12 review: lines break where the connection was off (as before) — no line is drawn through a device outage, on-change steps pause during it */
var tlLaneConn=tlLane;tlLane=function(r,k){var h=tlLaneConn(r,k),s=SCN[scnOf(r)],outs=(s.out||[]).slice();if(s.stop!=null)outs.push([s.stop,1.01]);if(!outs.length||s.off)return h;
  var step=keyRhythm(k).iv===0;
  return h.replace(/<svg viewBox="0 0 100 28" preserveAspectRatio="none">([\s\S]*?)<\/svg>/,function(m,inner){var out="";
    (inner.match(/<polyline points="[^"]*"\/>/g)||[]).forEach(function(pl){var pts=pl.match(/points="([^"]*)"/)[1].split(" ").map(function(p){var a=p.split(",");return [+a[0]/100,+a[1]]});
      var segs=[],cur=[pts[0]];
      for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],cut=outs.filter(function(o){return o[1]>a[0]&&o[0]<b[0]});
        if(!cut.length){cur.push(b);continue}
        if(step&&a[1]===b[1]){/* a hold: draw the pieces outside the outages */var x=a[0];cut.forEach(function(o){if(o[0]>x){cur.push([o[0],a[1]])}segs.push(cur);cur=[];x=Math.min(o[1],1);cur=[[x,a[1]]]});if(b[0]>x)cur.push(b);else{segs.push(cur);cur=[b]}}
        else{segs.push(cur);cur=[b]}}
      segs.push(cur);segs.forEach(function(sg){if(sg.length>1)out+='<polyline points="'+sg.map(function(p){return (p[0]*100).toFixed(2)+","+p[1].toFixed(1)}).join(" ")+'"/>'})});
    return '<svg viewBox="0 0 100 28" preserveAspectRatio="none">'+out+'</svg>'})};
/* 08.12 review: hover shows, per lane, the last value that arrived before the cursor and when — a marker on that point and a plaque next to the cursor
   (as the chart tooltips in the Edge prototype); the current value on the right stays */
function tlPts(r,k){var a=arrivalOf(r,k),v=telValue(r,k),num=v!=null&&!isNaN(parseFloat(String(v).replace(/,/g,""))),bool=/^(true|false)$/i.test(String(v)),base=num?parseFloat(String(v).replace(/,/g,"")):0,M=a.m,h=0,i;
  for(i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;var dec=/\./.test(String(v))?(String(v).split(".")[1]||"").replace(/\D.*/,"").length:0,amp=Math.max(Math.abs(base)*.08,1);
  var valAt=function(f){return +(base+amp*(Math.sin((f+(window.TLDAY||0))*14+h)*.6+Math.sin((f+(window.TLDAY||0))*41+h*2)*.25-(Math.sin(14+h)*.6+Math.sin(41+h*2)*.25))).toFixed(dec)};
  if(keyRhythm(k).iv===0){var cur=bool?(String(v)==="true"):base,hist=[];for(i=M.length-1;i>=0;i--){hist.unshift([M[i],cur]);cur=bool?!cur:+(cur+(i%2?.5:-.5)).toFixed(1)}return hist}
  return M.map(function(f){return [f,num?valAt(f):v]})}
var tlLaneHov=tlLane;tlLane=function(r,k){var h=tlLaneHov(r,k),pts=tlPts(r,k),dots=[];h.replace(/<i style="left:([\d.]+)%;top:([\d.]+)%"><\/i>/g,function(m,x,y){dots.push([+x,+y])});
  var data=pts.map(function(p,i){var d=dots[i]||[p[0]*100,50];return p[0].toFixed(5)+"~"+p[1]+"~"+d[0].toFixed(2)+"~"+d[1].toFixed(1)}).join("|");
  return h.replace('<div class="eph-tl-lane"','<div class="eph-tl-lane" data-pts="'+q(data)+'"').replace(/(<div class="pl">)/,'$1<i class="eph-tl-hov"></i><span class="eph-tl-tip"></span>')};
function tlHover(l,f){var raw=l.getAttribute("data-pts"),hov=l.querySelector(".eph-tl-hov"),tip=l.querySelector(".eph-tl-tip");if(!hov||!tip)return;
  var P=raw?raw.split("|").map(function(x){var a=x.split("~");return {f:+a[0],v:a[1],x:+a[2],y:+a[3]}}):[],last=null;P.forEach(function(p){if(p.f<=f+1/1440)last=p});
  if(!last){hov.style.display="none";tip.style.display="block";tip.textContent="No data before";tip.style.left=(f*100)+"%";tip.classList.add("none");return}
  tip.classList.remove("none");hov.style.display="block";hov.style.left=last.x+"%";hov.style.top=last.y+"%";
  var d=tAt(last.f),t=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),ago=Math.round((f-last.f)*1440);
  tip.innerHTML='<b>'+last.v+'</b> – '+(d.getDate()!==NOW.getDate()?"Yesterday, ":"")+t+(ago>=60?' <span>('+durTxt(Math.round(ago/30)*30)+' earlier)</span>':'');
  tip.style.display="block";tip.style.left=(f*100)+"%";tip.classList.toggle("flip",f>.62)}
/* 08.12 review: Timeline mode toggle — Lines (points joined) or Points only (each message as a dot, nothing joined) */
var tlAxisMode=tlAxis;tlAxis=function(){return tlAxisMode().replace('<span class="l"></span>','<span class="l">'+dlgToggle("tlm",["Lines","Points"],S.tlm==="pts"?"Points":"Lines")+'</span>')};
var favCardTLM=favCard;favCard=function(r){var h=favCardTLM(r);return S.tlm==="pts"?h.replace('<div class="eph-tl">','<div class="eph-tl eph-tl-pts">'):h};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-tl [data-dlgset^="tlm|"]');if(!b)return;ev.stopPropagation();ev.preventDefault();var pts=b.getAttribute("data-dlgset")==="tlm|Points";S.tlm=pts?"pts":"lines";save();
  $$(".eph-tl").forEach(function(t){t.classList.toggle("eph-tl-pts",pts);t.querySelectorAll('[data-dlgset^="tlm|"]').forEach(function(x){x.classList.toggle("on",x===b||x.getAttribute("data-dlgset")===b.getAttribute("data-dlgset"))})})},true);
/* 08.12 review: Lines / Points moves to the Variants panel (A/B), not on the page; values carry their units everywhere in the Timeline */
tlAxis=tlAxisMode;
var KEYUNIT={temperature:"°C",targetTemperature:"°C",cargoTemperature:"°C",humidity:"%",co2:"ppm",tvoc:"ppb",depth:"m",fillLevelPercent:"%",latitude:"°",longitude:"°",cpuUsage:"%"};
function keyUnit(r,k){var v=telValue(r,k),u=v==null?"":String(v).replace(/^-?[\d.,]+\s*/,"");if(u&&u!==String(v))return u;return KEYUNIT[baseKey(k)]||""}
function withUnit(r,k,x){if(x==null||x==="")return x;var u=keyUnit(r,k);if(!u||String(x).indexOf(u)>=0||/^(true|false)$/i.test(String(x)))return String(x);return x+(/^[°%]/.test(u)?"":" ")+u}
var tlLaneUnit=tlLane;tlLane=function(r,k){var h=tlLaneUnit(r,k);
  h=h.replace(/data-pts="([^"]*)"/,function(m,d){return 'data-pts="'+d.split("|").map(function(x){var a=x.split("~");if(a.length>1)a[1]=withUnit(r,k,a[1]);return a.join("~")}).join("|")+'"'});
  return h.replace(/(<span class="r"><b>)([^<]*)(<\/b>)/,function(m,a,v,b){return a+withUnit(r,k,v==="—"?null:v||null)+b}).replace(/<span class="r"><b>(null|undefined)?<\/b>/,'<span class="r"><b>—</b>')};
/* hover: the point the plaque talks about lights up, everything else fades */
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");$$(".eph-tl.hovering").forEach(function(x){if(x!==tl)x.classList.remove("hovering")});if(!tl)return;
  var pl=tl.querySelector(".eph-tl-lane .pl"),rc=pl&&pl.getBoundingClientRect();if(!rc)return;var f=tlF(tl,ev,(ev.clientX-rc.left)/rc.width);tl.classList.toggle("hovering",f>=0&&f<=1)});
document.addEventListener("mouseout",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl&&!tl.contains(ev.relatedTarget))tl.classList.remove("hovering")});
/* 08.12 review: no plaque — the hovered value and its time replace the current value on the right of each lane (the Connection lane shows the status at
   that moment); back to the current values when the cursor leaves */
var tlHoverTip=tlHover;tlHover=function(l,f){tlHoverTip(l,f);var tip=l.querySelector(".eph-tl-tip");if(tip)tip.style.display="none";
  var b=l.querySelector(".r b"),sm=l.querySelector(".r small");if(!b)return;if(b.dataset.cv==null){b.dataset.cv=b.innerHTML;if(sm){sm.dataset.cv=sm.innerHTML;sm.dataset.cc=sm.className}}
  var raw=l.getAttribute("data-pts"),P=raw?raw.split("|").map(function(x){var a=x.split("~");return {f:+a[0],v:a[1]}}):[],last=null;P.forEach(function(p){if(p.f<=f+1/1440)last=p});
  l.classList.add("eph-tl-at");if(!last){b.innerHTML="—";if(sm){sm.textContent="no data before";sm.className=""}return}
  var d=tAt(last.f),t=(d.getDate()!==NOW.getDate()?"Yesterday, ":"")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");b.innerHTML=last.v;if(sm){sm.textContent=t;sm.className=""}};
function tlRestore(tl){tl.querySelectorAll(".eph-tl-lane").forEach(function(l){l.classList.remove("eph-tl-at");var b=l.querySelector(".r b"),sm=l.querySelector(".r small");if(b&&b.dataset.cv!=null){b.innerHTML=b.dataset.cv;delete b.dataset.cv}if(sm&&sm.dataset.cv!=null){sm.innerHTML=sm.dataset.cv;sm.className=sm.dataset.cc;delete sm.dataset.cv;delete sm.dataset.cc}})}
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;var pl=tl.querySelector(".eph-tl-lane .pl"),rc=pl.getBoundingClientRect(),f=tlF(tl,ev,(ev.clientX-rc.left)/rc.width);
  var cn=tl.querySelector(".eph-tl-conn .r b");if(f<0||f>1){tlRestore(tl);if(cn&&cn.dataset.cv!=null){cn.outerHTML=cn.dataset.cv}return}
  if(cn){if(cn.dataset.cv==null)cn.dataset.cv=cn.outerHTML;var ems=[].slice.call(tl.querySelectorAll(".eph-tl-conn .pl em")),on=true;ems.forEach(function(e){var a=parseFloat(e.style.left)/100,w=parseFloat(e.style.width)/100;if(f>=a&&f<=a+w)on=e.classList.contains("on")});
    cn.textContent=on?"Active":"Inactive";cn.className=on?"ok":"off"}});
document.addEventListener("mouseout",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl||tl.contains(ev.relatedTarget))return;tlRestore(tl);var cn=tl.querySelector(".eph-tl-conn .r b");if(cn&&cn.dataset.cv!=null)cn.outerHTML=cn.dataset.cv});
/* fix: the Connection lane status restores by text and class (no outerHTML swaps) */
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;var cn=tl.querySelectorAll(".eph-tl-conn .r b");if(cn.length>1)for(var i=1;i<cn.length;i++)cn[i].remove()},true);
/* 08.12 review: attributes in the Timeline too — an attribute keeps one value since its last update: a flat line from that moment (or across the whole
   window when it was updated earlier), a point where it changed inside the window; the separate Attributes section is not shown in this variant */
function tlAttrLane(r,k){var a=attrValue(r,k),val=a[1]==null?"—":a[1],m=a[2],f=m<1440?1-m/1440:0,inside=m<1440,y=14;
  var line=a[1]==null?'':'<svg viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points="'+(f*100).toFixed(2)+','+y+' 100,'+y+'"/></svg>'+(inside?'<i style="left:'+(f*100).toFixed(2)+'%;top:50%"></i>':'');
  var d=tAt(f),since=inside?fmtT(d):(m>=1440?Math.round(m/1440)+" d ago":"");
  return '<div class="eph-tl-lane eph-tl-attr" data-pts="'+q(a[1]==null?"":(inside?f:0).toFixed(5)+"~"+val+"~"+(f*100).toFixed(2)+"~50")+'"><span class="l" title="'+q(k)+'">'+k+'<small>attribute</small></span><div class="pl"><i class="eph-tl-hov"></i><span class="eph-tl-tip"></span>'+
    (a[1]==null?'<span class="eph-tl-none">No value</span>':line)+'</div><span class="r"><b>'+val+'</b><small>'+(a[1]==null?"":"updated "+(inside?agoTxt(m):since))+'</small></span></div>'}
var favCardTLA=favCard;favCard=function(r){var h=favCardTLA(r);if((S.pinv||"plain")!=="timeline"||!h)return h;var A=favOf(r).a;
  /* drop the separate Attributes section, add attribute lanes under the telemetry lanes */
  var i=h.indexOf('<span>Attributes</span>');if(i>=0){var s0=h.lastIndexOf('<div class="eph-pinsec">',i);h=h.slice(0,s0)+h.slice(blockEnd(h,s0))}
  if(!A.length)return h;var lanes='<div class="eph-tl-sub">Attributes</div>'+A.map(function(k){return tlAttrLane(r,k)}).join("");
  if(h.indexOf('<i class="eph-tl-cursor"></i>')>=0)return h.replace('<i class="eph-tl-cursor"></i>',lanes+'<i class="eph-tl-cursor"></i>');
  return h};
/* 08.12 review: in the Timeline variant the section is "Connection & data": the Connection block below goes away (its lane is here) and its actions
   (Check connectivity, Credentials) sit in this header */
var favCardCD=favCard;favCard=function(r){var h=favCardCD(r);if((S.pinv||"plain")!=="timeline"||!h||S.ent!=="device")return h;
  var i=h.indexOf('<span>Telemetry</span>');if(i<0)return h;var hd=h.lastIndexOf('<div class="epd-sech eph-pinh">',i),he=blockEnd(h,hd),head=h.slice(hd,he);
  var acts=['Check connectivity','Manage credentials'].map(hActBtn).join("");
  head=head.replace('<span>Telemetry</span>','<span>Connection &amp; data</span>').replace(/<button class="mdc-button epd-edit"[\s\S]*?<\/button>/,'<span class="eph-cacts">'+acts+'</span>');
  return h.slice(0,hd)+head+h.slice(he)};
/* the same actions are not repeated at the top of the Overview */
var overviewHCD=overviewH;overviewH=function(r){var h=overviewHCD(r);if((S.pinv||"plain")!=="timeline"||S.ent!=="device"||h.indexOf("Connection &amp; data")<0)return h;
  var c=h.indexOf('<span>Connection</span>');if(c>=0){var s0=Math.max(h.lastIndexOf('<div class="epd-sec"',c),h.lastIndexOf('<div class="epd-sec ',c));if(s0>=0)h=h.slice(0,s0)+h.slice(blockEnd(h,s0))}
  return h};
/* 08.12 review (2): units on every numeric key; a "Telemetry" sub-header; attribute lanes only mark where the attribute was updated (no line, no hover
   values, no "No value"); the cursor line rests at "now" by default (Edge chart cursor: red, 1.5 px) and the right column shows how far the shown value
   is from the line */
KEYUNIT.connectedDevices="devices";KEYUNIT.msgCount="msgs";KEYUNIT.occupancy="people";
function minTxt(m){m=Math.round(m);if(m<60)return m+" min";if(m<1440){var h=Math.floor(m/60),mm=m%60;return h+" h"+(mm?" "+mm+" min":"")}return Math.round(m/1440)+" d"}
tlAttrLane=function(r,k){var a=attrValue(r,k),val=a[1]==null?"—":a[1],m=a[2],inside=a[1]!=null&&m<1440,f=1-m/1440;
  var mark=inside?'<i class="eph-tl-upd" style="left:'+(f*100).toFixed(2)+'%" title="Updated '+q(fmtT(tAt(f)))+'"></i>':'';
  return '<div class="eph-tl-lane eph-tl-attr"><span class="l" title="'+q(k)+'">'+k+'<small>attribute</small></span><div class="pl">'+mark+'</div>'+
    '<span class="r"><b>'+val+'</b><small>'+(a[1]==null?"":"updated "+agoTxt(m))+'</small></span></div>'};
var favCardTS=favCard;favCard=function(r){var h=favCardTS(r);if((S.pinv||"plain")!=="timeline"||!h||!favOf(r).t.length)return h;
  var i=h.indexOf('<div class="eph-tl-lane eph-tl-conn">');if(i<0)i=h.indexOf('<div class="eph-tl-lane eph-tl-fleet eph-tl-fact"');if(i<0)i=h.indexOf('<div class="eph-tl-axis">');if(i<0)return h;var e=blockEnd(h,i);return h.slice(0,e)+'<div class="eph-tl-sub">Telemetry</div>'+h.slice(e)};
/* delta from the line: the value shown on the right arrived this long before the cursor */
var tlHoverD=tlHover;tlHover=function(l,f){tlHoverD(l,f);var sm=l.querySelector(".r small"),raw=l.getAttribute("data-pts");if(!sm||!raw)return;var last=null;
  raw.split("|").forEach(function(x){var a=x.split("~");if(+a[0]<=f+1/1440)last=+a[0]});if(last==null)return;var d=Math.max(0,(f-last)*(window.TLWIN||1440));
  var t=tAt(last);sm.innerHTML='<span class="eph-at">'+String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0")+'</span>'+(d>=1?'<span class="eph-dt" style="'+dtTone(d)+'">−'+minTxt(d)+'</span>':'')};
/* the line rests at "now": back there whenever the pointer leaves the plot */
function tlPark(tl){var c=tl.querySelector(".eph-tl-cursor");if(c){c.style.left="";c.style.right="";c.style.display=""}var ax=tl.querySelector(".eph-tl-axis .cur");if(ax)ax.style.display="none"}
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;var c=tl.querySelector(".eph-tl-cursor");if(!c)return;
  if(c.style.display==="none")tlPark(tl);else c.style.right="auto"});
document.addEventListener("mouseout",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl&&!tl.contains(ev.relatedTarget))tlPark(tl)});
/* 08.12 review (2): where the Connection lane is red, the same time is shaded on every lane below */
var favCardOff=favCard;favCard=function(r){var h=favCardOff(r);if((S.pinv||"plain")!=="timeline"||!h||h.indexOf('eph-tl-conn')<0)return h;
  var bands=connSegs(r,"24 h").filter(function(x){return !x[2]}).map(function(x){return '<u class="eph-tl-off" style="left:'+(x[0]*100).toFixed(2)+'%;width:'+((x[1]-x[0])*100).toFixed(2)+'%"></u>'}).join("");
  if(!bands)return h;return h.replace(/(<div class="eph-tl-lane(?! eph-tl-conn)[^"]*"[^>]*>[\s\S]*?<div class="pl">)/g,'$1'+bands)};
/* 08.12 review (2): an Alarms lane under Connection — a bar per alarm from the moment it started to when it cleared (or on to "now" while active),
   coloured by severity; hover shows the alarm at that moment and when it started. Alarms follow the five scenarios: an outage raises "Device inactive",
   the Gateway that stopped sending raises "No data received", the CO2 sensor has a "High CO2" that is still active */
var ALSEV={critical:["Critical","#d32f2f","#c62828"],major:["Major","#ef6c00","#e65100"],minor:["Minor","#f9a825","#c17900"],warning:["Warning","#fbc02d","#a37b00"]};
function alarmsOf24(r){if(S.ent==="asset")return assetAlarms(r);if(S.ent!=="device")return [];var s=SCN[scnOf(r)],n=scnOf(r),a=[];
  if(n===5){var hh=0,nm=r.n||"";for(var ii=0;ii<nm.length;ii++)hh=(hh*31+nm.charCodeAt(ii))%997;return hh%5===1?[{n:"Device inactive",sev:"warning",a:1-(s.la-60)/1440,b:null}]:[]} /* only some profiles have an inactivity alarm rule */
  if(n===4)(s.out||[]).forEach(function(o){a.push({n:"Device inactive",sev:"warning",a:o[0],b:o[1]})}); /* fewer alarm cases: only the flapping device, the silent gateway, the CO2 sensor and offline devices */
  if(n===3)a.push({n:"No data received",sev:"major",a:s.stop+2/48,b:null});
  if(n===4)a.push({n:"High CO2",sev:"major",a:31/48,b:null});
  return a}
var activeAlarmsTL=activeAlarms;activeAlarms=function(r){if(S.ent!=="device")return activeAlarmsTL(r);return alarmsOf24(r).filter(function(x){return x.b==null}).map(function(x){return [x.n,x.sev,ALSEV[x.sev][0]]})};
function hhmm(f){var d=tAt(f);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function alStart(x){return x.a<0?agoTxt(Math.round((1-x.a)*(window.TLWIN||1440))):(tAt(x.a).getDate()!==NOW.getDate()?"Yesterday, ":"")+hhmm(x.a)}
/* 08.12 review (3): one row per alarm rule (the device profile's rules), each with its own history: a bar from start to clear (or to "now"),
   the right column says Active since … / Cleared at … / None in 24 h; hover says whether that rule was active at the cursor and when it started */
var ALRULES={thermo:[["Temperature above target","minor"]],air:[["High CO2","major"]],gw:[["No data received","major"]],truck:[["High cargo temp","critical"]],tank:[["Low level","warning"]]};
function alRules(r){var R=[["Device inactive","warning"]].concat(ALRULES[r.kind]||[]);alarmsOf24(r).forEach(function(x){if(!R.some(function(y){return y[0]===x.n}))R.push([x.n,x.sev])});return R}
function tlAlarm(r){var A=alarmsOf24(r),R=alRules(r).filter(function(x){return A.some(function(a){return a.n===x[0]})});if(!R.length)return "";/* only rules that fired in the window */
  /* 17.12 review: alarm rows go by severity, highest first */
  var SVR={critical:0,major:1,minor:2,warning:3,indeterminate:4};R=R.map(function(x,i){return [x,i]}).sort(function(a,b){var d=(SVR[a[0][1]]==null?9:SVR[a[0][1]])-(SVR[b[0][1]]==null?9:SVR[b[0][1]]);return d||a[1]-b[1]}).map(function(x){return x[0]});
  return '<div class="eph-tl-sub">Alarms</div>'+R.map(function(rule){var X=A.filter(function(x){return x.n===rule[0]}),sv=ALSEV[rule[1]];
    var bars=X.map(function(x){var a=Math.max(0,x.a),b=x.b==null?1:x.b;
      return '<em class="eph-tl-al'+(x.a<0?' cont':'')+'" style="left:'+(a*100).toFixed(2)+'%;width:'+((b-a)*100).toFixed(2)+'%;--c:'+sv[1]+'" title="'+q(sv[0]+" · started "+alStart(x)+(x.b==null?" · active":" · cleared "+hhmm(x.b)))+'"></em>'}).join("");
    var act=X.filter(function(x){return x.b==null})[0],last=X[X.length-1];
    var val=act?'<b class="al" style="--c:'+sv[2]+'">Active</b><small>since '+alStart(act)+'</small>':last?'<b class="none">Cleared</b><small></small>':'<b class="none">—</b><small>none in 24 h</small>';
    return '<div class="eph-tl-lane eph-tl-alarms" data-al="'+q(X.map(function(x){return [x.a,x.b==null?"":x.b,x.n,x.sev].join("~")}).join("|"))+'"><span class="l" title="'+q(rule[0])+'">'+rule[0]+'<small><span class="eg-tdchip eg-td-'+rule[1]+'">'+sv[0]+'</span></small></span><div class="pl">'+bars+'</div><span class="r">'+val+'</span></div>'}).join("")}
var favCardAL=favCard;favCard=function(r){var h=favCardAL(r);if((S.pinv||"plain")!=="timeline"||!h||["device","asset","deviceProfile","assetProfile"].indexOf(S.ent)<0)return h;
  /* telemetry first, then alarms, then attributes */
  var e=h.indexOf('<div class="eph-tl-sub">Attributes</div>');if(e<0)e=h.indexOf('<i class="eph-tl-cursor"></i>');if(e<0)return h;return h.slice(0,e)+tlAlarm(r)+h.slice(e)};
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;
  var pl=tl.querySelector(".eph-tl-lane .pl"),rc=pl.getBoundingClientRect(),f=tlF(tl,ev,(ev.clientX-rc.left)/rc.width);if(f<0||f>1)return;
  tl.querySelectorAll(".eph-tl-alarms:not(.eph-tl-fal)").forEach(function(l){var b=l.querySelector(".r b"),sm=l.querySelector(".r small");if(b.dataset.cv==null){b.dataset.cv=b.outerHTML;sm.dataset.cv=sm.innerHTML;sm.dataset.cc=sm.className}
    var raw=l.getAttribute("data-al"),on=(raw?raw.split("|"):[]).map(function(x){var a=x.split("~");return {a:+a[0],b:a[1]===""?null:+a[1],n:a[2],sev:a[3]}}).filter(function(x){return f>=x.a&&f<=(x.b==null?1:x.b)});
    l.classList.add("eph-tl-at");if(!on.length){b.textContent="Not active";b.className="none";b.style.removeProperty("--c");sm.textContent="";return}
    var x=on[0],d=Math.max(0,(f-x.a)*(window.TLWIN||1440));b.textContent="Active";b.className="al";b.style.setProperty("--c",ALSEV[x.sev][2]);
    sm.innerHTML='<span class="eph-at">started '+(x.a<0?alStart(x):hhmm(x.a))+'</span>'+(x.a>=0&&d>=1?'<span class="eph-dt">−'+minTxt(d)+'</span>':'')})});
/* restoring the alarm value: its <b> keeps class and colour */
var tlRestoreAL=tlRestore;tlRestore=function(tl){tl.querySelectorAll(".eph-tl-alarms:not(.eph-tl-fal) .r b").forEach(function(b){if(b.dataset.cv!=null){var t=document.createElement("div");t.innerHTML=b.dataset.cv;b.replaceWith(t.firstChild)}});tlRestoreAL(tl)};
/* long lane names end with an ellipsis (the full name is in the tooltip) */
var favCardLT=favCard;favCard=function(r){var h=favCardLT(r);if(!h||h.indexOf("eph-tl")<0)return h;return h.replace(/(<span class="l"[^>]*>)([^<]+)(<small>)/g,'$1<span class="lt">$2</span>$3')};
/* 08.12 review: time without connection is one grey column through all rows below Connection — no gaps between rows */
var favCardCol=favCard;favCard=function(r){var h=favCardCol(r);if(!h||h.indexOf('eph-tl-off')<0)return h;
  var bands="";h=h.replace(/<u class="eph-tl-off" style="([^"]*)"><\/u>/g,function(m,st){if(bands.indexOf(st)<0)bands+='<u style="'+st+'"></u>';return ""});
  /* only the telemetry rows get it (alarms and attributes don't) */
  var T='<div class="eph-tl-sub">Telemetry</div>',i=h.indexOf(T);if(i<0)return h;var e=i+T.length,c=h.indexOf('<div class="eph-tl-sub">Alarms</div>',e);if(c<0)c=h.indexOf('<div class="eph-tl-sub">Attributes</div>',e);if(c<0)c=h.indexOf('<i class="eph-tl-cursor"></i>',e);if(c<0)return h;
  return h.slice(0,e)+'<div class="eph-tl-body"><div class="eph-tl-offs">'+bands+'</div>'+h.slice(e,c)+'</div>'+h.slice(c)};
/* 08.12 review: severity under the rule name as in the Alarms table cell (bold, its colour, same size); bars in the same colours;
   an icon in front of each telemetry key (timeline) and attribute (label) */
ALSEV.critical[1]="#d12730";ALSEV.major[1]="#f66716";ALSEV.minor[1]="#faa405";ALSEV.warning[1]="#f2da05";
var favCardIC=favCard;favCard=function(r){var h=favCardIC(r);if(!h||h.indexOf("eph-tl")<0)return h;
  return h.replace(/(<div class="eph-tl-lane( eph-tl-attr| eph-tl-alarms)?"[^>]*>[\s\S]*?<span class="lt">)/g,function(m,a,t){return m+'<span class="eph-tl-ic">'+(t===" eph-tl-attr"?ICON_ATTR:t?ICON_ALARM:mi("timeline"))+'</span>'})};
/* as in the platform's data-key chips: timeseries → "timeline", attribute → mdi:alpha-a-circle-outline, alarm → "notifications" (18 px) */
var ICON_ALARM='<svg class="eph-mdi" viewBox="0 0 24 24" aria-label="Alarm"><path d="M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16"/></svg>'; /* the platform's Alarms menu icon: mdi:alert-outline */
var ICON_ATTR='<svg class="eph-mdi" viewBox="0 0 24 24" aria-label="Attribute"><path d="M11,7A2,2 0 0,0 9,9V17H11V13H13V17H15V9A2,2 0 0,0 13,7H11M11,9H13V11H11V9M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"/></svg>';

/* 08.12 review: Timeline period — 7 h / 24 h / 3 d (switch on the axis); the data reloads with a spinner per row and sweeps in from the left.
   The 24 h model stays the base: for 3 d the two earlier days are rendered with their own scenario (older outages, other message times, values that
   continue across midnight) and placed side by side; for 7 h the last 7 h of the day are zoomed in. Everything that maps a position to time
   (tAt, deltas on hover) reads the window length from TLWIN while the timeline renders or is hovered. */
var TLWS={"1 h":60,"6 h":360,"24 h":1440,"7 d":10080}; /* 14.12 review: usual monitoring periods 1 h · 6 h · 24 h · 7 d */
if(S.tlw==="7 h")S.tlw="6 h";if(S.tlw==="3 d")S.tlw="7 d";
function winTxt(W){return W<1440?(W/60)+" h":W===1440?"24 h":(W/1440)+" days"}
function tlDays(){return Math.max(3,Math.ceil((window.TLWIN||1440)/1440))}window.TLWIN=null;window.TLDAY=0;
var tAtW=tAt;tAt=function(f,span){return tAtW(f,span||window.TLWIN||undefined)};
var keyRhythmW=keyRhythm;keyRhythm=function(k){var R=keyRhythmW(k);if(window.TLDAY)return {iv:R.iv,h:(R.h+997*(-window.TLDAY))%9973};return R};
/* earlier days per scenario (d = -1 yesterday, -2 the day before) */
function scnDay(n,d){var s=SCN[n];if(!d)return s;
  if(n===2)return {la:2,lt:2,out:d===-2?[[30/48,31/48]]:[]};
  if(n===4)return {la:2,lt:2,out:d===-1?[[5/48,6/48],[33/48,34/48]]:[[18/48,19/48]]};
  if(n===5)return d===-1?{off:1,la:s.la,lt:s.lt,out:[]}:d===-2?{la:2,lt:2,out:[],stop:(4320-s.la)/1440}:{la:2,lt:2,out:[]};
  return {la:2,lt:2,out:[]}}
function withDay(r,d,fn){var n=scnOf(r),keep=SCN[n],w=window.TLWIN,td=window.TLDAY;SCN[n]=scnDay(n,d);window.TLWIN=null;window.TLDAY=d;try{return fn()}finally{SCN[n]=keep;window.TLWIN=w;window.TLDAY=td}}
/* minutes-ago u (negative) → window fraction */
function uF(u){return 1+u/window.TLWIN}
function dayU(d,f){return (d-1+f)*1440}
function offsWin(r){var n=scnOf(r),s=SCN[n],o=[];if(s.off)return [[-s.la,0]];
  for(var dd=0,DS=[];dd<tlDays();dd++)DS.push(-dd);DS.forEach(function(d){var v=scnDay(n,d);(v.out||[]).forEach(function(x){o.push([dayU(d,x[0]),dayU(d,Math.min(1,x[1]))])})});return o}
var connSegsW=connSegs;connSegs=function(r,tw){if(!window.TLWIN||tw!=="24 h")return connSegsW(r,tw);
  var off=offsWin(r).map(function(x){return [Math.max(0,uF(x[0])),Math.min(1,uF(x[1]))]}).filter(function(x){return x[1]>x[0]}).sort(function(a,b){return a[0]-b[0]}),g=[],p=0;
  off.forEach(function(x){if(x[0]>p)g.push([p,x[0],1]);g.push([x[0],x[1],0]);p=Math.max(p,x[1])});if(p<1)g.push([p,1,1]);return g};
var alarmsOf24W=alarmsOf24;alarmsOf24=function(r){if(!window.TLWIN)return alarmsOf24W(r);var w=window.TLWIN;window.TLWIN=null;var A0=alarmsOf24W(r);window.TLWIN=w;
  var n=scnOf(r),L=A0.map(function(x){return {n:x.n,sev:x.sev,u0:dayU(0,x.a),u1:x.b==null?null:dayU(0,x.b)}});
  for(var dd=1,DS=[];dd<tlDays();dd++)DS.push(-dd);DS.forEach(function(d){var v=scnDay(n,d);if(n===4)(v.out||[]).forEach(function(o){L.push({n:"Device inactive",sev:"warning",u0:dayU(d,o[0]),u1:dayU(d,o[1])})});
    if(n===4&&d===-1)L.push({n:"High CO2",sev:"major",u0:dayU(d,20/48),u1:dayU(d,26/48)})});
  return L.filter(function(x){return x.u1==null||x.u1>-w}).sort(function(a,b){return a.u0-b.u0}).map(function(x){return {n:x.n,sev:x.sev,a:uF(x.u0),b:x.u1==null?null:uF(x.u1)}})};
var tlAttrLaneW=tlAttrLane;tlAttrLane=function(r,k){if(!window.TLWIN)return tlAttrLaneW(r,k);var W=window.TLWIN,a=attrValue(r,k),val=a[1]==null?"—":a[1],m=a[2],inside=a[1]!=null&&m<W,f=1-m/W;
  var mark=inside?'<i class="eph-tl-upd" style="left:'+(f*100).toFixed(2)+'%" title="Updated '+q(fmtT(tAt(f)))+'"></i>':'';
  return '<div class="eph-tl-lane eph-tl-attr"><span class="l" title="'+q(k)+'">'+k+'<small>attribute</small></span><div class="pl">'+mark+'</div><span class="r"><b>'+val+'</b><small>'+(a[1]==null?"":"updated "+agoTxt(m))+'</small></span></div>'};
var TLHOV='<i class="eph-tl-hov"></i><span class="eph-tl-tip"></span>';
function laneParts(h){var i=h.indexOf('<div class="pl">'),e=blockEnd(h,i),m=h.match(/data-pts="([^"]*)"/);
  return {inner:h.slice(i+16,e-6).replace(TLHOV,""),pts:m&&m[1]?m[1].split("|").map(function(x){return x.split("~")}):[],i:i,e:e}}
var tlLaneW=tlLane;tlLane=function(r,k){if(!window.TLWIN)return tlLaneW(r,k);var W=window.TLWIN;
  var base=withDay(r,0,function(){return tlLaneW(r,k)}),P0=laneParts(base),inner,pts,none='<span class="eph-tl-none">No data in the last '+winTxt(W)+'</span>';
  if(W>1440){var ND=Math.round(W/1440),DL=[];for(var di=ND-1;di>=0;di--)DL.push(-di);var days=DL.map(function(d){return laneParts(withDay(r,d,function(){return tlLaneW(r,k)}))});pts=[];
    days.forEach(function(D,j){D.pts.forEach(function(a){pts.push([((j+(+a[0]))/ND).toFixed(5),a[1],((j*100+(+a[2]))/ND).toFixed(2),a[3]])})});
    inner=pts.length?days.map(function(D,j){return '<div class="eph-tl-day" style="left:'+(j*100/ND).toFixed(3)+'%;width:'+(100/ND).toFixed(3)+'%">'+D.inner.replace(/<span class="eph-tl-none">[^<]*<\/span>/,"")+'</div>'}).join(""):none}
  else{var z=1440/W,o=1-W/1440;pts=P0.pts.map(function(a){return [((+a[0]-o)*z).toFixed(5),a[1],((+a[2]-o*100)*z).toFixed(2),a[3]]});
    inner=pts.some(function(a){return +a[0]>=0})?'<div class="eph-tl-clip"><div class="eph-tl-day" style="left:'+(-o*z*100).toFixed(3)+'%;width:'+(z*100).toFixed(3)+'%">'+P0.inner+'</div></div>':none}
  return (base.slice(0,P0.i+16)+TLHOV+inner+base.slice(P0.e-6)).replace(/data-pts="[^"]*"/,'data-pts="'+q(pts.map(function(a){return a.join("~")}).join("|"))+'"')};
var tlAxisW=tlAxis;tlAxis=function(){var tg='<span class="l">'+dlgToggle("tlw",Object.keys(TLWS),S.tlw||"24 h")+'</span>';if(!window.TLWIN)return tlAxisW().replace(/<span class="l">[\s\S]*?<\/span>(<div class="pl">)/,tg+'$1');
  var W=window.TLWIN,step=W<=60?10:W<=360?60:W<=1440?240:1440,t="",nowM=NOW.getHours()*60+NOW.getMinutes(),st=((nowM-W)%1440+1440)%1440,m0=(step-st%step)%step||step;
  for(var m=m0;m<W-step*.4;m+=step){var f=m/W,d=tAt(f),lbl=d.getHours()===0&&d.getMinutes()===0&&W>1440?d.toLocaleString("en-US",{month:"short",day:"numeric"}):String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");t+='<span style="left:'+(f*100).toFixed(3)+'%">'+lbl+'</span>'}
  return '<div class="eph-tl-axis">'+tg+'<div class="pl">'+t+'<span class="now" style="left:100%">now</span><span class="cur"></span></div><span class="r"></span></div>'};
var favCardW=favCard;favCard=function(r){if((S.pinv||"plain")!=="timeline")return favCardW(r);var W=TLWS[S.tlw||"24 h"]||1440,h;
  window.TLWIN=W===1440?null:W;try{h=favCardW(r)}finally{window.TLWIN=null}
  if(h&&W!==1440)h=h.replace(/(<div class="eph-tl(?: [^"]*)?")/,'$1 data-w="'+W+'"');
  if(h&&W!==1440)h=h.replace(/No data in the last 24 h/g,"No data in the last "+winTxt(W));
  return h};
/* hover: the window length is known while the pointer moves (capture first, reset after everything else) */
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");window.TLWIN=tl&&tl.dataset.w?+tl.dataset.w:null},true);
setTimeout(function(){document.addEventListener("mousemove",function(){window.TLWIN=null})},0);
/* loading: a spinner on every row, then the content sweeps in from the left */
function tlLoad(root){var Q=[];(root||document).querySelectorAll(".eph-tl-offs").forEach(function(o){o.style.opacity=0;setTimeout(function(){o.style.transition="opacity .4s";o.style.opacity=""},900)});(root||document).querySelectorAll(".eph-tl .eph-tl-lane .pl").forEach(function(pl){if(!pl.offsetParent)return;pl.classList.add("ep-wl","eph-tl-wl");
  setTimeout(function(){pl.classList.remove("ep-wl","eph-tl-wl");[].forEach.call(pl.children,function(c){if(c.classList.contains("eph-tl-hov")||c.classList.contains("eph-tl-tip"))return;
    /* telemetry points just fade in; the Connection and alarm bars sweep in from the left */
    try{if(pl.closest(".eph-tl-lane[data-pts]"))c.animate([{opacity:0},{opacity:1}],{duration:450,easing:"ease-out"});/* Connection, alarm and attribute rows: no animation, they just show after the spinner */}catch(e){}})},150+Math.round(Math.random()*650))})}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-tl [data-dlgset^="tlw|"]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  S.tlw=b.getAttribute("data-dlgset").split("|")[1];save();var w=b.closest(".eph-pinwrap");if(!w)return;var t=document.createElement("div");t.innerHTML=favCard(rec());var nw=t.querySelector(".eph-pinwrap");if(!nw)return;w.replaceWith(nw);tlLoad(nw)},true);
(function(){var last="",sh=show;show=function(){var x=sh.apply(this,arguments);try{if(S.gtab==="Overview"&&(S.pinv||"plain")==="timeline"){var k=[S.ent,S.row,S.screen].join("|");if(k!==last){last=k;setTimeout(function(){tlLoad()},0)}}else last=""}catch(e){}return x}})();
/* 08.12 review: the period switch is the Edge one (tb-toggle-header / tb-toggle, 1h·6h·24h·7d style labels) and sits in the section header,
   as the time window on the Edge overview panels */
var TLWL={"1h":"1 h","6h":"6 h","24h":"24 h","7d":"7 d"};
var tlAxisE=tlAxis;tlAxis=function(){return tlAxisE().replace(/<span class="l">[\s\S]*?<\/span>(<div class="pl">)/,'<span class="l"></span>$1')};
var favCardE=favCard;favCard=function(r){var h=favCardE(r);if((S.pinv||"plain")!=="timeline"||!h||h.indexOf("eph-tl")<0)return h;
  var cur=S.tlw||"24 h",tg='<div class="tb-toggle-header eph-tlw" data-seg>'+Object.keys(TLWL).map(function(k){return '<span class="tb-toggle'+(TLWL[k]===cur?' checked':'')+'" data-tlw="'+TLWL[k]+'">'+k+'</span>'}).join("")+'</div>';
  var i=h.indexOf('<span class="eph-cacts">');if(i<0){var hd=h.indexOf('<div class="epd-sech eph-pinh">');i=hd<0?-1:h.indexOf('<button class="mdc-button epd-edit"',hd)}
  return i<0?h:h.slice(0,i)+tg+h.slice(i)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-pinwrap [data-tlw]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  S.tlw=b.getAttribute("data-tlw");save();var w=b.closest(".eph-pinwrap"),t=document.createElement("div");t.innerHTML=favCard(rec());var nw=t.querySelector(".eph-pinwrap");if(!nw)return;w.replaceWith(nw);tlLoad(nw)},true);
/* the profile note may be cut by the header controls: full text on hover */
var favCardNT=favCard;favCard=function(r){var h=favCardNT(r);return h?h.replace(/<span class="eph-favnote2">([^<]*)<\/span>/g,'<span class="eph-favnote2" title="$1">$1</span>'):h};
/* 08.12 review: more telemetry on the Overview — every device profile has 2–4 keys pinned, attributes on some */
favDef=function(r){var t=telOf(r).map(function(x){return x[0]}),a=attrsOf(r).map(function(x){return x[0]}).filter(function(k){return !/^(active|last\w*Time)$/.test(k)});
  var n={thermo:[3,1],energy:[4,1],air:[4,0],gw:[3,0],truck:[4,1],room:[2,0],tank:[2,1]}[r.kind]||[2,0];return {t:t.slice(0,n[0]),a:a.slice(0,n[1])}};
/* 08.12 review: "every 15 min" can't be known from the data — under a telemetry key show what can be counted: how many values arrived in the period */
var favCardCnt=favCard;favCard=function(r){var h=favCardCnt(r);if((S.pinv||"plain")!=="timeline"||!h)return h;var per=(S.tlw||"24 h");
  return h.replace(/(<div class="eph-tl-lane" data-pts="([^"]*)"[\s\S]*?<\/span>)<small>[^<]*<\/small>/g,function(m,a,d){var n=d?d.split("|").filter(function(x){return +x.split("~")[0]>=0}).length:0;
    return a+'<small>'+(n?n.toLocaleString("en-US")+(n===1?" value":" values"):"No values")+' in '+per+'</small>'})};

/* 09.12 review: zoom into a part of the period — a navigator strip under the timeline shows the whole period (message density and the
   connection line) with a window whose ends (from / to) can be dragged; dragging the window pans it, dragging on empty space draws a new one,
   double-click or Reset shows the whole period again. The plot areas stretch (each .pl sits in a clipping .eph-tl-zc), the axis gets ticks
   for the visible range; hover maps the pointer through the zoom. */
function tlF(tl,ev,f){var zc=tl&&tl.querySelector(".eph-tl-lane .eph-tl-zc");if(zc){var r=zc.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right)return -1}return f}
function tlZW(){return TLWS[S.tlw||"24 h"]||1440}
function tlTicks(W,a,b){var span=(b-a)*W,steps=[5,10,15,30,60,120,180,240,360,720,1440],step=steps.filter(function(x){return span/x<=7})[0]||1440,nowM=NOW.getHours()*60+NOW.getMinutes(),st=((nowM-W)%1440+1440)%1440,t="";
  for(var m=Math.ceil((a*W+st)/step)*step-st;m<=b*W;m+=step){var f=m/W;if(f<a+.02*(b-a)||f>b-(b>.999?.1:.06)*(b-a))continue;var cl=(st+m)%1440,d=tAt(f,W);
    var lbl=cl===0&&span>360?d.toLocaleString("en-US",{month:"short",day:"numeric"}):String(Math.floor(cl/60)).padStart(2,"0")+":"+String(cl%60).padStart(2,"0");t+='<span style="left:'+(f*100).toFixed(4)+'%">'+lbl+'</span>'}
  return t+'<span class="now" style="left:100%">now</span><span class="cur"></span>'}
function tlZ(r){var z=S.tlz,W=tlZW();return z&&z.w===W&&z.k===(r&&r.n)?[z.a,z.b]:[0,1]}
function tlZVars(a,b){return '--zl:'+(-a/(b-a)*100).toFixed(4)+'%;--zw:'+(100/(b-a)).toFixed(4)+'%'}
function tlRangeTxt(W,a,b){var f=function(x){var d=tAt(x,W);return (W>1440||d.getDate()!==NOW.getDate()?d.toLocaleString("en-US",{month:"short",day:"numeric"})+", ":"")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
  return f(a)+' – '+(b>.999?'now':f(b))}
var favCardZ=favCard;favCard=function(r){var h=favCardZ(r);if((S.pinv||"plain")!=="timeline"||!h)return h;var t0=h.indexOf('<div class="eph-tl');if(t0<0)return h;
  var W=tlZW(),Z=tlZ(r),a=Z[0],b=Z[1],te=blockEnd(h,t0),tl=h.slice(t0,te);
  /* axis ticks for the visible range */
  var ax=tl.indexOf('<div class="eph-tl-axis">'),ap=tl.indexOf('<div class="pl">',ax),ae=blockEnd(tl,ap);tl=tl.slice(0,ap)+'<div class="pl">'+tlTicks(W,a,b)+'</div>'+tl.slice(ae);
  /* every plot area into a clipping container */
  var idx=[],k=-1;while((k=tl.indexOf('<div class="pl">',k+1))>=0)idx.push(k);
  for(var i=idx.length-1;i>=0;i--){var e=blockEnd(tl,idx[i]);tl=tl.slice(0,idx[i])+'<div class="eph-tl-zc">'+tl.slice(idx[i],e)+'</div>'+tl.slice(e)}
  var o=tl.indexOf('<div class="eph-tl-offs">');if(o>=0){var oe=blockEnd(tl,o);tl=tl.slice(0,o)+'<div class="eph-tl-offc">'+tl.slice(o,oe)+'</div>'+tl.slice(oe)}
  var zoomed=a>1e-4||b<1-1e-4;tl=tl.replace(/^<div class="eph-tl([^"]*)"/,'<div class="eph-tl$1'+(zoomed?' zoomed':'')+(b<1-1e-4?' zpast':'')+'" style="'+tlZVars(a,b)+'" data-za="'+a+'" data-zb="'+b+'"');
  /* navigator: density of all pinned telemetry + the connection line, and the window */
  var N=96,c=[],mx=1,j;for(j=0;j<N;j++)c.push(0);(tl.match(/data-pts="[^"]*"/g)||[]).forEach(function(m){m.slice(10,-1).split("|").forEach(function(x){var f=+x.split("~")[0];if(x&&f>=0&&f<=1)c[Math.min(N-1,Math.floor(f*N))]++})});
  mx=Math.max.apply(null,c)||1;var bars=c.map(function(n,j){return n?'<i style="left:'+(j/N*100).toFixed(3)+'%;width:'+(100/N).toFixed(3)+'%;height:'+Math.max(12,Math.round(n/mx*100))+'%"></i>':''}).join("");
  var conn=(tl.match(/<em class="(on|off)" style="left:[^"]*"><\/em>/g)||[]).join("");
  /* as the platform's chart zoom (ECharts dataZoom slider, showDetail off): a data shadow of the series, blue inside the window */
  var pts=c.map(function(v,j){return ((j+.5)/N*100).toFixed(2)+","+(19-v/mx*16).toFixed(2)}).join(" "),sh='<polygon points="0,20 '+pts+' 100,20"/><polyline points="'+pts+'"/>';
  var nav='<div class="eph-tl-nav" data-w="'+W+'"><span class="l"></span><div class="pl"><svg class="eph-nav-sh" viewBox="0 0 100 20" preserveAspectRatio="none">'+sh+'</svg><svg class="eph-nav-sh sel" viewBox="0 0 100 20" preserveAspectRatio="none" style="clip-path:inset(0 '+((1-b)*100).toFixed(3)+'% 0 '+(a*100).toFixed(3)+'%)">'+sh+'</svg>'+
    '<b class="eph-nav-m ml" style="width:'+(a*100)+'%"></b><b class="eph-nav-m mr" style="left:'+(b*100)+'%"></b><div class="eph-nav-win" style="left:'+(a*100)+'%;width:'+((b-a)*100)+'%"><i class="hl" title="From"></i><i class="hr" title="To"></i></div></div>'+
    '<span class="r"><small class="eph-nav-txt">'+(zoomed?tlRangeTxt(W,a,b):'Drag to zoom in')+'</small><button class="eph-nav-reset"'+(zoomed?'':' hidden')+'>Show all</button></span></div>';
  return h.slice(0,t0)+tl+nav+h.slice(te)};
function tlZoomApply(wrap,a,b,W){var tl=wrap.querySelector(".eph-tl"),nav=wrap.querySelector(".eph-tl-nav");if(!tl||!nav)return;var zoomed=a>1e-4||b<1-1e-4;
  tl.setAttribute("style",tlZVars(a,b));tl.dataset.za=a;tl.dataset.zb=b;tl.classList.toggle("zoomed",zoomed);tl.classList.toggle("zpast",b<1-1e-4);
  var ap=tl.querySelector(".eph-tl-axis .pl");if(ap){window.TLWIN=W===1440?null:W;ap.innerHTML=tlTicks(W,a,b);window.TLWIN=null}
  nav.querySelector(".ml").style.width=(a*100)+"%";nav.querySelector(".mr").style.left=(b*100)+"%";var w=nav.querySelector(".eph-nav-win");w.style.left=(a*100)+"%";w.style.width=((b-a)*100)+"%";
  var sl=nav.querySelector(".eph-nav-sh.sel");if(sl)sl.style.clipPath="inset(0 "+((1-b)*100).toFixed(3)+"% 0 "+(a*100).toFixed(3)+"%)";nav.querySelector(".eph-nav-txt").textContent=zoomed?tlRangeTxt(W,a,b):"Drag to zoom in";nav.querySelector(".eph-nav-reset").hidden=!zoomed;tlPark(tl)}
var tlParkZ=tlPark;tlPark=function(tl){tlParkZ(tl);var c=tl.querySelector(".eph-tl-cursor");if(c&&tl.classList.contains("zpast"))c.style.display="none"};
(function(){var D=null;
  document.addEventListener("pointerdown",function(ev){var pl=ev.target.closest&&ev.target.closest(".eph-tl-nav .pl");if(!pl)return;ev.preventDefault();var wrap=pl.closest(".eph-pinwrap"),tl=wrap.querySelector(".eph-tl"),r=pl.getBoundingClientRect(),f=Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width));
    var a=+tl.dataset.za||0,b=tl.dataset.zb!=null?+tl.dataset.zb:1,mode=ev.target.classList.contains("hl")?"l":ev.target.classList.contains("hr")?"r":ev.target.closest(".eph-nav-win")&&(a>1e-4||b<1-1e-4)?"m":"n";
    D={pl:pl,wrap:wrap,r:r,f0:f,a0:a,b0:b,mode:mode,W:+pl.closest(".eph-tl-nav").dataset.w||1440};try{pl.setPointerCapture(ev.pointerId)}catch(e){}pl.classList.add("dragging")});
  document.addEventListener("pointermove",function(ev){if(!D)return;var f=Math.max(0,Math.min(1,(ev.clientX-D.r.left)/D.r.width)),mn=Math.max(15/D.W,.01),a=D.a0,b=D.b0;
    if(D.mode==="l")a=Math.min(f,b-mn);else if(D.mode==="r")b=Math.max(f,a+mn);else if(D.mode==="m"){var d=f-D.f0,w=D.b0-D.a0;a=Math.max(0,Math.min(1-w,D.a0+d));b=a+w}
    else{if(Math.abs(f-D.f0)<.004)return;a=Math.min(f,D.f0);b=Math.max(f,D.f0);if(b-a<mn)b=Math.min(1,a+mn)}
    D.a=a;D.b=b;tlZoomApply(D.wrap,a,b,D.W)});
  document.addEventListener("pointerup",function(){if(!D)return;D.pl.classList.remove("dragging");if(D.a!=null){var r0=rec();S.tlz={a:D.a,b:D.b,w:D.W,k:r0&&r0.n};if(D.b-D.a>.999)S.tlz=null;save()}D=null});
  var reset=function(wrap){var nav=wrap.querySelector(".eph-tl-nav");tlZoomApply(wrap,0,1,+nav.dataset.w||1440);S.tlz=null;save()};
  document.addEventListener("dblclick",function(ev){var pl=ev.target.closest&&ev.target.closest(".eph-tl-nav .pl");if(pl)reset(pl.closest(".eph-pinwrap"))});
  document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-nav-reset");if(b){ev.preventDefault();reset(b.closest(".eph-pinwrap"))}},true)})();
/* 09.12 review: "Owner and groups" moves from the action row into the Owner row of Details (a small Manage action next to the owner) */
var overviewHOW=overviewH;overviewH=function(r){var h=overviewHOW(r),re=/<button[^>]*data-act="Manage owner and groups"[^>]*>[\s\S]*?<\/button>/;
  if(!re.test(h))return h;h=h.replace(re,""); /* in edit mode (no Owner row) the button is simply not shown */
  if(h.indexOf('<span class="epd-k">Owner</span>')<0)return h;var i=h.indexOf('<span class="epd-k">Owner</span>'),v=h.indexOf('<span class="epd-v">',i),ve=h.indexOf('</span>',v);
  return h.slice(0,ve)+'<button class="eph-rowact" data-act="Manage owner and groups" title="Manage owner and groups">Change owner</button>'+h.slice(ve)};

/* grid lines follow the axis ticks (also when zoomed): one overlay behind the rows */
function tlGrid(W,a,b){var t=tlTicks(W,a,b),g="";t.replace(/<span style="left:([\d.]+)%">/g,function(m,x){g+='<i style="left:'+x+'%"></i>'});return '<div class="eph-tl-gridc"><div class="eph-tl-grid">'+g+'</div></div>'}
var favCardG=favCard;favCard=function(r){var h=favCardG(r);if((S.pinv||"plain")!=="timeline"||!h)return h;var t0=h.indexOf('<div class="eph-tl');if(t0<0)return h;var Z=tlZ(r);
  var ax=h.indexOf('<div class="eph-tl-axis">',t0);if(ax<0)return h;var ae=blockEnd(h,ax);return h.slice(0,ae)+tlGrid(tlZW(),Z[0],Z[1])+h.slice(ae)};
var tlZoomApplyG=tlZoomApply;tlZoomApply=function(wrap,a,b,W){tlZoomApplyG(wrap,a,b,W);var g=wrap.querySelector(".eph-tl-gridc");if(g){window.TLWIN=W===1440?null:W;g.outerHTML=tlGrid(W,a,b);window.TLWIN=null}};
/* 09.12 review: the "Pinned for all devices with profile …" note sits under the section title */
var favCardSub=favCard;favCard=function(r){var h=favCardSub(r);if(!h)return h;
  return h.replace(/(<div class="epd-sech eph-pinh">)(<span>[^<]*<\/span>)(<span class="eph-favnote2"[^>]*>[^<]*<\/span>)/,'$1<span class="eph-pinttl">$2$3</span>')};
/* 09.12 review: a Refresh button next to the period switch — reloads the rows (spinner, then the data) */
var favCardRf=favCard;favCard=function(r){var h=favCardRf(r);if(!h||h.indexOf('<div class="tb-toggle-header eph-tlw"')<0)return h;
  var rf='<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-tlrf" title="Refresh">'+mi("refresh")+'</button>',i=h.indexOf('<div class="tb-toggle-header eph-tlw"'),e=blockEnd(h,i);return h.slice(0,e)+rf+h.slice(e)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-tlrf");if(!b)return;ev.preventDefault();ev.stopPropagation();var w=b.closest(".eph-pinwrap");if(w)tlLoad(w)},true);
/* 09.12 review: "Generate dashboard with AI" sits in the title row of the panel (before ⋮), not in a row of its own above Details */
var AIBTN_RE=/<button[^>]*data-act="Generate dashboard with AI"[^>]*>[\s\S]*?<\/button>/;
var overviewHAI=overviewH;overviewH=function(r){var h=overviewHAI(r);if(S.screen==="page"||!AIBTN_RE.test(h))return h;window.__aiHead=1;return h.replace(AIBTN_RE,"")};
var headHAI=headH;headH=function(r,page){var h=headHAI(r,page);if(!h||page||S.screen==="page"||!AOV()||h.indexOf('data-act="Generate dashboard with AI"')>=0)return h;
  return h.replace('<div class="epd-acts">','<div class="epd-acts">'+hActBtn("Generate dashboard with AI").replace('epe-btn"','epe-btn eph-headai"'))};
/* 09.12 review: the key chart dialog uses the Edge widget — the Edge time-window switch (tb-toggle-header, 1h · 6h · 24h · 7d) and the Edge line chart
   (left value axis on a nice scale, #e0e0e0 grid, time ticks, 2.5 px line with a soft shadow; hover: red line, a dot on the series, the dark tooltip) */
var KTW=["1h","6h","24h","7d"],KSPAN={"1h":60,"6h":360,"24h":1440,"7d":10080},KN={"1h":60,"6h":72,"24h":96,"7d":84};
function ktwOf(tw){tw=String(tw||"24h").replace(/\s/g,"");return KSPAN[tw]?tw:"24h"}
function kNice(v){if(!v)return 1;var e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;return (f<=1?1:f<=2?2:f<=5?5:10)*e}
kChart=function(k,tw){tw=ktwOf(tw);var r=rec(),act=r.st!==0,span=KSPAN[tw],N=KN[tw],W=720,H=260,R=8,T=12,MB=30,h0=0,i;for(i=0;i<k.length;i++)h0=(h0*31+k.charCodeAt(i))%9973;
  var raw=String((telOf(r).filter(function(x){return x[0]===k})[0]||[k,"0"])[1]),base=parseFloat(raw.replace(/,/g,""))||0,unit=raw.replace(/^-?[\d.,]+\s*/,"")||(KEYUNIT[k]||""),dec=/\./.test(raw)?(raw.split(".")[1]||"").replace(/\D.*/,"").length:0;
  var amp=Math.max(Math.abs(base)*.12,1),stopF=act?1:(span>4260?(span-4260)/span:0),vals=[];
  for(i=0;i<N;i++){var f=i/(N-1);vals.push(f<=stopF+1e-9&&stopF>0?+(base+amp*(Math.sin(f*span/240+h0)*.7+Math.sin(f*span/57+h0*2)*.3-(Math.sin(span/240+h0)*.7+Math.sin(span/57+h0*2)*.3)*(act?1:0))).toFixed(dec):null)}
  var ok=vals.filter(function(v){return v!=null}),mn=Math.min.apply(null,ok.concat([0])),mxv=Math.max.apply(null,ok.concat([1])),top=kNice(mxv*1.1),bot=mn<0?-kNice(-mn*1.1):0;
  var fmt=function(v){return (Math.abs(v)>=1000?Math.round(v).toLocaleString("en-US"):String(+v.toFixed(2)))};
  var L=Math.max(30,12+Math.max(fmt(top).length,fmt(bot).length)*7),x=function(j){return L+j/(N-1)*(W-L-R)},y=function(v){return T+(1-(v-bot)/(top-bot))*(H-T-MB)};
  var ax='font-family="Roboto" font-size="12" fill="rgba(0,0,0,.6)"',GC="#e0e0e0",g="";
  [0,.25,.5,.75,1].forEach(function(q){var v=bot+(top-bot)*q;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'" stroke="'+GC+'"/><text x="'+(L-6)+'" y="'+(y(v)+4).toFixed(1)+'" text-anchor="end" '+ax+'>'+fmt(v)+'</text>'});
  var NT=6,t="",lbl=[];for(i=0;i<=NT;i++){var d=tAt(i/NT,span),xx=L+i/NT*(W-L-R),lab=span>=10080?d.toLocaleString("en-US",{month:"short",day:"numeric"}):String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
    t+='<line x1="'+xx.toFixed(1)+'" x2="'+xx.toFixed(1)+'" y1="'+y(top).toFixed(1)+'" y2="'+(y(bot)+5).toFixed(1)+'" stroke="'+GC+'"/><text x="'+xx.toFixed(1)+'" y="'+(y(bot)+20).toFixed(1)+'" text-anchor="'+(i===0?'start':i===NT?'end':'middle')+'" '+ax+'>'+lab+'</text>'}
  var line="",seg=[];vals.forEach(function(v,j){if(v==null){if(seg.length>1)line+='<polyline points="'+seg.join(" ")+'" fill="none" stroke="#00695c" stroke-width="2.5" stroke-linejoin="round"/>';seg=[];return}seg.push(x(j).toFixed(1)+","+y(v).toFixed(1))});
  if(seg.length>1)line+='<polyline points="'+seg.join(" ")+'" fill="none" stroke="#00695c" stroke-width="2.5" stroke-linejoin="round"/>';
  if(!ok.length)line='<text x="'+((L+W-R)/2)+'" y="'+((T+y(bot))/2)+'" text-anchor="middle" '+ax+'>No data: the device is inactive</text>';
  var times=vals.map(function(v,j){var d=tAt(j/(N-1),span);return (span>1440?d.toLocaleString("en-US",{month:"short",day:"numeric"})+", ":"")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")});
  var cfg={x0:L,x1:W-R,W:W,yt:y(top),yb:y(bot),k:k,u:unit,v:vals,y:vals.map(function(v){return v==null?null:+y(v).toFixed(1)}),t:times};
  return '<div class="eph-kcwrap" data-kc="'+q(JSON.stringify(cfg))+'"><svg viewBox="0 0 '+W+' '+H+'" class="eph-kchart-svg eg-chart eg-one">'+g+t+line+'<g class="eph-kchv"></g></svg></div>'};
dlgKChart=function(k,tw){tw=ktwOf(tw);var r=rec(),v=(telOf(r).filter(function(x){return x[0]===k})[0]||[k,"—"])[1];
  var tg='<div class="tb-toggle-header" data-seg>'+KTW.map(function(w){return '<span class="tb-toggle'+(w===tw?' checked':'')+'" data-ktw="'+w+'">'+w+'</span>'}).join("")+'</div>';
  dlgOpen(k,'<div class="eph-kchead"><span class="v">'+(withUnit(r,k,v)||v)+'</span><span class="eph-dim">'+(r.st!==0?'Updated 2 min ago':'Last value 3 d ago')+'</span><span class="flex-1"></span>'+tg+'</div>'+kChart(k,tw),
    '<span class="flex-1"></span>'+dlgBtn("Close","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="close">'+mi("dashboard")+'<span class="mdc-button__label">Add to dashboard</span></button>',"ep-dlg-conn ep-dlg-kchart");$(".ep-dlg").setAttribute("data-k",k)};
document.addEventListener("click",function(ev){var s=ev.target.closest&&ev.target.closest(".ep-dlg [data-ktw]");if(!s)return;ev.stopPropagation();ev.preventDefault();dlgKChart($(".ep-dlg").getAttribute("data-k"),s.getAttribute("data-ktw"))},true);
document.addEventListener("mousemove",function(ev){var w=ev.target.closest&&ev.target.closest(".eph-kcwrap");$$(".eph-kcwrap .eph-kctip").forEach(function(t){if(!w||!w.contains(t))t.remove()});$$(".eph-kcwrap .eph-kchv").forEach(function(gg){if(!w||!w.contains(gg))gg.innerHTML=""});if(!w)return;
  var d=JSON.parse(w.getAttribute("data-kc")),sv=w.querySelector("svg"),r=sv.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width*d.W,N=d.v.length,j=Math.round((px-d.x0)/(d.x1-d.x0)*(N-1)),gg=w.querySelector(".eph-kchv"),tip=w.querySelector(".eph-kctip");
  if(j<0||j>N-1){gg.innerHTML="";if(tip)tip.remove();return}var X=d.x0+j/(N-1)*(d.x1-d.x0),v=d.v[j];
  gg.innerHTML='<line x1="'+X+'" x2="'+X+'" y1="'+d.yt+'" y2="'+d.yb+'" stroke="#c62828" stroke-width="1.5"/>'+(v==null?'':'<circle cx="'+X+'" cy="'+d.y[j]+'" r="7" fill="#00695c" fill-opacity=".7"/>');
  if(!tip){tip=document.createElement("div");tip.className="eph-kctip";w.appendChild(tip)}
  tip.innerHTML='<div class="tt">'+d.t[j]+'</div>'+(v==null?'<div>No data</div>':'<div><i></i>'+d.k+':<b>'+v.toLocaleString("en-US")+(d.u?(/^[°%]/.test(d.u)?"":" ")+d.u:"")+'</b></div>');
  var left=X/d.W*r.width+12;if(left+tip.offsetWidth>r.width)left=X/d.W*r.width-12-tip.offsetWidth;tip.style.left=left+"px";tip.style.top=Math.max(0,(ev.clientY-r.top)-tip.offsetHeight/2)+"px"});
/* 09.12 review: page background and card stroke as in the reference — #f7f8fa behind the cards, #e0e0e0 around them */
/* 09.12 review: the Attributes scope is a switch (Edge tb-toggle-header): Server · Client · Shared — devices have all three scopes */
var ASCOPE={Server:null,Client:function(r){return [["firmwareVersion",r.fw?r.fw.replace(/^.* /,""):"1.4.2",4320],["model",(r.n||"").split(" ")[0]||"Device",12000],["ipAddress","10.0.4.17",60]]},
  Shared:function(r){return [["targetFwVersion","1.5.0",1440],["reportingInterval","60",9000]]}};
var tabDemoSc=tabDemo;tabDemo=function(name,r){if(name.toLowerCase()!=="attributes"||S.ent!=="device")return tabDemoSc(name,r);var sc=ASCOPE[S.ascope]!==undefined?S.ascope:"Server",keep=attrsOf,h;
  if(ASCOPE[sc]){attrsOf=function(){return ASCOPE[sc](r)}}try{h=tabDemoSc(name,r)}finally{attrsOf=keep}
  var tg='<div class="tb-toggle-header eph-ascope" data-seg>'+Object.keys(ASCOPE).map(function(k){return '<span class="tb-toggle'+(k===sc?' checked':'')+'" data-ascope="'+k+'">'+k+'</span>'}).join("")+'</div>';
  return h.replace(/<label class="eg-tdsel">(?:(?!<\/label>)[\s\S])*?Attributes scope[\s\S]*?<\/label>/,tg)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-ascope]");if(!b)return;ev.preventDefault();ev.stopPropagation();S.ascope=b.getAttribute("data-ascope");save();show()},true);
/* 09.12 review: alarm severities as in the platform — five levels: Critical, Major, Minor, Warning, Indeterminate (alarm.models.ts colours).
   The Alarms tab lists the same alarms as the Timeline; with stress-test data it is padded with alarms of all five levels */
ALSEV.indeterminate=["Indeterminate","rgba(0,0,0,.38)","rgba(0,0,0,.54)"];
function alarmRows(r,nm,tm,chip){var out=[],SEVS=["critical","major","minor","warning","indeterminate"],st=["Active Unacknowledged","Active Acknowledged","Cleared Unacknowledged","Cleared Acknowledged"];
  if(S.ent==="device"||S.ent==="asset")alarmsOf24(r).slice().reverse().forEach(function(x){out.push([tm(Math.round((1-x.a)*1440)),nm,x.n,chip(ALSEV[x.sev][0],x.sev),x.b==null?st[0]:st[3],"Unassigned"])});
  else{if(r.st===0)out.push([tm(720),nm,"Device inactive",chip("Warning","warning"),st[0],"Unassigned"])}
  if(S.data==="stress"){var T=["High temperature","Device inactive","High CO2","No data received","Low battery","Power overload","Sensor error","Low level","Door open too long","Firmware update failed"];
    for(var j=out.length;j<40;j++){var sv=SEVS[j%5];out.push([tm(60+j*97),nm,T[(j*3)%T.length],chip(ALSEV[sv][0],sv),st[(j*7)%4],j%3?"Unassigned":"Tenant admin"])}}
  return out}
/* touch: dragging a finger over the timeline scrubs it like the mouse does (the same handlers get a synthetic mousemove), lifting it returns to "now" */
document.addEventListener("touchmove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl||!ev.touches.length)return;var t=ev.touches[0],el=document.elementFromPoint(t.clientX,t.clientY)||tl;
  el.dispatchEvent(new MouseEvent("mousemove",{clientX:t.clientX,clientY:t.clientY,bubbles:true}))},{passive:true});
document.addEventListener("touchend",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl)tl.dispatchEvent(new MouseEvent("mouseout",{bubbles:true,relatedTarget:null}))},{passive:true});
/* 09.12 review: the entity icon on a tinted square in front of the title (device → devices_other, as in the platform's menu) */
var ENTICON={device:"devices_other",asset:"domain",edge:"router",customer:"supervisor_account",user:"account_circle",entityView:"view_quilt",dashboard:"dashboards"};
var headHIC=headH;headH=function(r,page){var h=headHIC(r,page);if(!h)return h;var ic=ENTICON[S.ent]||"widgets";
  return h.replace('<div class="epd-titles">','<span class="eph-entic">'+mi(ic)+'</span><div class="epd-titles">')};
/* 09.12 review: group headers are back (Telemetry · Alarms · Attributes), each with "View all" to its full table (tab) */
var favCardSH=favCard;favCard=function(r){var h=favCardSH(r);if(!h||h.indexOf("eph-tl-sub")<0)return h;var tab={Telemetry:"Latest telemetry",Alarms:"Alarms",Attributes:"Attributes"};
  return h.replace(/<div class="eph-tl-sub">(Telemetry|Alarms|Attributes)<\/div>/g,function(m,t){return '<div class="eph-tl-sub"><span>'+t+'</span><button class="mdc-button epd-edit eph-subla" data-gtab="'+tab[t]+'"><span class="mdc-button__label">View all</span>'+mi("chevron_right")+'</button></div>'})};
/* 09.12 review: in the narrow layout each plot gets its own vertical grid lines (the shared grid would cross the names) — same positions, inside
   the zoomed plot, so they follow the zoom */
function tlLGrid(W,a,b){var g="";tlTicks(W,a,b).replace(/<span style="left:([\d.]+)%">/g,function(m,x){g+='<i style="left:'+x+'%"></i>'});return '<div class="eph-tl-lgrid">'+g+'</div>'}
var favCardLG=favCard;favCard=function(r){var h=favCardLG(r);if((S.pinv||"plain")!=="timeline"||!h||h.indexOf('eph-tl-zc')<0)return h;var Z=tlZ(r),lg=tlLGrid(tlZW(),Z[0],Z[1]);
  return h.replace(/(<div class="eph-tl-lane[^"]*"[^>]*>(?:(?!<div class="eph-tl-lane)[\s\S])*?<div class="eph-tl-zc"><div class="pl">)/g,'$1'+lg)};
var tlZoomApplyLG=tlZoomApply;tlZoomApply=function(wrap,a,b,W){tlZoomApplyLG(wrap,a,b,W);window.TLWIN=W===1440?null:W;var lg=tlLGrid(W,a,b);window.TLWIN=null;wrap.querySelectorAll(".eph-tl-lgrid").forEach(function(x){x.outerHTML=lg})};
/* 09.12 review: narrow layout — the shared grey "no connection" column is hidden (it would cross the names), so each telemetry plot gets its own
   grey bands at the same times */
var favCardLO=favCard;favCard=function(r){var h=favCardLO(r);if(!h)return h;var m=h.match(/<div class="eph-tl-offs">((?:<u style="[^"]*"><\/u>)*)<\/div>/);if(!m||!m[1])return h;
  var lo='<div class="eph-tl-loff">'+m[1]+'</div>';return h.replace(/(<div class="eph-tl-lane" data-pts="[^"]*"[^>]*>(?:(?!<div class="eph-tl-lane)[\s\S])*?<div class="eph-tl-zc"><div class="pl">)/g,'$1'+lo)};
/* 09.12 review: in the Details edit mode the switches (Is gateway…) are enabled and toggle like the other fields */
var overviewHSW=overviewH;overviewH=function(r){var h=overviewHSW(r),f=h.indexOf('<div class="epd-sfoot">');if(f<0)return h;
  var s=Math.max(h.lastIndexOf('<div class="epd-sec"',f),h.lastIndexOf('<div class="epd-sec ',f));if(s<0)return h;var e=blockEnd(h,s),sec=h.slice(s,e);
  sec=sec.replace(/ep-switch dis/g,"ep-switch").replace(/ mat-disabled/g,"").replace(/ mdc-switch--disabled/g,"").replace(/(role="switch" type="button" aria-checked="(?:true|false)") disabled/g,"$1");
  if(!/^<div class="epd-sec[^"]*\bediting\b/.test(sec))sec=sec.replace(/^<div class="epd-sec/,'<div class="epd-sec editing');
  return h.slice(0,s)+sec+h.slice(e)};
/* 09.12 review: Check connectivity and Credentials move into a ⋮ menu next to Refresh; Refresh and ⋮ are the platform's 40 px icon buttons */
var menuItemsTL=menuItems;menuItems=function(k){if(k==="tlActs")return [{t:"Check connectivity",ic:"network_check"}]; /* 14.12 review: Credentials moved to Details */return menuItemsTL(k)};
var favCardMN=favCard;favCard=function(r){var h=favCardMN(r);if(!h||h.indexOf('<span class="eph-cacts">')<0||h.indexOf("eph-tlrf")<0)return h;
  var i=h.indexOf('<span class="eph-cacts">'),e=h.indexOf('</span>',h.indexOf('</button>',h.lastIndexOf('<button',h.indexOf('</span>',i+30)))),cs=h.indexOf('<span class="eph-cacts">');
  /* drop the actions span (it holds only buttons) */
  var depth=0,j=cs,end=-1,re=/<\/?span\b[^>]*>/g,m;re.lastIndex=cs;while((m=re.exec(h))){if(m[0][1]!=="/")depth++;else{depth--;if(depth===0){end=m.index+m[0].length;break}}}
  if(end<0)return h;h=h.slice(0,cs)+h.slice(end);
  var more='<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-tlmore" title="More" data-menu="tlActs">'+mi("more_vert")+'</button>';
  var rb=h.indexOf('eph-tlrf"'),after=rb>=0?h.indexOf('</button>',rb)+9:blockEnd(h,h.indexOf('<div class="tb-toggle-header eph-tlw"'));return h.slice(0,after)+more+h.slice(after)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b||S.ent!=="device")return;var lab=(b.querySelector(".mat-mdc-menu-item-text")||b.querySelector("span")||b).textContent.trim();
  var f=lab==="Credentials"?DLGMAP["manage credentials"]:lab==="Check connectivity"?DLGMAP["check connectivity"]:null;if(!f)return;ev.stopPropagation();ev.preventDefault();closeMenu();f(rec())},true);
/* 09.12 review: icons in front of Last activity (sensors) and Last telemetry (timeline — the same icon as the telemetry rows) */
var headHLA=headH;headH=function(r,page){var h=headHLA(r,page);if(!h)return h;
  return h.replace(/<span>Last activity /,'<span>'+mi("sensors").replace('class="','class="eph-hic ')+'Last activity ').replace(/<span>Last telemetry /,'<span>'+mi("timeline").replace('class="','class="eph-hic ')+'Last telemetry ')};
/* 09.12 review: Label (and Description, when there is one) sit under the entity name in the header instead of rows in Details.
   Demo descriptions for some device kinds, so both cases are visible */
var DEMODESC={air:"Indoor air quality: CO2, temperature and humidity",gw:"LoRaWAN gateway for the warehouse sensors",tank:"Water tank level sensor"};
function entDesc(r){return r.desc||(S.ent==="device"?DEMODESC[r.kind]||"":"")}
var headHLB=headH;headH=function(r,page){var h=headHLB(r,page);if(!h)return h;var lb=r.lbl||"",ds=entDesc(r);if(!lb&&!ds)return h;
  var sub='<span class="eph-hsub">'+(lb?'<span class="lb" title="Label">'+lb+'</span>':'')+(lb&&ds?'<span class="sep">·</span>':'')+(ds?'<span class="ds" title="Description">'+ds+'</span>':'')+'</span>';
  return h.replace('<span class="epd-sub">',sub+'<span class="epd-sub">')};
var overviewHLB=overviewH;overviewH=function(r){var h=overviewHLB(r);if(h.indexOf('<div class="epd-sfoot">')>=0)return h;
  return h.replace(/<div class="epd-row[^"]*"><span class="epd-k">(?:Label|Description)<\/span><span class="epd-v">[^<]*<\/span><\/div>/g,"")};
/* 09.12 review: Last activity / Last telemetry move from the panel header to under the "Connection & data" title (Timeline variant, devices);
   no "·" between them */
function healthOf(r){var m=headHFull(r).match(/<span class="eph-health">[\s\S]*?<\/span><\/span>(?=<\/span>|<)/);return m?m[0].replace(/<span class="sep">·<\/span>/g,""):""}
var headHFull=headH;headH=function(r,page){var h=headHFull(r,page);if(!h)return h;h=h.replace(/(<span class="eph-health">[\s\S]*?)<span class="sep">·<\/span>/,"$1");
  if((S.pinv||"plain")==="timeline"&&S.ent==="device")h=h.replace(/<span class="epd-sub"><span class="eph-health">[\s\S]*?<\/span><\/span><\/span>/,"");return h};
var favCardHL=favCard;favCard=function(r){var h=favCardHL(r);if(!h||(S.pinv||"plain")!=="timeline"||S.ent!=="device")return h;var hl=healthOf(r);if(!hl)return h;
  return h.replace(/(<span class="eph-pinttl"><span>[^<]*<\/span>)/,'$1'+hl.replace('class="eph-health"','class="eph-health eph-cdhealth"'))};
/* 09.12 review: shorter AI button in the panel header — spark icon + "AI dashboard" (the full name stays in the tooltip) */
var headHAIS=headH;headH=function(r,page){var h=headHAIS(r,page);if(!h)return h;
  return h.replace(/(<button[^>]*eph-headai[^>]*>)<span class="mdc-button__label">[^<]*<\/span>/,'$1'+icon("spark")+'<span class="mdc-button__label">AI dashboard</span>')};
/* 09.12 review: a narrower value column (128 px) — compact distances on hover ("−1h 8m"), alarms show the start time without "started" */
minTxt=function(m){m=Math.round(m);if(m<60)return m+"m";if(m<1440){var h=Math.floor(m/60),mm=m%60;return h+"h"+(mm?" "+mm+"m":"")}return Math.round(m/1440)+"d"};
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;tl.querySelectorAll(".eph-tl-alarms .r small .eph-at").forEach(function(s){s.textContent=s.textContent.replace(/^started /,"")})});
/* 09.12 review: "Generate dashboard with AI" leaves the title row — it is the first item of the header ⋮ menu (above Delete) */
var menuItemsAI=menuItems;menuItems=function(k){var it=menuItemsAI(k);if(k==="delH"&&S.ent==="device")return [{t:"Generate dashboard with AI",ic:"spark"},"-"].concat(it);return it};
var headHNoAI=headH;headH=function(r,page){var h=headHNoAI(r,page);return h?h.replace(/<button[^>]*eph-headai[^>]*>[\s\S]*?<\/button>/,""):h};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b||S.ent!=="device")return;var lab=(b.querySelector(".mat-mdc-menu-item-text")||b.querySelector("span")||b).textContent.trim();
  if(lab!=="Generate dashboard with AI")return;ev.stopPropagation();ev.preventDefault();closeMenu();DLGMAP["generate dashboard with ai"](rec())},true);
/* label and description: each on its own line, wrapping, never cut, no separator */
var headHLB2=headH;headH=function(r,page){var h=headHLB2(r,page);return h?h.replace(/(<span class="eph-hsub">[\s\S]*?)<span class="sep">·<\/span>/,"$1"):h};
/* 09.12 review: CO2 Display Lite 01 is the device shown by default when the Devices list opens */
(function(){try{var rows=ENT.device.rows||[];var i=-1;for(var j=0;j<rows.length;j++)if(rows[j].n==="CO2 Display Lite 01"){i=j;break}
  if(i>=0){window.DEFDEVROW=i;if(S.ent==="device"){S.row=i;try{show()}catch(e){}}}}catch(e){}})();
/* 09.12 review: A/B for Details text — values at 500 (default) or field names at 500 and values at 400 */
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-dtw-lbl",S.dtw==="lbl")}catch(e){}return x};try{show()}catch(e){}})();
/* 09.12 review: an Edit icon next to the label / description opens the Details edit mode below and focuses Label */
var headHED=headH;headH=function(r,page){var h=headHED(r,page);if(!h||h.indexOf('<span class="eph-hsub">')<0)return h;var i=h.indexOf('<span class="eph-hsub">'),d=0,re=/<\/?span\b[^>]*>/g,m;re.lastIndex=i;
  while((m=re.exec(h))){if(m[0][1]!=="/")d++;else{d--;if(!d){var e=m.index;return h.slice(0,e)+'<button class="mdc-icon-button mat-mdc-icon-button eph-hedit" title="Edit label and description">'+mi("edit")+'</button>'+h.slice(e)}}}return h};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-hedit");if(!b)return;ev.preventDefault();ev.stopPropagation();var root=b.closest("#egDrawer,#epPage")||document;
  var ed=root.querySelector('[data-dmode="edit"][data-j="0"]');if(ed)ed.click();
  setTimeout(function(){var inp=[].slice.call((b.closest("#egDrawer,#epPage")||document).querySelectorAll(".epd-row")).filter(function(r){return /^Label/.test((r.querySelector(".epd-k")||{}).textContent||"")})[0];
    inp=inp&&inp.querySelector("input");if(inp){inp.scrollIntoView({block:"center",behavior:"smooth"});inp.focus();inp.select&&inp.select()}},60)},true);
/* 09.12 review: Copy ID leaves the Details header — it is in the panel header ⋮ menu (after the AI item) */
var overviewHCID=overviewH;overviewH=function(r){var h=overviewHCID(r);return h.replace(/<button[^>]*data-copyid[^>]*>[\s\S]*?<\/button>/,"").replace(/<span class="eph-cacts"><\/span>/,"")};
var menuItemsCID=menuItems;menuItems=function(k){var it=menuItemsCID(k);if(k==="delH"){var i=it.indexOf("-");var c={t:"Copy "+E().name.toLowerCase()+" ID",ic:"content_copy"};if(i>=0)it=it.slice(0,i).concat([c]).concat(it.slice(i));else it=[c,"-"].concat(it)}return it};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b)return;var lab=(b.querySelector(".mat-mdc-menu-item-text")||b.querySelector("span")||b).textContent.trim();
  if(!/^Copy .* ID$/.test(lab))return;ev.stopPropagation();ev.preventDefault();closeMenu();var t=document.createElement("button");t.setAttribute("data-copyid","");t.style.display="none";document.body.appendChild(t);t.click();t.remove()},true);

/* 09.12 review: the full page header gets the same changes as the panel header — entity icon, filled Active chip, label + description
   (with Edit) under the name, no Last activity / Last telemetry (they sit under "Connection & data"); AI and Copy ID are in ⋮ */
var overviewHPG=overviewH;overviewH=function(r){var h=overviewHPG(r);if(S.screen!=="page")return h;return h.replace(/<button[^>]*data-act="Generate dashboard with AI"[^>]*>[\s\S]*?<\/button>/,"")};
var hTopBarPG=hTopBar;hTopBar=function(){hTopBarPG();try{if(V()!=="h"||S.screen!=="page")return;var r=rec(),st=$("#epTopH");if(!st)return;
  if((S.pinv||"plain")==="timeline"&&S.ent==="device"){var hl=st.querySelector(".eph-health");if(hl)hl.remove()}
  var bc=st.parentNode.querySelector(".tb-breadcrumb");if(bc&&!bc.parentNode.querySelector(".eph-entic")){var ic=document.createElement("span");ic.className="eph-entic eph-pentic";ic.innerHTML=mi(ENTICON[S.ent]||"widgets");bc.parentNode.insertBefore(ic,bc)}
  if(bc&&!bc.querySelector(".eph-hsub")){var lb=r.lbl||"",ds=entDesc(r);if(lb||ds){var d=document.createElement("span");d.className="eph-hsub eph-psub";
    d.innerHTML=(lb?'<span class="lb" title="Label">'+lb+'</span>':'')+(ds?'<span class="ds" title="Description">'+ds+'</span>':'')+'<button class="mdc-icon-button mat-mdc-icon-button eph-hedit" title="Edit label and description">'+mi("edit")+'</button>';bc.appendChild(d)}}}catch(e){}};
/* the status chip sits right after the name, as in the panel */
var hTopBarST=hTopBar;hTopBar=function(){hTopBarST();try{if(V()!=="h"||S.screen!=="page")return;var st=$("#epTopH .status"),cur=$(".tb-main-toolbar #egTitle .cur");if(st&&cur&&st.parentNode!==cur)cur.appendChild(st)}catch(e){}};

/* 09.12 review: the older the value at the cursor, the redder its distance pill (log scale: ≤5 min neutral grey → ≥4 h red) */
function dtTone(d){var t=Math.max(0,Math.min(1,Math.log(Math.max(d,1)/5)/Math.log(240/5))),mix=function(a,b){return Math.round(a+(b-a)*t)};
  return "background:rgba("+mix(0,229)+","+mix(0,72)+","+mix(0,77)+","+(0.05+0.13*t).toFixed(3)+");color:rgb("+mix(110,198)+","+mix(110,40)+","+mix(110,40)+")"}
/* 09.12 review: loading — the telemetry rows finish together and the grey "no connection" area fades in with their points (same moment, same fade) */
tlLoad=function(root){root=root||document;var dT=250+Math.round(Math.random()*450);
  root.querySelectorAll(".eph-tl-offs").forEach(function(o){o.style.transition="none";o.style.opacity=0;setTimeout(function(){o.style.transition="opacity .45s ease-out";o.style.opacity=""},dT)});
  root.querySelectorAll(".eph-tl .eph-tl-lane .pl").forEach(function(pl){if(!pl.offsetParent)return;var tel=!!pl.closest(".eph-tl-lane[data-pts]");pl.classList.add("ep-wl","eph-tl-wl");
    setTimeout(function(){pl.classList.remove("ep-wl","eph-tl-wl");if(!tel)return;[].forEach.call(pl.children,function(c){if(c.classList.contains("eph-tl-hov")||c.classList.contains("eph-tl-tip"))return;try{c.animate([{opacity:0},{opacity:1}],{duration:450,easing:"ease-out"})}catch(e){}})},
      tel?dT:150+Math.round(Math.random()*650))})};
/* 09.12 review: ⋮ on each pinned row — telemetry: Show history, Copy value, Open in Latest telemetry, Unpin; attributes: Copy value,
   Open in Attributes, Unpin */
var favCardRM=favCard;favCard=function(r){var h=favCardRM(r);if(!h||(S.pinv||"plain")!=="timeline")return h;
  return h.replace(/(<div class="eph-tl-lane( eph-tl-attr)?"[^>]*>[\s\S]*?<span class="l" title="([^"]*)">[\s\S]*?)<span class="r">([\s\S]*?)<\/span>(<\/div>)/g,function(m,pre,attr,k,inner,end){
    if(/<div class="eph-tl-lane/.test(inner))return m;
    return pre+'<span class="r"><span class="rv">'+inner+'</span><button class="mdc-icon-button mat-mdc-icon-button eph-rowmore" title="More" data-menu="tlRow" data-key="'+k+'" data-kind="'+(attr?"a":"t")+'">'+mi("more_vert")+'</button></span>'+end})};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-menu="tlRow"]');if(b)window.__tlRow={k:b.getAttribute("data-key"),kind:b.getAttribute("data-kind"),lane:b.closest(".eph-tl-lane")}},true);
var menuItemsRM=menuItems;menuItems=function(k){if(k!=="tlRow")return menuItemsRM(k);var t=(window.__tlRow||{}).kind==="t";
  return (t?[{t:"Show history",ic:"show_chart"}]:[]).concat([{t:"Copy value",ic:"content_copy"}]).concat(t?[]:[{t:"Open in Attributes",ic:"open_in_new"}]).concat(["-",{t:"Unpin from Overview",ic:"star_border"}])};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");var R=window.__tlRow;if(!b||!R)return;var lab=(b.querySelector(".mat-mdc-menu-item-text")||b.querySelector("span")||b).textContent.trim();
  var known=["Show history","Copy value","Open in Latest telemetry","Open in Attributes","Unpin from Overview"];if(known.indexOf(lab)<0)return;ev.stopPropagation();ev.preventDefault();closeMenu();var r=rec();
  if(lab==="Show history"){dlgKChart(R.k);return}
  if(lab==="Copy value"){var v=(R.lane&&R.lane.querySelector(".rv b")||{}).textContent||"";try{navigator.clipboard&&navigator.clipboard.writeText(v)}catch(e){}dlgToast("Value copied: "+v);return}
  if(/^Open in /.test(lab)){S.gtab=lab.replace("Open in ","");S.sub="";save();show();return}
  if(lab==="Unpin from Overview"){var f=favOf(r),n={t:f.t.slice(),a:f.a.slice()},arr=R.kind==="t"?n.t:n.a,i=arr.indexOf(R.k);if(i>=0)arr.splice(i,1);S.fav=S.fav||{};S.fav[favKey(r)]=n;save();
    var w=R.lane&&R.lane.closest(".eph-pinwrap"),tmp=document.createElement("div");tmp.innerHTML=favCard(r);var nw=tmp.querySelector(".eph-pinwrap");if(w&&nw)w.replaceWith(nw);else show();dlgToast(R.k+" unpinned from the Overview")}},true);
["pointerdown","mousedown"].forEach(function(t){document.addEventListener(t,function(ev){var b=ev.target.closest&&ev.target.closest('[data-menu="tlRow"]');if(b)window.__tlRow={k:b.getAttribute("data-key"),kind:b.getAttribute("data-kind"),lane:b.closest(".eph-tl-lane")}},true)});
/* 09.12 review: Unpin uses a crossed-out star (mdi:star-off-outline) */
var STAROFF='<mat-icon class="mat-icon notranslate mat-icon-no-color eph-staroff"><svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%" aria-hidden="true"><path d="M22.1 21.5L2.4 1.7L1.1 3L6.9 8.8L2 9.2L7.5 14L5.9 21L12.1 17.3L18.3 21L18 19.8L20.9 22.7L22.1 21.5M15.8 17.7L12 15.4L8.2 17.7L9.2 13.4L5.9 10.5L8.4 10.3L15.8 17.7M11.2 8L10 6.8L12 2L14.8 8.6L22 9.2L16.9 13.6L15.8 12.5L18.2 10.5L13.8 10.1L12.1 6.1L11.2 8Z"/></svg></mat-icon>';
var iconSO=icon;icon=function(n){return n==="star_off"?STAROFF:iconSO(n)};
var menuItemsSO=menuItems;menuItems=function(k){var it=menuItemsSO(k);if(k==="tlRow")it=it.map(function(x){return x&&x.t==="Unpin from Overview"?{t:x.t,ic:"star_off"}:x});return it};
/* with Flat/Cards hidden, the entity button follows the presets directly */
var preLayoutH=preLayout;preLayout=function(){preLayoutH();var pr=$(".pd .ep-preset:not(.ep-layseg)"),ls=$(".pd .ep-layseg"),eb=$(".pd .ep-entbtn");if(!pr||!eb)return;
  if(!ls||!ls.getBoundingClientRect().width){var r=pr.getBoundingClientRect();if(r.width)eb.style.setProperty("left",(r.right+8)+"px","important")}};
try{preLayout()}catch(e){}
/* 09.12 review: the Overview timeline on every entity with data.
   Asset: no connectivity, so no Connection row, no grey "no connection" columns and no connectivity actions; the section is "Data";
   assets can have their own alarms (asset profile alarm rules).
   Device / asset profile: the fleet timeline — how many devices are active over time (device profiles only), how many of them report
   each pinned key (the pins of the profile's devices), and per alarm rule how many devices have the alarm. Demo numbers. */
function isProfEnt(){return S.ent==="deviceProfile"||S.ent==="assetProfile"}
var scnOfA=scnOf;scnOf=function(r){if(S.ent==="asset"||isProfEnt())return 1;return scnOfA(r)};
function hN(s){var h=0;s=String(s||"");for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return h}
function assetAlarms(r){var h=(hN(r.n)+1)%3;
  if(h===0)return [{n:"High temperature",sev:"minor",a:.52,b:.61},{n:"High temperature",sev:"minor",a:.83,b:null}];
  if(h===1)return [{n:"Occupancy over limit",sev:"warning",a:.4,b:.47}];
  return []}
function fleetOf(r){var dev=S.ent==="deviceProfile",src=((dev?ENT.device:ENT.asset)||{}).rows||[],us=src.filter(function(x){return x.p===r.n});if(!us.length)us=src.slice(0,2);
  var M=Math.max(1,us.length*7+(S.row||0)),sh=us.length?us.filter(function(x){return x.st!==0}).length/us.length:1;
  return {dev:dev,M:M,p:dev?Math.max(.88,Math.min(.97,sh)):1,us:us,rep:us[0],h:hN(r.n)}}
/* counts at "m minutes ago" (absolute time, so 7 h / 24 h / 3 d agree) */
function fleetAct(F,m){if(!F.dev)return F.M;var d0=200+F.h%800,dip=m>=d0&&m<=d0+80?Math.max(1,Math.round(F.M*.12)):0;
  return Math.max(0,Math.min(F.M,Math.round(F.M*F.p+F.M*.018*Math.sin(m/1440*6.283+F.h)-F.M*.018*Math.sin(F.h)-dip)))}
function fleetRep(F,k,m){var hk=hN(k),a=fleetAct(F,m),miss=Math.round(F.M*(.012+.01*Math.sin(m/97+hk)));
  if(hk%3===0){var e0=260+hk%1100;if(m>=e0&&m<=e0+120)miss+=Math.round(a*.3)}
  if(/^target|setpoint|^door|Open$/i.test(k))miss+=Math.round(a*.15); /* on-change keys: not every device sends them in every slot */
  return Math.max(0,Math.min(a,a-miss))}
function fleetRules(){var i=S.row||0;return [["High temperature","critical"],["Low battery","warning"]].slice(0,(i+1)%3)}
function fleetAl(F,j,m){var g=F.h%5;
  if(j===0){if(m<=140)return 2;if(m>=600+g*30&&m<=700+g*30)return 1+(m>640+g*30?2:0);if(m>=2200&&m<=2380)return 1;return 0}
  return m<=320?2:m>=1500&&m<=1700?0:1}
function fleetSlots(){var W=window.TLWIN||1440,N=W<=60?12:W<=360?24:W<=1440?48:84;return {W:W,N:N}}
function fleetFmt(F,v){return v+" / "+F.M}
/* a step line, the top of the plot = every device of the profile */
function fleetLane(cls,label,ic,sub,F,valAt,fmt,right){var T=fleetSlots(),V=[],i;for(i=0;i<T.N;i++)V.push(valAt((1-(i+1)/T.N)*T.W));
  var lo=0,hi=F.M;if(hi<=lo)hi=lo+1;
  var Y=function(v){return 4+(1-(v-lo)/(hi-lo))*20},seg=[],pts=[];
  V.forEach(function(v,i){var x0=i/T.N*100,x1=(i+1)/T.N*100;if(i&&V[i-1]!==v)seg.push(x0.toFixed(2)+","+Y(V[i-1]).toFixed(1));seg.push(x0.toFixed(2)+","+Y(v).toFixed(1));if(i===T.N-1)seg.push(x1.toFixed(2)+","+Y(v).toFixed(1));
    if(!i||V[i-1]!==v)pts.push((i/T.N).toFixed(5)+"~"+fmt(v)+"~"+x0.toFixed(2)+"~"+(Y(v)/28*100).toFixed(1))});
  return '<div class="eph-tl-lane eph-tl-fleet'+cls+'" data-pts="'+q(pts.join("|"))+'" data-fv="'+q(V.map(fmt).join("|"))+'" data-fs="'+q(right[1])+'"><span class="l" title="'+q(label)+'"><span class="lt"><span class="eph-tl-ic">'+ic+'</span>'+label+'</span>'+(sub||'')+'</span>'+
    '<div class="pl"><i class="eph-tl-hov"></i><span class="eph-tl-tip"></span><svg viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points="'+seg.join(" ")+'"/></svg></div><span class="r"><b>'+right[0]+'</b><small>'+right[1]+'</small></span></div>'}
var tlConnF=tlConn;tlConn=function(r){if(S.ent==="asset")return "";if(!isProfEnt())return tlConnF(r);if(S.ent!=="deviceProfile")return "";var F=fleetOf(r),f=function(m){return fleetAct(F,m)};
  return fleetLane(" eph-tl-fact","Active devices",mi("devices"),"",F,f,function(v){return fleetFmt(F,v)},[fleetFmt(F,f(0)),"active now"])};
var favOfF=favOf;favOf=function(r){if(!isProfEnt())return favOfF(r);var F=fleetOf(r);if(!F.rep)return {t:[],a:[]};var k0=S.ent;S.ent=F.dev?"device":"asset";try{var f=favOfF(F.rep);return {t:f.t.slice(),a:[]}}finally{S.ent=k0}};
var tlLaneF=tlLane;tlLane=function(r,k){if(!isProfEnt())return tlLaneF(r,k);var F=fleetOf(r),f=function(m){return fleetRep(F,k,m)};
  return fleetLane("",k,mi("timeline"),"",F,f,function(v){return fleetFmt(F,v)},[fleetFmt(F,f(0)),"reporting"])};
var tlAlarmF=tlAlarm;tlAlarm=function(r){if(!isProfEnt())return tlAlarmF(r);var F=fleetOf(r),T=fleetSlots(),out="";
  fleetRules().forEach(function(rule,j){var sv=ALSEV[rule[1]],V=[],i;for(i=0;i<T.N;i++)V.push(Math.min(F.M,fleetAl(F,j,(1-(i+1)/T.N)*T.W)));if(!V.some(function(v){return v>0}))return;
    var bars="",s=-1;V.concat([0]).forEach(function(v,i){if(v&&s<0)s=i;if(!v&&s>=0){bars+='<em class="eph-tl-al" style="left:'+(s/T.N*100).toFixed(2)+'%;width:'+((i-s)/T.N*100).toFixed(2)+'%;--c:'+sv[1]+'"></em>';s=-1}});
    var fmt=function(v){return v?v+(F.dev?" device":" asset")+(v>1?"s":""):"None"},now=V[T.N-1],pts=[];V.forEach(function(v,i){if(!i||V[i-1]!==v)pts.push((i/T.N).toFixed(5)+"~"+fmt(v)+"~"+(i/T.N*100).toFixed(2)+"~50")});
    out+='<div class="eph-tl-lane eph-tl-alarms eph-tl-fleet eph-tl-fal" data-pts="'+q(pts.join("|"))+'" data-fv="'+q(V.join("|"))+'" data-sv="'+sv[2]+'" data-fs="with the alarm"><span class="l" title="'+q(rule[0])+'"><span class="lt"><span class="eph-tl-ic">'+ICON_ALARM+'</span>'+rule[0]+'</span><small><span class="eg-tdchip eg-td-'+rule[1]+'">'+sv[0]+'</span></small></span>'+
      '<div class="pl"><i class="eph-tl-hov"></i><span class="eph-tl-tip"></span>'+bars+'</div><span class="r">'+(now?'<b class="al" style="--c:'+sv[2]+'">'+fmt(now)+'</b><small>active now</small>':'<b class="none">None</b><small>active now</small>')+'</span></div>'});
  return out?'<div class="eph-tl-sub">Alarms</div>'+out:""};
var favCardF=favCard;favCard=function(r){var h=favCardF(r);if(!h||(S.pinv||"plain")!=="timeline")return h;
  if(S.ent==="asset"){var i=h.indexOf('<div class="epd-sech eph-pinh">');if(i<0)return h;var e=blockEnd(h,i),hd=h.slice(i,e);
    hd=hd.replace('<span>Telemetry</span>','<span>Data</span>').replace(/<button class="mdc-button epd-edit"(?![^>]*eph-subla)[^>]*>[\s\S]*?<\/button>/,"");return h.slice(0,i)+hd+h.slice(e)}
  if(isProfEnt()){var i2=h.indexOf('<div class="epd-sech eph-pinh">');if(i2>=0){var e2=blockEnd(h,i2);h=h.slice(0,i2)+h.slice(i2,e2).replace(/<button class="mdc-button epd-edit"(?![^>]*eph-subla)[^>]*>[\s\S]*?<\/button>/,"")+h.slice(e2)}
    h=h.replace(/(<div class="epd-sech eph-pinh">[\s\S]*?<span>)Telemetry(<\/span>)/,'$1'+(S.ent==="deviceProfile"?"Device fleet":"Asset fleet")+'$2');h=h.replace(/(<div class="eph-tl-sub"><span>Telemetry<\/span>)<button[\s\S]*?<\/button>/,'$1').replace('data-gtab="Alarms"','data-gtab="Alarm rules"');
    if(!favOf(r).t.length)h=h.replace('<div class="eph-tl-sub"><span>Telemetry</span></div>','')}
  return h};
/* profile Overview: the fleet timeline right before the list of its devices / assets */
var overviewHF=overviewH;overviewH=function(r){var h=overviewHF(r);if(!isProfEnt()||(S.pinv||"plain")!=="timeline")return h;var fc=favCard(r);if(!fc)return h;
  var at=h.search(/<div class="epd-sec eph-(card|row)[^"]*"><div class="epd-sech"><span>(Devices|Assets) with this profile<\/span>/);
  if(at>=0)return h.slice(0,at)+fc+h.slice(at);if(h.indexOf('<div class="eph-grid">')>=0)return h.replace('<div class="eph-grid">','<div class="eph-grid">'+fc);return h+fc};
/* hover on fleet rows: the count in that slot; the caption under it stays */
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;var pl=tl.querySelector(".eph-tl-lane .pl");if(!pl)return;
  var rc=pl.getBoundingClientRect(),f=tlF(tl,ev,(ev.clientX-rc.left)/rc.width);if(f<0||f>1)return;
  tl.querySelectorAll(".eph-tl-fleet").forEach(function(l){var V=(l.getAttribute("data-fv")||"").split("|"),i=Math.min(V.length-1,Math.floor(f*V.length)),b=l.querySelector(".r b"),sm=l.querySelector(".r small");if(!b)return;
    if(b.dataset.cv==null){b.dataset.cv=b.innerHTML;if(sm){sm.dataset.cv=sm.innerHTML;sm.dataset.cc=sm.className}}if(b.dataset.cc==null){b.dataset.cc=b.className;b.dataset.cs=b.style.cssText}l.classList.add("eph-tl-at");
    if(l.classList.contains("eph-tl-fal")){var n=+V[i];b.textContent=n?n+(S.ent==="assetProfile"?" asset":" device")+(n>1?"s":""):"None";b.className=n?"al":"none";if(n)b.style.setProperty("--c",l.getAttribute("data-sv"));else b.style.removeProperty("--c")}
    else b.textContent=V[i];
    if(sm){sm.textContent=l.getAttribute("data-fs")||"";sm.className=""}})});
/* 09.12 review: the related devices (asset) and the devices / assets of a profile move into the timeline — a row per device with its connection
   over the period (green active, red inactive), hover says Active / Inactive at that moment; the separate list card goes away.
   Assets of an asset profile have no connection: their row shows when data arrived. */
function tlDevsOf(r){var D=(ENT.device||{}).rows||[],i=S.row||0;if(S.ent==="asset")return D.slice(i%3,i%3+3);if(isProfEnt())return fleetOf(r).us.slice(0,4);return []}
function tlDevLane(d){var k0=S.ent,g;S.ent="device";try{g=connSegs(d,"24 h")}finally{S.ent=k0}var on=d.st!==0,last=g[g.length-1],since="";
  if(!on){var dd=last&&tAt(last[0]);since=last&&last[0]>0?"since "+(dd.getDate()!==NOW.getDate()?dd.toLocaleString("en-US",{month:"short",day:"numeric"})+", ":"")+hhmm(last[0]):"whole period"}
  return '<div class="eph-tl-lane eph-tl-dev" data-segs="'+q(g.map(function(x){return x[0].toFixed(4)+"~"+x[1].toFixed(4)+"~"+(x[2]?1:0)}).join("|"))+'"><span class="l" title="'+q(d.n)+'"><span class="lt"><span class="eph-tl-ic">'+mi("devices")+'</span>'+d.n+'</span></span>'+
    '<div class="pl">'+g.map(function(x){return '<em class="'+(x[2]?'on':'off')+'" style="left:'+(x[0]*100).toFixed(2)+'%;width:'+((x[1]-x[0])*100).toFixed(2)+'%"></em>'}).join("")+'</div>'+
    '<span class="r"><b class="'+(on?'ok':'off')+'">'+(on?'Active':'Inactive')+'</b><small>'+since+'</small></span></div>'}
function tlAssetLane(a){var h=hN(a.n),W=window.TLWIN||1440,iv=[15,30,60][h%3],dots="",lastM=null,gap=h%2?[(200+h%500),(200+h%500)+150]:null;
  for(var m=W-(h%iv);m>=0;m-=iv){if(gap&&m>=gap[0]&&m<=gap[1])continue;var f=1-m/W;dots+='<i style="left:'+(f*100).toFixed(2)+'%;top:50%"></i>';lastM=m}
  var ago=lastM==null?"—":agoTxt(Math.max(1,Math.round(lastM+3+h%9)));
  return '<div class="eph-tl-lane eph-tl-dev eph-tl-adata"><span class="l" title="'+q(a.n)+'"><span class="lt"><span class="eph-tl-ic">'+mi("domain")+'</span>'+a.n+'</span></span><div class="pl">'+dots+'</div><span class="r"><b>Data</b><small>'+ago+'</small></span></div>'}
function tlDevs(r){var L=tlDevsOf(r);if(!L.length)return "";var assets=S.ent==="assetProfile",
    ttl=S.ent==="asset"?"Related devices":assets?"Assets with this profile":"Devices with this profile",
    btn=S.ent==="asset"?'<button class="mdc-button epd-edit eph-subla" data-gtab="Relations"><span class="mdc-button__label">View all</span>'+mi("chevron_right")+'</button>':'';
  return '<div class="eph-tl-sub"><span>'+ttl+'</span>'+btn+'</div>'+L.map(assets?tlAssetLane:tlDevLane).join("")}
var tlAlarmD=tlAlarm;tlAlarm=function(r){var h=tlAlarmD(r);if(S.ent==="asset"||isProfEnt())h+=tlDevs(r);return h};
function dropSec(h,t){var re=new RegExp('<div class="epd-sec eph-(card|row)[^"]*"><div class="epd-sech"><span>'+t+'<\\/span>'),i=h.search(re);if(i<0)return h;return h.slice(0,i)+h.slice(blockEnd(h,i))}
var overviewHD=overviewH;overviewH=function(r){var h=overviewHD(r);if((S.pinv||"plain")!=="timeline"||h.indexOf("eph-tl-dev")<0)return h;
  if(S.ent==="asset")return dropSec(h,"Related devices");if(isProfEnt())return dropSec(dropSec(dropSec(h,"(Devices|Assets) with this profile"),"Alarm rules"),"Recent changes"); /* 09.12 review: nothing under the timeline */return h};
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;var pl=tl.querySelector(".eph-tl-lane .pl");if(!pl)return;
  var rc=pl.getBoundingClientRect(),f=tlF(tl,ev,(ev.clientX-rc.left)/rc.width);if(f<0||f>1)return;
  tl.querySelectorAll(".eph-tl-dev[data-segs]").forEach(function(l){var b=l.querySelector(".r b"),sm=l.querySelector(".r small");if(!b)return;
    if(b.dataset.cv==null){b.dataset.cv=b.innerHTML;b.dataset.cc=b.className;if(sm){sm.dataset.cv=sm.innerHTML;sm.dataset.cc=sm.className}}
    var on=true;l.getAttribute("data-segs").split("|").forEach(function(x){var a=x.split("~");if(f>=+a[0]&&f<=+a[1])on=a[2]==="1"});
    l.classList.add("eph-tl-at");b.textContent=on?"Active":"Inactive";b.className=on?"ok":"off";if(sm){sm.textContent="";sm.className=""}})});
var tlRestoreD=tlRestore;tlRestore=function(tl){tl.querySelectorAll(".eph-tl-dev .r b,.eph-tl-fleet .r b").forEach(function(b){if(b.dataset.cc!=null){b.className=b.dataset.cc;delete b.dataset.cc}if(b.dataset.cs!=null){b.style.cssText=b.dataset.cs;delete b.dataset.cs}});tlRestoreD(tl)};
/* asset and profile Overviews always use the timeline — the A/B "pinned" variants are for the device page only */
function tlForce(fn){return function(){if(S.ent!=="asset"&&!isProfEnt())return fn.apply(this,arguments);var k=S.pinv;S.pinv="timeline";try{return fn.apply(this,arguments)}finally{S.pinv=k}}}
favCard=tlForce(favCard);overviewH=tlForce(overviewH);
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{if(S.gtab==="Overview"&&(S.ent==="asset"||isProfEnt())&&(S.pinv||"plain")!=="timeline")setTimeout(function(){tlLoad()},0)}catch(e){}return x}})();
/* 09.12 review: the row ⋮ moves into the name column (right edge of the name) */
var favCardML=favCard;favCard=function(r){var h=favCardML(r);if(!h||h.indexOf("eph-rowmore")<0)return h;
  return h.replace(/(<span class="l"[^>]*>(?:(?!<div class="eph-tl-lane)[\s\S])*?)(<\/span>)(<div class="(?:pl|eph-tl-zc)">)((?:(?!<div class="eph-tl-lane)[\s\S])*?<span class="r">)<span class="rv">([\s\S]*?)<\/span>(<button class="mdc-icon-button mat-mdc-icon-button eph-rowmore"[\s\S]*?<\/button>)<\/span>/g,
    function(m,l,lc,pl,mid,rv,btn){if(/<div class="eph-tl-lane/.test(mid))return m;return l+btn+lc+pl+mid+rv+'</span>'})};
/* 09.12 review: every group (Telemetry, Alarms, Related devices, Attributes…) collapses — click the group header; remembered per entity type */
function tlGroupsApply(root){(root||document).querySelectorAll(".eph-tl").forEach(function(tl){var col=false,S2=S.tlcol||{};
  tl.querySelectorAll(".eph-tl-sub,.eph-tl-lane").forEach(function(e){
    if(e.classList.contains("eph-tl-sub")){var nm=e.dataset.tlg||((e.querySelector("span")||{}).textContent||"").trim();e.dataset.tlg=nm;col=!!S2[S.ent+":"+nm];e.classList.toggle("col",col);
      if(!e.querySelector(".eph-subtg")){var s=e.querySelector("span");if(s){var gi=document.createElement("i");gi.className="eph-subic";gi.innerHTML=tlGroupIcon(nm);s.insertBefore(gi,s.firstChild);var b=document.createElement("i");b.className="eph-subtg";b.innerHTML=mi("expand_more");s.insertBefore(b,s.firstChild)}}
      e.setAttribute("title",col?"Expand":"Collapse");return}
    if(e.closest(".eph-tl-nav"))return;e.classList.toggle("eph-tl-hid",col)})})}
document.addEventListener("click",function(ev){var s=ev.target.closest&&ev.target.closest(".eph-tl-sub");if(!s||ev.target.closest("button"))return;ev.preventDefault();ev.stopPropagation();
  var k=S.ent+":"+(s.dataset.tlg||"");S.tlcol=S.tlcol||{};if(S.tlcol[k])delete S.tlcol[k];else S.tlcol[k]=1;save();tlGroupsApply(s.closest(".eph-tl").parentNode)},true);
epStep(function(){if(document.querySelector(".eph-tl-sub:not([data-tlg])"))tlGroupsApply()});
/* 09.12 review: the zoom strip gets a grey row title, like the other rows */
var favCardNL=favCard;favCard=function(r){var h=favCardNL(r);if(!h||h.indexOf("eph-tl-nav")<0)return h;return h.replace(/(<div class="eph-tl-nav"[^>]*>)<span class="l"><\/span>/,'$1<span class="l eph-navl">Time range</span>')};

/* 09.12 review: the row-type icon moves from every row into the group header (chevron · icon · name) */
function tlGroupIcon(n){return n==="Telemetry"?mi("timeline"):n==="Alarms"?ICON_ALARM:n==="Attributes"?ICON_ATTR:/^Assets/.test(n)?mi("domain"):/devices/i.test(n)?mi("devices"):""}
/* 09.12 review: a profile has no telemetry of its own — its timeline is only its devices (assets): a row each, no fleet counts.
   The section is "Devices with this profile" (no group header inside, nothing else to group) */
var favOfP=favOf;favOf=function(r){if(isProfEnt())return {t:[],a:[]};return favOfP(r)};
var tlConnP=tlConn;tlConn=function(r){if(isProfEnt())return "";return tlConnP(r)};
var tlAlarmP=tlAlarm;tlAlarm=function(r){if(!isProfEnt())return tlAlarmP(r);return tlDevs(r).replace(/^<div class="eph-tl-sub">[\s\S]*?<\/div>/,"")};
var tlDevsOfP=tlDevsOf;tlDevsOf=function(r){if(isProfEnt())return fleetOf(r).us.slice(0,8);return tlDevsOfP(r)};
var favCardP=favCard;favCard=function(r){var h=favCardP(r);if(!h||!isProfEnt())return h;
  return h.replace(/(<div class="epd-sech eph-pinh">[\s\S]*?<span>)(?:Device|Asset) fleet(<\/span>)/,'$1'+(S.ent==="deviceProfile"?"Devices":"Assets")+' with this profile$2')};
/* 09.12 review: profile Summary without the "Alarm rules" count */
var overviewHAR=overviewH;overviewH=function(r){var h=overviewHAR(r);if(!isProfEnt())return h;
  ['<div class="epd-row"><span class="epd-k">Alarm rules</span>','<div class="eph-stat"><span class="l">Alarm rules</span>'].forEach(function(m){var i=h.indexOf(m);if(i>=0)h=h.slice(0,i)+h.slice(blockEnd(h,i))});return h};
/* 09.12 review: Latest telemetry / Attributes rows — the star moves to the row actions (grey, before the ⋮); the ⋮ opens the other row actions */
var tabDemoRA=tabDemo;tabDemo=function(name,r){var h=tabDemoRA(name,r),T=String(name).toLowerCase();if(T!=="latest telemetry"&&T!=="attributes")return h;
  return h.replace(/<tr([^>]*)>([\s\S]*?)<\/tr>/g,function(m,attrs,inner){var st=inner.match(/<button class="mdc-icon-button mat-mdc-icon-button eph-star[\s\S]*?<\/button>/);if(!st)return m;
    var key=(st[0].match(/data-fav="([at])\|([^"]*)"/)||[]);inner=inner.replace(st[0],"");
    inner=inner.replace(/(<td class="eg-tdact"[^>]*>[\s\S]*?)(<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base mat-unthemed" title="More">|<button class="mdc-icon-button mat-mdc-icon-button[^"]*" title="More">)/,function(mm,pre,more){
      return pre+st[0]+more.replace('title="More"','title="More" data-menu="tblRow" data-key="'+q(key[2]||"")+'" data-kind="'+(key[1]||"t")+'"')});
    return '<tr'+attrs+'>'+inner.replace(/data-kchart="([^"]*)" title="[^"]*"/,'data-kchart="$1" title="Create widget"')+'</tr>'})};
["pointerdown","mousedown","click"].forEach(function(t){document.addEventListener(t,function(ev){var b=ev.target.closest&&ev.target.closest('[data-menu="tblRow"]');if(b)window.__tblRow={k:b.getAttribute("data-key"),kind:b.getAttribute("data-kind"),row:b.closest("tr")}},true)});
var menuItemsTR=menuItems;menuItems=function(k){if(k==="tblRow"){var t=(window.__tblRow||{}).kind!=="a";
    return [{t:"Create widget",ic:"show_chart"}].concat(t?[]:[{t:"Edit value",ic:"edit"}]).concat([{t:"Copy key",ic:"content_copy"},{t:"Copy value",ic:"content_copy"},"-",{t:t?"Delete time series":"Delete attribute",ic:"delete"}])}
  if(k==="wbundle")return WBUNDLES.map(function(b){return {t:b,ic:WBIC[b]}});return menuItemsTR(k)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b)return;var lab=(b.querySelector(".mat-mdc-menu-item-text")||b).textContent.trim().replace(/^(now_widgets|edit|content_copy|delete|show_chart|dashboard|speed)/,"");
  if(WBUNDLES.indexOf(lab)>=0&&$(".ep-dlg-wid")){ev.stopPropagation();ev.preventDefault();closeMenu();S.wbundle=lab;save();dlgKChart($(".ep-dlg").getAttribute("data-k"),$(".ep-dlg").getAttribute("data-tw"),0);return}
  var R=window.__tblRow,known=["Create widget","Edit value","Copy key","Copy value","Delete time series","Delete attribute"];if(!R||known.indexOf(lab)<0)return;ev.stopPropagation();ev.preventDefault();closeMenu();
  if(lab==="Create widget"){dlgKChart(R.k);return}
  if(lab==="Copy key"){dlgToast("Key copied: "+R.k);return}
  if(lab==="Copy value"){var td=R.row&&tdN(R.row,3);dlgToast("Value copied: "+(td?(td.dataset.raw||td.childNodes[0].textContent):""));return}
  if(/^Delete/.test(lab)){dlgOpen(lab+"?",'<div>Delete <b>'+R.k+'</b>'+(R.kind==="a"?"":" and all its history")+'? This cannot be undone.</div>',dlgBtn("Cancel","close")+dlgBtn("Delete","close",true),"ep-dlg-small");return}
  if(lab==="Edit value"){kvEditOpen(R)}},true);
/* 09.12 review: "Create widget" works as in the platform (attribute-table "widget mode"): first pick a widgets bundle, then flip through
   its widgets showing this key (prev / next), then Add to dashboard. The bundle is remembered, as the platform remembers the last one. */
var WBUNDLES=["Charts","Cards","Gauges"],WBIC={Charts:"show_chart",Cards:"dashboard",Gauges:"speed"},
    WLIST={Charts:["Time series chart","Bar chart","State chart"],Cards:["Value card","Simple card"],Gauges:["Radial gauge","Linear gauge"]};
function wNum(v){var n=parseFloat(String(v).replace(/,/g,""));return isNaN(n)?null:n}
function wBars(html){var yb=+((html.match(/&quot;yb&quot;:([\d.]+)/)||html.match(/"yb":([\d.]+)/)||[])[1]||190),out="";
  (html.match(/<polyline points="[^"]*"/g)||[]).forEach(function(pl){var P=pl.slice(18,-1).trim().split(/\s+/).map(function(x){return x.split(",").map(Number)}),step=Math.max(4,(P.length>1?(P[P.length-1][0]-P[0][0])/(P.length-1):8)*.7);
    P.forEach(function(p,i){if(i%2)return;out+='<rect x="'+(p[0]-step/2).toFixed(1)+'" y="'+p[1].toFixed(1)+'" width="'+step.toFixed(1)+'" height="'+Math.max(0,yb-p[1]).toFixed(1)+'" fill="#00695c" opacity=".8"/>'})});
  return html.replace(/<polyline[^>]*\/>/g,"").replace('<g class="eph-kchv"></g>',out+'<g class="eph-kchv"></g>').replace(/data-kc="[^"]*"/,'')}
function wState(k,r){var v=telValue(r,k),on=/^(true|false)$/i.test(String(v)),segs="";for(var i=0;i<12;i++){var o=Math.sin(i*1.7+k.length)>0;segs+='<i style="left:'+(i/12*100).toFixed(2)+'%;width:'+(100/12).toFixed(2)+'%;background:'+(o?'#00695c':'#cfd8dc')+'"></i>'}
  return '<div class="eph-wstate"><div class="bar">'+segs+'</div><div class="leg"><span><b style="background:#00695c"></b>'+(on?'true':'high')+'</span><span><b style="background:#cfd8dc"></b>'+(on?'false':'low')+'</span></div></div>'}
function wCard(k,r,simple){var v=telValue(r,k),u=withUnit(r,k,v)||v||"—";return simple?'<div class="eph-wcardv simple"><span class="k">'+k+'</span><span class="v">'+u+'</span></div>':
  '<div class="eph-wcardv"><span class="k">'+mi("timeline")+k+'</span><span class="v">'+u+'</span><span class="t">'+(r.st!==0?'Updated 2 min ago':'3 d ago')+'</span></div>'}
function wGauge(k,r,lin){var v=wNum(telValue(r,k)),u=keyUnit(r,k),mx=v==null?100:Math.pow(10,Math.ceil(Math.log10(Math.max(1,Math.abs(v)*1.4)))),f=v==null?0:Math.max(0,Math.min(1,v/mx));
  if(lin)return '<div class="eph-wlin"><div class="trk"><i style="width:'+(f*100).toFixed(1)+'%"></i></div><div class="sc"><span>0</span><span>'+mx+'</span></div><div class="v">'+(withUnit(r,k,telValue(r,k))||"—")+'</div></div>';
  var A=function(t){var a=Math.PI*(1-t);return (100+80*Math.cos(a)).toFixed(1)+","+(100-80*Math.sin(a)).toFixed(1)};
  return '<svg viewBox="0 0 200 120" class="eph-wgauge"><path d="M'+A(0)+' A80,80 0 0 1 '+A(1)+'" fill="none" stroke="#e0e0e0" stroke-width="14"/><path d="M'+A(0)+' A80,80 0 0 1 '+A(f)+'" fill="none" stroke="#00695c" stroke-width="14"/>'+
    '<text x="100" y="96" text-anchor="middle" font-size="22" font-weight="500" fill="rgba(0,0,0,.87)">'+(v==null?"—":v)+'</text><text x="100" y="114" text-anchor="middle" font-size="11" fill="rgba(0,0,0,.54)">'+u+'</text><text x="20" y="118" font-size="10" fill="rgba(0,0,0,.45)" text-anchor="middle">0</text><text x="180" y="118" font-size="10" fill="rgba(0,0,0,.45)" text-anchor="middle">'+mx+'</text></svg>'}
var dlgKChartW=dlgKChart;dlgKChart=function(k,tw,wi){tw=ktwOf(tw);var r=rec(),B=S.wbundle&&WLIST[S.wbundle]?S.wbundle:null,L=B?WLIST[B]:[],i=Math.max(0,Math.min(L.length-1,+(wi==null?($(".ep-dlg")&&$(".ep-dlg").getAttribute("data-wi"))||0:wi)||0)),w=L[i]||"";
  if(wi==null&&!(document.querySelector(".ep-dlg-wid")&&$(".ep-dlg").getAttribute("data-k")===k))i=0,w=L[0]||"";
  var chart=B==="Charts",tg=chart?'<div class="tb-toggle-header" data-seg>'+KTW.map(function(x){return '<span class="tb-toggle'+(x===tw?' checked':'')+'" data-ktw="'+x+'">'+x+'</span>'}).join("")+'</div>':'';
  var sel='<span class="eph-wbl">Widgets bundle</span><button class="mdc-button mdc-button--outlined eph-wbsel" data-menu="wbundle">'+(B?mi(WBIC[B]):'')+'<span class="mdc-button__label">'+(B||"Select widgets bundle")+'</span>'+mi("arrow_drop_down")+'</button>';
  var prev="";if(B){if(w==="Time series chart")prev=kChart(k,tw);else if(w==="Bar chart")prev=wBars(kChart(k,tw));else if(w==="State chart")prev=wState(k,r);else if(w==="Value card")prev=wCard(k,r);else if(w==="Simple card")prev=wCard(k,r,1);else if(w==="Radial gauge")prev=wGauge(k,r);else prev=wGauge(k,r,1)}
  var body='<div class="eph-wbar">'+sel+'<span class="flex-1"></span>'+tg+'</div>'+(B?'<div class="eph-wcar"><button class="mdc-icon-button mat-mdc-icon-button eph-wnav" data-wnav="-1" title="Previous widget"'+(i>0?'':' disabled')+'>'+mi("chevron_left")+'</button>'+
      '<div class="eph-wslide"><div class="eph-wtitle">'+w+'<span class="eph-dim"> · '+k+'</span></div><div class="eph-wprev">'+prev+'</div></div><button class="mdc-icon-button mat-mdc-icon-button eph-wnav" data-wnav="1" title="Next widget"'+(i<L.length-1?'':' disabled')+'>'+mi("chevron_right")+'</button></div>'+
      '<div class="eph-wdots">'+L.map(function(x,j){return '<i class="'+(j===i?'on':'')+'"></i>'}).join("")+'</div>':'<div class="eph-wempty">'+mi("show_chart")+'<span>Select widgets bundle</span><small>Choose a bundle to see '+k+' on its widgets</small></div>');
  dlgOpen("Create widget",body,'<span class="flex-1"></span>'+dlgBtn("Close","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="close"'+(B?'':' disabled')+'>'+mi("dashboard")+'<span class="mdc-button__label">Add to dashboard</span></button>',"ep-dlg-conn ep-dlg-kchart ep-dlg-wid");
  var d=$(".ep-dlg");d.setAttribute("data-k",k);d.setAttribute("data-tw",tw);d.setAttribute("data-wi",i)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-dlg-wid [data-wnav]");if(!b||b.disabled)return;ev.stopPropagation();ev.preventDefault();var d=$(".ep-dlg");dlgKChart(d.getAttribute("data-k"),d.getAttribute("data-tw"),+d.getAttribute("data-wi")+ +b.getAttribute("data-wnav"))},true);
document.addEventListener("click",function(ev){var s=ev.target.closest&&ev.target.closest(".ep-dlg-wid [data-ktw]");if(!s)return;ev.stopPropagation();ev.preventDefault();var d=$(".ep-dlg");dlgKChart(d.getAttribute("data-k"),s.getAttribute("data-ktw"),+d.getAttribute("data-wi"))},true);
/* 09.12 review: in table rows the star goes before the chart button (star · chart · ⋮) */
var tabDemoSO=tabDemo;tabDemo=function(name,r){var h=tabDemoSO(name,r),T=String(name).toLowerCase();if(T!=="latest telemetry"&&T!=="attributes")return h;
  return h.replace(/(<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-kchart[\s\S]*?<\/button>)(<button class="mdc-icon-button mat-mdc-icon-button eph-star[\s\S]*?<\/button>)/g,'$2$1')};
/* 09.12 review: realistic Alarms and Alarm rules tabs — a handful of rules that fit the entity (2–4), alarms only of those types,
   as many as the device's behaviour would raise in about a week; these two tabs are not padded by the stress-test data */
var AL_RULES={
  air:[["Device inactive","warning","Inactive for more than 10 min"],["High CO2","major","co2 > 1000 ppm for 10 min"],["High temperature","minor","temperature > 28 °C for 15 min"],["Low humidity","warning","humidity < 25 % for 30 min"]],
  thermo:[["Device inactive","warning","Inactive for more than 10 min"],["Temperature above target","minor","temperature > targetTemperature + 2 °C for 30 min"],["Low battery","warning","batteryLevel < 15 %"]],
  energy:[["Device inactive","warning","Inactive for more than 10 min"],["Power overload","critical","power > 5 kW"],["Voltage out of range","major","voltage < 207 V or voltage > 253 V"]],
  gw:[["Device inactive","warning","Inactive for more than 10 min"],["No data received","major","No telemetry for 1 h"],["High CPU","warning","cpuUsage > 90 % for 5 min"]],
  truck:[["Device inactive","warning","Inactive for more than 30 min"],["High cargo temp","critical","cargoTemperature > -15 °C for 5 min"],["Door open too long","major","doorOpen = true for 10 min"]],
  room:[["High temperature","minor","temperature > 26 °C for 15 min"],["Occupancy over limit","warning","occupancy > 12"]],
  building:[["Energy over budget","major","energyToday > 1 200 kWh"],["High temperature","minor","avg temperature > 26 °C for 30 min"]],
  tank:[["Low level","warning","fillLevelPercent < 20 %"],["Critical level","critical","fillLevelPercent < 5 %"]]};
function alKindOf(r){if(S.ent==="deviceProfile"||S.ent==="assetProfile"){var F=fleetOf(r);return F.rep?(F.rep.kind||"air"):"air"}if(/^Building/.test(r.n||""))return "building";return r.kind||(S.ent==="asset"?"room":"air")}
function alarmRulesOf(r){return AL_RULES[alKindOf(r)]||AL_RULES.air}
var alarmRowsR=alarmRows;alarmRows=function(r,nm,tm,chip){var keep=S.data;S.data="";var base;try{base=alarmRowsR(r,nm,tm,chip)}finally{S.data=keep}
  if(S.ent!=="device"&&S.ent!=="asset")return base;
  var R=alarmRulesOf(r),h=hN(r.n),n=S.ent==="device"?scnOf(r):1,st=["Active Unacknowledged","Active Acknowledged","Cleared Unacknowledged","Cleared Acknowledged"],out=[];
  /* the last 24 h as on the timeline */
  alarmsOf24(r).forEach(function(x){out.push({m:Math.round((1-x.a)*1440),t:x.n,s:x.sev,st:x.b==null?st[0]:(x.un?st[2]:st[3]),as:"Unassigned"})});
  /* the days before: per rule, a pace that fits the device */
  R.forEach(function(rule,j){var per=rule[0]==="Device inactive"?(n===4?2:n===2?.5:n===5?0:.15):(.25+((h+j*7)%5)*.1);
    for(var d=1;d<7;d++){var cnt=Math.floor(per)+(((h*13+j*31+d*17)%100)/100<per%1?1:0);for(var c=0;c<cnt;c++){var m=d*1440+((h*37+j*101+d*53+c*311)%1380);if(n===5&&m<4300)continue; /* offline: nothing new while it was silent */
      out.push({m:m,t:rule[0],s:rule[1],st:((h+d+c)%5===0)?st[2]:st[3],as:((h+d+j)%4===0)?"Tenant admin":"Unassigned"})}}});
  if(n===5&&!out.some(function(x){return x.t==="Device inactive"&&/^Active/.test(x.st)}))out.push({m:4260,t:"Device inactive",s:"warning",st:st[0],as:"Unassigned"});
  out.sort(function(a,b){return a.m-b.m});
  return out.slice(0,18).map(function(x){return [tm(x.m),nm,x.t,chip(ALSEV[x.s][0],x.s),x.st,x.as]})};
var tabDemoAR=tabDemo;tabDemo=function(name,r){var T=String(name).toLowerCase();if(T!=="alarms"&&T!=="alarm rules")return tabDemoAR(name,r);
  var keep=S.data;window.__noStress=1;try{var h=tabDemoAR(name,r)}finally{window.__noStress=0}
  return h};
var stressRowsA=stressRows;stressRows=function(c,rows){return window.__noStress?rows:stressRowsA(c,rows)};
/* 09.12 review: no "Created" row in Details (any entity); the required-field asterisk in edit mode explains itself on hover */
function detailsTidy(){document.querySelectorAll(":is(#egDrawer,#epPage) .epd-sec .epd-row>.epd-k").forEach(function(k){if(k.childNodes[0]&&k.childNodes[0].nodeType===3&&k.childNodes[0].textContent.trim()==="Created"&&!k.closest("table"))k.parentNode.remove()});
  document.querySelectorAll(":is(#egDrawer,#epPage) .epd-sec .epd-k>b:not([data-tip])").forEach(function(b){if(b.textContent.trim()==="*"){b.setAttribute("data-tip","Required — this field can't be empty");b.setAttribute("aria-label","Required field");b.classList.add("eph-req")}})}
epStep(function(){detailsTidy()});try{detailsTidy()}catch(e){}
/* 09.12: variant "Timeline data: Real" — what the platform can actually serve (tech engineer, 09.12):
   Connection from Inactivity-alarm episodes (no rule → "now" only, no grey columns); telemetry as a regularity strip (COUNT per bin),
   raw points only when zoomed to ≤ 2 h; attributes: one "updated" mark + manual changes from Audit logs; related devices problems first;
   profile devices: only the ones that need attention + a counter; pins are per profile */
function tlReal(){return S.tlreal!=="demo"&&(S.pinv||"plain")==="timeline"}
if(!S.tlr2Def){S.tlreal="demo";S.tlr2Def=1} /* review 09.12: the timeline as before by default; Real is a variant */
var NOINACT={"AM308":1}; /* demo: profiles without an Inactivity alarm rule */
function hasInact(d){return !NOINACT[d&&d.p]}
function devProblem(d){if(d.st===0)return "off";var k0=S.ent;S.ent="device";try{var n=scnOf(d)}finally{S.ent=k0}return n===3?"nodata":n===4?"flap":""}
function devWhy(d){var p=devProblem(d),k0=S.ent,s;S.ent="device";try{s=SCN[scnOf(d)]}finally{S.ent=k0}
  return p==="off"?"silent "+minTxt(s.la):p==="nodata"?"no data "+minTxt(s.lt):p==="flap"?(s.out||[]).length+" disconnects":""}
/* review 10.12: finer bins — as many as fit (≥ 6 px a bar), the API allows up to 700 intervals per request */
function tlLanePx(){var el=document.querySelector(".eph-tl .pl");if(el&&el.clientWidth)return el.clientWidth;var d=document.querySelector("#egDrawer");return Math.max(300,(d?d.clientWidth:1200)-260)}
function tlBin(W){return W<=60?1:W<=360?5:W<=1440?10:60} /* review 10.12: fixed — 144 bars for 24 h and 3 d, no dependence on the panel width at render */
function binTxt(b){return b<60?b+" min":b/60+" h"}
/* telemetry: messages per bin from the lane's own points */
var tlLaneRL=tlLane;tlLane=function(r,k){var h=tlLaneRL(r,k);if(!tlReal())return h;var m=h.match(/data-pts="([^"]*)"/);if(!m||!m[1])return h;
  var W=window.TLWIN||1440,bin=tlBin(W),nb=Math.round(W/bin),c=[],i;for(i=0;i<nb;i++)c.push(0);
  /* counts per bin from the 30-min arrival model: each slot's messages are spread evenly inside it; the 24 h pattern repeats for 3 d */
  var d,jj,mm;
  for(d=0;d*1440<W;d++){var A=d&&typeof withDay==="function"?withDay(r,-d,function(){return arrivalOf(r,k)}):arrivalOf(r,k),AN=A.c.length,SL=1440/AN;
  for(jj=0;jj<AN;jj++){var nn=A.c[jj];for(mm=0;mm<nn;mm++){var pos=W-1440*(d+1)+jj*SL+(mm+.5)*SL/nn;if(pos>=0&&pos<W)c[Math.min(nb-1,Math.floor(pos/bin))]++}}}
  var iv=(arrivalOf(r,k)||{}).iv||0,exp=iv>0?bin/iv:0,mx=Math.max(exp,Math.max.apply(null,c))||1,bars="";
  /* first bin with data — before it the key had not started in this window, don't flag gaps there */
  var s=SCN[scnOf(r)],stopF=s.stop!=null?s.stop:2;
  var look=exp>0?Math.max(1,Math.ceil(iv*1.5/bin)):1,seen=-1;for(i=0;i<nb;i++)if(c[i]){seen=i;break}
  for(i=0;i<nb;i++){var n=c[i],quiet=true;for(var j=Math.max(0,i-look+1);j<=i;j++)if(c[j])quiet=false;
    var cls=n===0?"none":exp>=2&&n<exp*.6?"low":"";if(cls==="none")continue; /* review 10.12: no red gap marks — empty means no messages */
    bars+='<i data-i="'+i+'" class="'+cls+'" style="left:'+(i/nb*100).toFixed(3)+'%;width:'+(100/nb).toFixed(3)+'%;height:'+(n?Math.max(12,n/mx*100):0).toFixed(1)+'%"></i>'}
  h=h.replace(/^<div class="eph-tl-lane"([^>]*)>/,'<div class="eph-tl-lane"$1 data-cnt="'+c.join(",")+'" data-bin="'+bin+'" data-exp="'+(+exp.toFixed(2))+'">');
  return h.replace(/(<div class="pl">)/,'$1<div class="eph-tl-cnt">'+bars+'</div>')};
var tlHoverRL=tlHover;tlHover=function(l,f){tlHoverRL(l,f);var raw=l.getAttribute("data-cnt"),tl=l.closest(".eph-tl");if(!raw||!tl||tl.classList.contains("zdeep")||!tl.classList.contains("ep-real"))return;
  var c=raw.split(","),nb=c.length,i=Math.max(0,Math.min(nb-1,Math.floor(f*nb)));while(i>0&&!+c[i])i--;/* review 10.12: like the points — the last bar at or before the cursor */var bin=+l.getAttribute("data-bin"),exp=+l.getAttribute("data-exp"),W=bin*nb,sm=l.querySelector(".r small");if(!sm)return;
  if(!+c[i]){var h0=l.querySelector(".eph-tl-cnt>i.hot");if(h0)h0.classList.remove("hot");sm.textContent="no data before";sm.className="";return}
  var hot=l.querySelector(".eph-tl-cnt>i.hot"),nh=l.querySelector('.eph-tl-cnt>i[data-i="'+i+'"]');if(hot!==nh){if(hot)hot.classList.remove("hot");if(nh)nh.classList.add("hot")}
  /* review 10.12: like the Default variant — the time of that bar and how long before the cursor */
  var fm=(i+.5)/nb,t=tAt(fm,W),hh=String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0"),n=+c[i],d=Math.max(0,Math.round((f-fm)*W));
  sm.innerHTML='<span class="eph-at" title="'+n+(n===1?' message':' messages')+' in '+binTxt(bin)+'">'+hh+'</span>'+(d>=1?'<span class="eph-dt" style="'+dtTone(d)+'">−'+minTxt(d)+'</span>':'');sm.className=""};
/* attributes: one "updated" mark (lastUpdateTs) + manual changes from Audit logs */
var tlAttrLaneRL=tlAttrLane;tlAttrLane=function(r,k){var h=tlAttrLaneRL(r,k);if(!tlReal())return h;var hk=hN(k);
  if(!/target|setpoint|threshold|site|room|floor|interval|mode|limit|min|max/i.test(k)&&hk%3)return h;
  var W=window.TLWIN||1440,m0=attrValue(r,k)[2]||0,M=[m0,m0+700+hk%900,m0+2400+hk%700],who=["Jane Cooper","Tenant admin","Jane Cooper"],mk="",n=0;
  M.forEach(function(m,j){var f=1-m/W;if(f<0)return;n++;var t=tAt(f,W);mk+='<i class="eph-tl-man" style="left:'+(f*100).toFixed(2)+'%" title="Changed manually by '+who[j]+' · '+q(fmtT(t))+' · from Audit logs"></i>'});
  if(!n)return h;
  if(m0<=W)h=h.replace(/<i class="eph-tl-upd"[^>]*><\/i>/,"").replace(/(<span class="r"><b>[^<]*<\/b><small)>updated /,'$1 title="Changed manually by Jane Cooper (Audit logs)">edited by hand · ');
  return h.replace(/(<div class="pl">)/,'$1'+mk)};
/* related devices of an asset: problems first; no Inactivity rule → state now only */
var tlDevsOfRL=tlDevsOf;tlDevsOf=function(r){var L=tlDevsOfRL(r);if(!tlReal())return L;
  if(S.ent==="asset")return L.slice().sort(function(a,b){return (devProblem(a)?0:1)-(devProblem(b)?0:1)});
  if(isProfEnt()&&S.ent==="deviceProfile"){var F=fleetOf(r),P=F.us.filter(devProblem),want=Math.min(3+F.h%8,F.us.length*0+12),base=String(r.n).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),j=0;
    while(P.length<want&&j<400){j++;var d={n:base+"-"+String(100+j*7%900).padStart(3,"0"),p:r.n,st:j%3?0:1,kind:(F.us[0]||{}).kind};if(devProblem(d))P.push(d)}
    window.__profProb={n:P.length,tot:Math.max(F.us.length,120+F.h%900)};return P.slice(0,5)}
  return L};
var tlDevLaneRL=tlDevLane;tlDevLane=function(d){var h=tlDevLaneRL(d);if(!tlReal())return h;var why=devWhy(d);
  if(d.n.length>22)h=h.replace(/(<span class="eph-tl-ic">[\s\S]*?<\/span>)([^<]+)(<\/span>)/,function(m,a,nm,b){return a+nm.slice(0,11)+"…"+nm.slice(-9)+b});
  if(!hasInact(d)){var i=h.indexOf('<div class="pl">'),e=blockEnd(h,i);h=h.slice(0,i)+'<div class="pl"><span class="eph-tl-none" title="The profile has no Inactivity alarm rule — the platform keeps no history of the connection">Now only · no inactivity rule</span></div>'+h.slice(e)}
  return why?h.replace(/<small>[^<]*<\/small><\/span><\/div>$/,'<small class="eph-why">'+why+'</small></span></div>'):h};
/* the card: connection lane, grey columns, zoom depth, profile counter */
var favCardRL=favCard;favCard=function(r){var h=favCardRL(r);if(!h||!tlReal()||h.indexOf('<div class="eph-tl')<0)return h;
  var Z=tlZ(r),W=tlZW(),deep=(Z[1]-Z[0])*W<=120; /* review 10.12: 7 h shows message bars too */ /* 7h: raw values are cheap — show them; 24h / 3d: messages per bin */
  h=h.replace(/<div class="eph-tl( |")/,function(m,c){return '<div class="eph-tl ep-real'+(deep?' zdeep':'')+c});
  var ci=h.indexOf('<div class="eph-tl-lane eph-tl-conn">');
  if(ci>=0&&S.ent==="device"){var ce=blockEnd(h,ci),lane=h.slice(ci,ce),s=SCN[scnOf(r)];
    if(!hasInact(r)){lane=lane.replace(/<em [^>]*><\/em>/g,"").replace(/(<div class="pl">(?:<div class="eph-tl-lgrid">[\s\S]*?<\/div>)?)/,'$1<span class="eph-tl-none eph-tl-nohist">No history — add an Inactivity alarm rule to the profile</span><em class="'+(r.st!==0?"on":"off")+' eph-tl-now" style="left:99%;width:1%"></em>')
        .replace(/<span class="l">State<\/span>/,'<span class="l">State<small>now only</small></span>').replace(/(<\/b>)(<\/span><\/div>)$/,'$1<small>'+(r.st!==0?"connected "+agoTxt(540+hN(r.n)%600):"silent "+minTxt(s.la))+'</small>$2');
      h=h.slice(0,ci)+lane+h.slice(ce);
      ["eph-tl-offc","eph-tl-loff"].forEach(function(c){var re='<div class="'+c+'"',i;while((i=h.indexOf(re))>=0)h=h.slice(0,i)+h.slice(blockEnd(h,i))})}
    else{lane=lane.replace(/<span class="l">State<\/span>/,'<span class="l" title="Built from the episodes of the &quot;Device inactive&quot; alarm">Connection<small>from inactivity alarms</small></span>');
      if(r.st===0)lane=lane.replace(/(<\/b>)(<\/span><\/div>)$/,'$1<small class="eph-why">silent '+minTxt(s.la)+'</small>$2');h=h.slice(0,ci)+lane+h.slice(ce)}}
  /* Telemetry group: what the bars mean */
  h=h.replace(/(<div class="eph-tl-sub"[^>]*>(?:(?!<div class="eph-tl-sub)[\s\S])*?Telemetry<\/span>)/,'$1<span class="eph-subhint"><em class="c">messages per '+binTxt(tlBin(TLWS[S.tlw||"24 h"]||1440))+' · zoom to 2 h for values</em><em class="v">raw values</em></span>');
  if(S.ent==="deviceProfile"&&window.__profProb){var P=window.__profProb;
    h=h.replace(/(<div class="epd-sech eph-pinh">[\s\S]*?<span>)Devices with this profile(<\/span>)/,'$1Devices that need attention$2<span class="eph-pcount" title="Inactive, connected without data or reconnecting often">'+P.n+' of '+P.tot+'</span>');
    var lb='<button class="mdc-button epd-edit eph-subla eph-flist" title="Devices list filtered by this profile and state"><span class="mdc-button__label">Open in Devices</span>'+mi("chevron_right")+'</button>';
    var lastDev=h.lastIndexOf('<div class="eph-tl-lane eph-tl-dev');if(lastDev>=0){var de=blockEnd(h,lastDev);h=h.slice(0,de)+'<div class="eph-tl-more"><span>'+(P.n>5?(P.n-5)+" more":"")+'</span>'+lb+'</div>'+h.slice(de)}}
  return h};
var tlZoomApplyRL=tlZoomApply;tlZoomApply=function(wrap,a,b,W){tlZoomApplyRL(wrap,a,b,W);var tl=wrap.querySelector(".eph-tl");if(tl)tl.classList.toggle("zdeep",(b-a)*W<=120)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-flist");if(!b)return;ev.preventDefault();ev.stopPropagation();
  dlgToast("Opens Devices filtered: profile = "+rec().n+", state = needs attention")},true);
/* pins are per profile (tenant admin) */
var menuItemsRL=menuItems;menuItems=function(k){var it=menuItemsRL(k);if(k==="tlRow"&&tlReal())it=it.map(function(x){return x&&x.t==="Unpin from Overview"?{t:"Unpin for this profile",ic:x.ic}:x});return it};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b)return;var s=b.querySelector(".mat-mdc-menu-item-text")||b.querySelector("span");
  if(s&&s.textContent.trim()==="Unpin for this profile")s.textContent="Unpin from Overview"},true);
var dlgToastRL=dlgToast;dlgToast=function(t){if(tlReal()&&/ unpinned from the Overview$/.test(t))t=t.replace(/from the Overview$/,"for all devices with profile "+rec().p);return dlgToastRL(t)};
/* Real data demo: the installation site was edited by hand a few hours ago (shows up in Audit logs) */
var attrsOfRL=attrsOf;attrsOf=function(r){var a=attrsOfRL(r);if(!tlReal()||S.ent!=="device")return a;return a.map(function(x){return x[0]==="installationSite"?[x[0],x[1],300+hN(r.n)%400]:x})};
/* 09.12: variant "Details: Strip" (as Memfault) — the key properties of the Details card move into one line under the title,
   visible on every tab: icon · name · value, long values cut; Show more opens them all with Edit. The Details card leaves the Overview
   (it comes back only while editing) */
if(!S.hs2Def){S.hstrip="card";S.hs2Def=1} /* review 09.12: the header as before by default; Strip is a variant */
if(!S.dw1Def){S.splitW=0;S.dw1Def=1} /* 09.12: the panel opens wide by default — only the Name column of the list stays */
function hStrip(){return S.hstrip==="strip"&&V()==="h"}
var HSIC={"Device profile":"memory","Asset profile":"category","Rule chain":"account_tree","Is gateway":"router","Owner":"person","Customer":"person","Label":"label","Queue":"low_priority","Transport":"settings_ethernet","Transport type":"settings_ethernet","Default rule chain":"account_tree","Firmware":"system_update","Assigned firmware":"system_update","Created":"schedule","Type":"category","Edge type":"category","Devices":"devices","Assets":"domain","Provisioning":"vpn_key","Profile":"memory"};
var hsBusy=false,hsCache={};
function hsRows(r){var key=S.ent+"|"+(r&&r.n);if(hsCache[key])return hsCache[key];if(hsBusy)return [];hsBusy=true;var rows=[],keep=window.__aiHead,kd=S.dEdit,kg=S.gtab;
  try{S.dEdit=false;var h=overviewH(r),d=document.createElement("div");d.innerHTML=h;
    var sec=[].slice.call(d.querySelectorAll(".epd-sec")).filter(function(x){var t=x.querySelector(".epd-sech span:not(.flex-1)");return t&&/^\s*Details\s*$/.test(t.textContent)})[0];
    if(sec)[].slice.call(sec.querySelectorAll(".epd-row")).forEach(function(rw){var k=rw.querySelector(".epd-k"),v=rw.querySelector(".epd-v");if(!k||!v)return;
      var hint=k.querySelector(".epd-hint");var kt=k.firstChild&&k.firstChild.nodeType===3?k.firstChild.textContent.trim():k.textContent.trim();
      [].slice.call(v.querySelectorAll("button")).forEach(function(b){b.remove()});var vh=v.innerHTML.trim();if(!vh||v.textContent.trim()===""||/^(Name|Title|Email)$/.test(kt))return;
      rows.push({k:kt,v:vh,t:v.textContent.trim(),hint:hint?hint.textContent:""})})}
  catch(e){}finally{window.__aiHead=keep;S.dEdit=kd;S.gtab=kg;hsBusy=false}
  if(r&&r.c&&!rows.some(function(x){return x.k==="Created"}))rows.push({k:"Created",v:r.c.slice(0,16),t:r.c});
  /* review 10.12: what people look for first — profile, owner, gateway; inherited / technical and dates last */
  var ORD=["Device profile","Asset profile","Owner","State","Credentials","Customer","Label","Is gateway","Type","Edge type","Entity view type","Rule chain","Queue","Created"];
  var rk=function(k){var i=ORD.indexOf(k);return i<0?ORD.length-2:i};rows=rows.map(function(x,i){x.i=i;return x}).sort(function(a,b){return rk(a.k)-rk(b.k)||a.i-b.i});
  hsCache[key]=rows;return rows}
function hsHTML(r){var rows=hsRows(r);if(!rows.length)return "";var open=!!S.hsx;
  var item=function(x){return '<span class="eph-hsi" title="'+q(x.k+": "+x.t+(x.hint?" ("+x.hint+")":""))+'"><span class="eph-hsic">'+mi(HSIC[x.k]||"info")+'</span><span class="k">'+x.k+'</span><span class="v">'+x.v+'</span></span>'};
  if(!open)return '<div class="eph-hstrip"><div class="eph-hsl">'+rows.map(item).join("")+'</div><button class="eph-hsmore" data-hsx="1">Show more</button></div>';
  return '<div class="eph-hstrip open"><table class="eph-hst"><tbody>'+rows.map(function(x){return '<tr><th><span class="eph-hsic">'+mi(HSIC[x.k]||"info")+'</span>'+x.k+(x.hint?'<small>'+x.hint+'</small>':'')+'</th><td>'+x.v+'</td></tr>'}).join("")+'</tbody></table>'+
    '<div class="eph-hsacts"><button class="mdc-button epd-edit" data-dmode="edit" data-j="0" data-gtab-ov="1"><span class="mdc-button__label">Edit</span></button><button class="eph-hsmore" data-hsx="0">Show less</button></div></div>'}
function hsPlace(){var hd=document.querySelector("#egDrawer header.eph-head")||document.querySelector("header.eph-head");document.querySelectorAll(".eph-hstrip").forEach(function(x){x.remove()});if(!hd||!hStrip())return;var r=rec();if(!r)return;var t=document.createElement("div");t.innerHTML=hsHTML(r);if(t.firstChild)hd.insertAdjacentElement("afterend",t.firstChild)}
var overviewHHS=overviewH;overviewH=function(r){var h=overviewHHS(r);if(!hStrip()||hsBusy)return h;
  return h.replace(/<div class="epd-sec"(><div class="epd-sech">(?:(?!<\/div>)[\s\S])*?<span>Details<\/span>)/,'<div class="epd-sec eph-detcard"$1')};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-hsx]");if(b){ev.preventDefault();ev.stopPropagation();S.hsx=b.getAttribute("data-hsx")==="1";save();show();return}
  var e=ev.target.closest&&ev.target.closest('[data-gtab-ov]');if(e){S.hsx=false;if(S.gtab!=="Overview")S.gtab="Overview"}},true);
(function(){var sh=show;show=function(){hsCache={};var x=sh.apply(this,arguments);try{var rt=document.querySelector(".tb-root");if(rt){rt.classList.toggle("ep-hstrip",hStrip());rt.classList.toggle("ep-hsedit",typeof S.dEdit==="number")}hsPlace()}catch(e){}return x};try{show()}catch(e){}})();
/* review 09.12: an inactive device says how long it has been silent and the likely reason — only what the platform can signal
   (tech support, 09.12): session closed · connected but silent · gateway offline · rate limit; HTTP / SNMP have no sessions.
   Power, network, SIM or firmware look the same as silence — the tooltip says so */
function sinceTxt(m){var d=new Date(NOW.getTime()-m*60000);return (d.getDate()!==NOW.getDate()?d.toLocaleString("en-US",{month:"short",day:"numeric"})+", ":"")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
/* review 10.12: only what the tech support engineer listed (09.12) — nothing invented */
function connWhy(r){if(!r||r.st!==0||S.ent!=="device")return null;var s=SCN[scnOf(r)],la=s.la||0,since=sinceTxt(la);
  var prof=((ENT.deviceProfile||{}).rows||[]).filter(function(p){return p.n===r.p})[0],tt=(prof&&prof.tt)||"Default";
  var tail=" Power, network, SIM or firmware problems look the same from the platform.";
  if(/SNMP/i.test(tt))return {t:"No messages since "+since,tip:"SNMP has no sessions — only the time of the last message is known. Polling errors are in Events."+tail};
  if(/HTTP/i.test(tt))return {t:"No messages since "+since,tip:"HTTP has no sessions — only the time of the last message is known."+tail};
  var k=hN(r.n)%4;
  return [{t:"Last disconnect "+since,tip:"The platform recorded a disconnect then (lastDisconnectTime)."+tail},
    {t:"No messages since "+since,tip:"Nothing arrived for longer than the inactivity timeout."+tail},
    {t:"Gateway inactive",tip:"The device sends data through a gateway and the gateway is Inactive — check the gateway first."},
    {t:"No messages since "+since,tip:"Nothing arrived for longer than the inactivity timeout."+tail,rate:1}][k]}
/* review 10.12: the reason is a banner in the Connection & data block, not a line under the lane label */
var CWIC={"Last disconnect":"link_off","No messages":"schedule","Gateway":"router","Rate":"speed"};
var favCardWhy=favCard;favCard=function(r){var h=favCardWhy(r);if(!h||(S.pinv||"plain")!=="timeline")return h;var w=connWhy(r);if(!w)return h;
  var s=SCN[scnOf(r)],tail=" Power, network, SIM or firmware problems look the same from the platform.",main=w.tip.replace(tail,""),ic="link_off";
  Object.keys(CWIC).forEach(function(k){if(w.t.indexOf(k)===0)ic=CWIC[k]});
  /* review 10.12: when offline, Last activity / Last telemetry move from the block title into the banner */
  var hm=h.match(/<span class="eph-health eph-cdhealth">(?:<span>[\s\S]*?<\/span>){2}<\/span>/),hl="";if(hm){h=h.replace(hm[0],"");
    var bs=(hm[0].match(/<b[^>]*>[^<]*<\/b>/g)||[]).map(function(x){return x.replace(/<b[^>]*>/,"<b>")});
    hl='<div class="eph-cban-h"><span>Last activity '+(bs[0]||"")+'</span><span>Last telemetry '+(bs[1]||"")+'</span></div>'}
  var ban='<div class="eph-cban" role="status"><span class="eph-cban-ic">'+mi(ic)+'</span><div class="eph-cban-t"><b>'+w.t+'</b>'+(hl?'':'<span class="eph-cban-s"> · silent '+minTxt(s.la)+'</span>')+
    '<div class="eph-cban-d">'+main+(w.tip.indexOf(tail)>=0?' <span class="eph-cban-m">'+tail.trim()+'</span>':'')+'</div>'+hl+'</div></div>'+
    (false&&w.rate /* 23.12: the rate limit message was a proposal, not something the platform shows on a device — removed */?'<div class="eph-cban eph-cban-rl" role="status"><span class="eph-cban-ic">'+mi("speed")+'</span><div class="eph-cban-t"><b>Rate limit hit — messages are dropped</b><div class="eph-cban-d">Tenant administrators got a notification with the device name.</div></div></div>':'');
  var ti=h.indexOf('<div class="eph-tl');if(ti<0)return h;
  /* the lane keeps its own "silent N" on the right */
  var ci=h.indexOf('<div class="eph-tl-lane eph-tl-conn">');if(ci>=0){var ce=blockEnd(h,ci),lane=h.slice(ci,ce);
    if(lane.indexOf('eph-why')<0)lane=lane.replace(/(<b class="off">[^<]*<\/b>)/,'$1<small class="eph-why">silent '+minTxt(s.la)+'</small>');h=h.slice(0,ci)+lane+h.slice(ce)}
  return h.slice(0,ti)+ban+h.slice(ti)};
/* review 10.12: in H a link to a grouped tab (e.g. "Alarm rules", "Audit logs") opens its group with that sub-tab */
(function(){var sh=show;show=function(){try{if(V()==="h"&&S.gtab){var L=TABS();if(!L.some(function(g){return g[0]===S.gtab})){var g=L.filter(function(x){return x[1].indexOf(S.gtab)>=0})[0];if(g){S.sub=S.gtab;S.gtab=g[0]}}}}catch(e){}return sh.apply(this,arguments)}})();

/* ===== review 11.12: entity groups in the Hierarchy view — everything the platform's Groups tab does (researched on thingsboard.cloud 11.12):
   list: search, Add entity group (step 1 Name + Description, step 2 optional Share), row actions Share · Make public / Make private ·
   Entity group details · Delete ("All" cannot be deleted); group details: Details · Columns · Settings · Actions · Permissions · Attributes ·
   Latest telemetry · Audit logs · Version control, actions Open · Delete · Share · Make public · Copy Id; inside a group: selection →
   Change owner · Add to group · Move to group · Remove from group · Delete ===== */
var GD={};
function gTitle(o,g){var e=E();return g||("All")}
function gEntName(){var e=E();return (e.name||e.title).toLowerCase()}
function gMenuOpen(anchor,kind,o,g){closeMenu();var e=E(),it=[],all=!g;
  if(kind==="g"){var pub=gPub(o,g);
    it=[["settings","Entity group details","det"],"-",["assignment_ind","Share entity group","share"],pub?["reply","Make entity group private","prv"]:["share","Make entity group public","pub"],["content_copy","Copy entity group Id","copy"],"-",["delete","Delete entity group","del",all]]}
  else if(kind==="t")it=[["add","Add "+gEntName()+" group","add"],"-",["unfold_more","Expand all customers","exp"],["unfold_less","Collapse all","col"]];
  else if(kind==="u")it=[["unfold_more","Expand all customers","exp"],["unfold_less","Collapse all customers","colc"]];
  else if(kind==="c")it=[["open_in_new","Open "+o+"’s "+e.title.toLowerCase(),"open"],["add","Add "+gEntName()+" group for "+o,"add"],["account_circle","Customer details","cust"]];
  var m=document.createElement("div");m.className="tb-hmenu eg-rowmenu ep2-menu ep-gmenu";
  m.innerHTML=it.map(function(x){if(x==="-")return '<div class="tb-hmenu-sep"></div>';return '<button data-gact="'+x[2]+'" data-gk="'+q(kind+"|"+o+"|"+g)+'"'+(x[3]?' disabled title="The All group cannot be deleted"':'')+(x[2]==="del"?' class="ep2-danger"':'')+'>'+mi(x[0])+'<span>'+x[1]+'</span></button>'}).join("");
  document.body.appendChild(m);var r=anchor.getBoundingClientRect();m.style.top=Math.min(innerHeight-m.offsetHeight-8,r.bottom+4)+"px";m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,r.left))+"px"}
function gSelect(o,g){S.own=o||"";S.grp=g||"";if(o){S.gexp=S.gexp||{};S.gexp["c:"+o]=1}save();show()}
function gSet(map,o,g,v){S[map]=S[map]||{};S[map][gKey(o,g)]=v;save()}
function gCustList(){var c={};E().rows.forEach(function(r){if(r.cust)c[r.cust]=1});return Object.keys(c).sort()}
function gSelectHtml(label,opts,cur,attr){return '<label class="ep-ofield ep-gsel"><span class="l">'+label+'</span><select '+(attr||'')+'>'+opts.map(function(o){return '<option'+(o===cur?' selected':'')+'>'+q(o)+'</option>'}).join("")+'</select></label>'}
/* Add entity group — 2 steps, as on the platform */
function dlgGAdd(){var d=GD.add,e=E(),ownL=d.own?d.own+" (Customer)":"Tenant";
  var steps='<div class="ep-gsteps"><span class="'+(d.step===1?'on':'done')+'"><b>1</b>Entity group details</span><i></i><span class="'+(d.step===2?'on':'')+'"><b>2</b>Share entity group<small>Optional</small></span></div>';
  var body=steps+(d.step===1?dlgField("Name*",d.n||"").replace("<input",'<input data-gf="n" placeholder="Name"')+dlgField("Description",d.desc||"","",1).replace("<textarea",'<textarea data-gf="desc"').replace('rows="6"','rows="3"')+
      '<div class="ep-dlg-hint">Owner: <b>'+q(ownL)+'</b> · '+(e.name||e.title)+' group</div>':gShareBody(d));
  var foot=d.step===1?dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Next: Share entity group","gnext")+dlgBtn("Add","gadd",1,!(d.n||"").trim()):
    dlgBtn("Back","gback")+'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Add","gadd",1);
  dlgOpen("Add entity group",body,foot,"ep-dlg-gadd")}
function gShareBody(d){var cl=gCustList();return '<div class="ep-dlg-sub">Share with</div>'+dlgToggle("gsw",["Customer","All users"],d.sw||"Customer")+
  ((d.sw||"Customer")==="Customer"?gSelectHtml("Customer*",cl.length?cl:["No customers"],d.cust||cl[0],'data-gf="cust"'):'<div class="ep-dlg-hint">Every user of this tenant gets access</div>')+
  '<div class="ep-dlg-sub">Permissions</div>'+dlgToggle("gperm",["Read","Write","Other"],d.perm||"Read")+
  ((d.perm||"Read")==="Other"?gSelectHtml("Role*",["Select a role…","Tenant administrator","Customer user","Read only"],d.role||"Select a role…",'data-gf="role"'):'')}
function dlgGShare(o,g){GD.sh={o:o,g:g,sw:"Customer",perm:"Read"};gShareDlg()}
function gShareDlg(){var d=GD.sh;dlgOpen("Share entity group",'<div class="ep-dlg-hint">'+q(gTitle(d.o,d.g))+(d.o?' · '+q(d.o):'')+'</div>'+gShareBody(d),dlgBtn("Cancel","close")+dlgBtn("Share","gsharego",1),"ep-dlg-gshare")}
function dlgGPub(o,g,mk){GD.pub={o:o,g:g,mk:mk};var n=q(gTitle(o,g));
  dlgOpen(mk?"Make entity group public?":"Make entity group private?",'<div class="ep-dlg-x">'+(mk?'After the confirmation the entity group <b>'+n+'</b> and all its '+E().title.toLowerCase()+' become public: anyone with the link can see them, without signing in.':'After the confirmation the entity group <b>'+n+'</b> and its '+E().title.toLowerCase()+' are no longer public.')+'</div>',
    dlgBtn("Cancel","close")+dlgBtn(mk?"Make public":"Make private","gpubgo",1),"ep-dlg-gpub")}
function dlgGDel(o,g){GD.del={o:o,g:g};dlgOpen("Delete entity group?",'<div class="ep-dlg-x">Be careful: after the confirmation the entity group <b>'+q(g)+'</b> will be deleted. The '+E().title.toLowerCase()+' stay in the All group.</div>',dlgBtn("Cancel","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri ep-dlg-danger" data-dlg="gdelgo"><span class="mdc-button__label">Delete</span></button>',"ep-dlg-gdel")}
/* Entity group details — the platform shows them in the side panel with these tabs */
var GTABS=["Details","Columns","Settings","Actions","Permissions","Attributes","Latest telemetry","Audit logs","Version control"];
function dlgGDet(o,g,tab){GD.det={o:o,g:g,tab:tab||GD.det&&GD.det.g===g&&GD.det.tab||"Details"};var d=GD.det,e=E(),pub=gPub(o,g),body='';
  var tabs='<nav class="ep-gdtabs">'+GTABS.map(function(t){return '<button class="'+(t===d.tab?'on':'')+'" data-dlgset="gdtab|'+t+'">'+t+'</button>'}).join("")+'</nav>';
  var tbl=function(h,rows,empty){return '<div class="ep-ftbl ep-gdtbl" style="--c:'+h.length+'"><div class="h">'+h.map(function(x){return '<span>'+x+'</span>'}).join("")+'</div>'+(rows.length?rows.map(function(r){return '<div class="r">'+r.map(function(x){return '<span>'+x+'</span>'}).join("")+'</div>'}).join(""):'<div class="e">'+empty+'</div>')+'</div>'};
  var sh=(S.gshare||{})[gKey(o,g)];
  if(d.tab==="Details")body=(pub?'<div class="ep-gdpub">'+mi("public")+'Entity group is public</div>':'')+'<div class="ep-gdacts">'+[["open_in_new","Open entity group","gdopen"],["delete","Delete entity group","gddel",!g],["assignment_ind","Share entity group","gdshare"],[pub?"reply":"share",pub?"Make entity group private":"Make entity group public","gdpub"],["content_copy","Copy entity group Id","gdcopy"]].map(function(a){return '<button class="mdc-button mdc-button--outlined" data-dlg="'+a[2]+'"'+(a[3]?' disabled':'')+'>'+mi(a[0])+'<span class="mdc-button__label">'+a[1]+'</span></button>'}).join("")+'</div>'+
    dlgField("Name*",gTitle(o,g))+(S.ent==="device"?dlgField("Assigned firmware","")+dlgField("Assigned software",""):"")+dlgField("Description","","",1).replace('rows="6"','rows="2"')+
    '<div class="ep-gdmeta"><span>Owner</span><b>'+(o?q(o)+' (Customer)':'Tenant')+'</b><span>Visibility</span><b>'+(pub?'Public':'Private')+'</b><span>Shared</span><b>'+(sh?q(sh):'No')+'</b></div>';
  else if(d.tab==="Columns")body=tbl(["Column type","Value","Title","Default sort order","Hide in mobile view"],e.cols.filter(function(c){return c[0]!=="gr"}).map(function(c,i){var key={n:"name",c:"createdTime",st:"active",lbl:"label",p:"type",cust:"ownerName",gw:"gateway"}[c[0]]||c[0];return [c[0]==="st"?"Server attribute":"Entity field",key,"",i===0?"Descending":"None",mi("check_box_outline_blank")]}),"No columns")+'<div class="ep-gdadd"><button class="mdc-button mdc-button--outlined">'+mi("add")+'<span class="mdc-button__label">Add</span></button></div>';
  else if(d.tab==="Settings"){var cb=function(l,on){return '<label class="ep-gdcb">'+mi(on?"check_box":"check_box_outline_blank")+'<span>'+l+'</span></label>'};
    body='<div class="ep-gdset">'+dlgField("Group table title","")+cb("Enable entities search",1)+cb("Enable entities add",1)+cb("Enable entities delete",1)+cb("Enable entities selection",1)+cb("Enable group transfer actions",1)+
    gSelectHtml("Open entity details on",["On row click","On details button click","Disabled"],"On row click")+cb("Display pagination",1)+
    '<div class="ep-gdrow">'+dlgField("Page step increment","10")+dlgField("Number of steps","3")+'</div>'+gSelectHtml("Default page size",["10","20","30"],"10")+
    (S.ent==="device"?cb("Enable credentials management",1):'')+'</div>'}
  else if(d.tab==="Actions")body=tbl(["Action source","Name","Icon","Type"],[],"No actions found");
  else if(d.tab==="Permissions")body=tbl(["Role name","User group name","User group owner"],sh?[[q(sh.split(" · ")[1]||"Read"),"All",q(sh.split(" · ")[0])]]:[],"No group permissions found");
  else if(d.tab==="Attributes")body=tbl(["Last update time","Key","Value"],[],"No attributes found");
  else if(d.tab==="Latest telemetry")body=tbl(["Last update time","Key","Value"],[],"No telemetry found");
  else if(d.tab==="Audit logs")body=tbl(["Timestamp","User","Type","Status"],[["2026-12-10 13:02:28","tenant@thingsboard.org","Added","Success"]],"No audit logs found");
  else body='<div class="ep-dlg-x">Version control is not configured. Set up a repository in Settings › Repository to export this entity group.</div>';
  dlgOpen(q(gTitle(o,g))+'<small class="ep-gdsub">Entity group details'+(o?' · '+q(o):'')+'</small>',tabs+'<div class="ep-gdbody">'+body+'</div>',dlgBtn("Close","close"),"ep-dlg-gdet")}
/* bulk actions on selected entities */
function dlgGTarget(mode,one){var e=E(),gs=gList(OWN()).map(function(g){return g[0]}).filter(function(g){return g!==S.grp});GD.tg={mode:mode,neu:0};
  var t={add:"Add to group",move:"Move to group",owner:"Change owner"}[mode],n=one?1:$$("#egTable mat-row.eg-rowchk").length;
  var body=mode==="owner"?gSelectHtml("New owner*",["Tenant"].concat(gCustList()),"Tenant"):dlgToggle("gtgn",["Existing group","New group"],"Existing group")+gSelectHtml("Target "+gEntName()+" group*",gs.length?gs:["No groups"],gs[0]);
  dlgOpen(t,'<div class="ep-dlg-hint">'+(one?q(one):n+' '+(n===1?gEntName():e.title.toLowerCase())+' selected')+'</div>'+body,dlgBtn("Cancel","close")+dlgBtn(mode==="owner"?"Change owner":mode==="add"?"Add":"Move","gtgo",1),"ep-dlg-gtg")}
/* clicks */
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var m=t.closest("[data-gmenu]");if(m){ev.stopPropagation();ev.preventDefault();var p=m.getAttribute("data-gmenu").split("|");if($(".ep-gmenu")){closeMenu();return}gMenuOpen(m,p[0],p[1],p[2]);return}
  var a=t.closest("[data-gadd]");if(a){ev.stopPropagation();ev.preventDefault();GD.add={step:1,own:a.getAttribute("data-gadd")||"",n:"",desc:"",sw:"Customer",perm:"Read"};dlgGAdd();return}
  var v=t.closest("[data-gpv]");if(v){ev.stopPropagation();S.gpv=v.getAttribute("data-gpv");save();show();return}
  var c=t.closest("[data-gqclr]");if(c){ev.stopPropagation();ev.preventDefault();S.gq="";save();show();return}
  if(t.closest(".ep-tsearch")){ev.stopPropagation();return}
  var b=t.closest(".ep-gmenu button[data-gact]");if(b){ev.stopPropagation();var k=b.getAttribute("data-gact"),p2=b.getAttribute("data-gk").split("|"),o=p2[1],g=p2[2];closeMenu();
    if(k==="open")gSelect(o,g);else if(k==="det")dlgGDet(o,g,"Details");else if(k==="share")dlgGShare(o,g);else if(k==="pub")dlgGPub(o,g,1);else if(k==="prv")dlgGPub(o,g,0);
    else if(k==="copy"){dlgToast("Entity group Id has been copied to clipboard")}else if(k==="del")dlgGDel(o,g);
    else if(k==="add"){GD.add={step:1,own:o.indexOf("__")===0?"":o,n:"",desc:"",sw:"Customer",perm:"Read"};dlgGAdd()}else if(k==="cust")dlgToast("Prototype: opens the customer’s details");
    else if(k==="exp"||k==="colc"||k==="col"){S.gexp=S.gexp||{};var on=k==="exp"?1:0;gCustList().forEach(function(c){S.gexp["c:"+c]=on});if(on){S.gexp.cust=1;S.gexp.root=1}if(k==="col"){S.gexp.tg=0}save();show()}return}
  if(!t.closest(".ep-gmenu")&&$(".ep-gmenu"))closeMenu()},true);
document.addEventListener("input",function(ev){var t=ev.target;if(t.matches&&t.matches("input[data-gq]")){S.gq=t.value;save();var nav=$("#epGrpNav .ep-tbody");if(nav)nav.innerHTML=treeNav(E());var lab=t.closest(".ep-tsearch"),cx=lab&&lab.querySelector(".ep-tclr");if(lab&&S.gq&&!cx)lab.insertAdjacentHTML("beforeend",'<span class="ep-tclr" data-gqclr="1" title="Clear">'+mi("close")+'</span>');if(cx&&!S.gq)cx.remove()}
  var f=t.closest&&t.closest(".ep-dlg [data-gf]");if(f&&GD.add&&$(".ep-dlg-gadd")){GD.add[f.getAttribute("data-gf")]=f.value;var ab=$('.ep-dlg-gadd [data-dlg="gadd"]');if(ab&&GD.add.step===1)ab.disabled=!(GD.add.n||"").trim()}
  if(f&&GD.sh&&$(".ep-dlg-gshare"))GD.sh[f.getAttribute("data-gf")]=f.value},true);
document.addEventListener("change",function(ev){var f=ev.target.closest&&ev.target.closest(".ep-dlg select[data-gf]");if(!f)return;var d=$(".ep-dlg-gadd")?GD.add:$(".ep-dlg-gshare")?GD.sh:null;if(d)d[f.getAttribute("data-gf")]=f.value},true);
document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&ev.target.matches&&ev.target.matches("input[data-gq]")&&S.gq){S.gq="";save();show()}});
document.addEventListener("click",function(ev){var bd=ev.target.closest&&ev.target.closest(".ep-dlg-bd");if(!bd)return;
  var s=ev.target.closest("[data-dlgset]");if(s){var p=s.getAttribute("data-dlgset").split("|"),d=$(".ep-dlg-gadd")?GD.add:GD.sh;
    if(p[0]==="gsw"&&d){d.sw=p[1];$(".ep-dlg-gadd")?dlgGAdd():gShareDlg()}else if(p[0]==="gperm"&&d){d.perm=p[1];$(".ep-dlg-gadd")?dlgGAdd():gShareDlg()}
    else if(p[0]==="gdtab"){dlgGDet(GD.det.o,GD.det.g,p[1])}else if(p[0]==="gtgn"){GD.tg.neu=p[1]==="New group";var x=$(".ep-dlg-gtg .ep-gsel");if(x)x.outerHTML=GD.tg.neu?dlgField("New group name*",""):gSelectHtml("Target "+gEntName()+" group*",gList(OWN()).map(function(g){return g[0]}).filter(function(g){return g!==S.grp}),"");$$(".ep-dlg-gtg .ep-tgl button").forEach(function(b){b.classList.toggle("on",b.textContent===p[1])})}
    return}
  var b=ev.target.closest("[data-dlg]");if(!b)return;var k=b.getAttribute("data-dlg");
  if(k==="gnext"){GD.add.step=2;dlgGAdd()}else if(k==="gback"){GD.add.step=1;dlgGAdd()}
  else if(k==="gadd"){var d=GD.add,n=(d.n||"").trim();if(!n){GD.add.step=1;dlgGAdd();return}S.ugroups=(S.ugroups||[]).concat([{ent:S.ent,own:d.own,n:n,desc:d.desc}]);if(d.step===2)gSet("gshare",d.own,n,((d.sw||"Customer")==="Customer"?(d.cust||gCustList()[0]||"Customer"):"All users")+" · "+(d.perm||"Read"));
    if(S.gdel)delete S.gdel[gKey(d.own,n)];S.gexp=S.gexp||{};S.gexp[d.own?"c:"+d.own:"tg"]=1;dlgClose();gSelect(d.own,n);dlgToast("Entity group “"+n+"” created")}
  else if(k==="gsharego"){var h=GD.sh;gSet("gshare",h.o,h.g,((h.sw||"Customer")==="Customer"?(h.cust||gCustList()[0]||"Customer"):"All users")+" · "+(h.perm||"Read"));dlgClose();dlgToast("Entity group shared")}
  else if(k==="gpubgo"){var u=GD.pub;gSet("gpub",u.o,u.g,u.mk?1:0);dlgClose();show();dlgToast(u.mk?"Entity group is public":"Entity group is private")}
  else if(k==="gdelgo"){var x=GD.del;gSet("gdel",x.o,x.g,1);S.ugroups=(S.ugroups||[]).filter(function(u){return !(u.ent===S.ent&&(u.own||"")===(x.o||"")&&u.n===x.g)});if(S.grp===x.g&&(S.own||"")===(x.o||""))S.grp="";dlgClose();save();show();dlgToast("Entity group deleted")}
  else if(k==="gdopen"){var o=GD.det;dlgClose();gSelect(o.o,o.g)}else if(k==="gddel"){dlgGDel(GD.det.o,GD.det.g)}else if(k==="gdshare"){dlgGShare(GD.det.o,GD.det.g)}else if(k==="gdpub"){dlgGPub(GD.det.o,GD.det.g,!gPub(GD.det.o,GD.det.g))}else if(k==="gdcopy"){dlgToast("Entity group Id has been copied to clipboard")}
  else if(k==="gtgo"){var m=GD.tg.mode;dlgClose();dlgToast(m==="owner"?"Prototype: owner changed":m==="add"?"Prototype: added to the group":"Prototype: moved to the group")}},true);
/* selection bar: the platform's group actions (Change owner · Add to group · Move / Remove — only inside a group · Delete) */
var selBarG0=selBar;selBar=function(){selBarG0();var bar=$(".ep-selbar");if(!bar||!hasGroups()||!NEW())return;if(bar.querySelector("[data-gbulk]"))return;
  var ib=function(ic,t,k){return '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" data-gbulk="'+k+'" title="'+t+'">'+mi(ic)+'</button>'};
  var del=bar.querySelector('[title="Delete selected"]');var h=ib("assignment_ind","Change owner","owner")+ib("add_circle","Add to group","add")+(S.grp?ib("swap_vertical_circle","Move to group","move")+ib("remove_circle","Remove from group","rm"):"");
  if(del)del.insertAdjacentHTML("beforebegin",h);else bar.insertAdjacentHTML("beforeend",h)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gbulk]");if(!b)return;ev.stopPropagation();var k=b.getAttribute("data-gbulk");
  if(k==="rm"){dlgToast("Prototype: removed from “"+S.grp+"”");return}dlgGTarget(k)},true);

/* review 11.12: the row ⋮ gets the platform's group actions too (Change owner · Add to group · Move / Remove inside a group), before Delete */
var menuItemsG0=menuItems;menuItems=function(kind){var it=menuItemsG0(kind);if(kind!=="rowacts"||!hasGroups()||!NEW())return it;
  var g=[{t:"Change owner",ic:"assignment_ind"},{t:"Add to group",ic:"add_circle"}].concat(S.grp?[{t:"Move to group",ic:"swap_vertical_circle"},{t:"Remove from group",ic:"remove_circle"}]:[]);
  var di=-1;it.forEach(function(x,i){if(x&&x.danger&&di<0)di=i});if(di<0)return it.concat(["-"]).concat(g);
  var pre=it.slice(0,di),post=it.slice(di);if(pre.length&&pre[pre.length-1]==="-")pre=pre.slice(0,-1);return pre.concat(pre.length?["-"]:[]).concat(g).concat(["-"]).concat(post)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b)return;var lab=(b.querySelector("span")||b).textContent.trim(),
  k={"Change owner":"owner","Add to group":"add","Move to group":"move","Remove from group":"rm"}[lab];if(!k)return;ev.stopPropagation();ev.preventDefault();closeMenu();
  var row=window.__epMenuFor&&window.__epMenuFor.closest&&window.__epMenuFor.closest("mat-row"),r=row?E().rows[+row.getAttribute("data-row")]:null,nm=r?r.n:"";
  if(k==="rm"){dlgToast("Prototype: "+(nm||"the device")+" removed from “"+S.grp+"”");return}dlgGTarget(k,nm||1)},true);
/* tree captions get ⋮ too: Device groups → Add entity group · Expand all · Collapse all; Customers → Expand all · Collapse all */
/* review 11.12: inside a group the list toolbar has what the platform's group page has — Entity group details, Import, Add from IoT Hub — and "Add group" works */
var toolbarG0=toolbar;toolbar=function(){toolbarG0.apply(this,arguments);var r=$("#epTbRight");if(!r||!NEW()||!hasGroups())return;
  var inG=GV()==="tree"||!!S.grp;if(!inG)return;var ib=function(ic,t,k){return '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" data-gtb="'+k+'" title="'+t+'">'+mi(ic)+'</button>'};
  /* one ⋮ keeps the narrow list toolbar from overflowing; in Hierarchy the tree's + adds groups, so "Add group" goes */
  var ag=r.querySelector(".ep-addgrp");if(ag&&GV()==="tree")ag.remove();
  var h=ib("more_vert","Group actions","more");var ad=r.querySelector(".ep-addbtn");if(ad)ad.insertAdjacentHTML("beforebegin",h);else r.insertAdjacentHTML("beforeend",h)};
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-gtb],.ep-addgrp");if(!t)return;ev.stopPropagation();ev.preventDefault();
  if(t.classList.contains("ep-addgrp")){GD.add={step:1,own:OWN(),n:"",desc:"",sw:"Customer",perm:"Read"};dlgGAdd();return}
  var k=t.getAttribute("data-gtb");if(k==="more"){if($(".ep-gtbm")){closeMenu();return}closeMenu();var gn=S.grp||"All",it=[["settings","Entity group details","det"],["assignment_ind","Share entity group","share"],[gPub(OWN(),S.grp||"")?"reply":"share",gPub(OWN(),S.grp||"")?"Make entity group private":"Make entity group public","pub"],];
    var m=document.createElement("div");m.className="tb-hmenu eg-rowmenu ep2-menu ep-gtbm";m.innerHTML='<div class="ep-gtbm-h">'+q(gn)+(OWN()?' · '+q(OWN()):'')+'</div>'+it.map(function(x){return x==="-"?'<div class="tb-hmenu-sep"></div>':'<button data-gtb="'+x[2]+'">'+mi(x[0])+'<span>'+x[1]+'</span></button>'}).join("");document.body.appendChild(m);
    var rr=t.getBoundingClientRect();m.style.top=(rr.bottom+4)+"px";m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,rr.right-m.offsetWidth))+"px";return}
  closeMenu();if(k==="share"){dlgGShare(OWN(),S.grp||"");return}if(k==="pub"){dlgGPub(OWN(),S.grp||"",!gPub(OWN(),S.grp||""));return}
  if(k==="det")dlgGDet(OWN(),S.grp||"","Details");else if(k==="imp")dlgToast("Prototype: Import "+gEntName()+" into “"+(S.grp||"All")+"”");else dlgToast("Prototype: Add from IoT Hub into “"+(S.grp||"All")+"”")},true);
/* review 14.12: the list search works — filters the rows as you type, keeps its text across renders, shows an empty state */
var toolbarQ0=toolbar;toolbar=function(){toolbarQ0.apply(this,arguments);var i=$("#epTbLeft input");if(i&&S.lq)i.value=S.lq};
var renderListQ0=renderList;renderList=function(){renderListQ0.apply(this,arguments);var t=$("#egTable .ep-tbl");if(!t)return;var old=$("#egTable .ep-lqnone");if(old)old.remove();
  if(S.lq&&!t.querySelector("mat-row"))t.insertAdjacentHTML("beforeend",'<div class="ep-lqnone">No '+E().title.toLowerCase()+' match “'+q(S.lq)+'”</div>')};
document.addEventListener("input",function(ev){var t=ev.target;if(!t.matches||!t.matches("#epTbLeft input"))return;S.lq=t.value;save();renderList()},true);
document.addEventListener("keydown",function(ev){var t=ev.target;if(ev.key==="Escape"&&t.matches&&t.matches("#epTbLeft input")&&S.lq){t.value="";S.lq="";save();renderList()}});
/* review 14.12: State hugs its chip — fixed 108 px set inline like the actions column (the CSS width alone lost to the table's layout) */
var fitColsSt0=fitCols;fitCols=function(){fitColsSt0.apply(this,arguments);if(!NEW())return;$$("#egTable :is(mat-cell,mat-header-cell).mat-column-st").forEach(function(c){["width","min-width","max-width"].forEach(function(k){c.style.setProperty(k,"108px","important")});c.style.setProperty("flex","0 0 108px","important")})};
/* 14.12 review: gateway devices are marked right after the name in the list */
var cellHtmlGw=cellHtml;cellHtml=function(c,r){var h=cellHtmlGw(c,r);if(c[0]!=="n"||S.ent!=="device"||!r||!r.gw)return h;
  return '<span class="ep-ngw"><span class="ep-ngw-t">'+h+'</span><span class="ep-gwtag" title="Gateway: other devices connect through it" aria-label="Gateway">'+mi("router")+'</span></span>'};
/* 14.12 review: Timeline "Charts" variant — plain area charts in the telemetry lanes instead of message dots */
var favCardCh=favCard;favCard=function(r){var h=favCardCh(r);return S.tlm==="chart"?h.replace('<div class="eph-tl">','<div class="eph-tl eph-tl-chart">'):h};
function tlAreas(root){$$(".eph-tl").forEach(function(t){var on=S.tlm==="chart";if(t.classList.contains("eph-tl-chart")!==on)t.classList.toggle("eph-tl-chart",on)});if(S.tlm!=="chart")return;(root||document).querySelectorAll(".eph-tl-chart .eph-tl-lane:not(.eph-tl-attr):not(.eph-tl-fleet) .pl svg polyline").forEach(function(pl){
  var pv=pl.previousElementSibling;if(pv&&pv.classList&&pv.classList.contains("eph-tl-area"))return;var P=(pl.getAttribute("points")||"").trim().split(/\s+/);if(P.length<2)return;
  var x0=P[0].split(",")[0],x1=P[P.length-1].split(",")[0],g=document.createElementNS("http://www.w3.org/2000/svg","polygon");g.setAttribute("class","eph-tl-area");var yb=28*(pl.closest(".pl").parentNode.getBoundingClientRect().bottom-pl.closest("svg").getBoundingClientRect().top)/Math.max(1,pl.closest("svg").getBoundingClientRect().height);if(!isFinite(yb)||yb<28)yb=28;g.setAttribute("points",x0+","+yb.toFixed(1)+" "+P.join(" ")+" "+x1+","+yb.toFixed(1));pl.parentNode.insertBefore(g,pl)})}
epStep(function(){tlAreas()});
if(document.readyState==="complete")tlAreas();else addEventListener("load",function(){tlAreas()},{once:true});
if(!S.tlChDef){S.tlm="chart";S.tlChDef=1;try{save()}catch(e){}}
/* 14.12 review: Details gets a Connectivity row — connection state, transport and credentials type, inactivity timeout; Check connectivity next to it */
var overviewHCN=overviewH;overviewH=function(r){var h=overviewHCN(r);if(S.ent!=="device"||!r||h.indexOf('<span class="epd-k">State')>=0)return h;
  var i=h.indexOf('<span class="epd-k">Owner</span>');if(i<0)i=h.indexOf('<span class="epd-k">Rule chain');if(i<0)return h;var s0=h.lastIndexOf('<div class="epd-row',i),e0=blockEnd(h,s0);if(e0<0)return h;
  var on=r.st!==0,tr=r.gw?"MQTT · gateway API":"MQTT",st='<span>'+(on?'<b class="eph-cn-on">Active</b>':'<b class="eph-cn-off">Inactive</b>')+'</span>';
  var row='<div class="epd-row epd-hrow eph-cnrow"><span class="epd-k">State<span class="epd-hint">Inactive after 10 min without data</span></span><span class="epd-v"><span class="eph-cnv">'+st+'</span><button class="eph-rowact" data-act="Check connectivity" title="Check connectivity">Check connectivity</button></span></div>'+
    '<div class="epd-row epd-hrow eph-crrow"><span class="epd-k">Credentials<span class="epd-hint">Transport set by the device profile</span></span><span class="epd-v"><span class="eph-cnv"><span>Access token <span class="eph-dim">· '+tr+'</span></span></span><button class="eph-rowact" data-act="Manage credentials" title="Manage credentials">Manage credentials</button></span></div>';
  return h.slice(0,e0)+row+h.slice(e0)};
if(typeof HSIC!=="undefined"){HSIC.State="network_check";HSIC.Credentials="security"}
/* 14.12 review: no ⋮ in the Connection & data header — Check connectivity and Credentials live in Details */
var favCardNoMore=favCard;favCard=function(r){var h=favCardNoMore(r);return h?h.replace(/<button class="mdc-icon-button mat-mdc-icon-button eph-ic eph-tlmore"[\s\S]*?<\/button>/,""):h};
/* 14.12 review: Add entity group in one step — name, description and a "Make public" switch; sharing stays in the group's ⋮ (Share entity group) */
function epSwitch(on,attr,label){return '<mat-slide-toggle class="mat-mdc-slide-toggle mat-primary ep-dlgsw" '+attr+'><div class="mdc-form-field mat-internal-form-field"><button class="mdc-switch'+(on?' mdc-switch--selected mdc-switch--checked':' mdc-switch--unselected')+'" role="switch" type="button" aria-checked="'+(on?'true':'false')+'"><span class="mdc-switch__track"></span><span class="mdc-switch__handle-track"><span class="mdc-switch__handle"><span class="mdc-switch__shadow"><span class="mdc-elevation-overlay"></span></span><span class="mdc-switch__ripple"></span><span class="mdc-switch__icons"><svg class="mdc-switch__icon mdc-switch__icon--on" viewBox="0 0 24 24"><path d="M19.69,5.23L8.96,15.96l-4.23-4.23L2.96,13.5l6,6L21.46,7L19.69,5.23z"></path></svg><svg class="mdc-switch__icon mdc-switch__icon--off" viewBox="0 0 24 24"><path d="M20 13H4v-2h16v2z"></path></svg></span></span></span></button><label class="mdc-label">'+label+'</label></div></mat-slide-toggle>'}
dlgGAdd=function(){var d=GD.add,e=E(),ownL=d.own?d.own+" (Customer)":"Tenant";d.step=1;if(!d.shDef){d.sw="No one";d.shDef=1}
  var body=dlgField("Name*",d.n||"").replace("<input",'<input data-gf="n" placeholder="Name"')+dlgField("Description",d.desc||"","",1).replace("<textarea",'<textarea data-gf="desc"').replace('rows="6"','rows="3"')+
    '<div class="ep-dlg-pubrow">'+epSwitch(!!d.pub,'data-gpubsw="1"',"Make public")+'<div class="ep-dlg-hint">'+(d.pub?'Anyone with the link can see this group and its '+e.title.toLowerCase()+', without signing in.':'Only users with access to the group see it.')+'</div></div>'+
    gAddShare(d)+'<div class="ep-dlg-hint">Owner: <b>'+q(ownL)+'</b> · '+(e.name||e.title)+' group</div>';
  dlgOpen("Add entity group",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Add","gadd",1,!(d.n||"").trim()),"ep-dlg-gadd")};
document.addEventListener("click",function(ev){var s=ev.target.closest&&ev.target.closest(".ep-dlg-gadd [data-gpubsw]");if(!s||!GD.add)return;ev.stopPropagation();ev.preventDefault();
  var n=$('.ep-dlg-gadd [data-gf="n"]'),de=$('.ep-dlg-gadd [data-gf="desc"]');if(n)GD.add.n=n.value;if(de)GD.add.desc=de.value;GD.add.pub=!GD.add.pub;dlgGAdd()},true);
/* the new group takes the switch's visibility */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-gadd [data-dlg="gadd"]');if(!b||!GD.add)return;var d=GD.add,n=(d.n||"").trim();if(n&&d.pub){gSet("gpub",d.own,n,1);setTimeout(show,0)}},true);
/* 14.12 review: the Share step's content moves into the same dialog — "Share with" starts at No one; permissions appear once someone is picked */
function gAddShare(d){var sw=d.sw||"No one",cl=gCustList();
  return '<div class="ep-dlg-sub">Share with</div>'+dlgToggle("gsw",["No one","Customer","All users"],sw)+
    (sw==="Customer"?gSelectHtml("Customer*",cl.length?cl:["No customers"],d.cust||cl[0],'data-gf="cust"'):sw==="All users"?'<div class="ep-dlg-hint">Every user of this tenant gets access</div>':'')+
    (sw!=="No one"?'<div class="ep-dlg-sub">Permissions</div>'+dlgToggle("gperm",["Read","Write","Other"],d.perm||"Read")+((d.perm||"Read")==="Other"?gSelectHtml("Role*",["Select a role…","Tenant administrator","Customer user","Read only"],d.role||"Select a role…",'data-gf="role"'):''):'')}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-gadd [data-dlg="gadd"]');if(!b||!GD.add)return;var d=GD.add,n=(d.n||"").trim();
  if(n&&d.sw&&d.sw!=="No one"){gSet("gshare",d.own,n,(d.sw==="Customer"?(d.cust||gCustList()[0]||"Customer"):"All users")+" · "+(d.perm||"Read"))}},true);
/* 14.12 review: General access, flattened (Google Docs "General access" pattern) — no nested menus.
   One row: [icon] [Private ▾ | Customer ▾]  with  [All users ▾] under it  and  [Read ▾] on the right. Each trigger opens one short list.
   Covers the platform's Share step: Customer*, All users / user group*, Read · Write · Other (+ Role). No Public: the platform makes a group public only from its ⋮. */
var GUG=["Customer Administrators","Customer Users"],GROLES=["Entity Group Read-only User"];
var GPERM={Read:"View the group and its entities",Write:"View and change them",Other:"Pick a role"};
function gAccSync(d){d.sw=d.share?"Customer":"No one"}
function gAccRow(d){var cl=gCustList(),cust=d.cust||"",lvl=d.perm||"Read",who=d.allUsers!==false?"All users":(d.ugroup||"Pick a user group");
  var chk=function(on){return on?mi("check","ep-acccheck"):""},m=d.menu,menu="";
  var trg=function(k,label,cls){return '<button type="button" class="ep-acctrg '+(cls||"")+(m===k?' on':'')+'" data-gm="'+k+'">'+label+mi("arrow_drop_down")+'</button>'};
  if(m==="who")menu='<div class="ep-accmenu ep-accm-who"><button type="button" class="ep-accit" data-gwho="__priv">'+mi("lock")+'<span class="t">Private<small>Not shared with any customer</small></span>'+chk(!d.share)+'</button><i class="ep-accsep"></i><div class="ep-acch">Share with customer</div>'+
    (cl.length?cl:["No customers"]).map(function(c){return '<button type="button" class="ep-accit" data-gwho="'+q(c)+'">'+mi("supervisor_account")+'<span class="t">'+q(c)+'</span>'+chk(d.share&&c===cust)+'</button>'}).join("")+'</div>';
  if(m==="users")menu='<div class="ep-accmenu ep-accm-users"><button type="button" class="ep-accit" data-gusr="__all"><span class="t">All users</span>'+chk(d.allUsers!==false)+'</button><i class="ep-accsep"></i><div class="ep-acch">User group</div>'+
    GUG.map(function(g){return '<button type="button" class="ep-accit" data-gusr="'+q(g)+'"><span class="t">'+q(g)+'</span>'+chk(d.allUsers===false&&d.ugroup===g)+'</button>'}).join("")+'</div>';
  if(m==="perm")menu='<div class="ep-accmenu ep-accm-perm">'+["Read","Write","Other"].map(function(l){return '<button type="button" class="ep-accit" data-gperm="'+l+'"><span class="t">'+l+'<small>'+GPERM[l]+'</small></span>'+chk(l===lvl)+'</button>'}).join("")+'</div>';
  var main=d.share?trg("who",q(cust))+'<small class="ep-accsub2">Shared with this customer</small>':trg("who","Private")+'<small class="ep-accsub2">Not shared with any customer</small>';
  return '<div class="ep-dlg-sub">General access</div><div class="ep-accwrap"><div class="ep-accrow2"><span class="ep-accic">'+mi(d.share?"supervisor_account":"lock")+'</span><span class="ep-acctx2">'+main+'</span>'+
    (d.share?'<span class="ep-accrt"><span class="ep-acclab"><span class="ep-acclabt">Users</span>'+trg("users",mi("group","ep-acctic")+q(who),"box")+'</span><span class="ep-acclab"><span class="ep-acclabt">Permissions</span>'+trg("perm",mi("key","ep-acctic")+lvl,"box")+'</span></span>':'')+'</div>'+menu+'</div>'}
dlgGAdd=function(){var d=GD.add,e=E(),ownL=d.own?d.own+" (Customer)":"Tenant";d.step=1;d.pub=false;gAccSync(d);
  var ok=(d.n||"").trim()&&(!d.share||(d.cust&&(d.allUsers!==false||d.ugroup)&&(d.perm!=="Other"||d.role)));
  var body=dlgField("Name*",d.n||"").replace("<input",'<input data-gf="n" placeholder="Name"')+dlgField("Description",d.desc||"","",1).replace("<textarea",'<textarea data-gf="desc"').replace('rows="6"','rows="3"')+
    gAccRow(d)+(d.share&&d.perm==="Other"?gSelectHtml("Role*",["Select a role…"].concat(GROLES),d.role||"Select a role…",'data-gf="role"'):'')+
    '<div class="ep-dlg-hint">Owner: <b>'+q(ownL)+'</b> · '+(e.name||e.title)+' group</div>';
  dlgOpen("Add entity group",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Add","gadd",1,!ok),"ep-dlg-gadd")};
document.addEventListener("change",function(ev){var f=ev.target.closest&&ev.target.closest('.ep-dlg-gadd select[data-gf="role"]');if(!f||!GD.add)return;GD.add.role=f.value==="Select a role…"?"":f.value;dlgGAdd()},true);
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest||!GD.add||!t.closest(".ep-dlg-gadd"))return;var d=GD.add,x;
  var keep=function(){var n=$('.ep-dlg-gadd [data-gf="n"]'),de=$('.ep-dlg-gadd [data-gf="desc"]');if(n)d.n=n.value;if(de)d.desc=de.value};
  var go=function(){ev.stopPropagation();ev.preventDefault();keep()},fin=function(){d.menu=null;dlgGAdd()};
  if((x=t.closest("[data-gm]"))){go();var k=x.getAttribute("data-gm");d.menu=d.menu===k?null:k;dlgGAdd();return}
  if((x=t.closest("[data-gwho]"))){go();var w=x.getAttribute("data-gwho");if(w==="__priv")d.share=false;else{d.share=true;d.cust=w;if(d.allUsers==null)d.allUsers=true}fin();return}
  if((x=t.closest("[data-gusr]"))){go();var u=x.getAttribute("data-gusr");if(u==="__all"){d.allUsers=true;d.ugroup=""}else{d.allUsers=false;d.ugroup=u}fin();return}
  if((x=t.closest("[data-gperm]"))){go();d.perm=x.getAttribute("data-gperm");if(d.perm!=="Other")d.role="";fin();return}
  if(d.menu&&!t.closest(".ep-accmenu")){keep();d.menu=null;dlgGAdd()}},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-gadd [data-dlg="gadd"]');if(!b||!GD.add)return;var d=GD.add,n=(d.n||"").trim();
  if(n&&d.share&&d.cust)gSet("gshare",d.own,n,d.cust+" · "+(d.allUsers!==false?"All users":d.ugroup)+" · "+(d.perm==="Other"?d.role:(d.perm||"Read")))},true);
/* 14.12 review: the Add entity group form as table rows — label on the left, input on the right, full-width dividers (like Details) */
dlgGAdd=function(){var d=GD.add,e=E(),ownL=d.own?d.own+" (Customer)":"Tenant";d.step=1;d.pub=false;gAccSync(d);
  var ok=(d.n||"").trim()&&(!d.share||(d.cust&&(d.allUsers!==false||d.ugroup)&&(d.perm!=="Other"||d.role)));
  var row=function(k,v,cls){return '<div class="ep-gfr'+(cls?' '+cls:'')+'"><span class="k">'+k+'</span><div class="v">'+v+'</div></div>'};
  var acc=gAccRow(d).replace('<div class="ep-dlg-sub">General access</div>','');
  var body='<div class="ep-gform">'+
    row("Name*",'<input class="ep-gfin" data-gf="n" placeholder="Group name" value="'+q(d.n||"")+'" spellcheck="false">')+
    row("Description",'<textarea class="ep-gfin" data-gf="desc" rows="2" placeholder="Optional" spellcheck="false">'+q(d.desc||"")+'</textarea>')+
    row("General access",acc,"acc")+
    (d.share&&d.perm==="Other"?row("Role*",gSelectHtml("",["Select a role…"].concat(GROLES),d.role||"Select a role…",'data-gf="role"').replace('<span class="l"></span>','')):'')+
    row("Owner",'<span class="ep-gfro">'+q(ownL)+' · '+(e.name||e.title)+' group</span>')+'</div>';
  dlgOpen("Add entity group",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Add","gadd",1,!ok),"ep-dlg-gadd ep-dlg-gform")};
/* 14.12 review: the Relations view switch lives in the A/B panel; the tab shows no bar above the diagram */
if(!S.relv)S.relv="diagram";
/* 14.12 review: a parent / child in Relations opens that entity (same screen, Relations tab kept so the hierarchy can be walked) */
function relOpen(type,name){var ent={Device:"device",Asset:"asset"}[type];if(!ent||!ENT[ent]){dlgToast("Open "+type.toLowerCase()+" \u201c"+name+"\u201d");return}
  S.ent=ent;var e=E(),i=-1;e.rows.forEach(function(r,j){if(i<0&&r.n===name)i=j});
  if(i<0){e.rows.push(ent==="asset"?{n:name,p:/^Floor|^Building/.test(name)?"Buildings":"Office Rooms",c:"2026-06-30 13:47:08",gr:[],kind:"room"}:{n:name,p:"default",c:"2026-10-30 16:22:41",st:1,gr:[],kind:"thermo"});i=e.rows.length-1}
  S.row=i;S.sub="";if(S.screen==="list")S.screen="panel";save();show();
  setTimeout(function(){var t=[].filter.call(document.querySelectorAll("#egDrawer a.mdc-tab,.eg-pagecard a.mdc-tab"),function(x){return x.offsetParent&&x.textContent.trim()==="Relations"})[0];if(t&&!t.classList.contains("mdc-tab--active"))t.click()},0)}
/* 14.12 review: Add parent / Add child open a dialog (platform "Add relation": direction, relation type, entity type, entity(ies), additional info JSON),
   with the direction already set by where it was opened and a live preview of the relation. Same row form as Add entity group. */
var RELTYPES=["Contains","Manages","Uses","Supports","Created"],RELET=["Asset","Device","Entity view","Customer"];
function relEnts(et){var k={Asset:"asset",Device:"device",Customer:"customer","Entity view":"entityView"}[et],e=k&&ENT[k];return e?e.rows.slice(0,40).map(function(x){return x.n}):[]}
/* 23.12 (15): Add parent / Add child reworked.
   - Relation type: the platform suggests Contains and Manages (ui-ngx relation.models.ts RelationTypes) and accepts any typed type — shown as
     Contains · Manages · Custom, so that people learn their own types are possible.
   - the relation line is a grey row with entity pills; the other side's type is a switch; the entity is picked in a table with a search;
     Additional info sits under the type to leave the room to the table. */
var RELIC={Asset:"domain",Device:"memory","Entity view":"view_quilt",Customer:"supervisor_account"};
function relPill(n,et){return '<span class="ep-ald-ent ep-relpill" data-pal="'+(et==="Asset"?"asset":"device")+'">'+mi(RELIC[et]||"memory")+'<span class="t">'+q(n)+'</span></span>'}
function relRows(et){var k={Asset:"asset",Device:"device",Customer:"customer","Entity view":"entityView"}[et],e=k&&ENT[k];return e?e.rows.slice(0,120).map(function(x){return {n:x.n,p:x.p||""}}):[]}
function relEff(d){return d.custom?String(d.ctype||"").trim():d.type}
function relPrevH(d,r){var myT={device:"Device",asset:"Asset",customer:"Customer"}[S.ent]||"Device",me=relPill(r.n,myT),other=d.ent?relPill(d.ent,d.et):'<span class="ep-relpill-ph">'+mi(RELIC[d.et]||"memory")+'Select '+(d.et==="Asset"||d.et==="Entity view"?"an ":"a ")+d.et.toLowerCase()+'</span>',arrow='<span class="eph-relprev-t">'+q(relEff(d)||"type")+mi("arrow_forward")+'</span>';return d.dir==="up"?other+arrow+me:me+arrow+other}
function relListH(d){var s=String(d.q||"").trim().toLowerCase(),rows=relRows(d.et).filter(function(x){return !s||x.n.toLowerCase().indexOf(s)>=0});
  if(!rows.length)return '<div class="ep-relnone">'+(s?"Nothing found":"No "+d.et.toLowerCase()+"s yet")+'</div>';
  return rows.map(function(x){var on=x.n===d.ent;return '<button type="button" class="ep-relrow'+(on?' sel':'')+'" role="option" aria-selected="'+on+'" data-relpick="'+q(x.n)+'"><i class="rb" aria-hidden="true"></i><span class="n"><span>'+q(x.n)+'</span></span><span class="p">'+q(x.p)+'</span></button>'}).join("")}
function relSync(){var d=GD.rel,r=rec();if(!d||!r)return;var pv=$(".ep-dlg-reladd .eph-relprev"),ls=$(".ep-dlg-reladd .ep-rellist"),b=$('.ep-dlg-reladd [data-dlg="reladdgo"]');if(pv)pv.innerHTML=relPrevH(d,r);if(ls)ls.innerHTML=relListH(d);if(b)b.disabled=!(d.ent&&relEff(d))}
function dlgRelAdd(dir){var r=rec();GD.rel=GD.rel&&GD.rel.open&&GD.rel.dir===dir?GD.rel:{dir:dir,type:"Contains",custom:0,ctype:"",et:dir==="up"?"Asset":"Device",ent:"",info:"",q:"",open:1};var d=GD.rel;
  var row=function(k,v,cls){return '<div class="ep-gfr'+(cls?' '+cls:'')+'"><span class="k">'+k+'</span><div class="v">'+v+'</div></div>'};
  var seg=function(name,opts,cur,lab){return '<div class="ep-rad" role="radiogroup" aria-label="'+lab+'">'+opts.map(function(o){return '<label><input type="radio" name="'+name+'" value="'+q(o)+'"'+(cur===o?' checked':'')+'><span>'+q(o)+'</span></label>'}).join("")+'</div>'};
  var who=dir==="up"?"Parent":"Child";
  var body='<div class="ep-gform">'+row("Relation",'<div class="eph-relprev">'+relPrevH(d,r)+'</div>',"eph-relprow")+
    row("Relation type*",seg("relt",["Contains","Manages","Custom"],d.custom?"Custom":d.type,"Relation type")+(d.custom?'<input class="ep-gfin ep-relct" data-rx="ctype" aria-label="Your relation type" placeholder="Type your own, e.g. Powers" value="'+q(d.ctype||"")+'" autocomplete="off">':'')+'<div class="ep-radnote">Contains and Manages are the suggested types. You can also use your own: pick Custom and type its name.</div>')+
    row("Additional info",'<textarea class="ep-gfin" data-rf="info" rows="1" placeholder="Optional JSON, e.g. {&quot;zone&quot;: &quot;north&quot;}" spellcheck="false">'+q(d.info||"")+'</textarea>')+
    row(who+" type",'<div class="ep-rad ep-radic" role="radiogroup" aria-label="'+who+' type">'+RELET.map(function(o){return '<label><input type="radio" name="relet" value="'+q(o)+'"'+(d.et===o?' checked':'')+'>'+mi(RELIC[o]||"memory")+'<span>'+q(o)+'</span></label>'}).join("")+'</div>',"ep-relett")+
    row(who+"*",'<div class="ep-relpick"><label class="ep-relsearch">'+mi("search")+'<input data-rx="q" aria-label="Search" placeholder="Search '+d.et.toLowerCase()+'s" value="'+q(d.q||"")+'" autocomplete="off"></label><div class="ep-relhead"><span></span><span>Name</span><span>'+(d.et==="Customer"?"":"Profile")+'</span></div><div class="ep-rellist" role="listbox" aria-label="'+who+'">'+relListH(d)+'</div></div>',"ep-relprow2")+'</div>';
  dlgOpen(dir==="up"?"Add parent":"Add child",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Add","reladdgo",1,!(d.ent&&relEff(d))),"ep-dlg-gadd ep-dlg-gform ep-dlg-reladd");
  if(d.focus){var f=$(".ep-dlg-reladd "+d.focus);d.focus="";if(f)try{f.focus()}catch(e){}}}
document.addEventListener("change",function(ev){var t=ev.target,d=GD.rel;if(!d||!t.closest||!t.closest(".ep-dlg-reladd"))return;var inf=$('.ep-dlg-reladd [data-rf="info"]');
  if(t.name==="relt"){ev.stopPropagation();if(inf)d.info=inf.value;if(t.value==="Custom"){d.custom=1;d.focus=".ep-relct"}else{d.custom=0;d.type=t.value}dlgRelAdd(d.dir);return}
  if(t.name==="relet"){ev.stopPropagation();if(inf)d.info=inf.value;d.et=t.value;d.ent="";d.q="";dlgRelAdd(d.dir)}},true);
document.addEventListener("input",function(ev){var t=ev.target,d=GD.rel;if(!d||!t.getAttribute||!t.closest(".ep-dlg-reladd"))return;var k=t.getAttribute("data-rx");if(!k)return;ev.stopPropagation();d[k]=t.value;relSync()},true);
window.addEventListener("click",function(ev){var d=GD.rel;if(!d||!ev.target.closest)return;var b=ev.target.closest(".ep-dlg-reladd [data-relpick]");if(b){ev.preventDefault();ev.stopPropagation();var n=b.getAttribute("data-relpick");d.ent=d.ent===n?"":n;relSync();return}
  if(ev.target.closest('.ep-dlg-reladd [data-dlg="reladdgo"]'))d.type=relEff(d)||d.type},true);
document.addEventListener("change",function(ev){var f=ev.target.closest&&ev.target.closest(".ep-dlg-reladd [data-rf]");if(!f||!GD.rel)return;ev.stopPropagation();var k=f.getAttribute("data-rf"),d=GD.rel,inf=$('.ep-dlg-reladd [data-rf="info"]');if(inf)d.info=inf.value;
  if(k==="et"){d.et=f.value;d.ent=""}else if(k==="ent")d.ent=f.value==="Select…"?"":f.value;else if(k==="type")d.type=f.value;if(k!=="info")dlgRelAdd(d.dir)},true);
document.addEventListener("input",function(ev){var f=ev.target.closest&&ev.target.closest('.ep-dlg-reladd [data-rf="info"]');if(f&&GD.rel)GD.rel.info=f.value},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-reladd [data-dlg]');if(!b||!GD.rel)return;var k=b.getAttribute("data-dlg");
  if(k==="close"){GD.rel=null;return}
  if(k!=="reladdgo")return;ev.stopPropagation();ev.preventDefault();var d=GD.rel,r=rec();if(!d.ent)return;S.relx=S.relx||{};var key=S.ent+"|"+r.n;(S.relx[key]=S.relx[key]||[]).push([d.dir,d.type,d.et,d.ent]);
  GD.rel=null;dlgClose();save();show();dlgToast((d.dir==="up"?"Parent":"Child")+" “"+d.ent+"” added")},true);
/* 14.12 review: the header says it is a gateway — a "Gateway" tag next to the state */
var statusChipGw=statusChip;statusChip=function(r){var h=statusChipGw(r);if(S.ent!=="device"||!r||!r.gw)return h;
  return '<span class="eph-gwchip" title="Gateway: other devices connect through it" role="img" aria-label="Gateway">'+mi("router")+'</span>'+h}; /* review: gateway first, then the state */
/* 14.12 review: Copy <entity> ID moves from ⋮ into the header as an icon button (before ⋮) */
var menuItemsNoCID=menuItems;menuItems=function(k){var it=menuItemsNoCID(k);if(k!=="delH")return it;it=it.filter(function(x){return !(x&&x.ic==="content_copy"&&/ ID$/.test(x.t))});
  while(it.length&&it[0]==="-")it.shift();while(it.length&&it[it.length-1]==="-")it.pop();return it.filter(function(x,i){return !(x==="-"&&it[i-1]==="-")})};
var hDelMoreCID=hDelMore;hDelMore=function(){var nm=E().name||"entity";return '<button class="eph-copyid" title="Copy '+nm.toLowerCase()+' ID" data-copyid>'+mi("content_copy")+'<span>Copy ID</span></button>'+hDelMoreCID()};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-copyid]");if(!b)return;ev.stopPropagation();ev.preventDefault();
  try{var pr=navigator.clipboard&&navigator.clipboard.writeText("784f394c-42b6-435a-983c-b7beff2784f9");if(pr&&pr.catch)pr.catch(function(){})}catch(e){}dlgToast((E().name||"Entity")+" ID copied to clipboard")},true);
/* 14.12 review: a facts block under the header — Profile, Groups, Connection (device), ID — label + outlined chips; ID copies on click.
   Replaces the header "Copy ID" button. */
function factId(r){var h=0,s=(r&&r.n)||"";for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;var x=("00000000"+h.toString(16)).slice(-8)+("0000"+((h*7)>>>0).toString(16)).slice(-4);return x.slice(0,4)+"…"+x.slice(-4)}
function factsHTML(r){if(!r||V()!=="h")return "";var f=[],chip=function(t,attr){return '<span class="eph-fchip"'+(attr||"")+'>'+t+'</span>'};
  if(r.p)f.push(['Profile',chip('<a class="ep-link">'+q(r.p)+'</a>')]);
  if(r.gr&&r.gr.length)f.push(['Groups',r.gr.slice(0,3).map(function(g){return chip(q(g))}).join("")+(r.gr.length>3?chip("+"+(r.gr.length-3)):"")]);
  if(S.ent==="device")f.push(['Connection',chip(r.gw?"MQTT — gateway API":"MQTT — access token")]);
  if(r.cust)f.push(['Customer',chip(q(r.cust))]);
  f.push(['ID',chip('<code>'+factId(r)+'</code>'+mi("content_copy"),' data-copyid title="Copy '+(E().name||"entity").toLowerCase()+' ID" role="button" tabindex="0"')]);
  return '<div class="eph-facts">'+f.map(function(x){return '<span class="eph-fact"><span class="k">'+x[0]+'</span>'+x[1]+'</span>'}).join("")+'</div>'}
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{document.querySelectorAll(".eph-facts").forEach(function(n){n.remove()});
  var r=rec();["#egDrawer header.eph-head",".eg-pagecard header.eph-head"].forEach(function(sel){var hd=document.querySelector(sel);if(!hd||!hd.offsetParent)return;var t=document.createElement("div");t.innerHTML=factsHTML(r);if(t.firstChild)hd.insertAdjacentElement("afterend",t.firstChild)})}catch(e){}return x}})();
hDelMore=hDelMoreCID; /* the header Copy ID button gives way to the ID chip */
/* 14.12 review: choosing another credentials type now sticks — Save is enabled once the type or a field changes, and the device shows the new type
   (Credentials row in Details, Connection chip in the facts block) */
var CREDL={token:"Access token",x509:"X.509 certificate",mqtt:"MQTT Basic"};
function credOf(r){return (S.credt||{})[r&&r.n]||"token"}
var dlgCredSt=dlgCred;dlgCred=function(r){var open=!!$(".ep-dlg-cred");if(!open)DLG.cred=credOf(r);dlgCredSt(r);
  var sv=$('.ep-dlg-cred [data-dlg="save"]');if(sv)sv.disabled=DLG.cred===credOf(r);
  $$(".ep-dlg-cred input,.ep-dlg-cred textarea").forEach(function(x){x.setAttribute("data-credf","1")})};
DLGMAP["manage credentials"]=DLGMAP.credentials=dlgCred;
document.addEventListener("input",function(ev){var f=ev.target.closest&&ev.target.closest(".ep-dlg-cred [data-credf]");if(!f)return;var sv=$('.ep-dlg-cred [data-dlg="save"]');if(sv)sv.disabled=false},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-cred [data-dlg="save"]');if(!b||b.disabled)return;var r=rec();if(!r)return;
  var ch=DLG.cred!==credOf(r);S.credt=S.credt||{};S.credt[r.n]=DLG.cred;save();setTimeout(function(){show();dlgToast(ch?"Credentials type changed to "+CREDL[DLG.cred]:"Credentials updated")},0)},true);
/* show the stored type */
var overviewHCR=overviewH;overviewH=function(r){var h=overviewHCR(r);if(S.ent!=="device"||!r)return h;return h.replace(/(<div class="epd-row epd-hrow eph-crrow">[\s\S]*?<span class="eph-cnv"><span>)Access token /,"$1"+CREDL[credOf(r)]+" ")};
var factsHTMLCR=factsHTML;factsHTML=function(r){var h=factsHTMLCR(r);if(S.ent!=="device"||!r)return h;var c=credOf(r);return c==="token"?h:h.replace(/MQTT — access token/,"MQTT — "+{x509:"X.509 certificate",mqtt:"username / password"}[c])};
/* 14.12 review: two variants in A/B — Header facts (Off / On) and Details (Rows / Sections, the grouped layout from the proposal) */
if(!S.dvDef){S.dvar="sections";S.hfacts="off";S.dvDef=1}
var factsHTMLV=factsHTML;factsHTML=function(r){return S.hfacts==="on"?factsHTMLV(r):""};
hDelMore=function(){return (S.hfacts==="on"?"":hDelMoreCIDBtn())+hDelMoreCID()};
function hDelMoreCIDBtn(){var nm=E().name||"entity";return '<button class="eph-copyid" title="Copy '+nm.toLowerCase()+' ID" data-copyid>'+mi("content_copy")+'<span>Copy ID</span></button>'}
/* 15.12 review: Details · Sections — Edit per block (General details, Firmware & software inline; Organization opens Manage owner and groups) */
var overviewHSec=overviewH;overviewH=function(r){if(S.dvar!=="sections"||!r||["device","asset"].indexOf(S.ent)<0)return overviewHSec(r);
  var blk=(S.dEdit===0&&S.dBlk)?S.dBlk:"",eRows={};
  var rowMap=function(sec){var m={};(sec.match(/<div class="epd-row[^"]*">[\s\S]*?<\/span><\/div>/g)||[]).forEach(function(x){var k=(x.match(/<span class="epd-k">([^<]*)/)||[])[1];if(k)m[k.trim()]=x});return m};
  if(blk){var eh=overviewHSec(r),ei=eh.indexOf('<div class="epd-sec editing">');if(ei>=0){var ee=blockEnd(eh,ei);if(ee>0)eRows=rowMap(eh.slice(ei,ee))}}
  var sv=S.dEdit;if(blk)S.dEdit=false;var h=overviewHSec(r);S.dEdit=sv;
  var i=h.indexOf('<div class="epd-sec">');if(i<0)return h;var e=blockEnd(h,i);if(e<0)return h;var sec=h.slice(i,e);if(sec.indexOf('data-dmode="edit"')<0||/editing/.test(sec))return h;
  var hd=sec.match(/^<div class="epd-sec"><div class="epd-sech">[\s\S]*?<\/div>/);if(!hd)return h;var rows={};(sec.match(/<div class="epd-row[^"]*">[\s\S]*?<\/div>/g)||[]).forEach(function(x){var k=(x.match(/<span class="epd-k">([^<]*)/)||[])[1];if(k)rows[k.trim()]=x});
  var row=function(k,v){return '<div class="epd-row"><span class="epd-k">'+k+'</span><span class="epd-v">'+v+'</span></div>'},pick=function(k){var x=rows[k];delete rows[k];return x||""};
  var edb=function(key){return blk?'':'<button class="mdc-button epd-edit eph-bedit" data-dblk="'+key+'">'+mi("edit")+'<span class="mdc-button__label">Edit</span></button>'};
  var sub=function(t,key){return '<div class="eph-dsub'+(key&&blk===key?' on':'')+'"><span>'+t+'</span>'+(key?'<span class="flex-1"></span>'+(blk===key?'<span class="eph-bmode">'+mi("edit")+'Edit mode</span>':edb(key)):'')+'</div>'};
  var foot='<div class="epd-sfoot"><button class="mdc-button mdc-button--outlined" data-dmode="cancel"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated epd-save" data-dmode="save" disabled><span class="mdc-button__label">Save</span></button></div>';
  var blkWrap=function(key,html){return blk===key?'<div class="epd-sec editing eph-dblk">'+html+foot+'</div>':html};
  var er=function(k,fallback){return eRows[k]||fallback};
  var nm=E().name||"Entity",desc=(typeof DEMODESC!=="undefined"&&DEMODESC[r.kind])||"—",isG=blk==="general";
  var prof=S.ent==="device"?"Device profile":"Asset profile";
  var gen=isG?er("Name",row("Name",q(r.n)))+er("Label",r.lbl?row("Label",q(r.lbl)):"")+er("Description",row("Description",q(desc)))+er(prof,pick(prof))+er("Is gateway",pick("Is gateway"))
            :row("Name",q(r.n))+(r.lbl?row("Label",q(r.lbl)):"")+row("Description",q(desc))+pick(prof)+pick("Is gateway")+row("Created",q(r.c||"—"));
  if(isG){pick(prof);pick("Is gateway")}
  var hdr=hd[0].replace(/<span>Details<\/span>/,"<span>General details</span>").replace(/<button[^>]*data-dmode="edit"[\s\S]*?<\/button>/,blk?'':edb("general"));
  if(isG)hdr=hdr.replace(/<span class="flex-1"><\/span>/,'<span class="flex-1"></span><span class="eph-bmode">'+mi("edit")+'Edit mode</span>');
  var out=hdr+blkWrap("general",gen);
  if(S.ent==="device"){var cnV=pick("State"),crV=pick("Credentials");out+=sub("Connection","conn")+(blk==="conn"?blkWrap("conn",cnV+credEditRow(r)):cnV+crV)}
  var ownV=pick("Owner");if(r.cust)ownV=ownV.replace(/(<span class="epd-v">)[\s\S]*?(<button|<\/span><\/div>$)/,function(m,a,b){return a+'<a class="ep-link">'+q(r.cust)+'</a>'+(b==="<button"?"<button":"</span></div>")});out+=sub("Organization","org")+(blk==="org"?blkWrap("org",orgEditRows(r)):ownV+row("Groups",(r.gr&&r.gr.length)?r.gr.map(function(g){return '<a class="ep-link">'+q(g)+'</a>'}).join('<span class="eph-dim">,&nbsp;</span>'):'<span class="eph-dim">Not in any group</span>'));
  out=out.replace(/<button class="eph-rowact"[^>]*data-act="(Manage owner and groups|Manage credentials)"[^>]*>[\s\S]*?<\/button>/g,""); /* review: edited inline from the block's Edit */
  var otaS=(S.ota||{})[r.n]||{};
  if(S.ent==="device"){var fw=blk==="fw"?otaEditRows(r)+row("Reported firmware",r.sw?q(r.sw):"—")
      :row("Assigned firmware",'<span class="eph-dim">None assigned</span>')+row("Assigned software",'<span class="eph-dim">None assigned</span>')+row("Reported firmware",r.sw?q(r.sw):"—");
    out+=sub("Firmware &amp; software","fw")+blkWrap("fw",fw)}
  pick("Assigned firmware");pick("Assigned software");
  var rest=Object.keys(rows).map(function(k){return rows[k]}).join("");if(rest)out+=sub("Processing")+rest;
  var bal=(out.match(/<div\b/g)||[]).length-(out.match(/<\/div>/g)||[]).length;while(bal-->0)out+='</div>';
  return h.slice(0,i)+'<div class="epd-sec eph-dsecs'+(blk?' eph-bedit-on':'')+'">'+out+'</div>'+h.slice(e)};
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-dblk],[data-dmode]");if(!t)return;
  if(t.hasAttribute("data-dmode")){S.dBlk="";save();return}
  ev.stopPropagation();ev.preventDefault();var k=t.getAttribute("data-dblk");
  S.dBlk=k;S.dEdit=0;save();show()},true);
/* 14.12 review: actions in Details · Sections — Assign firmware / software (OTA packages), Rule chain → Edit in profile */
var OTAPK={firmware:["Thermostat FW 1.4.2","Thermostat FW 1.5.0","AM308 FW 2.1"],software:["Gateway agent 3.6.2","Gateway agent 3.7.0"]};
var overviewHOTA=overviewH;overviewH=function(r){var h=overviewHOTA(r);if(S.ent!=="device"||!r||h.indexOf("eph-dsecs")<0)return h;var o=(S.ota||{})[r.n]||{};
  ["firmware","software"].forEach(function(k){var lab="Assigned "+k,re=new RegExp('(<span class="epd-k">'+lab+'</span><span class="epd-v">)<span class="eph-dim">None assigned</span>');
    h=h.replace(re,'$1'+(o[k]?q(o[k]):'<span class="eph-dim">None assigned</span>')+'<button class="eph-rowact" data-ota="'+k+'">'+(o[k]?"Change":"Assign")+'</button>')});
  h=h.replace(/(<span class="epd-k">Rule chain<span class="epd-hint">Set by the device profile<\/span><\/span><span class="epd-v eph-fromprof">[\s\S]*?)(<\/span><\/div>)/,'$1<button class="eph-rowact" data-editprof>Edit in profile</button>$2');
  return h};
function dlgOta(k){var r=rec(),o=((S.ota||{})[r.n]||{})[k]||"";GD.ota={k:k,v:o};
  dlgOpen("Assign "+k,'<div class="ep-dlg-hint">Packages of this device’s profile. The device gets the update the next time it connects.</div>'+gSelectHtml("OTA package",["None"].concat(OTAPK[k]),o||"None",'data-otasel'),
    dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Save","otago",1),"ep-dlg-ota")}
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target;if(!t||!t.closest)return;
  var a=t.closest("[data-ota]");if(a){ev.stopPropagation();ev.preventDefault();dlgOta(a.getAttribute("data-ota"));return}
  if(t.closest('.ep-dlg-ota [data-dlg="otago"]')){ev.stopPropagation();ev.preventDefault();var r=rec(),s=$(".ep-dlg-ota [data-otasel]"),v=s?s.value:"None";S.ota=S.ota||{};S.ota[r.n]=S.ota[r.n]||{};S.ota[r.n][GD.ota.k]=v==="None"?"":v;save();dlgClose();show();dlgToast(v==="None"?"Package unassigned":"“"+v+"” assigned");return}
  if(t.closest("[data-editprof]")){ev.stopPropagation();ev.preventDefault();var p=rec().p;S.ent="deviceProfile";var e=E(),i=0;e.rows.forEach(function(x,j){if(x.n===p)i=j});S.row=i;S.sub="";S.gtab="";S.dBlk="pproc";S.dEdit=0;save();show();dlgToast("Rule chain and queue are set in the device profile")}},true);
/* 14.12 review: the credentials type uses the platform switch (tb-toggle-header), not the segmented buttons */
var dlgCredTg=dlgCred;dlgCred=function(r){dlgCredTg(r);var g=$(".ep-dlg-cred .ep-tgl");if(!g)return;
  g.outerHTML='<div class="tb-toggle-header ep-credtg" data-seg>'+[].map.call(g.querySelectorAll("button"),function(b){return '<span class="tb-toggle'+(b.classList.contains("on")?' checked':'')+'" data-dlgset="'+b.getAttribute("data-dlgset")+'">'+b.textContent+'</span>'}).join("")+'</div>'};
DLGMAP["manage credentials"]=DLGMAP.credentials=dlgCred;
/* 14.12 review: variant — on the full page the Details card can sit on the left */
if(!S.pside)S.pside="right";
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-pleft",S.pside==="left")}catch(e){}return x}})();
/* 14.12 review: hints under Details labels become a "?" with a tooltip */
var overviewHHelp=overviewH;overviewH=function(r){var h=overviewHHelp(r);if(!h)return h;
  return h.replace(/<span class="epd-hint">([^<]*)<\/span>/g,function(m,t){return '<span class="eph-help" tabindex="0" role="img" aria-label="'+q(t)+'" data-tip="'+q(t)+'">'+mi("help_outline")+'</span>'})};
/* 14.12 review: "?" tooltips that say what a field is and why it matters */
var KTIP={
  "Device profile":"A template shared by many devices: transport, alarm rules, rule chain and queue, OTA packages. Changing it changes how this device is processed.",
  "Asset profile":"A template shared by many assets: rule chain, queue and dashboard. Changing it changes how this asset is processed.",
  "Is gateway":"A gateway connects other devices (e.g. Modbus, BLE, OPC-UA) to the platform and sends their data on their behalf.",
  "State":"Active or Inactive. The platform marks a device Inactive when nothing has arrived from it for longer than the inactivity timeout (10 min by default).",
  "Credentials":"How the device proves who it is when it connects: access token, X.509 certificate or MQTT username / password. The transport (MQTT, HTTP, CoAP…) comes from the device profile.",
  "Rule chain":"The processing flow for this device’s messages: saves telemetry, raises alarms, forwards data. The queue sets how messages wait for processing. Both come from the device profile.",
  "Assigned firmware":"A firmware update planned for this device. The device downloads and installs it over the network — no one needs to touch it. Set it here for this device only, or in the device profile for all its devices.",
  "Assigned software":"A software update planned for this device: apps or settings that run on it (not the firmware itself). Installed over the network, like firmware.",
  "Reported firmware":"The firmware version the device says it is running right now. If it is not the planned one, the update has not finished yet.",
  "Owner":"Who owns the device: the tenant or a customer. The owner’s users can see it; changing the owner can change who has access.",
  "Groups":"Entity groups this device is in. Groups are used for sharing, permissions and bulk actions."};
var overviewHTip=overviewH;overviewH=function(r){var h=overviewHTip(r);if(!h)return h;
  Object.keys(KTIP).forEach(function(k){var t=q(KTIP[k]),help='<span class="eph-help" tabindex="0" role="img" aria-label="'+t+'" data-tip="'+t+'">'+mi("help_outline")+'</span>';
    var re1=new RegExp('<span class="epd-k">'+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+'<span class="eph-help"[^>]*data-tip="[^"]*">','g');
    h=h.replace(re1,'<span class="epd-k">'+k+'<span class="eph-help" tabindex="0" role="img" aria-label="'+t+'" data-tip="'+t+'">');
    h=h.replace(new RegExp('<span class="epd-k">'+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+'</span>','g'),'<span class="epd-k">'+k+help+'</span>')});
  return h};
/* 14.12 review: Firmware & software is hidden while nothing is assigned or reported; assigning starts from ⋮ */
var menuItemsOTA=menuItems;menuItems=function(k){var it=menuItemsOTA(k);if(k!=="delH"||S.ent!=="device")return it;var r=rec(),o=(S.ota||{})[r&&r.n]||{};
  if(o.firmware||o.software||(r&&r.sw))return it;var add=[{t:"Assign firmware",ic:"system_update"},{t:"Assign software",ic:"apps"}],i=it.indexOf("-");
  return i>=0?it.slice(0,i).concat(add).concat(it.slice(i)):add.concat(["-"]).concat(it)};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".mat-mdc-menu-item");if(!b)return;var t=b.textContent.replace(/^\s*\S+\s/,"").trim();
  var m=/Assign (firmware|software)$/.exec(b.textContent.trim());if(!m)return;ev.stopPropagation();ev.preventDefault();if(typeof closeMenu==="function")closeMenu();dlgOta(m[1])},true);
/* 14.12 review: icons on the Details row actions */
var overviewHRaIc=overviewH;overviewH=function(r){var h=overviewHRaIc(r);if(!h)return h;
  var ic=function(attr){return /data-act="Check connectivity"/.test(attr)?"network_check":/data-act="Manage credentials"/.test(attr)?"security":/data-act="Manage owner and groups"/.test(attr)?"swap_horiz":/data-ota=/.test(attr)?"system_update":/data-editprof/.test(attr)?"open_in_new":/data-copyid/.test(attr)?"content_copy":null};
  return h.replace(/<button class="eph-rowact"([^>]*)>(?!<mat-icon)/g,function(m,attr){var i=ic(attr);return i?'<button class="eph-rowact"'+attr+'>'+mi(i):m})};
/* 15.12 review: Check connectivity — protocol and OS are labelled rows (switch / dropdown), commands use the code area, sections split by full-width dividers */
function epxDlgCss(){if(window.__epxDlg)return;window.__epxDlg=1;var add=[];
  [].forEach.call(document.styleSheets,function(sh){var rs;try{rs=sh.cssRules}catch(e){return}[].forEach.call(rs||[],function(r){if(r.selectorText&&/\.tb-root \.epx/.test(r.selectorText))add.push(r.cssText.replace(/html body \.tb-root /g,"html body .ep-dlg "))})});
  var st=document.createElement("style");st.textContent=add.join("\n");document.head.appendChild(st)}
var dlgConnSel=dlgConn;dlgConn=function(r){epxDlgCss();var al=connProtos(r);if(al.indexOf(DLG.proto)<0)DLG.proto=al[0];if(DLG.osUi==="Docker"&&DLG.proto!=="MQTT")DLG.osUi="";DLG.os=DLG.osUi==="Docker"?"Linux":(DLG.osUi||DLG.os);dlgConnSel(r);var d=$(".ep-dlg-conn");if(!d)return;
  var tg=function(g){return '<div class="tb-toggle-header ep-credtg" data-seg>'+[].map.call(g.querySelectorAll("button"),function(b){return '<span class="tb-toggle'+(b.classList.contains("on")?' checked':'')+'" data-dlgset="'+b.getAttribute("data-dlgset")+'">'+b.textContent+'</span>'}).join("")+'</div>'};
  var b=d.querySelector(".ep-dlg-body");if(!b)return;var pg=b.querySelector(":scope>.ep-tgl"),hint=b.querySelector(":scope>.ep-dlg-hint"),os=b.querySelector(":scope>.ep-ostabs");
  var top=document.createElement("div");top.className="ep-fpanel ep-ctop";
  top.innerHTML=(hint?hint.outerHTML:'')+'<div class="ep-cfg">'+(connProtos(r).length>1?gSelectHtml("Protocol",connProtos(r),DLG.proto,'data-connproto'):'')+gSelectHtml("Operating system",["Windows","MacOS","Linux"].concat(DLG.proto==="MQTT"?["Docker"]:[]),DLG.osUi||DLG.os,'data-connos')+'</div>';
  [pg,hint,os].forEach(function(e){e&&e.remove()});b.insertBefore(top,b.firstChild);
  d.querySelectorAll(".ep-tgl").forEach(function(g){g.outerHTML=tg(g)});
  d.querySelectorAll(".ep-cmd").forEach(function(c){var bt=c.querySelector("[data-dlgcopy]"),cmd=connCmdFix(r,bt?bt.getAttribute("data-dlgcopy"):c.textContent);
    var w=document.createElement("div");w.innerHTML=codeBox([0,"Command",cmd.replace(/&quot;/g,'"').replace(/&amp;/g,"&"),["Shell"]],false);c.replaceWith(w.firstChild)});
  d.querySelectorAll(".ep-fpanel-t").forEach(function(t){var m=t.textContent.match(/^Step (\d+)\.\s*(.*)$/);if(!m)return;t.innerHTML='<span class="ep-sn">'+m[1]+'</span><span>'+m[2]+'</span>';t.closest(".ep-fpanel").classList.add("ep-cstep")});
};
DLGMAP["check connectivity"]=dlgConn;
document.addEventListener("change",function(ev){var s=ev.target.closest&&ev.target.closest("[data-connos]");if(!s)return;DLG.osUi=s.value;if(s.value!=="Docker")DLG.os=s.value;dlgConn(rec())});
/* 15.12 review: protocol is a fairly static choice — a dropdown (like OS), preselected with the device's transport when the dialog opens */
document.addEventListener("change",function(ev){var s=ev.target.closest&&ev.target.closest("[data-connproto]");if(!s)return;DLG.proto=s.value;DLG.sec="noSec";dlgConn(rec())});
DLGMAP["check connectivity"]=function(r){var al=connProtos(r);DLG.proto=al.indexOf("MQTT")>=0?"MQTT":al[0];DLG.sec="noSec";DLG.osUi=userOS();DLG.os=DLG.osUi;dlgConn(r)};
/* 15.12 review: links to other entities are outlined pills with the entity's icon (as in Edge management) — A/B: Text / Pills */
if(!S.lkDef){S.lkchip="pill";S.lkDef=1}
var LKIC={"Device profile":"memory","Asset profile":"category","Profile":"memory","Groups":"folder","Group":"folder","Rule chain":"account_tree","Default rule chain":"account_tree","Owner":"supervisor_account","Customer":"supervisor_account","Gateway":"router","Edge":"router","Dashboard":"dashboard","Assigned firmware":"system_update","Assigned software":"system_update"};
var overviewHLk=overviewH;overviewH=function(r){var h=overviewHLk(r);if(!h||S.lkchip!=="pill")return h;
  return h.replace(/<div class="epd-row[^"]*"><span class="epd-k">([^<]*)[\s\S]*?<\/span><\/div>/g,function(row,k){var ic=LKIC[k.trim()];if(!ic||row.indexOf('class="ep-link"')<0)return row;
    return row.replace(/<span class="eph-dim">,&nbsp;<\/span>/g,"").replace(/<a class="ep-link"([^>]*)>([\s\S]*?)<\/a>/g,'<a class="ep-link eph-lkp"$1>'+mi(ic)+'<span class="t">$2</span></a>')})};
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-lkpill",S.lkchip==="pill")}catch(e){}return x}})();
/* 15.12 review: Copy ID gives feedback right on the button (check + "Copied") and a snackbar */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-copyid");if(!b||b.__busy)return;b.__busy=1;var html=b.innerHTML;
  b.classList.add("done");b.innerHTML=mi("check")+'<span>Copied</span>';setTimeout(function(){b.innerHTML=html;b.classList.remove("done");b.__busy=0},1600)},true);
/* 15.12 review: Credentials row shows the access token itself with a copy button */
var overviewHTok=overviewH;overviewH=function(r){var h=overviewHTok(r);if(S.ent!=="device"||!r||credOf(r)!=="token")return h;
  return h.replace(/(<div class="epd-row epd-hrow eph-crrow">[\s\S]*?<span class="eph-cnv"><span>[\s\S]*?<\/span><\/span>)/,function(m){return m.replace(/<\/span>$/,'')+'<span class="eph-tok"><code>'+dlgTok(r)+'</code><button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-act="Copy access token" title="Copy access token">'+mi("content_copy")+'</button></span></span>'})};
/* 15.12 review: entity pills open the entity — profile → its page, group → the group's list, rule chain → (no page in the prototype) toast */
function lkOpen(kind,name){if(kind==="Device profile"||kind==="Asset profile"||kind==="Profile"){var ent=S.ent==="asset"||kind==="Asset profile"?"assetProfile":"deviceProfile";if(!ENT[ent]){dlgToast("Open profile “"+name+"”");return}
    S.ent=ent;var e=E(),i=-1;e.rows.forEach(function(x,j){if(i<0&&x.n===name)i=j});if(i<0){e.rows.push({n:name,c:"2026-06-30 13:47:08",gr:[]});i=e.rows.length-1}S.row=i;S.sub="";if(S.screen==="list")S.screen="panel";save();show();return}
  if(kind==="Groups"||kind==="Group"){S.screen="list";gSelect("",name);dlgToast("Group “"+name+"”");return}
  if(/rule chain/i.test(kind)){rcOpen(name);return}
  dlgToast("Opens "+kind.toLowerCase()+" “"+name+"” in a new tab")}
document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("a.eph-lkp");if(!a)return;ev.stopPropagation();ev.preventDefault();
  var row=a.closest(".epd-row"),k=row&&row.querySelector(".epd-k")?row.querySelector(".epd-k").firstChild.textContent.trim():"",n=(a.querySelector(".t")||a).textContent.trim();lkOpen(k,n)},true);

/* 15.12 review: Organization and Connection are edited inline from their block's Edit (no Change owner / Manage credentials dialogs) */
function orgEditRows(r){var own=(S.dOwn&&S.dGrFor===r.n)?S.dOwn:(r.cust||"Tenant"),cs=["Tenant"].concat(gCustList()),gr=(S.dGr&&S.dGrFor===r.n)?S.dGr:(r.gr||[]).slice();S.dGr=gr;S.dGrFor=r.n;
  var all=groupsOf().map(function(g){return g[0]}).filter(function(g){return gr.indexOf(g)<0});
  return '<div class="epd-row"><span class="epd-k">Owner</span><span class="epd-v"><select class="epd-in eph-esel" data-eown>'+cs.map(function(c){return '<option'+(c===own?' selected':'')+'>'+q(c)+'</option>'}).join("")+'</select></span></div>'+
    '<div class="epd-row"><span class="epd-k">Groups</span><span class="epd-v"><span class="eph-gchips">'+gr.map(function(g){return '<span class="eph-gchip">'+mi("folder")+'<span>'+q(g)+'</span><button type="button" class="eph-gx" data-grm="'+q(g)+'" title="Remove from group">'+mi("close")+'</button></span>'}).join("")+
    (all.length?'<select class="eph-gadd" data-gaddsel><option value="">+ Add to group</option>'+all.map(function(g){return '<option>'+q(g)+'</option>'}).join("")+'</select>':'')+'</span></span></div>'}
function credEditRow(r){var t=S.dCredT||credOf(r),tok=dlgTok(r),L={token:"Access token",x509:"X.509",mqtt:"MQTT Basic"};
  var f=t==="token"?'<input class="epd-in" data-ecred value="'+tok+'">':
    t==="x509"?'<textarea class="epd-in eph-eta" data-ecred placeholder="-----BEGIN CERTIFICATE-----"></textarea>':
    '<span class="eph-ecol"><input class="epd-in" data-ecred placeholder="Client ID"><input class="epd-in" placeholder="User name"><input class="epd-in" type="password" placeholder="Password"></span>';
  return '<div class="epd-row eph-ecred"><span class="epd-k">Credentials</span><span class="epd-v"><span class="eph-ecol"><span class="tb-toggle-header ep-credtg">'+["token","x509","mqtt"].map(function(k){return '<span class="tb-toggle'+(k===t?' checked':'')+'" data-ecredt="'+k+'">'+L[k]+'</span>'}).join("")+'</span>'+f+
    '<span class="eph-ehint">'+mi("info")+'Changing credentials disconnects the device until it uses the new ones.</span></span></span></div>'}
function dEnableSave(){$$(".epd-save").forEach(function(b){b.disabled=false;b.classList.remove("mat-mdc-button-disabled")})}
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-ecredt],[data-grm]");if(!t)return;ev.stopPropagation();ev.preventDefault();
  if(t.hasAttribute("data-ecredt")){S.dCredT=t.getAttribute("data-ecredt");show();dEnableSave();return}
  var g=t.getAttribute("data-grm");S.dGr=(S.dGr||[]).filter(function(x){return x!==g});show();dEnableSave()},true);
document.addEventListener("change",function(ev){var o=ev.target.closest&&ev.target.closest("[data-eown]");if(o){S.dOwn=o.value;dEnableSave()}},true);
document.addEventListener("change",function(ev){var s=ev.target.closest&&ev.target.closest("[data-gaddsel]");if(!s||!s.value)return;S.dGr=(S.dGr||[]).concat([s.value]);show();dEnableSave()},true);
/* Save / Cancel: read the block's values before the card re-renders (window capture runs first) */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"],[data-dmode="cancel"]');if(!b||!S.dBlk)return;var r=rec(),k=S.dBlk;
  if(b.getAttribute("data-dmode")==="save"&&!b.disabled&&r){
    if(k==="org"){var o=$("[data-eown]");if(o)r.cust=o.value==="Tenant"?"":o.value;r.gr=(S.dGr||[]).slice();setTimeout(function(){dlgToast("Owner and groups updated")},50)}
    if(k==="conn"){var ct=S.dCredT||credOf(r);S.credt=S.credt||{};S.credt[r.n]=ct;setTimeout(function(){dlgToast("Credentials updated")},50)}
    if(k==="general"){setTimeout(function(){dlgToast("Details saved")},50)}}
  S.dCredT="";S.dGr=null;S.dGrFor="";S.dOwn=""},true);
/* 15.12 review: no "·" between the credentials type and the transport */
var overviewHNoDot=overviewH;overviewH=function(r){var h=overviewHNoDot(r);if(!h)return h;return h.replace(/(<div class="epd-row epd-hrow eph-crrow">[\s\S]*?<span class="eph-dim">)·\s*/,'$1')};
/* 15.12 review: Header facts · Strip — one tinted band under the header, plain label/value pairs, no ID (Copy ID stays in the header) */
if(!S.stripDef){S.hfacts="strip";S.stripDef=1}
var factsHTMLS=factsHTML;factsHTML=function(r){if(S.hfacts!=="strip")return factsHTMLS(r);var sv=S.hfacts;S.hfacts="on";var h=factsHTMLV(r);S.hfacts=sv;if(!h)return h;
  return h.replace('<div class="eph-facts">','<div class="eph-facts eph-fstrip">').replace(/<span class="eph-fact"><span class="k">ID<\/span>[\s\S]*?<\/span><\/span>(?=<\/div>$)/,"")};

/* ===== 15.12 · platform parity pass (see claude/gap-device-page-vs-platform-2026-12-15.md) ===== */
/* Transport comes from the device profile: "default" = HTTP + MQTT + CoAP, the rest are MQTT profiles.
   Check connectivity offers only what the device can use: MQTT Basic → MQTT only; X.509 → MQTT / CoAP with a documentation note. */
function devTransport(r){return r&&r.p==="default"?"DEFAULT":"MQTT"}
function connProtos(r){var c=credOf(r),t=devTransport(r),a=t==="DEFAULT"?["HTTP","MQTT","CoAP"]:["MQTT"];if(c==="mqtt")a=a.filter(function(x){return x==="MQTT"});if(c==="x509")a=a.filter(function(x){return x!=="HTTP"});return a.length?a:["MQTT"]}
function userOS(){var u=(navigator.userAgent||"")+(navigator.platform||"");return /Win/.test(u)?"Windows":/Mac/.test(u)?"MacOS":"Linux"}
function mqc(r){S.mqc=S.mqc||{};var t=dlgTok(r);return S.mqc[r.n]||{c:"c-"+t.slice(0,8).toLowerCase(),u:"u-"+t.slice(8,14).toLowerCase(),p:""}}
var dlgTokBase=dlgTok;dlgTok=function(r){return (S.tok||{})[r&&r.n]||dlgTokBase(r)};
function connCmdFix(r,cmd){var c=credOf(r);
  if(c==="mqtt"&&/mosquitto_pub/.test(cmd)){var m=mqc(r);cmd=cmd.replace(/-u "[^"]*"/,(m.c?'-i "'+m.c+'" ':'')+(m.u?'-u "'+m.u+'" ':'')+'-P "'+(m.p||"YOUR_PASSWORD")+'"')}
  if(DLG.osUi==="Docker"&&/mosquitto_pub/.test(cmd))cmd="docker run --rm -it eclipse-mosquitto "+cmd.replace(/--cafile ca-root\.pem /,"");
  if(DLG.osUi==="Docker"&&/apt-get install mosquitto-clients/.test(cmd))cmd="docker pull eclipse-mosquitto";
  return cmd}
/* X.509: the platform shows documentation instead of a ready command */
var dlgConnX=dlgConn;dlgConn=function(r){dlgConnX(r);var d=$(".ep-dlg-conn");if(!d||credOf(r)!=="x509")return;var st=d.querySelectorAll(".ep-cstep")[1];if(!st)return;
  [].slice.call(st.children).slice(1).forEach(function(e){e.remove()});var tgx=st.querySelector(".ep-credtg");if(tgx)tgx.remove();st.insertAdjacentHTML("beforeend",'<div class="ep-cdoc">'+mi("description")+'<span>This device uses an X.509 certificate. Connect over '+(DLG.proto==="CoAP"?"CoAPs":"MQTTs")+' with the device certificate — <a class="ep-link" href="https://thingsboard.io/docs/user-guide/certificates/" target="_blank" rel="noopener">see documentation</a>.</span></div>')};
DLGMAP["check connectivity"]=(function(f){return function(r){f(r)}})(DLGMAP["check connectivity"]);

/* Firmware & software: always shown (as in the platform form); one place to change it — the block's Edit with packages of the device's profile */
function otaEditRows(r){var o=(S.ota||{})[r.n]||{},sel=function(k,lab){var cur=(S.dOta&&S.dOta[k]!=null)?S.dOta[k]:(o[k]||"");return '<div class="epd-row"><span class="epd-k">'+lab+'</span><span class="epd-v"><select class="epd-in eph-esel" data-eota="'+k+'">'+['<option value="">None</option>'].concat(OTAPK[k].map(function(x){return '<option'+(x===cur?' selected':'')+'>'+q(x)+'</option>'})).join("")+'</select></span></div>'};
  return sel("firmware","Assigned firmware")+sel("software","Assigned software")+'<div class="epd-row eph-enote"><span class="epd-k"></span><span class="epd-v"><span class="eph-ehint">'+mi("info")+'Only packages of the “'+q(r.p||"default")+'” profile. The device gets the update the next time it connects.</span></span></div>'}
document.addEventListener("change",function(ev){var s=ev.target.closest&&ev.target.closest("[data-eota]");if(!s)return;S.dOta=S.dOta||{};S.dOta[s.getAttribute("data-eota")]=s.value;dEnableSave()},true);
var menuItemsP=menuItems;menuItems=function(k){var it=menuItemsP(k);return (it||[]).filter(function(x){return !(x&&x.t&&/^Assign (firmware|software)$/.test(x.t))})};
var overviewHOta2=overviewH;overviewH=function(r){var h=overviewHOta2(r);if(!h)return h;return h.replace(/<button class="eph-rowact"[^>]*data-ota="[^"]*"[^>]*>[\s\S]*?<\/button>/g,"")};

/* Owner and groups: groups belong to the owner — changing the owner empties the groups and offers only the new owner's groups */
function ownerGroups(o){var c={};E().rows.forEach(function(x){if((o==="Tenant"&&!x.cust)||x.cust===o)(x.gr||[]).forEach(function(g){c[g]=1})});return Object.keys(c).sort()}
orgEditRows=function(r){var own0=r.cust||"Tenant",own=(S.dOwn&&S.dGrFor===r.n)?S.dOwn:own0,cs=["Tenant"].concat(gCustList());
  if(S.dGrFor!==r.n){S.dGr=(r.gr||[]).slice();S.dGrFor=r.n}var gr=S.dGr||[],all=ownerGroups(own).filter(function(g){return gr.indexOf(g)<0});
  return '<div class="epd-row"><span class="epd-k">Owner</span><span class="epd-v"><select class="epd-in eph-esel" data-eown>'+cs.map(function(c){return '<option'+(c===own?' selected':'')+'>'+q(c)+'</option>'}).join("")+'</select></span></div>'+
    (own!==own0?'<div class="epd-row eph-enote"><span class="epd-k"></span><span class="epd-v"><span class="eph-ehint">'+mi("info")+'Groups belong to the owner. The device leaves the groups of “'+q(own0)+'”.</span></span></div>':'')+
    '<div class="epd-row"><span class="epd-k">Groups</span><span class="epd-v"><span class="eph-gchips">'+gr.map(function(g){return '<span class="eph-gchip">'+mi("folder")+'<span>'+q(g)+'</span><button type="button" class="eph-gx" data-grm="'+q(g)+'" title="Remove from group">'+mi("close")+'</button></span>'}).join("")+
    (all.length?'<select class="eph-gadd" data-gaddsel><option value="">+ Add to group</option>'+all.map(function(g){return '<option>'+q(g)+'</option>'}).join("")+'</select>':'<span class="eph-dim">No other groups of '+q(own)+'</span>')+'</span></span></div>'};
document.addEventListener("change",function(ev){var o=ev.target.closest&&ev.target.closest("[data-eown]");if(!o)return;S.dGr=[];S.dGrFor=rec().n;S.dOwn=o.value;show();dEnableSave()},true);
var lkOpenP=lkOpen;lkOpen=function(kind,name){if(kind!=="Owner")return lkOpenP(kind,name);try{if(ENT.customer){S.ent="customer";var e=E(),i=-1;e.rows.forEach(function(x,j){if(i<0&&x.n===name)i=j});if(i<0){e.rows.push({n:name,c:"2026-06-30 13:47:08",gr:[]});i=e.rows.length-1}S.row=i;S.sub="";if(S.screen==="list")S.screen="panel";save();show();return}}catch(e){}dlgToast("Open customer “"+name+"”")};

/* Credentials: Generate for the token and MQTT Basic fields, "Client ID or user name" rule; view shows MQTT authentication with its own copy */
credEditRow=function(r){var t=S.dCredT||credOf(r),L={token:"Access token",x509:"X.509",mqtt:"MQTT Basic"},m=mqc(r),gen=function(k){return '<button type="button" class="eph-gen" data-gen="'+k+'" title="Generate">'+mi("autorenew")+'</button>'};
  var f=t==="token"?'<span class="eph-erow"><input class="epd-in" data-ecred="tok" value="'+q((S.dTok!=null?S.dTok:dlgTok(r)))+'">'+gen("tok")+'</span>':
    t==="x509"?'<textarea class="epd-in eph-eta" data-ecred="pem" placeholder="Certificate in PEM format*"></textarea>':
    '<span class="eph-ecol"><span class="eph-erow"><input class="epd-in" data-ecred="c" placeholder="Client ID" value="'+q(m.c)+'">'+gen("c")+'</span><span class="eph-erow"><input class="epd-in" data-ecred="u" placeholder="User name" value="'+q(m.u)+'">'+gen("u")+'</span><span class="eph-erow"><input class="epd-in" type="password" data-ecred="p" placeholder="Password" value="'+q(m.p)+'">'+gen("p")+'</span><span class="eph-eerr" hidden>Client ID or user name is required</span></span>';
  return '<div class="epd-row eph-ecred"><span class="epd-k">Credentials</span><span class="epd-v"><span class="eph-ecol"><span class="tb-toggle-header ep-credtg">'+["token","x509","mqtt"].map(function(k){return '<span class="tb-toggle'+(k===t?' checked':'')+'" data-ecredt="'+k+'">'+L[k]+'</span>'}).join("")+'</span>'+f+
    '<span class="eph-ehint">'+mi("info")+'Changing credentials disconnects the device until it uses the new ones.</span></span></span></div>'};
function rnd(n){var a="abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",o="";for(var i=0;i<n;i++)o+=a[Math.floor(Math.random()*a.length)];return o}
function credValid(){var c=$('[data-ecred="c"]'),u=$('[data-ecred="u"]');if(!c||!u)return true;var ok=!!(c.value.trim()||u.value.trim()),e=$(".eph-eerr");if(e)e.hidden=ok;$$(".eph-dblk .epd-save").forEach(function(b){if(!ok)b.disabled=true});return ok}
document.addEventListener("click",function(ev){var g=ev.target.closest&&ev.target.closest("[data-gen]");if(!g)return;ev.stopPropagation();ev.preventDefault();var k=g.getAttribute("data-gen"),i=$('[data-ecred="'+k+'"]');if(!i)return;
  i.value=k==="tok"?rnd(20):k==="c"?"c-"+rnd(8).toLowerCase():k==="u"?"u-"+rnd(6).toLowerCase():rnd(12);dEnableSave();credValid()},true);
document.addEventListener("input",function(ev){if(ev.target.closest&&ev.target.closest("[data-ecred]"))setTimeout(credValid,0)},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"]');if(!b||b.disabled||S.dBlk!=="conn")return;var r=rec();if(!r)return;
  var tk=$('[data-ecred="tok"]');if(tk){S.tok=S.tok||{};S.tok[r.n]=tk.value}
  var c=$('[data-ecred="c"]');if(c){S.mqc=S.mqc||{};S.mqc[r.n]={c:c.value,u:$('[data-ecred="u"]').value,p:$('[data-ecred="p"]').value}}},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"]');if(!b||b.disabled||S.dBlk!=="fw")return;var r=rec();if(!r)return;
  S.ota=S.ota||{};var o=S.ota[r.n]=S.ota[r.n]||{};$$("[data-eota]").forEach(function(s){o[s.getAttribute("data-eota")]=s.value});setTimeout(function(){dlgToast("Firmware and software updated")},50)},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"],[data-dmode="cancel"]');if(!b)return;setTimeout(function(){S.dOta=null;S.dTok=null},0)},true);
var overviewHMq=overviewH;overviewH=function(r){var h=overviewHMq(r);if(S.ent!=="device"||!r||credOf(r)!=="mqtt")return h;var m=mqc(r);
  return h.replace(/(<div class="epd-row epd-hrow eph-crrow">[\s\S]*?<span class="eph-cnv"><span>[\s\S]*?<\/span><\/span>)/,function(x){return x.replace(/<\/span>$/,'')+'<span class="eph-tok"><code>Client ID '+q(m.c)+' · User '+q(m.u)+'</code><button class="mdc-icon-button mat-mdc-icon-button eph-ic" data-copymqtt title="Copy MQTT authentication">'+mi("content_copy")+'</button></span></span>'})};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-copymqtt]");if(!b)return;ev.stopPropagation();ev.preventDefault();var m=mqc(rec());try{var pr=navigator.clipboard&&navigator.clipboard.writeText(JSON.stringify({clientId:m.c,userName:m.u,password:m.p}));if(pr&&pr.catch)pr.catch(function(){})}catch(e){}dlgToast("MQTT authentication copied to clipboard")},true);
/* Credentials row: show the transport the profile sets (Default = HTTP, MQTT, CoAP) */
var overviewHTr=overviewH;overviewH=function(r){var h=overviewHTr(r);if(S.ent!=="device"||!r||r.gw||devTransport(r)!=="DEFAULT")return h;return h.replace(/(<div class="epd-row epd-hrow eph-crrow">[\s\S]*?<span class="eph-dim">)MQTT/,"$1HTTP, MQTT, CoAP")};

/* Is gateway → Overwrite activity time (platform: second toggle shown only for gateways) */
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{owatSync()}catch(e){}return x}})();
function owatSync(){var r=rec();if(!r||S.ent!=="device")return;S.owat=S.owat||{};
  $$(".eph-dsecs").forEach(function(sec){if(sec.querySelector(".eph-owat"))return;var gw=[].filter.call(sec.querySelectorAll(".epd-row"),function(x){var k=x.querySelector(".epd-k");return k&&k.firstChild&&k.firstChild.textContent.trim()==="Is gateway"})[0];if(!gw)return;
    var ed=!!gw.closest(".eph-dblk"),on=!!S.owat[r.n],row=document.createElement("div");row.className="epd-row eph-owat";
    row.innerHTML='<span class="epd-k">Overwrite activity time<span class="eph-help" tabindex="0" role="img" aria-label="Overwrite activity time" data-tip="When on, the gateway’s activity time is updated by the activity of the devices connected through it.">'+mi("help_outline")+'</span></span><span class="epd-v">'+(ed?swHtml("",on).replace(' dis"','"'):(on?"Yes":"No"))+'</span>';
    gw.insertAdjacentElement("afterend",row);var isGw=function(){var s=gw.querySelector(".mdc-switch");return s?s.getAttribute("aria-checked")==="true":!!r.gw};row.style.display=isGw()?"":"none"})}
document.addEventListener("click",function(ev){if(!(ev.target.closest&&ev.target.closest(".eph-dblk .mdc-switch")))return;setTimeout(function(){$$(".eph-dblk").forEach(function(b){var o=b.querySelector(".eph-owat");if(!o)return;var gw=o.previousElementSibling,s=gw&&gw.querySelector(".mdc-switch");o.style.display=s&&s.getAttribute("aria-checked")==="true"?"":"none"})},0)});
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"]');if(!b||b.disabled||S.dBlk!=="general")return;var r=rec(),blk=$(".eph-dblk");if(!r||!blk)return;
  var o=blk.querySelector(".eph-owat .mdc-switch"),gwr=o&&o.closest(".eph-owat").previousElementSibling,g=gwr&&gwr.querySelector(".mdc-switch");if(g)r.gw=g.getAttribute("aria-checked")==="true"?1:0;if(o){S.owat=S.owat||{};S.owat[r.n]=r.gw&&o.getAttribute("aria-checked")==="true"}},true);
/* 15.12 review: Entity group details matched to thingsboard.cloud — a right-side panel (not a dialog), read-only until the edit FAB,
   header: name + "Entity group details", done / help / close; each tab looks like the platform's (cards with toolbars and pagination). */
dlgGDet=function(o,g,tab){var keep=GD.det&&GD.det.g===g&&GD.det.o===o;GD.det={o:o,g:g,tab:tab||keep&&GD.det.tab||"Details",ed:keep&&GD.det.ed||false};var d=GD.det,e=E(),pub=gPub(o,g),all=!g,ed=d.ed,dis=ed?'':' disabled',body='';
  var tabs='<nav class="ep-gdtabs">'+GTABS.map(function(t){return '<button class="'+(t===d.tab?'on':'')+'" data-dlgset="gdtab|'+t+'">'+t+'</button>'}).join("")+'</nav>';
  var ib=function(ic,t){return '<button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="'+t+'">'+mi(ic)+'</button>'};
  var pag='<div class="ep-gdpag"><span>Items per page:</span><span class="ep-gdpp">10'+mi("arrow_drop_down")+'</span><span>1 – 0 of 0</span>'+mi("first_page")+mi("chevron_left")+mi("chevron_right")+mi("last_page")+'</div>';
  var card=function(title,tools,cols,empty,lead){return '<div class="ep-gdcard"><div class="ep-gdct">'+(lead||'<b>'+title+'</b>')+'<span class="flex-1"></span>'+tools.map(function(x){return ib(x[0],x[1])}).join("")+'</div>'+
    '<div class="ep-gdth" style="--c:'+cols.length+'">'+cols.map(function(c){return '<span>'+c+'</span>'}).join("")+'</div><div class="ep-gdempty">'+empty+'</div>'+pag+'</div>'};
  var fld=function(l,v,ta){var h=dlgField(l,v,"",ta?1:0);if(ta)h=h.replace('rows="6"','rows="2"');return ed?h:h.replace(/<(input|textarea)/,'<$1 disabled')};
  var cb=function(l,on){return '<label class="ep-gdcb'+(ed?'':' dis')+'">'+mi(on?"check_box":"check_box_outline_blank")+'<span>'+l+'</span></label>'};
  var sel=function(l,opts,cur){var h=gSelectHtml(l,opts,cur);return ed?h:h.replace('<select','<select disabled')};
  /* 15.12 review: form tabs are rows (label left, value right) inside an 800px frame; values are text until Edit */
  var rw=function(l,v,cls){return '<div class="ep-gdr'+(cls?' '+cls:'')+'"><span class="k">'+l+'</span><div class="v">'+v+'</div></div>'},dim=function(t){return '<span class="ep-gddim">'+t+'</span>'};
  /* 15.12 review: edit is inline — every frame has its own Edit; Cancel / Save sit at the frame's bottom (no FAB, no header ✓) */
  var fr=function(title,inner,extra){return '<div class="ep-gdframe'+(ed?' editing':'')+'"><div class="ep-gdfh"><b>'+title+'</b><span class="flex-1"></span>'+(ed?'<span class="eph-bmode">'+mi("edit")+'Edit mode</span>':'<button class="mdc-button epd-edit" data-dlg="gded">'+mi("edit")+'<span class="mdc-button__label">Edit</span></button>')+'</div>'+inner+
    (ed?(extra||'')+'<div class="ep-gdff"><button class="mdc-button mdc-button--outlined" data-dlg="gdcancel"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated ep-dlg-pri ep-gdsave" data-dlg="gddone" disabled><span class="mdc-button__label">Save</span></button></div>':'')+'</div>'};
  var tx=function(l,v,o){o=o||{};var req=/\*$/.test(l),lab=req?l.replace(/\*$/,'')+(ed?'<b>*</b>':''):l;
    return rw(lab,ed&&!o.ro?(o.ta?'<textarea class="epd-in ep-gdta" rows="2">'+q(v||"")+'</textarea>':'<input class="epd-in" value="'+q(v||"")+'"'+(o.ph?' placeholder="'+o.ph+'"':'')+'>'):(v?q(v):dim(o.empty||"—")),o.ta?"top":"")};
  var ck=function(l,on){return rw(l,'<span class="ep-gdck'+(ed?'':' dis')+'">'+mi(on?"check_box":"check_box_outline_blank")+'</span>')};
  var sl=function(l,opts,cur){return rw(l,ed?'<select class="epd-in ep-gdsl">'+opts.map(function(x){return '<option'+(x===cur?' selected':'')+'>'+x+'</option>'}).join("")+'</select>':q(cur))};
  if(d.tab==="Details"){body=
    (pub&&!ed?'<div class="ep-gdpubt">Entity group is public</div>':'')+
    fr("General details",tx("Name*",gTitle(o,g),{ro:all})+(S.ent==="device"?tx("Assigned firmware","",{empty:"None assigned",ph:"Assigned firmware"})+tx("Assigned software","",{empty:"None assigned",ph:"Assigned software"}):"")+tx("Description","",{ta:1}))}
  else if(d.tab==="Columns"){var KL={n:"Name",c:"Created time",st:"State",lbl:"Label",p:S.ent==="asset"?"Asset profile":"Device profile",cust:"Customer name",gw:"Is gateway"};
    body=fr("Columns",'<div class="ep-gdcols'+(ed?'':' dis')+'"><div class="ep-gdcolh"><span></span><span>Column type</span><span>Value</span><span>Mobile hidden</span><span></span></div>'+
      e.cols.filter(function(c){return c[0]!=="gr"}).map(function(c,i){return '<div class="ep-gdcolr"><span class="n">'+(i+1)+'.</span><span class="ep-gdsel">'+(c[0]==="st"?"Server attribute":"Entity field")+mi("arrow_drop_down")+'</span><span class="ep-gdsel">'+(KL[c[0]]||c[1])+mi("arrow_drop_down")+'</span><span>'+mi("check_box_outline_blank")+'</span><span>'+ib("more_vert","Column details")+'</span></div>'}).join("")+'</div>','<div class="ep-gdadd"><button class="mdc-button mdc-button--outlined">'+mi("add")+'<span class="mdc-button__label">Add</span></button></div>')}
  else if(d.tab==="Settings")body=fr("Settings",tx("Group table title","")+ck("Enable entities search",1)+ck("Enable entities add",1)+ck("Enable entities delete",1)+ck("Enable entities selection",1)+ck("Enable group transfer actions",1)+
    sl("Open entity details on",["On row click","On details button click","Disabled"],"On row click")+ck("Display pagination",1)+tx("Page step increment*","10")+tx("Number of steps*","3")+sl("Default page size",["10","20","30"],"10")+(S.ent==="device"?ck("Enable credentials management",1):''));
  else if(d.tab==="Actions")body=card("Actions",[["more_vert","More"],["add","Add action"],["search","Search"]],["Action source ↑","Name","Icon","Type"],"No actions found");
  else if(d.tab==="Permissions")body=card("Entity group permissions",[["add","Add"],["search","Search"],["refresh","Refresh"]],["Role name ↑","User group name","User group owner"],"No group permissions found");
  else if(d.tab==="Attributes")body=card("Server attributes",[["add","Add attribute"],["refresh","Refresh"],["search","Search"]],["Last update time","Key ↑","Value"],"No attributes found");
  else if(d.tab==="Latest telemetry")body=card("Latest telemetry",[["add","Add telemetry"],["refresh","Refresh"],["search","Search"]],["Last update time","Key ↑","Value"],"No telemetry found");
  else if(d.tab==="Audit logs")body=card("",[["refresh","Refresh"],["search","Search"]],["Timestamp ↓","User","Type","Status","Details"],"No logs found",'<button class="mdc-button mdc-button--outlined ep-gdtb">'+mi("filter_list")+'<span class="mdc-button__label">Audit log filter</span></button><button class="mdc-button mdc-button--outlined ep-gdtb">'+mi("history")+'<span class="mdc-button__label">last 1 day</span></button>');
  else body='<div class="ep-gdnote">'+mi("info")+'<span>No repository is connected yet, so there are no versions of this group. Connect a Git repository to export and restore it.</span></div>'+
    '<div class="ep-gdframe"><div class="ep-gdfh"><b>Repository settings</b><span class="flex-1"></span><button class="mdc-icon-button mat-mdc-icon-button eph-ic" title="Help">'+mi("help_outline")+'</button></div>'+
    rw('Repository URL<b>*</b>','<input class="epd-in" placeholder="https://github.com/…">')+rw("Default branch name",'<input class="epd-in" value="main">')+
    rw("Read-only",'<span class="ep-gdck">'+mi("check_box_outline_blank")+'</span>')+rw("Show merge commits",'<span class="ep-gdck">'+mi("check_box_outline_blank")+'</span>')+
    rw('Authentication method<b>*</b>','<select class="epd-in ep-gdsl"><option>Password / access token</option><option>Private key</option></select>')+rw("Username",'<input class="epd-in">')+rw("Password / access token",'<input class="epd-in" type="password">')+
    '<div class="ep-gdff"><button class="mdc-button mdc-button--outlined"><span class="mdc-button__label">Check access</span></button><button class="mdc-button mdc-button--unelevated ep-dlg-pri ep-gdsave" disabled><span class="mdc-button__label">Save</span></button></div></div>';
  var head='<span class="ep-gdhd">'+q(gTitle(o,g))+'<small>Entity group details</small></span>';
  dlgOpen(head,tabs+'<div class="ep-gdbody">'+body+'</div>','',"ep-dlg-gdet ep-gdpanel"+(ed?" ep-gded":"")+(["Actions","Permissions","Attributes","Latest telemetry","Audit logs"].indexOf(d.tab)>=0?" ep-gdfull":"")+(["Actions","Permissions","Attributes","Latest telemetry","Audit logs"].indexOf(d.tab)<0?" ep-gdgrey":""));
  /* 15.12 review: actions live in the header, as on the entity page — key action + Copy ID as buttons, the rest in ⋮ (Delete last) */
  var hx=$(".ep-gdpanel .ep-dlg-x");if(hx)hx.insertAdjacentHTML("beforebegin",'<button class="mdc-button mdc-button--outlined ep-gdhb" data-dlg="gdopen">'+mi("open_in_new")+'<span class="mdc-button__label">Open entity group</span></button><button class="eph-copyid ep-gdhcopy" data-dlg="gdcopy" title="Copy entity group Id">'+mi("content_copy")+'<span>Copy ID</span></button><button class="mdc-icon-button mat-mdc-icon-button ep-gdmore" data-dlg="gdmore" title="More">'+mi("more_vert")+'</button>');
};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-gdpanel [data-dlg="gded"],.ep-gdpanel [data-dlg="gddone"],.ep-gdpanel [data-dlg="gdcancel"]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  var k=b.getAttribute("data-dlg");if(k==="gddone"&&b.disabled)return;GD.det.ed=k==="gded";dlgGDet(GD.det.o,GD.det.g,GD.det.tab);if(k==="gddone")dlgToast("Entity group saved")},true);

/* ===== 15.12 · list vs platform (thingsboard.cloud): Add device is a menu; Device filter opens a panel that filters the list ===== */
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest(".ep-addbtn");if(!t||["device","asset"].indexOf(S.ent)<0)return;ev.stopPropagation();ev.preventDefault();
  if($(".ep-addm")){closeMenu();return}closeMenu();var dv=S.ent==="device",it=dv?[["insert_drive_file","Add new device"],["science","Add emulator"],["file_upload","Import device"],["hub","Add from IoT Hub"]]:[["insert_drive_file","Add new asset"],["file_upload","Import asset"]];
  var m=document.createElement("div");m.className="tb-hmenu eg-rowmenu ep2-menu ep-gtbm ep-addm";m.innerHTML=it.map(function(x){return '<button data-addm="'+x[1]+'">'+mi(x[0])+'<span>'+x[1]+'</span></button>'}).join("");document.body.appendChild(m);
  var rr=t.getBoundingClientRect();m.style.top=(rr.bottom+4)+"px";m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,rr.right-m.offsetWidth))+"px"},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-addm]");if(!b)return;ev.stopPropagation();if(typeof awEntry==="function"&&awEntry(b.getAttribute("data-addm")))return;closeMenu();dlgToast("Prototype: "+b.getAttribute("data-addm")+(S.grp?" into “"+S.grp+"”":""))},true);
var inSelF=inSel;inSel=function(r){if(S.ent==="device"||S.ent==="asset"){if(S.ent==="device"&&S.fstate&&((S.fstate==="Active")!==(r.st!==0)))return false;if(S.fprof&&S.fprofEnt===S.ent&&r.p!==S.fprof)return false}return inSelF(r)};
function fltOn(){return !!((S.ent==="device"&&S.fstate)||(S.fprof&&S.fprofEnt===S.ent))}
function fltMark(){var b=$('#epTbLeft button[title$=" filter"]');if(b)b.classList.toggle("ep-flton",fltOn())}
(function(){var tb=toolbar;toolbar=function(){var x=tb.apply(this,arguments);try{fltMark()}catch(e){}return x}})();
function fltOpen(a){var old=$(".ep-fltp");if(old){old.remove();return}var dv=S.ent==="device",pr={};E().rows.forEach(function(r){if(r.p)pr[r.p]=1});var cp=S.fprofEnt===S.ent?S.fprof:"",cs=dv?(S.fstate||""):"";
  var m=document.createElement("div");m.className="ep-fltp";m.innerHTML='<label class="ep-fltr"><span>'+(dv?"Device":"Asset")+' profile</span><select data-fl="prof"><option value="">All</option>'+Object.keys(pr).sort().map(function(x){return '<option'+(x===cp?' selected':'')+'>'+q(x)+'</option>'}).join("")+'</select></label>'+
    (dv?'<label class="ep-fltr"><span>Device state</span><select data-fl="state">'+["Any","Active","Inactive"].map(function(x){return '<option'+((cs||"Any")===x?' selected':'')+'>'+x+'</option>'}).join("")+'</select></label>':'')+
    '<div class="ep-fltf"><button class="mdc-button" data-flt="reset"><span class="mdc-button__label">Reset</span></button><span class="flex-1"></span><button class="mdc-button" data-flt="cancel"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-flt="update" disabled><span class="mdc-button__label">Update</span></button></div>';
  document.body.appendChild(m);var rr=a.getBoundingClientRect();m.style.top=(rr.bottom+6)+"px";m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,rr.left))+"px"}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var b=t.closest('#epTbLeft button[title$=" filter"]');
  if(b&&(S.ent==="device"||S.ent==="asset")){ev.stopPropagation();ev.preventDefault();fltOpen(b);return}
  var f=t.closest("[data-flt]");if(f){ev.stopPropagation();var k=f.getAttribute("data-flt"),p=$(".ep-fltp");if(k==="update"&&f.disabled)return;
    if(k==="reset"){S.fprof="";S.fstate=""}else if(k==="update"){var ps=p.querySelector('[data-fl="prof"]'),ss=p.querySelector('[data-fl="state"]');S.fprof=ps.value;S.fprofEnt=S.ent;if(ss)S.fstate=ss.value==="Any"?"":ss.value}
    if(p)p.remove();if(k!=="cancel"){save();show()}return}
  var pp=$(".ep-fltp");if(pp&&!t.closest(".ep-fltp"))pp.remove()},true);
document.addEventListener("change",function(ev){if(ev.target.closest&&ev.target.closest(".ep-fltp")){var u=$('.ep-fltp [data-flt="update"]');if(u)u.disabled=false}},true);
/* 15.12 review: row actions keep their name as a tooltip (they collapse to an icon in a narrow Details column) */
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{$$(".epd-v>.eph-rowact").forEach(function(b){if(!b.getAttribute("title")){var t=(b.lastChild&&b.lastChild.nodeType===3?b.lastChild.textContent:b.textContent).trim();if(t)b.setAttribute("title",t)}})}catch(e){}return x}})();

/* group details inline edit: Save turns on after the first change; switching tabs leaves edit mode; checkboxes toggle */
document.addEventListener("input",function(ev){if(ev.target.closest&&ev.target.closest(".ep-gdpanel .ep-gdframe.editing")){var b=$(".ep-gdpanel .ep-gdsave");if(b)b.disabled=false}},true);
document.addEventListener("change",function(ev){if(ev.target.closest&&ev.target.closest(".ep-gdpanel .ep-gdframe.editing")){var b=$(".ep-gdpanel .ep-gdsave");if(b)b.disabled=false}},true);
document.addEventListener("click",function(ev){var c=ev.target.closest&&ev.target.closest(".ep-gdpanel .ep-gdframe.editing .ep-gdck, .ep-gdpanel .ep-gdframe.editing .ep-gdcols .mat-icon");if(c){var i=c.classList.contains("mat-icon")?c:c.querySelector(".mat-icon");if(i&&/check_box/.test(i.textContent)){i.textContent=i.textContent.trim()==="check_box"?"check_box_outline_blank":"check_box";var b=$(".ep-gdpanel .ep-gdsave");if(b)b.disabled=false}}
},true);
window.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest('.ep-gdpanel [data-dlgset^="gdtab|"]');if(t&&GD.det)GD.det.ed=false},true);

/* group details header ⋮: Share, Make public / private, Delete (not for All) */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-gdpanel [data-dlg="gdmore"]');
  if(!b){var mm=$(".ep-gdmenu");if(mm&&!(ev.target.closest&&ev.target.closest(".ep-gdmenu")))mm.remove();else if(mm)setTimeout(function(){var x=$(".ep-gdmenu");if(x)x.remove()},0);return}
  ev.stopPropagation();ev.preventDefault();var old=$(".ep-gdmenu");if(old){old.remove();return}var d=GD.det,pub=gPub(d.o,d.g),it=[["assignment_ind","Share entity group","gdshare"],[pub?"reply":"share",pub?"Make entity group private":"Make entity group public","gdpub"]];
  var m=document.createElement("div");m.className="tb-hmenu eg-rowmenu ep-gtbm ep-gdmenu";m.innerHTML=it.map(function(x){return '<button data-dlg="'+x[2]+'">'+mi(x[0])+'<span>'+x[1]+'</span></button>'}).join("")+(d.g?'<div class="tb-hmenu-sep"></div><button class="ep2-danger" data-dlg="gddel">'+mi("delete")+'<span>Delete entity group</span></button>':'');
  b.closest(".ep-dlg-bd").appendChild(m);var rr=b.getBoundingClientRect();m.style.position="fixed";m.style.zIndex="2147480500";m.style.top=(rr.bottom+4)+"px";m.style.left=Math.max(8,rr.right-m.offsetWidth)+"px"},true);

/* ===================================================================================================================
   15.12 · DEVICE PROFILE PAGE (checked against thingsboard.cloud and the repo: device-profile.component, queue-autocomplete)
   Platform fields: Name, Default rule chain, Mobile dashboard, Queue, Default edge rule chain, Assigned firmware / software,
   Device profile image, Description. Queues on the platform: HighPriority, LowPriority (deprecated), Main, SequentialByOriginator.
   Here: the same fields as blocks with inline Edit; Queue explains itself and asks before it changes many devices.
   =================================================================================================================== */
var QS=[["Main","Submit Strategy: BURST, Processing Strategy: SKIP_ALL_FAILURES","Default queue. Messages are processed as they arrive; a message that fails is skipped, not retried."],
  ["HighPriority","Submit Strategy: BURST, Processing Strategy: RETRY_FAILED_AND_TIMED_OUT","A separate queue for urgent messages, so they don’t wait behind Main. Failed and timed-out messages are retried."],
  ["SequentialByOriginator","Submit Strategy: SEQUENTIAL_BY_ORIGINATOR, Processing Strategy: RETRY_FAILED_AND_TIMED_OUT","Messages of one device are processed strictly one by one, in the order they came. Failed and timed-out messages are retried."],
  ["LowPriority","Deprecated, Burst, Skip all failures and timeouts","Deprecated — kept for old setups. Don’t choose it for new profiles."]];
function qInfo(k){return QS.filter(function(x){return x[0]===k})[0]||QS[0]}
function profCfg(n){S.prof=S.prof||{};return S.prof[n]||{}}
function profQ(n){return profCfg(n).q||QPROF[n]||"Main"}
function profRC(n){var c=profCfg(n);return c.rc!=null?c.rc:(n==="Refrigerated Delivery Truck"?"Cold chain rule chain":"")}
qOf=function(r){return profQ(r&&r.p)};
qRC=function(r){return profRC(r&&r.p)||"Root Rule Chain"};
QS.forEach(function(x){QTIP[x[0]]=x[2]});
devTransport=function(r){var pr=((ENT.deviceProfile||{}).rows||[]).filter(function(x){return x.n===(r&&r.p)})[0];return pr&&pr.tt==="MQTT"?"MQTT":"DEFAULT"};
function profUse(r){var dev=S.ent==="deviceProfile",src=((dev?ENT.device:ENT.asset)||{}).rows||[];return src.filter(function(x){return x.p===r.n}).length}
var PRC=["Cold chain rule chain","Thermostat alarms","Energy metering"],PDASH=["Device details (mobile)","Thermostat control"],PERC=["Edge Root Rule Chain","Edge Telemetry Processing"];
function pHelp(t){return '<span class="eph-help" tabindex="0" role="img" aria-label="'+q(t)+'" data-tip="'+q(t)+'">'+mi("help_outline")+'</span>'}
function pRow(k,v,tip,cls){return '<div class="epd-row'+(cls?' '+cls:'')+'"><span class="epd-k">'+k+(tip?pHelp(tip):'')+'</span><span class="epd-v">'+v+'</span></div>'}
function pPill(ic,t){return '<a class="ep-link eph-lkp">'+mi(ic)+'<span class="t">'+q(t)+'</span></a>'}
function pDim(t){return '<span class="eph-dim">'+t+'</span>'}
function pSel(attr,opts,cur){return '<select class="epd-in eph-esel" '+attr+'>'+opts.map(function(o){var v=o[0],l=o[1]||o[0];return '<option value="'+q(v)+'"'+(v===cur?' selected':'')+'>'+q(l)+'</option>'}).join("")+'</select>'}
function pQueueView(k){var i=qInfo(k);return '<span class="eph-qv"><span class="'+(k==="Main"?"eph-q":"eph-qchip")+'">'+(k==="Main"?"":mi(k==="HighPriority"?"priority_high":k==="LowPriority"?"low_priority":"format_list_numbered"))+k+'</span></span>'} /* 16.12 review: view mode shows only the queue, as the platform does; the plain-language notes stay in edit mode, where a queue is chosen */
function pQueueEdit(cur,n,ty){ty=ty||"device";return '<div class="eph-qlist" role="radiogroup">'+QS.map(function(x){return '<label class="eph-qopt'+(x[0]===cur?' on':'')+(x[0]==="LowPriority"?' dep':'')+'" data-pq="'+x[0]+'" role="radio" aria-checked="'+(x[0]===cur)+'"><span class="rd"></span><span class="tx"><b>'+x[0]+(x[0]==="Main"?'<em>Default</em>':x[0]==="LowPriority"?'<em class="dep">Deprecated</em>':'')+'</b><span class="d">'+x[2]+'</span><code>'+x[1]+'</code></span></label>'}).join("")+
  '<div class="eph-qnote">'+mi("devices_other")+'<span>The queue applies to all <b>'+n+'</b> '+ty+(n===1?"":"s")+' of this profile.</span></div>'+
  '<div class="eph-qnote">'+mi("info")+'<span>New queues can’t be created here. A system administrator adds them in Settings → Queues; a tenant gets its own queues when its tenant profile uses isolated rule engine queues.</span></div></div>'}
var overviewHProfPg=overviewH;overviewH=function(r){var h=overviewHProfPg(r);if(!h||!r||S.dvar!=="sections"||(S.ent!=="deviceProfile"&&S.ent!=="assetProfile"))return h;
  var dev=S.ent==="deviceProfile",ty=dev?"device":"asset",n=r.n,c=profCfg(n),use=profUse(r),blk=(S.dEdit===0&&/^p(gen|proc|fw|mob)$/.test(S.dBlk||""))?S.dBlk:"";
  var i=h.search(/<div class="epd-sec(?: editing)?">/);if(i<0)return h;var e=blockEnd(h,i);if(e<0)return h;
  var j=h.indexOf('<div class="epd-sec eph-card eph-row">',e),e2=j>=0&&h.slice(j,j+200).indexOf("<span>Summary</span>")>=0?blockEnd(h,j):-1;
  var edb=function(key){return blk?'':'<button class="mdc-button epd-edit eph-bedit" data-dblk="'+key+'">'+mi("edit")+'<span class="mdc-button__label">Edit</span></button>'};
  var mode='<span class="eph-bmode">'+mi("edit")+'Edit mode</span>';
  var sub=function(t,key,first){return '<div class="'+(first?'epd-sech':'eph-dsub')+(blk===key?' on':'')+'"><span>'+t+'</span><span class="flex-1"></span>'+(blk===key?mode:edb(key))+'</div>'};
  var foot='<div class="epd-sfoot"><button class="mdc-button mdc-button--outlined" data-dmode="cancel"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated epd-save" data-dmode="save" disabled><span class="mdc-button__label">Save</span></button></div>';
  var wrap=function(key,html){return blk===key?'<div class="epd-sec editing eph-dblk">'+html+foot+'</div>':html};
  var desc=c.desc!=null?c.desc:(r.desc||""),rc=profRC(n),qk=profQ(n),erc=c.erc||"",fw=c.fw||"",sw=c.sw||"",dash=c.dash||"";
  var gen=blk==="pgen"?pRow('Name<b>*</b>','<input class="epd-in" data-pe="name" value="'+q(n)+'">')+pRow("Description",'<textarea class="epd-in eph-eta" data-pe="desc" placeholder="Description">'+q(desc)+'</textarea>',"","eph-ptop")+
      pRow(dev?"Device profile image":"Asset profile image",'<span class="eph-pimg">'+mi("image")+'<span>No image selected</span></span><button type="button" class="eph-rowact eph-pimgb">'+mi("photo_library")+'Browse from gallery</button><button type="button" class="eph-rowact eph-pimgb">'+mi("link")+'Set link</button>',"","eph-pimgrow")
    /* 16.12 review: no "Default profile" row (the header chip says it), no empty image row, no device count (the list below has it) */
    :pRow("Name",q(n))+pRow("Description",desc?q(desc):pDim("—"))+(dev?pRow("Profile type","Default")+pRow("Transport type",(r.tt||"Default"),r.tt==="MQTT"?"Enables advanced MQTT transport settings. Change it in the Transport configuration tab.":"Supports basic MQTT, HTTP and CoAP transport. Change it in the Transport configuration tab."):"")+
      (c.img?pRow(dev?"Device profile image":"Asset profile image",q(c.img)):'');
  var proc=blk==="pproc"?pRow("Default rule chain",pSel('data-pe="rc"',[["","Root Rule Chain (default)"]].concat(PRC.map(function(x){return [x]})),rc),"The rule chain that processes the messages of this profile’s "+ty+"s. When none is chosen, the tenant’s Root Rule Chain does it.")+
      pRow("Queue",pQueueEdit(S.dPq||qk,use,ty),"","eph-ptop eph-pqrow")+pRow("Default edge rule chain",pSel('data-pe="erc"',[["","None"]].concat(PERC.map(function(x){return [x]})),erc),"Used on edge as rule chain to process incoming data for "+ty+"s of this "+ty+" profile")
    :pRow("Default rule chain",rc?pPill("account_tree",rc):pPill("account_tree","Root Rule Chain"),"The rule chain that processes the messages of this profile’s "+ty+"s. When none is chosen, the tenant’s Root Rule Chain does it.")+
      pRow("Queue",pQueueView(qk),qInfo(qk)[1])+pRow("Default edge rule chain",erc?pPill("account_tree",erc):pDim("—"),"Used on edge as rule chain to process incoming data for "+ty+"s of this "+ty+" profile");
  var fws=blk==="pfw"?pRow("Assigned firmware",pSel('data-pe="fw"',[["","None"]].concat(OTAPK.firmware.map(function(x){return [x]})),fw),"Choose firmware that will be distributed to the devices")+pRow("Assigned software",pSel('data-pe="sw"',[["","None"]].concat(OTAPK.software.map(function(x){return [x]})),sw),"Choose software that will be distributed to the devices")
    :pRow("Assigned firmware",fw?q(fw):pDim("None assigned"),"Firmware that will be distributed to the devices of this profile")+pRow("Assigned software",sw?q(sw):pDim("None assigned"),"Software that will be distributed to the devices of this profile");
  var mob=blk==="pmob"?pRow("Mobile dashboard",pSel('data-pe="dash"',[["","None"]].concat(PDASH.map(function(x){return [x]})),dash),"Used by mobile application as "+(dev?"a device":"an asset")+" details dashboard")
    :pRow("Mobile dashboard",dash?pPill("dashboard",dash):pDim("—"),"Used by mobile application as "+(dev?"a device":"an asset")+" details dashboard");
  /* asset profiles have Queue, edge rule chain and Mobile dashboard too (asset-profile.component); only firmware is device-only */
  var us=(((dev?ENT.device:ENT.asset)||{}).rows||[]).filter(function(x){return x.p===n}),MAXD=8;
  var list='<div class="epd-sec eph-row eph-pdevs"><div class="epd-sech"><span>'+(dev?"Devices":"Assets")+' with this profile</span><span class="eph-pcount">'+us.length+'</span><span class="flex-1"></span>'+(us.length?'<button class="mdc-button epd-edit eph-subla" data-pview title="Open the list filtered by this profile"><span class="mdc-button__label">View all</span>'+mi("chevron_right")+'</button>':'')+'</div>'+
    (us.length?us.slice(0,MAXD).map(function(d){var on=d.st!==0;return '<div class="epd-row eph-pdev" data-pdev="'+q(d.n)+'" role="link" tabindex="0" title="Open '+ty+'"><span class="eph-pdn">'+q(d.n)+'</span><span class="eph-pdst">'+(dev?hSt(on):(d.t?'<span class="eph-dim">'+q(d.t)+'</span>':''))+'</span>'+mi("chevron_right")+'</div>'}).join("")+(us.length>MAXD?'<div class="epd-row eph-pdevmore"><span class="eph-dim">'+(us.length-MAXD)+' more</span></div>':'')
      :'<div class="epd-row eph-pdevnone"><span class="eph-dim">No '+ty+'s use this profile yet</span></div>')+'</div>';
  var cut=function(x,a2){if(a2<0)return x;var b2=blockEnd(x,a2);return b2<0?x:x.slice(0,a2)+x.slice(b2)};
  if(S.screen==="page"){var qa=h.indexOf('<div class="eph-qacts'),qacts=qa>=0?h.slice(qa,blockEnd(h,qa)):"",C=function(inner){return '<div class="epd-sec eph-dsecs eph-psecs eph-pcard'+(blk?' eph-bedit-on':'')+'">'+inner+'</div>'};
    return '<div class="eph-pg eph-pgp">'+(qacts?'<div class="eph-pgtop">'+qacts+'</div>':'')+'<aside class="eph-side"><div class="epd-sec eph-dsecs eph-psecs'+(blk?' eph-bedit-on':'')+'">'+sub("General details","pgen",1)+wrap("pgen",gen)+'</div></aside>'+
      '<div class="eph-main">'+C(sub("Processing","pproc",1)+wrap("pproc",proc))+(dev?'<div class="eph-p2">'+C(sub("Firmware &amp; software","pfw",1)+wrap("pfw",fws))+C(sub("Mobile app","pmob",1)+wrap("pmob",mob))+'</div>':C(sub("Mobile app","pmob",1)+wrap("pmob",mob)))+list+'</div></div>'}
  var out=sub("General details","pgen",1)+wrap("pgen",gen)+sub("Processing","pproc")+wrap("pproc",proc)+(dev?sub("Firmware &amp; software","pfw")+wrap("pfw",fws):'')+sub("Mobile app","pmob")+wrap("pmob",mob);
  var tail=e2>0?h.slice(e,j)+h.slice(e2):h.slice(e);
  var pi=tail.indexOf("eph-pinh");if(pi>=0)tail=cut(tail,tail.lastIndexOf('<div class="epd-sec',pi));
  var fi;while((fi=tail.indexOf('<div class="epd-sec eph-favcard'))>=0){var t2=cut(tail,fi);if(t2===tail)break;tail=t2} /* 15.12 review: no timeline on a profile — a plain list of its devices */
  tail=dropSec(tail,"(Devices|Assets) with this profile");
  return h.slice(0,i)+'<div class="epd-sec eph-dsecs eph-psecs'+(blk?' eph-bedit-on':'')+'">'+out+'</div>'+list+tail};
document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("[data-pdev]");if(!a)return;ev.stopPropagation();ev.preventDefault();var n=a.getAttribute("data-pdev"),ent=S.ent==="deviceProfile"?"device":"asset",rows=(ENT[ent]||{}).rows||[],i=-1;rows.forEach(function(x,k){if(i<0&&x.n===n)i=k});if(i<0)return;
  S.ent=ent;S.row=i;S.sub="";S.gtab="";S.dEdit=false;S.dBlk="";if(S.screen==="list")S.screen="panel";save();show()},true);
/* queue option, selects, inputs → Save turns on */
document.addEventListener("click",function(ev){var o=ev.target.closest&&ev.target.closest(".eph-qopt");if(o){ev.stopPropagation();S.dPq=o.getAttribute("data-pq");$$(".eph-qopt").forEach(function(x){var on=x===o;x.classList.toggle("on",on);x.setAttribute("aria-checked",on)});dEnableSave();return}
  var v=ev.target.closest&&ev.target.closest("[data-pview]");if(v){ev.stopPropagation();ev.preventDefault();var n=rec().n,dev=S.ent==="deviceProfile";S.ent=dev?"device":"asset";S.fprof=n;S.fprofEnt=S.ent;S.fstate="";S.grp="";S.own="";S.screen="list";S.dEdit=false;S.dBlk="";save();show();dlgToast("Filtered by profile “"+n+"”");return}
},true);
/* Save: Processing asks first when the queue or rule chain changes for existing devices */
function profApply(n,k){var c=S.prof[n]=S.prof[n]||{},g=function(a){var x=$('[data-pe="'+a+'"]');return x?x.value:null};
  if(k==="pgen"){var d=g("desc");if(d!=null)c.desc=d}
  if(k==="pproc"){var rc=g("rc");if(rc!=null)c.rc=rc;var er=g("erc");if(er!=null)c.erc=er;if(S.dPq)c.q=S.dPq}
  if(k==="pfw"){c.fw=g("fw")||"";c.sw=g("sw")||""}
  if(k==="pmob"){c.dash=g("dash")||""}}
function profDone(msg){S.dEdit=false;S.dBlk="";S.dPq="";save();show();dlgToast(msg)}
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"],[data-dmode="cancel"]');if(!b||!/^p(gen|proc|fw|mob|tr|prov)$/.test(S.dBlk||""))return;
  if(b.getAttribute("data-dmode")==="cancel"){S.dPq="";S.dTr=null;S.dProv=null;return}
  if(b.disabled)return;var r=rec(),n=r.n,k=S.dBlk;S.prof=S.prof||{};
  if(k==="ptr"||k==="pprov"){ev.stopImmediatePropagation();ev.preventDefault();profTabApply(r,k);return}
  if(k==="pproc"){var use=profUse(r),tyw=S.ent==="deviceProfile"?"device":"asset",oq=profQ(n),nq=S.dPq||oq,orc=profRC(n),x=$('[data-pe="rc"]'),nrc=x?x.value:orc,chg=[];
    if(nq!==oq)chg.push('queue: <b>'+oq+'</b> → <b>'+nq+'</b>');if(nrc!==orc)chg.push('rule chain: <b>'+q(orc||"Root Rule Chain")+'</b> → <b>'+q(nrc||"Root Rule Chain")+'</b>');
    if(chg.length&&use){ev.stopImmediatePropagation();ev.preventDefault();window.__pq={n:n,erc:($('[data-pe="erc"]')||{}).value,rc:nrc,q:nq};
      dlgOpen("Change processing for "+use+" "+tyw+(use===1?"":"s")+"?",'<div class="ep-dlg-x2">All '+tyw+'s of the profile <b>'+q(n)+'</b> are affected:</div><ul class="ep-pqchg">'+chg.map(function(t){return '<li>'+t+'</li>'}).join("")+'</ul>'+
        (nq!==oq?'<div class="ep-pqinfo">'+mi("info")+'<span><b>'+nq+'</b> — '+qInfo(nq)[2]+'<code>'+qInfo(nq)[1]+'</code></span></div>':'')+
        '<div class="ep-dlg-x2">This is a profile setting — it can’t be different for a single '+tyw+'.</div>',dlgBtn("Cancel","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="pqgo"><span class="mdc-button__label">'+(nq!==oq?"Change queue":"Change rule chain")+'</span></button>',"ep-dlg-small ep-dlg-pq");return}}
  profApply(n,k);setTimeout(function(){dlgToast((S.ent==="deviceProfile"?"Device":"Asset")+" profile saved")},50);S.dPq=""},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="pqgo"]');if(!b)return;ev.stopPropagation();ev.preventDefault();var w=window.__pq;if(!w)return;S.prof=S.prof||{};var c=S.prof[w.n]=S.prof[w.n]||{};c.q=w.q;c.rc=w.rc;if(w.erc!=null)c.erc=w.erc;dlgClose();profDone("Processing updated for the whole profile")},true);
/* leaving a tab ends any inline edit */
window.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("#egDrawer .mdc-tab,#epPage .mdc-tab,.eg-pagecard .mdc-tab");if(t&&typeof S.dEdit==="number"&&/^p/.test(S.dBlk||"")){S.dEdit=false;S.dBlk="";S.dPq="";S.dTr=null;S.dProv=null}},true);

/* Transport configuration and Device provisioning tabs — rows with inline Edit, fields as on the platform */
function profTabApply(r,k){var c=S.prof[r.n]=S.prof[r.n]||{};
  if(k==="ptr"){var t=$('[data-pe="tt"]');if(t)r.tt=t.value;["tel","apub","asub","pay"].forEach(function(a){var x=$('[data-pe="'+a+'"]');if(x)c[a]=x.value});["spark","puback"].forEach(function(a){var x=$('[data-pck="'+a+'"]');if(x)c[a]=/check_box$/.test(x.textContent.trim())?1:0})}
  if(k==="pprov"){var s=$('[data-pe="prov"]');if(s)c.prov=s.value}
  S.dTr=null;S.dProv=null;profDone(k==="ptr"?"Transport configuration saved":"Device provisioning saved")}
var tabDemoProfPg=tabDemo;tabDemo=function(name,r){var T=String(name).toLowerCase();if(S.ent!=="deviceProfile"||(T!=="transport configuration"&&T!=="device provisioning"))return tabDemoProfPg(name,r);
  var c=profCfg(r.n),key=T==="transport configuration"?"ptr":"pprov",ed=S.dEdit===0&&S.dBlk===key;
  var head=function(t){return '<div class="epd-sech'+(ed?' on':'')+'"><span>'+t+'</span><span class="flex-1"></span>'+(ed?'<span class="eph-bmode">'+mi("edit")+'Edit mode</span>':'<button class="mdc-button epd-edit eph-bedit" data-dblk="'+key+'">'+mi("edit")+'<span class="mdc-button__label">Edit</span></button>')+'</div>'};
  var foot='<div class="epd-sfoot"><button class="mdc-button mdc-button--outlined" data-dmode="cancel"><span class="mdc-button__label">Cancel</span></button><button class="mdc-button mdc-button--unelevated epd-save" data-dmode="save" disabled><span class="mdc-button__label">Save</span></button></div>';
  var ck=function(a,on){return '<span class="eph-pck'+(ed?'':' dis')+'" data-pck="'+a+'">'+mi(on?"check_box":"check_box_outline_blank")+'</span>'},inp=function(a,v){return ed?'<input class="epd-in" data-pe="'+a+'" value="'+q(v)+'">':'<span class="ep2-mono">'+q(v)+'</span>'},body="";
  if(key==="ptr"){var tt=ed&&S.dTr?S.dTr:(r.tt==="MQTT"?"MQTT":"Default"),TH={Default:"Supports basic MQTT, HTTP and CoAP transport",MQTT:"Enables advanced MQTT transport settings",CoAP:"Enables advanced CoAP transport settings",LWM2M:"LWM2M transport type",SNMP:"Specify SNMP transport configuration"};
    body=pRow("Transport type"+(ed?"<b>*</b>":""),ed?pSel('data-pe="tt"',[["Default"],["MQTT"],["CoAP"],["LWM2M"],["SNMP"]],tt):tt+' '+pDim("· "+TH[tt]),ed?TH[tt]:"");
    if(tt==="MQTT")body+=pRow("MQTT Sparkplug B Edge of Network (EoN) node",ed?ck("spark",c.spark):(c.spark?"Yes":"No"))+
      '<div class="eph-dsub"><span>MQTT device topic filters</span></div>'+pRow("Telemetry topic filter"+(ed?"<b>*</b>":""),inp("tel",c.tel||"v1/devices/me/telemetry"))+pRow("Attributes publish topic filter"+(ed?"<b>*</b>":""),inp("apub",c.apub||"v1/devices/me/attributes"))+pRow("Attributes subscribe topic filter"+(ed?"<b>*</b>":""),inp("asub",c.asub||"v1/devices/me/attributes"))+
      '<div class="epd-row eph-enote"><span class="epd-k"></span><span class="epd-v"><span class="eph-ehint">'+mi("info")+'<span>Single [+] and multi-level [#] wildcards supported. [+] is suitable for any topic filter level, e.g. v1/devices/+/telemetry. [#] can replace the topic filter itself and must be the last symbol of the topic, e.g. v1/devices/me/#.</span></span></span></div>'+
      '<div class="eph-dsub"><span>MQTT device payload</span></div>'+pRow("Payload",ed?pSel('data-pe="pay"',[["JSON"],["Protobuf"]],c.pay||"JSON"):(c.pay||"JSON"))+
      pRow("Send PUBACK on PUBLISH message validation failure",ed?ck("puback",c.puback):(c.puback?"Yes":"No"),"By default, the platform will close the MQTT session on message validation failure. When enabled, the platform will send publish acknowledgment instead of closing the session.");
    else if(tt!=="Default")body+='<div class="epd-row eph-enote"><span class="epd-k"></span><span class="epd-v"><span class="eph-ehint">'+mi("info")+'<span>'+tt+' settings are not part of this prototype.</span></span></span></div>';
    return '<div class="epd-sec eph-dsecs eph-psecs">'+head("Transport configuration")+(ed?'<div class="epd-sec editing eph-dblk">'+body+foot+'</div>':body)+'</div>'}
  var pv=ed&&S.dProv?S.dProv:(c.prov||"Disabled"),PO=["Disabled","Allow to create new devices","Check for pre-provisioned devices","X509 Certificates Chain"];
  body=pRow("Provision strategy"+(ed?"<b>*</b>":""),ed?pSel('data-pe="prov"',PO.map(function(x){return [x]}),pv):pv,"How devices of this profile can register themselves on the platform.");
  if(pv===PO[1]||pv===PO[2])body+=pRow("Provision device key"+(ed?"<b>*</b>":""),inp("pkey","nfl2k8p1yd5o9bqwe7xz"))+pRow("Provision device secret"+(ed?"<b>*</b>":""),inp("psec","t3mzv0aq84ncl6ruy2ho"));
  if(pv===PO[3])body+=pRow("Create new devices",ed?ck("x5new",1):"Yes","If selected new devices will be created and client certificate will be used as device credentials.")+pRow("Certificate in PEM format"+(ed?"<b>*</b>":""),ed?'<textarea class="epd-in eph-eta" placeholder="-----BEGIN CERTIFICATE-----"></textarea>':pDim("—"),"","eph-ptop")+pRow("CN Regular Expression variable"+(ed?"<b>*</b>":""),inp("cn","(.*)"),"Required to fetch device name from device's X509 certificate's common name.");
  return '<div class="epd-sec eph-dsecs eph-psecs">'+head("Device provisioning")+(ed?'<div class="epd-sec editing eph-dblk">'+body+foot+'</div>':body)+'</div>'};
document.addEventListener("change",function(ev){var t=ev.target;if(!t.closest||!t.closest(".eph-psecs .eph-dblk"))return;var a=t.getAttribute("data-pe");
  if(a==="tt"){S.dTr=t.value;show();dEnableSave();return}if(a==="prov"){S.dProv=t.value;show();dEnableSave();return}dEnableSave()},true);
document.addEventListener("input",function(ev){if(ev.target.closest&&ev.target.closest(".eph-psecs .eph-dblk"))dEnableSave()},true);
document.addEventListener("click",function(ev){var c=ev.target.closest&&ev.target.closest(".eph-psecs .eph-dblk .eph-pck");if(!c)return;var i=c.querySelector(".mat-icon");if(i){i.textContent=i.textContent.trim()==="check_box"?"check_box_outline_blank":"check_box";dEnableSave()}},true);

/* 15.12 review, global rule: an opened entity takes 2/3 of the work area, the list keeps 1/3 (drag the splitter to change, double-click to return) */
if(!S.dw23Def){S.splitW=0;S.dw23Def=1}
/* with the list at 1/3 next to the groups tree the Name column must stay readable: under 344px the State column steps aside */
(function(){var ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(function(es){var w=es[es.length-1].contentRect.width,rt=document.querySelector(".tb-root");if(rt&&w)rt.classList.toggle("ep-lnarrow",w<344)}):null;
  if(!ro)return;var sh=show;show=function(){var x=sh.apply(this,arguments);try{ro.disconnect();var t=document.querySelector("#egTable");if(t)ro.observe(t)}catch(e){}return x};try{var t0=document.querySelector("#egTable");if(t0)ro.observe(t0)}catch(e){}})();
/* 16.12 review: the full page header mirrors the split-screen (panel) header — entity icon, name + state, label / description line;
   no breadcrumbs row and no pencil. The line under the name is rebuilt on every render (it used to keep the previous entity's text). */
var hTopBarSplit=hTopBar;hTopBar=function(){hTopBarSplit();try{var tools=$(".tb-main-toolbar>.mat-toolbar-tools");if(!tools)return;var on=V()==="h"&&S.screen==="page";
  $$(".eph-psub",tools).forEach(function(x){x.remove()});var ic=tools.querySelector(".eph-pentic");
  if(!on){if(ic)ic.remove();return}
  var bc=tools.querySelector(".tb-breadcrumb");if(!bc)return;if(!ic){ic=document.createElement("span");ic.className="eph-entic eph-pentic";bc.parentNode.insertBefore(ic,bc)}ic.innerHTML=mi(ENTICON[S.ent]||"widgets");
  var r=rec(),lb=r.lbl||"",ds=entDesc(r),prof=S.ent==="deviceProfile"||S.ent==="assetProfile";if(prof&&S.prof&&S.prof[r.n]&&S.prof[r.n].desc!=null)ds=S.prof[r.n].desc;
  if(lb||ds){var d=document.createElement("span");d.className="eph-hsub eph-psub";d.innerHTML=(lb?'<span class="lb" title="Label">'+q(lb)+'</span>':'')+(ds?'<span class="ds" title="Description">'+q(ds)+'</span>':'');bc.appendChild(d)}}catch(e){}};
/* 16.12 review: on the full device page the narrow column keeps General details and Organization; Connection, Firmware & software
   and Processing move to the wide column as cards above the timeline (the last two side by side) */
var overviewHDevWide=overviewH;overviewH=function(r){var h=overviewHDevWide(r);if(!h||S.ent!=="device"||S.screen!=="page"||S.dvar!=="sections")return h;
  try{var a=h.indexOf('<aside class="eph-side">');if(a<0)return h;var o=h.indexOf('<div class="epd-sec eph-dsecs',a);if(o<0)return h;var oe=blockEnd(h,o),tag='<div class="epd-sec">',i=h.indexOf(tag,o);if(i<0||i>oe)return h;
    var ie=blockEnd(h,i),s0=i+tag.length,inner=h.slice(s0,ie-6),parts=inner.split(/(?=<div class="eph-dsub)/),keep=parts[0],mv={},on=h.slice(o,o+90).indexOf("eph-bedit-on")>=0;
    parts.slice(1).forEach(function(c){var m=/^<div class="eph-dsub[^"]*">[\s\S]*?<span>([^<]*)<\/span>/.exec(c),t=m?m[1].replace(/&amp;/g,"&"):"";if(t==="Connection"||t==="Firmware & software"||t==="Processing")mv[t]=c;else keep+=c});
    var card=function(c,cls){return c?'<div class="epd-sec eph-dsecs eph-pcard eph-dvw'+(cls?' '+cls:'')+(on?' eph-bedit-on':'')+'"><div class="epd-sec">'+c.replace(/^<div class="eph-dsub/,'<div class="epd-sech eph-dvh')+'</div></div>':''};
    var ov=h.indexOf('<div class="eph-ov">');if(ov<0||ov>a)return h;var ove=blockEnd(h,ov),two=(mv["Firmware & software"]?1:0)+(mv.Processing?1:0);
    var p2=two?'<div class="eph-p2'+(two<2?' one':'')+'">'+card(mv["Firmware & software"])+card(mv.Processing)+'</div>':'';
    return h.slice(0,ov)+card(mv.Connection,"eph-dvconn")+p2+h.slice(ov,s0)+keep+h.slice(ie-6)}catch(e){return h}}; /* 16.12: the two cards sit above the timeline */
/* 16.12 review: pinned attributes in the timeline card are value cards (an attribute has no history to draw on a lane) */
function attrCard(html){var d=document.createElement("div");d.innerHTML=html;var l=d.querySelector(".l"),k=l?l.getAttribute("title")||"":"",mb=d.querySelector(".eph-rowmore"),b=d.querySelector(".r b"),sm=d.querySelector(".r small");
  return '<div class="eph-vc eph-vca eph-acard"><div class="t"><span title="'+q(k)+'">'+q(k)+'</span>'+(mb?mb.outerHTML:'')+'</div><div class="v sm" title="'+q(b?b.textContent:"")+'">'+(b?b.innerHTML:"—")+'</div><div class="s">'+(sm?sm.innerHTML.replace(/^updated\s*/i,""):"")+'</div></div>'}
var overviewHAC=overviewH;overviewH=function(r){var h=overviewHAC(r);if(!h||h.indexOf('eph-tl-lane eph-tl-attr')<0)return h;
  /* 16.12 review (2): attributes are not part of the timeline at all — the group leaves it and becomes its own card of value cards right under the timeline card */
  try{var tag='<div class="eph-tl-lane eph-tl-attr',cards="",first=h.indexOf(tag),a;
    while((a=h.indexOf(tag))>=0){var e=blockEnd(h,a);if(e<=a)break;cards+=attrCard(h.slice(a,e));
      var sb=h.lastIndexOf('<div class="eph-tl-sub"',a);if(sb>=0&&blockEnd(h,sb)===a&&/Attributes/.test(h.slice(sb,a))){h=h.slice(0,sb)+h.slice(e)}else h=h.slice(0,a)+h.slice(e)}
    if(!cards)return h;var fc=Math.max(h.lastIndexOf('<div class="epd-sec ',Math.min(first,h.length-1)),h.lastIndexOf('<div class="epd-sec"',Math.min(first,h.length-1)));if(fc<0)return h;var fe=blockEnd(h,fc);if(fe<0)return h;
    var card='<div class="epd-sec '+(S.screen==="page"?"eph-card":"eph-row")+' eph-attrcard"><div class="epd-sech"><span>Attributes</span><span class="flex-1"></span><button class="mdc-button epd-edit eph-subla" data-gtab="Attributes" title="Open the Attributes tab"><span class="mdc-button__label">View all</span>'+mi("chevron_right")+'</button></div><div class="eph-vcgrid eph-vcgrid-a eph-acards">'+cards+'</div></div>';
    return h.slice(0,fe)+card+h.slice(fe)}catch(x){return h}};
var tlGroupsApplyAC=tlGroupsApply;tlGroupsApply=function(root){tlGroupsApplyAC(root);(root||document).querySelectorAll(".eph-tl-acards").forEach(function(g){var p=g.previousElementSibling;g.classList.toggle("eph-tl-hid",!!(p&&p.classList.contains("eph-tl-sub")&&p.classList.contains("col")))})};

/* 16.12 review: dropdowns of the inline edit are Material selects (outlined trigger + menu panel), not the browser's list.
   The native <select> stays in the DOM (hidden) and keeps its value and change event, so the edit logic does not change. */
var MSEL=null;
function mselClose(){if(!MSEL)return;try{MSEL.p.remove();if(MSEL.b&&MSEL.b.isConnected)MSEL.b.setAttribute("aria-expanded","false")}catch(e){}MSEL=null}
function mselPlace(p,anchor){var r=anchor.getBoundingClientRect(),vh=innerHeight,h=Math.min(p.scrollHeight,280),below=vh-r.bottom-8,up=below<Math.min(h,160)&&r.top>below;
  p.style.left=Math.round(r.left)+"px";p.style.minWidth=Math.round(r.width)+"px";p.style.maxHeight=Math.max(120,Math.min(280,(up?r.top:below)-8))+"px";
  if(up){p.style.bottom=Math.round(vh-r.top+4)+"px";p.style.top="auto"}else{p.style.top=Math.round(r.bottom+4)+"px";p.style.bottom="auto"}}
function mselOpen(b,items,cur,pick){mselClose();var p=document.createElement("div");p.className="ep-mselp";p.setAttribute("role","listbox");
  if(!items.length){p.innerHTML='<div class="ep-msele">No matches</div>'}
  items.forEach(function(it){var o=document.createElement("button");o.type="button";o.className="ep-mselo"+(it.v===cur?" sel":"");o.setAttribute("role","option");o.setAttribute("aria-selected",it.v===cur);o.textContent=it.t;o.addEventListener("click",function(ev){ev.stopPropagation();ev.preventDefault();pick(it.v)});p.appendChild(o)});
  document.body.appendChild(p);mselPlace(p,b);MSEL={p:p,b:b};b.setAttribute("aria-expanded","true");var s=p.querySelector(".sel");if(s)s.scrollIntoView({block:"nearest"});return p}
function mselEnhance(){$$("#egDrawer .epd-sec.editing select,#epPage .epd-sec.editing select").forEach(function(s){if(s.__m||s.hasAttribute("data-gaddsel"))return;s.__m=1;s.classList.add("ep-msel-n");s.tabIndex=-1;
  var b=document.createElement("button"),o=s.options[s.selectedIndex];b.type="button";b.className="ep-msel";b.setAttribute("aria-haspopup","listbox");b.setAttribute("aria-expanded","false");b.innerHTML='<span class="v"></span>'+mi("arrow_drop_down");
  b.querySelector(".v").textContent=o?o.textContent:"";b.__s=s;s.parentNode.insertBefore(b,s.nextSibling)})}
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{mselClose();mselEnhance()}catch(e){}return x};try{mselEnhance()}catch(e){}})();
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-msel");if(!b||!b.__s)return;ev.preventDefault();ev.stopPropagation();if(MSEL&&MSEL.b===b){mselClose();return}
  var s=b.__s,items=[].map.call(s.options,function(o){return {v:o.value,t:o.textContent}});
  mselOpen(b,items,s.value,function(v){s.value=v;var o=s.options[s.selectedIndex];b.querySelector(".v").textContent=o?o.textContent:"";mselClose();try{b.focus()}catch(e){}s.dispatchEvent(new Event("change",{bubbles:true}))});
  var f=MSEL.p.querySelector(".sel")||MSEL.p.querySelector(".ep-mselo");if(f)f.focus()},true);
document.addEventListener("mousedown",function(ev){if(!MSEL)return;var t=ev.target;if(MSEL.p.contains(t)||(t.closest&&(t.closest(".ep-msel")===MSEL.b||t.closest(".eph-gfield")===MSEL.b)))return;mselClose()},true);
document.addEventListener("keydown",function(ev){if(!MSEL)return;var os=[].slice.call(MSEL.p.querySelectorAll(".ep-mselo")),i=os.indexOf(document.activeElement);
  if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();var b=MSEL.b,inp=b.querySelector&&b.querySelector(".eph-ginp");mselClose();try{(inp||b).focus()}catch(e){}return}
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){if(!os.length)return;ev.preventDefault();os[(i<0?(ev.key==="ArrowDown"?0:os.length-1):(i+(ev.key==="ArrowDown"?1:os.length-1))%os.length)].focus()}
  else if(ev.key==="Tab")mselClose()},true);
addEventListener("resize",mselClose);document.addEventListener("scroll",function(ev){if(MSEL&&!MSEL.p.contains(ev.target))mselClose()},true);

/* 16.12 review: Groups edit is one chips input — the chips sit inside the field, typing filters the owner's groups;
   the note about leaving groups belongs to the Owner row (no divider above it) */
var orgEditRowsGF=orgEditRows;orgEditRows=function(r){var h=orgEditRowsGF(r),own=(S.dOwn&&S.dGrFor===r.n)?S.dOwn:(r.cust||"Tenant"),gr=S.dGr||[],all=ownerGroups(own).filter(function(g){return gr.indexOf(g)<0});
  var chips=gr.map(function(g){return '<span class="eph-gchip">'+mi("folder")+'<span>'+q(g)+'</span><button type="button" class="eph-gx" data-grm="'+q(g)+'" title="Remove from group">'+mi("close")+'</button></span>'}).join("");
  var field='<span class="eph-gfield" data-gfield>'+chips+(all.length?'<input class="eph-ginp" data-ginp autocomplete="off" aria-label="Add to group" placeholder="'+(gr.length?"Add group":"Add to group")+'"><select class="ep-msel-n" data-gaddsel tabindex="-1" aria-hidden="true"><option value=""></option>'+all.map(function(g){return '<option>'+q(g)+'</option>'}).join("")+'</select>':(gr.length?'':'<span class="eph-dim">No groups of '+q(own)+'</span>'))+'</span>';
  var i=h.indexOf('<span class="eph-gchips">');if(i<0)return h;var e=blockEnd2(h,i,"span");return e<0?h:h.slice(0,i)+field+h.slice(e)};
function blockEnd2(h,i,tag){var re=new RegExp("<(/?)"+tag+"\\b[^>]*>","g"),d=0,m;re.lastIndex=i;while((m=re.exec(h))){if(!m[1])d++;else{d--;if(!d)return m.index+m[0].length}}return -1}
function gfOpen(inp){var f=inp.closest(".eph-gfield"),s=f&&f.querySelector("[data-gaddsel]");if(!s)return;var qv=inp.value.trim().toLowerCase(),items=[].map.call(s.options,function(o){return {v:o.value,t:o.textContent}}).filter(function(o){return o.v&&(!qv||o.t.toLowerCase().indexOf(qv)>=0)});
  mselOpen(f,items,null,function(v){mselClose();s.value=v;s.dispatchEvent(new Event("change",{bubbles:true}));setTimeout(function(){var n=document.querySelector("#epPage [data-ginp],#egDrawer [data-ginp]");if(n)n.focus()},0)})}
document.addEventListener("click",function(ev){var f=ev.target.closest&&ev.target.closest(".eph-gfield");if(!f||ev.target.closest(".eph-gx"))return;var inp=f.querySelector(".eph-ginp");if(!inp)return;if(ev.target!==inp)inp.focus();if(MSEL&&MSEL.b===f)return;gfOpen(inp)},true);
document.addEventListener("input",function(ev){var inp=ev.target.closest&&ev.target.closest(".eph-ginp");if(inp)gfOpen(inp)},true);
document.addEventListener("keydown",function(ev){var inp=ev.target.closest&&ev.target.closest(".eph-ginp");if(!inp)return;
  if(ev.key==="Backspace"&&!inp.value){var xs=inp.closest(".eph-gfield").querySelectorAll(".eph-gx");if(xs.length){ev.preventDefault();mselClose();xs[xs.length-1].click();setTimeout(function(){var n=document.querySelector("#epPage [data-ginp],#egDrawer [data-ginp]");if(n)n.focus()},0)}}
  else if(ev.key==="ArrowDown"&&!MSEL){ev.preventDefault();gfOpen(inp)}
  else if(ev.key==="Enter"&&MSEL){ev.preventDefault();var o=MSEL.p.querySelector(".ep-mselo");if(o)o.click()}},true);
/* the root knows which entity is open (styles that depend on it, e.g. the filled Inactive chip of a device) */
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{var rt=document.querySelector(".tb-root");if(rt)rt.setAttribute("data-ent",S.ent||"")}catch(e){}return x};try{var rt=document.querySelector(".tb-root");if(rt)rt.setAttribute("data-ent",S.ent||"")}catch(e){}})();
/* 16.12 review: A/B — timeline group rows (Telemetry, Alarms) on a grey ground (default) or plain */
if(!S.tlsubDef){S.tlsub="grey";S.tlsubDef=1}
(function(){var ap=function(){try{var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-tlsub-plain",S.tlsub==="plain")}catch(e){}};var sh=show;show=function(){var x=sh.apply(this,arguments);ap();return x};ap()})();
/* 16.12 review: a pill that points to a device carries its state as a dot on the icon (filled green = Active, grey ring = Inactive —
   the same convention as the compact list). Only for devices: profiles, groups, customers, rule chains have no state. */
function lkDots(){try{var st={},gw={};(((ENT.device||{}).rows)||[]).forEach(function(x){if(!(x.n in st)){st[x.n]=x.st!==0;gw[x.n]=!!x.gw}});
  $$("a.eph-lkp,.eph-rtname").forEach(function(a){if(a.querySelector(".eph-lkdot"))return;var ic=a.querySelector(".mat-icon");if(!ic)return;
    var tr=a.closest("tr[data-rnode]"),row=a.closest(".epd-row"),k=row&&row.querySelector(".epd-k"),dev=(a.hasAttribute("data-pdev")&&S.ent==="deviceProfile")||(tr&&/^Device\|/.test(tr.getAttribute("data-rnode")||""))||(k&&/^(Gateway|Parent gateway)/.test(k.textContent.trim()));
    if(!dev)return;var t=a.querySelector(".t")||a.querySelector("a.ep-link")||a.querySelector(".eph-rtn")||a,n=t.textContent.trim();if(!(n in st))return;
    var d=document.createElement("i");d.className="eph-lkdot "+(st[n]?"on":"off");d.setAttribute("role","img");d.setAttribute("aria-label",st[n]?"Active":"Inactive");d.title=st[n]?"Active":"Inactive";ic.parentNode.insertBefore(d,ic.nextSibling);
    /* a gateway keeps its mark after the name, as in the list — a plain icon, no circle */
    if(gw[n]&&!a.querySelector(".eph-lkgw")){var g=document.createElement("span");g.className="ep-gwtag eph-lkgw";g.title="Gateway: other devices connect through it";g.setAttribute("aria-label","Gateway");g.innerHTML=mi("router");(t===a?a:t.parentNode).insertBefore(g,t===a?null:t.nextSibling)}})}catch(e){}}
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);lkDots();return x};lkDots()})();
/* 16.12 review: on the full page the quick actions (Make default, Export, …) live in the page header, before Copy ID — not in a row of their own above the content */
function qactsToHeader(){try{var ac=document.querySelector("#epTopA");if(!ac)return;var old=ac.querySelector(".eph-hqacts");if(old)old.remove();if(S.screen!=="page")return;
  var qa=document.querySelector("#epPage .eph-qacts");if(!qa||!qa.children.length)return;var w=document.createElement("span");w.className="eph-hqacts";w.innerHTML=qa.innerHTML;ac.insertBefore(w,ac.firstChild); /* a copy: the header is rebuilt more often than the body */
  var top=qa.closest(".eph-pgtop");(top||qa).style.display="none"}catch(e){}}
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);qactsToHeader();return x};var ht=hTopBar;hTopBar=function(){var x=ht.apply(this,arguments);qactsToHeader();return x};qactsToHeader()})();
document.addEventListener("keydown",function(ev){if(ev.key!=="Enter"&&ev.key!==" ")return;var r=ev.target.closest&&ev.target.closest(".eph-pdev[data-pdev]");if(!r||ev.target!==r)return;ev.preventDefault();r.click()},true);
/* Make default: the platform's confirmation (texts from the locale file); the default profile has no such action */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-act="Make device profile default"],[data-act="Make asset profile default"]');if(!b||b.closest(".ep-dlg"))return;if(S.ent!=="deviceProfile"&&S.ent!=="assetProfile")return;
  ev.preventDefault();ev.stopPropagation();var r=rec(),dev=S.ent==="deviceProfile",ty=dev?"device":"asset";if(r.def){dlgToast("This is already the default "+ty+" profile");return}
  dlgOpen("Are you sure you want to make the "+ty+" profile '"+q(r.n)+"' default?",'<div class="ep-dlg-x2">After the confirmation the '+ty+' profile will be marked as default and will be used for new '+ty+'s with no profile specified.</div>',dlgBtn("No","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="mkdefgo"><span class="mdc-button__label">Yes</span></button>',"ep-dlg-small")},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="mkdefgo"]');if(!b)return;ev.stopPropagation();ev.preventDefault();var r=rec();E().rows.forEach(function(x){x.def=x===r?1:0});dlgClose();save();show();dlgToast("“"+r.n+"” is now the default profile")},true);
var qactsToHeaderDef=qactsToHeader;qactsToHeader=function(){qactsToHeaderDef();try{if(S.ent!=="deviceProfile"&&S.ent!=="assetProfile")return;var r=rec();if(!r||!r.def)return;$$('[data-act="Make device profile default"],[data-act="Make asset profile default"]').forEach(function(b){if(b.closest(".eph-qacts,.eph-hqacts")){b.disabled=true;b.title="This profile is already the default";b.classList.add("mat-mdc-button-disabled")}})}catch(e){}};
/* the header actions area is also rewritten by older timers — put the quick actions back whenever they went missing */
epStep(function(){var ac=document.querySelector("#epTopA");if(!ac||S.screen!=="page"||ac.querySelector(".eph-hqacts"))return;var qa=document.querySelector("#epPage .eph-qacts");if(qa&&qa.children.length)qactsToHeader()});

/* 16.12 review: the "Default" chip of a profile sits in the title line, next to the name (as in the panel header) — not after the whole title block */
var hTopBarDef=hTopBar;hTopBar=function(){hTopBarDef();try{var tools=$(".tb-main-toolbar>.mat-toolbar-tools");if(!tools)return;var cur=tools.querySelector("#egTitle .cur");if(!cur)return;
  [].slice.call(cur.querySelectorAll(".ep2-type")).forEach(function(x){x.remove()});if(V()!=="h"||S.screen!=="page")return;var chip=tools.querySelector("#epTopH>.ep2-type");if(chip)cur.appendChild(chip)}catch(e){}};
/* 16.12 review: an empty value (—, None assigned, No image) is lighter than a real one */
function vEmptyMark(){try{$$("#egDrawer .epd-row>.epd-v,#epPage .epd-row>.epd-v").forEach(function(v){var t="";[].forEach.call(v.childNodes,function(n){if(n.nodeType===3)t+=n.textContent;else if(n.nodeType===1&&n.tagName!=="BUTTON"&&!n.classList.contains("eph-rowact"))t+=n.textContent});
  v.classList.toggle("eph-vempty",/^(—|–|-|None assigned|No image|None|No value|Not set)$/.test(t.replace(/\s+/g," ").trim()))})}catch(e){}}
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);vEmptyMark();return x};vEmptyMark()})();
/* 16.12 review: A/B "Data layout: Dashboard" — Connection stays on top (banner, connection and alarm lanes on the shared axis);
   every pinned telemetry key leaves the timeline and becomes its own chart widget, attributes become value tiles — one fixed grid, like a dashboard */
if(!S.pinlDef){S.pinl="lanes";S.pinlDef=1}
function dashTransform(h){try{var m=/<div class="epd-sec[^"]*eph-favcard[^"]*"/.exec(h);if(!m)return h;var a=m.index,e=blockEnd(h,a);if(e<0)return h;
  var box=document.createElement("div");box.innerHTML=h.slice(a,e);var fav=box.firstElementChild,tl=fav&&fav.querySelector(".eph-tl");if(!tl)return h;
  var sub=[].filter.call(tl.querySelectorAll(".eph-tl-sub"),function(s){return /Telemetry/.test(s.textContent)})[0];if(!sub)return h;
  var lanes=[],rm=[sub],n=sub.nextElementSibling;
  while(n&&!n.classList.contains("eph-tl-sub")&&!n.classList.contains("eph-tl-cursor")&&!n.classList.contains("eph-tl-nav")){
    if(n.classList.contains("eph-tl-body")){[].forEach.call(n.querySelectorAll(".eph-tl-lane"),function(l){lanes.push(l)});rm.push(n)}else if(n.classList.contains("eph-tl-lane")){lanes.push(n);rm.push(n)}else if(n.classList.contains("eph-tl-offc"))rm.push(n);n=n.nextElementSibling}
  if(!lanes.length)return h;var ax=tl.querySelector(".eph-tl-axis"),st=tl.getAttribute("style")||"",za=tl.getAttribute("data-za")||"0",zb=tl.getAttribute("data-zb")||"1";
  var W=lanes.map(function(l){return '<div class="epd-sec eph-card eph-dw"><div class="eph-tl eph-tl-chart eph-dw-tl" style="'+q(st)+'" data-za="'+za+'" data-zb="'+zb+'">'+l.outerHTML+(ax?ax.outerHTML:"")+'</div></div>'}).join("");
  rm.forEach(function(x){x.remove()});fav.classList.add("eph-dw-top");
  var rest=h.slice(e),at=rest.search(/<div class="epd-sec[^"]*eph-attrcard[^"]*"/),A="";
  if(at>=0){var ae=blockEnd(rest,at),b2=document.createElement("div");b2.innerHTML=rest.slice(at,ae);[].forEach.call(b2.querySelectorAll(".eph-acard"),function(c){c.classList.add("eph-dw-attr");A+='<div class="epd-sec eph-card eph-dw eph-dw-a">'+c.outerHTML+'</div>'});rest=rest.slice(0,at)+rest.slice(ae)}
  return h.slice(0,a)+fav.outerHTML+'<div class="eph-dwgrid">'+W+A+'</div>'+rest}catch(x){return h}}
var overviewHDash=overviewH;overviewH=function(r){var h=overviewHDash(r);if(!h||S.pinl!=="dash"||(S.pinv||"plain")!=="timeline"||isProfEnt())return h;return dashTransform(h)};
(function(){var ap=function(){try{var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-pinl-dash",S.pinl==="dash")}catch(e){}};var sh=show;show=function(){var x=sh.apply(this,arguments);ap();return x};ap()})();
/* 16.12 review: a queue is a setting, not a state — plain text, never a coloured chip; the tooltip says what a queue is in plain words */
var QHELP_DEV="The rule engine queue that holds this device’s messages before they are processed. It decides the order of processing and whether a message that fails is tried again. It comes from the device profile; Main is the default.";
var QHELP_PROF=function(ty){return "The rule engine queue that holds the messages of this profile’s "+ty+"s before they are processed. It decides the order of processing and whether a message that fails is tried again. Main is the default; other queues are added by a system administrator."};
qChip=function(r){return '<span class="eph-q">'+q(qOf(r))+'</span>'};
pQueueView=function(k){return '<span class="eph-q">'+q(k)+'</span>'};
var overviewHQH=overviewH;overviewH=function(r){var h=overviewHQH(r);if(!h)return h;
  if(S.ent==="device")h=h.replace(/(<span class="epd-k">Queue)<span class="epd-hint">[^<]*<\/span>/,'$1<span class="epd-hint">'+QHELP_DEV+'</span>').replace(/(<span class="epd-k">Queue)(<span class="eph-help"[^>]*data-tip=")[^"]*(")/,function(m,a,b,c){return a+b.replace(/aria-label="[^"]*"/,'aria-label="'+q(QHELP_DEV)+'"')+q(QHELP_DEV)+c});
  if(S.ent==="deviceProfile"||S.ent==="assetProfile"){var t=QHELP_PROF(S.ent==="deviceProfile"?"device":"asset");h=h.replace(/(<span class="epd-k">Queue)<span class="eph-help" tabindex="0" role="img" aria-label="[^"]*" data-tip="[^"]*">/,'$1<span class="eph-help" tabindex="0" role="img" aria-label="'+q(t)+'" data-tip="'+q(t)+'">')}
  return h};
/* 16.12 review: the header already shows the name, label and description — General details lists them only in edit mode.
   In the panel (split screen) Connection is part of General details: no own header; General's Edit also edits the credentials. */
var overviewHGen=overviewH;overviewH=function(r){var h=overviewHGen(r);if(!h||!r||S.dvar!=="sections"||["device","asset","deviceProfile","assetProfile"].indexOf(S.ent)<0||h.indexOf("eph-dsecs")<0)return h;
  try{var box=document.createElement("div");box.innerHTML=h;var sec=box.querySelector(".eph-dsecs");if(!sec)return h;
    [].forEach.call(box.querySelectorAll(".eph-dsecs .epd-row"),function(row){if(row.closest(".editing"))return;var k=row.querySelector(".epd-k");if(!k)return;var t=(k.firstChild&&k.firstChild.nodeType===3?k.firstChild.textContent:k.textContent).trim();
      if(/^(Name|Label|Description)$/.test(t))row.remove()});
    if(S.ent==="device"&&S.screen!=="page"){var cs=[].filter.call(sec.querySelectorAll(".eph-dsub"),function(d){return /^Connection$/.test((d.querySelector("span")||{}).textContent||"")})[0];
      var gen=S.dEdit===0&&S.dBlk==="general";if(cs){cs.remove();
        if(gen){var ed=sec.querySelector(".epd-sec.editing"),ft=ed&&ed.querySelector(".epd-sfoot"),cn=sec.querySelector(".eph-cnrow"),cr=sec.querySelector(".eph-crrow");
          if(ft){if(cn)ed.insertBefore(cn,ft);if(cr)cr.remove();var t=document.createElement("div");t.innerHTML=credEditRow(r);while(t.firstChild)ed.insertBefore(t.firstChild,ft)}}}}
    return box.innerHTML}catch(x){return h}};
/* saving General in the panel also saves the credentials (read from the form before the block re-renders) */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dmode="save"]');if(!b||b.disabled||S.dBlk!=="general"||S.ent!=="device"||S.screen==="page")return;var r=rec();if(!r)return;var blk=b.closest(".epd-sec.editing");if(!blk||!blk.querySelector(".eph-ecred"))return;
  var tg=blk.querySelector(".tb-toggle.checked[data-ecredt]");if(tg){S.credt=S.credt||{};S.credt[r.n]=tg.getAttribute("data-ecredt")}
  var tk=blk.querySelector('[data-ecred="tok"]');if(tk){S.tok=S.tok||{};S.tok[r.n]=tk.value}
  var c=blk.querySelector('[data-ecred="c"]');if(c){S.mqc=S.mqc||{};S.mqc[r.n]={c:c.value,u:(blk.querySelector('[data-ecred="u"]')||{}).value,p:(blk.querySelector('[data-ecred="p"]')||{}).value}}},true);
/* 16.12 review: Processing reads in the order a message goes — it waits in the queue first, then the rule chain processes it */
var overviewHQF=overviewH;overviewH=function(r){var h=overviewHQF(r);if(!h||h.indexOf('<span class="epd-k">Queue')<0)return h;
  try{var box=document.createElement("div");box.innerHTML=h;var key=function(row){var k=row.querySelector(".epd-k");return k?((k.firstChild&&k.firstChild.nodeType===3?k.firstChild.textContent:k.textContent)||"").trim():""};
    [].forEach.call(box.querySelectorAll(".epd-row"),function(qr){if(key(qr)!=="Queue")return;var p=qr.previousElementSibling;while(p&&p.classList.contains("epd-row")&&!/^(Rule chain|Default rule chain)$/.test(key(p)))p=p.previousElementSibling;
      if(p&&p.classList.contains("epd-row")&&/^(Rule chain|Default rule chain)$/.test(key(p)))p.parentNode.insertBefore(qr,p)});
    return box.innerHTML}catch(x){return h}};
/* 16.12 review: Processing matters more than Organization — the device blocks go General details → Processing → Firmware & software → Organization */
var overviewHOrd=overviewH;overviewH=function(r){var h=overviewHOrd(r);if(!h||S.ent!=="device"||h.indexOf("eph-dsecs")<0)return h;
  try{var box=document.createElement("div"),ORD=["Processing","Firmware & software","Organization"];box.innerHTML=h;
    [].forEach.call(box.querySelectorAll(".eph-dsecs>.epd-sec"),function(sec){var subs=[].filter.call(sec.children,function(c){return c.classList.contains("eph-dsub")});if(subs.length<2)return;
      var groups={},order=[];subs.forEach(function(s){var t=((s.querySelector("span")||{}).textContent||"").trim(),nodes=[s],n=s.nextElementSibling;while(n&&!n.classList.contains("eph-dsub")){nodes.push(n);n=n.nextElementSibling}groups[t]=nodes;order.push(t)});
      var tail=[];var last=groups[order[order.length-1]];
      order.sort(function(a,b){var ia=ORD.indexOf(a),ib=ORD.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)});
      order.forEach(function(t){groups[t].forEach(function(n){sec.appendChild(n)})})});
    /* full page: the two cards side by side — Processing first */
    [].forEach.call(box.querySelectorAll("#epPage .eph-p2, .eph-p2"),function(p2){var cs=[].slice.call(p2.children),pi=cs.findIndex(function(c){return /^\s*Processing/.test((c.querySelector(".epd-sech")||{}).textContent||"")});if(pi>0)p2.insertBefore(cs[pi],cs[0])});
    return box.innerHTML}catch(x){return h}};
/* 16.12 review: Credentials row was busy — the type, then the token itself; no transport word (the header facts and the profile carry it), no grey code box */
var overviewHCred=overviewH;overviewH=function(r){var h=overviewHCred(r);if(!h||S.ent!=="device")return h;
  return h.replace(/(<div class="epd-row epd-hrow eph-crrow">[\s\S]*?<span class="eph-cnv"><span>[^<]*?)\s*<span class="eph-dim">(?:MQTT|HTTP, MQTT, CoAP|MQTT · gateway API)<\/span>/,'$1')};
/* 16.12 review: "Reported firmware" is what the device itself says it runs (client attribute current_fw_version) — demo data has a value for each
   device that reported one; a device that never reported has no row */
function repFw(r){if(r.sw)return r.sw;var n=r.n||"";if(r.st===0&&/hub-00[12]$/.test(n))return "";if(/^CO2/.test(n))return "1.2.0";if(/^Thermostat/.test(n))return "1.4.2";if(/^AM308/.test(n))return "2.0.9";if(/^Gateway/.test(n))return "3.6.2";if(/hub/.test(n))return "0.9.4";return ""}
var overviewHRF=overviewH;overviewH=function(r){var h=overviewHRF(r);if(!h||S.ent!=="device"||!r||h.indexOf('<span class="epd-k">Reported firmware')<0)return h;var v=repFw(r);
  try{var box=document.createElement("div");box.innerHTML=h;[].forEach.call(box.querySelectorAll(".epd-row"),function(row){var k=row.querySelector(".epd-k");if(!k||!/^Reported firmware/.test(k.textContent))return;
    if(!v){row.remove();return}var vv=row.querySelector(".epd-v");if(vv){vv.textContent=v;vv.classList.remove("eph-vempty")}});return box.innerHTML}catch(x){return h}};
/* 16.12 review: A/B "Edit style" — three ways to edit a Details block (research: PatternFly, SAP Fiori, Jira / Salesforce Lightning)
   block — Edit in the block header, Save / Cancel under the fields (as before)
   hdr   — Save / Cancel take the place of Edit in the block header; no footer
   field — a pencil on each editable row; only that row turns into a field, ✓ / ✕ next to it; Enter saves, Esc cancels */
if(!S.edstDef){S.edst="block";S.edstDef=1}
var FNOEDIT=/^(State|Reported firmware|Profile type|Transport type|Created|Devices)$/;
function rowKey(row){if(row.classList&&row.classList.contains("eph-crnamed"))return "Credentials";var k=row.querySelector(".epd-k");if(!k)return"";var t=k.firstChild&&k.firstChild.nodeType===3?k.firstChild.textContent:k.textContent;return (t||"").replace(/\*/g,"").trim()}
var FSNAP={};
function edStyleApply(){try{var rt=document.querySelector(".tb-root");if(rt){rt.classList.toggle("ep-edst-hdr",S.edst==="hdr");rt.classList.toggle("ep-edst-field",S.edst==="field")}
  var roots=$$("#egDrawer,#epPage");
  /* Header style: move Cancel / Save into the header of the block in edit */
  if(S.edst==="hdr"||S.edst==="field")roots.forEach(function(root){$$(".epd-sec.editing",root).forEach(function(ed){var ft=ed.querySelector(".epd-sfoot");if(!ft||ft.__moved)return;
      if(S.edst==="hdr"){var hd=null,p=ed.previousElementSibling;while(p&&!hd){if(p.classList.contains("eph-dsub")||p.classList.contains("epd-sech"))hd=p;p=p.previousElementSibling}
        if(!hd){var par=ed.parentElement;hd=par&&[].filter.call(par.children,function(c){return c.classList.contains("epd-sech")&&c.querySelector(".eph-bmode")})[0]}
        if(!hd)hd=(ed.closest(".epd-sec:not(.editing)")||document).querySelector(".epd-sech:has(.eph-bmode),.eph-dsub:has(.eph-bmode)");
        if(!hd)return;var bm=hd.querySelector(".eph-bmode");var w=document.createElement("span");w.className="eph-hacts";while(ft.firstChild)w.appendChild(ft.firstChild);if(bm)bm.replaceWith(w);else hd.appendChild(w);ft.__moved=1;ft.remove()}})});
  /* Field style: pencils on rows; in edit, only the chosen row is a field */
  if(S.edst!=="field")return;
  if(S.dEdit===0&&S.dField){roots.forEach(function(root){$$(".epd-sec.editing",root).forEach(function(ed){var tgt=null,rows=[].filter.call(ed.children,function(c){return c.classList.contains("epd-row")});
      rows.forEach(function(row){var k=rowKey(row);if(k===S.dField){tgt=row;return}if(row.classList.contains("eph-enote")&&tgt&&row.previousElementSibling===tgt)return;
        var snap=FSNAP[k];if(snap){var t=document.createElement("div");t.innerHTML=snap;var v=t.firstElementChild;v.classList.add("eph-fview");row.replaceWith(v)}else row.style.display="none"});
      ed.classList.add("eph-fedit");var ft=ed.querySelector(".epd-sfoot");if(tgt&&ft&&!ft.classList.contains("eph-ffoot")){ft.classList.add("eph-ffoot");var last=tgt;while(last.nextElementSibling&&last.nextElementSibling.classList.contains("eph-enote"))last=last.nextElementSibling;
        if(last.nextElementSibling!==ft)last.insertAdjacentElement("afterend",ft);var f=tgt.querySelector("input:not([type=hidden]),textarea,.ep-msel,.eph-ginp,.mdc-switch,.tb-toggle");if(f)try{f.focus()}catch(e){}}
      var hd=ed.previousElementSibling;$$(".eph-bmode",ed.parentElement).forEach(function(b){b.style.display="none"})})});return}
  roots.forEach(function(root){$$("[data-dblk]",root).forEach(function(btn){var key=btn.getAttribute("data-dblk"),hd=btn.closest(".eph-dsub,.epd-sech");if(!hd)return;var n=hd.nextElementSibling;
    while(n&&!n.classList.contains("eph-dsub")&&!n.classList.contains("epd-sech")){if(n.classList.contains("epd-row")&&!n.querySelector(".eph-fpen")){var k=rowKey(n);
        if(k&&!FNOEDIT.test(k)&&!(S.ent==="device"&&/^(Rule chain|Queue)$/.test(k))&&!n.classList.contains("eph-enote")){var pb=document.createElement("button");pb.type="button";pb.className="mdc-icon-button mat-mdc-icon-button eph-fpen";pb.title="Edit "+k;pb.setAttribute("aria-label","Edit "+k);pb.setAttribute("data-fblk",key);pb.setAttribute("data-ffield",k);pb.innerHTML=mi("edit");(n.querySelector(".epd-v")||n).appendChild(pb)}}
      n=n.nextElementSibling}})})}catch(e){}}
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);edStyleApply();return x};edStyleApply()})();
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-fpen");if(!b)return;ev.preventDefault();ev.stopPropagation();var key=b.getAttribute("data-fblk");FSNAP={};
  var hd=null;$$('[data-dblk="'+key+'"]').forEach(function(x){if(!hd)hd=x.closest(".eph-dsub,.epd-sech")});var n=hd&&hd.nextElementSibling;
  while(n&&!n.classList.contains("eph-dsub")&&!n.classList.contains("epd-sech")){if(n.classList.contains("epd-row")){var c=n.cloneNode(true);[].forEach.call(c.querySelectorAll(".eph-fpen"),function(x){x.remove()});FSNAP[rowKey(n)]=c.outerHTML}n=n.nextElementSibling}
  S.dField=b.getAttribute("data-ffield");S.dBlk=key;S.dEdit=0;save();show()},true);
document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest('[data-dmode],[data-dblk]'))setTimeout(function(){if(!(S.dEdit===0&&S.dBlk))S.dField=""},0);if(ev.target.closest&&ev.target.closest('[data-dblk]'))S.dField=""},true);
document.addEventListener("keydown",function(ev){if(S.edst!=="field"||!S.dField)return;var ed=ev.target.closest&&ev.target.closest(".eph-fedit");if(!ed)return;
  if(ev.key==="Escape"&&!MSEL){ev.preventDefault();var c=ed.querySelector('[data-dmode="cancel"]');if(c)c.click()}
  else if(ev.key==="Enter"&&ev.target.tagName==="INPUT"&&!ev.target.classList.contains("eph-ginp")&&!MSEL){ev.preventDefault();var s2=ed.querySelector('[data-dmode="save"]');if(s2){s2.disabled=false;s2.click()}}},true);
/* 16.12 review: Check connectivity — the device state sits at the top next to the title; Protocol and Operating system are one horizontal line
   (label beside each field), the state row leaves the bottom panel (Latest telemetry stays) */
function connDlgTidy(){try{var dl=document.querySelector(".ep-dlg.ep-dlg-conn")||[].filter.call(document.querySelectorAll(".ep-dlg"),function(d){return /Check connectivity/.test((d.querySelector(".ep-dlg-head h2")||{}).textContent||"")})[0];if(!dl||dl.__tidy)return;dl.__tidy=1;dl.classList.add("ep-dlg-conn");
  var st=dl.querySelector(".ep-cstate"),row=st&&st.closest(".ep-fpanel-row"),h2=dl.querySelector(".ep-dlg-head h2");
  if(st&&h2){var c=st.cloneNode(true);c.classList.add("ep-cstate-h");h2.insertAdjacentElement("afterend",c);if(row)row.remove()}
  var cfg=dl.querySelector(".ep-cfg");if(cfg)cfg.classList.add("ep-cfg-row")}catch(e){}}
epStep(function(){connDlgTidy()});
document.addEventListener("click",function(){setTimeout(connDlgTidy,0)},false);
document.addEventListener("change",function(){setTimeout(connDlgTidy,0)},false);
/* 16.12 review: device Processing — no "Edit in profile" on the row; the block header has an "Open profile" button where other blocks have Edit,
   and it just opens the profile (no edit mode) */
var overviewHOP=overviewH;overviewH=function(r){var h=overviewHOP(r);if(!h||S.ent!=="device"||!r)return h;
  try{var box=document.createElement("div");box.innerHTML=h;[].forEach.call(box.querySelectorAll("[data-editprof]"),function(b){b.remove()});
    [].forEach.call(box.querySelectorAll(".eph-dsub,.epd-sech"),function(hd){var sp=hd.querySelector("span");if(!sp||sp.textContent.trim()!=="Processing"||hd.querySelector("[data-openprof]"))return;
      if(!hd.querySelector(".flex-1")){var f=document.createElement("span");f.className="flex-1";hd.appendChild(f)}
      var b=document.createElement("button");b.className="mdc-button epd-edit eph-bedit eph-openprof";b.setAttribute("data-openprof","");b.title="Rule chain and queue are set in the device profile";
      b.innerHTML=mi("open_in_new")+'<span class="mdc-button__label">Edit</span>';hd.appendChild(b)});
    return box.innerHTML}catch(x){return h}};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-openprof]");if(!b)return;ev.preventDefault();ev.stopPropagation();
  var p=rec().p;S.ent="deviceProfile";var e=E(),i=0;e.rows.forEach(function(x,j){if(x.n===p)i=j});S.row=i;S.sub="";S.gtab="";S.dBlk="";S.dEdit=false;S.dField="";save();show()},true);
/* 16.12 review: the credentials keep their own action — "Manage credentials" on the Credentials row (as Check connectivity on its row);
   it edits only the credentials, in place */
var overviewHMC=overviewH;overviewH=function(r){var h=overviewHMC(r);if(!h||S.ent!=="device"||!r)return h;if(S.dEdit===0&&S.dBlk)return h;
  try{var box=document.createElement("div");box.innerHTML=h;[].forEach.call(box.querySelectorAll(".eph-crrow"),function(row){if(row.closest(".editing")||row.querySelector('[data-mcred],[data-act="Manage credentials"]'))return;var v=row.querySelector(".epd-v");if(!v)return;
      var b=document.createElement("button");b.className="eph-rowact";b.setAttribute("data-mcred","");b.title="Change how the device authenticates";b.innerHTML=mi("security")+"Manage credentials";v.appendChild(b)});
    return box.innerHTML}catch(x){return h}};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-mcred]");if(!b)return;ev.preventDefault();ev.stopPropagation();S.dBlk="conn";S.dEdit=0;S.dField="";save();show()},true);
/* 16.12 review: every credentials field has a visible label (placeholders alone were unclear); Generate buttons say what they generate */
var credEditRowLab=credEditRow;credEditRow=function(r){var h=credEditRowLab(r);try{var box=document.createElement("div");box.innerHTML=h;
  var LAB={tok:"Access token",c:"Client ID",u:"User Name",p:"Password",pem:"Certificate in PEM format"};
  [].forEach.call(box.querySelectorAll("[data-ecred]"),function(i){var k=i.getAttribute("data-ecred"),t=LAB[k];if(!t)return;var host=i.closest(".eph-erow")||i,f=document.createElement("span");f.className="eph-efield";
    var l=document.createElement("label");l.className="eph-elab";l.textContent=t+(k==="tok"||k==="pem"?" *":"");var id="ecred-"+k;i.id=id;l.setAttribute("for",id);i.removeAttribute("placeholder");
    host.parentNode.insertBefore(f,host);f.appendChild(l);f.appendChild(host);var g=host.querySelector("[data-gen]");if(g){g.title="Generate "+t;g.setAttribute("aria-label",g.title)}});
  var err=box.querySelector(".eph-eerr");if(err)err.textContent="Client ID and/or User Name are necessary";
  return box.innerHTML}catch(e){return h}};
/* 16.12 review: the newest designer switches sit at the top of the A/B list (not in the middle); add new keys to the front of PD_NEW */
var PD_NEW=["lval","hst","edlk","inst","edst","pinl","tlsub"];
function pdNewTop(){try{var host=document.querySelector("#pd .pd-left");if(!host)return;
  if(!host.querySelector('[data-pd="lval"]'))host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Connection &amp; data: the latest value / state of each row in a column on the right, or under the row name with the moment under the cursor on plaques over the charts (as the Edge charts)"><span class="k">Row values</span><span class="pd-segs">'+[["right","Right column"],["name","Under name"]].map(function(o){return '<button data-pd="lval" data-val="'+o[0]+'" class="'+((S.lval||"name")===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');
  if(!host.querySelector('[data-pd="hst"]'))host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Entity state next to the name in the header: a chip with the word, or a status dot as in the Edge prototype (Active: steady dot with a pulse ring; Inactive: blinking red dot; the word is in the tooltip)"><span class="k">Header status</span><span class="pd-segs">'+[["chip","Chip"],["dot","Dot"]].map(function(o){return '<button data-pd="hst" data-val="'+o[0]+'" class="'+(S.hst===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');
  if(!host.querySelector('[data-pd="edlk"]'))host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="How the block being edited stands out from the rest: Bar + tint (today: green bar on the left, light green ground), Outline (green frame around the block, as a focused card), Solid header (the block header turns solid green, as the platform selection bar), Dim others (the rest of the page fades while one block is edited)"><span class="k">Edit look</span><span class="pd-segs">'+[["bar","Bar + tint"],["outline","Outline"],["solid","Solid header"],["dim","Dim others"]].map(function(o){return '<button data-pd="edlk" data-val="'+o[0]+'" class="'+(S.edlk===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');
  if(!host.querySelector('[data-pd="inst"]'))host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="How a field looks while it is edited inline: Outlined (Material outlined, today), Filled (Material filled: grey fill and a line under it), Underline (only a line under the value, no box), Quiet (looks like the value until hover or focus, as Jira, Notion, Airtable)"><span class="k">Input style</span><span class="pd-segs"><button data-pd="inst" data-val="outlined" class="'+(S.inst==="outlined"?"on":"")+'">Outlined</button><button data-pd="inst" data-val="filled" class="'+(S.inst==="filled"?"on":"")+'">Filled</button><button data-pd="inst" data-val="under" class="'+(S.inst==="under"?"on":"")+'">Underline</button><button data-pd="inst" data-val="quiet" class="'+(S.inst==="quiet"?"on":"")+'">Quiet</button></span></div>');var drag=host.querySelector(":scope>.pd-drag"),after=drag;
  PD_NEW.forEach(function(k){var b=host.querySelector('[data-pd="'+k+'"]'),seg=b&&b.closest(".pd-seg");if(!seg||seg.parentElement!==host)return;seg.classList.add("ep-pdnew");
    if(after){if(after.nextElementSibling!==seg)after.insertAdjacentElement("afterend",seg)}else host.insertBefore(seg,host.firstChild);after=seg})}catch(e){}}
var showPdNew=show;show=function(){var r=showPdNew.apply(this,arguments);pdNewTop();return r};
setTimeout(pdNewTop,0);document.addEventListener("DOMContentLoaded",pdNewTop);

/* 16.12 review: A/B "Input style" — how inline edit fields look (Outlined / Filled / Underline / Quiet) */
if(!S.instDef){S.inst="outlined";S.instDef=1}
function instApply(){try{var rt=document.querySelector(".tb-root");if(!rt)return;["filled","under","quiet"].forEach(function(v){rt.classList.toggle("ep-inst-"+v,S.inst===v)})}catch(e){}}
var showInst=show;show=function(){var r=showInst.apply(this,arguments);instApply();return r};setTimeout(instApply,0);
/* 16.12 review: split view — the charts (Connection & data) come first on the Overview, details below */
function drawerChartsTop(){try{var body=document.querySelector("#egDrawer .epd-body");if(!body)return;var pin=body.querySelector(":scope>.eph-pinwrap"),d=body.querySelector(":scope>.eph-dsecs");
  if(pin&&d&&(d.compareDocumentPosition(pin)&Node.DOCUMENT_POSITION_FOLLOWING)){body.insertBefore(pin,d);pin.classList.add("eph-pintop")}
  var g=body.querySelector(":scope>.eph-dwgrid");if(pin&&g&&d&&(d.compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING))pin.insertAdjacentElement("afterend",g);
  /* the Attributes card follows the charts, not the details */
  var ac=body.querySelector(":scope>.eph-attrcard");if(pin&&ac&&d&&(d.compareDocumentPosition(ac)&Node.DOCUMENT_POSITION_FOLLOWING))(g&&g.parentElement===body?g:pin).insertAdjacentElement("afterend",ac)}catch(e){}}
var showChartsTop=show;show=function(){var r=showChartsTop.apply(this,arguments);drawerChartsTop();return r};setTimeout(drawerChartsTop,0);

/* 16.12 review: A/B "Edit look" — how the block in edit is signalled (Bar + tint / Outline / Solid header / Dim others) */
if(!S.edlkDef){S.edlk="bar";S.edlkDef=1}
function edlkApply(){try{var rt=document.querySelector(".tb-root");if(!rt)return;
  [].forEach.call(document.querySelectorAll("#egDrawer .epd-sec.editing,#epPage .epd-sec.editing"),function(ed){var h=ed.previousElementSibling;while(h&&!h.matches(".eph-dsub,.epd-sech"))h=h.previousElementSibling;ed.classList.toggle("eph-nohd",!(h&&h.querySelector(".eph-bmode"))&&!ed.querySelector(":scope>.epd-sech,:scope>.eph-dsub"))});["outline","solid","dim"].forEach(function(v){rt.classList.toggle("ep-edlk-"+v,S.edlk===v)});
  $$(".eph-dimx").forEach(function(e){e.classList.remove("eph-dimx")});if(S.edlk!=="dim")return;
  [].forEach.call(document.querySelectorAll("#egDrawer .epd-sec.editing,#epPage .epd-sec.editing"),function(ed){var keep=[ed],h=ed.previousElementSibling;while(h&&!(h.matches(".eph-dsub,.epd-sech")&&h.querySelector(".eph-bmode")))h=h.previousElementSibling;if(h)keep.push(h);
    var root=ed.closest("#egDrawer,#epPage"),n=ed;while(n&&n!==root){var par=n.parentElement;if(!par)break;[].forEach.call(par.children,function(c){if(keep.indexOf(c)<0&&!c.contains(ed)&&!c.matches("header,.eph-fstrip,.eph-facts,[role=tablist],.mat-mdc-tab-header,.epd-tabs,.eph-tabs"))c.classList.add("eph-dimx")});
      if(par.matches(".epd-body,.ep-body,.ep2-cbody"))break;n=par}})}catch(e){}}
var showEdlk=show;show=function(){var r=showEdlk.apply(this,arguments);edlkApply();return r};setTimeout(edlkApply,0);
/* 16.12 review: Connection & data — go from a lane to what it shows. Alarm lanes / bars open "Alarm details" (fields as in the platform's
   alarm-details dialog), device / asset lanes open that entity, profile-wide alarm lanes go to the Alarms tab */
function entOpenByName(n){var hit=null;["device","asset"].forEach(function(ent){if(hit)return;((ENT[ent]||{}).rows||[]).forEach(function(x,k){if(!hit&&x.n===n)hit=[ent,k]})});
  if(!hit){dlgToast("Opens “"+n+"”");return}S.ent=hit[0];S.row=hit[1];S.sub="";S.gtab="";S.dEdit=false;S.dBlk="";if(S.screen==="list")S.screen="panel";save();show()}
function msDur(ms){var m=Math.max(1,Math.round(ms/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mm=m%60,o=[];if(d)o.push(d+(d>1?" days":" day"));if(h)o.push(h+(h>1?" hours":" hour"));if(mm&&!d)o.push(mm+(mm>1?" minutes":" minute"));return o.join(" ")}
function tsFmt(d){var p=function(v){return String(v).padStart(2,"0")};return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+" "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())}
function alDetails(x){var r=E().rows[S.row]||{},sv=ALSEV[x.sev]||ALSEV.warning,W=window.TLWIN||1440,st=tAt(Math.max(-30,x.a),W),act=x.b==null,end=act?NOW:tAt(x.b,W);
  var fld=function(l,v,style){return '<label class="ep-ald-f"><span class="ep-ald-l">'+l+'</span><input class="epd-in" readonly value="'+q(v)+'"'+(style?' style="'+style+'"':'')+'></label>'};
  var body='<div class="ep-ald">'+fld("Originator",r.n||"")+fld("Severity",sv[0],"color:"+sv[2]+";font-weight:500")+
    '<div class="ep-ald-2">'+fld("Start time",tsFmt(st))+fld("Duration",msDur(end-st))+'</div>'+fld("Type",x.n)+fld("Status",act?"Active Unacknowledged":"Cleared Unacknowledged")+
    '<details class="ep-ald-det" open><summary>Details</summary><pre>{}</pre></details></div>';
  dlgOpen("Alarm details",body,'<span class="flex-1"></span>'+dlgBtn("Acknowledge","alack")+(act?dlgBtn("Clear","alclr",1):""),"ep-dlg-ald")}
function alParse(l){return (l.getAttribute("data-al")||"").split("|").filter(Boolean).map(function(s){var p=s.split("~");return {a:parseFloat(p[0]),b:p[1]===""?null:parseFloat(p[1]),n:p[2],sev:p[3]}})}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var dlg=t.closest('[data-dlg="alack"],[data-dlg="alclr"]');if(dlg){var ack=dlg.getAttribute("data-dlg")==="alack";dlgClose();dlgToast(ack?"Alarm acknowledged":"Alarm cleared");return}
  var lane=t.closest(".eph-tl .eph-tl-lane");if(!lane)return;var onL=t.closest(".eph-tl-lane>.l"),bar=t.closest(".eph-tl-al");
  if(lane.matches(".eph-tl-alarms:not(.eph-tl-fal)")&&bar){var A=alParse(lane);if(!A.length)return;var x=A[A.length-1];
    if(bar){var bs=[].slice.call(lane.querySelectorAll(".eph-tl-al")),i=bs.indexOf(bar);if(i>=0&&A[i])x=A[i]}else{var a=A.filter(function(y){return y.b==null})[0];if(a)x=a}
    ev.stopPropagation();alDetails(x);return}
  if(lane.matches(".eph-tl-fal")&&onL){ev.stopPropagation();var tl=lane.closest(".eph-tl"),subs=[].slice.call(tl.querySelectorAll(".eph-tl-sub")),s=subs.filter(function(x){return /Alarms/.test(x.textContent)})[0],va=s&&[].slice.call(s.querySelectorAll("a,button,[role=link],span")).filter(function(e){return /View all/.test(e.textContent)&&e.children.length<3})[0];if(va)va.click();return}
  if(lane.matches(".eph-tl-dev")&&onL){ev.stopPropagation();var n=(onL.getAttribute("title")||onL.textContent).trim();entOpenByName(n);return}},true);
document.addEventListener("keydown",function(ev){if(ev.key!=="Enter"&&ev.key!==" ")return;var l=ev.target.closest&&ev.target.closest(".eph-tl-lane>.l.eph-tl-go");if(!l||ev.target!==l)return;ev.preventDefault();l.click()},true);
function tlGoMark(){try{$$(".eph-tl .eph-tl-lane:is(.eph-tl-alarms,.eph-tl-dev)>.l").forEach(function(l){if(l.classList.contains("eph-tl-go"))return;var ln=l.parentElement;l.classList.add("eph-tl-go");l.setAttribute("role","link");l.setAttribute("tabindex","0");
    l.setAttribute("aria-label",(ln.matches(".eph-tl-fal")?"Open alarms: ":ln.matches(".eph-tl-alarms")?"Open alarm details: ":"Open ")+(l.getAttribute("title")||l.textContent.trim()))})}catch(e){}}
var showTlGo=show;show=function(){var r=showTlGo.apply(this,arguments);tlGoMark();return r};setTimeout(tlGoMark,0);
epStep(function(){tlGoMark()});

/* 16.12 review: A/B "Header status" — Chip, or an animated status dot as in the Edge prototype */
if(!S.hstDef){S.hst="chip";S.hstDef=1}
function hstApply(){try{var rt=document.querySelector(".tb-root");if(!rt)return;rt.classList.toggle("ep-hst-dot",S.hst==="dot");
  $$(".epd-tline>.status,.eph-tline>.status,.ep-tt2>.status").forEach(function(st){var w=st.textContent.trim();if(w){st.setAttribute("title",w);st.setAttribute("aria-label",w);st.setAttribute("role","img")}})}catch(e){}}
var showHst=show;show=function(){var r=showHst.apply(this,arguments);hstApply();return r};setTimeout(hstApply,0);
/* 16.12 review: Delete … — the platform's confirmation (title and text from the locale file, No / Yes). The default profile can't be deleted
   (platform: deleteEnabled = !profile.default) */
var DELTXT={device:["device","the device and all related data will become unrecoverable."],asset:["asset","the asset and all related data will become unrecoverable."],
  deviceProfile:["device profile","the device profile and all related data including associated OTA updates will become unrecoverable."],
  assetProfile:["asset profile","the asset profile and all related data will become unrecoverable."]};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep2-menu button[data-mi],[data-act^="Delete "]');if(!b||b.closest(".ep-dlg"))return;
  var lab=b.hasAttribute("data-act")?b.getAttribute("data-act"):((b.querySelector(".mat-mdc-menu-item-text")||b).textContent.trim());var T=DELTXT[S.ent];if(!T||lab!=="Delete "+T[0])return;
  ev.stopPropagation();ev.preventDefault();try{closeMenu()}catch(e){}var r=rec();if(r&&r.def){dlgToast("The default "+T[0]+" can't be deleted");return}
  dlgOpen("Are you sure you want to delete the "+T[0]+" '"+q(r.n)+"'?",'<div class="ep-dlg-x2">Be careful, after the confirmation '+T[1]+'</div>',dlgBtn("No","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="delgo"><span class="mdc-button__label">Yes</span></button>',"ep-dlg-small")},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="delgo"]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  var e=E(),r=rec(),i=e.rows.indexOf(r);dlgClose();if(i>=0)e.rows.splice(i,1);S.row=Math.max(0,Math.min(S.row,e.rows.length-1));S.dEdit=false;S.dBlk="";S.screen="list";save();show()},true);
/* the default profile: Delete in ⋮ is disabled, as the platform hides it */
document.addEventListener("click",function(){setTimeout(function(){try{var T=DELTXT[S.ent],r=rec();if(!T||!r||!r.def)return;$$(".ep2-menu button[data-mi]").forEach(function(b){if((b.textContent||"").indexOf("Delete "+T[0])>=0){b.disabled=true;b.title="The default "+T[0]+" can't be deleted";b.style.opacity=".38"}})}catch(e){}},0)},true);
/* 16.12 review: the facts strip had one item (customer, edge) or none (profiles) — each entity gets its key facts, values taken from the same
   data as its details (no new fields) */
var factsHTMLX=factsHTML;factsHTML=function(r){var h=factsHTMLX(r);if(S.hfacts!=="strip"||!r||V()!=="h")return h;var add=[],ch=function(t){return '<span class="eph-fchip">'+t+'</span>'};
  try{if(S.ent==="deviceProfile"||S.ent==="assetProfile"){var dv=S.ent==="deviceProfile";/* 16.12 review: no device / asset count here — the list "Devices with this profile" has it */if(dv&&r.tt)add.push(["Transport type",ch(q(r.tt))]);
      add.push(["Queue",ch(q(profQ(r.n)))]);add.push(["Rule chain",ch(q(profRC(r.n)||"Root Rule Chain"))])}
    else if(S.ent==="customer"){if(r.email)add.push(["Email",ch(q(r.email))]);var loc=[r.city,r.country].filter(Boolean).join(", ");if(loc)add.push(["Location",ch(q(loc))]);if(r.parent)add.push(["Parent customer",ch(q(r.parent))])}
    else if(S.ent==="edge"){if(r.t)add.push(["Edge type",ch(q(r.t))])}}catch(e){}
  if(!add.length)return h;var facts=add.map(function(x){return '<span class="eph-fact"><span class="k">'+x[0]+'</span>'+x[1]+'</span>'}).join("");
  if(!h)return '<div class="eph-facts eph-fstrip">'+facts+'</div>';return h.replace(/<\/div>$/,facts+'</div>')};
/* 16.12 review: profile image — the platform's gallery-image-input: "Browse from gallery" opens the image gallery dialog (Images toolbar: list / grid,
   Include system images, search, refresh, import, Upload image; cards with title, WxH | size, "sys" mark, Select on hover); "Set link" turns the
   field into an "Image link" input (no dialog on the platform); a chosen image shows preview, title, WxH | size and a Clear image (×) button */
var GIMG=[["Thermostat","thermostat",0,"512x512","18 KB","#00695c"],["Energy meter","bolt",0,"640x480","42 KB","#ef6c00"],["Air quality sensor","air",0,"512x512","21 KB","#1565c0"],
  ["Smart plug","power",0,"400x400","12 KB","#6a1b9a"],["Water meter","water_drop",0,"512x512","25 KB","#0277bd"],["Cold chain truck","local_shipping",0,"800x600","64 KB","#2e7d32"],
  ["Gateway","router",1,"256x256","9 KB","#455a64"],["Device","devices_other",1,"256x256","8 KB","#546e7a"],["Building","domain",1,"256x256","10 KB","#37474f"]];
function gimgPrev(x,sz){return '<span class="ep-gprev" style="--gc:'+x[5]+';width:'+sz+'px;height:'+sz+'px;--gi:'+Math.round(sz*.5)+'px">'+mi(x[1])+'</span>'}
function pimgCur(){var n=(rec()||{}).n,c=profCfg(n);return S.pimgD!==undefined?S.pimgD:(c.imgo||null)}
function pimgField(){var v=pimgCur(),x=v&&v.t==="res"?GIMG.filter(function(g){return g[0]===v.n})[0]:null,clr='<button type="button" class="mdc-icon-button mat-mdc-icon-button ep-pimgx" data-pimg="clear" title="Clear image" aria-label="Clear image">'+mi("close")+'</button>';
  var hid='<input type="hidden" data-pe="img" value="'+q(v?JSON.stringify(v):"")+'">';
  if(x)return hid+'<span class="ep-pimgsel">'+gimgPrev(x,56)+'<span class="ep-pimgi"><b>'+q(x[0])+'</b><small>'+x[3]+'<i></i>'+x[4]+'</small></span>'+clr+'</span>';
  if(v&&v.t==="ext")return hid+'<span class="ep-pimgsel"><span class="ep-gprev ep-gnone" style="width:56px;height:56px">'+mi("image")+'</span><span class="ep-pimgi ep-pimgl"><small class="ep-pimglab">Image link</small><input class="epd-in" data-pimg="link" placeholder="Set" value="'+q(v.l||"")+'"></span>'+clr+'</span>';
  return hid+'<span class="eph-pimg">'+mi("image")+'<span>No image selected</span></span><button type="button" class="eph-rowact eph-pimgb" data-pimg="gallery">'+mi("photo_library")+'Browse from gallery</button><button type="button" class="eph-rowact eph-pimgb" data-pimg="link0">'+mi("link")+'Set link</button>'}
function pimgRender(){try{$$(".eph-pimgrow>.epd-v").forEach(function(v){v.innerHTML=pimgField()})}catch(e){}}
var showPimg=show;show=function(){if(S.dBlk!=="pgen")delete S.pimgD;var r=showPimg.apply(this,arguments);pimgRender();pimgView();return r};
function pimgView(){try{if(S.ent!=="deviceProfile"&&S.ent!=="assetProfile")return;var c=profCfg((rec()||{}).n),v=c.imgo;if(!v)return;
  $$(".epd-row").forEach(function(row){var k=row.querySelector(".epd-k");if(!k||!/profile image$/.test(k.textContent.trim())||row.classList.contains("eph-pimgrow"))return;var vv=row.querySelector(".epd-v");
    var x=v.t==="res"?GIMG.filter(function(g){return g[0]===v.n})[0]:null;vv.innerHTML=x?'<span class="ep-pimgsel ep-pimgview">'+gimgPrev(x,40)+'<span class="ep-pimgi"><b>'+q(x[0])+'</b><small>'+x[3]+'<i></i>'+x[4]+'</small></span></span>':'<a class="ep-link" title="'+q(v.l)+'">'+q(v.l)+'</a>'})}catch(e){}}
var profApplyImg=profApply;profApply=function(n,k){profApplyImg(n,k);if(k==="pgen"){var x=$('[data-pe="img"]');if(x){var c=S.prof[n]=S.prof[n]||{};try{c.imgo=x.value?JSON.parse(x.value):null}catch(e){c.imgo=null}c.img=c.imgo?(c.imgo.n||c.imgo.l||"Image"):""}delete S.pimgD}};
function galHTML(){var G=S.galSys?GIMG:GIMG.filter(function(g){return !g[2]}),f=(S.galQ||"").toLowerCase();G=G.filter(function(g){return !f||g[0].toLowerCase().indexOf(f)>=0});
  var bar=S.galSearch?'<div class="ep-galbar ep-galsearch">'+mi("search")+'<input class="ep-galq" placeholder="Search image" value="'+q(S.galQ||"")+'" aria-label="Search image"><button class="mdc-icon-button mat-mdc-icon-button" data-gal="nosearch" title="Close">'+mi("close")+'</button></div>'
   :'<div class="ep-galbar"><span class="ep-galttl">Images</span><span class="ep-galmode"><button class="mdc-icon-button mat-mdc-icon-button'+(S.galList?' on':'')+'" data-gal="list" title="List view">'+mi("view_list")+'</button><button class="mdc-icon-button mat-mdc-icon-button'+(S.galList?'':' on')+'" data-gal="grid" title="Grid view">'+mi("grid_view")+'</button></span>'+
    '<span class="ep-galsys">'+epSwitch(!!S.galSys,'data-gal="sys"',"Include system images")+'</span><span class="flex-1"></span>'+
    '<button class="mdc-icon-button mat-mdc-icon-button" data-gal="search" title="Search">'+mi("search")+'</button><button class="mdc-icon-button mat-mdc-icon-button" data-gal="refresh" title="Refresh">'+mi("refresh")+'</button><button class="mdc-icon-button mat-mdc-icon-button" data-gal="import" title="Import image from JSON">'+mi("file_upload")+'</button>'+
    '<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-gal="upload"><span class="mdc-button__label">Upload image</span></button></div>';
  var body=!G.length?'<div class="ep-galempty">No images found</div>':S.galList?'<table class="ep-galtbl"><thead><tr><th>Name</th><th>Created time</th><th>Resolution</th><th>Size</th><th>System</th><th></th></tr></thead><tbody>'+G.map(function(g,i){return '<tr data-gsel="'+q(g[0])+'" tabindex="0"><td><span class="ep-galn">'+gimgPrev(g,32)+q(g[0])+'</span></td><td>2026-11-'+String(10+i).padStart(2,"0")+' 14:2'+i+':05</td><td>'+g[3]+'</td><td>'+g[4]+'</td><td>'+mi(g[2]?"check_box":"check_box_outline_blank")+'</td><td><button class="mdc-button ep-dlg-txt" data-gsel="'+q(g[0])+'"><span class="mdc-button__label">Select</span></button></td></tr>'}).join("")+'</tbody></table>'
   :'<div class="ep-galgrid">'+G.map(function(g){return '<div class="ep-galcard" data-gsel="'+q(g[0])+'" tabindex="0" role="button" aria-label="Select '+q(g[0])+'"><div class="ep-galimg">'+gimgPrev(g,72)+'<span class="ep-galov"><span class="mdc-button mdc-button--unelevated ep-dlg-pri"><span class="mdc-button__label">Select</span></span></span></div><div class="ep-galdet"><div class="ep-galt"><b>'+q(g[0])+'</b>'+(g[2]?'<span class="ep-galsysm">sys</span>':'')+'</div><small>'+g[3]+'<i></i>'+g[4]+'</small></div></div>'}).join("")+'</div>';
  return '<button class="mdc-icon-button mat-mdc-icon-button ep-galx" data-dlg="close" title="Close">'+mi("close")+'</button>'+bar+'<div class="ep-galbody">'+body+'</div>'}
function galOpen(){dlgOpen("Images",galHTML(),"","ep-dlg-gal");var d=$(".ep-dlg-gal .ep-dlg-body");if(d)d.focus&&d.focus()}
function galRe(){var b=$(".ep-dlg-gal .ep-dlg-body");if(!b)return;var fq=document.activeElement&&document.activeElement.classList.contains("ep-galq");b.innerHTML=galHTML();if(fq||S.galSearch){var i=b.querySelector(".ep-galq");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var p=t.closest("[data-pimg]");
  if(p&&p.closest(".eph-pimgrow")){var a=p.getAttribute("data-pimg");if(a==="link")return;ev.stopPropagation();ev.preventDefault();
    if(a==="gallery"){galOpen();return}if(a==="link0"){S.pimgD={t:"ext",l:""};pimgRender();dEnableSave();var i=$('[data-pimg="link"]');if(i)i.focus();return}if(a==="clear"){S.pimgD=null;pimgRender();dEnableSave();return}}
  var g=t.closest(".ep-dlg-gal [data-gal]");if(g){ev.stopPropagation();var k=g.getAttribute("data-gal");if(k==="list")S.galList=1;else if(k==="grid")S.galList=0;else if(k==="sys")S.galSys=!S.galSys;else if(k==="search")S.galSearch=1;else if(k==="nosearch"){S.galSearch=0;S.galQ=""}
    else if(k==="refresh"){}else if(k==="import"){dlgToast("Prototype: import image from JSON");return}else if(k==="upload"){dlgToast("Prototype: upload image");return}galRe();return}
  var s=t.closest(".ep-dlg-gal [data-gsel]");if(s){ev.stopPropagation();S.pimgD={t:"res",n:s.getAttribute("data-gsel")};dlgClose();pimgRender();dEnableSave()}},true);
document.addEventListener("input",function(ev){var t=ev.target;if(t.classList&&t.classList.contains("ep-galq")){S.galQ=t.value;galRe()}else if(t.matches&&t.matches('[data-pimg="link"]')){S.pimgD={t:"ext",l:t.value};var h=$('[data-pe="img"]');if(h)h.value=JSON.stringify(S.pimgD);dEnableSave()}},true);
document.addEventListener("keydown",function(ev){if(ev.key!=="Enter"&&ev.key!==" ")return;var c=ev.target.closest&&ev.target.closest(".ep-dlg-gal .ep-galcard,.ep-dlg-gal tr[data-gsel],.ep-dlg-gal [data-gal=sys]");if(!c||ev.target!==c)return;ev.preventDefault();c.click()},true);

/* 16.12 review: defaults — Header status: Dot; Edit look: Outline (green header + frame) */
if(!S.def1612){S.hst="dot";S.edlk="outline";S.def1612=1}
/* 16.12 review: defaults from the designer panel — Timeline: Charts, Details: Sections, Page details: Left, Entity links: Pills, Header facts: Strip;
   Relations shows its current choice (Diagram) when nothing was picked yet */
if(!S.def1612b){S.tlm="chart";S.dvar="sections";S.pside="left";S.lkchip="pill";S.hfacts="strip";if(!S.relv)S.relv="diagram";S.def1612b=1}
/* 16.12 review: Connection & data defaults to the Dashboard layout (charts as widgets) */
if(!S.def1612c){S.pinl="dash";S.def1612c=1}
/* 16.12: dashboard widgets (now the default layout) lacked the hover cursor / axis marker the timeline hover code expects — add them before it runs */
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(!tl)return;
  if(!tl.querySelector(".eph-tl-cursor")){var c=document.createElement("i");c.className="eph-tl-cursor";tl.appendChild(c)}
  var ax=tl.querySelector(".eph-tl-axis");if(ax&&!ax.querySelector(".cur")){var s=document.createElement("span");s.className="cur";(ax.querySelector(".pl")||ax).appendChild(s)}},true);
/* 16.12 review: Connection & data stays a timeline (lanes drawn as charts), not the dashboard grid */
if(!S.def1612d){S.pinl="lanes";S.tlm="chart";S.def1612d=1}
/* 16.12 review: Last activity / Last telemetry leave the "Connection & data" title and become facts in the strip under the header */
function healthToStrip(){try{["#egDrawer","#epPage"].forEach(function(sc){var root=document.querySelector(sc);if(!root)return;
    var hl=root.querySelector(".eph-pinwrap .eph-health");if(!hl)return;hl.classList.add("eph-hmoved");
    /* 16.12 review (2): not in the strip — two rows of the Connection block, right after Connectivity */
    var cr=[].filter.call(root.querySelectorAll(".epd-row"),function(r){var k=r.querySelector(".epd-k");return k&&/^State/.test(k.textContent.trim())&&!r.closest(".editing")})[0];if(!cr||cr.parentElement.querySelector(".eph-hrow"))return;
    var after=cr;[].forEach.call(hl.querySelectorAll(":scope>span"),function(s){var b=s.querySelector("b");if(!b)return;var k=s.textContent.replace(b.textContent,"").replace(/sensors|timeline/g,"").trim();return; /* 17.12 review: the Last activity row is removed too (Last telemetry sits under the Telemetry title) */
      var row=document.createElement("div");row.className="epd-row eph-hrow";row.innerHTML='<span class="epd-k">'+k+'</span><span class="epd-v'+(b.classList.contains("warn")?' eph-fwarn':'')+'">'+b.textContent+'</span>';after.insertAdjacentElement("afterend",row);after=row})})}catch(e){}}
var showHealth=show;show=function(){var r=showHealth.apply(this,arguments);healthToStrip();return r};setTimeout(healthToStrip,0);
/* 16.12 review: Timeline groups default — Plain */
if(!S.def1612e){S.tlsub="plain";S.def1612e=1}
/* 16.12 review: the timeline cursor is no longer one line through the whole card (headers, gaps, value column) — each chart gets its own
   synchronized line at the same moment (rests at "now", follows the pointer) */
function tlSyncCur(tl){try{var cur=tl.querySelector(":scope>.eph-tl-cursor");if(!cur)return;var cs=getComputedStyle(cur),hid=cs.display==="none",x=cur.getBoundingClientRect().left+cur.getBoundingClientRect().width/2;
  [].forEach.call(tl.querySelectorAll(".eph-tl-lane>.eph-tl-zc,.eph-tl-lane>.pl"),function(pl){var l=pl.querySelector(":scope>i.eph-plcur");if(!l){l=document.createElement("i");l.className="eph-plcur";pl.appendChild(l)}
    var r=pl.getBoundingClientRect(),d=x-r.left,on=!hid&&r.width>0&&d>=-1&&d<=r.width+1&&!pl.closest(".eph-tl-hid");l.style.display=on?"block":"none";if(on)l.style.left=Math.max(0,Math.min(r.width,d))+"px"})}catch(e){}}
function tlSyncAll(){$$(".eph-tl").forEach(tlSyncCur)}
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl)tlSyncCur(tl)});
document.addEventListener("mouseout",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl&&!tl.contains(ev.relatedTarget))setTimeout(function(){tlSyncCur(tl)},0)});
var showTlCur=show;show=function(){var r=showTlCur.apply(this,arguments);setTimeout(tlSyncAll,0);return r};setTimeout(tlSyncAll,300);addEventListener("resize",function(){setTimeout(tlSyncAll,50)});
document.addEventListener("click",function(){setTimeout(tlSyncAll,60)});
/* 16.12 review: chart bounds — every chart lane shows its max and min (dashed guide + label), as the reference charts do */
function tlBounds(){try{$$(".eph-tl-lane[data-pts]:not(.eph-tl-alarms)").forEach(function(l){var zc=l.querySelector(".eph-tl-zc .pl, :scope>.pl");if(!zc)return;if(zc.querySelector(".eph-tl-none")){zc.querySelectorAll(":scope>.eph-tlb").forEach(function(x){x.remove()});return}if(zc.querySelector(":scope>.eph-tlb"))return;
    var P=(l.getAttribute("data-pts")||"").split("|").map(function(s){var a=s.split("~");return {v:a[1],y:parseFloat(a[3])}}).filter(function(p){return p.v&&!isNaN(p.y)});if(P.length<2)return;
    var hi=P.reduce(function(a,b){return b.y<a.y?b:a}),lo=P.reduce(function(a,b){return b.y>a.y?b:a});if(hi.v===lo.v)return;
    /* the guides follow the drawn line (its highest and lowest point in the SVG), the labels say the values */
    var ys=[],vb=null;[].forEach.call(zc.querySelectorAll("svg"),function(sv){var b=sv.viewBox&&sv.viewBox.baseVal;if(b&&b.height)vb=b;[].forEach.call(sv.querySelectorAll("polyline,path"),function(pl){var pts=pl.getAttribute("points");if(!pts)return;pts.trim().split(/\s+/).forEach(function(xy){var y=parseFloat(xy.split(",")[1]);if(!isNaN(y))ys.push(y)})})});
    var yt=hi.y,yb=lo.y;if(vb&&ys.length){yt=(Math.min.apply(null,ys)-vb.y)/vb.height*100;yb=(Math.max.apply(null,ys)-vb.y)/vb.height*100}
    var mk=function(v,y,c){return '<span class="eph-tlb '+c+'" style="top:'+y.toFixed(2)+'%"><b>'+q(v)+'</b></span>'};zc.insertAdjacentHTML("beforeend",mk(hi.v,yt,"hi")+mk(lo.v,yb,"lo"))})}catch(e){}}
var showTlB=show;show=function(){var r=showTlB.apply(this,arguments);setTimeout(tlBounds,0);return r};setTimeout(tlBounds,300);
epStep(function(){tlBounds()});

/* 16.12 review: "General details" is just "Details" */
function detailsTitle(){try{$$(".epd-sech>span:first-of-type,.eph-dsub>span:first-of-type,.ep-gdfh>span:first-of-type").forEach(function(s){if(s.childNodes.length===1&&s.textContent==="General details")s.textContent="Details"})}catch(e){}}
var showDT=show;show=function(){var r=showDT.apply(this,arguments);detailsTitle();return r};setTimeout(detailsTitle,0);
epStep(function(){detailsTitle()});
/* 16.12 review: timeline groups (Telemetry, Alarms, …) no longer collapse — no chevron, no toggle, always open */
var tlGroupsApplyNC=tlGroupsApply;tlGroupsApply=function(root){S.tlcol={};tlGroupsApplyNC(root);try{(root||document).querySelectorAll(".eph-tl-sub").forEach(function(s){s.removeAttribute("title")})}catch(e){}};
if(S.tlcol&&Object.keys(S.tlcol).length){S.tlcol={}}
/* 16.12 review: switching a block to edit (or Save / Cancel) re-renders the panel — keep the scroll position instead of jumping to the top,
   and keep the edited block in view */
(function(){var showKeep=show;show=function(){var key=S.ent+"|"+S.row+"|"+S.screen,saved=[];
  try{["#egDrawer","#epPage",".eg-pagecard"].forEach(function(sc){var root=document.querySelector(sc);if(!root)return;[root].concat([].slice.call(root.querySelectorAll("*"))).forEach(function(e){if(e.scrollTop>0){var cls=(e.className&&e.className.baseVal==null?String(e.className):"").split(/\s+/).filter(Boolean)[0]||"";saved.push([sc,e.id?"#"+e.id:(cls?"."+cls:""),e.scrollTop])}})})}catch(x){}
  var r=showKeep.apply(this,arguments);
  try{if(window.__epKeepKey===key)saved.forEach(function(s){var root=document.querySelector(s[0]);if(!root)return;var el=s[1]?(root.matches(s[1])?root:root.querySelector(s[1])):root;if(el)el.scrollTop=s[2]});
    window.__epKeepKey=key;var ed=document.querySelector("#egDrawer .editing,#epPage .editing");if(ed&&S.dBlk){var rc=ed.getBoundingClientRect();if(rc.top<0||rc.top>innerHeight-80)ed.scrollIntoView({block:"nearest"})}}catch(x){}
  return r}})();
/* the panel content can shift after a re-render (rows and cards added afterwards) — keep the block that was at the top of the view at the same place */
(function(){function scroller(){var d=document.querySelector("#egDrawer .tb-details-body");if(d&&d.offsetParent&&d.scrollHeight>d.clientHeight)return d;var all=[].slice.call(document.querySelectorAll("#epPage *, .eg-pagecard *")).filter(function(e){return e.scrollHeight>e.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)&&e.offsetParent});return all[0]||null}
  function sig(e){var row=e.matches(".epd-row"),h=row?e.querySelector(".epd-k"):e.querySelector(":scope>span");return (row?"row:":e.matches(".eph-tl-lane")?"lane:":"hdr:")+((h||e).textContent.replace(/help_outline/g,"").trim().slice(0,40))}
  var ASEL=".eph-dsub,.epd-sech,.eph-pinh,.epd-row:not(.editing .epd-row),.eph-tl-lane,.eph-tl-sub";
  function anchor(sc){var top=sc.getBoundingClientRect().top,clk=window.__epClickHdr,best=null;if(clk&&clk.isConnected&&sc.contains(clk)){var rc=clk.getBoundingClientRect();return [sig(clk),rc.top-top]}
    [].forEach.call(sc.querySelectorAll(ASEL),function(e){var r=e.getBoundingClientRect();if(!best&&r.top>=top-1&&r.height>0)best=[sig(e),r.top-top]});return best}
  function restore(sc,a){if(!a)return;var top=sc.getBoundingClientRect().top,el=[].filter.call(sc.querySelectorAll(ASEL.replace(":not(.editing .epd-row)","")),function(e){return sig(e)===a[0]})[0];if(!el)return;var d=el.getBoundingClientRect().top-top-a[1];if(Math.abs(d)>1)sc.scrollTop+=d}
  var showAnc=show;show=function(){var key=S.ent+"|"+S.row+"|"+S.screen,sc0=scroller(),a=sc0&&sc0.scrollTop>0?anchor(sc0):null,same=window.__epAncKey===key;var r=showAnc.apply(this,arguments);window.__epAncKey=key;
    window.__epAncDbg=[same,a];window.__epClickHdr=null;if(same&&a){var go=function(){var sc=scroller();if(sc)restore(sc,a)};go();requestAnimationFrame(go);setTimeout(go,60);setTimeout(go,250)}
    return r}})();
window.__epAncKey=window.__epKeepKey=S.ent+"|"+S.row+"|"+S.screen;

/* the header of the block whose Edit / Save / Cancel was clicked is the anchor that stays in place */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-dblk],[data-dmode],[data-mcred],.eph-fpen,.eph-fbtn");if(!b){window.__epClickHdr=null;return}
  var sec=b.closest(".epd-sech,.eph-dsub");if(!sec){var ed=b.closest(".epd-sec");var p=ed;while(p&&!sec){var h=p.previousElementSibling;while(h&&!h.matches(".epd-sech,.eph-dsub"))h=h.previousElementSibling;sec=h||(p.querySelector(":scope>.epd-sech"));p=p.parentElement&&p.parentElement.closest(".epd-sec")}}
  window.__epClickHdr=sec||null},true);
/* 16.12 review: telemetry lanes — the latest value and its time move under the key name (they stay the latest value);
   hovering a chart shows the value at that moment on a plaque next to the cursor, as the Edge charts do */
function tlValLeft(){try{var on=S.lval!=="right";var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-lvleft",on);
  $$(".eph-tl .eph-tl-lane").forEach(function(l){var lab=l.querySelector(":scope>.l"),b=l.querySelector(":scope>.r b"),sm=l.querySelector(":scope>.r small"),n=lab&&lab.querySelector(":scope>.eph-tlnow");
    if(!on){if(n)n.remove();l.classList.remove("eph-tl-vleft");return}if(!lab||!b)return;
    var v=b.getAttribute("data-cv")!=null?(function(){var t=document.createElement("div");t.innerHTML=b.getAttribute("data-cv");return t.textContent})():b.textContent,ago=sm?(sm.getAttribute("data-cv")!=null?(function(){var t=document.createElement("div");t.innerHTML=sm.getAttribute("data-cv");return t.textContent})():sm.textContent):"",
        warn=sm&&/warn|late|off|stale/.test(sm.getAttribute("data-cc")!=null?sm.getAttribute("data-cc"):(sm.className||""))||(b.className||"").indexOf("warn")>=0,col=b.style.getPropertyValue("--c"),bc=(b.className||"").replace(/\b(ok|off|al|none)\b/g,function(m){return "v-"+m});
    if(!n){n=document.createElement("span");n.className="eph-tlnow";var lt=lab.querySelector(":scope>.lt");if(lt)lt.insertAdjacentElement("afterend",n);else{var sm0=lab.querySelector(":scope>small");if(sm0)lab.insertBefore(n,sm0);else lab.appendChild(n)}}
    var tel=!l.classList.contains("eph-tl-alarms")&&!l.classList.contains("eph-tl-conn"),mm=tel&&/^(-?\d[\d,]*(?:\.\d+)?)\s*([^\d\s.,].*)?$/.exec(String(v).trim());
    var vh=mm?'<span class="n">'+q(mm[1])+'</span>'+(mm[2]?'<span class="u">'+q(mm[2])+'</span>':''):q(v);
    var h='<b class="'+bc+(tel?' vc':'')+'"'+(col?' style="--c:'+col+'"':'')+'>'+vh+'</b><small'+(warn?' class="warn"':'')+'>'+q(ago)+'</small>';if(tel)n.classList.add("eph-tlnow-vc");if(n.getAttribute("data-h")!==h){n.innerHTML=h;n.setAttribute("data-h",h)}l.classList.add("eph-tl-vleft");
    if(l.classList.contains("eph-tl-alarms")){var chip=lab.querySelector(":scope>small>.eg-tdchip"),lt2=lab.querySelector(":scope>.lt");if(chip&&lt2){var sm1=chip.parentElement;lt2.appendChild(chip);if(!sm1.textContent.trim())sm1.remove()}}})}catch(e){}}
var showTlV=show;show=function(){var r=showTlV.apply(this,arguments);tlValLeft();setTimeout(tlValLeft,0);return r};setTimeout(tlValLeft,300);
epStep(function(){tlValLeft()});
/* 16.12 review (2): one plaque per group — all telemetry keys together, all alarms together — at the cursor moment (as the Edge charts list series) */
function tlPlaques(tl,cx,cy){try{tl.querySelectorAll(".eph-tlplq").forEach(function(x){if(!x.classList.contains("eph-tlgp"))x.remove()});if(S.lval==="right")return;
  var axc=tl.querySelector(".eph-tl-axis .cur"),axt=axc&&axc.style.display!=="none"?axc.textContent.trim():"",cur=tl.querySelector(":scope>.eph-tl-cursor"),on=cx!=null&&!!axt&&cur&&getComputedStyle(cur).display!=="none";
  var lanes=[].slice.call(tl.querySelectorAll(":scope .eph-tl-lane.eph-tl-vleft")).filter(function(l){return l.offsetParent&&!l.classList.contains("eph-tl-conn")&&!l.classList.contains("eph-tl-hid")}),G={t:[],a:[]};lanes.forEach(function(l){(l.classList.contains("eph-tl-alarms")?G.a:G.t).push(l)});
  var TR=tl.getBoundingClientRect();
  ["t","a"].forEach(function(g){var pq=tl.querySelector(':scope>.eph-tlgp[data-g="'+g+'"]');var L=G[g];if(!on||!L.length){if(pq)pq.style.display="none";return}
    if(!pq){pq=document.createElement("div");pq.className="eph-tlplq eph-tlgp";pq.setAttribute("data-g",g);tl.appendChild(pq)}
    var rows=L.map(function(l){var b=l.querySelector(":scope>.r b"),k=l.querySelector(".l").getAttribute("title")||((l.querySelector(".l .lt")||l.querySelector(".l")).textContent.trim());
      var zc=l.querySelector(":scope>.eph-tl-zc"),r0=zc&&zc.getBoundingClientRect();if(r0&&(cx<r0.left-1||cx>r0.right+1))return "";
      return '<div><i'+(g==="a"?' class="al"':'')+'></i>'+q(k)+':<b>'+q(b?b.textContent:"")+'</b></div>'}).join("");
    if(!rows){pq.style.display="none";return}
    pq.innerHTML='<div class="tt">'+q(axt)+'</div>'+rows;pq.style.display="block";
    var first=L[0].getBoundingClientRect(),W=TR.width,left=cx-TR.left+12;if(left+pq.offsetWidth>W)left=cx-TR.left-12-pq.offsetWidth;
    pq.style.left=Math.max(0,left)+"px";var last=L[L.length-1].getBoundingClientRect(),H=pq.offsetHeight,top=cy!=null?cy-TR.top-H/2:first.top-TR.top+8,lo=first.top-TR.top+4,hi=last.bottom-TR.top-H-4;if(hi<lo)hi=lo;pq.style.top=Math.max(lo,Math.min(hi,top))+"px"})}catch(e){}}
document.addEventListener("mousemove",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl)tlPlaques(tl,ev.clientX,ev.clientY)});
document.addEventListener("mouseout",function(ev){var tl=ev.target.closest&&ev.target.closest(".eph-tl");if(tl&&!tl.contains(ev.relatedTarget))setTimeout(function(){tl.querySelectorAll(".eph-tlplq").forEach(function(p){p.style.display="none"})},0)});
/* lanes with no data in the window keep the old height */
function tlNoDataH(){try{$$(".eph-tl .eph-tl-lane.eph-tl-vleft[data-pts]:not(.eph-tl-alarms)").forEach(function(l){l.classList.toggle("eph-tl-nod",!!l.querySelector(".eph-tl-none")||!l.querySelector(".eph-tlb"))})}catch(e){}}
var showNoD=show;show=function(){var r=showNoD.apply(this,arguments);setTimeout(tlNoDataH,20);return r};setTimeout(tlNoDataH,400);

if(!S.lvalDef){S.lval="name";S.lvalDef=1}
/* 16.12 review: "Create widget" as on the platform (checked on thingsboard.cloud): not a dialog — the Latest telemetry / Attributes table turns into
   widget mode: a toolbar "Current bundle" + widgets bundle select (System bundles), "Add to dashboard" (opens "Add widget to dashboard": Select existing
   dashboard / Create new dashboard, Open dashboard, Cancel / Add) and close; below, a carousel of the bundle's widgets showing all selected keys
   (prev / next arrows, dots). Widget lists are modelled for Charts (the 14 widgets of the live bundle) and Tables (Time series table). */
var WMB=["Advanced analytics bundle","Alarm widgets","Analogue gauges","Buttons","Cards","Charts","Control widgets","Count widgets","Date","Device Emulator","Digital gauges","Edge widgets","Entity admin widgets","Entity widgets","Files","Gateway widgets","General high-performance SCADA symbols","GPIO widgets","High-performance SCADA energy system","High-performance SCADA fluid system","High-performance SCADA oil & gas","Home page widgets","HTML widgets","Input widgets","Liquid level","Maps","Navigation widgets","SCADA symbols","Scheduling","Status indicators","Tables","Traditional SCADA fluid system"];
var WMW={Charts:["Value and chart card","Time series chart","State chart","Range chart","Point chart","Line chart","Bar chart with labels","Bar chart","Radar","Polar area","Pie","Horizontal doughnut","Doughnut","Bars"],Tables:["Time series table"]};
var WMTS={"Time series chart":1,"State chart":1,"Range chart":1,"Point chart":1,"Line chart":1,"Bar chart":1,"Time series table":1};
function wmDonut(keys,r,hole){var V=keys.map(function(k){return Math.abs(wNum(telValue(r,k))||1)}),T=V.reduce(function(a,b){return a+b},0)||1,a0=-Math.PI/2,C=["#00695c","#4db6ac","#ffa726","#7e57c2","#29b6f6"],out="";
  V.forEach(function(v,i){var a1=a0+v/T*Math.PI*2,lg=a1-a0>Math.PI?1:0,p=function(a,R){return (60+R*Math.cos(a)).toFixed(1)+","+(60+R*Math.sin(a)).toFixed(1)};
    out+=keys.length===1?'<circle cx="60" cy="60" r="'+(hole?38:46)+'" fill="none" stroke="'+C[0]+'" stroke-width="'+(hole?16:92)+'"/>':'<path d="M'+p(a0,50)+' A50,50 0 '+lg+' 1 '+p(a1,50)+(hole?' L'+p(a1,30)+' A30,30 0 '+lg+' 0 '+p(a0,30)+' Z':' L60,60 Z')+'" fill="'+C[i%5]+'"/>';a0=a1});
  return '<div class="ep-wmdn"><svg viewBox="0 0 120 120">'+out+'</svg><div class="leg">'+keys.map(function(k,i){return '<span><b style="background:'+C[i%5]+'"></b>'+q(k)+' <em>'+q(telValue(r,k)==null?"—":telValue(r,k))+'</em></span>'}).join("")+'</div></div>'}
function wmBars(keys,r){var V=keys.map(function(k){return wNum(telValue(r,k))||0}),mx=Math.max.apply(null,V.map(Math.abs))||1,C=["#42a5f5","#66bb6a","#ffa726","#7e57c2"];
  return '<div class="ep-wmbars">'+keys.map(function(k,i){return '<div class="b"><span class="v">'+q(String(telValue(r,k)))+'</span><i style="height:'+(Math.abs(V[i])/mx*100).toFixed(0)+'%;background:'+C[i%4]+'"></i><span class="k">'+q(k)+'</span></div>'}).join("")+'</div>'}
function wmTable(keys,r){return '<table class="ep-wmtbl"><thead><tr><th>Timestamp ↓</th>'+keys.map(function(k){return '<th>'+q(k)+'</th>'}).join("")+'</tr></thead><tbody>'+[0,1,2,3].map(function(i){var d=new Date(NOW.getTime()-(i*7+2)*60000);return '<tr><td>'+tsFmt(d)+'</td>'+keys.map(function(k){var v=wNum(telValue(r,k));return '<td>'+(v==null?q(telValue(r,k)||"—"):(v*(1-i*.01)).toFixed(String(v).indexOf(".")>=0?1:0))+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table>'}
function wmPreview(w,keys,r){var k=keys[0];if(w==="Value and chart card"){var v=telValue(r,k);return '<div class="ep-wmvc"><div class="h">'+mi("timeline")+q(k)+'</div><div class="row"><div class="v">'+q(withUnit(r,k,v)||v||"—")+'</div><div class="sp">'+favSpark(k,r.st!==0).replace(/<svg class="eg-spark eph-spark" width="(\d+)" height="(\d+)"/,'<svg class="ep-wmsp" viewBox="0 0 $1 $2" preserveAspectRatio="none"')+'</div></div><div class="t">'+(r.st!==0?"Updated 2 min ago":"3 d ago")+'</div></div>'}if(/^(Time series chart|Line chart|Point chart|Range chart)$/.test(w))return kChart(k,"24h");if(w==="State chart")return wState(k,r);
  if(w==="Bar chart"||w==="Bar chart with labels")return wBars(kChart(k,"24h"));if(w==="Bars")return wmBars(keys,r);if(w==="Time series table")return wmTable(keys,r);return wmDonut(keys,r,w!=="Pie"&&w!=="Polar area"&&w!=="Radar")}
function wmHTML(){var r=rec(),W=S.wm||{},keys=W.keys||[],B=S.wbundle&&WMB.indexOf(S.wbundle)>=0?S.wbundle:null,L=B?(WMW[B]||[]):[],i=Math.max(0,Math.min(L.length-1,W.i||0)),w=L[i];
  var bar='<div class="ep-wmbar"><span class="ep-wmcur">Current bundle</span><button class="ep-wmsel" data-wm="bundle" aria-haspopup="listbox"><span class="t">'+(B?q(B):'<span class="ph">Widgets bundle</span>')+'</span>'+(B?'<span class="sys">System</span>':'')+mi("arrow_drop_down")+'</button><span class="flex-1"></span>'+
    (L.length?'<button class="mdc-button ep-wmadd" data-wm="add">'+mi("dashboard")+'<span class="mdc-button__label">Add to dashboard</span></button>':'')+'<button class="mdc-icon-button mat-mdc-icon-button ep-wmx" data-wm="close" title="Close">'+mi("close")+'</button></div>';
  var body=!B?'<div class="ep-wmempty">Select widgets bundle</div>':(!WMW[B]||!WMW[B].length)?'<div class="ep-wmempty">Widgets bundle is empty</div>':
    '<div class="ep-wmcar">'+(i>0?'<button class="mdc-icon-button mat-mdc-icon-button ep-wmnav l" data-wm="prev" title="Previous widget">'+mi("keyboard_arrow_left")+'</button>':'')+
    '<div class="ep-wmcard"><div class="ep-wmct"><span>'+q(w)+'</span>'+(WMTS[w]?'<small>'+mi("schedule")+'Realtime - last 1 hour</small>':'')+'</div><div class="ep-wmpv">'+wmPreview(w,keys,r)+'</div></div>'+
    (i<L.length-1?'<button class="mdc-icon-button mat-mdc-icon-button ep-wmnav r" data-wm="next" title="Next widget">'+mi("keyboard_arrow_right")+'</button>':'')+
    '<div class="ep-wmdots">'+L.map(function(x,j){return '<i class="'+(j===i?'on':'')+'" data-wm="dot" data-wi="'+j+'"></i>'}).join("")+'</div></div>';
  return '<div class="ep-wm">'+bar+body+'</div>'}
function wmRender(){try{$$(".ep-wm").forEach(function(x){x.remove()});$$(".eg-tdframe.ep-wmode").forEach(function(f){f.classList.remove("ep-wmode")});if(!S.wm)return;
  var fr=[].filter.call(document.querySelectorAll(".eg-tdframe"),function(f){return f.offsetParent&&f.querySelector(".eg-tdsearch input")})[0];if(!fr)return;fr.classList.add("ep-wmode");fr.insertAdjacentHTML("beforeend",wmHTML())}catch(e){}}
var showWM=show;show=function(){var r=showWM.apply(this,arguments);wmRender();return r};
function wmOpen(keys){S.wm={keys:keys,i:0};var fr=[].filter.call(document.querySelectorAll(".eg-tdframe"),function(f){return f.offsetParent})[0];
  if(!fr){S.gtab="Latest telemetry";S.sub="";save();show()}else{save();wmRender()}}
dlgKChart=function(k){wmOpen([k])};
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var sb=t.closest(".ep-tdselbar .ep-selbtn:not(.ep-favsel):not(.ep-selai)");if(sb&&/Create widget/.test(sb.textContent)){ev.stopPropagation();ev.preventDefault();var fr=sb.closest(".eg-tdframe"),ks=[];
    fr.querySelectorAll("tbody tr.ep-tdchk [data-fav]").forEach(function(s){ks.push(s.getAttribute("data-fav").split("|").slice(1).join("|"))});if(!ks.length)fr.querySelectorAll("tbody tr.ep-tdchk td:nth-child(3)").forEach(function(td){ks.push(td.textContent.trim())});wmOpen(ks);return}
  var m=t.closest(".ep-wmmenu [data-wb]");if(m){ev.stopPropagation();S.wbundle=m.getAttribute("data-wb");if(S.wm)S.wm.i=0;$$(".ep-wmmenu").forEach(function(x){x.remove()});save();wmRender();return}
  if(!t.closest(".ep-wmmenu"))$$(".ep-wmmenu").forEach(function(x){x.remove()});
  var b=t.closest(".ep-wm [data-wm]");if(!b)return;ev.stopPropagation();ev.preventDefault();var a=b.getAttribute("data-wm");
  if(a==="close"){S.wm=null;save();wmRender();return}if(a==="prev"||a==="next"){S.wm.i=(S.wm.i||0)+(a==="next"?1:-1);save();wmRender();return}if(a==="dot"){S.wm.i=+b.getAttribute("data-wi");save();wmRender();return}
  if(a==="bundle"){var rc=b.getBoundingClientRect(),mn=document.createElement("div");mn.className="ep-wmmenu";mn.setAttribute("role","listbox");mn.innerHTML=WMB.map(function(n){return '<div class="o'+(n===S.wbundle?' on':'')+'" data-wb="'+q(n)+'" role="option"><span>'+q(n)+'</span><small>System</small></div>'}).join("");
    mn.style.left=rc.left+"px";mn.style.top=(rc.bottom+2)+"px";mn.style.width=Math.max(260,rc.width)+"px";document.body.appendChild(mn);var on=mn.querySelector(".on");if(on)on.scrollIntoView({block:"nearest"});return}
  if(a==="add"){dlgOpen("Add widget to dashboard",'<div class="ep-awd"><label class="ep-awdo"><input type="radio" name="awd" value="0" checked><span>Select existing dashboard</span><input class="epd-in" data-awd="dash" placeholder="Dashboard*" list="ep-awdl"><datalist id="ep-awdl"><option>Smart home overview</option><option>Energy monitoring</option><option>Cold chain</option></datalist></label>'+
    '<label class="ep-awdo"><input type="radio" name="awd" value="1"><span>Create new dashboard</span><input class="epd-in" data-awd="new" placeholder="New dashboard title" disabled></label></div><label class="ep-awdc"><input type="checkbox" data-awd="open"> Open dashboard</label>',dlgBtn("Cancel","close")+dlgBtn("Add","awdadd",1,1),"ep-dlg-awd")}},true);
function awdValid(){var d=$(".ep-dlg-awd");if(!d)return;var nw=d.querySelector('input[name=awd][value="1"]').checked,de=d.querySelector('[data-awd="dash"]'),ne=d.querySelector('[data-awd="new"]');de.disabled=nw;ne.disabled=!nw;
  var ok=nw?!!ne.value.trim():!!de.value.trim(),b=d.querySelector('[data-dlg="awdadd"]');if(b)b.disabled=!ok}
document.addEventListener("input",function(ev){if(ev.target.closest&&ev.target.closest(".ep-dlg-awd"))awdValid()},true);
document.addEventListener("change",function(ev){if(ev.target.closest&&ev.target.closest(".ep-dlg-awd"))awdValid()},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="awdadd"]');if(!b||b.disabled)return;ev.stopPropagation();var d=$(".ep-dlg-awd"),nw=d.querySelector('input[name=awd][value="1"]').checked,n=(nw?d.querySelector('[data-awd="new"]'):d.querySelector('[data-awd="dash"]')).value.trim(),op=d.querySelector('[data-awd="open"]').checked;
  dlgClose();dlgToast((nw?"Dashboard “"+n+"” created, widget added":"Widget added to dashboard “"+n+"”")+(op?" — opening the dashboard":""))},true);

/* 16.12 review: an alarm row's name leads to that alarm in the Alarms tab (the latest one of that type is highlighted); a bar still opens its details */
/* 17.12 review: the alarm row name is no longer a link */false&&document.addEventListener("click",function(ev){var l=ev.target.closest&&ev.target.closest(".eph-tl .eph-tl-alarms:not(.eph-tl-fal)>.l");if(!l||ev.target.closest(".eph-rowmore"))return;ev.stopPropagation();ev.preventDefault();
  var lt=l.querySelector(".lt"),ty=(lt?lt.childNodes:[]),name="";[].forEach.call(ty,function(n){if(n.nodeType===3)name+=n.textContent});name=(name||l.getAttribute("title")||"").trim();
  S.alHl=name;S.gtab="Alarms";S.sub="";save();show();setTimeout(alHighlight,50)},true);
function alHighlight(){try{var n=S.alHl;if(!n)return;S.alHl="";save();var rows=[].filter.call(document.querySelectorAll("#egDrawer tbody tr,#epPage tbody tr"),function(r){return r.offsetParent&&[].some.call(r.cells||[],function(c){return c.textContent.trim()===n})});var r=rows[0];if(!r)return;
  r.classList.remove("ep-rowhl");void r.offsetWidth;r.classList.add("ep-rowhl");r.scrollIntoView({block:"center"})}catch(e){}}
/* 16.12 review: the Attributes block looks like the Telemetry group — an uppercase group title with its icon, then the keys in the
   same format as the telemetry rows (name · value in the value-card format · updated), separated by thin lines instead of cards */
function attrBlockStyle(){try{$$(".eph-attrcard").forEach(function(c){var h=c.querySelector(".epd-sech>span:first-child");if(h&&!h.querySelector(".eph-subic")){var i=document.createElement("i");i.className="eph-subic";i.innerHTML=(typeof ICON_ATTR!=="undefined"?ICON_ATTR:mi("label"));h.insertBefore(i,h.firstChild)}
    c.querySelectorAll(".eph-acard").forEach(function(a){if(a.dataset.vcfmt)return;a.dataset.vcfmt=1;var v=a.querySelector(".v");if(!v)return;var t=v.textContent.trim(),mm=/^(-?\d[\d,]*(?:\.\d+)?)\s*([^\d\s.,].*)$/.exec(t);if(mm)v.innerHTML='<span class="n">'+q(mm[1])+'</span><span class="u">'+q(mm[2])+'</span>'})})}catch(e){}}
var showAB=show;show=function(){var r=showAB.apply(this,arguments);attrBlockStyle();return r};setTimeout(attrBlockStyle,0);
/* 16.12 fix: changing the time range rebuilt the timeline with the attribute rows inside it again — attributes live only in their own block */
function tlNoAttr(){try{$$(".eph-tl").forEach(function(tl){if(!tl.querySelector(".eph-tl-attr"))return;tl.querySelectorAll(".eph-tl-lane.eph-tl-attr").forEach(function(l){l.remove()});
  tl.querySelectorAll(".eph-tl-sub").forEach(function(s){if(/^\s*Attributes/.test(s.dataset.tlg||s.textContent.replace(/expand_more|View all|chevron_right/g,"")))s.remove()})})}catch(e){}}
var showNA=show;show=function(){var r=showNA.apply(this,arguments);tlNoAttr();return r};
epStep(function(){if(document.querySelector(".eph-tl .eph-tl-attr"))tlNoAttr()});
/* 16.12 review: Attributes sit under Alarms, inside the Connection & data card (after the timeline) */
function attrUnderAlarms(){try{["#egDrawer","#epPage"].forEach(function(sc){var root=document.querySelector(sc);if(!root)return;var ac=root.querySelector(".eph-attrcard"),tl=root.querySelector(".eph-pinwrap .eph-tl");if(!ac||!tl)return;
  /* 16.12 review (2): above Telemetry — right before the timeline */
  if(ac.nextElementSibling!==tl)tl.insertAdjacentElement("beforebegin",ac);ac.classList.add("eph-attrin")})}catch(e){}}
var showAU=show;show=function(){var r=showAU.apply(this,arguments);attrUnderAlarms();return r};setTimeout(attrUnderAlarms,0);
/* the time range switch rebuilds the Connection & data card — put the Attributes block back above the timeline */
(function(){var C={};var keep=function(){try{["#egDrawer","#epPage"].forEach(function(sc){var root=document.querySelector(sc);if(!root)return;var k=sc+"|"+S.ent+"|"+S.row,ac=root.querySelector(".eph-attrcard"),tl=root.querySelector(".eph-pinwrap .eph-tl");
    if(ac){C[k]=ac.outerHTML;return}if(tl&&C[k]){var t=document.createElement("div");t.innerHTML=C[k];var n=t.firstElementChild;tl.insertAdjacentElement("beforebegin",n);try{attrBlockStyle()}catch(e){}}})}catch(e){}};
  epStep(keep);
  var showKA=show;show=function(){C={};var r=showKA.apply(this,arguments);keep();return r}})();
/* 16.12 review: the time axis sits under the Telemetry title, right above the first chart */
function tlAxisUnder(){try{$$(".eph-tl:not(.eph-tlx)").forEach(function(tl){var ax=tl.querySelector(":scope>.eph-tl-axis"),sub=tl.querySelector(":scope>.eph-tl-sub");if(!ax||!sub)return;if(ax.previousElementSibling!==sub)sub.insertAdjacentElement("afterend",ax);tl.classList.add("eph-tl-axu");
    /* 16.12 review (2): the Telemetry title goes into the axis row (left column), its own row and View all go away */
    var l=ax.querySelector(":scope>.l");if(l&&!l.querySelector(".eph-axttl")){var nm=(sub.dataset.tlg||((sub.querySelector(":scope>span")||sub).textContent.replace(/expand_more|timeline/g,""))).trim()||"Telemetry";l.innerHTML='<span class="eph-axttl"><i class="eph-subic">'+tlGroupIcon(nm)+'</i>'+q(nm)+'</span>'}
    if(l&&!l.querySelector(".eph-axlt")){var pw=tl.closest(".eph-pinwrap"),hl=pw&&pw.querySelector(".eph-health"),lt=null;if(hl)[].forEach.call(hl.querySelectorAll(":scope>span"),function(x){var b=x.querySelector("b");if(b&&/Last telemetry/.test(x.textContent))lt=b});
      if(lt)l.insertAdjacentHTML("beforeend",'<small class="eph-axlt'+(lt.classList.contains("warn")?' warn':'')+'">Last telemetry '+q(lt.textContent)+'</small>')}sub.classList.add("eph-sub-merged")})}catch(e){}}
var showAxU=show;show=function(){var r=showAxU.apply(this,arguments);tlAxisUnder();return r};setTimeout(tlAxisUnder,0);
epStep(function(){if(document.querySelector(".eph-tl:not(.eph-tl-axu)>.eph-tl-axis, .eph-tl>.eph-tl-axis:first-child"))tlAxisUnder()});
/* 16.12 review: attribute cells get Edit value and Copy value buttons next to ⋮ (icon buttons in the header style: square, rounded, grey on hover).
   Edit opens the platform's attribute value panel (Value, Cancel / Update) */
var attrValueOv=attrValue;attrValue=function(r,k){var a=attrValueOv(r,k),o=(S.attrOv||{})[(r&&r.n)+"|"+k];return o!=null?[a[0],o,0]:a};
function attrCellBtns(){try{$$(".eph-attrcard .eph-acard").forEach(function(a){var t=a.querySelector(".t");if(!t)return;var ex=t.querySelector(".eph-acbtns");if(ex&&ex.querySelector("[data-acedit]")){var mb0=ex.querySelector(".eph-rowmore");if(mb0)t.appendChild(mb0);ex.remove()}
    var mb=t.querySelector(".eph-rowmore");if(mb)mb.classList.add("eph-acbtn")})}catch(e){}}
var showACB=show;show=function(){var r=showACB.apply(this,arguments);attrCellBtns();return r};setTimeout(attrCellBtns,0);
epStep(function(){if(document.querySelector(".eph-attrcard .eph-acard .t .eph-rowmore:not(.eph-acbtn),.eph-attrcard [data-acedit]"))attrCellBtns()});
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var cp=t.closest("[data-accopy]");if(cp){ev.stopPropagation();ev.preventDefault();var v=(cp.closest(".eph-acard").querySelector(".v")||{}).textContent||"";v=v.trim();try{navigator.clipboard&&navigator.clipboard.writeText(v).catch(function(){})}catch(e){}dlgToast("Value copied: "+v);return}
  var ed=t.closest("[data-acedit]");if(ed){ev.stopPropagation();ev.preventDefault();acEdit(ed,ed.getAttribute("data-acedit"));return}
  if(t.closest("[data-acx]")){$$(".eph-acpop").forEach(function(x){x.remove()});return}
  var up0=t.closest("[data-acup]");if(up0)return acUpdate(up0);
  if(!t.closest(".eph-acpop"))$$(".eph-acpop").forEach(function(x){x.remove()})},true);
function acEdit(anchor,k){$$(".eph-acpop").forEach(function(x){x.remove()});var r=rec(),v=attrRaw(r,k);v=v==null?"":String(v);
    var rc=anchor.getBoundingClientRect(),pp=document.createElement("div");pp.className="eph-acpop";pp.setAttribute("role","dialog");pp.setAttribute("aria-label","Edit attribute value");
    pp.innerHTML='<label class="eph-acpl">Value<input class="epd-in" data-acv value="'+q(v)+'"></label><span class="eph-acpe" hidden>Attribute value is required.</span><div class="eph-acpf"><button class="mdc-button ep-dlg-txt" data-acx>Cancel</button><button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-acup="'+q(k)+'">Update</button></div>';
    document.body.appendChild(pp);pp.style.top=(rc.bottom+6)+"px";pp.style.left=Math.max(8,Math.min(innerWidth-pp.offsetWidth-8,rc.right-pp.offsetWidth))+"px";var i=pp.querySelector("input");i.focus();i.select()}
function acUpdate(up){var pp2=up.closest(".eph-acpop"),val=pp2.querySelector("[data-acv]").value.trim();if(!val){pp2.querySelector(".eph-acpe").hidden=false;return}var k2=up.getAttribute("data-acup"),r2=rec();
    S.attrOv=S.attrOv||{};S.attrOv[r2.n+"|"+k2]=val;pp2.remove();save();show();dlgToast("“"+k2+"” updated")}
document.addEventListener("keydown",function(ev){var pp=ev.target.closest&&ev.target.closest(".eph-acpop");if(!pp)return;if(ev.key==="Escape"){pp.remove()}else if(ev.key==="Enter"){pp.querySelector("[data-acup]").click()}},true);

/* 16.12 review: attribute actions live in ⋮ — Edit value, Copy key, Copy value, Create widget, Open in Attributes, Unpin from Overview, Delete attribute
   (the actions of the platform's Attributes table plus the Overview ones) */
var menuItemsAT=menuItems;menuItems=function(k){var it=menuItemsAT(k);if(k!=="tlRow"||(window.__tlRow||{}).kind!=="a")return it;
  return [{t:"Edit value",ic:"edit"},{t:"Copy key",ic:"content_copy"},{t:"Copy value",ic:"content_copy"},{t:"Create widget",ic:"show_chart"},{t:"Open in Attributes",ic:"open_in_new"},"-",{t:"Unpin from Overview",ic:"star_border"},{t:"Delete attribute",ic:"delete"}]};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-acard [data-menu="tlRow"]');if(b)window.__tlCard={card:b.closest(".eph-acard"),btn:b,k:b.getAttribute("data-key")}},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");var R=window.__tlRow,C=window.__tlCard;if(!b||!R||R.kind!=="a"||!C||C.k!==R.k)return;
  var lab=(b.querySelector(".mat-mdc-menu-item-text")||b.querySelector("span")||b).textContent.trim(),k=R.k,v=(C.card.dataset.raw||((C.card.querySelector(".v")||{}).textContent||"")).trim();
  var cp=function(x,msg){try{navigator.clipboard&&navigator.clipboard.writeText(x).catch(function(){})}catch(e){}dlgToast(msg)};
  var mine={"Edit value":1,"Copy key":1,"Copy value":1,"Create widget":1,"Delete attribute":1};if(!mine[lab])return;ev.stopPropagation();ev.preventDefault();closeMenu();
  if(lab==="Edit value"){acEdit(C.btn,k);return}if(lab==="Copy key"){cp(k,"Key copied: "+k);return}if(lab==="Copy value"){cp(v,"Value copied: "+v);return}
  if(lab==="Create widget"){S.gtab="Attributes";S.sub="";S.wm={keys:[k],i:0};save();show();return}
  if(lab==="Delete attribute"){window.__acDel=k;dlgOpen("Are you sure you want to delete the attribute '"+q(k)+"'?",'<div class="ep-dlg-x2">Be careful, after the confirmation all selected attributes will be removed.</div>',dlgBtn("No","close")+'<button class="mdc-button mdc-button--unelevated ep-dlg-pri" data-dlg="acdel"><span class="mdc-button__label">Yes</span></button>',"ep-dlg-small")}},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="acdel"]');if(!b)return;ev.stopPropagation();var k=window.__acDel,r=rec(),f=favOf(r),n={t:f.t.slice(),a:f.a.filter(function(x){return x!==k})};S.fav=S.fav||{};S.fav[favKey(r)]=n;
  S.attrDel=S.attrDel||{};S.attrDel[r.n+"|"+k]=1;dlgClose();save();show();dlgToast("Attribute “"+k+"” deleted")},true);
var attrsOfDel=attrsOf;attrsOf=function(r){var a=attrsOfDel(r),D=S.attrDel||{};return a.filter(function(x){return !D[(r&&r.n)+"|"+x[0]]})};

/* time range switch re-renders the lanes: re-run bounds / compact height */
epStep(function(){tlBounds();tlNoDataH()});
/* 16.12 review: A/B "Data sections" — Lines (today) or Wide dividers: Attributes, Telemetry and Alarms are separated by the wide section divider,
   and there is no "Connection & data" title — its time range controls move into the Telemetry section's title row */
if(!S.dsecDef){S.dsec="wide";S.dsecDef=1}
PD_NEW.unshift("dsec");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="dsec"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Connection &amp; data: groups separated by thin lines under one title, or by the wide section divider with no overall title (the time range moves to the Telemetry title)"><span class="k">Data sections</span><span class="pd-segs">'+[["lines","Lines"],["wide","Wide dividers"]].map(function(o){return '<button data-pd="dsec" data-val="'+o[0]+'" class="'+(S.dsec===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
function dsecApply(){try{var rt=document.querySelector(".tb-root");if(!rt)return;var on=S.dsec==="wide";rt.classList.toggle("ep-dsec",on);if(!on)return;
  $$(".eph-pinwrap").forEach(function(w){var h=w.querySelector(".eph-pinh"),tl=w.querySelector(".eph-tl");if(!h||!tl)return;
    if(h.nextElementSibling!==tl)tl.insertAdjacentElement("beforebegin",h);
    var tt=h.querySelector(".eph-pinttl>span:first-child");if(tt&&!tt.classList.contains("eph-dsttl")){var ax=tl.querySelector(".eph-tl-axis>.l");tt.classList.add("eph-dsttl");tt.innerHTML='<span class="eph-axttl"><i class="eph-subic">'+tlGroupIcon("Telemetry")+'</i>Telemetry</span>'+((ax&&ax.querySelector(".eph-axlt"))?ax.querySelector(".eph-axlt").outerHTML:"")}})}catch(e){}}
var showDS=show;show=function(){var r=showDS.apply(this,arguments);dsecApply();return r};setTimeout(dsecApply,0);
epStep(function(){if(S.dsec==="wide")dsecApply()});
/* 17.12 review: separate layout for a single attribute — name + updated time on the left, value on the right */
if(!S.a1Def){S.a1="split";S.a1Def=1}
PD_NEW.unshift("a1");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="a1"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Overview attributes block when the entity has only one attribute: the usual stacked value card, or one row with key and update time on the left and the value on the right"><span class="k">Single attribute</span><span class="pd-segs">'+[["stack","Stacked"],["split","Split row"]].map(function(o){return '<button data-pd="a1" data-val="'+o[0]+'" class="'+(S.a1===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
function a1Apply(){var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-a1split",S.a1==="split")}
var showA1=show;show=function(){var r=showA1.apply(this,arguments);a1Apply();return r};setTimeout(a1Apply,0);
/* 17.12 review: in the Wide dividers variant Telemetry and Alarms are two separate blocks (like Attributes), not one timeline container:
   the Alarms title and its lanes move into their own .eph-tl with its own grid and cursor; the two blocks keep one synchronized cursor */
function tlSplitBlocks(){try{var on=S.dsec==="wide";
  $$(".eph-pinwrap .eph-tl:not(.eph-tlx)").forEach(function(tl){var x=tl.nextElementSibling;if(x&&!x.classList.contains("eph-tlx"))x=null;
    var sub=[].filter.call(tl.children,function(c){return c.classList.contains("eph-tl-sub")&&!c.classList.contains("eph-sub-merged")&&/Alarms/.test(c.textContent)})[0];
    if(!on){if(x){var cur0=tl.querySelector(":scope>.eph-tl-cursor");[].slice.call(x.children).forEach(function(c){if(c.classList.contains("eph-tl-sub")||c.classList.contains("eph-tl-lane")){if(cur0)tl.insertBefore(c,cur0);else tl.appendChild(c)}});x.remove()}return}
    if(!sub){if(x&&!x.querySelector(".eph-tl-lane"))x.remove();return}
    if(x)x.remove();x=document.createElement("div");x.className="eph-tl eph-tlx";
    var ax=tl.querySelector(":scope>.eph-tl-axis"),gc=tl.querySelector(":scope>.eph-tl-gridc"),mv=[sub],n=sub.nextElementSibling;
    while(n&&(n.classList.contains("eph-tl-lane")||n.classList.contains("eph-tl-body"))){mv.push(n);n=n.nextElementSibling}
    if(ax){var a2=ax.cloneNode(true);a2.classList.add("eph-tlx-ax");x.appendChild(a2)}
    if(gc){var g2=gc.cloneNode(true);g2.classList.add("eph-tlx-grid");x.appendChild(g2)}
    mv.forEach(function(c){x.appendChild(c)});var c2=document.createElement("i");c2.className="eph-tl-cursor";x.appendChild(c2);
    ["zpast"].forEach(function(k){x.classList.toggle(k,tl.classList.contains(k))});
    tl.insertAdjacentElement("afterend",x);try{tlSyncCur(x)}catch(e){}})}catch(e){}}
var dsecApplyS=dsecApply;dsecApply=function(){dsecApplyS.apply(this,arguments);tlSplitBlocks()};
var showSpl=show;show=function(){var r=showSpl.apply(this,arguments);tlSplitBlocks();setTimeout(tlSplitBlocks,30);return r};setTimeout(tlSplitBlocks,60);
function tlPartner(tl){if(!tl)return null;if(tl.classList.contains("eph-tlx")){var p=tl.previousElementSibling;return p&&p.classList.contains("eph-tl")?p:null}var n=tl.nextElementSibling;return n&&n.classList.contains("eph-tlx")?n:null}
(function(){var busy=0;
  document.addEventListener("mousemove",function(ev){if(busy)return;var tl=ev.target.closest&&ev.target.closest(".eph-tl"),p=tlPartner(tl);if(!p)return;var zc=p.querySelector(".eph-tl-lane>.eph-tl-zc");if(!zc)return;
    var r=zc.getBoundingClientRect();busy=1;try{zc.dispatchEvent(new MouseEvent("mousemove",{bubbles:true,clientX:ev.clientX,clientY:r.top+r.height/2,view:window}))}catch(e){}busy=0});
  document.addEventListener("mouseout",function(ev){if(busy)return;var tl=ev.target.closest&&ev.target.closest(".eph-tl"),p=tlPartner(tl);if(!p||tl.contains(ev.relatedTarget))return;if(ev.relatedTarget&&p.contains(ev.relatedTarget))return;
    var zc=p.querySelector(".eph-tl-lane>.eph-tl-zc")||p;busy=1;try{zc.dispatchEvent(new MouseEvent("mouseout",{bubbles:true,relatedTarget:null,view:window}))}catch(e){}busy=0})})();
/* 17.12 review: pinning to Overview uses a pin, not a star — pin (pinned), pin outline (pin), crossed-out pin (unpin) */
var PINP={star:"M16,12V4H17V2H7V4H8V12L6,14V16H11.2V22H12.8V16H18V14L16,12Z",
  star_border:"M16,12V4H17V2H7V4H8V12L6,14V16H11.2V22H12.8V16H18V14L16,12M8.8,14L10,12.8V4H14V12.8L15.2,14H8.8Z",
  star_off:"M8,6.2V4H7V2H17V4H16V12L18,14V16H17.8L14,12.2V4H10V8.2L8,6.2M20,20.7L18.7,22L12.8,16.1V22H11.2V16H6V14L8,12V11.3L2,5.3L3.3,4L20,20.7M8.8,14H10.6L9.7,13.1L8.8,14Z"};
function pinSvg(n){return '<mat-icon class="mat-icon notranslate mat-icon-no-color ep-pinic" data-pinic="'+n+'"><svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%" aria-hidden="true"><path d="'+PINP[n]+'"></path></svg></mat-icon>'}
var miPin=mi;mi=function(n){return PINP[n]?pinSvg(n):miPin.apply(this,arguments)};
var iconPin=icon;icon=function(n){return PINP[n]?pinSvg(n):iconPin.apply(this,arguments)};
var menuHtmlPin=menuHtml;menuHtml=function(items){return menuHtmlPin((items||[]).map(function(it){if(it&&it.t&&/^Unpin\b/.test(it.t))return Object.assign({},it,{ic:"star_off"});if(it&&it.t&&/^Pin\b/.test(it.t))return Object.assign({},it,{ic:"star_border"});return it}))};

/* 17.12 review: timestamp attributes (…Time, epoch ms) read as a date both on Overview and in the Attributes tab; the raw number stays in the tooltip
   and is what Edit value / Copy value work with (the live platform shows the raw number in the table — this is a deliberate difference) */
function tsAttrFmt(k,v){if(/Time$/.test(k)&&/^\d{13}$/.test(String(v))){var d=new Date(+v);return d.toLocaleString("en-US",{month:"short",day:"numeric"})+", "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}return null}
function attrRaw(r,k){var o=(S.attrOv||{})[(r&&r.n)+"|"+k];if(o!=null)return o;var a=attrValueTs(r,k);return a?a[1]:null}
var attrValueFmt2=attrValue;attrValue=function(r,k){var a=attrValueFmt2(r,k),f=a&&tsAttrFmt(k,a[1]);return f?[a[0],f,a[2]]:a};
function attrRawMarks(){try{var r=rec();
  $$(".eph-attrcard .eph-acard").forEach(function(c){var b=c.querySelector("[data-key]"),k=b&&b.getAttribute("data-key");if(!k)return;var raw=attrRaw(r,k),v=c.querySelector(".v");if(raw==null)return;c.dataset.raw=String(raw);if(v&&tsAttrFmt(k,raw))v.title=String(raw)});
  $$("#egDrawer tbody tr,#epPage tbody tr").forEach(function(tr){var tds=tr.children;for(var i=1;i<tds.length;i++){var td=tds[i],t=td.childNodes[0];if(!t||t.nodeType!==3)continue;var raw=t.textContent.trim(),key=(tds[i-1].textContent||"").trim().split(/\s/).pop(),f=tsAttrFmt(key,raw);if(f){td.dataset.raw=raw;td.title=raw;t.textContent=f}}})}catch(e){}}
var showRawM=show;show=function(){var x=showRawM.apply(this,arguments);attrRawMarks();setTimeout(attrRawMarks,60);return x};setTimeout(attrRawMarks,400);
/* 17.12 review: drawer Overview order — connection messages, Details, then the data sections (Attributes, Telemetry, Alarms) */
function detailsTop(){try{var body=document.querySelector("#egDrawer .epd-body");if(!body)return;var pin=body.querySelector(":scope>.eph-pinwrap"),d=body.querySelector(":scope>.eph-dsecs");if(!pin||!d)return;
  var bans=pin.querySelectorAll(".eph-cban");
  if(bans.length){var top=body.querySelector(":scope>.eph-bantop");if(!top){top=document.createElement("div");top.className="eph-bantop"}top.innerHTML="";[].forEach.call(bans,function(b){top.appendChild(b)});if(top.nextElementSibling!==d)d.insertAdjacentElement("beforebegin",top)}
  /* move the data block down, never the Details node itself: moving it would blur a field that is being edited */
  if(d.compareDocumentPosition(pin)&Node.DOCUMENT_POSITION_PRECEDING){var fol=[],n=pin.nextElementSibling;while(n&&n!==d){if(!n.classList.contains("eph-bantop"))fol.push(n);n=n.nextElementSibling}
    d.insertAdjacentElement("afterend",pin);var an=pin;fol.forEach(function(x){an.insertAdjacentElement("afterend",x);an=x})}
  body.classList.add("eph-dtop")}catch(e){}}
var showDTop=show;show=function(){var r=showDTop.apply(this,arguments);detailsTop();return r};setTimeout(detailsTop,0);
epStep(function(){if(document.querySelector("#egDrawer .epd-body>.eph-pinwrap .eph-cban"))detailsTop()});
/* 17.12 review: full page — the Processing / Firmware & software cards live in the side column under Details, not above the data */
function pageP2Side(){try{if(["device","asset"].indexOf(S.ent)<0)return;var pg=document.querySelector("#epPage");if(!pg)return;var p2=pg.querySelector(".eph-main>.eph-p2"),side=pg.querySelector(".eph-pg>.eph-side");if(!p2||!side)return;p2.classList.add("eph-p2side");side.appendChild(p2)}catch(e){}}
var showP2S=show;show=function(){var r=showP2S.apply(this,arguments);pageP2Side();return r};setTimeout(pageP2Side,0);
/* 17.12 review (2): only the Details block stays above the data — Processing, Firmware & software and Organization go back under the charts.
   The sub-blocks are moved into a second details container placed after the data sections; focus is restored if a moved field was being edited. */
function detailsSplit(){try{var body=document.querySelector("#egDrawer .epd-body");if(!body)return;var pin=body.querySelector(":scope>.eph-pinwrap"),d=body.querySelector(":scope>.eph-dsecs:not(.eph-dsecs2)");if(!pin||!d)return;
  var inner=d.querySelector(":scope>.epd-sec")||d,first=inner.querySelector(":scope>.eph-dsub");if(!first)return;
  var old=body.querySelector(":scope>.eph-dsecs2");if(old)old.remove();
  var act=document.activeElement,ss=null,se=null;try{if(act&&"selectionStart" in act){ss=act.selectionStart;se=act.selectionEnd}}catch(e){}
  var d2=document.createElement("div");d2.className=d.className+" eph-dsecs2";var in2=d2;if(inner!==d){in2=document.createElement("div");in2.className="epd-sec";d2.appendChild(in2)}
  var n=first,mv=[];while(n){mv.push(n);n=n.nextElementSibling}
  /* 17.12 review (3): Organization goes above Firmware & software */
  var grp=[],cur=null;mv.forEach(function(x){if(x.classList.contains("eph-dsub")){cur={t:(x.querySelector("span")||x).textContent.trim(),n:[x]};grp.push(cur)}else if(cur)cur.n.push(x)});
  var oi=-1,fi=-1;grp.forEach(function(g,i){if(/^Organization/.test(g.t))oi=i;if(/^Firmware/.test(g.t))fi=i});if(oi>fi&&fi>=0){var og=grp.splice(oi,1)[0];grp.splice(fi,0,og)}
  mv=[];grp.forEach(function(g){mv=mv.concat(g.n)});
  mv.forEach(function(x){in2.appendChild(x)});
  var last=pin,nx=pin.nextElementSibling;while(nx){last=nx;nx=nx.nextElementSibling}last.insertAdjacentElement("afterend",d2);
  if(act&&act!==document.body&&d2.contains(act)&&document.activeElement!==act){try{act.focus({preventScroll:true});if(ss!=null)act.setSelectionRange(ss,se)}catch(e){}}}catch(e){}}
var detailsTopS=detailsTop;detailsTop=function(){detailsTopS.apply(this,arguments);detailsSplit()};
/* 17.12 review: full page — connection messages span the whole width above both columns */
function pageBanTop(){try{var pg=document.querySelector("#epPage .eph-pg");if(!pg)return;var bans=pg.querySelectorAll(".eph-pinwrap .eph-cban");if(!bans.length)return;
  var top=pg.querySelector(":scope>.eph-bantop");if(!top){top=document.createElement("div");top.className="eph-bantop";pg.insertBefore(top,pg.firstChild)}top.innerHTML="";[].forEach.call(bans,function(b){top.appendChild(b)})}catch(e){}}
var showPBT=show;show=function(){var r=showPBT.apply(this,arguments);pageBanTop();return r};setTimeout(pageBanTop,0);
epStep(function(){if(document.querySelector("#epPage .eph-pg .eph-pinwrap .eph-cban"))pageBanTop()});
/* 17.12 review: Manage credentials edits only the Credentials row — Connectivity stays outside the edit frame */
function credOnlyEdit(){try{$$("#egDrawer .epd-sec.editing.eph-dblk, #epPage .epd-sec.editing.eph-dblk").forEach(function(b){if(!b.querySelector(":scope>.eph-ecred"))return;var cn=b.querySelector(":scope>.eph-cnrow");if(cn)b.insertAdjacentElement("beforebegin",cn);
    /* on the page the block sits in the Connection card: the card title stays a plain title, the edit strip belongs to the Credentials row */
    var sec=b.parentElement,hd=sec&&sec.querySelector(":scope>.epd-sech"),bm=hd&&hd.querySelector(".eph-bmode");if(bm&&!b.classList.contains("eph-nohd")){bm.remove();b.classList.add("eph-nohd")}})}catch(e){}}
var showCOE=show;show=function(){var r=showCOE.apply(this,arguments);credOnlyEdit();return r};setTimeout(credOnlyEdit,0);
/* 17.12 review: Groups in the facts strip stay on one line — as many groups as fit, then "and N more"; hovering it lists the rest */
function factsGroupsFit(){try{var r=rec();if(!r||!r.gr||!r.gr.length)return;var all=r.gr.slice();
  $$(".eph-facts.eph-fstrip>.eph-fact").forEach(function(f){var k=f.querySelector(":scope>.k");if(!k||k.textContent.trim()!=="Groups")return;f.classList.add("eph-fgrp1");
    var draw=function(n){var rest=all.slice(n);f.innerHTML='<span class="k">Groups</span><span class="eph-fgl">'+all.slice(0,n).map(function(g){return q(g)}).join(", ")+'</span>'+(rest.length?'<span class="eph-fmore" tabindex="0" data-more="'+q(rest.join("\n"))+'" aria-label="'+q(rest.join(", "))+'">and '+rest.length+' more</span>':'')};
    /* 23.12: fitted once per content and width — the strip used to be rewritten on every call, and every rewrite started a new settle */
    var key=all.join("\n")+"|"+f.clientWidth;if(f.__fit===key&&f.querySelector(":scope>.eph-fgl"))return;
    for(var n=all.length;n>=1;n--){draw(n);var gl=f.querySelector(".eph-fgl");if(gl.scrollWidth<=gl.clientWidth+1)break}f.__fit=all.join("\n")+"|"+f.clientWidth})}catch(e){}}
var showFGF=show;show=function(){var x=showFGF.apply(this,arguments);factsGroupsFit();setTimeout(factsGroupsFit,80);return x};setTimeout(factsGroupsFit,300);
(function(){var t=0;window.addEventListener("resize",function(){clearTimeout(t);t=setTimeout(factsGroupsFit,120)});
  document.addEventListener("mouseup",function(){setTimeout(factsGroupsFit,60)})})();

/* ===================== 17.12 — Add flows: Add new device, Add device profile, Import device, Add from IoT Hub =====================
   Built from the audit sheet "Devices — звірка флоу додавання з платформою" (rows marked "Будувати"). Copy and structure come from live
   thingsboard.cloud (17.12) and the repo: device-wizard-dialog, add-device-profile-dialog, import-dialog-csv, device-check-connectivity-dialog,
   tb-iot-hub-add-item-dialog + tb-device-install-dialog. The dialogs do not close on backdrop click or Esc (disableClose on the platform).
   Not built on purpose (undecided / "Пізніше" in the sheet): Overwrite activity time, creating a profile from the field, Cancel confirm,
   emulator pages, IoT Hub filter panel, Import device profile dialog, duplicate-name and file errors, the empty list state. */
var AW=null,AWNEW=null,AWHUB=null;
function awEsc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function awRand(n){var a="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",o="";for(var i=0;i<n;i++)o+=a[Math.floor(Math.random()*a.length)];return o}
function awNow(){var d=new Date(),p=function(x){return String(x).padStart(2,"0")};return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+" "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())}
/* A/B "Add result": what the server answers to Add / Import / IoT Hub provisioning */
if(!S.addresDef){S.addres="ok";S.addresDef=1}
PD_NEW.unshift("addres");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="addres"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="What the server answers when you press Add in the add flows (Add new device, Import device, Add from IoT Hub): the entity is created and the “Device created. Let&#39;s check connectivity!” dialog opens; created without that dialog (the user ticked “Do not show again”); or the error “Maximum allowed devices limit reached!”"><span class="k">Add result</span><span class="pd-segs">'+[["ok","Created"],["quiet","No dialog"],["limit","Device limit"]].map(function(o){return '<button data-pd="addres" data-val="'+o[0]+'" class="'+(S.addres===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
/* created rows: newest first, like the platform list sorted by Created time; kept in S.added so a reload keeps them */
function awAddRow(k,row,restore){var e=ENT[k];if(!e)return;E();if(e.__base)e.__base.unshift(row);if(e.rows!==e.__base)e.rows.unshift(row);if(S.ent===k)S.row=(S.row||0)+1;
  if(!restore){S.added=S.added||{};(S.added[k]=S.added[k]||[]).unshift(row)}}
(function(){var A=S.added||{},any=0;Object.keys(A).forEach(function(k){(A[k]||[]).slice().reverse().forEach(function(r){awAddRow(k,r,1);any=1})});if(any)setTimeout(show,0)})();
var dlgTokAW=dlgTok;dlgTok=function(r){return (r&&r.tok)||dlgTokAW(r)};
function awErrToast(t){$$(".ep-awerr").forEach(function(x){x.remove()});var x=document.createElement("div");x.className="ep-awerr";x.setAttribute("role","alert");
  x.innerHTML='<span>'+awEsc(t)+'</span><button type="button" data-awerrx>Close</button>';document.body.appendChild(x);x.querySelector("button").onclick=function(){x.remove()};setTimeout(function(){x.remove()},8000)}

/* ---- shell, stepper, fields ---- */
function awShell(o){dlgClose();var bd=document.createElement("div");bd.className="ep-dlg-bd ep-aw-bd";
  bd.innerHTML='<div class="ep-dlg ep-aw '+(o.cls||"")+'" role="dialog" aria-modal="true" aria-labelledby="epAwT" tabindex="-1"><div class="ep-dlg-head"><h2 id="epAwT">'+o.title+'</h2><span class="flex-1"></span>'+
    (o.help?'<button type="button" class="mdc-icon-button mat-mdc-icon-button ep-dlg-x" data-aw="help" title="Help" aria-label="Help">'+mi("help")+'</button>':'')+
    '<button type="button" class="mdc-icon-button mat-mdc-icon-button ep-dlg-x" data-aw="'+(o.x||"cancel")+'" title="Close" aria-label="Close"'+(o.xdis?" disabled":"")+'>'+mi("close")+'</button></div>'+
    '<div class="ep-aw-prog'+(o.loading?" on":"")+'"'+(o.loading?' role="progressbar" aria-label="Loading"':' aria-hidden="true"')+'><i></i></div>'+(o.top||"")+
    '<div class="ep-aw-body"><fieldset class="ep-awfs"'+(o.loading?" disabled":"")+'>'+o.body+'</fieldset></div>'+(o.foot?'<div class="ep-aw-foot">'+o.foot+'</div>':'')+'</div>';
  document.body.appendChild(bd)}
function awSteps(st,cur,o){o=o||{};return '<div class="ep-awst">'+st.map(function(s,i){var on=i===cur,done=!on&&(o.done?o.done(i):!!AW.seen[i]);
  return '<button type="button" class="st'+(on?" on":"")+(done?" done":"")+'" data-awstep="'+i+'"'+(on?' aria-current="step"':'')+(o.lock||AW.loading?" disabled":"")+'><span class="ic">'+(done?mi(o.icon||"check"):(i+1))+'</span><span class="lb">'+s[0]+(s[1]?'<small>Optional</small>':'')+'</span></button>'}).join("")+'</div>'}
function awB(t,k,v,dis,ic){return '<button type="button" class="mdc-button ep-awb '+v+'" data-aw="'+k+'"'+(dis?" disabled":"")+'>'+(ic?mi(ic):"")+'<span class="mdc-button__label">'+t+'</span></button>'}
function awFoot2(labels){var s=AW.step,last=labels.length-1,l=AW.loading;
  /* 17.12 review: one footer row — Back on the left; Cancel, Next and Add on the right */
  return '<div class="ep-aw-row">'+(s>0?awB("Back","back","str",l):"")+'<span class="flex-1"></span>'+awB("Cancel","cancel","txt",l)+(s<last?awB("Next: "+labels[s+1],"next","strp",l):"")+awB("Add","add","pri",l)+'</div>'}
function awLbl(l){return /\*$/.test(l)?l.replace(/\*$/,"")+'<b class="eph-req" aria-hidden="true">*</b>':l}
function awSub(key,hint){var er=AW.err[key];return '<div class="ep-awsub" id="awe-'+key+'">'+(er?'<span class="e" role="alert">'+er+'</span>':(hint?'<span class="h">'+hint+'</span>':''))+'</div>'}
function awF(key,label,o){o=o||{};var v=AW.f[key]==null?"":AW.f[key],er=AW.err[key],at=' data-awf="'+key+'" spellcheck="false" autocomplete="off" aria-describedby="awe-'+key+'"'+(er?' aria-invalid="true"':'')+(/\*$/.test(label)?' aria-required="true"':'');
  return '<div class="ep-awf'+(er?" err":"")+(v===""?" empty":"")+(o.cls?" "+o.cls:"")+'" data-awfw="'+key+'" data-hint="'+q(awEsc(o.hint||""))+'"><label class="ep-ofield'+(o.area?" area":"")+'"><span class="l">'+awLbl(label)+'</span>'+
    (o.area?'<textarea rows="'+(o.rows||1)+'"'+at+' placeholder="'+label.replace(/\*$/,"")+'">'+awEsc(v)+'</textarea>':'<input'+at+' placeholder="'+label.replace(/\*$/,"")+'" value="'+awEsc(v)+'"'+(o.type?' type="'+o.type+'"':'')+(o.ro?" readonly":"")+'>')+(o.suffix||'')+'</label>'+awSub(key,o.hint)+'</div>'}
function awSel(key,label,opts,o){o=o||{};var cur=AW.f[key];return '<div class="ep-awf'+(o.cls?" "+o.cls:"")+'"><label class="ep-ofield ep-gsel">'+(o.nolabel?'':'<span class="l">'+awLbl(label)+'</span>')+'<select data-aws="'+key+'"'+(o.nolabel?' aria-label="'+label+'"':'')+(/\*$/.test(label)?' aria-required="true"':'')+'>'+
  opts.map(function(x){var v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;return '<option value="'+awEsc(v)+'"'+(v===cur?" selected":"")+'>'+(t===""?"—":awEsc(t))+'</option>'}).join("")+'</select></label><div class="ep-awsub">'+(o.hint?'<span class="h">'+o.hint+'</span>':'')+'</div></div>'}
function awCb(key,label,hint){return '<label class="ep-awcb"><input type="checkbox" data-awc="'+key+'"'+(AW.f[key]?" checked":"")+'><span>'+label+(hint?'<small>'+hint+'</small>':'')+'</span></label>'}
function awIc(k,key,icon,title,cls){return '<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-ic ep-awic '+(cls||"")+'" data-aw="'+k+'" data-awk="'+key+'" title="'+title+'" aria-label="'+title+'">'+mi(icon)+'</button>'}
function awGenCopy(key,gen,copy){return awIc("gen",key,"autorenew",gen,"if-empty")+awIc("copy",key,"content_copy",copy,"if-val")}
/* the prototype's own switcher (tb-toggle-header, as in Details › Credentials and Check connectivity), not a separate segmented control */
/* 21.12 review: a choice of a few options with a short explanation is a row of cards (icon, title, description; the chosen one has a
   teal frame and a check) — as the Template cards of the Episodes prototype. Used for Credentials type in Add new device. */
function awCards(key,opts,lab){return '<div class="ep-ocards" role="radiogroup"'+(lab?' aria-labelledby="'+lab+'"':'')+'>'+opts.map(function(o){var on=AW.f[key]===o[0];return '<button type="button" role="radio" aria-checked="'+on+'" class="ep-ocard'+(on?" on":"")+'" data-awset="'+key+'|'+o[0]+'">'+
  mi(o[2])+(on?'<span class="ck">'+mi("check_circle")+'</span>':'')+'<b>'+o[1]+'</b><span class="d">'+o[3]+'</span></button>'}).join("")+'</div>'}
function awTgl(key,opts){return '<div class="tb-toggle-header ep-credtg ep-awtg2" data-seg role="tablist">'+opts.map(function(o){return '<button type="button" role="tab" aria-selected="'+(AW.f[key]===o[0])+'" class="tb-toggle'+(AW.f[key]===o[0]?" checked":"")+'" data-awset="'+key+'|'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'}
var AWMSG={name:["Name is required.","Name should be less than 256"],label:["","Label should be less than 256"],token:["Access token is required.","Access token length must be from 1 to 32 characters."],pem:["Certificate is required."],ep:["Endpoint Client Name is required."],
  pkey:["Provision device key is required."],psecret:["Provision device secret is required."],xpem:["Certificate is required."],tele:["Telemetry topic filter is required."],attrp:["Attributes publish topic filter is required."],attrs:["Attributes subscribe topic is required"],
  snmpto:["Timeout is required."],snmpre:["Retries is required."],snmpfq:["Querying frequency is required."],snmpkey:["Data key is required."],snmpoid:["OID is required."]};
var AWMAX={name:255,label:255,token:32};
function awMsg(key){var m=AWMSG[key];if(!m)return "";var v=String(AW.f[key]==null?"":AW.f[key]);if(m[0]&&!v.trim())return m[0];if(AWMAX[key]&&v.length>AWMAX[key])return m[1];return ""}
function awPaint(key){var w=$('.ep-aw [data-awfw="'+key+'"]');if(!w)return;var er=AW.err[key],s=w.querySelector(".ep-awsub"),i=w.querySelector("[data-awf]"),h=w.getAttribute("data-hint");w.classList.toggle("err",!!er);
  if(i){if(er)i.setAttribute("aria-invalid","true");else i.removeAttribute("aria-invalid")}if(s)s.innerHTML=er?'<span class="e" role="alert">'+er+'</span>':(h?'<span class="h">'+h+'</span>':'')}
function awCheckKeys(keys){var ok=true;keys.forEach(function(k){var m=awMsg(k);if(m){AW.err[k]=m;ok=false}else delete AW.err[k]});return ok}
function awClose(){AW=null;AWHUB=null;dlgClose()}
function awSelOf(a){if(!a||!a.closest||!a.closest(".ep-aw"))return "";var at=["data-awf","data-aws","data-awset","data-awstep","data-awcol","data-awcolk","data-awhub","data-awpage"];for(var i=0;i<at.length;i++)if(a.hasAttribute(at[i]))return "["+at[i]+'="'+a.getAttribute(at[i]).replace(/"/g,'\\"')+'"]';
  if(a.hasAttribute("data-awgrp"))return "[data-awgrp]";if(a.hasAttribute("data-aw"))return '[data-aw="'+a.getAttribute("data-aw")+'"]'+(a.hasAttribute("data-awk")?'[data-awk="'+a.getAttribute("data-awk")+'"]':"");var c=a.closest("[data-awc]");return c?'[data-awc="'+c.getAttribute("data-awc")+'"] button':""}
function awRender(){if(!AW)return;var sc=$(".ep-aw-body"),st=sc?sc.scrollTop:0,k=AW.kind+"|"+AW.step,same=sc&&AW._k===k,prev=same?awSelOf(document.activeElement):"";({dev:awDev,prof:awProf,imp:awImp,hub:awHub,conn:awConn})[AW.kind]();AW._k=k;
  var ek=Object.keys(AW.err||{})[0];if(!AW.focus&&ek&&AW.errFocus){AW.focus='[data-awf="'+ek+'"]'}AW.errFocus=0;
  var nb=$(".ep-aw-body");if(nb&&same)nb.scrollTop=st;var el=AW.focus&&$(".ep-aw "+AW.focus);AW.focus=null;if(!el&&prev)el=$(".ep-aw "+prev);if(el&&el.disabled)el=null;if(!el&&same)el=$(".ep-aw");
  if(!el&&!same)el=$(".ep-aw .ep-aw-body input:not([disabled]):not([type=checkbox]):not([readonly]),.ep-aw .ep-aw-body select,.ep-aw .ep-aw-body textarea")||$(".ep-aw .ep-aw-body .ep-awb:not([disabled])")||$(".ep-aw .ep-aw-foot .ep-awb.pri:not([disabled]),.ep-aw .ep-aw-foot .ep-awb.strp:not([disabled])")||$(".ep-aw");
  if(el){try{el.focus({preventScroll:same});if(el.setSelectionRange&&el.type!=="checkbox"){var n=el.value.length;el.setSelectionRange(n,n)}}catch(e){}}}

/* ---- Add new device (device-wizard-dialog) ---- */
function awProfList(){var e=ENT.deviceProfile;return e.__base||e.rows}
function awProfOf(n){return awProfList().filter(function(r){return r.n===n})[0]}
function awIsLw(){var p=awProfOf(AW.f.profile);return !!p&&p.tt==="LWM2M"}
function awDevOpen(){var def=awProfList().filter(function(r){return r.def})[0],own=(typeof OWN==="function"&&OWN())||"";
  AW={kind:"dev",step:0,seen:{},err:{},loading:0,f:{name:"",label:"",profile:def?def.n:"default",gw:false,owner:own||"Tenant",groups:S.grp?[S.grp]:[],desc:"",cred:"token",token:awRand(20),pem:"",cid:"",user:"",pass:"",ep:"",lwmode:"No Security"}};awRender()}
function awDevKeys(step){var f=AW.f;if(step===0)return ["name","label"];if(step===1)return [];if(awIsLw())return ["ep"];return f.cred==="token"?["token"]:f.cred==="x509"?["pem"]:[]}
function awDevCheck(step){var ok=awCheckKeys(awDevKeys(step));if(step===2&&!awIsLw()&&AW.f.cred==="mqtt"){if(!AW.f.cid.trim()&&!AW.f.user.trim()){AW.err.mqtt=1;ok=false}else delete AW.err.mqtt}return ok}
function awChips(){var f=AW.f,opts=gList(f.owner==="Tenant"?"":f.owner).map(function(g){return g[0]}).filter(function(g){return f.groups.indexOf(g)<0});
  return '<div class="ep-awf"><label class="ep-ofield ep-chips"><span class="l">Groups</span><span class="cs">'+f.groups.map(function(g,i){return '<span class="ep-chip" title="'+awEsc(g)+'"><span class="tx">'+awEsc(g)+'</span><button type="button" class="ep-awchx" data-awchip="'+i+'" aria-label="Remove '+awEsc(g)+'">'+mi("close")+'</button></span>'}).join("")+
    '<input data-awgrp placeholder="Entity group list" autocomplete="off" aria-label="Groups" role="combobox" aria-haspopup="listbox">'+mi("arrow_drop_down")+'</span></label><datalist id="epAwGrp">'+opts.slice(0,60).map(function(g){return '<option value="'+awEsc(g)+'">'}).join("")+'</datalist><div class="ep-awsub"></div></div>'}
function awDev(){var f=AW.f,lw=awIsLw(),h="";
  if(AW.step===0)h=awF("name","Name*")+awSel("profile","Device profile*",awProfList().map(function(r){return r.n}))+awF("label","Label")+awF("desc","Description",{area:1})+
    '<div class="ep-awgw"><div class="ep-awtrow"><span class="l" id="awGwL">Gateway</span>'+'<label class="ep-awcb ep-awcb-in"><input type="checkbox" data-awc="gw" aria-labelledby="awGwL"'+(f.gw?" checked":"")+'><span class="ep-awgw-t">This device is a gateway</span></label>'+'</div>'+gwExplainH()+'</div>';
  /* 22.12: Owner and groups is its own step after Device details */
  else if(AW.step===1)h=awSel("owner","Owner*",["Tenant"].concat(gCustList()))+awChips();
  else if(lw)h='<div class="ep-awgt">Client Security Config</div>'+awF("ep","Endpoint Client Name*")+awSel("lwmode","Security config mode",["No Security"]);
  else{h='<div class="ep-awtrow ep-awtrow-cards"><span class="l" id="awCredL">Credentials type</span>'+awCards("cred",[["token","Access token","key","One secret string. Works with MQTT, HTTP and CoAP"],["x509","X.509","verified_user","A certificate in PEM format. MQTT and CoAP, not HTTP"],["mqtt","MQTT Basic","password","Client ID, user name and password. MQTT only"]],"awCredL")+'</div>';
    if(f.cred==="token")h+=awF("token","Access token*",{suffix:awGenCopy("token","Generate","Copy access token")});
    if(f.cred==="x509")h+=awF("pem","Certificate in PEM format*",{area:1,rows:15});
    if(f.cred==="mqtt")h+=awF("cid","Client ID",{suffix:awGenCopy("cid","Generate Client ID","Copy Client ID")})+awF("user","User Name",{suffix:awGenCopy("user","Generate User name","Copy User Name")})+
      awF("pass","Password",{type:AW.showPass?"text":"password",suffix:awIc("showpass","pass",AW.showPass?"visibility_off":"visibility",AW.showPass?"Hide password":"Show password")+awIc("gen","pass","autorenew","Generate Password","if-empty")})+
      '<div class="ep-awnote'+(AW.err.mqtt?" err":"")+'"'+(AW.err.mqtt?' role="alert"':'')+'>Client ID and/or User Name are necessary</div>'}
  var L=["Device details","Owner and groups","Credentials"];
  awShell({title:"Add new device",cls:"ep-aw-dev",help:1,loading:AW.loading,top:awSteps([[L[0]],[L[1],1],[L[2],!lw]],AW.step),body:h,foot:awFoot2(L)})}
function awDevAdd(){if(!awDevCheck(0)){AW.step=0;AW.errFocus=1;awRender();return}if(!awDevCheck(2)){AW.seen[0]=1;AW.seen[1]=1;AW.step=2;AW.errFocus=1;if(AW.err.mqtt)AW.focus='[data-awf="cid"]';awRender();return}
  AW.loading=1;awRender();setTimeout(function(){if(!AW||AW.kind!=="dev")return;AW.loading=0;
    if(S.addres==="limit"){AW.step=0;AW.focus='[data-awf="name"]';awRender();awErrToast("Maximum allowed devices limit reached!");return}
    var f=AW.f,row={n:f.name.trim(),p:f.profile,c:awNow(),st:0,gr:f.groups.slice(),gw:f.gw?1:0};if(f.label.trim())row.lbl=f.label.trim();if(f.desc.trim())row.desc=f.desc.trim();if(f.owner!=="Tenant")row.cust=f.owner;
    if((AW.seen[2]||AW.step===2)&&!awIsLw()&&f.cred==="token")row.tok=f.token.trim();
    awAddRow("device",row);awClose();save();show();if(S.addres!=="quiet"){AWNEW=row;dlgConn(row)}},900)}
/* after create: the platform opens Check connectivity titled "Device created. Let's check connectivity!" with a "Do not show again" slide toggle */
var dlgConnAW=dlgConn;dlgConn=function(r){var n=AWNEW;dlgConnAW(n||r);if(!n)return;var d=$(".ep-dlg-conn");if(!d)return;var h=d.querySelector(".ep-dlg-head h2");if(h)h.textContent="Device created. Let's check connectivity!";
  d.setAttribute("aria-label","Device created. Let's check connectivity!");var f=d.querySelector(".ep-dlg-foot");if(f&&!f.querySelector(".ep-awdns"))f.insertAdjacentHTML("afterbegin",'<span class="ep-awdns">'+epSwitch(S.addres==="quiet",'data-awdns',"Do not show again")+'</span>')};
var dlgAiAW=dlgAi;dlgAi=function(r){return dlgAiAW(AWNEW||r)};
var dlgCloseAW=dlgClose;dlgClose=function(){var r=dlgCloseAW.apply(this,arguments);if(AWNEW)setTimeout(function(){if(!$(".ep-dlg-bd"))AWNEW=null},0);return r};
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-awdns]");if(!t)return;ev.stopPropagation();ev.preventDefault();var on=S.addres!=="quiet";S.addres=on?"quiet":"ok";save();
  var b=t.querySelector(".mdc-switch");if(b){b.classList.toggle("mdc-switch--selected",on);b.classList.toggle("mdc-switch--checked",on);b.classList.toggle("mdc-switch--unselected",!on);b.setAttribute("aria-checked",on?"true":"false")}
  $$('#pd [data-pd="addres"]').forEach(function(x){x.classList.toggle("on",x.getAttribute("data-val")===S.addres)})},true);

/* ---- Add device profile (add-device-profile-dialog): 3 steps, the last two optional ---- */
var AWTT=[["DEFAULT","Default","Supports basic MQTT, HTTP and CoAP transport"],["MQTT","MQTT","Enables advanced MQTT transport settings"],["COAP","CoAP","Enables advanced CoAP transport settings"],["LWM2M","LWM2M","LWM2M transport type"],["SNMP","SNMP","Specify SNMP transport configuration"]];
function awProfOpen(){AW={kind:"prof",step:0,seen:{},err:{},loading:0,f:{name:"",rc:"",dash:"",queue:"",edgerc:"",desc:"",tt:"DEFAULT",spark:false,tele:"v1/devices/me/telemetry",attrp:"v1/devices/me/attributes",attrs:"v1/devices/me/attributes",mqttpl:"JSON",puback:false,
  coapt:"Default",coappl:"JSON",psm:"Discontinuous Reception (DRX)",snmpto:"500",snmpre:"0",snmpsc:"Client attributes (SNMP GET)",snmpfq:"5000",snmpdt:"String",snmpkey:"",snmpoid:"",lwinit:false,lwobs:"Single",
  strat:"Disabled",pkey:awRand(20),psecret:awRand(20),xnew:false,xpem:"",xcn:"(.*)"}};awRender()}
function awProfKeys(step){var f=AW.f;if(step===0)return ["name"];if(step===1)return f.tt==="MQTT"?["tele","attrp","attrs"]:f.tt==="SNMP"?["snmpto","snmpre","snmpfq","snmpkey","snmpoid"]:[];return f.strat==="Disabled"?[]:f.strat==="X509 Certificates Chain"?["xpem"]:["pkey","psecret"]}
function awProf(){var f=AW.f,h="",L=["Device profile details","Transport configuration","Device provisioning"];
  if(AW.step===0)h=awF("name","Name*")+awSel("rc","Default rule chain",["","Root Rule Chain"])+awSel("dash","Mobile dashboard",[""],{hint:"Used by mobile application as a device details dashboard"})+awSel("queue","Queue",["","Main","HighPriority","SequentialByOriginator"])+
    awSel("edgerc","Default edge rule chain",["","Edge Root Rule Chain"],{hint:"Used on edge as rule chain to process incoming data for devices of this device profile"})+
    '<div class="ep-awimg ep-awtrow"><span class="l">Device profile image</span><div class="r"><span class="eph-pimg">'+mi("image")+'<span>No image selected</span></span>'+awB("Browse from gallery","pimg","txtp",0,"photo_library")+awB("Set link","pimg","txtp",0,"link")+'</div></div>'+awF("desc","Description",{area:1});
  else if(AW.step===1){var tt=AWTT.filter(function(x){return x[0]===f.tt})[0];h=awSel("tt","Transport type*",AWTT.map(function(x){return [x[0],x[1]]}),{hint:tt[2]});
    if(f.tt==="MQTT")h+=awCb("spark","MQTT Sparkplug B Edge of Network (EoN) node.")+'<div class="ep-awpanel"><div class="ep-awpanel-t">MQTT device topic filters</div>'+awF("tele","Telemetry topic filter*")+awF("attrp","Attributes publish topic filter*")+awF("attrs","Attributes subscribe topic filter*")+
      '<div class="ep-awnote">Single <code>[+]</code> and multi-level <code>[#]</code> wildcards supported.<br><code>[+]</code> is suitable for any topic filter level. Ex.: <b>v1/devices/+/telemetry</b> or <b>+/devices/+/attributes</b>.<br><code>[#]</code> can replace the topic filter itself and must be the last symbol of the topic. Ex.: <b>#</b> or <b>v1/devices/me/#</b>.</div></div>'+
      awSel("mqttpl","MQTT device payload",["JSON"])+
      awCb("puback","Send PUBACK on PUBLISH message validation failure","By default, the platform will close the MQTT session on message validation failure. When enabled, the platform will send publish acknowledgment instead of closing the session.");
    if(f.tt==="COAP")h+=awSel("coapt","CoAP device type*",["Default","Efento NB-IoT"])+(f.coapt==="Default"?awSel("coappl","CoAP device payload",["JSON","Protobuf"]):"")+awSel("psm","Power Saving Mode",["Power Saving Mode (PSM)","Discontinuous Reception (DRX)","Extended Discontinuous Reception (eDRX)"]);
    if(f.tt==="SNMP")h+='<div class="ep-awrow2">'+awF("snmpto","Timeout, ms*",{type:"number"})+awF("snmpre","Retries*",{type:"number"})+'</div><div class="ep-awpanel"><div class="ep-awpanel-t">Communication configs</div><div class="ep-awrow2">'+
      awSel("snmpsc","Scope*",["Telemetry (SNMP GET)","Client attributes (SNMP GET)","Shared attributes (SNMP SET)","To-device RPC request (SNMP GET/SET)","From-device RPC request (SNMP TRAP)"])+awF("snmpfq","Querying frequency, ms*",{type:"number"})+'</div>'+
      '<div class="ep-awrow3">'+awSel("snmpdt","Data type*",["String","Integer","Boolean","Double","JSON"])+awF("snmpkey","Data key*")+awF("snmpoid","OID*")+'</div><div class="ep-awbtns">'+awB("Add mapping","proto","strp")+'</div></div><div class="ep-awbtns">'+awB("Add communication config","proto","strp")+'</div>';
    if(f.tt==="LWM2M")h+='<div class="ep-ostabs ep-awtabs" role="tablist">'+["LWM2M Model","Bootstrap","Other settings","JSON Config Profile Device"].map(function(t,i){return '<button type="button" role="tab" aria-selected="'+(i===0)+'" class="'+(i?"":"on")+'" data-aw="'+(i?"lwtab":"noop")+'">'+t+'</button>'}).join("")+'</div>'+
      '<div class="ep-awf"><label class="ep-ofield ep-chips"><span class="l">Object list</span><span class="cs"><input placeholder="No objects selected." aria-label="Object list" data-awnoop></span></label><div class="ep-awsub"></div></div>'+
      awCb("lwinit","Initialize attributes and telemetry using Observe strategy")+awSel("lwobs","Observe strategy",["Single"])}
  else{h=awSel("strat","Provision strategy*",["Disabled","Allow to create new devices","Check for pre-provisioned devices","X509 Certificates Chain"]);
    if(f.strat==="Allow to create new devices"||f.strat==="Check for pre-provisioned devices")h+=awF("pkey","Provision device key*",{suffix:awIc("copy","pkey","content_copy","Copy provision key")})+awF("psecret","Provision device secret*",{suffix:awIc("copy","psecret","content_copy","Copy provision secret")});
    if(f.strat==="X509 Certificates Chain")h+='<div class="ep-awnote">X.509 certificates strategy is used to provision devices by client certificates in two-way TLS communication. <a href="#" data-aw="proto">More</a></div>'+
      awCb("xnew","Create new devices","If selected new devices will be created and client certificate will be used as device credentials.")+awF("xpem","Certificate in PEM format*",{area:1,rows:6})+awF("xcn","CN Regular Expression variable*",{hint:"Required to fetch device name from device&#39;s X509 certificate&#39;s common name."})}
  awShell({title:"Add device profile",cls:"ep-aw-prof",help:1,loading:AW.loading,top:awSteps([[L[0]],[L[1],1],[L[2],1]],AW.step),body:h,foot:awFoot2(L)})}
function awProfAdd(){for(var s=0;s<3;s++)if(!awCheckKeys(awProfKeys(s))){if(s!==AW.step)AW.seen[AW.step]=1;AW.step=s;AW.errFocus=1;awRender();return}
  AW.loading=1;awRender();setTimeout(function(){if(!AW||AW.kind!=="prof")return;var f=AW.f,row={n:f.name.trim(),pt:"Default",tt:AWTT.filter(function(x){return x[0]===f.tt})[0][1],c:awNow(),def:0};if(f.desc.trim())row.desc=f.desc.trim();
    awAddRow("deviceProfile",row);awClose();save();show()},900)}

/* ---- Import device (import-dialog-csv): vertical stepper, 5 steps. The prototype "uploads" a sample file ---- */
var AWCSV={name:"devices.csv",head:["name","type","label","serialNumber","firmwareVersion"],rows:[["Thermostat T-201","Smart Thermostats","Office 201","SN-000201","2.1.0"],["Thermostat T-202","Smart Thermostats","Office 202","SN-000202","2.1.0"],["Thermostat T-203","Smart Thermostats","Office 203","SN-000203","2.0.4"]]};
var AWCOLT=["Name","Type","Label","Description","Shared attribute","Server attribute","Time series","Is Gateway","Access token","X.509","MQTT client ID","MQTT user name","MQTT password","SNMP host","SNMP port","SNMP version (v1, v2c or v3)","SNMP community string"];
function awImpOpen(){AW={kind:"imp",step:0,seen:{},err:{},loading:0,f:{file:"",delim:",",isHeader:true,isUpdate:true,cols:AWCSV.head.map(function(h,i){return {t:["Name","Type","Label"][i]||"Server attribute",k:h}})},res:null};awRender()}
function awImpRun(){var e=ENT.device,base=e.__base||e.rows,cols=AW.f.cols,ix=function(t){for(var i=0;i<cols.length;i++)if(cols[i].t===t)return i;return -1},ni=ix("Name"),ti=ix("Type"),li=ix("Label"),res={created:0,updated:0,errors:0,list:[]};
  AWCSV.rows.forEach(function(r){var n=r[ni<0?0:ni],ex=base.filter(function(x){return x.n===n})[0];if(ex){if(AW.f.isUpdate)res.updated++;return}
    if(S.addres==="limit"){res.errors++;res.list.push("Maximum allowed devices limit reached!");return}
    var row={n:n,p:ti>=0&&awProfOf(r[ti])?r[ti]:"default",c:awNow(),st:0,gr:S.grp?[S.grp]:[],gw:0};if(li>=0)row.lbl=r[li];awAddRow("device",row);res.created++});
  AW.res=res;save()}
function awImp(){var s=AW.step,f=AW.f,L=["Select a file","Import configuration","Select columns type","Creating new entities","Done"],c="";
  if(s===0)c='<div class="ep-awfile'+(f.file?" has":"")+'"><div class="t"><span>Device file<b class="eph-req" aria-hidden="true">*</b></span>'+(f.file?awIc("fileclear","file","close","Clear"):"")+'</div><div class="drop" data-aw="file" title="Prototype: picks the sample file devices.csv">'+
      (f.file?'<span class="fname">'+mi("insert_drive_file")+f.file+'</span>':'<span>Drag and drop a CSV file or</span>'+awB("Browse file","file","txtp"))+'</div><div class="fn">'+(f.file?f.file:"No file selected")+'</div></div>'+
      '<div class="ep-awvb"><span class="flex-1"></span>'+awB("Cancel","cancel","txt")+awB("Continue","next","pri",!f.file)+'</div>';
  if(s===1)c=awSel("delim","CSV delimiter*",[[",",","],[";",";"],["|","|"],["\t","Tab"]])+'<div class="ep-awcbs">'+awCb("isHeader","First line contains column names")+awCb("isUpdate","Update attributes/telemetry")+'</div>'+
      '<div class="ep-awvb">'+awB("Back","back","txt")+'<span class="flex-1"></span>'+awB("Cancel","cancel","txt")+awB("Continue","next","pri")+'</div>';
  if(s===2){var ex=f.isHeader?AWCSV.rows[0]:AWCSV.head;c='<div class="ep-awtblw"><table class="ep-awtbl"><thead><tr><th></th><th>Example value data</th><th>Column type</th><th>Attribute/telemetry key</th></tr></thead><tbody>'+f.cols.map(function(col,i){var key=/attribute|Time series/.test(col.t);
      return '<tr><td>'+(i+1)+'</td><td>'+awEsc(ex[i])+'</td><td><select data-awcol="'+i+'" aria-label="Column type, column '+(i+1)+'">'+AWCOLT.map(function(t){return '<option'+(t===col.t?" selected":"")+'>'+t+'</option>'}).join("")+'</select></td><td>'+(key?'<input data-awcolk="'+i+'" value="'+awEsc(col.k)+'" aria-label="Attribute/telemetry key, column '+(i+1)+'">':'')+'</td></tr>'}).join("")+'</tbody></table></div>'+
      '<div class="ep-awvb">'+awB("Back","back","txt")+'<span class="flex-1"></span>'+awB("Cancel","cancel","txt")+awB("Continue","next","pri")+'</div>'}
  if(s===3)c='<div class="ep-aw-prog on inl" role="progressbar" aria-label="Creating new entities"><i></i></div>';
  if(s===4){var r=AW.res||{};c='<div class="ep-awres">'+(r.created?'<p>'+r.created+' new entities were successfully created.</p>':'')+(r.updated?'<p>'+r.updated+' entities were successfully updated.</p>':'')+(r.errors?'<p>There was an error creating '+r.errors+' entities.</p>':'')+
      (r.list&&r.list.length?'<details class="ep-awdet"><summary>Details</summary><pre>'+r.list.map(awEsc).join("\n")+'</pre></details>':'')+'</div><div class="ep-awvb"><span class="flex-1"></span>'+awB("OK","ok","pri")+'</div>'}
  var body='<div class="ep-awv">'+L.map(function(l,i){var on=i===s,done=i<s;return '<div class="vs'+(on?" on":"")+(done?" done":"")+'"'+(on?' aria-current="step"':'')+'><div class="vh"><span class="ic">'+(done?mi("edit"):(i+1))+'</span><span class="lb">'+l+'</span></div><div class="vc">'+(on?c:"")+'</div></div>'}).join("")+'</div>';
  awShell({title:"Import device",cls:"ep-aw-imp",help:1,xdis:s===3,body:body})}
function awImpNext(){var s=AW.step;if(s===0&&!AW.f.file)return;if(s<2){AW.step=s+1;awRender();return}
  AW.step=3;awRender();setTimeout(function(){if(!AW||AW.kind!=="imp")return;awImpRun();AW.step=4;awRender();show()},1300)}

/* ---- Add from IoT Hub: catalog (tb-iot-hub-add-item-dialog) + connect wizard (tb-device-install-dialog). First 5 pages of the live catalog, 17.12 ---- */
var AWHUBI=("Raspberry Pi 4|ThingsBoard|890;reComputer R1100|Seeed Studio|514;AM308 Lorawan 9-IN-1 IAQ Sensor|Milesight|509;CO2 Display Lite Temperature and Humidity Sensor|MClimate|470;ESP32 Dev Kit V4|Espressif|460;EG8200 Gateway|IoT Router|460;KNX IP Multi IO 580|Weinzierl Engineering|459;UG56 LoRaWAN® Gateway|Milesight|449;AgroSense Air Temperature and Humidity Sensor|Makerfabs|430;ODYSSEY STM32MP157C|Seeed Studio|427;Badge Tracker|Lansitec|426;Carbonless CO2 Temperature and Humidity Sensor|NanoSensorics|422;"+
  "Smartico WM-LR|Smartico|409;WS202 PIR & Light LoRaWAN® Sensor|Milesight|408;Syrus 4G IoT Telematics Gateway|Digital Communications Technologies|404;ORB-C1-G|Senquip|387;VIBit-BP|MachineAstro|385;RTU-X|Nettra|384;Teltonika RUT955|Teltonika Networks|379;Smartico L2-LR|Smartico|378;Wemos Lolin ESP32 OLED|ThingsBoard|369;Orange Pi 4|ThingsBoard|359;ioButton Panic button|ioThings|358;ioTracker Multi-sensor Tracker|ioThings|354;"+
  "Indoor Bluetooth Gateway|Lansitec|354;NodeMCU V2|ThingsBoard|345;RN-320 BTH LoRaWAN Temperature and Humidity sensor|Radionode|344;NVIDIA Jetson Nano Developer Kit|ThingsBoard|342;COMFORT v2 LoRaWAN® Leak Detection Sensor|TEKTELIC|335;DRN 500|Digicom|328;Wireless open/close logger|Efento|326;ASUS Tinker Board S|ThingsBoard|317;ADAM-6717|ThingsBoard|313;EM400-UDL Ultrasonic Distance LoRaWAN® Sensor|Milesight|312;Solar Bluetooth Gateway|Lansitec|311;EM500-PT100 Platinum Temperature LoRaWAN® Sensor|Milesight|310;"+
  "Cat-1 Solar Bluetooth Gateway|Lansitec|309;CT303 Smart Current Transformer LoRaWAN® Sensor|Milesight|306;LRS20100 LoRaWAN Temperature and Humidity Sensor|Arwin Technology Limited|300;Sensy32|Sensy32|299;Raspberry Pi 3 Model B+|ThingsBoard|298;EM500-CO2 Carbon Dioxide LoRaWAN® Sensor|Milesight|287;WT201 LoRaWAN® Smart Thermostat|Milesight|286;WS201 Smart Fill Level Monitoring LoRaWAN® Sensor|Milesight|283;WT401 Wireless Smart LoRaWAN® Thermostat|Milesight|282;Valve Positioning Sensor|Lansitec|282;Raspberry Pi Zero W|ThingsBoard|279;Container Tracker|Lansitec|275;"+
  "AM103 3-in-1 IAQ LoRaWAN® Sensor|Milesight|274;monoZero BG96 V2|monoZ|270;VS330 Bathroom Occupancy LoRaWAN® Sensor|Milesight|269;Cat-1 Compact Bluetooth Gateway|Lansitec|269;AmpSense Smart current Sensor|NanoSensorics|268;Temco T3E-6CT|Temco Controls|268;TS201 Temperature LoRaWAN® Sensor|Milesight|265;WS558 LoRaWAN® Smart Light Controller|Milesight|261;UWB Anchor|Lansitec|258;ACE MQTT 4G GPS Gateway|ACE Automation|257;Macro Bluetooth Gateway|Lansitec|256;NodeMCU V3|ThingsBoard|255").split(";").map(function(x,i){var p=x.split("|");return {n:p[0],v:p[1],i:+p[2],o:i}});
var AWHUBTOTAL=212;
function awHubIcon(n){return /gateway|router|RUT|RTU/i.test(n)?"router":/tracker|anchor|badge/i.test(n)?"location_on":/sensor|logger|thermostat|IAQ|CO2|PIR/i.test(n)?"sensors":/button/i.test(n)?"radio_button_checked":"developer_board"}
function awHubOpen(){AW={kind:"hub",step:0,seen:{},err:{},loading:0,f:{q:"",sort:"Most relevant",page:1}};awRender()}
function awHubList(){var f=AW.f,s=f.q.trim().toLowerCase(),L=AWHUBI.filter(function(x){return !s||(x.n+" "+x.v).toLowerCase().indexOf(s)>=0});
  if(f.sort==="Most installed")L.sort(function(a,b){return b.i-a.i||a.o-b.o});if(f.sort==="Name (A-Z)")L.sort(function(a,b){return a.n.localeCompare(b.n)});return L}
function awHubGrid(){var f=AW.f,L=awHubList(),pages=Math.max(1,Math.ceil(L.length/12));if(f.page>pages)f.page=1;var pg=L.slice((f.page-1)*12,f.page*12),total=f.q.trim()?L.length:AWHUBTOTAL;
  return '<div class="ep-hub-meta"><span class="n" aria-live="polite">'+total+' results</span><span class="flex-1"></span>'+awB("Filter","hubfilter","strp",0,"filter_list")+'</div>'+
    (pg.length?'<div class="ep-hub-grid">'+pg.map(function(x){return '<div class="ep-hub-card"><div class="pv">'+mi(awHubIcon(x.n))+'</div><div class="bd"><h3 title="'+awEsc(x.n)+'">'+awEsc(x.n)+'</h3><div class="ft">'+mi("verified")+'<span class="cr">'+awEsc(x.v)+'</span><span class="dot">·</span><span class="stt">'+mi("download")+x.i+'</span><span class="flex-1"></span><button type="button" class="ep-hub-add" data-awhub="'+x.o+'" aria-label="Add '+awEsc(x.n)+'">Add</button></div></div></div>'}).join("")+'</div>'+
      '<div class="ep-hub-pag"><div class="pg"><button type="button" class="mdc-icon-button mat-mdc-icon-button" data-awpage="'+(f.page-1)+'" aria-label="Previous page"'+(f.page<=1?" disabled":"")+'>'+mi("chevron_left")+'</button>'+
      Array.apply(null,Array(pages)).map(function(_,i){return '<button type="button" class="pb'+(i+1===f.page?" active":"")+'" data-awpage="'+(i+1)+'"'+(i+1===f.page?' aria-current="page"':'')+'>'+(i+1)+'</button>'}).join("")+
      '<button type="button" class="mdc-icon-button mat-mdc-icon-button" data-awpage="'+(f.page+1)+'" aria-label="Next page"'+(f.page>=pages?" disabled":"")+'>'+mi("chevron_right")+'</button></div><span class="flex-1"></span><div class="sz"><span>Items per page:</span><b>12</b>'+mi("arrow_drop_down")+'</div></div>'
    :'<div class="ep-hub-empty">'+mi("search_off")+'<b>No results found for &#39;'+awEsc(f.q.trim())+'&#39;</b><span>Try adjusting your search</span></div>')}
function awHub(){var f=AW.f;awShell({title:"Add Device from IoT Hub",cls:"ep-aw-hub",x:"close",
  body:'<div class="ep-hub-bar"><label class="ep-hub-search"><input data-awf="q" value="'+awEsc(f.q)+'" placeholder="Search devices..." aria-label="Search devices" autocomplete="off">'+mi("search")+'</label><label class="ep-hub-sort"><select data-aws="sort" aria-label="Sort by">'+["Most relevant","Most installed","Newest","Name (A-Z)"].map(function(o){return '<option'+(o===f.sort?" selected":"")+'>'+o+'</option>'}).join("")+'</select></label></div><div id="epHubGrid">'+awHubGrid()+'</div>',
  foot:'<div class="ep-aw-row"><span class="flex-1"></span>'+awB("Close","close","txt")+'</div>'})}
/* connect wizard — content captured for Raspberry Pi 4 only */
var AWPI={pre:[["Raspberry Pi 4","with Debian or Ubuntu installed"],["Network connection","(Ethernet or Wi-Fi configured at the OS level)"],["SSH access","or a connected monitor and keyboard"],["Python 3.10","or later installed"]],
  py:"sudo apt update\nsudo apt install software-properties-common\nsudo add-apt-repository ppa:deadsnakes/ppa\nsudo apt install python3.10",
  lib:"sudo apt-get install -y python3 git python3-pip\npython3 -m venv venv\nsource venv/bin/activate\npip install tb-mqtt-client\npip install Adafruit-Blinka",
  script:'import logging.handlers\nimport time\nimport os\nimport subprocess\nimport pathlib\nfrom tb_gateway_mqtt import TBDeviceMqttClient\n\nACCESS_TOKEN = "$TOKEN"\nTHINGSBOARD_SERVER = "$HOST"\n\nlogging.basicConfig(level=logging.DEBUG)\nclient = None\n\n# default blinking period\nperiod = 1.0\n\n# callback function that will call when we will change value of our Shared Attribute\ndef attribute_callback(result, _):\n    print(result)\n    # make sure that you paste YOUR shared attribute name\n    period = result.get(\'blinkingPeriod\', 1.0)\n\n# callback function that will call when we will send RPC\ndef rpc_callback(id, request_body):\n    # request body contains method and other parameters\n    print(request_body)\n    method = request_body.get(\'method\')\n    if method == \'getTelemetry\':\n        attributes, telemetry = get_data()\n        client.send_attributes(attributes)\n        client.send_telemetry(telemetry)\n    else:\n        print(\'Unknown method: \' + method)\n\ndef run(cmd: str) -> str:\n    """Run a shell command and return stripped stdout."""\n    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)\n    return result.stdout.strip().replace(\',\', \'.\')\n\ndef get_data():\n    # CPU usage\n    cpu_usage = round(float(run(\n        "grep \'cpu \' /proc/stat | awk \'{usage=($2+$4)*100/($2+$4+$5)} END {print usage}\'"\n    )), 2)\n    # Network info\n    ip_address = run("hostname -I").split()[0]  # take only the first IP\n    mac_address = pathlib.Path("/sys/class/net").glob("*/address")\n    mac_address = next(mac_address).read_text().strip()\n    # Process count\n    processes_count = run("ps -Al | grep -c bash")\n    # Memory info\n    swap_memory_usage = run("free -m | grep Swap | awk \'{print ($3/$2)*100}\'")\n    ram_usage = float(run("free -m | grep Mem | awk \'{print ($3/$2) * 100}\'"))\n    # Disk usage\n    st = os.statvfs(\'/\')\n    disk_usage = round((st.f_blocks - st.f_bfree) / st.f_blocks * 100, 2)\n    # Uptime\n    boot_time = run("uptime -p")\n    # Average load\n    avg_load = round((cpu_usage + ram_usage) / 2, 2)\n    attributes = {\n        \'ip_address\': ip_address,\n        \'macaddress\': mac_address\n    }\n    telemetry = {\n        \'cpu_usage\': cpu_usage,\n        \'processes_count\': processes_count,\n        \'disk_usage\': disk_usage,\n        \'RAM_usage\': ram_usage,\n        \'swap_memory_usage\': swap_memory_usage,\n        \'boot_time\': boot_time,\n        \'avg_load\': avg_load\n    }\n    print(attributes, telemetry)\n    return attributes, telemetry\n\n# request attribute callback\ndef sync_state(result, exception=None):\n    global period\n    if exception is not None:\n        print("Exception: " + str(exception))\n    else:\n        period = result.get(\'shared\', {\'blinkingPeriod\': 1.0})[\'blinkingPeriod\']\n\ndef main():\n    global client\n    client = TBDeviceMqttClient(THINGSBOARD_SERVER, username=ACCESS_TOKEN)\n    client.connect()\n    client.request_attributes(shared_keys=[\'blinkingPeriod\'], callback=sync_state)\n    # now attribute_callback will process shared attribute request from server\n    sub_id_1 = client.subscribe_to_attribute("blinkingPeriod", attribute_callback)\n    sub_id_2 = client.subscribe_to_all_attributes(attribute_callback)\n    # now rpc_callback will process rpc requests from server\n    client.set_server_side_rpc_request_handler(rpc_callback)\n    while not client.stopped:\n        attributes, telemetry = get_data()\n        client.send_attributes(attributes)\n        client.send_telemetry(telemetry)\n        time.sleep(30)\n\nif __name__ == \'__main__\':\n    main()'};
function awCode(t,cls){return '<div class="ep-awcode'+(cls?" "+cls:"")+'"><pre>'+awEsc(t)+'</pre><button type="button" class="mdc-icon-button mat-mdc-icon-button" data-awcopy="'+awEsc(t)+'" title="Click to copy" aria-label="Click to copy">'+mi("content_copy")+'</button></div>'}
function awConnOpen(item){AWHUB=AW;AW={kind:"conn",step:0,seen:{},err:{},loading:0,item:item,f:{dname:item.n,host:"mqtt.thingsboard.cloud"},prov:null,tok:awRand(20)};awRender()}
function awConnRun(){AW.prov="run";awRender();setTimeout(function(){if(!AW||AW.kind!=="conn")return;var n=AW.f.dname.trim()||AW.item.n,lim=S.addres==="limit",hasP=!!awProfOf(AW.item.n);
    if(lim){AW.prov="err";AW.plist=[["Device Profile",AW.item.n,hasP?"Unchanged":"Created"],["Device",n,"Failed","Maximum allowed devices limit reached!"],["Dashboard",AW.item.n+" Monitor","Unchanged"]];AW.focus='[data-aw="retry"]';awRender();return}
    if(!hasP)awAddRow("deviceProfile",{n:AW.item.n,pt:"Default",tt:"Default",c:awNow(),def:0});
    var row={n:n,p:AW.item.n,c:awNow(),st:0,gr:S.grp?[S.grp]:[],gw:0,tok:AW.tok};awAddRow("device",row);AW.row=row;save();
    AW.prov="ok";AW.plist=[["Device Profile",AW.item.n,hasP?"Unchanged":"Created"],["Device",n,"Created"],["Dashboard",AW.item.n+" Monitor","Created"]];AW.focus='[data-aw="next"]';awRender();show()},1400)}
function awConn(){var s=AW.step,f=AW.f,it=AW.item,L=["Prerequisites","Configuration","Provisioning","Run Script & Verify"],h="",foot="",dir="tb-"+it.n.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-board";
  if(s===0){h='<h3>Prerequisites</h3><p>Before you begin, make sure you have the following:</p><ul>'+AWPI.pre.map(function(x){return '<li><b>'+x[0]+'</b> '+x[1]+'</li>'}).join("")+'</ul><h3>Install Python 3.10+ (if needed)</h3><p>If your OS ships with an older Python, install a newer version:</p>'+awCode(AWPI.py)+
      '<h3>Install Required Libraries</h3><p>Install the ThingsBoard MQTT client and Adafruit Blinka libraries:</p>'+awCode(AWPI.lib);foot=awB("Cancel","cancel","txt")+awB("Next: Configuration","next","strp")}
  if(s===1){h='<div class="ep-awcfg">'+awF("dname","Device Name",{hint:"Name for the device in ThingsBoard"})+'<div class="ep-awpanel"><div class="ep-awpanel-t">ThingsBoard connection</div>'+awF("host","MQTT host",{ro:1,hint:"Set by the platform. The device connects to this host."})+'</div></div>';
    foot=awB("Back","back","txt")+'<span class="flex-1"></span>'+awB("Cancel","cancel","txt")+awB("Next: Provisioning","next","strp")}
  if(s===2){var run=AW.prov==="run",P=run?[["Device Profile",it.n,"In progress"],["Device",f.dname.trim()||it.n,"In progress"],["Dashboard",it.n+" Monitor","In progress"]]:(AW.plist||[]);
    h='<ul class="ep-awprov" aria-live="polite">'+P.map(function(p){var st=p[2],cl=st==="Failed"?"fail":st==="In progress"?"run":st==="Unchanged"?"same":"ok";
      return '<li class="'+cl+'">'+(cl==="run"?'<i class="sp"></i>':mi(cl==="fail"?"error":cl==="same"?"remove_circle_outline":"check_circle"))+'<span class="nm">'+p[0]+' — '+awEsc(p[1])+(p[3]?': '+p[3]:'')+'</span><span class="stx">'+st+'</span></li>'}).join("")+'</ul>'+
      (AW.prov==="err"?'<div class="ep-awproverr" role="alert">'+mi("error")+'<span>Maximum allowed devices limit reached! Nothing was installed.</span></div>':'');
    foot=awB("Back","back","txt",run)+'<span class="flex-1"></span>'+(AW.prov==="err"?awB("Close","cancel","txt")+awB("Try again","retry","pri"):awB(run?"Cancel":"Close",run?"cancel":"done","txt",run)+awB("Next: Run Script & Verify","next","strp",run))}
  if(s===3){h='<h3>Run Script & Verify</h3><p>Your ThingsBoard resources have been created. Now run the Python script on your '+awEsc(it.n)+' to start sending data.</p><h4>1. Create the Script</h4><p>SSH into your '+awEsc(it.n)+' and create a project directory:</p>'+awCode("mkdir ~/"+dir+" && cd ~/"+dir)+
      '<p>Create the main.py file:</p>'+awCode("nano main.py")+'<p>Paste the following script:</p>'+awCode(AWPI.script.replace("$TOKEN",AW.tok).replace("$HOST",f.host),"tall")+'<p>Press <b>Ctrl+O</b>, <b>Enter</b> to save, and <b>Ctrl+X</b> to exit.</p><h4>2. Run the Script</h4>'+awCode("python main.py")+
      '<p>You should see debug output showing the MQTT connection and telemetry data being sent every 60 seconds:</p>'+awCode("Connecting to ThingsBoard...\nConnected to ThingsBoard\n{'ip_address': '192.168.1.xxx', 'macaddress': 'aa:bb:cc:dd:ee:ff'} {'cpu_usage': 12.5, ...}")+
      '<h4>3. Verify the Device Data</h4><ul><li>Open the <b>'+awEsc(it.n)+'</b> dashboard in ThingsBoard.</li><li>Verify that CPU usage, RAM usage, disk usage, and other system metrics are displayed correctly.</li></ul><h4>4. Run as a Background Service (Optional)</h4><p>To keep the script running after you close the SSH session:</p>'+awCode("nohup python main.py > /dev/null 2>&1 &")+
      '<h4>Troubleshooting</h4><ul><li><b>Connection refused:</b> Ensure your device has network access and can reach your ThingsBoard server. If you are running ThingsBoard locally (e.g., on a separate PC or server in your network), you must manually change the host in <code>main.py</code>. Replace <code>localhost</code> with your server&#39;s actual IP address (e.g., <code>192.168.x.x</code>). Test with <code>ping &lt;thingsboard-local-ip-address&gt;</code>.</li><li><b>No data in ThingsBoard:</b> Check the script console output for authentication or connection errors. Verify the access token is correct.</li><li><b>pip3 install fails:</b> Try <code>pip3 install --user tb-mqtt-client</code> or use a virtual environment.</li><li><b>Permission errors on /proc/stat:</b> Run the script with <code>sudo python3 main.py</code> if system metrics fail to read.</li></ul>';
    foot=awB("Back","back","txt")+'<span class="flex-1"></span>'+awB("Close","done","txt")+awB("Open Dashboard","dash","pri")}
  awShell({title:'Connect "'+awEsc(it.n)+'"',cls:"ep-aw-conn",x:AW.prov==="ok"?"done":"cancel",xdis:AW.prov==="run",top:awSteps(L.map(function(l){return [l]}),s,{bottom:1,icon:"done",lock:1,done:function(i){return i<s}}),body:'<div class="ep-awdoc">'+h+'</div>',foot:'<div class="ep-aw-row">'+(/flex-1/.test(foot)?"":'<span class="flex-1"></span>')+foot+'</div>'})}

/* ---- actions ---- */
function awGo(i){if(!AW||i===AW.step)return;var chk=AW.kind==="dev"?awDevCheck:function(s){return awCheckKeys(awProfKeys(s))};
  if(i>AW.step)for(var s=AW.step;s<i;s++)if(!chk(s)){if(s!==AW.step)AW.seen[AW.step]=1;AW.step=s;AW.errFocus=1;if(AW.err.mqtt)AW.focus='[data-awf="cid"]';awRender();return}
  AW.seen[AW.step]=1;AW.step=i;awRender()}
function awAct(k,b){var K=AW.kind;
  if(k==="help"){dlgToast("Prototype: opens the documentation page");return}
  if(k==="proto"||k==="pimg"||k==="lwtab"||k==="hubfilter"){dlgToast(k==="hubfilter"?"Prototype: the filter panel is not built yet":k==="lwtab"?"Prototype: only the first tab is filled":k==="pimg"?"Prototype: the image is picked on the profile page":"Prototype: not built yet");return}
  if(k==="noop")return;
  if(k==="copy"){var v=AW.f[b.getAttribute("data-awk")]||"";try{navigator.clipboard&&navigator.clipboard.writeText(v)}catch(e){}dlgToast("Copied to clipboard");return}
  if(k==="gen"){var key=b.getAttribute("data-awk");AW.f[key]=awRand(20);delete AW.err[key];if(key==="cid"||key==="user")delete AW.err.mqtt;AW.focus='[data-awf="'+key+'"]';awRender();return}
  if(k==="showpass"){AW.showPass=!AW.showPass;AW.focus='[data-awf="pass"]';awRender();return}
  if(k==="file"){AW.f.file=AWCSV.name;awRender();return}
  if(k==="fileclear"){AW.f.file="";awRender();return}
  if(k==="close"){awClose();return}
  if(k==="cancel"){if(K==="conn"){AW=AWHUB;AWHUB=null;if(AW)awRender();else awClose();return}awClose();return}
  if(k==="done"||k==="ok"){awClose();return}
  if(k==="dash"){var dn=AW.item.n+" Monitor";awClose();dlgToast("Prototype: opens the dashboard “"+dn+"”");return}
  if(k==="retry"){awConnRun();return}
  if(k==="back"){if(K==="imp"){AW.step--;awRender();return}if(K==="conn"){AW.step--;if(AW.step<2&&AW.prov!=="ok")AW.prov=null;awRender();return}awGo(AW.step-1);return}
  if(k==="next"){if(K==="imp"){awImpNext();return}
    if(K==="conn"){if(AW.step===1&&AW.prov!=="ok"){AW.step=2;awConnRun();return}AW.step++;awRender();return}
    awGo(AW.step+1);return}
  if(k==="add"){if(K==="dev")awDevAdd();else if(K==="prof")awProfAdd();return}}
document.addEventListener("click",function(ev){var bd=ev.target.closest&&ev.target.closest(".ep-aw-bd");if(!bd||!AW)return;ev.stopPropagation();
  var t=ev.target,b;
  if((b=t.closest("[data-awcopy]"))){try{navigator.clipboard&&navigator.clipboard.writeText(b.getAttribute("data-awcopy"))}catch(e){}dlgToast("Copied to clipboard");return}
  if((b=t.closest("[data-awstep]"))){if(!b.disabled)awGo(+b.getAttribute("data-awstep"));return}
  if((b=t.closest("[data-awset]"))){var p=b.getAttribute("data-awset").split("|");AW.f[p[0]]=p[1];AW.err={};AW.focus='[data-awset="'+p[0]+'|'+p[1]+'"]';awRender();return}
  if((b=t.closest("[data-awchip]"))){AW.f.groups.splice(+b.getAttribute("data-awchip"),1);AW.focus="[data-awgrp]";awRender();return}
  if((b=t.closest("[data-awc]"))&&b.tagName!=="INPUT"){var k=b.getAttribute("data-awc");AW.f[k]=!AW.f[k];AW.focus='[data-awc="'+k+'"] button';awRender();return}
  if((b=t.closest("[data-awpage]"))){if(!b.disabled){AW.f.page=+b.getAttribute("data-awpage");var g=$("#epHubGrid");if(g)g.innerHTML=awHubGrid();var sc=$(".ep-aw-body");if(sc)sc.scrollTop=0;var a=$(".ep-hub-pag .pb.active");if(a)a.focus()}return}
  if((b=t.closest("[data-awhub]"))){var it=AWHUBI[+b.getAttribute("data-awhub")];if(it.n!=="Raspberry Pi 4"){dlgToast("Prototype: the connect wizard is filled for Raspberry Pi 4 only");return}awConnOpen(it);return}
  if((b=t.closest("[data-aw]"))){if(b.tagName==="A")ev.preventDefault();if(!b.disabled)awAct(b.getAttribute("data-aw"),b);return}},true);
document.addEventListener("input",function(ev){if(!AW)return;var t=ev.target;if(!t.closest||!t.closest(".ep-aw"))return;ev.stopPropagation();var k;
  if((k=t.getAttribute("data-awf"))){AW.f[k]=t.value;var w=t.closest(".ep-awf");if(w)w.classList.toggle("empty",t.value==="");if(AW.err[k]){var m=awMsg(k);if(m)AW.err[k]=m;else delete AW.err[k];awPaint(k)}
    if((k==="cid"||k==="user")&&AW.err.mqtt&&t.value.trim()){delete AW.err.mqtt;var n=$(".ep-aw .ep-awnote.err");if(n){n.classList.remove("err");n.removeAttribute("role")}}
    if(k==="q"&&AW.kind==="hub"){AW.f.page=1;var g=$("#epHubGrid");if(g)g.innerHTML=awHubGrid()}return}
  if(t.hasAttribute("data-awgrp")){var v=t.value.trim().toLowerCase(),o=gList(AW.f.owner==="Tenant"?"":AW.f.owner).map(function(g){return g[0]}).filter(function(g){return g.toLowerCase()===v&&AW.f.groups.indexOf(g)<0})[0];if(o){AW.f.groups.push(o);AW.focus="[data-awgrp]";awRender()}return}
  if((k=t.getAttribute("data-awcolk"))){AW.f.cols[+k].k=t.value;return}},true);
document.addEventListener("change",function(ev){if(!AW)return;var t=ev.target;if(!t.closest||!t.closest(".ep-aw"))return;ev.stopPropagation();var k;
  if((k=t.getAttribute("data-aws"))){AW.f[k]=t.value;if(k==="owner")AW.f.groups=[];if(k==="sort"){AW.f.page=1;var g=$("#epHubGrid");if(g)g.innerHTML=awHubGrid();return}AW.err={};AW.focus='[data-aws="'+k+'"]';awRender();return}
  if((k=t.getAttribute("data-awc"))){AW.f[k]=t.checked;return}
  if((k=t.getAttribute("data-awcol"))){AW.f.cols[+k].t=t.value;AW.focus='[data-awcol="'+k+'"]';awRender();return}},true);
document.addEventListener("focusout",function(ev){if(!AW)return;var t=ev.target,k=t.getAttribute&&t.getAttribute("data-awf");if(!k||!AWMSG[k]||!t.closest(".ep-aw"))return;var m=awMsg(k);if(m)AW.err[k]=m;else delete AW.err[k];awPaint(k)},true);
document.addEventListener("keydown",function(ev){if(!AW||!$(".ep-aw-bd"))return;
  if(ev.key==="Escape"){ev.stopPropagation();return}
  if(ev.key==="Tab"){var d=$(".ep-aw"),F=[].filter.call(d.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],summary'),function(e){return e.offsetParent!==null});if(!F.length)return;
    var a=document.activeElement,first=F[0],last=F[F.length-1];if(!d.contains(a)){ev.preventDefault();first.focus()}else if(ev.shiftKey&&a===first){ev.preventDefault();last.focus()}else if(!ev.shiftKey&&a===last){ev.preventDefault();first.focus()}}
  if(ev.key==="Enter"&&ev.target.hasAttribute&&ev.target.hasAttribute("data-awgrp"))ev.preventDefault()},true);
/* entry points: the Add device menu (Add emulator stays a placeholder) and the Add device profile menu */
function awEntry(a){var f={"Add new device":awDevOpen,"Import device":awImpOpen,"Add from IoT Hub":awHubOpen,"Create new device profile":awProfOpen}[a];if(!f)return false;closeMenu();f();return true}
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest(".ep-addbtn");if(!t||S.ent!=="deviceProfile")return;ev.stopPropagation();ev.preventDefault();if($(".ep-addm")){closeMenu();return}closeMenu();
  var m=document.createElement("div");m.className="tb-hmenu eg-rowmenu ep2-menu ep-gtbm ep-addm";m.setAttribute("role","menu");m.innerHTML=[["insert_drive_file","Create new device profile"],["file_upload","Import device profile"]].map(function(x){return '<button role="menuitem" data-addm="'+x[1]+'">'+mi(x[0])+'<span>'+x[1]+'</span></button>'}).join("");document.body.appendChild(m);
  var rr=t.getBoundingClientRect();m.style.top=(rr.bottom+4)+"px";m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,rr.right-m.offsetWidth))+"px";var fb=m.querySelector("button");if(fb)fb.focus()},true);

/* ===================== 17.12 — A/B variants are closed =====================
   Every design switch is locked to the value that was the default on 17.12; the prototype moves on from this single state.
   The version with all switches is kept on the branch backup/ab-variants-2026-12-17 and as archive/ab-variants-2026-12-17.html.
   Still switchable in the panel: Screen, Mode, entity, data set (normal / stress) and Add result — they are states, not design variants.
   The code of the other variants is still in place (not reachable); remove it step by step, see the code review notes in the project doc. */
var FROZEN={edit:"0",a1:"split",dsec:"wide",lval:"name",hst:"dot",edlk:"outline",inst:"outlined",edst:"field",pinl:"lanes",tlsub:"plain",ver:"h",pver:"h",preset:"3",layout:"cards",body:"cards",pstyle:"card",rad:"12",btn:"8",
  gview:"tree",mng:"menu",actpos:"ov",pinv:"timeline",tlm:"chart",dvar:"sections",pside:"left",lkchip:"pill",hfacts:"strip",tlreal:"demo",dtw:"lbl",hstrip:"card"};
function frzApply(){var ch=0;for(var k in FROZEN)if(S[k]!==FROZEN[k]){S[k]=FROZEN[k];ch=1}return ch}
function frzPanel(){try{$$("#pd .pd-seg").forEach(function(seg){var b=seg.querySelector("[data-pd]");if(b&&(FROZEN.hasOwnProperty(b.getAttribute("data-pd"))||(b.getAttribute("data-pd")==="relv"&&!seg.classList.contains("ep-pdrelv"))))seg.classList.add("ep-frz") /* 21.12: the Relations view is switched in the tab itself (Diagram / Tables / List), not in the designer panel */});$$("#pd .ep-preset").forEach(function(x){x.classList.add("ep-frz")})}catch(e){}}
if(frzApply())save();
var showFRZ=show;show=function(){frzApply();var r=showFRZ.apply(this,arguments);frzPanel();return r};setTimeout(function(){frzPanel()},0);setTimeout(function(){frzPanel()},400);

/* 17.12 review: the groups tree can be collapsed to a narrow rail (the list gets its width); the rail shows the current group and expands on click */
function gtcApply(){try{var rt=$(".tb-root"),nav=$("#epGrpNav.ep-tree");if(!rt)return;var on=!!S.gtc&&!!nav;rt.classList.toggle("ep-gtc",on);if(!nav)return;
  var ttl=nav.querySelector(".ep-gtitle");if(ttl&&!ttl.querySelector("[data-gtc]"))ttl.insertAdjacentHTML("beforeend",'<button type="button" class="ep-sqbtn ep-gtcbtn" data-gtc title="Collapse groups" aria-label="Collapse groups">'+mi("first_page")+'</button>');
  var rail=nav.querySelector(".ep-gtcrail");if(on){var cur=S.grp||("All "+(E().title||"entities").toLowerCase()),h='<button type="button" class="ep-sqbtn" data-gtc title="Expand groups" aria-label="Expand groups">'+mi("last_page")+'</button><button type="button" class="ep-gtccur" data-gtc title="'+q(cur)+' — expand groups">'+mi(S.grp?"folder":"folder_copy")+'<span>'+q(cur)+'</span></button>';
    if(!rail){rail=document.createElement("div");rail.className="ep-gtcrail";nav.appendChild(rail)}if(rail.__h!==h){rail.innerHTML=h;rail.__h=h}}else if(rail)rail.remove()}catch(e){}}
var showGTC=show;show=function(){var r=showGTC.apply(this,arguments);gtcApply();return r};setTimeout(gtcApply,0);
epStep(function(){var n=$("#epGrpNav.ep-tree");if(n&&(!n.querySelector(".ep-gtitle [data-gtc]")||(S.gtc&&!n.querySelector(".ep-gtcrail"))))gtcApply()});
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-gtc]");if(!t)return;ev.stopPropagation();ev.preventDefault();S.gtc=S.gtc?0:1;save();show();var f=$(S.gtc?"#epGrpNav .ep-gtcrail [data-gtc]":"#epGrpNav .ep-gtitle [data-gtc]");if(f)f.focus()},true);

/* 17.12 review: the strip under the device header answers "is it OK?" instead of repeating Details — Connectivity + last activity, Last telemetry, active alarms
   (Profile, Groups and Connection are in Details / Organization right below). Other entities keep their facts. */
var factsHTMLH=factsHTML;factsHTML=function(r){if(S.ent!=="device"||!r||V()!=="h")return factsHTMLH(r);
  var n=scnOf(r),s=SCN[n]||{},off=r.st===0||!!s.off,nodata=n===3,ord=["critical","major","minor","warning","indeterminate"],al=alarmsOf24(r).filter(function(a){return a.b==null}).sort(function(a,b){return ord.indexOf(a.sev)-ord.indexOf(b.sev)}),top=al[0];
  var f=[["State",'<span class="eph-fchip eph-fhc'+(off?" off":"")+'"><b>'+(off?"Inactive":"Active")+'</b>'+(s.la!=null?'<i> · last activity '+agoTxt(s.la)+'</i>':'')+'</span>'],
    ["Last telemetry",'<span class="eph-fchip'+(off||nodata?" eph-fhw":"")+'">'+(s.lt!=null?agoTxt(s.lt):"No telemetry yet")+'</span>'],
    ["Alarms",top?'<a class="eph-fchip eph-fha sev-'+top.sev+'" data-gtab="Alarms" role="link" tabindex="0" title="Open the Alarms tab">'+al.length+' active · '+top.sev.charAt(0).toUpperCase()+top.sev.slice(1)+'</a>':'<span class="eph-fchip eph-fhd">No active alarms</span>']];
  return '<div class="eph-facts eph-fstrip eph-fhealth">'+f.map(function(x){return '<span class="eph-fact"><span class="k">'+x[0]+'</span>'+x[1]+'</span>'}).join("")+'</div>'};

/* 17.12 review: nothing animates while the page loads (the menu, the groups column and the list used to slide into their saved state) */
(function(){var de=document.documentElement;de.classList.add("ep-boot");var off=function(){setTimeout(function(){de.classList.remove("ep-boot")},700)};if(document.readyState==="complete")off();else window.addEventListener("load",off)})();
/* 17.12 review: the groups column starts collapsed */
if(!S.gtcDef){S.gtc=1;S.gtcDef=1;try{save()}catch(e){}}
if(S.gtc){try{$(".tb-root").classList.add("ep-gtc")}catch(e){}}

/* 17.12 review: Delete is not a row action in the lists any more (it stays in the entity's own ⋮ menu) */
Object.keys(ENT).forEach(function(k){var e=ENT[k];if(e&&e.racts)e.racts=e.racts.filter(function(a){return !/^Delete/.test(a[1])})});
setTimeout(function(){try{show()}catch(e){}},0);

/* ===== 17.12 review: ONE icon-button component (.ep-ib) =====
   Every icon-only button in the entity UI (list, groups, panel, page, dialogs) gets the same look as the ⋮ in the groups tree:
   square, radius 4, grey hover. Two sizes only: 24 (icon 18) inside rows, cells and cards; 28 (icon 20) in headers and toolbars.
   The look lives in one CSS block (ep.css, ".ep-ib"); this function only tags the buttons. */
var IB_SCOPE=".tb-entity-table,#epGrpNav,.ep-gtcrail,#egDrawer,#epPage,.ep-dlg";
var IB_MD=".mat-toolbar,.ep-pag,.epd-head,.epd-sech,.eg-tdhead,.ep-dlg-head,.ep-gtitle,.ep-gtcrail";
var IB_SM=".eph-hsub,.epd-row,mat-row,tr";
var IB_SKIP=".mat-mdc-tab-header-pagination,.tb-toggle,.ep-aibtn,.mat-mdc-checkbox,.mdc-checkbox,.ep-awst,[data-pd]";
function ibIs(el){var txt="",ic=0,i,k,cn;for(i=0;i<el.childNodes.length;i++){k=el.childNodes[i];
    if(k.nodeType===3)txt+=k.nodeValue;
    else if(k.nodeType===1){cn=typeof k.className==="string"?k.className:"";
      if(k.tagName==="MAT-ICON"||k.tagName.toLowerCase()==="svg")ic++;
      else if(!/ripple|focus-indicator|touch-target/.test(cn))txt+=k.textContent}}
  return ic>0&&!txt.trim()}
function ibApply(){var l=document.querySelectorAll("button:not(.ep-ib),a.mat-mdc-icon-button:not(.ep-ib),span.ep-tmore:not(.ep-ib)"),i,el;
  for(i=0;i<l.length;i++){el=l[i];if(!el.closest(IB_SCOPE)||el.closest(IB_SKIP)||!ibIs(el))continue;
    el.classList.add("ep-ib");
    if(el.closest(IB_MD)&&!el.closest(IB_SM))el.classList.add("ep-ib-md");
    if(el.classList.contains("ep-tgadd"))el.classList.add("ep-ib-pri")}}
(function(){var q=0;var run=function(){q=0;try{ibApply()}catch(e){}try{if(typeof racthApply==="function")racthApply()}catch(e){}try{if(typeof pinEmptyFix==="function")pinEmptyFix()}catch(e){}try{if(typeof phApply==="function")phApply()}catch(e){}try{if(typeof legacyConnFix==="function")legacyConnFix()}catch(e){}};
  epStep(run);
  run()})();

/* ===== 17.12 review, A/B "Row actions": Check connectivity / Manage credentials either stay in their rows (default)
   or move to the section header in place of Edit. In "head" there is no section Edit: fields are edited inline, one row at a time,
   and only the edited row is highlighted (no bar, no outline around the whole section). ===== */
if(!S.racthDef){S.racth="rows";S.racthDef=1}
PD_NEW.unshift("racth");
function racthApply(){var root=$(".tb-root");if(!root)return;var on=S.racth==="head";if(root.classList.contains("ep-racth-head")!==on)root.classList.toggle("ep-racth-head",on);
  /* Inline: "Edit" of Processing (it opens the device profile) becomes a control at the end of each of its rows */
  [].forEach.call(document.querySelectorAll(":is(#egDrawer,#epPage) :is(.eph-dsub,.epd-sech) [data-openprof]"),function(b){var hd=b.closest(".eph-dsub,.epd-sech"),n=hd.nextElementSibling;
    while(n&&!n.matches(".eph-dsub,.epd-sech")){if(n.matches(".epd-row")){var v=n.querySelector(":scope>.epd-v"),has=v&&v.querySelector(":scope>.eph-fopen");
        if(on&&v&&!has){var x=document.createElement("button");x.type="button";x.className="eph-fopen";x.setAttribute("data-openprof","");x.title=b.title||"Set in the profile — open it";x.setAttribute("aria-label",x.title);x.innerHTML=mi("open_in_new");v.appendChild(x)}
        if(!on&&has)has.remove()}
      n=n.nextElementSibling}});
  if(!on){[].forEach.call(document.querySelectorAll(".eph-rah"),function(x){x.remove()});return}
  /* the row buttons stay in the DOM (hidden by CSS); the header gets copies, so any later re-render of a row or a header is picked up again */
  var sig=function(x){return (x.getAttribute("data-act")||"mcred")+":"+x.textContent},hs=[],want=[],i,b,sec,h,k;
  var btns=document.querySelectorAll(":is(#egDrawer,#epPage) .epd-row .eph-rowact");
  for(i=0;i<btns.length;i++){b=btns[i];sec=b.closest(".epd-sec");h=null;
    while(sec&&!(h=sec.querySelector(":scope>.epd-sech")))sec=sec.parentElement?sec.parentElement.closest(".epd-sec"):null;
    if(!h)continue;k=hs.indexOf(h);if(k<0){k=hs.push(h)-1;want[k]=[]}want[k].push(b)}
  [].forEach.call(document.querySelectorAll(":is(#egDrawer,#epPage) .epd-sech"),function(h){var k=hs.indexOf(h),w=k<0?[]:want[k],have=h.querySelectorAll(":scope>.eph-rah");
    if(w.map(sig).join("|")===[].map.call(have,sig).join("|"))return;
    [].forEach.call(have,function(x){x.remove()});
    w.forEach(function(x){var c=x.cloneNode(true);c.classList.add("eph-rah");c.classList.remove("ep-ib","ep-ib-md");h.appendChild(c)})})}
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="racth"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Two ways to edit an entity, the same in the panel and on the page. By sections: every section has Edit in its header and is edited as a whole; rows have no edit controls. Inline: no section Edit at all; each field has a pencil at the end of its row and only that row is highlighted; Check connectivity and Manage credentials move to the section header."><span class="k">Edit</span><span class="pd-segs">'+[["rows","By sections"],["head","Inline"]].map(function(o){return '<button data-pd="racth" data-val="'+o[0]+'" class="'+(S.racth===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();try{racthApply()}catch(e){}return r};setTimeout(function(){hostAdd();try{racthApply()}catch(e){}},0)})();

/* ===== 17.12 review: Overview with neither telemetry nor attributes pinned — an empty state with a way to pin them right there ===== */
function pinEmptyHtml(){return '<div class="eph-pinempty">'+mi("star")+'<div class="t"><b>No telemetry or attributes pinned</b><span>Pin the keys you check most often to see their latest value and history here, without opening the Latest telemetry or Attributes tabs.</span></div><button type="button" class="eph-pinadd" data-pinadd>'+mi("add")+'<span>Pin telemetry or attribute</span></button></div>'}
function pinDlg(){var r=rec(),f=favOf(r),tel=telOf(r),at=attrsOf(r);
  var row=function(kind,k,v){v=/^\d{13}$/.test(String(v))?"":String(v==null?"":v);return '<label class="ep-awcb ep-pinopt"><input type="checkbox" data-pink="'+kind+'|'+q(k)+'"'+(f[kind].indexOf(k)>=0?" checked":"")+'><span class="k">'+q(k)+'</span><span class="v">'+q(v)+'</span></label>'};
  var grp=function(t,kind,list){return list.length?'<div class="ep-pingrp"><div class="ep-pingt">'+t+'</div>'+list.map(function(x){return row(kind,x[0],x[1])}).join("")+'</div>':''};
  dlgOpen("Pin to Overview",'<p class="ep-pinnote">Pinned keys show on the Overview tab with the latest value and history.</p>'+grp("Telemetry","t",tel)+grp("Attributes","a",at),'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Pin","pinsave",1,1),"ep-pindlg")}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  if(t.closest("[data-pinadd]")){ev.preventDefault();ev.stopPropagation();pinDlg();return}
  if(t.closest('[data-dlg="pinsave"]')){ev.preventDefault();ev.stopPropagation();var n={t:[],a:[]};
    $$(".ep-pindlg input[data-pink]").forEach(function(c){if(!c.checked)return;var p=c.getAttribute("data-pink").split("|");n[p[0]].push(p.slice(1).join("|"))});
    var cnt=n.t.length+n.a.length;if(!cnt)return;S.fav=S.fav||{};S.fav[favKey(rec())]=n;save();dlgClose();show();dlgToast(cnt+(cnt===1?" key":" keys")+" pinned to the Overview")}},true);
document.addEventListener("change",function(ev){var c=ev.target;if(!c.matches||!c.matches(".ep-pindlg input[data-pink]"))return;var b=$('.ep-pindlg [data-dlg="pinsave"]');if(b)b.disabled=!$$(".ep-pindlg input[data-pink]").some(function(x){return x.checked})},true);
/* One standalone section on Overview when nothing is pinned. It is kept at DOM level (not inside the timeline card), so it is there whether or not
   the device has a timeline to show: panel — above the timeline / after Details; page — first in the right column under Connection. */
function pinEmptyFix(){var need=false,r=null;try{r=rec()}catch(e){}
  if(r&&["device","asset"].indexOf(S.ent)>=0){var f=favOf(r);need=!f.t.length&&!f.a.length&&(telOf(r).length||attrsOf(r).length)>0}
  ["#egDrawer","#epPage"].forEach(function(sc){var root=$(sc);if(!root)return;var cur=root.querySelector(".eph-pinemptysec"),page=sc==="#epPage";
    var host=page?root.querySelector(".eph-main"):root.querySelector(".tb-details-body"),first=host&&host.querySelector(":scope>.eph-dsecs");
    if(!need||!host||!first||!first.offsetParent){if(cur)cur.remove();return}
    var ov=page?host.querySelector(":scope>.eph-ov"):null,pin=(ov||host).querySelector(":scope>.eph-pinwrap");
    if(!cur){cur=document.createElement("div");cur.className="epd-sec eph-pinemptysec"+(page?" eph-card":"");cur.innerHTML=pinEmptyHtml()}
    var par=ov||host,before=pin||(ov?ov.firstElementChild:first.nextElementSibling);
    if(before===cur)return; /* already in place (nothing else to anchor to) */
    if(cur.parentElement!==par||cur.nextElementSibling!==before)par.insertBefore(cur,before||null)})}

/* 17.12 review: widget mode fills the panel / page down to the bottom instead of leaving an empty gap under a 480px block */
function wmFit(){try{var fr=$(".eg-tdframe.ep-wmode"),wm=fr&&fr.querySelector(":scope>.ep-wm");if(!wm)return;var box=fr.closest(".tb-details-body,.tb-page-body,.epd-body")||fr.parentElement;
  var cs=getComputedStyle(box),h=box.getBoundingClientRect().bottom-(parseFloat(cs.paddingBottom)||0)-fr.getBoundingClientRect().top+box.scrollTop*0;
  var vh=window.innerHeight-fr.getBoundingClientRect().top-12;if(!(box.scrollHeight>box.clientHeight+1)&&getComputedStyle(box).overflowY==="visible")h=vh;
  wm.style.minHeight=Math.max(360,Math.floor(Math.min(h,Math.max(vh,360))))+"px"}catch(e){}}
var wmRenderFit=wmRender;wmRender=function(){var r=wmRenderFit.apply(this,arguments);wmFit();return r};
window.addEventListener("resize",function(){wmFit()});

/* ===== 17.12 review: a placeholder never repeats the field label. It gives an example, a call to action or says what to enter.
   One place for the copy (PH); fields that are not listed get "Enter …" / "Start typing to search". The label stays the label. ===== */
var PH_NAME={device:"e.g. Thermostat T-101",asset:"e.g. Building A",customer:"e.g. Acme Corp",deviceProfile:"e.g. Smart thermostats",assetProfile:"e.g. Buildings",edge:"e.g. Edge — Kyiv office",dashboard:"e.g. CO2 overview",user:"e.g. Olena"};
var PH={
  "label":"Short tag shown in lists and widgets, e.g. Office 101",
  "groups":"Start typing a group name",
  "device profile":"Start typing to find a profile",
  "asset profile":"Start typing to find a profile",
  "access token":"Paste your token or generate one",
  "client id":"e.g. sensor-th-101",
  "user name":"e.g. device-user",
  "password":"Enter a password or generate one",
  "certificate in pem format":"-----BEGIN CERTIFICATE-----",
  "dashboard":"Start typing a dashboard name",
  "new dashboard title":"e.g. CO2 overview",
  "group name":"e.g. Kyiv region",
  "entity group list":"Start typing a group name",
  "owner":"Start typing a tenant or customer name",
  "key":"e.g. installationSite",
  "value":"e.g. Room 204",
  "title":"e.g. Acme Corp",
  "email":"name@company.com",
  "phone":"+380 44 123 45 67",
  "country":"Start typing a country",
  "city":"e.g. Kyiv",
  "state / province":"e.g. Kyiv region",
  "zip / postal code":"e.g. 01001",
  "address":"Street and building",
  "address 2":"Apartment, suite, floor",
  "queue":"Start typing a queue name",
  "rule chain":"Start typing a rule chain name",
  "default rule chain":"Start typing a rule chain name",
  "default edge rule chain":"Start typing a rule chain name",
  "mobile dashboard":"Start typing a dashboard name",
  "assigned firmware":"Start typing a firmware title",
  "assigned software":"Start typing a software title",
  "image":"Paste an image link or pick one from the gallery",
  "link":"https://…"
};
function phOwn(n){var t="";[].forEach.call(n.childNodes,function(c){if(c.nodeType===3)t+=c.nodeValue});return t.replace(/\*/g,"").replace(/\s+/g," ").trim()}
function phNorm(t){return String(t||"").replace(/\*/g,"").replace(/[:…]+$/,"").replace(/\s+/g," ").trim().toLowerCase()}
function phLabel(el){var n,row=el.closest(".eph-erow")||el;
  n=row.previousElementSibling;if(n&&n.classList&&n.classList.contains("eph-elab"))return phOwn(n)||n.textContent;
  n=el.closest(".ep-ofield");if(n&&(n=n.querySelector(".l")))return phOwn(n)||n.textContent;
  n=el.closest(".epd-row");if(n&&(n=n.querySelector(":scope>.epd-k"))&&phOwn(n))return phOwn(n);
  return el.getAttribute("aria-label")||""}
function phFor(el,label){var k=phNorm(label);if(!k)return "";
  if(k==="name"){var ent=S.ent;try{var d=el.closest(".ep-aw");if(d&&typeof AW!=="undefined"&&AW)ent=AW.kind==="prof"?"deviceProfile":AW.kind==="dev"?"device":ent}catch(e){}return PH_NAME[ent]||"Enter a unique name"}
  if(k==="description"){var en=S.ent;try{var dd=el.closest(".ep-aw");if(dd&&typeof AW!=="undefined"&&AW&&AW.kind==="prof")en="deviceProfile"}catch(e){}
    return ["device","asset","edge"].indexOf(en)>=0?"What it is, where it is installed, who to contact":"What it is for and when to use it"}
  if(PH[k])return PH[k];
  if(el.getAttribute("list")||el.getAttribute("role")==="combobox")return "Start typing to search";
  var low=label.replace(/\*/g,"").trim().split(" ").map(function(w,i){return /^[A-Z][a-z]+$/.test(w)?w.toLowerCase():w}).join(" ");
  return "Enter "+low}
function phApply(){var l=document.querySelectorAll(":is(#egDrawer,#epPage,.ep-dlg) :is(input,textarea):not([data-ph])"),i,el,cur,lab;
  for(i=0;i<l.length;i++){el=l[i];el.setAttribute("data-ph","1");if(/^(checkbox|radio|hidden|file|range|color|button|submit)$/.test(el.type||""))continue;
    if(el.closest(".eg-search,.ep-tsearch,.eg-tdsearch,.ep-hub-s"))continue;cur=el.getAttribute("placeholder")||"";if(/^search/i.test(cur))continue;
    lab=phLabel(el);if(cur&&phNorm(cur)!==phNorm(lab)&&!PH[phNorm(cur)]&&!/^(name|description)$/.test(phNorm(cur)))continue;
    var h=phFor(el,lab||cur);if(h&&h!==cur){el.setAttribute("placeholder",h);el.setAttribute("data-ph","2")}}}
/* 17.12 review: the credentials type switcher gets a label above it, like the inputs below */
var credEditRowL=credEditRow;credEditRow=function(r){var h=credEditRowL(r);return h.indexOf('eph-elab">Credentials type')>=0?h:h.replace('<span class="tb-toggle-header ep-credtg">','<span class="eph-elab">Credentials type</span><span class="tb-toggle-header ep-credtg">')};

/* 17.12 review: the old device "Connection" block (uptime bar 24 h / 7 d, Last connected / Last disconnected, Check connectivity / Credentials buttons)
   is gone for good — connection lives in Details (Connectivity, Credentials) and in the timeline. Stripped from the markup and, as a guard, from the DOM. */
var overviewHNoConn=overviewH;overviewH=function(r){var h=overviewHNoConn(r);if(S.ent!=="device"||!h)return h;var i,n=0;
  while((i=h.indexOf('<div class="epd-sec eph-conn">'))>=0&&n++<4){var e=blockEnd(h,i);if(e<0)break;h=h.slice(0,i)+h.slice(e)}return h};
function legacyConnFix(){if(S.ent!=="device")return;$$(":is(#egDrawer,#epPage) :is(.epd-sec.eph-conn,.eph-cbar-row,.eph-cbar)").forEach(function(x){x.remove()})}


/* ===== 18.12 review ===== */
/* Import device: the same horizontal stepper and one footer row as the other wizards, three steps. Creating is a loading state of the dialog
   and the result replaces the body — no "Creating new entities" and "Done" steps. Fields in "Select columns type" are the regular outlined ones.
   Deliberate difference from the platform, where this dialog has a vertical stepper with five steps. */
var AWIMPL=["Select a file","Import configuration","Select columns type"];
function awImp(){var s=AW.step,f=AW.f,L=AWIMPL,l=AW.loading,r=AW.res,h="",foot="";
  if(r){h='<div class="ep-awres2" role="status">'+(r.created?'<div class="ln ok">'+mi("check_circle")+'<span>'+r.created+' new entities were successfully created.</span></div>':'')+
      (r.updated?'<div class="ln ok">'+mi("check_circle")+'<span>'+r.updated+' entities were successfully updated.</span></div>':'')+
      (r.errors?'<div class="ln err">'+mi("error")+'<span>There was an error creating '+r.errors+' entities.</span></div>':'')+
      (r.list&&r.list.length?'<details class="ep-awdet"><summary>Details</summary><pre>'+r.list.map(awEsc).join("\n")+'</pre></details>':'')+'</div>';
    foot='<span class="flex-1"></span>'+awB("Close","ok","pri")}
  else{
    if(s===0)h='<div class="ep-awfile'+(f.file?" has":"")+'"><div class="t"><span>Device file<b class="eph-req" aria-hidden="true">*</b></span>'+(f.file?awIc("fileclear","file","close","Clear"):"")+'</div><div class="drop" data-aw="file" title="Prototype: picks the sample file devices.csv">'+
        (f.file?'<span class="fname">'+mi("insert_drive_file")+f.file+'</span>':'<span>Drag and drop a CSV file or</span>'+awB("Browse file","file","txtp"))+'</div><div class="fn">'+(f.file?f.file:"No file selected")+'</div></div>';
    if(s===1)h=awSel("delim","CSV delimiter*",[[",",","],[";",";"],["|","|"],["\t","Tab"]])+'<div class="ep-awcbs">'+awCb("isHeader","First line contains column names")+awCb("isUpdate","Update attributes/telemetry")+'</div>';
    if(s===2){var ex=f.isHeader?AWCSV.rows[0]:AWCSV.head;h='<div class="ep-awtblw"><table class="ep-awtbl ep-awtbl2"><thead><tr><th>#</th><th>Example value data</th><th>Column type</th><th>Attribute/telemetry key</th></tr></thead><tbody>'+f.cols.map(function(col,i){var key=/attribute|Time series/.test(col.t);
        return '<tr><td>'+(i+1)+'</td><td>'+awEsc(ex[i])+'</td><td><select data-awcol="'+i+'" aria-label="Column type, column '+(i+1)+'">'+AWCOLT.map(function(t){return '<option'+(t===col.t?" selected":"")+'>'+t+'</option>'}).join("")+'</select></td><td>'+(key?'<input data-awcolk="'+i+'" value="'+awEsc(col.k)+'" placeholder="e.g. serialNumber" spellcheck="false" autocomplete="off" aria-label="Attribute/telemetry key, column '+(i+1)+'">':'')+'</td></tr>'}).join("")+'</tbody></table></div>'}
    foot=(s>0?awB("Back","back","str",l):"")+'<span class="flex-1"></span>'+awB("Cancel","cancel","txt",l)+(s<2?awB("Next: "+L[s+1],"next","strp",l||(s===0&&!f.file)):awB("Import","next","pri",l))}
  awShell({title:"Import device",cls:"ep-aw-imp2",help:1,loading:l,xdis:l,top:awSteps(L.map(function(x){return [x]}),r?-1:s,{lock:!!r,done:function(i){return r?true:i<s}}),body:h,foot:'<div class="ep-aw-row">'+foot+'</div>'})}
function awImpNext(){var s=AW.step;if(AW.res||AW.loading)return;if(s===0&&!AW.f.file)return;if(s<2){AW.step=s+1;awRender();return}
  AW.loading=1;awRender();setTimeout(function(){if(!AW||AW.kind!=="imp")return;awImpRun();AW.loading=0;AW.focus='[data-aw="ok"]';awRender();show()},1300)}
var awGoImp=awGo;awGo=function(i){if(AW&&AW.kind==="imp"){if(AW.res||AW.loading||i===AW.step||(i>0&&!AW.f.file))return;AW.step=i;awRender();return}return awGoImp(i)};

/* Connect wizard (IoT Hub): the instruction reads as numbered steps with the same green markers and the same code box as Check connectivity.
   The texts are the platform's; only their presentation changed. */
function awSec(n,t,inner){return '<section class="ep-awsec"><div class="ep-awsec-t"><span class="ep-sn">'+n+'</span><span>'+t+'</span></div><div class="ep-awsec-b">'+inner+'</div></section>'}
function awCmd(code,label,lang,cls){try{epxDlgCss()}catch(e){}return '<div class="ep-awcmd'+(cls?" "+cls:"")+'">'+codeBox([0,label||"Command",code,[lang||"Shell"]],false)+'</div>'}
function awConn(){var s=AW.step,f=AW.f,it=AW.item,L=["Prerequisites","Configuration","Provisioning","Run Script & Verify"],h="",foot="",dir="tb-"+it.n.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-board";
  if(s===0){h=awSec(1,"Prerequisites",'<p>Before you begin, make sure you have the following:</p><ul>'+AWPI.pre.map(function(x){return '<li><b>'+x[0]+'</b> '+x[1]+'</li>'}).join("")+'</ul>')+
      awSec(2,"Install Python 3.10+ (if needed)",'<p>If your OS ships with an older Python, install a newer version:</p>'+awCmd(AWPI.py))+
      awSec(3,"Install Required Libraries",'<p>Install the ThingsBoard MQTT client and Adafruit Blinka libraries:</p>'+awCmd(AWPI.lib));foot=awB("Cancel","cancel","txt")+awB("Next: Configuration","next","strp")}
  if(s===1){h='<div class="ep-awcfg">'+awF("dname","Device Name",{hint:"Name for the device in ThingsBoard"})+'<div class="ep-awpanel"><div class="ep-awpanel-t">ThingsBoard connection</div>'+awF("host","MQTT host",{ro:1,hint:"Set by the platform. The device connects to this host."})+'</div></div>';
    foot=awB("Back","back","txt")+'<span class="flex-1"></span>'+awB("Cancel","cancel","txt")+awB("Next: Provisioning","next","strp")}
  if(s===2){var run=AW.prov==="run",P=run?[["Device Profile",it.n,"In progress"],["Device",f.dname.trim()||it.n,"In progress"],["Dashboard",it.n+" Monitor","In progress"]]:(AW.plist||[]);
    h='<ul class="ep-awprov" aria-live="polite">'+P.map(function(p){var st=p[2],cl=st==="Failed"?"fail":st==="In progress"?"run":st==="Unchanged"?"same":"ok";
      return '<li class="'+cl+'">'+(cl==="run"?'<i class="sp"></i>':mi(cl==="fail"?"error":cl==="same"?"remove_circle_outline":"check_circle"))+'<span class="nm">'+p[0]+' — '+awEsc(p[1])+(p[3]?': '+p[3]:'')+'</span><span class="stx">'+st+'</span></li>'}).join("")+'</ul>'+
      (AW.prov==="err"?'<div class="ep-awproverr" role="alert">'+mi("error")+'<span>Maximum allowed devices limit reached! Nothing was installed.</span></div>':'');
    foot=awB("Back","back","txt",run)+'<span class="flex-1"></span>'+(AW.prov==="err"?awB("Close","cancel","txt")+awB("Try again","retry","pri"):awB(run?"Cancel":"Close",run?"cancel":"done","txt",run)+awB("Next: Run Script & Verify","next","strp",run))}
  if(s===3){h='<p class="ep-awlead">Your ThingsBoard resources have been created. Now run the Python script on your '+awEsc(it.n)+' to start sending data.</p>'+
      awSec(1,"Create the Script",'<p>SSH into your '+awEsc(it.n)+' and create a project directory:</p>'+awCmd("mkdir ~/"+dir+" && cd ~/"+dir)+'<p>Create the main.py file:</p>'+awCmd("nano main.py")+'<p>Paste the following script:</p>'+awCmd(AWPI.script.replace("$TOKEN",AW.tok).replace("$HOST",f.host),"main.py","Python","tall")+'<p>Press <b>Ctrl+O</b>, <b>Enter</b> to save, and <b>Ctrl+X</b> to exit.</p>')+
      awSec(2,"Run the Script",awCmd("python main.py")+'<p>You should see debug output showing the MQTT connection and telemetry data being sent every 60 seconds:</p>'+awCmd("Connecting to ThingsBoard...\nConnected to ThingsBoard\n{'ip_address': '192.168.1.xxx', 'macaddress': 'aa:bb:cc:dd:ee:ff'} {'cpu_usage': 12.5, ...}","Output","Text"))+
      awSec(3,"Verify the Device Data",'<ul><li>Open the <b>'+awEsc(it.n)+'</b> dashboard in ThingsBoard.</li><li>Verify that CPU usage, RAM usage, disk usage, and other system metrics are displayed correctly.</li></ul>')+
      awSec(4,"Run as a Background Service (Optional)",'<p>To keep the script running after you close the SSH session:</p>'+awCmd("nohup python main.py > /dev/null 2>&1 &"))+
      '<div class="ep-awts"><div class="ep-awts-t">'+mi("help_outline")+'<span>Troubleshooting</span></div><ul><li><b>Connection refused:</b> Ensure your device has network access and can reach your ThingsBoard server. If you are running ThingsBoard locally (e.g., on a separate PC or server in your network), you must manually change the host in <code>main.py</code>. Replace <code>localhost</code> with your server&#39;s actual IP address (e.g., <code>192.168.x.x</code>). Test with <code>ping &lt;thingsboard-local-ip-address&gt;</code>.</li><li><b>No data in ThingsBoard:</b> Check the script console output for authentication or connection errors. Verify the access token is correct.</li><li><b>pip3 install fails:</b> Try <code>pip3 install --user tb-mqtt-client</code> or use a virtual environment.</li><li><b>Permission errors on /proc/stat:</b> Run the script with <code>sudo python3 main.py</code> if system metrics fail to read.</li></ul></div>';
    foot=awB("Back","back","txt")+'<span class="flex-1"></span>'+awB("Close","done","txt")+awB("Open Dashboard","dash","pri")}
  awShell({title:'Connect "'+awEsc(it.n)+'"',cls:"ep-aw-conn",x:AW.prov==="ok"?"done":"cancel",xdis:AW.prov==="run",top:awSteps(L.map(function(l){return [l]}),s,{bottom:1,icon:"done",lock:1,done:function(i){return i<s}}),body:'<div class="ep-awdoc">'+h+'</div>',foot:'<div class="ep-aw-row">'+(/flex-1/.test(foot)?"":'<span class="flex-1"></span>')+foot+'</div>'})}

/* Overview with nothing pinned: no button and no dialog — a small picture of the row control that does the pinning, and the hint can be closed for good. */
function pinEmptyHtml(){return '<div class="eph-pinempty eph-pinhint"><div class="eph-pinill" aria-hidden="true">'+[0,1,0].map(function(on){return '<div class="r'+(on?" on":"")+'"><i class="b1"></i><i class="b2"></i><span class="flex-1"></span>'+(on?'<span class="pb">'+mi("star")+'</span>':'')+mi("more_vert")+'</div>'}).join("")+'</div>'+
  '<div class="t"><b>Pin keys to see them here</b><span>In <a class="ep-link" data-pingo="Latest telemetry" href="#">Latest telemetry</a> or <a class="ep-link" data-pingo="Attributes" href="#">Attributes</a>, point at a row and press the pin. Pinned keys show on Overview with the latest value and history.</span></div>'+
  '<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-pinx" data-pinhide title="Hide this hint" aria-label="Hide this hint">'+mi("close")+'</button></div>'}
var pinEmptyFixHint=pinEmptyFix;pinEmptyFix=function(){if(S.pinHintOff){$$(".eph-pinemptysec").forEach(function(x){x.remove()});return}return pinEmptyFixHint.apply(this,arguments)};
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var b;
  if(t.closest("[data-pinhide]")){ev.preventDefault();ev.stopPropagation();S.pinHintOff=1;save();pinEmptyFix();return}
  if((b=t.closest("[data-pingo]"))){ev.preventDefault();ev.stopPropagation();var sc=b.closest("#egDrawer,#epPage"),tb=sc&&sc.querySelector('[data-gtab="'+b.getAttribute("data-pingo")+'"]');if(tb)tb.click()}},true);


/* ===== 18.12 review: Check connectivity always shows the protocol. With one protocol it is a disabled field with the reason,
   so "no choice" reads as a fact about this device and not as a missing control. (The platform hides the switch in that case.) ===== */
var dlgConnOne=dlgConn;dlgConn=function(r){dlgConnOne(r);try{var d=$(".ep-dlg-conn"),cfg=d&&d.querySelector(".ep-cfg");if(!cfg||cfg.querySelector("[data-connproto]"))return;var ps=connProtos(r);if(ps.length!==1)return;
  var why=devTransport(r)!=="DEFAULT"?"Set by the device profile":"The only protocol these credentials allow";
  cfg.insertAdjacentHTML("afterbegin",gSelectHtml("Protocol",ps,ps[0],'data-connproto disabled aria-describedby="epConnWhy" title="'+why+'"')+'<span class="ep-cnote" id="epConnWhy">'+why+'</span>')}catch(e){}};
DLGMAP["check connectivity"]=(function(){return function(r){var al=connProtos(r);DLG.proto=al.indexOf("MQTT")>=0?"MQTT":al[0];DLG.sec="noSec";DLG.osUi=userOS();DLG.os=DLG.osUi;dlgConn(r)}})();

/* The protocols come from the transport type of the device's profile (the "Transport type" column of Device profiles), not from the profile's name:
   Default = HTTP, MQTT and CoAP; MQTT = MQTT only. Before, only the profile named "default" offered a choice. */
devTransport=function(r){var p=null;try{p=awProfOf((r&&r.p)||"default")}catch(e){}return p&&p.tt==="MQTT"?"MQTT":"DEFAULT"};

/* ===== 18.12: deep links. index.html#go-<name> opens one screen, tab or dialog; the weekly report uses them for "Open in prototype".
   A route = a base state (entity, screen, row) and a few clicks on the real controls, so a link always shows what the prototype really does. ===== */
(function(){
  var Q=function(x){return document.querySelector(x)},QA=function(x){return [].slice.call(document.querySelectorAll(x))};
  var vis=function(e){return !!e&&(!!e.offsetParent||getComputedStyle(e).position==="fixed")};
  var clk=function(x){var e=QA(x).filter(vis)[0]||Q(x);if(e)e.click();return !!e};
  var byText=function(re,scope){var sc=scope||"body",e=QA(sc+" button,"+sc+" a,"+sc+" [role=menuitem],"+sc+" [data-addm]").filter(function(e){return vis(e)&&new RegExp(re).test((e.title||"")+" "+e.textContent.trim())})[0];if(e)e.click();return !!e};
  var type=function(x,v){var e=Q(x);if(!e)return;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,v);e.dispatchEvent(new Event("input",{bubbles:true}))};
  var scope=function(){return S.screen==="page"?"#epPage":"#egDrawer"};
  var tab=function(t){return function(){return clk(scope()+' [data-gtab="'+t+'"]')}};
  var into=function(x){return function(){var e=Q(scope()+" "+x);if(e)e.scrollIntoView({block:"start"})}};
  var rows=function(n){return function(){var rs=QA(scope()+" tbody tr");if(rs.length<n)return false;for(var i=0;i<n;i++){var c=rs[i];if(c)(c.querySelector(".eg-tdbox,input")||c.cells[0]).click()}}};
  var add=function(t){return [".ep-addbtn",'[data-addm="'+t+'"]']};
  var groupsOpen=function(){var e=Q(scope()+" .ep-gmore button")||Q(scope()+" .ep-gmore");if(e&&!/^Hide/.test(e.textContent.trim()))e.click()};   /* Organization / Processing / Firmware behind "Show ..." */
  var grpMenu=function(){var m=QA("#epGrpNav [data-gmenu]");(m[3]||m[1]||m[0]||{click:function(){}}).click()};
  var DEV="device:CO2 Display Lite Temperature and Humidity Sensor";
  var LIST={screen:"list"},GRP={screen:"list",gtc:0},PROF={ent:"deviceProfile",screen:"list",row:0},PPAN={ent:"deviceProfile",screen:"panel",row:0};
  var GO={
    "dev-list":{b:LIST},"grp-col":{b:GRP},"grp-add":{b:GRP,s:["#epGrpNav .ep-tgadd"]},"grp-menu":{b:GRP,s:[grpMenu]},"grp-details":{b:GRP,s:[grpMenu,function(){return byText("Entity group details")}]},
    "dev-filter":{b:LIST,s:[function(){return byText("filter_list","#epTbLeft")}]},
    "add-menu":{b:LIST,s:[".ep-addbtn"]},"add-dev":{b:LIST,s:add("Add new device")},
    "add-created":{b:LIST,s:add("Add new device").concat([function(){if(!Q('[data-awf="name"]'))return false;type('[data-awf="name"]',"Thermostat T-204")},'.ep-dlg [data-aw="add"]',900])},
    "add-import":{b:LIST,s:add("Import device")},"add-hub":{b:LIST,s:add("Add from IoT Hub")},
    "dev-panel":{},"overview":{},"health":{},"details":{},"sections":{s:[groupsOpen,into(".eph-dsecs2")]},"telemetry":{s:[into(".eph-pinwrap")]},"alarms-lanes":{s:[into(".eph-tlx")]},
    "alarm-details":{s:[tab("Alarms"),"#egDrawer .ep-lr-al tbody tr"]},
    "kv-add":{s:[tab("Attributes"),'#egDrawer .ep-body button[title="Add attribute"]']},"gw-dlg":{s:["#egDrawer [data-gwset]"]},
    "sel-island":{s:[tab("Latest telemetry"),rows(2)]},"ai-dash":{s:[tab("Latest telemetry"),'#egDrawer [data-selact="ai"]',rows(2)]},
    "cred-dlg":{b:LIST,s:[function(){var e=QA('#egTable mat-row button[data-menu="rowacts"]')[3];if(!e)return false;e.click()},function(){return byText("Manage credentials",".ep2-menu")}]},
    "skeleton":{s:[function(){var o=S.skhold;S.skhold="hold";show();setTimeout(function(){S.skhold=o;show()},9000)}]},   /* held for a few seconds, not saved */
    "pin-empty":{b:{fav:{t:[],a:[]}}},"attrs-card":{b:{fav:{t:[],a:["installationSite","serialNumber","fwVersion"]}},s:[into(".eph-pinwrap")]},
    "tab-attributes":{s:[tab("Attributes")]},"tab-telemetry":{s:[tab("Latest telemetry")]},"tab-alarms":{s:[tab("Alarms")]},"tab-logic":{s:[tab("Logic")]},"tab-relations":{s:[tab("Relations")]},"tab-activity":{s:[tab("Activity")]},
    "widget-mode":{s:[tab("Latest telemetry"),'#egDrawer [data-selact="widget"]',rows(2),'#epSelIsl [data-selm="done"]',500]},
    "widget-add":{s:[tab("Latest telemetry"),'#egDrawer [data-selact="widget"]',rows(2),'#epSelIsl [data-selm="done"]',600,'.ep-dlg [data-dlg="nwnext"]']},
    "rel-add":{s:[tab("Relations"),"#egDrawer [data-reladd]"]},
    "check-conn":{s:['#egDrawer [data-act="Check connectivity"]']},"delete":{s:["#egDrawer .eph-delmore",".mat-mdc-menu-item.ep2-danger"]},"header-menu":{s:["#egDrawer .eph-delmore"]},
    "dev-page":{b:{screen:"page"}},"rule-chain":{b:{screen:"page"},s:[function(){rcOpen("Root Rule Chain")}]},
    "prof-list":{b:PROF},"prof-addmenu":{b:PROF,s:[".ep-addbtn"]},"prof-add":{b:PROF,s:add("Create new device profile")},
    "prof-panel":{b:PPAN},"prof-proc":{b:PPAN,s:[function(){var e=QA("#egDrawer .epd-sec").filter(function(x){return /Processing/.test((x.querySelector(".epd-sech,.epd-head,h3")||x).textContent.slice(0,40))})[0];if(e)e.scrollIntoView({block:"start"})}]}
  };
  var busy=0;
  function run(name){var r=GO[name];if(!r||busy)return;busy=1;var b=r.b||{};
    QA(".ep-dlg-bd,.ep-menu,.tb-hmenu").forEach(function(x){x.remove()});try{AW=null}catch(e){}
    S.ent=b.ent||"device";S.screen=b.screen||"panel";S.row=b.row==null?(S.ent==="device"?3:0):b.row;S.gtab="";S.sub="";S.gtc=b.gtc==null?1:b.gtc;S.racth="rows";S.tab=0;S.edit="0";
    if(S.ent==="device"){S.fav=S.fav||{};if(b.fav){S.fav[DEV]=b.fav;S.pinHintOff=0}else if(S.fav[DEV]&&!S.fav[DEV].t.length&&!S.fav[DEV].a.length)delete S.fav[DEV]}
    save();show();
    var tidy=function(){QA(".ep-entwin.open").forEach(function(w){w.classList.remove("open")})};tidy();   /* a deep link shows the screen itself: the floating Entity window is folded (not saved, it is back on the next plain load) */
    /* a step is a selector to click, a function, or a pause in ms; a click that finds nothing yet is retried for up to 6 s (the page may still be drawing) */
    window.__epGoDone=null;var bad=[],si=0;   /* window.__epGoDone = {route, failed}: set when the route has run; `failed` lists the steps that never found their control */
    var st=(r.s||[]).slice(),tries=0,next=function(){var x=st[0];if(x==null){busy=0;tidy();window.__epGoDone={route:name,failed:bad.length?bad.join(", "):""};return}var ok=true,wait=420;try{if(typeof x==="number")wait=x;else if(typeof x==="string")ok=!!QA(x).filter(vis)[0]&&clk(x);else ok=x()!==false}catch(e){ok=false}
      if(!ok&&tries++<40){setTimeout(next,150);return}if(!ok)bad.push("step "+(si+1)+(typeof x==="string"?" "+x:""));si++;tries=0;st.shift();setTimeout(next,wait)};
    setTimeout(next,450)}
  function fromHash(){var m=/^#go-([a-z0-9-]+)$/.exec(location.hash||"");if(m)run(m[1])}
  window.epGo=run;window.epGoRoutes=function(){return Object.keys(GO)};
  window.addEventListener("hashchange",fromHash);
  if(document.readyState==="complete")setTimeout(fromHash,500);else window.addEventListener("load",function(){setTimeout(fromHash,500)});
})();


/* 18.12 review: "Connection & data" is not shown when it has no rows — nothing pinned and no alarm lanes (the Connection lane itself is not drawn any more). Only its header with the period switch and the time axis was left. */
function tlEmptyFix(){$$(":is(#egDrawer,#epPage) .eph-pinwrap").forEach(function(w){var any=[].some.call(w.querySelectorAll(".eph-tl-lane:not(.eph-tl-conn),.eph-favrow,.eph-pincard,.eph-attrc"),function(l){return getComputedStyle(l).display!=="none"});
  if(w.classList.contains("eph-tlnone")===any)w.classList.toggle("eph-tlnone",!any)})}
var pinEmptyFixTl=pinEmptyFix;pinEmptyFix=function(){var x=pinEmptyFixTl.apply(this,arguments);try{tlEmptyFix()}catch(e){}return x};

/* ===== 18.12 review: Inline variant — the Credentials row has its own pencil like every other editable row.
   It opens the credentials editor in place with ✓ / ✕ at the row end (the "conn" block, so the rows around it keep their order). ===== */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.eph-crrow .eph-fpen');if(!b||S.racth!=="head")return;
  ev.preventDefault();ev.stopPropagation();FSNAP={};S.dBlk="conn";S.dEdit=0;S.dField="Credentials";save();show()},true);
/* the field style hides every other row of the block in edit; Connectivity is moved out of the credentials frame afterwards and must stay visible */
function credPenFix(){try{if(!(S.dBlk==="conn"&&S.dField==="Credentials"))return;$$(":is(#egDrawer,#epPage) .eph-cnrow").forEach(function(x){if(x.style.display==="none")x.style.display=""})}catch(e){}}
var showCPF=show;show=function(){var r=showCPF.apply(this,arguments);credPenFix();return r};

/* ===== 18.12 review: Alarm details is an information card, not a form — key / value rows as in Details instead of read-only inputs.
   Assignee stays the one control; Activity with comments is back (as in the platform's alarm details). ===== */
var ALDC={},ALDK="";
var ALDSEV={critical:["#d12730","rgba(209,39,48,.1)"],major:["#f36900","rgba(243,105,0,.1)"],minor:["#b97400","rgba(255,162,10,.14)"],warning:["#b26500","rgba(178,101,0,.1)"]};
var ALDUSERS=[["","Unassigned"],["Tenant Admin","Tenant Admin"]];
function aldInit(n){return n.split(/\s+/).map(function(w){return w.charAt(0)}).join("").slice(0,2).toUpperCase()}
function aldListH(){var d=ALDC[ALDK]||{cm:[]},l=d.cm.slice();if(!d.asc)l.reverse();
  return l.length?l.map(function(c){return '<div class="ep-alc-i"><span class="ep-alc-av">'+aldInit(c.a)+'</span><div class="ep-alc-b"><div class="ep-alc-m"><b>'+q(c.a)+'</b><span>'+q(c.t)+'</span></div><div class="ep-alc-t">'+q(c.m)+'</div></div></div>'}).join(""):'<div class="ep-alc-e">No comments yet</div>'}
function aldSortSync(){var d=ALDC[ALDK]||{},b=document.querySelector(".ep-dlg-ald [data-aldsort]");if(!b)return;var t=d.asc?"Oldest first":"Newest first";b.title=t;b.setAttribute("aria-label","Sort comments: "+t);b.classList.toggle("asc",!!d.asc)}
alDetails=function(x){var r=E().rows[S.row]||{},sv=ALSEV[x.sev]||ALSEV.warning,sc=ALDSEV[x.sev]||ALDSEV.warning,W=window.TLWIN||1440,st=tAt(Math.max(-30,x.a),W),act=x.b==null,end=act?NOW:tAt(x.b,W);
  ALDK=(r.n||"")+"|"+x.n+"|"+x.a;var d=ALDC[ALDK]=ALDC[ALDK]||{as:"",cm:[],asc:false};
  var row=function(l,v,cls){return '<div class="ep-ald-r'+(cls?" "+cls:"")+'"><span class="k">'+l+'</span><span class="v">'+v+'</span></div>'};
  var body='<div class="ep-ald2">'+row("Originator",q(r.n||""))+row("Severity",'<span class="ep-ald-chip" style="color:'+sc[0]+';background:'+sc[1]+'">'+sv[0]+'</span>')+
    row("Start time",tsFmt(st))+row("Duration",msDur(end-st))+row("Type",q(x.n))+row("Status",act?"Active Unacknowledged":"Cleared Unacknowledged")+
    row("Assignee",'<select class="ep-ald-sel" data-aldas aria-label="Assignee">'+ALDUSERS.map(function(u){return '<option value="'+q(u[0])+'"'+(u[0]===d.as?" selected":"")+'>'+q(u[1])+'</option>'}).join("")+'</select>',"ctl")+
    '<details class="ep-ald-det" open><summary>Details</summary><pre>{}</pre></details></div>'+
    '<div class="ep-alc"><div class="ep-alc-h"><span>Activity</span><span class="flex-1"></span><button type="button" class="ep-ib ep-ib-md" data-aldsort>'+mi("sort")+'</button></div>'+
    '<div class="ep-alc-list" aria-live="polite">'+aldListH()+'</div>'+
    '<div class="ep-alc-add"><span class="ep-alc-av">'+aldInit("Tenant Admin")+'</span><input class="ep-alc-in" data-aldin data-ph="1" placeholder="Add a comment…" aria-label="Add a comment" autocomplete="off"><button type="button" class="ep-ib ep-ib-md" data-aldsend title="Send comment" aria-label="Send comment" disabled>'+mi("send")+'</button></div></div>';
  dlgOpen("Alarm details",body,'<span class="flex-1"></span>'+dlgBtn("Acknowledge","alack")+(act?dlgBtn("Clear","alclr",1):""),"ep-dlg-ald");aldSortSync()};
function aldSend(){var i=document.querySelector(".ep-dlg-ald [data-aldin]"),d=ALDC[ALDK];if(!i||!d)return;var t=i.value.trim();if(!t)return;
  d.cm.push({a:"Tenant Admin",t:"Just now",m:t});i.value="";var b=document.querySelector(".ep-dlg-ald [data-aldsend]");if(b)b.disabled=true;
  var l=document.querySelector(".ep-dlg-ald .ep-alc-list");if(l){l.innerHTML=aldListH();l.scrollTop=d.asc?l.scrollHeight:0}i.focus()}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest||!t.closest(".ep-dlg-ald"))return;
  if(t.closest("[data-aldsend]")){ev.preventDefault();aldSend();return}
  if(t.closest("[data-aldsort]")){ev.preventDefault();var d=ALDC[ALDK];if(!d)return;d.asc=!d.asc;var l=document.querySelector(".ep-dlg-ald .ep-alc-list");if(l)l.innerHTML=aldListH();aldSortSync()}});
document.addEventListener("input",function(ev){var t=ev.target;if(!t.matches||!t.matches(".ep-dlg-ald [data-aldin]"))return;var b=document.querySelector(".ep-dlg-ald [data-aldsend]");if(b)b.disabled=!t.value.trim()});
document.addEventListener("keydown",function(ev){var t=ev.target;if(ev.key!=="Enter"||!t.matches||!t.matches(".ep-dlg-ald [data-aldin]"))return;ev.preventDefault();ev.stopPropagation();aldSend()},true);
document.addEventListener("change",function(ev){var t=ev.target;if(!t.matches||!t.matches(".ep-dlg-ald [data-aldas]"))return;var d=ALDC[ALDK];if(d)d.as=t.value});

/* ===== 18.12 review: the closed "Pin keys to see them here" hint used to stay closed for good (it was saved with the state),
   so Overview with nothing pinned looked empty on every later visit. Closing now lasts until the page is reloaded. ===== */
if(S.pinHintOff){S.pinHintOff=0;save();setTimeout(function(){try{show()}catch(e){}},0)}

/* ===== 18.12 perf: the same results with fewer forced layouts. Each of these read geometry right after writing to the DOM, once per lane,
   so every lane made the browser restyle the whole page (the list keeps 300 rows in it). Now all reads happen first, then all writes. ===== */
tlAreas=function(root){$$(".eph-tl").forEach(function(t){var on=S.tlm==="chart";if(t.classList.contains("eph-tl-chart")!==on)t.classList.toggle("eph-tl-chart",on)});if(S.tlm!=="chart")return;
  var jobs=[];(root||document).querySelectorAll(".eph-tl-chart .eph-tl-lane:not(.eph-tl-attr):not(.eph-tl-fleet) .pl svg polyline").forEach(function(pl){
    var pv=pl.previousElementSibling;if(pv&&pv.classList&&pv.classList.contains("eph-tl-area"))return;var P=(pl.getAttribute("points")||"").trim().split(/\s+/);if(P.length<2)return;
    var sv=pl.closest("svg").getBoundingClientRect(),yb=28*(pl.closest(".pl").parentNode.getBoundingClientRect().bottom-sv.top)/Math.max(1,sv.height);if(!isFinite(yb)||yb<28)yb=28;jobs.push([pl,P,yb])});
  jobs.forEach(function(j){var pl=j[0],P=j[1],yb=j[2],x0=P[0].split(",")[0],x1=P[P.length-1].split(",")[0],g=document.createElementNS("http://www.w3.org/2000/svg","polygon");g.setAttribute("class","eph-tl-area");
    g.setAttribute("points",x0+","+yb.toFixed(1)+" "+P.join(" ")+" "+x1+","+yb.toFixed(1));pl.parentNode.insertBefore(g,pl)})};
tlSyncCur=function(tl){try{var cur=tl.querySelector(":scope>.eph-tl-cursor");if(!cur)return;
  var pls=[].slice.call(tl.querySelectorAll(".eph-tl-lane>.eph-tl-zc,.eph-tl-lane>.pl")),ls=pls.map(function(pl){var l=pl.querySelector(":scope>i.eph-plcur");if(!l){l=document.createElement("i");l.className="eph-plcur";pl.appendChild(l)}return l});
  var cs=getComputedStyle(cur),hid=cs.display==="none",cr=cur.getBoundingClientRect(),x=cr.left+cr.width/2;
  var rs=pls.map(function(pl){return [pl.getBoundingClientRect(),!!pl.closest(".eph-tl-hid")]});
  pls.forEach(function(pl,i){var r=rs[i][0],d=x-r.left,on=!hid&&r.width>0&&d>=-1&&d<=r.width+1&&!rs[i][1],l=ls[i];l.style.display=on?"block":"none";if(on)l.style.left=Math.max(0,Math.min(r.width,d))+"px"})}catch(e){}};

epStep(function(){tlSyncAll()});

/* ===== 18.12, reworked 23.12: the change tree is a page of its own beside the prototype (tree/index.html with its data and screenshots — none of
   it is in this file). One button in the bottom tools bar goes to that page; the tree has "Prototype" to come back and "Open in prototype"
   links (index.html#go-<route>).
   24.12: the button is always in the bar, also in a file preview, and says which day the report covers ("Report 23.12"). The day comes from
   tree/week.js, read when the page opens; if that file cannot be reached (a single-file preview), the day baked in at build time is shown
   and a click explains where the tree is instead of leading to a missing page. ===== */
(function(){var URLT="tree/index.html",DAY=(typeof EP_TREE_DAY!=="undefined"&&EP_TREE_DAY)||"",avail=null;
  var IC='<svg viewBox="0 0 24 24"><path d="M6 4v12a2 2 0 0 0 2 2h4M6 9h6"/><rect x="12" y="6.5" width="7" height="5" rx="1.5"/><rect x="12" y="15.5" width="7" height="5" rx="1.5"/></svg>';
  var WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function longDay(d){try{var t=new Date(d+"T12:00:00Z");return WD[t.getUTCDay()]+" "+t.getUTCDate()+" "+MN[t.getUTCMonth()]+" "+t.getUTCFullYear()}catch(e){return d}}
  function paint(){var b=document.getElementById("epTreeBtn");if(!b)return;var l=b.querySelector(".l"),tx=DAY?"Report "+DAY.slice(8,10)+"."+DAY.slice(5,7):"Report";if(l&&l.textContent!==tx)l.textContent=tx;
    var tt="Change tree: the report"+(DAY?" for "+longDay(DAY):"")+" — what changed this week, day by day, with screenshots. Opens as a separate page";if(b.title!==tt)b.title=tt;b.setAttribute("aria-label",tt)}
  function ensureBtn(){if(document.getElementById("epTreeBtn"))return;var ab=document.getElementById("pdAbBtn");if(!ab)return;
    var b=document.createElement("button");b.type="button";b.id="epTreeBtn";b.className="pd-btn pd-cmp ep-treebtn";b.innerHTML=IC+'<span class="l"></span>';ab.parentNode.insertBefore(b,ab);paint()}
  function note(){var o=document.getElementById("epTreeNote");if(o)o.remove();var x=document.createElement("div");x.id="epTreeNote";x.className="ep-toast ep-treenote";x.setAttribute("role","status");
    x.textContent="The change tree"+(DAY?" (report for "+longDay(DAY)+")":"")+" is a separate page, tree/index.html. It opens from the published prototype or from the repo folder; this preview holds one file only.";
    document.body.appendChild(x);setTimeout(function(){x.classList.add("out")},7000);setTimeout(function(){x.remove()},7400)}
  function open(){if(avail===false){note();return}try{location.href=URLT}catch(e){}}
  document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;if(t.closest("#epTreeBtn")){ev.preventDefault();ev.stopPropagation();open()}},true);
  /* the tree's own week.js says which day the report covers and proves the tree is reachable from here */
  try{var sc=document.createElement("script");sc.src="tree/week.js";sc.async=true;
    sc.onload=function(){var W=window.WEEK;avail=!!(W&&W.days);if(!avail)return;var d="";W.days.forEach(function(x){if(x.commit)d=x.date});if(d){DAY=d;paint()}};
    sc.onerror=function(){avail=false};document.head.appendChild(sc)}catch(e){avail=false}
  window.epTreeOpen=open;
  ensureBtn();setTimeout(ensureBtn,700);setTimeout(ensureBtn,2500);if(location.hash==="#tree")open()})();


/* ===== 18.12 cleanup, stage 1: the settle pass. Steps run in the order they were registered, twice (a later step can prepare what an
   earlier one needs). One observer is left for changes made outside show() (dialogs, menus, a time range switch); it is guarded
   so a step that keeps changing the DOM cannot spin the page. ===== */
/* dev aid: time of each settle step (console: epProf()) */
window.epProf=function(){var o=[];EP_BUSY=1;try{EPS.forEach(function(f,i){var t=performance.now();try{f()}catch(e){}o.push([Math.round((performance.now()-t)*10)/10,f.name||("#"+i)])})}finally{EP_BUSY=0}o.sort(function(a,b){return b[0]-a[0]});return o};
var EP_BUSY=0;
/* 23.12: the steps' own DOM changes no longer start another pass right away (that made every click cost 4–5 passes);
   they are dropped from the observer's queue, and one quiet pass follows shortly after to settle anything left. */
var EP_MO=null,EP_TR=0;
function epSettle(tr){if(EP_BUSY)return;EP_BUSY=1;var __t=performance.now();window.__epN=(window.__epN||0)+1;try{for(var p=0;p<(tr==="trail"?1:2);p++)for(var i=0;i<EPS.length;i++){try{EPS[i]()}catch(e){}}}finally{EP_BUSY=0;try{if(EP_MO)EP_MO.takeRecords()}catch(e){}window.__epT=(window.__epT||0)+(performance.now()-__t)}
  if(tr!=="trail"){clearTimeout(EP_TR);EP_TR=setTimeout(function(){epSettle("trail")},140)}}
var showSettle=show;show=function(){var r=showSettle.apply(this,arguments);epSettle();return r};
/* 23.12: changes that cannot need a settle are skipped — the parser adding the next <script> or text to <body> while the page loads
   (each of them used to cost a full pass), and anything inside the designer panel and the prototype's own tools */
function epMoReal(recs){try{for(var i=0;i<recs.length;i++){var r=recs[i],t=r.target;if(!t||t.nodeType!==1)continue;var tn=t.nodeName;if(tn==="SCRIPT"||tn==="STYLE"||tn==="HEAD")continue;
    if(t.closest&&t.closest("#pd,.pd,#epPreName,#epVer,#epNewVer,#epStale"))continue;
    var ns=[].slice.call(r.addedNodes).concat([].slice.call(r.removedNodes)),real=false;
    for(var j=0;j<ns.length;j++){var x=ns[j];if(x.nodeType===1){var xn=x.nodeName;if(xn==="SCRIPT"||xn==="STYLE"||xn==="LINK")continue;if(x.id==="pd"||x.id==="epVer"||x.id==="epNewVer")continue;real=true;break}
      if(x.nodeType===3&&t!==document.body&&/\S/.test(x.nodeValue||"")){real=true;break}}
    if(real)return true}}catch(e){return true}return false}
(function(){var q=0,n=0,t0=0;try{(EP_MO=new MutationObserver(function(recs){if(q||EP_BUSY)return;if(!epMoReal(recs))return;var now=Date.now();if(now-t0>400){t0=now;n=0}if(++n>12)return;q=1;Promise.resolve().then(function(){q=0;epSettle()})})).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}})();
epSettle();addEventListener("load",function(){epSettle()},{once:true});

/* 18.12 cleanup, stage 1: the timeline is rendered in its chart look from the start (the class used to be added after the render,
   so without that step the old connection lane and line charts showed) */
var favCardChartCls=favCard;favCard=function(r){var h=favCardChartCls(r);if(!h||S.tlm!=="chart")return h;
  return h.replace(/<div class="eph-tl((?: [\w-]+)*)"/g,function(m,c){return /(^| )eph-tl-chart( |$)/.test(c)?m:'<div class="eph-tl'+c+' eph-tl-chart"'})};


/* ===== 21.12: the device shows only what the platform has — State: Active / Inactive (the "active" flag of the device state service).
   There is no Connected / Disconnected status in the product, so the prototype does not show one. A device added in this session has
   had no activity yet. ===== */
function devIsNew(r){try{return ((S.added||{}).device||[]).some(function(x){return x.n===r.n})}catch(e){return false}}
var overviewHState=overviewH;overviewH=function(r){var h=overviewHState(r);if(!h||S.ent!=="device"||!r||!devIsNew(r)||h.indexOf("eph-cnrow")<0)return h;
  return h.replace(/(<span class="eph-cnv"><span>)<b class="eph-cn-(?:on|off)">(?:Active|Inactive)<\/b>/,'$1<b class="eph-cn-off">Inactive</b> <span class="eph-dim">no activity yet</span>')};
var factsHTMLState=factsHTML;factsHTML=function(r){var h=factsHTMLState(r);if(!h||S.ent!=="device"||!r||!devIsNew(r))return h;
  return h.replace(/(<span class="eph-fchip eph-fhc[^"]*"><b>)(?:Active|Inactive)(<\/b>)(<i>[^<]*<\/i>)?/,function(m,a,c){return a+"Inactive"+c+'<i> · no activity yet</i>'})};

/* ===== 21.12 review: every dropdown opens the Material 3 menu (.ep-mselp), never the operating system's own list.
   A native <select> keeps its place and look as the field; only its popup is replaced, so no form layout changes.
   Selects already turned into .ep-msel buttons (section edit) use the same panel. ===== */
var NSEL_LAST=null;
var mselCloseN=mselClose;mselClose=function(){if(MSEL)NSEL_LAST={b:MSEL.b,t:Date.now()};return mselCloseN.apply(this,arguments)};
function nselOk(s){return s&&s.tagName==="SELECT"&&!s.multiple&&!s.disabled&&!s.classList.contains("ep-msel-n")&&!s.hasAttribute("data-gaddsel")}
function nselOpen(s){var items=[].map.call(s.options,function(o){return {v:o.value,t:o.textContent,hid:o.hidden||(o.disabled&&o.value==="")}}).filter(function(x){return !x.hid});
  mselOpen(s,items,s.value,function(v){mselClose();if(s.value!==v){s.value=v;s.dispatchEvent(new Event("input",{bubbles:true}));s.dispatchEvent(new Event("change",{bubbles:true}))}try{if(s.isConnected)s.focus()}catch(e){}});
  if(MSEL){MSEL.p.classList.add("ep-mselp-n");var f=MSEL.p.querySelector(".sel")||MSEL.p.querySelector(".ep-mselo");if(f)try{f.focus({preventScroll:true})}catch(e){}}}
document.addEventListener("mousedown",function(ev){if(ev.button)return;var s=ev.target.closest&&ev.target.closest("select");if(!nselOk(s))return;ev.preventDefault();
  var again=NSEL_LAST&&NSEL_LAST.b===s&&Date.now()-NSEL_LAST.t<80;try{s.focus()}catch(e){}if(!again)nselOpen(s)},true);
document.addEventListener("keydown",function(ev){var s=ev.target;if(MSEL||!nselOk(s))return;if(ev.key===" "||ev.key==="Enter"||ev.key==="ArrowDown"||ev.key==="ArrowUp"){ev.preventDefault();ev.stopPropagation();nselOpen(s)}},true);

/* ===== 21.12 review: widget mode ("Create widget") belongs to the table it was opened on. Leaving that tab, sub-tab, row, entity,
   group or screen closes it; before this it stayed on and covered the first table of any other tab. ===== */
function wmCtx(){return [S.screen,S.ent,S.row,S.grp||"",S.tab,S.gtab,S.sub||""].join("|")}
var wmRenderC=wmRender;wmRender=function(){if(S.wm&&!S.wm.ctx)S.wm.ctx=wmCtx();return wmRenderC.apply(this,arguments)};
var showWMC=show;show=function(){if(S.wm&&S.wm.ctx&&S.wm.ctx!==wmCtx()){S.wm=null;save()}return showWMC.apply(this,arguments)};
if(S.wm&&!S.wm.ctx){S.wm=null;save();try{show()}catch(e){}}


/* ===== 21.12 review: Add attribute / Add telemetry / Edit value dialogs.
   Platform (ui-ngx add-attribute-dialog, value-input, edit-attribute-value-panel): the + button of the tab opens "Add attribute" or
   "Add telemetry" — Key*, Value type (String, Integer, Double, Boolean, JSON), the value; Cancel / Add. A row's "Edit value" opens the
   same value editor with Cancel / Update. Attributes can be added to the Server and Shared scopes only.
   Deliberate difference (review): Value type is a radio group, the platform uses a select. Added keys and edited values live in S.kx. ===== */
var KVT=["String","Integer","Double","Boolean","JSON"],KVTIC={String:"title",Integer:"pin",Double:"pin",Boolean:"check_box",JSON:"data_object"};
function kvCtxKey(){var r=rec();return S.ent+"|"+(r?r.n:"")}
function kvGuess(v){v=String(v==null?"":v).trim();if(/^(true|false)$/i.test(v))return "Boolean";if(/^-?\d+$/.test(v))return "Integer";if(/^-?\d*\.\d+$/.test(v))return "Double";if(/^[\[{]/.test(v)){try{JSON.parse(v);return "JSON"}catch(e){}}return "String"}
function kvKeyErr(d){var k=String(d.key||"").trim();if(d.mode!=="add")return "";if(!k)return d.kind==="t"?"Telemetry key is required":"Attribute key is required.";if(k.length>255)return "Key should be less than 256";return ""}
function kvValErr(d){var v=String(d.val==null?"":d.val).trim();if(d.type==="Boolean")return "";if(!v)return d.type+" value is required"+(d.type==="JSON"?".":"");
  if(d.type==="Integer"&&!/^-?\d+$/.test(v))return "Invalid integer value";if(d.type==="Double"&&isNaN(Number(v)))return "Double value is required";if(d.type==="JSON"){try{JSON.parse(v)}catch(e){return "JSON value has an invalid format"}}return ""}
function kvValid(d){return !kvKeyErr(d)&&!kvValErr(d)}
function dlgKV(focus){var d=GD.kv;if(!d)return;var row=function(k,v,cls){return '<div class="ep-gfr'+(cls?' '+cls:'')+'"><span class="k">'+k+'</span><div class="v">'+v+'</div></div>'},err=function(t){return '<div class="ep-kverr">'+(t||"")+'</div>'};
  var types='<div class="ep-rad" role="radiogroup" aria-label="Value type">'+KVT.map(function(t){return '<label><input type="radio" name="kvt" value="'+t+'"'+(d.type===t?' checked':'')+'>'+mi(KVTIC[t])+'<span>'+t+'</span></label>'}).join("")+'</div>';
  var lines=function(v){var n=String(v||"").split("\n").length,o=[];for(var i=1;i<=n;i++)o.push(i);return o.join("\n")};
  var fld=d.type==="Boolean"?'<div class="ep-rad" role="radiogroup" aria-label="Boolean value">'+[["true","True"],["false","False"]].map(function(o){return '<label><input type="radio" name="kvb" value="'+o[0]+'"'+(d.val===o[0]?' checked':'')+'><span>'+o[1]+'</span></label>'}).join("")+'</div>':
    d.type==="JSON"?'<div class="ep-jsoned"><div class="ep-jsoned-h"><span class="l">JSON value*</span><span class="flex-1"></span><button type="button" class="ep-jsbtn" data-kvj="tidy" title="Format the JSON">Tidy</button><button type="button" class="ep-jsbtn" data-kvj="mini" title="Remove spaces and line breaks">Mini</button>'+
      '<button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib ep-jsfull" data-kvj="full" title="'+(d.full?"Exit fullscreen":"Fullscreen")+'">'+mi(d.full?"fullscreen_exit":"fullscreen")+'</button></div>'+
      '<div class="ep-jsoned-b"><pre class="ep-jsoned-g" aria-hidden="true">'+lines(d.val)+'</pre><textarea class="ep-jsoned-t" data-kv="val" spellcheck="false" wrap="off" aria-label="JSON value">'+q(d.val||"")+'</textarea></div></div>'+err(d.tv?kvValErr(d):""):
    '<input class="ep-gfin" data-kv="val" aria-label="'+d.type+' value" '+(d.type==="String"?'type="text"':'type="number" step="'+(d.type==="Double"?"any":"1")+'"')+' value="'+q(d.val||"")+'" autocomplete="off">'+err(d.tv?kvValErr(d):"");
  /* 23.12: the attribute type is picked in the dialog; Server and Shared can be added by hand (as on the platform), Client comes from the device */
  var KSC=[["Server","Server attribute","Stored on the platform only. The device does not see it. Use for data that rules and dashboards need: location, model, thresholds."],["Shared","Shared attribute","Set on the platform and delivered to the device. Use to configure the device remotely: reporting interval, target temperature."]];
  var scp=d.mode==="add"&&d.kind==="a"&&S.ent==="device"?row("Attribute type",'<div class="ep-tcards" role="radiogroup" aria-label="Attribute type">'+KSC.map(function(o){return '<label><input type="radio" name="kvs" value="'+o[0]+'"'+((d.scope||"Server")===o[0]?' checked':'')+'><span class="c"><b>'+o[1]+'</b><span class="d">'+o[2]+'</span></span></label>'}).join("")+'</div><div class="ep-radnote">Client attributes are reported by the device itself, so they cannot be added here.</div>',"ep-kvsc"):"";
  var body='<div class="ep-gform">'+scp+(d.mode==="add"?row("Key*",'<input class="ep-gfin" data-kv="key" aria-label="Key" value="'+q(d.key||"")+'" autocomplete="off">'+err(d.tk?kvKeyErr(d):"")):row("Key",'<b class="ep-kvkey">'+q(d.key)+'</b>'))+
    row("Value type",types)+row(d.type+" value"+(d.type==="Boolean"?"":"*"),fld,d.type==="JSON"?"ep-kvjrow":"")+'</div>';
  dlgOpen(d.mode==="add"?(d.kind==="t"?"Add telemetry":scp?"Add attribute":"Add "+String(d.scope||"Server").toLowerCase()+" attribute"):"Edit value",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn(d.mode==="add"?"Add":"Update","kvgo",1,!kvValid(d)||(d.mode==="edit"&&!d.dirty)),"ep-dlg-gadd ep-dlg-gform ep-dlg-kv"+(d.full&&d.type==="JSON"?" ep-dlg-kvfull":""));
  var f=$(focus==="val"||d.mode!=="add"?'.ep-dlg-kv [data-kv="val"],.ep-dlg-kv input[name="kvb"]:checked':'.ep-dlg-kv [data-kv="key"]');if(f)try{f.focus();if(f.select&&f.type!=="number"&&f.type!=="checkbox")f.select()}catch(e){}}
function kvAddOpen(kind){GD.kv={mode:"add",kind:kind,scope:kind==="a"?(S.ascope||"Server"):"",key:"",type:"String",val:"",open:1};dlgKV()}
function kvEditOpen(R){var td=R.row&&tdN(R.row,3),v=td?(td.dataset.raw||(td.childNodes[0]?td.childNodes[0].textContent:"")):"";v=String(v).trim();var t=kvGuess(v);
  GD.kv={mode:"edit",kind:R.kind==="a"?"a":"t",scope:R.kind==="a"?(S.ascope||"Server"):"",key:R.k,type:t,val:t==="Boolean"?v.toLowerCase():v,open:1};dlgKV()}
function kvSync(){var d=GD.kv;if(!d)return;var b=$('.ep-dlg-kv [data-dlg="kvgo"]');if(b)b.disabled=!kvValid(d)||(d.mode==="edit"&&!d.dirty);
  var ke=$('.ep-dlg-kv [data-kv="key"]'),ve=$('.ep-dlg-kv [data-kv="val"]');if(ke){var e1=ke.closest(".v").querySelector(".ep-kverr"),m1=d.tk?kvKeyErr(d):"";if(e1)e1.textContent=m1;ke.classList.toggle("err",!!m1)}
  if(ve){var e2=ve.closest(".v").querySelector(".ep-kverr"),m2=d.tv?kvValErr(d):"";if(e2)e2.textContent=m2;(ve.closest(".ep-jsoned")||ve).classList.toggle("err",!!m2);
    var g=ve.parentElement.querySelector(".ep-jsoned-g");if(g){var n=ve.value.split("\n").length,o=[];for(var i=1;i<=n;i++)o.push(i);var tx=o.join("\n");if(g.textContent!==tx)g.textContent=tx;g.scrollTop=ve.scrollTop}}}
function kvGo(){var d=GD.kv;if(!d)return;d.tk=d.tv=1;if(!kvValid(d)){kvSync();return}var v=String(d.val).trim();if(d.type==="JSON"){try{v=JSON.stringify(JSON.parse(v))}catch(e){}}if(d.type==="Boolean")v=d.val==="true"?"true":"false";
  S.kx=S.kx||{};var key=kvCtxKey(),list=S.kx[key]=S.kx[key]||[],k=String(d.key).trim(),hit=list.filter(function(e){return e.k===k&&e.kind===d.kind&&(e.scope||"")===(d.scope||"")})[0];
  if(hit)hit.v=v;else list.push({kind:d.kind,scope:d.scope||"",k:k,v:v});if(d.kind==="a"&&d.mode==="add"&&d.scope&&S.ascope!==d.scope)S.ascope=d.scope;GD.kv=null;dlgClose();save();show()}
document.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var ab=t.closest('.eg-tdhead button[title="Add attribute"],.eg-tdhead button[title="Add telemetry"]');if(ab){ev.stopPropagation();ev.preventDefault();kvAddOpen(/telemetry/.test(ab.getAttribute("title"))?"t":"a");return}
  var b=t.closest(".ep-dlg-kv [data-dlg]");if(!b||!GD.kv)return;var k=b.getAttribute("data-dlg");if(k==="close"){GD.kv=null;return}if(k==="kvgo"){ev.stopPropagation();ev.preventDefault();kvGo()}},true);
document.addEventListener("change",function(ev){var t=ev.target,d=GD.kv;if(!d||!t.closest||!t.closest(".ep-dlg-kv"))return;
  if(t.name==="kvt"){ev.stopPropagation();var was=d.type;d.type=t.value;if(d.type==="Boolean")d.val=String(d.val).trim().toLowerCase()==="true"?"true":"false";else if(was==="Boolean")d.val="";if(d.type==="JSON"&&!String(d.val).trim())d.val="{}";d.tv=0;d.dirty=1;dlgKV("val");return}
  if(t.name==="kvs"){ev.stopPropagation();d.scope=t.value;return}
  if(t.name==="kvb"){ev.stopPropagation();d.val=t.value;d.dirty=1;kvSync()}},true);
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-dlg-kv [data-kvj]"),d=GD.kv;if(!b||!d)return;ev.stopPropagation();ev.preventDefault();var a=b.getAttribute("data-kvj"),ta=$('.ep-dlg-kv [data-kv="val"]');if(ta)d.val=ta.value;
  if(a==="full"){d.full=!d.full;dlgKV("val");return}
  try{var o=JSON.parse(String(d.val));d.val=a==="tidy"?JSON.stringify(o,null,2):JSON.stringify(o);d.dirty=1;if(ta){ta.value=d.val}d.tv=1;kvSync()}catch(e){d.tv=1;kvSync()}},true);
document.addEventListener("scroll",function(ev){var t=ev.target;if(t&&t.classList&&t.classList.contains("ep-jsoned-t")){var g=t.parentElement.querySelector(".ep-jsoned-g");if(g)g.scrollTop=t.scrollTop}},true);
document.addEventListener("input",function(ev){var t=ev.target,d=GD.kv;if(!d||!t.closest||!t.closest(".ep-dlg-kv"))return;var a=t.getAttribute("data-kv");if(a==="key"){d.key=t.value;d.tk=1}else if(a==="val"){d.val=t.value;d.tv=1;d.dirty=1}else return;kvSync()},true);
document.addEventListener("keydown",function(ev){if(ev.key!=="Enter"||!GD.kv||typeof MSEL!=="undefined"&&MSEL)return;var t=ev.target;if(!t.closest||!t.closest(".ep-dlg-kv")||t.tagName==="TEXTAREA"||t.tagName==="BUTTON")return;ev.preventDefault();kvGo()},true);
function kxRowHtml(kind,k,time){var ib='mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-ib mat-unthemed',a='<span class="mat-mdc-button-persistent-ripple mdc-icon-button__ripple"></span>',z='<span class="mat-focus-indicator"></span><span class="mat-mdc-button-touch-target"></span>';
  return '<tr data-kx="1"><td class="eg-tdcb"><span class="eg-tdbox"></span></td><td>'+q(time)+'</td><td>'+q(k)+'</td><td></td><td class="eg-tdact">'+
    /* no Pin on keys added in this session: the Overview has no history to draw for them */
    (kind==="t"?'<button class="'+ib+' eph-ic eph-kchart" data-kchart="'+q(k)+'" title="Create widget">'+a+mi("show_chart")+z+'</button>':'')+
    '<button class="'+ib+'" title="More" data-menu="tblRow" data-key="'+q(k)+'" data-kind="'+kind+'">'+a+mi("more_vert")+z+'</button></td></tr>'}
function kxNowTxt(){var n=new Date(),p=function(x){return (x<10?"0":"")+x};return n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate())+" "+p(n.getHours())+":"+p(n.getMinutes())+":"+p(n.getSeconds())}
function kxApply(){try{$$("#egDrawer .eg-tdframe,#epPage .eg-tdframe").forEach(function(fr){if(!fr.offsetParent)return;var ba=fr.querySelector('.eg-tdhead button[title="Add attribute"]'),bt=fr.querySelector('.eg-tdhead button[title="Add telemetry"]'),kind=ba?"a":bt?"t":null;if(!kind)return;
    var sc=kind==="a"?(S.ascope||"Server"):"";if(ba){var hide=sc==="Client";if((ba.style.display==="none")!==hide)ba.style.display=hide?"none":""}
    var list=((S.kx||{})[kvCtxKey()]||[]).filter(function(e){return e.kind===kind&&(e.scope||"")===sc});if(!list.length)return;
    var tb=fr.querySelector("tbody");if(!tb){var em=fr.querySelector(".eg-tdempty");if(!em)return;em.outerHTML='<div class="eg-tdtbl"><table><thead><tr><th class="eg-tdcb"><span class="eg-tdbox"></span></th><th>Last update time</th><th>Key</th><th>Value</th><th></th></tr></thead><tbody></tbody></table></div>';tb=fr.querySelector("tbody");if(!tb)return}
    var first=tb.querySelector("tr:not([data-kx])"),time=first&&tdN(first,1)?tdN(first,1).textContent.trim():(window.__kxNow=window.__kxNow||kxNowTxt()),added=0;
    list.forEach(function(e){var btn=[].filter.call(tb.querySelectorAll('[data-menu="tblRow"]'),function(b){return b.getAttribute("data-key")===e.k})[0],tr=btn&&btn.closest("tr");
      if(!tr){tb.insertAdjacentHTML("afterbegin",kxRowHtml(kind,e.k,time));tr=tb.firstElementChild;added++}
      if(tr.getAttribute("data-kxv")===e.v)return;var td=tdN(tr,3);if(!td)return;var sys=td.querySelector(".eph-sys");td.textContent=e.v;td.dataset.raw=e.v;if(sys)td.appendChild(sys);if(tdN(tr,1)&&tdN(tr,1).textContent.trim()!==time)tdN(tr,1).textContent=time;tr.setAttribute("data-kxv",e.v)});
    if(added){var ft=fr.querySelector(".eg-tdfoot"),n=tb.querySelectorAll("tr").length;if(ft&&/^1 – \d+ of \d+$/.test(ft.textContent.trim()))ft.textContent="1 – "+n+" of "+n}})}catch(e){}}
epStep(kxApply);

/* 21.12 review: in every delete confirmation the Delete button is red */
function dlgDelMark(){try{$$(".ep-dlg").forEach(function(d){var h=d.querySelector(".ep-dlg-head h2"),del=h&&/\bdelete\b/i.test(h.textContent);
    [].forEach.call(d.querySelectorAll(".ep-dlg-foot .mdc-button"),function(b){var t=b.textContent.trim();if((/^Delete\b/.test(t)||(del&&b.classList.contains("ep-dlg-pri")))&&!b.classList.contains("ep-dlg-del"))b.classList.add("ep-dlg-del")})})}catch(e){}}
var dlgOpenDel=dlgOpen;dlgOpen=function(){var r=dlgOpenDel.apply(this,arguments);dlgDelMark();return r};epStep(dlgDelMark);

/* ===== 21.12 review: Details of a device — State comes first (above Device profile), Is gateway goes under the credentials,
   and the credentials row is named by its type ("Access token", "X.509", "MQTT Basic") instead of "Credentials" + the type as a
   line of the value. Done on the rendered rows, inside one block only (on the page State and Credentials live in their own card). ===== */
function detOrder(){try{var anchors=$$("#egDrawer .eph-crrow,#epPage .eph-crrow");$$("#egDrawer .eph-ecred,#epPage .eph-ecred").forEach(function(e){var b=e.closest(".epd-sec.editing");if(b&&b.parentElement&&anchors.indexOf(b)<0)anchors.push(b)});
  anchors.forEach(function(cr){var sec=cr.parentElement,view=cr.classList.contains("eph-crrow");if(!sec||(view&&cr.closest(".editing:not(.eph-fedit)")))return;(sec.classList.contains("editing")&&sec.parentElement?sec.parentElement:sec).classList.add("eph-detsec");
    var ed=!view||!!cr.querySelector(".eph-ecred,.ep-credtg"),k=cr.querySelector(".epd-k"),sp=cr.querySelector(".eph-cnv>span"),tn=sp&&sp.firstChild,ty=sec.querySelector(":scope>.eph-crtype");
    if(!ed&&k&&tn&&tn.nodeType===3&&tn.textContent.trim()&&k.firstChild&&k.firstChild.nodeType===3&&/^Credentials/.test(k.firstChild.textContent)){var name=tn.textContent.trim();
      k.firstChild.textContent=/^X\.509/.test(name)?"Certificate":name==="MQTT Basic"?"Credentials":name;tn.textContent="";cr.classList.add("eph-crnamed");cr.setAttribute("data-crt",name);
      if(!sp.textContent.trim()&&!sp.querySelector("code"))cr.classList.add("eph-crempty")}
    if(!ed&&!ty&&cr.getAttribute("data-crt")){var name=cr.getAttribute("data-crt");
      {cr.insertAdjacentHTML("beforebegin",'<div class="epd-row epd-hrow eph-crtype"><span class="epd-k">Credentials type</span><span class="epd-v"><span class="eph-cnv"><span>'+q(name)+'</span></span></span></div>');ty=cr.previousElementSibling}}
    if(ed&&ty){ty.remove();ty=null}
    if(ty)ty.classList.toggle("eph-fview",sec.classList.contains("editing"));
    if(ty&&!ed){var pen=cr.querySelector(":scope>.epd-v>.eph-fpen"),tv=ty.querySelector(".epd-v");if(pen&&tv&&!tv.querySelector(".eph-fpen")){var pc=pen.cloneNode(true);pc.title="Edit credentials";pc.setAttribute("aria-label","Edit credentials");tv.appendChild(pc)}}
    var rows=[].slice.call(sec.children),lab=function(x){var kk=x.querySelector&&x.querySelector(":scope>.epd-k");return kk&&kk.firstChild?String(kk.firstChild.textContent||"").trim():""},
      prof=rows.filter(function(x){return lab(x)==="Device profile"})[0],gw=rows.filter(function(x){return lab(x)==="Is gateway"})[0],ow=rows.filter(function(x){return x.classList&&x.classList.contains("eph-owat")})[0],st=sec.querySelector(":scope>.eph-cnrow");
    /* 22.12 (36): the Description row sits between State and Device profile */
    var pv=prof&&prof.previousElementSibling;if(pv&&pv.classList&&(pv.classList.contains("eph-descrow")||pv.classList.contains("eph-descedit")))pv=pv.previousElementSibling;
    if(st&&prof&&pv!==st)sec.insertBefore(st,(prof.previousElementSibling&&prof.previousElementSibling.classList&&(prof.previousElementSibling.classList.contains("eph-descrow")||prof.previousElementSibling.classList.contains("eph-descedit")))?prof.previousElementSibling:prof);
    if(ty&&cr.previousElementSibling!==ty)sec.insertBefore(ty,cr);
    var tail=cr;while(tail.nextElementSibling&&tail.nextElementSibling.classList.contains("eph-mqrow"))tail=tail.nextElementSibling;if(gw&&tail.nextElementSibling!==gw)tail.insertAdjacentElement("afterend",gw);
    if(gw&&ow){var ga=gw;if(ga.nextElementSibling&&ga.nextElementSibling.classList.contains("eph-ffoot"))ga=ga.nextElementSibling;if(ga.nextElementSibling!==ow)ga.insertAdjacentElement("afterend",ow)}})}catch(e){}}
epStep(detOrder);


/* 21.12 review: in the edit form the Device profile / Asset profile field is a dropdown with the existing profiles, not a text input */
function profSelFix(){try{var ch=0;$$("#egDrawer .epd-sec.editing .epd-row,#epPage .epd-sec.editing .epd-row").forEach(function(row){var k=rowKey(row);if(k!=="Device profile"&&k!=="Asset profile")return;var inp=row.querySelector(".epd-v>input.epd-in");if(!inp)return;
    var list=((k==="Device profile"?awProfList():((ENT.assetProfile||{}).__base||(ENT.assetProfile||{}).rows))||[]).map(function(r){return r.n}),cur=inp.value;if(list.indexOf(cur)<0)list.unshift(cur);
    var s=document.createElement("select");s.className="epd-in eph-esel";s.setAttribute("data-eprof","");s.setAttribute("aria-label",k);s.innerHTML=list.map(function(n){return '<option'+(n===cur?' selected':'')+'>'+q(n)+'</option>'}).join("");inp.replaceWith(s);ch=1});
  if(ch)try{mselEnhance()}catch(e){}}catch(e){}}
epStep(profSelFix);
document.addEventListener("change",function(ev){var t=ev.target;if(!t||!t.hasAttribute||!t.hasAttribute("data-eprof"))return;var ed=t.closest(".epd-sec.editing");var sv=ed&&ed.querySelector('[data-dmode="save"]');if(sv){sv.disabled=false;sv.classList.remove("mat-mdc-button-disabled")}},true);

/* ===== 21.12 review: selection in Attributes / Latest telemetry.
   (1) An action button in the table header — Create widget, Generate dashboard with AI — turns on selection for that action: the bar
       says what to select and has Cancel / Done; Done runs the action with the checked keys.
   (2) Row checkboxes stay and work as before; the bar then offers the actions as icon buttons with tooltips (their text labels
       wrapped on narrow panels). ===== */
var SELM=null;
function selKind(fr){return fr.querySelector('.eg-tdhead button[title="Add telemetry"]')?"t":fr.querySelector('.eg-tdhead button[title="Add attribute"]')?"a":""}
function selClear(fr){[].forEach.call(fr.querySelectorAll("tbody tr.ep-tdchk"),function(r){r.classList.remove("ep-tdchk");var b=r.querySelector(".eg-tdbox");if(b)b.classList.remove("on")})}
function tdSelModeBar(fr){var kind=selKind(fr);if(!kind)return;var hd=fr.querySelector(".eg-tdhead"),bar=hd&&hd.querySelector(".ep-tdselbar"),n=fr.querySelectorAll("tbody tr.ep-tdchk").length,m=SELM;if(!hd)return;
  fr.classList.toggle("ep-selm",!!m);
  if(bar)[].forEach.call(bar.querySelectorAll(".ep-selbtn"),function(b){if(!b.title){var l=b.querySelector(".mdc-button__label");b.title=l?l.textContent:"";b.setAttribute("aria-label",b.title)}});
  if(!m){if(bar){bar.classList.remove("ep-selm-act");[].forEach.call(bar.querySelectorAll(".ep-selmb"),function(x){x.remove()})}return}
  if(!bar){hd.insertAdjacentHTML("beforeend",'<div class="ep-selbar ep-tdselbar"><span class="ep-selt"></span><span class="flex-1"></span><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Delete selected">'+mi("delete")+'</button></div>');bar=hd.querySelector(".ep-tdselbar")}
  bar.classList.add("ep-selm-act");var what=kind==="t"?"telemetry":"attributes";
  bar.querySelector(".ep-selt").innerHTML='<span class="t">'+(m.act==="ai"?"Select "+what+" for the dashboard":"Select "+what+" to show on widget")+'</span><small>'+(n?n+" selected":"Nothing selected yet")+'</small>';
  if(!bar.querySelector(".ep-selmb"))bar.insertAdjacentHTML("beforeend",'<button type="button" class="mdc-button ep-selmb ep-selm-x" data-selm="cancel"><span class="mdc-button__label">Cancel</span></button><button type="button" class="mdc-button ep-selmb ep-selm-ok" data-selm="done"><span class="mdc-button__label">Done</span></button>');
  var ok=bar.querySelector(".ep-selm-ok");if(ok)ok.disabled=!n}
var tdSelM=tdSel;tdSel=function(fr){tdSelM(fr);try{tdSelModeBar(fr)}catch(e){}};
function selHeadBtns(){try{if(SELM&&!document.querySelector(".eg-tdframe.ep-selm"))SELM=null;
  $$("#egDrawer .eg-tdframe,#epPage .eg-tdframe").forEach(function(fr){var kind=selKind(fr);if(!kind)return;var hd=fr.querySelector(".eg-tdhead");if(!hd||hd.querySelector("[data-selact]"))return;
    var add=hd.querySelector('button[title="Add attribute"],button[title="Add telemetry"]');if(!add)return;
      var btn=function(act,ic,tt){return '<button class="mdc-button mdc-button--outlined eg-tdbtn eph-selnew" type="button" data-selact="'+act+'">'+mi(ic)+'<span class="mdc-button__label">'+tt+'</span></button>'};
    var h=btn("widget","show_chart","New widget")+(kind==="t"?btn("ai","auto_awesome","New AI dashboard"):""),se=hd.querySelector(".eg-tdsearch"),sl=hd.querySelector(".eg-tdsel");
    add.insertAdjacentHTML("beforebegin",h)})}catch(e){}}
epStep(selHeadBtns);
function selCancel(fr){SELM=null;selClear(fr);tdSel(fr);try{selSync()}catch(e){}}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var a=t.closest(".eg-tdhead [data-selact]");if(a){ev.stopPropagation();ev.preventDefault();var fr=a.closest(".eg-tdframe");SELM={act:a.getAttribute("data-selact")};tdSel(fr);try{selSync()}catch(e){}return}
  var b=t.closest(".ep-tdselbar [data-selm]");if(!b)return;ev.stopPropagation();ev.preventDefault();var fr2=b.closest(".eg-tdframe"),m=SELM;
  if(b.getAttribute("data-selm")==="cancel"){selCancel(fr2);return}
  if(b.disabled||!m)return;SELM=null;tdSel(fr2);var go=fr2.querySelector(m.act==="ai"?".ep-tdselbar .ep-selai":".ep-tdselbar .ep-selwid");if(go)go.click();else selCancel(fr2)},true);
document.addEventListener("keydown",function(ev){if(ev.key!=="Escape"||!SELM||document.querySelector(".ep-dlg-bd")||(typeof MSEL!=="undefined"&&MSEL))return;var fr=document.querySelector(".eg-tdframe.ep-selm");if(!fr)return;ev.preventDefault();ev.stopPropagation();selCancel(fr)},true);


/* ===== 21.12 review (3) ===== */
/* Panel: Owner and Groups are rows of the general Details block — no separate Organization group. The (hidden) sub-header stays right
   before its rows, so the block / field edit that walks from the header to its rows keeps working. */
function orgMerge(){try{var dr=document.getElementById("egDrawer");if(!dr)return;
  var txt=function(h){return ((h.querySelector("span")||h).textContent||"").trim()};
  var hd=[].filter.call(dr.querySelectorAll(".epd-sech"),function(h){return /^(General details|Details)/.test(txt(h))})[0],det=hd&&hd.parentElement;if(!det)return;
  [].filter.call(dr.querySelectorAll(".eph-dsub"),function(d){return /^Organization/.test(txt(d))}).forEach(function(d){
    var grp=[d],n=d.nextElementSibling;while(n&&!n.classList.contains("eph-dsub")&&!n.classList.contains("epd-sech")){grp.push(n);n=n.nextElementSibling}
    /* 23.12: with the facts strip showing Owner and Groups, Organization goes down to the groups under the Overview tables (after Processing) */
    var d2=dr.querySelector(".epd-body>.eph-dsecs2"),in2=d2&&(d2.querySelector(":scope>.epd-sec")||d2);
    if(in2){if(d.parentNode!==in2){var fw=[].filter.call(in2.children,function(c){return c.classList.contains("eph-dsub")&&/^Firmware/.test(txt(c))})[0];grp.forEach(function(x){if(fw)in2.insertBefore(x,fw);else in2.appendChild(x)})}return}
    var first=[].filter.call(det.children,function(c){return c.classList.contains("eph-dsub")})[0];
    if(first!==d){grp.forEach(function(x){if(first)det.insertBefore(x,first);else det.appendChild(x)})}
    det.classList.add("eph-detsec")})}catch(e){}}
epStep(orgMerge);

/* Page: every group of the side column is its own section built the same way (Details · Organization · Processing · Firmware & software) —
   Organization was a sub-block inside the Details section. */
function sideGroups(){try{var sd=document.querySelector("#epPage .eph-side");if(!sd)return;var p2=sd.querySelector(".eph-p2side");
  [].slice.call(sd.querySelectorAll(".eph-dsecs:not(.eph-dvw)>.epd-sec>.eph-dsub")).forEach(function(d){var outer=d.parentElement.parentElement,grp=[d],n=d.nextElementSibling;
    while(n&&!n.classList.contains("eph-dsub")&&!n.classList.contains("epd-sech")){grp.push(n);n=n.nextElementSibling}
    var w=document.createElement("div"),inr=document.createElement("div");w.className="epd-sec eph-dsecs eph-pcard eph-dvw eph-sgrp";inr.className="epd-sec";w.appendChild(inr);grp.forEach(function(x){inr.appendChild(x)});
    var at=outer;while(at.nextElementSibling&&at.nextElementSibling.classList.contains("eph-sgrp"))at=at.nextElementSibling;at.insertAdjacentElement("afterend",w)});
  if(p2){var ws=[].filter.call(sd.querySelectorAll(".eph-sgrp"),function(w){return w.parentElement!==p2});for(var i=ws.length-1;i>=0;i--)p2.insertBefore(ws[i],p2.firstChild)}}catch(e){}}
epStep(sideGroups);
/* a group that has a title but no rows is not shown (assets had an empty "Processing") */
function emptyGroups(){try{$$("#egDrawer .eph-dsub,#epPage .eph-dsub").forEach(function(d){var n=d.nextElementSibling,emp=!n||n.classList.contains("eph-dsub")||n.classList.contains("epd-sech");
  d.classList.toggle("eph-emptygrp",emp);var w=d.closest(".eph-sgrp");if(w)w.classList.toggle("eph-emptygrp",emp)})}catch(e){}}
epStep(emptyGroups);

/* Rule chain page: opens from a rule chain link (device → Processing, profile → Default rule chain). A static mock of the platform rule chain
   editor, taken from the Edge prototype (30.11). The chain is the tenant's Root Rule Chain as it is on thingsboard.cloud (checked 21.12):
   node names, types, colours, positions, link labels and the node library groups. */
var RCP=null;
function rcNode(c,ic,k,n,x,y,inp){return '<div class="rcn '+c+'"'+(x!=null?' style="left:'+x+'px;top:'+y+'px"':'')+'>'+(inp?'':'<i class="p l"></i>')+mi(ic)+'<div class="tx"><span class="k">'+k+'</span>'+(n?'<span class="n">'+n+'</span>':'')+'</div><i class="p r"></i></div>'}
function rcCanvas(){var N=[["in","inp","input","Input","",50,150],["mtf","flt","filter_list","message type filter","Post attributes or RPC request",319,109],["dup","trn","call_split","duplicate to group","Duplicate To Group Entities",627,108],
    ["etf","flt","filter_list","entity type filter","Is Entity Group",255,301],["mts","flt","filter_list","message type switch","Message Type Switch",566,302],
    ["sa","act","file_upload","save attributes","Save Attributes",1000,167],["sts","act","file_upload","save time series","Save Timeseries",999,271],
    ["lr","act","menu","log","Log RPC from Device",1000,381],["lo","act","menu","log","Log Other",1000,494],["rpc","act","call_made","rpc call request","RPC Call Request",1000,583]],
    E=[["in","etf",""],["etf","mtf","True"],["etf","mts","False"],["mtf","dup","True"],["mtf","mts","False"],["dup","mts","Success"],["mts","sa","Post attributes"],["mts","sts","Post telemetry"],
      ["mts","lr","RPC Request from Device"],["mts","lo","Other"],["mts","rpc","RPC Request to Device"]],W=172,H=44,P={},paths="",labs="";
  N.forEach(function(n){n[5]=Math.round(n[5]*.86);P[n[0]]=n});
  E.forEach(function(e){var a=P[e[0]],b=P[e[1]],back=b[5]<a[5]+W,x1=a[5]+W+6,y1=a[6]+H/2,x2=b[5]-8,y2=b[6]+H/2,d=Math.max(50,Math.abs(x2-x1)/2),c1x=x1+d,c2x=x2-d;
    paths+='<path d="M'+x1+','+y1+' C'+c1x+','+y1+' '+c2x+','+y2+' '+x2+','+y2+'" fill="none" stroke="#8c8c8c" stroke-width="2" marker-end="url(#epRcArr)"/>';
    if(e[2]){var mx=.125*x1+.375*c1x+.375*c2x+.125*x2,my=.5*y1+.5*y2;labs+='<span class="rclab" style="left:'+mx.toFixed(0)+'px;top:'+my.toFixed(0)+'px">'+e[2]+'</span>'}});
  return '<div class="rcin"><svg width="1240" height="700"><defs><marker id="epRcArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8c8c8c"/></marker></defs>'+paths+'</svg>'+
    N.map(function(n){return rcNode(n[1],n[2],n[3],n[4],n[5],n[6],n[0]==="in")}).join("")+labs+'</div>'}
function rcPalette(){var G=[["Filter","filter_list","flt",["alarm status filter","asset profile switch","check fields presence","check relation presence","device profile switch","entity type filter","entity type switch","gps geofencing filter","message type filter","message type switch","script","switch"]],
    ["Enrichment","playlist_add","enr",["calculate delta","customer attributes","customer details","fetch device credentials","originator attributes","originator fields","originator telemetry","related device attributes","related entity data","tenant attributes","tenant details"]],
    ["Transformation","transform","trn",["change originator","copy key-value pairs","deduplication","delete key-value pairs","duplicate to group","duplicate to group by name","duplicate to related","json path","rename keys","script","split array msg","to email"]],
    ["Action","flash_on","act",["add to group","calculated fields and alarm rules","change owner","clear alarm","copy to view","create alarm","create relation","delay (deprecated)","delete attributes","delete relation","device profile (deprecated)","device state","generate dashboard report","generate report","generator","gps geofencing events","integration downlink","log","math function","message count","push to edge","remove from group","rest call reply","rpc call reply","rpc call request","save attributes","save time series","save to custom table","synchronization end","synchronization start"]],
    ["Analytics","timeline","ana",["aggregate latest","aggregate latest (deprecated)","aggregate stream","alarms count","alarms count (deprecated)"]],
    ["External","cloud_upload","ext",["AI request","aws lambda","aws sns","aws sqs","azure iot hub","gcp pubsub","kafka","mqtt","rabbitmq","rest api call","send email","send notification","send sms","send to slack","twilio sms","twilio voice"]],
    ["Flow","settings_ethernet","flw",["acknowledge","checkpoint","output","rule chain"]]];
  return G.map(function(g){return '<div class="rcgrp">'+mi(g[1])+'<span>'+g[0]+'</span><span class="sp"></span><span class="chev">'+mi("expand_less")+'</span></div><div class="rcitems">'+g[3].map(function(t){return rcNode(g[2],g[1],t,"")}).join("")+'</div>'}).join("")}
function rcCtx(){return [S.ent,S.row,S.screen].join("|")}
function rcClose(){var o=document.getElementById("epRC");if(o)o.remove();var m=document.querySelector(".tb-main");if(m)m.classList.remove("ep-rcopen");RCP=null}
function rcOpen(name){rcClose();var m=document.querySelector(".tb-main");if(!m)return;var r=rec()||{},from=r.n||(E().name||"entity"),ttl=q(name)+(name==="Root Rule Chain"?" (Root)":"");
  var ib=function(ic,t,x){return '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base mat-unthemed"'+(x||"")+' title="'+t+'">'+mi(ic)+'</button>'};
  var o=document.createElement("div");o.id="epRC";o.className="ep-rcpage";
  o.innerHTML='<mat-toolbar class="mat-toolbar tb-main-toolbar mat-toolbar-single-row mat-tb-primary tb-bottom-border"><div class="mat-toolbar-tools">'+ib("arrow_back","Back to "+q(from)," data-rcx")+
      '<span class="eph-entic eph-pentic">'+mi("settings_ethernet")+'</span><div class="tb-breadcrumb flex flex-col"><h1 class="tb-page-title ep-rct">'+ttl+'</h1></div>'+
      '<span class="flex-1"></span>'+ib("fullscreen","Fullscreen")+ib("notifications_none","Notifications")+'</div></mat-toolbar>'+
    '<div class="eg-rcp"><div class="rcpal"><div class="rcsel">'+mi("settings_ethernet")+'<span class="nm">'+q(name)+'</span>'+mi("arrow_drop_down")+'</div><label class="rcsrch">'+mi("search")+'<input placeholder="Search nodes" aria-label="Search nodes"></label><div class="rclist">'+rcPalette()+'</div><span class="rccol">'+mi("chevron_left")+'</span></div>'+
      '<div class="rcwrap"><div class="rccv">'+rcCanvas()+'</div><div class="rcfab tr">'+['sticky_note_2|Notes','history|Version control','fullscreen|Fullscreen'].map(function(x){x=x.split("|");return '<button title="'+x[1]+'">'+mi(x[0])+'</button>'}).join("")+'</div>'+
      '<div class="rcfab br">'+['bug_report|Debug','done|Apply changes','close|Decline changes'].map(function(x){x=x.split("|");return '<button title="'+x[1]+'" disabled>'+mi(x[0])+'</button>'}).join("")+'</div></div></div>';
  m.classList.add("ep-rcopen");m.appendChild(o);RCP={name:name,ctx:rcCtx()}}
window.epRcOpen=rcOpen;
(function(){var sh=show;show=function(){var x=sh.apply(this,arguments);try{if(RCP&&RCP.ctx!==rcCtx())rcClose()}catch(e){}return x}})();
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest||!RCP)return;
  if(t.closest("#epRC [data-rcx]")){ev.preventDefault();ev.stopPropagation();rcClose();return}
  var g=t.closest("#epRC .rcgrp");if(g){ev.stopPropagation();g.classList.toggle("closed");return}
  if(t.closest("#epRC")&&t.closest("button,.rcsel,.rccol,a")){ev.preventDefault();ev.stopPropagation()}},true);
window.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&RCP&&!document.querySelector(".ep-dlg-bd,.ep-menu,.ep-mselp")){rcClose()}},true);


/* ===== 21.12 review (4) ===== */
/* Add telemetry › Key is an autocomplete with the entity's telemetry keys, as on the platform (ui-ngx add-attribute-dialog:
   tb-string-autocomplete, fetchOptionsFn only when isTelemetry). Attributes keep a plain input there. Picking an existing key is allowed:
   telemetry gets a new data point with the current time (it becomes the latest value, the history stays), an attribute is overwritten. */
var KVAC=null;
function kvAcClose(){if(KVAC){KVAC.remove();KVAC=null}}
function kvAcShow(inp){var d=GD.kv;if(!d||d.mode!=="add"||d.kind!=="t"||!d.keys||!d.keys.length||!inp||!inp.isConnected){kvAcClose();return}
  var s=inp.value.trim().toLowerCase(),list=d.keys.filter(function(k){return k.toLowerCase().indexOf(s)>=0});if(!list.length){kvAcClose();return}
  if(!KVAC){KVAC=document.createElement("div");KVAC.className="ep-mselp ep-kvac";KVAC.setAttribute("role","listbox");document.body.appendChild(KVAC)}
  KVAC.innerHTML=list.map(function(k){return '<button type="button" tabindex="-1" class="ep-mselo'+(k===inp.value.trim()?' sel':'')+'" role="option" data-kvac="'+q(k)+'">'+q(k)+'</button>'}).join("");
  var r=inp.getBoundingClientRect();KVAC.style.cssText="position:fixed;left:"+r.left+"px;top:"+(r.bottom+2)+"px;width:"+r.width+"px;max-height:"+Math.max(120,Math.min(256,innerHeight-r.bottom-12))+"px;overflow:auto"}
function kvAcPick(k){var d=GD.kv,inp=$('.ep-dlg-kv [data-kv="key"]');if(!d||!inp)return;inp.value=k;d.key=k;d.tk=1;kvAcClose();kvSync();try{inp.focus()}catch(e){}}
var kvAddOpenK=kvAddOpen;kvAddOpen=function(kind){kvAddOpenK(kind);try{if(GD.kv&&kind==="t"){var ks=[];$$('#egDrawer .eg-tdframe,#epPage .eg-tdframe').forEach(function(fr){if(!fr.offsetParent)return;
  [].forEach.call(fr.querySelectorAll('[data-menu="tblRow"][data-kind="t"]'),function(b){var k=b.getAttribute("data-key");if(k&&ks.indexOf(k)<0)ks.push(k)})});GD.kv.keys=ks.sort();var i=$('.ep-dlg-kv [data-kv="key"]');if(i){i.setAttribute("role","combobox");i.setAttribute("aria-autocomplete","list");kvAcShow(i)}}}catch(e){}};
document.addEventListener("focusin",function(ev){var t=ev.target;if(t&&t.matches&&t.matches('.ep-dlg-kv [data-kv="key"]'))kvAcShow(t)},true);
document.addEventListener("input",function(ev){var t=ev.target;if(t&&t.matches&&t.matches('.ep-dlg-kv [data-kv="key"]'))kvAcShow(t)},true);
document.addEventListener("focusout",function(ev){var t=ev.target;if(t&&t.matches&&t.matches('.ep-dlg-kv [data-kv="key"]'))setTimeout(kvAcClose,120)},true);
window.addEventListener("mousedown",function(ev){var b=ev.target.closest&&ev.target.closest("[data-kvac]");if(b){ev.preventDefault();ev.stopPropagation();kvAcPick(b.getAttribute("data-kvac"));return}
  if(KVAC&&!(ev.target.matches&&ev.target.matches('.ep-dlg-kv [data-kv="key"]')))kvAcClose()},true);
window.addEventListener("keydown",function(ev){if(!KVAC)return;var t=ev.target;if(!t.matches||!t.matches('.ep-dlg-kv [data-kv="key"]'))return;var os=[].slice.call(KVAC.querySelectorAll(".ep-mselo")),cur=KVAC.querySelector(".ep-mselo.act"),i=os.indexOf(cur);
  if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();kvAcClose();return}
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ev.preventDefault();ev.stopPropagation();i=ev.key==="ArrowDown"?(i+1)%os.length:(i<=0?os.length-1:i-1);os.forEach(function(o,j){o.classList.toggle("act",j===i)});try{os[i].scrollIntoView({block:"nearest"})}catch(e){}return}
  if(ev.key==="Enter"&&cur){ev.preventDefault();ev.stopPropagation();kvAcPick(cur.getAttribute("data-kvac"))}},true);
var dlgCloseKv=dlgClose;dlgClose=function(){kvAcClose();return dlgCloseKv.apply(this,arguments)};

/* Overview data block with nothing but alarms (no telemetry pinned): its title is "Alarms", not "Connection & data" */
function tlAlarmsTitle(){try{$$("#egDrawer .eph-pinwrap,#epPage .eph-pinwrap").forEach(function(w){var h=w.querySelector(".eph-pinh");if(!h||h.querySelector(".eph-dsttl,.eph-altl"))return;
  var sp=h.firstElementChild;if(!sp||sp.tagName!=="SPAN"||!/^Connection (&|&amp;) data$/.test(sp.textContent.trim()))return;
  var lanes=[].filter.call(w.querySelectorAll(".eph-tl-lane"),function(l){return l.offsetParent&&!l.classList.contains("eph-tl-conn")});
  if(!lanes.length||lanes.some(function(l){return !l.classList.contains("eph-tl-alarms")}))return;
  sp.classList.add("eph-altl","eph-dsttl");sp.innerHTML='<span class="eph-axttl"><i class="eph-subic">'+tlGroupIcon("Alarms")+'</i>Alarms</span>';
  var sub=w.querySelector('.eph-tl-sub[data-tlg="Alarms"]'),va=sub&&sub.querySelector("[data-gtab]");if(va){var fx=h.querySelector(".flex-1");if(fx)fx.insertAdjacentElement("afterend",va)}
  if(sub)sub.classList.add("eph-emptygrp")})}catch(e){}}
epStep(tlAlarmsTitle);

/* device › Processing: Queue sits in the Rule chain row — neither is edited here (both come from the device profile) */
function qInline(){try{if(S.ent!=="device")return;$$("#egDrawer .epd-row,#epPage .epd-row").forEach(function(row){var k=row.querySelector(":scope>.epd-k");if(!k||!k.firstChild||String(k.firstChild.textContent).trim()!=="Queue")return;
  var rc=row.nextElementSibling,rk=rc&&rc.querySelector(":scope>.epd-k");if(!rk||!rk.firstChild||String(rk.firstChild.textContent).trim()!=="Rule chain")return;
  var v=rc.querySelector(":scope>.epd-v"),qv=row.querySelector(":scope>.epd-v .eph-q")||row.querySelector(":scope>.epd-v");if(!v||!qv||v.querySelector(".eph-qinl"))return;
  var s=document.createElement("span");s.className="eph-qinl";s.innerHTML='<span class="k">Queue</span>';var hp=k.querySelector(".eph-help");if(hp)s.firstChild.appendChild(hp);
  var val=document.createElement("span");val.className="eph-q";val.textContent=qv.textContent.trim();s.appendChild(val);
  var pen=v.querySelector(".eph-fpen");if(pen)v.insertBefore(s,pen);else v.appendChild(s);row.remove()})}catch(e){}}
epStep(qInline);

/* tables: the name column (Key / Name / alarm Type) is 500; "Unassigned" is dimmed; a severity carries an icon (as Jira priority) instead of coloured text */
var SEVS={critical:1,major:1,minor:1,warning:1,indeterminate:1};
function tblMarks(){try{$$(".eg-tdframe table").forEach(function(t){var ths=[].map.call(t.querySelectorAll("thead th"),function(x){return x.textContent.replace(/[↑↓]/g,"").trim()});if(!ths.length)return;
    var al=ths.indexOf("Severity")>=0,i=al?ths.indexOf("Type"):Math.max(ths.indexOf("Key"),ths.indexOf("Name")),want=i>=0?String(i+1):"";if((t.getAttribute("data-strong")||"")!==want){if(want)t.setAttribute("data-strong",want);else t.removeAttribute("data-strong")}
    var a=ths.indexOf("Assignee");if(a>=0)[].forEach.call(t.querySelectorAll("tbody tr"),function(tr){var td=tr.children[a];if(td){var un=td.textContent.trim()==="Unassigned";if(td.classList.contains("eph-dimtd")!==un)td.classList.toggle("eph-dimtd",un)}})});
  $$(".eg-tdchip:not(.eph-sev)").forEach(function(c){var s=c.textContent.trim().toLowerCase();if(SEVS[s]&&c.children.length===0)c.classList.add("eph-sev","eph-sev-"+s)})}catch(e){}}
epStep(tblMarks);

/* A/B "Overview data": Timeline (today) or Tables — no time axis and no charts; pinned telemetry, alarms and pinned attributes are plain tables,
   the same ones as in the Latest telemetry, Alarms and Attributes tabs (built by the same tabDemo) */
if(!S.ovdDef){S.ovd="timeline";S.ovdDef=1}
PD_NEW.unshift("ovd");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="ovd"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Data on the Overview: the timeline with charts, or plain tables with the latest values — as the Latest telemetry, Alarms and Attributes tabs"><span class="k">Overview data</span><span class="pd-segs">'+[["timeline","Timeline"],["tables","Tables"]].map(function(o){return '<button data-pd="ovd" data-val="'+o[0]+'" class="'+(S.ovd===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
function ovtFrame(name,r,keys,max){var d=document.createElement("div");try{d.innerHTML=tabDemo(name,r)}catch(e){return ""}var fr=d.querySelector(".eg-tdframe");if(!fr)return "";
  if(keys)[].slice.call(fr.querySelectorAll("tbody tr")).forEach(function(tr){var k=tdN(tr,2)?tdN(tr,2).textContent.trim():"";if(keys.indexOf(k)<0)tr.remove()});
  if(!fr.querySelector("tbody tr"))return "";if(max)[].slice.call(fr.querySelectorAll("tbody tr")).slice(max).forEach(function(tr){tr.remove()});[].slice.call(fr.querySelectorAll(".eg-tdhead,.eg-tdfoot,.eg-tdcb")).forEach(function(x){x.remove()});fr.classList.add("eph-ovtf");return fr.outerHTML}
function ovTables(){try{if(!S.ovd)S.ovd="tables";var on=S.ovd==="tables",rt=document.querySelector(".tb-root");if(rt&&rt.classList.contains("ep-ovt")!==on)rt.classList.toggle("ep-ovt",on);if(!on)return;
  ["#egDrawer","#epPage"].forEach(function(sc){var root=document.querySelector(sc),w=root&&root.querySelector(".eph-pinwrap");if(!w||w.querySelector(".eph-ovt"))return;var r=rec();if(!r)return;
    var keys=function(kind){var o=[];[].forEach.call(w.querySelectorAll('[data-menu="tlRow"][data-kind="'+kind+'"]'),function(b){var k=b.getAttribute("data-key");if(k&&o.indexOf(k)<0)o.push(k)});return o},tk=keys("t"),ak=keys("a");
    var sec=function(name,tab,html){return html?'<div class="eph-ovts"><div class="epd-sech eph-ovth"><span class="eph-axttl"><i class="eph-subic">'+tlGroupIcon(name)+'</i>'+name+'</span><span class="flex-1"></span><button class="mdc-button epd-edit eph-subla" data-gtab="'+tab+'"><span class="mdc-button__label">View all</span>'+mi("chevron_right")+'</button></div>'+html+'</div>':""};
    /* other groups of the timeline (an asset's related devices / assets): Name · State */
    var rel="";[].forEach.call(w.querySelectorAll(".eph-tl-sub[data-tlg]"),function(sub){var g=sub.getAttribute("data-tlg");if(g==="Alarms"||g==="Telemetry"||g==="Attributes")return;var rows=[],n=sub.nextElementSibling;
      while(n&&!n.classList.contains("eph-tl-sub")){if(n.classList.contains("eph-tl-lane")){var l=n.querySelector(".l"),b=n.querySelector(".eph-tlnow b"),nm=l?(l.getAttribute("title")||""):"";if(nm)rows.push('<tr data-ovgo="'+q(nm)+'"><td>'+q(nm)+'</td><td>'+ovSt(b?b.textContent.trim():"")+'</td></tr>')}n=n.nextElementSibling}
      if(!rows.length)return;var va=sub.querySelector(".eph-subla");
      rel+='<div class="eph-ovts"><div class="epd-sech eph-ovth"><span class="eph-axttl"><i class="eph-subic">'+tlGroupIcon(g)+'</i>'+q(g)+'</span><span class="flex-1"></span>'+(va?va.outerHTML:"")+'</div><div class="eg-tdframe eph-ovtf"><div class="eg-tdtbl"><table data-strong="1"><thead><tr><th>Name</th><th>State</th></tr></thead><tbody>'+rows.join("")+'</tbody></table></div></div></div>'});
    /* 23.12 (15): Alarms come first (above Telemetry); with nothing to show the block is left out */
    var alH=ovAlOpen(ovtFrame("Alarms",r,null,0));if(alH&&alH.indexOf("ep-ovnone")>=0)alH="";
    var h=sec("Alarms","Alarms",alH)+sec("Telemetry","Latest telemetry",tk.length?ovtFrame("Latest telemetry",r,tk):"")+sec("Attributes","Attributes",ak.length?ovtFrame("Attributes",r,ak):"")+rel;if(!h)return;
    var box=document.createElement("div");box.className="eph-ovt";box.innerHTML=h;(w.querySelector(".eph-pinsec")||w).appendChild(box)})}catch(e){}}
epStep(ovTables);

window.addEventListener("click",function(ev){var tr=ev.target.closest&&ev.target.closest(".eph-ovt tr[data-ovgo]");if(!tr)return;var w=tr.closest(".eph-pinwrap"),nm=tr.getAttribute("data-ovgo");
  var l=w&&[].filter.call(w.querySelectorAll(".eph-tl-lane .l.eph-tl-go"),function(x){return x.getAttribute("title")===nm})[0];if(l){ev.preventDefault();ev.stopPropagation();l.click()}},true);


/* ===== 21.12 review (5) ===== */
/* Split view: the list keeps a readable, steady width instead of "1/3 of the work area" — on wide screens it is capped (the Name column was far
   wider than the names), next to the expanded groups tree it does not shrink below 300px (the names were cut to a few letters). */
var setDWfix=setDW;
function listDW(){try{if(!NEW()||S.screen!=="panel"||S.splitW||PGLIST())return 0;var wa=$(".tb-workarea"),sc=$('.eg-screen[data-eg="list"]'),fill=sc&&sc.querySelector(".eg-fill");if(!wa||!fill)return 0;
  var W=wa.clientWidth,left=fill.offsetLeft;if(!W)return 0;var T=Math.max(300,Math.min(442,Math.round(W/3)-left)); /* 22.12: the list may be as narrow as 300px */return Math.max(DRAWERMIN,W-left-6-T)}catch(e){return 0}}
setDW=function(v){if(v==="100%"||v==="66.667%"){try{fitLayout()}catch(e){}var dw=listDW();if(dw){var root=$(".tb-root");root.style.setProperty("--ep-dw",dw+"px");clearTimeout(window.__epLDW);
    window.__epLDW=setTimeout(function(){var d2=listDW();if(d2&&d2!==dw)$(".tb-root").style.setProperty("--ep-dw",d2+"px")},460);return}}
  return setDWfix(v)};
try{if(S.screen==="panel")setDW("66.667%")}catch(e){}

/* header: a device / asset without a label and a description still shows the line (as placeholders) — panel and page */
(function(){var D={energy:"Home energy hub: power, voltage and current",thermo:"Room thermostat: temperature, setpoint and humidity",truck:"Refrigerated truck tracker: cargo temperature and location"};
  try{for(var k in D)if(!DEMODESC[k])DEMODESC[k]=D[k];var L={energy:"Main panel",truck:"Fleet North",thermo:"Office",air:"Room",gw:"Floor 1"};(ENT.device.rows||[]).forEach(function(r){if(!r.lbl&&L[r.kind])r.lbl=L[r.kind]})}catch(e){}})();
function hsubEmpty(){try{if(["device","asset"].indexOf(S.ent)<0)return;var ph='<span class="lb eph-hadd" title="Label">No label</span><span class="ds eph-hadd" title="Description">No description</span>';
  var t=document.querySelector("#egDrawer header.eph-head .epd-titles");if(t&&t.offsetParent&&!t.querySelector(".eph-hsub"))t.insertAdjacentHTML("beforeend",'<span class="eph-hsub eph-hsub-empty">'+ph+'<button class="mdc-icon-button mat-mdc-icon-button eph-hedit" title="Edit label and description">'+mi("edit")+'</button></span>');
  var b=document.querySelector(".tb-main>mat-toolbar .tb-breadcrumb");if(b&&S.screen==="page"&&document.querySelector(".tb-main>mat-toolbar .eph-pentic")&&!b.querySelector(".eph-hsub"))b.insertAdjacentHTML("beforeend",'<span class="eph-hsub eph-psub eph-hsub-empty">'+ph+'</span>')}catch(e){}}
epStep(hsubEmpty);

/* facts under the header (device): Last telemetry · Alarms · Customer · Groups. State is the dot next to the name and a row in Details;
   last activity is not repeated here. */
function factsC(){try{if(S.ent!=="device")return;var r=rec();if(!r)return;$$(".eph-facts.eph-fhealth").forEach(function(box){if(box.classList.contains("eph-fc"))return;box.classList.add("eph-fc");
  [].slice.call(box.querySelectorAll(":scope>.eph-fact")).forEach(function(f){var k=f.querySelector(".k");if(k&&k.textContent.trim()==="State")f.remove()});
  var fact=function(k,v,dim){return '<span class="eph-fact"><span class="k">'+k+'</span><span class="eph-fchip'+(dim?' eph-fhd':'')+'">'+v+'</span></span>'},g=(r.gr||[]);
  box.insertAdjacentHTML("beforeend",fact("Owner",r.cust?q(r.cust):"Tenant",false)+fact("Groups",g.length?g.map(q).join(", "):"—",!g.length))})}catch(e){}}
epStep(factsC);

/* Alarms tab: the number of active alarms */
var TABCNT={};
function alarmCnt(r){var key=S.ent+"|"+(r.n||"")+"|"+(S.data||"");if(key in TABCNT)return TABCNT[key];var n=0;try{var d=document.createElement("div");d.innerHTML=tabDemo("Alarms",r);
    var ths=[].map.call(d.querySelectorAll("thead th"),function(x){return x.textContent.trim()}),i=ths.indexOf("Status");if(i>=0)[].forEach.call(d.querySelectorAll("tbody tr"),function(tr){if(tr.children[i]&&/^Active/.test(tr.children[i].textContent.trim()))n++})}catch(e){}return TABCNT[key]=n}
function tabCounts(){try{var r=rec();if(!r)return;$$('#egDrawer nav a[data-gtab="Alarms"],#epPage nav a[data-gtab="Alarms"]').forEach(function(a){var lab=a.querySelector(".mdc-tab__text-label")||a,n=0;
  var root=a.closest("#egDrawer,#epPage"),fa=[].filter.call((S.screen==="page"?document:root).querySelectorAll(".eph-facts .eph-fact"),function(f){var k=f.querySelector(".k");return k&&k.textContent.trim()==="Alarms"})[0],m=fa&&/(\d+)\s+active/.exec(fa.textContent);
  n=m?+m[1]:(fa&&/No active/.test(fa.textContent)?0:alarmCnt(r));var b=lab.querySelector(".eph-tabcnt");if(!n){if(b)b.remove();return}
  if(!b){b=document.createElement("span");b.className="eph-tabcnt";lab.appendChild(b)}if(b.textContent!==String(n)){b.textContent=n;b.title=n+" active";b.setAttribute("aria-label",n+" active alarms")}})}catch(e){}}
epStep(tabCounts);

/* credentials: the pencil sits in the "Credentials type" row (it edits the type and the key together) */
FNOEDIT=/^(State|Reported firmware|Profile type|Transport type|Created|Devices|Credentials type)$/;
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-crtype .eph-fpen");if(!b||S.racth!=="head")return;ev.preventDefault();ev.stopPropagation();FSNAP={};S.dBlk="conn";S.dEdit=0;S.dField="Credentials";save();show()},true);

/* access token: hidden behind bullets until Show; Copy always copies the real value */
var TOKSHOW={};
function tokSet(t,on){var c=t.querySelector("code"),m=t.querySelector(".eph-tokm"),b=t.querySelector(".eph-tokeye");if(!c||!m||!b)return;c.style.display=on?"":"none";m.style.display=on?"none":"";
  var tt=on?"Hide access token":"Show access token";b.title=tt;b.setAttribute("aria-label",tt);b.setAttribute("aria-pressed",on?"true":"false");b.innerHTML=mi(on?"visibility_off":"visibility")}
function tokMask(){try{$$("#egDrawer .eph-tok,#epPage .eph-tok").forEach(function(t){var c=t.querySelector("code");if(!c||t.querySelector(".eph-tokeye"))return;
  var m=document.createElement("span");m.className="eph-tokm";m.textContent="••••••••••••••••••••";m.setAttribute("aria-label","Access token is hidden");
  var b=document.createElement("button");b.type="button";b.className="mdc-icon-button mat-mdc-icon-button eph-ic ep-ib mat-mdc-button-base mat-unthemed eph-tokeye";c.insertAdjacentElement("afterend",m);m.insertAdjacentElement("afterend",b);tokSet(t,!!TOKSHOW[tokKey(t)])})}catch(e){}}
/* every hidden value has its own Show state (a client ID shown does not reveal the password) */
function tokKey(t){var r=t&&t.closest?t.closest(".eph-mq"):null;return kvCtxKey()+"|"+(r?(r.classList.contains("eph-mqpw")?"p":r.classList.contains("eph-mqu")?"u":"c"):"t")}
epStep(tokMask);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-tokeye");if(!b)return;ev.preventDefault();ev.stopPropagation();var tk=b.closest(".eph-tok"),k=tokKey(tk);TOKSHOW[k]=!TOKSHOW[k];tokSet(tk,!!TOKSHOW[k]);try{credRows()}catch(e){}},true);

/* Activity › Events: the event type is a switch. Platform (ui-ngx event.models / event-table-config): Error, Lifecycle event, Statistics for a device;
   columns — Error: Event time, Server, Method, Error · Lifecycle event: Event time, Server, Event, Status, Error · Statistics: Event time, Server,
   Messages processed, Errors occurred. Entities with debug events (calculated field, converter, integration) keep their own list. */
var EVT=["Error","Lifecycle event","Statistics"];
var tabDemoEv=tabDemo;tabDemo=function(name,r){var h=tabDemoEv(name,r),T=String(name).toLowerCase();
  try{if(T==="events"&&h.indexOf('<span class="v">Lifecycle event</span>')>=0){var cur=EVT.indexOf(S.evt)>=0?S.evt:"Lifecycle event";
      h=h.replace(/<label class="eg-tdsel"><span class="l">Event type<\/span>[\s\S]*?<\/label>/,'<div class="tb-toggle-header ep-evtg" data-seg role="tablist" aria-label="Event type">'+EVT.map(function(t){return '<span class="tb-toggle'+(t===cur?' checked':'')+'" role="tab" data-evt="'+t+'">'+t+'</span>'}).join("")+'</div>');
      if(cur!=="Lifecycle event"){var cols=cur==="Error"?["Event time","Server","Method","Error"]:["Event time","Server","Messages processed","Errors occurred"],i=h.indexOf('<div class="eg-tdtbl">');if(i<0)i=h.indexOf('<div class="eg-tdempty">');
        if(i>=0)h=h.slice(0,i)+'<div class="eg-tdtbl ep-evempty"><table><thead><tr><th class="eg-tdcb"><span class="eg-tdbox"></span></th>'+cols.map(function(c){return '<th>'+c+'</th>'}).join("")+'<th></th></tr></thead><tbody></tbody></table></div><div class="eg-tdempty">No events found</div><div class="eg-tdfoot">0 of 0</div></div>'}}
    if(T==="audit logs"){var sel=(S.alf||[]);if(sel.length){var d=document.createElement("div");d.innerHTML=h;var ths=[].map.call(d.querySelectorAll("thead th"),function(x){return x.textContent.replace(/[↑↓]/g,"").trim()}),ti=ths.indexOf("Type");
        if(ti>=0)[].slice.call(d.querySelectorAll("tbody tr")).forEach(function(tr){if(sel.indexOf(tr.children[ti].textContent.trim())<0)tr.remove()});
        var tb=d.querySelector("tbody"),ft=d.querySelector(".eg-tdfoot");if(tb&&!tb.children.length){var w=d.querySelector(".eg-tdtbl");if(w)w.insertAdjacentHTML("afterend",'<div class="eg-tdempty">No logs found</div>')}if(ft&&tb)ft.textContent=tb.children.length?"1 – "+tb.children.length+" of "+tb.children.length:"0 of 0";
        [].forEach.call(d.querySelectorAll(".eg-tdhead .eg-tdbtn .mdc-button__label"),function(l){if(l.textContent.trim()==="Audit log filter")l.textContent="Filter: "+sel.join(", ")});h=d.innerHTML}}
    if(T==="version control")h=vcHTML()}catch(e){}return h};
window.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest(".ep-evtg [data-evt]");if(!t)return;ev.preventDefault();ev.stopPropagation();S.evt=t.getAttribute("data-evt");save();show()},true);

/* Audit logs › filter. Platform (ui-ngx audit-log-filter): the button opens "Audit log types" (any number of action types, "Any type" when empty)
   with Reset / Cancel / Update; with a filter the button reads "Filter: Added, Updated". Here it is a dialog, on the platform a popover. */
var ALFT=["Added","Deleted","Updated","Attributes updated","Attributes deleted","Telemetry updated","Telemetry deleted","RPC call","Credentials updated","Credentials read","Attributes read","Assigned to Customer","Unassigned from Customer","Owner changed","Added to group","Removed from group","Relation updated","Relation deleted","All relation deleted","Alarm acknowledged","Alarm cleared","Alarm deleted","Alarm assigned","Alarm unassigned","Added comment","Updated comment","Deleted comment","Assigned to Edge","Unassigned from Edge","Device provisioned"];
function dlgALF(){var d=GD.alf;if(!d)return;var body='<div class="ep-gform"><div class="ep-gfr ep-alfr"><span class="k">Audit log types</span><div class="v"><div class="ep-alfl" role="group" aria-label="Audit log types">'+ALFT.map(function(t){var on=d.sel.indexOf(t)>=0;return '<button type="button" class="ep-alfc'+(on?' on':'')+'" aria-pressed="'+(on?"true":"false")+'" data-alf="'+t+'">'+t+'</button>'}).join("")+'</div><div class="ep-alfh">'+(d.sel.length?d.sel.length+" selected":"Any type")+'</div></div></div></div>';
  dlgOpen("Audit log filter",body,dlgBtn("Reset","alfreset")+'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Update","alfgo",1,!d.dirty),"ep-dlg-gadd ep-dlg-gform ep-dlg-alf")}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var ob=t.closest(".eg-tdhead .eg-tdbtn");if(ob&&S.gtab==="Activity"&&/^(Audit log filter|Filter: )/.test((ob.querySelector(".mdc-button__label")||ob).textContent.trim())&&ob.closest("#egDrawer,#epPage")){ev.preventDefault();ev.stopPropagation();GD.alf={sel:(S.alf||[]).slice(),dirty:0};dlgALF();return}
  if(!GD.alf)return;var c=t.closest(".ep-dlg-alf [data-alf]");if(c){ev.preventDefault();ev.stopPropagation();var v=c.getAttribute("data-alf"),i=GD.alf.sel.indexOf(v);if(i>=0)GD.alf.sel.splice(i,1);else GD.alf.sel.push(v);GD.alf.dirty=1;dlgALF();return}
  var b=t.closest(".ep-dlg-alf [data-dlg]");if(!b)return;var k=b.getAttribute("data-dlg");if(k==="close"){GD.alf=null;return}ev.preventDefault();ev.stopPropagation();
  if(k==="alfreset"){GD.alf.sel=[];GD.alf.dirty=1;dlgALF();return}if(k==="alfgo"){S.alf=ALFT.filter(function(x){return GD.alf.sel.indexOf(x)>=0});GD.alf=null;dlgClose();save();show()}},true);

/* Activity › Version control: a white card on the grey ground, rows with the label on the left and dividers — as the entity group page.
   Fields as on the platform (Repository settings). */
function vcHTML(){var rw=function(l,v,req){return '<div class="ep-vc2r"><span class="k">'+l+(req?'<b>*</b>':'')+'</span><div class="v">'+v+'</div></div>'},inp=function(ph,val){return '<input class="epd-in" data-ph="2" value="'+(val||"")+'" placeholder="'+ph+'" aria-label="'+ph+'">'},
    ck=function(l){return '<label class="ep-vccb" aria-label="'+l+'">'+mi("check_box_outline_blank")+'</label>'};
  return '<div class="eg-tdframe ep-vc2"><div class="ep-vc2card"><div class="ep-vc2h"><b>Repository settings</b><span class="flex-1"></span><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-ib mat-unthemed" title="Help">'+mi("help")+'</button></div>'+
    rw("Repository URL",inp("e.g. https://github.com/company/tb-config.git"),1)+rw("Default branch name",inp("e.g. main","main"))+rw("Read-only",ck("Read-only"))+rw("Show merge commits",ck("Show merge commits"))+
    '<div class="ep-vc2sub">Authentication settings</div>'+rw("Authentication method",'<select class="epd-in" aria-label="Authentication method"><option selected>Password / access token</option><option>Private key</option></select>',1)+rw("Username",inp("Enter username"))+rw("Password / access token",'<input class="epd-in" data-ph="2" type="password" placeholder="Enter password / access token" aria-label="Password / access token" autocomplete="off">')+
    '<div class="ep-vc2f"><button class="mdc-button mdc-button--outlined eg-tdbtn" type="button"><span class="mdc-button__label">Check access</span></button><button class="mdc-button mdc-button--unelevated ep-vcsave" type="button" disabled><span class="mdc-button__label">Save</span></button></div></div></div>'}
/* Esc cancels the inline field edit wherever the focus is (a switch or a toggle does not take focus) */
window.addEventListener("keydown",function(ev){if(ev.key!=="Escape"||S.edst!=="field"||!S.dField||(typeof MSEL!=="undefined"&&MSEL))return;if(ev.target.closest&&ev.target.closest(".eph-fedit"))return;
  if(document.querySelector(".ep-dlg-bd,.ep2-menu,.ep-mselp,#epRC"))return;var c=document.querySelector('.eph-fedit [data-dmode="cancel"]');if(c){ev.preventDefault();c.click()}},true);

/* "New widget" is a two-step dialog: 1 Widget — the keys, the widgets bundle and the preview (what the platform shows as "widget mode" in place
   of the table); 2 Dashboard — the platform's "Add widget to dashboard" (select existing / create new, Open dashboard). */
function nwChecked(fr){var ks=[];if(!fr)return ks;[].forEach.call(fr.querySelectorAll("tbody tr.ep-tdchk"),function(tr){var b=tr.querySelector('[data-menu="tblRow"]'),k=b?b.getAttribute("data-key"):(tdN(tr,2)?tdN(tr,2).textContent.trim():"");if(k&&ks.indexOf(k)<0)ks.push(k)});return ks}
function nwKeysAll(kind){var ks=[];$$("#egDrawer .eg-tdframe,#epPage .eg-tdframe").forEach(function(fr){if(!fr.offsetParent)return;[].forEach.call(fr.querySelectorAll('[data-menu="tblRow"]'+(kind?'[data-kind="'+kind+'"]':"")),function(b){var k=b.getAttribute("data-key");if(k&&ks.indexOf(k)<0)ks.push(k)})});return ks}
function nwOpen(keys,kind){if(!kind){var f=[].filter.call(document.querySelectorAll("#egDrawer .eg-tdframe,#epPage .eg-tdframe"),function(x){return x.offsetParent})[0];kind=f?selKind(f):"t"}
  GD.nw={step:1,kind:kind||"t",all:nwKeysAll(kind||"t")};S.wm={keys:(keys||[]).slice(),i:0,ctx:wmCtx()};(keys||[]).forEach(function(k){if(GD.nw.all.indexOf(k)<0)GD.nw.all.push(k)});save();dlgNW()}
function dlgNW(){var d=GD.nw;if(!d||!S.wm)return;var keys=S.wm.keys||[],body,foot,cls="ep-dlg-nw",B=S.wbundle&&WMW[S.wbundle]?S.wbundle:"",L=B?WMW[B]:[],w=L[Math.max(0,Math.min(L.length-1,S.wm.i||0))]||"";
  var st=function(n,t){var on=d.step===n,done=d.step>n;return '<span class="st'+(on?' on':done?' done':'')+'" role="listitem"'+(on?' aria-current="step"':'')+'><span class="ic">'+(done?mi("check"):n)+'</span><span class="lb">'+t+'</span></span>'},steps='<div class="ep-awst ep-nwst" role="list">'+st(1,"Widget")+'<span class="ln"></span>'+st(2,"Dashboard")+'</div>';
  if(d.step===1){var rest=d.all.filter(function(k){return keys.indexOf(k)<0}),lab=d.kind==="a"?"Attributes":"Telemetry keys";
    body=steps+'<div class="ep-nwkeys"><span class="k">'+lab+'</span><div class="v">'+keys.map(function(k){return '<span class="ep-nwchip">'+q(k)+'<button type="button" data-nwrm="'+q(k)+'" title="Remove '+q(k)+'" aria-label="Remove '+q(k)+'">'+mi("close")+'</button></span>'}).join("")+
      (rest.length?'<select class="epd-in ep-nwadd" aria-label="Add key"><option value="" selected disabled hidden>Add key</option>'+rest.map(function(k){return '<option>'+q(k)+'</option>'}).join("")+'</select>':'')+'</div></div>'+
      (keys.length?wmHTML():'<div class="ep-wmempty ep-nwnone">Add at least one key to see the widget</div>');
    foot=dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Next","nwnext",1,!(keys.length&&w))}
  else{cls+=" ep-dlg-awd";body=steps+'<div class="ep-nwsum">'+mi("show_chart")+'<span><b>'+q(w)+'</b> · '+keys.map(q).join(", ")+'</span></div>'+
      '<div class="ep-awd"><label class="ep-awdo"><input type="radio" name="awd" value="0" checked><span>Select existing dashboard</span><input class="epd-in" data-awd="dash" placeholder="Dashboard*" list="ep-awdl"><datalist id="ep-awdl"><option>Smart home overview</option><option>Energy monitoring</option><option>Cold chain</option></datalist></label>'+
      '<label class="ep-awdo"><input type="radio" name="awd" value="1"><span>Create new dashboard</span><input class="epd-in" data-awd="new" placeholder="New dashboard title" disabled></label></div><label class="ep-awdc"><input type="checkbox" data-awd="open"> Open dashboard</label>';
    foot=dlgBtn("Back","nwback")+'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Add","awdadd",1,1)}
  dlgOpen("New widget",body,foot,cls);if(d.step===2){var f=$('.ep-dlg-nw [data-awd="dash"]');if(f)try{f.focus()}catch(e){}}}
var wmRenderNW=wmRender;wmRender=function(){if(GD.nw){if(S.wm&&document.querySelector(".ep-dlg-nw")){if(GD.nw.step===1)dlgNW();return}GD.nw=null;S.wm=null}return wmRenderNW.apply(this,arguments)};
wmOpen=function(keys){nwOpen(keys)};
window.addEventListener("click",function(ev){var t=ev.target,d=GD.nw;if(!d||!t.closest)return;
  var rm=t.closest(".ep-dlg-nw [data-nwrm]");if(rm){ev.preventDefault();ev.stopPropagation();var k=rm.getAttribute("data-nwrm"),i=S.wm.keys.indexOf(k);if(i>=0)S.wm.keys.splice(i,1);save();dlgNW();return}
  var b=t.closest(".ep-dlg-nw [data-dlg]");if(!b)return;var a=b.getAttribute("data-dlg");
  if(a==="nwnext"){ev.preventDefault();ev.stopPropagation();if(b.disabled)return;d.step=2;dlgNW();return}
  if(a==="nwback"){ev.preventDefault();ev.stopPropagation();d.step=1;dlgNW();return}
  if(a==="close"||(a==="awdadd"&&!b.disabled)){GD.nw=null;S.wm=null;save()}},true);
document.addEventListener("change",function(ev){var t=ev.target;if(!GD.nw||!t.classList||!t.classList.contains("ep-nwadd")||!t.value)return;ev.stopPropagation();if(S.wm.keys.indexOf(t.value)<0)S.wm.keys.push(t.value);save();dlgNW()},true);


/* ===== 21.12 review (6) ===== */
/* Inline edit is the default way to edit (By sections stays as the variant) */
if(!S.racthDef2){S.racth="head";S.racthDef2=1;try{save();show()}catch(e){}}
/* By sections: the block in edit has no frame, bar or tint — only its fields and Cancel / Save */
(function(){var ap=function(){try{var rt=document.querySelector(".tb-root");if(rt)rt.classList.toggle("ep-bysec",S.racth!=="head")}catch(e){}};var sh=show;show=function(){var x=sh.apply(this,arguments);ap();return x};ap()})();
/* Icons: one place to plug the new icon set in. window.EP_ICONS = { "material name": "<svg …>" } replaces that icon wherever the app layer draws it
   with mi(); icons with no entry stay Material. The icon table itself comes in the next iteration. */
var EP_ICONS=window.EP_ICONS=window.EP_ICONS||{};
var miBase=mi;mi=function(n){var x=EP_ICONS[n];return x?'<mat-icon class="mat-icon notranslate mat-icon-no-color ep-xic" data-ic="'+n+'" aria-hidden="true">'+x+'</mat-icon>':miBase(n)};


/* ===== 21.12 review (7) ===== */
/* Widget bundles as on the platform (application/src/main/data/json/system: widget_bundles + widget_types, master 8f2a9a2), with the logic of the
   telemetry table's widget mode (attribute-table.component.ts): not deprecated, no static widgets; Latest telemetry — every type except RPC
   (time series first, then latest, then alarm); Attributes — latest only. The default bundle is Tables. A bundle with nothing to show says
   "Widgets bundle is empty". [name, type]: t = time series, l = latest, a = alarm. */
var WMW_ALL={"Advanced analytics bundle":[["Advanced analytics view","l"],["Advanced analytics chat assistant","l"]],"Alarm widgets":[["Alarm count","l"],["Alarms table","a"]],"Analogue gauges":[["Temperature radial gauge","l"],["Thermometer scale","l"],["Speed gauge","l"],["Radial gauge","l"],["Compass","l"]],"Buttons":[["Action button","l"],["Two-segment button","l"]],"Cards":[["Value and chart card","t"],["Simple Value and chart card","t"],["Value card","l"],["Horizontal value card","l"],["Label & value card","l"],["Progress bar","l"],["Label widget","l"],["QR Code","l"],["Attributes card","l"],["HTML Value Card","l"],["Markdown/HTML Card","l"]],"Charts":[["Time series chart","t"],["Line chart","t"],["Bar chart","t"],["Point chart","t"],["State chart","t"],["Bar chart with labels","t"],["Range chart","t"],["Value and chart card","t"],["Bars","l"],["Pie","l"],["Doughnut","l"],["Horizontal doughnut","l"],["Polar area","l"],["Radar","l"]],"Control widgets":[["Two-segment button","l"]],"Count widgets":[["Alarm count","l"],["Entity count","l"]],"Date":[],"Digital gauges":[["Simple gauge","l"],["Vertical bar","l"],["Horizontal bar","l"],["Gauge","l"],["Mini gauge","l"],["Digital thermometer","l"],["Digital speedometer","l"],["Digital vertical bar","l"],["Digital horizontal bar","l"],["Simple neon gauge","l"],["Neon gauge","l"],["LCD gauge","l"],["LCD bar gauge","l"]],"Edge widgets":[["Edge Quick Overview","l"]],"Entity admin widgets":[["Device admin table","l"],["Asset admin table","l"]],"Entity widgets":[["Entities table","l"],["Entity count","l"],["Entities hierarchy","l"]],"Files":[],"Gateway widgets":[["Gateway logs","t"],["Gateway custom statistics","t"],["Gateway general chart statistics","t"],["Gateway events","l"],["Gateway general configuration","l"],["Gateway configuration (Single device)","l"],["Gateway connectors","l"],["Gateway status","l"],["Gateway Markdown/HTML Card","l"]],"General high-performance SCADA symbols":[],"GPIO widgets":[["Basic GPIO Panel","l"],["Raspberry Pi GPIO Panel","l"]],"High-performance SCADA energy system":[],"High-performance SCADA fluid system":[],"High-performance SCADA oil & gas":[],"Home page widgets":[["API Usage","l"]],"HTML widgets":[["HTML Value Card","l"],["Markdown/HTML Card","l"]],"Input widgets":[["Update Multiple Attributes","l"],["Photo camera input","l"],["Update server image attribute","l"],["Update shared image attribute","l"],["Update server location attribute","l"],["Update shared location attribute","l"],["Update location time series","l"]],"Liquid level":[["Vertical cylinder tank","l"],["Rectangle tank","l"],["Horizontal cylinder tank","l"],["Horizontal ellipse tank","l"],["Horizontal oval tank","l"],["Vertical oval tank","l"],["Horizontal capsule tank","l"],["Vertical capsule tank","l"],["Horizontal 2:1 elliptical tank","l"],["Horizontal dish ends tank","l"]],"Maps":[["Trip Map","t"],["Route Map","t"],["Map","l"],["Image Map","l"]],"Navigation widgets":[],"SCADA symbols":[],"Scheduling":[],"Status indicators":[["Battery level","l"],["Signal strength","l"],["Progress bar","l"]],"Tables":[["Time series table","t"],["Entities table","l"],["Alarms table","a"]],"Traditional SCADA fluid system":[]};
WMB=Object.keys(WMW_ALL);
var WMW_T={},WMW_A={};WMB.forEach(function(b){WMW_T[b]=WMW_ALL[b].map(function(x){return x[0]});WMW_A[b]=WMW_ALL[b].filter(function(x){return x[1]==="l"}).map(function(x){return x[0]});WMW_ALL[b].forEach(function(x){if(x[1]==="t")WMTS[x[0]]=1})});
WMW=WMW_T;
function wpNum(r,k){var v=wNum(telValue(r,k));return isFinite(v)?v:0}
function wpPct(v){var a=Math.abs(v);if(!a)return 0;var m=Math.pow(10,Math.ceil(Math.log(a)/Math.LN10));if(a/m<.25)m=m/2;return Math.max(4,Math.min(100,Math.round(a/m*100)))}
function wpVal(r,k){var v=telValue(r,k);return q(withUnit(r,k,v)||v||"—")}
function wpGauge(r,k,neon){var v=wpNum(r,k),p=wpPct(v)/100,R=52,a=Math.PI*(1-p),x=70+R*Math.cos(a),y=70-R*Math.sin(a),c=neon?"#00bfa5":"#00695c";
  return '<div class="ep-wp ep-wp-c"><svg viewBox="0 0 140 86" width="220" aria-hidden="true"><path d="M18 70A52 52 0 0 1 122 70" fill="none" stroke="rgba(0,0,0,.1)" stroke-width="10" stroke-linecap="round"/><path d="M18 70A52 52 0 0 1 '+x.toFixed(1)+' '+y.toFixed(1)+'" fill="none" stroke="'+c+'" stroke-width="10" stroke-linecap="round"/></svg><b class="ep-wp-v">'+wpVal(r,k)+'</b><small>'+q(k)+'</small></div>'}
function wpBar(r,k,vert){var p=wpPct(wpNum(r,k));return '<div class="ep-wp ep-wp-c"><div class="ep-wp-bar'+(vert?' v':'')+'"><i style="'+(vert?'height':'width')+':'+p+'%"></i></div><b class="ep-wp-v">'+wpVal(r,k)+'</b><small>'+q(k)+'</small></div>'}
function wpTank(r,k,w){var p=wpPct(wpNum(r,k)),h=/Horizontal/.test(w),rx=/capsule|oval|ellip|cylinder|dish/i.test(w)?(h?28:22):6,W=h?150:84,H=h?84:120,fh=Math.round((H-8)*p/100);
  return '<div class="ep-wp ep-wp-c"><svg viewBox="0 0 '+W+' '+H+'" width="'+(h?210:120)+'" aria-hidden="true"><defs><clipPath id="epTk"><rect x="4" y="4" width="'+(W-8)+'" height="'+(H-8)+'" rx="'+rx+'"/></clipPath></defs><rect x="4" y="4" width="'+(W-8)+'" height="'+(H-8)+'" rx="'+rx+'" fill="rgba(0,0,0,.05)" stroke="rgba(0,0,0,.24)" stroke-width="2"/><rect x="4" y="'+(H-4-fh)+'" width="'+(W-8)+'" height="'+fh+'" fill="#4db6ac" clip-path="url(#epTk)"/></svg><b class="ep-wp-v">'+p+'%</b><small>'+q(k)+'</small></div>'}
function wpCard(r,k,horiz){return '<div class="ep-wp ep-wp-card'+(horiz?' h':'')+'"><small>'+q(k)+'</small><b class="ep-wp-v">'+wpVal(r,k)+'</b></div>'}
function wpRows(r,keys,head){return '<div class="ep-wp ep-wp-t"><table><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join("")+'</tr></thead><tbody>'+keys.map(function(k){return '<tr><td>'+q(k)+'</td><td>'+wpVal(r,k)+'</td></tr>'}).join("")+'</tbody></table></div>'}
function wpEnt(r,keys){return '<div class="ep-wp ep-wp-t"><table><thead><tr><th>Entity name</th>'+keys.map(function(k){return '<th>'+q(k)+'</th>'}).join("")+'</tr></thead><tbody><tr><td>'+q(r.n)+'</td>'+keys.map(function(k){return '<td>'+wpVal(r,k)+'</td>'}).join("")+'</tr></tbody></table></div>'}
function wpAlarms(r){return '<div class="ep-wp ep-wp-t"><table><thead><tr><th>Created time</th><th>Originator</th><th>Type</th><th>Severity</th><th>Status</th></tr></thead><tbody><tr><td>2026-11-27 02:02:30</td><td>'+q(r.n)+'</td><td>High CO2</td><td>Major</td><td>Active Unacknowledged</td></tr></tbody></table></div>'}
function wpMap(r,img){return '<div class="ep-wp ep-wp-map'+(img?' img':'')+'"><i></i>'+mi("place")+'<span>'+q(r.n)+'</span></div>'}
function wpForm(r,keys,btn){return '<div class="ep-wp ep-wp-f">'+keys.slice(0,3).map(function(k){return '<label><span>'+q(k)+'</span><input class="epd-in" value="'+q(String(telValue(r,k)||""))+'" readonly tabindex="-1"></label>'}).join("")+'<button type="button" class="mdc-button mdc-button--unelevated" tabindex="-1"><span class="mdc-button__label">'+(btn||"Save")+'</span></button></div>'}
function wpCount(n,l,ic){return '<div class="ep-wp ep-wp-cnt">'+mi(ic)+'<b class="ep-wp-v">'+n+'</b><small>'+l+'</small></div>'}
function wpText(r,keys,t){return '<div class="ep-wp ep-wp-txt">'+(t?'<b>'+t+'</b>':'')+keys.map(function(k){return '<p><span>'+q(k)+':</span> '+wpVal(r,k)+'</p>'}).join("")+'</div>'}
var WM_KNOWN=/^(Value and chart card|Time series chart|Line chart|Point chart|Range chart|State chart|Bar chart|Bar chart with labels|Bars|Time series table|Pie|Doughnut|Horizontal doughnut|Polar area|Radar)$/;
var wmPreviewB=wmPreview;wmPreview=function(w,keys,r){var k=keys[0];try{if(WM_KNOWN.test(w))return wmPreviewB(w,keys,r);
  if(w==="Simple Value and chart card")return wmPreviewB("Value and chart card",keys,r);
  if(/chart statistics|custom statistics/i.test(w))return kChart(k,"24h");
  if(/tank/i.test(w))return wpTank(r,k,w);
  if(/Thermometer|vertical bar|Battery level/i.test(w))return wpBar(r,k,1);
  if(/horizontal bar|Progress bar|Signal strength|LCD bar/i.test(w))return wpBar(r,k,0);
  if(/gauge|speedometer|Compass|Speed/i.test(w))return wpGauge(r,k,/neon|LCD/i.test(w));
  if(w==="Alarms table")return wpAlarms(r);if(w==="Alarm count")return wpCount(1,"Active alarms","warning");if(w==="Entity count")return wpCount(1,"Devices","devices_other");
  if(/Entities table|admin table|hierarchy/i.test(w))return wpEnt(r,keys);
  if(/Gateway (logs|events|connectors)/i.test(w))return wpRows(r,keys,["Key","Value"]);
  if(/Map/.test(w))return wpMap(r,/Image/.test(w));
  if(/button/i.test(w))return '<div class="ep-wp ep-wp-c"><button type="button" class="mdc-button mdc-button--unelevated" tabindex="-1"><span class="mdc-button__label">'+q(k)+'</span></button></div>';
  if(/^Update|input|GPIO|configuration/i.test(w))return wpForm(r,keys,/^Update/.test(w)?"Save":"Apply");
  if(/Attributes card|Markdown|HTML|Advanced analytics|Quick Overview|API Usage|Gateway status/i.test(w))return wpText(r,keys,/Attributes card/.test(w)?"":q(w));
  if(w==="QR Code")return '<div class="ep-wp ep-wp-c"><div class="ep-wp-qr" aria-hidden="true"></div><small>'+wpVal(r,k)+'</small></div>';
  if(/Horizontal value card/.test(w))return wpCard(r,k,1);
  return wpCard(r,k,0)}catch(e){return wpCard(r,k,0)}};
/* the dialog shows the bundle list for its table: Attributes get the "latest" widgets only; Tables is the default bundle */
var dlgNWb=dlgNW;dlgNW=function(){var d=GD.nw;if(d){WMW=d.kind==="a"?WMW_A:WMW_T;if(!S.wbundle||WMB.indexOf(S.wbundle)<0)S.wbundle="Tables"}return dlgNWb.apply(this,arguments)};
/* New widget: the button starts the selection; with keys picked, "Create widget" opens the dialog */
var tdSelModeBarL=tdSelModeBar;tdSelModeBar=function(fr){var x=tdSelModeBarL.apply(this,arguments);try{var b=fr.querySelector('.ep-tdselbar [data-selm="done"] .mdc-button__label');if(b&&SELM){var t=SELM.act==="ai"?"Create dashboard":"Create widget";if(b.textContent!==t)b.textContent=t}}catch(e){}return x};
/* severity: the platform's mark (ai-sev-mark.component.ts) — triangle with "!" Critical, triangle Major, dot Minor, ring Warning, dashed ring Indeterminate */
var SEVTRI="M6 1.3c.33 0 .64.18.8.47l4.75 8.4c.33.58-.09 1.3-.76 1.3H1.21c-.67 0-1.09-.72-.76-1.3l4.75-8.4c.16-.29.47-.47.8-.47z";
var SEVMARK={critical:'<path class="f" d="'+SEVTRI+'"/><rect class="g" x="5.3" y="4.3" width="1.4" height="3.5" rx=".7"/><circle class="g" cx="6" cy="9.35" r=".78"/>',major:'<path class="f" d="'+SEVTRI+'"/>',minor:'<circle class="f" cx="6" cy="6.2" r="4.6"/>',warning:'<circle class="r" cx="6" cy="6.2" r="4.1"/>',indeterminate:'<circle class="d" cx="6" cy="6.2" r="4.2" pathLength="16" transform="rotate(-90 6 6.2)"/>'};
function sevMarks(){try{$$(".eg-tdchip.eph-sev:not(.k-sev)").forEach(function(c){var s=c.textContent.trim().toLowerCase();if(!SEVMARK[s])return;c.classList.add("k-sev",s);c.insertAdjacentHTML("afterbegin",'<span class="tb-sev-mark '+s+'" aria-hidden="true"><svg viewBox="0 0 12 12" width="12" height="12" focusable="false">'+SEVMARK[s]+'</svg></span>')})}catch(e){}}
epStep(sevMarks);

/* SCADA bundles: their widgets are the SCADA symbols (data/json/system/scada_symbols), all of the "latest" type. Names come from the symbols'
   metadata where the file matches the fqn, otherwise from the fqn. The preview is one generic symbol tile — the symbols themselves are not drawn. */
var WMW_SC={"General high-performance SCADA symbols":["HP Control panel","HP Simple horizontal scale","HP Dynamic horizontal scale","HP Simple vertical scale","HP Dynamic vertical scale","HP Long horizontal connector","HP Long vertical connector","HP Horizontal connector","HP Vertical connector","HP Top right elbow connector","HP Left bottom elbow connector","HP Bottom right elbow connector","HP Left top elbow connector","HP Cross connector","HP Bottom tee connector","HP Right tee connector","HP Left tee connector","HP Top tee connector","HP Drawwork","HP Crane","HP Hook","HP Consumers","HP House","HP Apartments","HP Manufacture","HP Electrical engine"],"High-performance SCADA energy system":["HP Solar panel","HP Stand solar panel","HP Wind turbine","HP Wind turbine cluster","HP Fuel generator","HP Industrial fuel generator","Circuit breaker","Horizontal circuit breaker","HP Voltage relay","HP 3 phase voltage relay","HP Voltage stabilizer","HP Energy meter","HP Two-rate energy meter","HP Three-rate energy meter","HP Four-rate energy meter","HP Electrical distribution board","HP Power socket","HP Single-key switch","HP Two-key switch","HP Top light bulb","HP Bottom light bulb","HP Battery","HP Inverter","HP Large inverter","Horizontal energy systems controller","Vertical energy systems controller","HP Small power transformer","HP Power transformer","HP Low voltage transformer tower","HP Low voltage tower","HP High voltage tower","HP Consumers","HP House","HP Apartments","HP Manufacture"],"High-performance SCADA fluid system":["Centrifugal pump","HP Heat pump","HP Filter","HP Sand filter","HP Horizontal valve","HP Vertical valve","HP Horizontal tank","HP Vertical tank","HP Short vertical tank","HP Pool"],"High-performance SCADA oil & gas":["HP Drilling rig","HP Hook","HP Rotor","HP Preventer","HP Drill","HP Drilling line","HP Platform","HP Electrical engine","HP Oil pump","HP Gas wellhead","HP Gas preventer","HP Heat exchanger","HP Turbine","HP Large vertical separator","Large vertical separator with connector","HP Large horizontal separator","Large horizontal separator with connector","HP Small vertical separator","Small vertical separator with connector","HP Small horizontal separator","Small horizontal separator with connector"],"Traditional SCADA fluid system":["Horizontal pipe","Long horizontal pipe","Extra long horizontal pipe","Vertical pipe","Long vertical pipe","Extra long vertical pipe","Left bottom elbow pipe","Bottom right elbow pipe","Top right elbow pipe","Left top elbow pipe","Cross pipe","Left tee pipe","Bottom tee pipe","Right tee pipe","Top tee pipe","Right elbow drain pipe","Left elbow drain pipe","Left drain pipe","Right drain pipe","Short left drain pipe","Short right drain pipe","Horizontal broken pipe","Vertical broken pipe","Long horizontal broken pipe","Long vertical broken pipe","Top flow meter","Right flow meter","Bottom flow meter","Left flow meter","Horizontal inline flow meter","Vertical inline flow meter","Left analog water level meter","Right analog water level meter","Meter","Small meter","Small right meter","Small left meter","Leak sensor","Centrifugal pump","Small right motor pump","Small left motor pump","Right motor pump","Left motor pump","Right heat pump","Left heat pump","Short bottom filter","Long bottom filter","Short top filter","Long top filter","Sand filter","Horizontal wheel valve","Vertical wheel valve","Horizontal ball valve","Vertical ball valve","Water stop","Vertical tank","Stand vertical tank","Cylindrical tank","Stand cylindrical tank","Small cylindrical tank","Vertical short tank","Stand vertical short tank","Large cylindrical tank","Large stand cylindrical tank","Large vertical tank","Large stand vertical tank","Horizontal tank","Stand horizontal tank","Spherical tank","Small spherical tank","Conical tank","Large conical tank","Elevated tank","Pool"],"SCADA symbols":["Scada symbol"]};
Object.keys(WMW_SC).forEach(function(b){if(WMB.indexOf(b)<0)return;WMW_T[b]=WMW_SC[b].slice();WMW_A[b]=WMW_SC[b].slice();WMW_SC[b].forEach(function(n){WMW_SC["~"+n]=1})});
var wmPreviewSc=wmPreview;wmPreview=function(w,keys,r){if(WMW_SC["~"+w]&&!WM_KNOWN.test(w))return '<div class="ep-wp ep-wp-c"><div class="ep-wp-sym">'+mi("settings_input_component")+'</div><b class="ep-wp-v">'+wpVal(r,keys[0])+'</b><small>'+q(keys[0])+'</small></div>';return wmPreviewSc(w,keys,r)};

/* ===== 21.12 review (8) ===== */
/* Menus are placed by their right edge before the markup upgrade changes their width; with the new, narrower menu style they ended up off their
   button. After the menu has its final width it is put back on the edge it was aligned to, and only then it appears (scale + fade, as Material). */
(function(){var SEL=".ep2-menu,.ep-mselp,.ep-wmmenu,.ep-kvac";
  var fix=function(m){if(m.__epm)return;m.__epm=1;var r0=m.getBoundingClientRect(),R0=r0.right,W0=r0.width,fin=0;m.classList.add("ep-mpre");
    var done=function(){if(fin||!m.isConnected)return;fin=1;try{var w=m.offsetWidth;if(m.classList.contains("ep2-menu")&&!m.classList.contains("ep-grpmenu")&&m.style.left&&Math.abs(w-W0)>1)m.style.left=Math.max(8,Math.min(innerWidth-w-8,R0-w))+"px";
      var r=m.getBoundingClientRect();m.style.transformOrigin=(r.left+r.width/2>innerWidth/2?"top right":"top left")}catch(e){}m.classList.remove("ep-mpre");m.classList.add("ep-min")};
    requestAnimationFrame(function(){requestAnimationFrame(done)});setTimeout(done,160)};
  try{new MutationObserver(function(ms){ms.forEach(function(x){[].forEach.call(x.addedNodes,function(n){if(n.nodeType===1&&n.matches&&n.matches(SEL))fix(n)})})}).observe(document.body,{childList:true})}catch(e){}})();

/* Icon variants as in the platform's AI block: it draws delete, info and error as the outlined glyphs of the Round set (delete_outline, info_outline, error_outline). */
var EP_ICALIAS={"delete":"delete_outline","info":"info_outline","error":"error_outline"};
var miAl=mi;mi=function(n){return miAl(EP_ICALIAS[n]||n)};
function icAlias(root){try{[].forEach.call((root||document).querySelectorAll(".mat-icon,.material-icons"),function(e){if(e.firstElementChild)return;var t=e.textContent.trim(),a=EP_ICALIAS[t];if(a)e.textContent=a})}catch(e){}}
epStep(function(){icAlias(document)});
try{new MutationObserver(function(ms){ms.forEach(function(x){[].forEach.call(x.addedNodes,function(n){if(n.nodeType===1)icAlias(n)})})}).observe(document.body,{childList:true})}catch(e){}

/* ===== 21.12 review (9) ===== */
/* New widget dialog: no stepper; the keys are chips inside one input, typing in it offers the device's other keys; the bundle is a plain dropdown;
   under a divider there is a Preview section (no coloured header, no tinted ground). */
var NWAC=null,NWFOC=0;
function nwAcClose(){if(NWAC){NWAC.remove();NWAC=null}}
function nwAcShow(inp){var d=GD.nw;if(!d||!S.wm||!inp||!inp.isConnected){nwAcClose();return}
  var s=inp.value.trim().toLowerCase(),keys=S.wm.keys||[],list=d.all.filter(function(k){return keys.indexOf(k)<0&&k.toLowerCase().indexOf(s)>=0});
  if(!list.length&&!s){nwAcClose();return}
  if(!NWAC){NWAC=document.createElement("div");NWAC.className="ep-mselp ep-kvac ep-nwac";NWAC.setAttribute("role","listbox");NWAC.id="ep-nwac";document.body.appendChild(NWAC)}
  NWAC.innerHTML=list.length?list.map(function(k,j){return '<button type="button" tabindex="-1" class="ep-mselo'+(s&&j===0?' act':'')+'" role="option" data-nwac="'+q(k)+'"'+(typeof KVTC!=="undefined"&&KVTC[k]?' data-vt="'+KVTC[k]+'"':'')+'>'+q(k)+'</button>'}).join(""):'<div class="ep-msele">No matches</div>';
  var box=inp.closest(".ep-nwci")||inp,r=box.getBoundingClientRect();NWAC.style.cssText="position:fixed;left:"+Math.round(r.left)+"px;top:"+Math.round(r.bottom+4)+"px;width:"+Math.round(r.width)+"px;max-height:"+Math.max(120,Math.min(256,innerHeight-r.bottom-12))+"px;overflow:auto";
  inp.setAttribute("aria-expanded","true")}
function nwAcPick(k){if(!GD.nw||!S.wm)return;if(S.wm.keys.indexOf(k)<0)S.wm.keys.push(k);nwAcClose();save();NWFOC=1;dlgNW()}
dlgNW=function(){var d=GD.nw;if(!d||!S.wm)return;WMW=d.kind==="a"?WMW_A:WMW_T;if(!S.wbundle||WMB.indexOf(S.wbundle)<0)S.wbundle="Tables";
  var keys=S.wm.keys||[],B=S.wbundle,L=WMW[B]||[],i=Math.max(0,Math.min(L.length-1,S.wm.i||0)),w=L[i]||"",body,foot,cls="ep-dlg-nw ep-dlg-nw2",lab=d.kind==="a"?"Attributes":"Telemetry keys";
  if(d.step===1){
    var chips=keys.map(function(k){return '<span class="ep-nwchip">'+q(k)+'<button type="button" data-nwrm="'+q(k)+'" title="Remove '+q(k)+'" aria-label="Remove '+q(k)+'">'+mi("close")+'</button></span>'}).join("");
    var pv=!keys.length?'<div class="ep-nwnone">Add at least one key to see the widget</div>':!L.length?'<div class="ep-nwnone">Widgets bundle is empty</div>':
      '<div class="ep-nwcar">'+(L.length>1?'<button type="button" class="mdc-icon-button mat-mdc-icon-button ep-nwnav" data-wm="prev" title="Previous widget" aria-label="Previous widget"'+(i>0?'':' disabled')+'>'+mi("keyboard_arrow_left")+'</button>':'')+
      '<div class="ep-wmcard"><div class="ep-wmct"><span>'+q(w)+'</span>'+(WMTS[w]?'<small>'+mi("schedule")+'Realtime - last 1 hour</small>':'')+'</div><div class="ep-wmpv">'+wmPreview(w,keys,rec())+'</div></div>'+
      (L.length>1?'<button type="button" class="mdc-icon-button mat-mdc-icon-button ep-nwnav" data-wm="next" title="Next widget" aria-label="Next widget"'+(i<L.length-1?'':' disabled')+'>'+mi("keyboard_arrow_right")+'</button>':'')+'</div>'+
      (L.length>1?'<div class="ep-wmdots">'+L.map(function(x,j){return '<i class="'+(j===i?'on':'')+'" data-wm="dot" data-wi="'+j+'" title="'+q(x)+'"></i>'}).join("")+'</div>':'');
    body='<div class="ep-nwf"><div class="ep-nwpvh">Settings</div><div class="ep-nwrow"><label class="k" for="ep-nwin">'+lab+'</label><div class="ep-nwci">'+chips+'<input id="ep-nwin" class="ep-nwin" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ep-nwac" placeholder="'+(keys.length?"Add key":"Type to find a key")+'" data-ph="2"></div></div>'+
      '<div class="ep-nwrow"><span class="k" id="ep-nwbl">Widgets bundle</span><button type="button" class="ep-msel ep-nwb" data-nwb aria-haspopup="listbox" aria-expanded="false" aria-labelledby="ep-nwbl ep-nwbv"><span class="v" id="ep-nwbv">'+q(B)+'</span>'+mi("arrow_drop_down")+'</button></div></div>'+
      '<div class="ep-nwdiv" role="separator"></div><div class="ep-wm ep-nwpvw"><div class="ep-nwpvh">Preview</div>'+pv+'</div>';
    foot=dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Next","nwnext",1,!(keys.length&&w))}
  else{cls+=" ep-dlg-awd";body='<div class="ep-nwsum">'+mi("show_chart")+'<span><b>'+q(w)+'</b> · '+keys.map(q).join(", ")+'</span></div>'+
      '<div class="ep-awd"><label class="ep-awdo"><input type="radio" name="awd" value="0" checked><span>Select existing dashboard</span><input class="epd-in" data-awd="dash" placeholder="Dashboard*" list="ep-awdl"><datalist id="ep-awdl"><option>Smart home overview</option><option>Energy monitoring</option><option>Cold chain</option></datalist></label>'+
      '<label class="ep-awdo"><input type="radio" name="awd" value="1"><span>Create new dashboard</span><input class="epd-in" data-awd="new" placeholder="New dashboard title" disabled></label></div><label class="ep-awdc"><input type="checkbox" data-awd="open"> Open dashboard</label>';
    foot=dlgBtn("Back","nwback")+'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Add","awdadd",1,1)}
  nwAcClose();dlgOpen("New widget",body,foot,cls);
  if(d.step===2){var f=$('.ep-dlg-nw [data-awd="dash"]');if(f)try{f.focus()}catch(e){}}
  else if(NWFOC){var f1=$(NWFOC===2?".ep-dlg-nw [data-nwb]":".ep-dlg-nw .ep-nwin");NWFOC=0;if(f1)try{f1.focus()}catch(e){}}};
window.addEventListener("click",function(ev){var t=ev.target;if(!GD.nw||!t.closest)return;
  var nb=t.closest(".ep-dlg-nw [data-nwb]");if(nb){ev.preventDefault();ev.stopPropagation();if(MSEL&&MSEL.b===nb){mselClose();return}
    mselOpen(nb,WMB.map(function(n){return {v:n,t:n}}),S.wbundle,function(v){S.wbundle=v;if(S.wm)S.wm.i=0;mselClose();save();NWFOC=2;dlgNW()});var f=MSEL.p.querySelector(".sel")||MSEL.p.querySelector(".ep-mselo");if(f)try{f.focus()}catch(e){}return}
  var ci=t.closest(".ep-dlg-nw .ep-nwci");if(ci&&!t.closest("button")){var inp=ci.querySelector(".ep-nwin");if(inp&&document.activeElement!==inp)try{inp.focus()}catch(e){}}},true);
window.addEventListener("click",function(ev){var rm=ev.target.closest&&ev.target.closest(".ep-dlg-nw2 [data-nwrm]");if(rm&&GD.nw)NWFOC=1},true);
document.addEventListener("focusin",function(ev){var t=ev.target;if(t&&t.matches&&t.matches(".ep-dlg-nw .ep-nwin"))nwAcShow(t)},true);
document.addEventListener("input",function(ev){var t=ev.target;if(t&&t.matches&&t.matches(".ep-dlg-nw .ep-nwin"))nwAcShow(t)},true);
document.addEventListener("focusout",function(ev){var t=ev.target;if(t&&t.matches&&t.matches(".ep-dlg-nw .ep-nwin"))setTimeout(function(){if(document.activeElement!==t||!t.isConnected)nwAcClose()},140)},true);
window.addEventListener("mousedown",function(ev){var b=ev.target.closest&&ev.target.closest("[data-nwac]");if(b){ev.preventDefault();ev.stopPropagation();nwAcPick(b.getAttribute("data-nwac"));return}
  if(NWAC&&!(ev.target.closest&&ev.target.closest(".ep-nwci,.ep-nwac")))nwAcClose()},true);
window.addEventListener("keydown",function(ev){var t=ev.target;if(!GD.nw||!t.matches||!t.matches(".ep-dlg-nw .ep-nwin"))return;
  if(ev.key==="Backspace"&&!t.value&&S.wm&&S.wm.keys.length){ev.preventDefault();ev.stopPropagation();S.wm.keys.pop();save();NWFOC=1;dlgNW();return}
  if(!NWAC){if(ev.key==="ArrowDown"){ev.preventDefault();nwAcShow(t)}return}
  var os=[].slice.call(NWAC.querySelectorAll(".ep-mselo")),cur=NWAC.querySelector(".ep-mselo.act"),i=os.indexOf(cur);
  if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();nwAcClose();t.setAttribute("aria-expanded","false");return}
  if((ev.key==="ArrowDown"||ev.key==="ArrowUp")&&os.length){ev.preventDefault();ev.stopPropagation();i=ev.key==="ArrowDown"?(i+1)%os.length:(i<=0?os.length-1:i-1);os.forEach(function(o,j){o.classList.toggle("act",j===i)});try{os[i].scrollIntoView({block:"nearest"})}catch(e){}return}
  if(ev.key==="Enter"){ev.preventDefault();ev.stopPropagation();if(cur)nwAcPick(cur.getAttribute("data-nwac"))}},true);
var dlgCloseNw=dlgClose;dlgClose=function(){nwAcClose();return dlgCloseNw.apply(this,arguments)};

/* Selection toolbar: the widget and dashboard actions are buttons with text (the same names as the buttons next to the search); Pin and Delete stay icons */
function selBarText(){try{$$(".eg-tdframe .ep-tdselbar").forEach(function(bar){[[".ep-selwid","New widget"],[".ep-selai","New AI dashboard"]].forEach(function(x){var b=bar.querySelector(x[0]);if(!b)return;var l=b.querySelector(".mdc-button__label");
    if(l&&l.textContent!==x[1])l.textContent=x[1];if(b.title!==x[1]){b.title=x[1];b.setAttribute("aria-label",x[1])}b.classList.add("ep-seltx")})})}catch(e){}}
epStep(selBarText);
var tdSelTx=tdSel;tdSel=function(fr){var x=tdSelTx.apply(this,arguments);selBarText();return x};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-tdselbar .ep-selwid");if(!b)return;ev.preventDefault();ev.stopPropagation();var fr=b.closest(".eg-tdframe");nwOpen(nwChecked(fr),selKind(fr))},true);


/* ===== 21.12 review (11) ===== */
/* Toolbar order: what narrows the list (the scope switch) sits next to the search; New widget / New AI dashboard sit with the actions on the right */
function tbOrder(){try{$$("#egDrawer .eg-tdhead,#epPage .eg-tdhead").forEach(function(hd){var se=hd.querySelector(":scope>.eg-tdsearch"),sc=hd.querySelector(":scope>.eph-ascope");if(se&&sc&&se.nextElementSibling!==sc)se.insertAdjacentElement("afterend",sc)})}catch(e){}}
epStep(tbOrder);
/* MQTT Basic: its three fields are three rows (Client ID, User name, Password), as the access token is one. Password is hidden until Show.
   Copy takes all three at once, as the platform's "Copy MQTT credentials" (copy-device-credentials.component.ts). */
function credRows(){try{$$("#egDrawer .eph-crrow[data-crt='MQTT Basic'],#epPage .eph-crrow[data-crt='MQTT Basic']").forEach(function(cr){if(cr.classList.contains("eph-mq")||cr.closest(".editing:not(.eph-fedit)")||cr.querySelector(".eph-ecred,.ep-credtg"))return;
    var r=rec(),m=r?mqc(r):null,sec=cr.parentElement,ty=sec&&sec.querySelector(":scope>.eph-crtype");if(!m||!ty)return;
    var k=cr.querySelector(".epd-k"),v=cr.querySelector(".epd-v"),pen=v&&v.querySelector(".eph-fpen"),penH=pen?pen.outerHTML:"";if(!k||!v)return;
    var val=function(x){return x?'<span>'+q(x)+'</span>':'<span class="eph-dim">—</span>'};
    var cn=v.querySelector(".eph-cnv");if(!cn)return;cr.classList.add("eph-mq");k.textContent="Client ID";cn.innerHTML=m.c?'<span class="eph-tok"><code>'+q(m.c)+'</code></span>':val("");
    var row=function(l,inner,cls){return '<div class="epd-row epd-hrow eph-mqrow eph-crnamed eph-mq '+cls+'" data-crt="MQTT Basic"><span class="epd-k">'+l+'</span><span class="epd-v"><span class="eph-cnv">'+inner+'</span>'+penH+'</span></div>'};
    cr.insertAdjacentHTML("afterend",row("User name",val(m.u),"eph-mqu")+row("Password",m.p?'<span class="eph-tok"><code>'+q(m.p)+'</code></span>':val(""),"eph-mqpw"));
    var tv=ty.querySelector(".eph-cnv>span")||ty.querySelector(".eph-cnv");if(tv&&!tv.querySelector("[data-copymqtt]"))tv.insertAdjacentHTML("beforeend",'<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-ic" data-copymqtt title="Copy MQTT credentials" aria-label="Copy MQTT credentials">'+mi("content_copy")+'</button>')});
  /* the rows stay together under the type row, whatever was moved around them */
  $$("#egDrawer .eph-crrow.eph-mq,#epPage .eph-crrow.eph-mq").forEach(function(cr){var sec=cr.parentElement,u=sec.querySelector(":scope>.eph-mqu"),pw=sec.querySelector(":scope>.eph-mqpw");
    if(u&&cr.nextElementSibling!==u)cr.insertAdjacentElement("afterend",u);if(u&&pw&&u.nextElementSibling!==pw)u.insertAdjacentElement("afterend",pw)});
  $$(".eph-mq .eph-tok").forEach(function(t){var pw=!!t.closest(".eph-mqpw"),nm=pw?"password":"client ID",Nm=pw?"Password":"Client ID",mk=t.querySelector(".eph-tokm"),b=t.querySelector(".eph-tokeye");if(mk&&mk.getAttribute("aria-label")!==Nm+" is hidden")mk.setAttribute("aria-label",Nm+" is hidden");
    if(b){var on=b.getAttribute("aria-pressed")==="true",tt=(on?"Hide ":"Show ")+nm;if(b.title!==tt){b.title=tt;b.setAttribute("aria-label",tt)}}})}catch(e){}}
epStep(credRows);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-mqrow .eph-fpen");if(!b||S.racth!=="head")return;ev.preventDefault();ev.stopPropagation();FSNAP={};S.dBlk="conn";S.dEdit=0;S.dField="Credentials";save();show()},true);
var tokSetMq=tokSet;tokSet=function(t,on){tokSetMq(t,on);try{if(t.closest(".eph-mqpw")){var b=t.querySelector(".eph-tokeye"),tt=on?"Hide password":"Show password";if(b){b.title=tt;b.setAttribute("aria-label",tt)}}}catch(e){}};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-copymqtt]");if(!b)return;ev.stopPropagation();ev.preventDefault();var m=mqc(rec()),o={};if(m.c)o.clientId=m.c;if(m.u)o.userName=m.u;if(m.p)o.password=m.p;
  try{var pr=navigator.clipboard&&navigator.clipboard.writeText(JSON.stringify(o).replace(/"([^"]+)":/g,"$1:"));if(pr&&pr.catch)pr.catch(function(){})}catch(e){}dlgToast("Device MQTT authentication has been copied to clipboard")},true);

/* ===== 21.12 review (12) ===== */
/* Access token mask as the AI block's (ai-hand-over.component.ts, masked()): first 4 + 8 bullets + last 4; a password shows bullets only */
function tokMaskFmt(){try{$$("#egDrawer .eph-tok,#epPage .eph-tok").forEach(function(t){var c=t.querySelector("code"),m=t.querySelector(".eph-tokm");if(!c||!m)return;var v=c.textContent.trim(),pw=!!t.closest(".eph-mqpw"),
    s=pw?"••••••••":(v.length>8?v.slice(0,4)+"••••••••"+v.slice(-4):"••••••••");if(m.textContent!==s)m.textContent=s})}catch(e){}}
epStep(tokMaskFmt);
/* Entity icon in the header: the AI block's icon and palette for the kind (ai-action.models.ts, ENTITY_KINDS: DEVICE memory, GATEWAY lan; palette "device") */
function entIcon(){try{var dev=S.ent==="device",r=dev?rec():null,ic=dev?(r&&r.gw?"lan":"memory"):"";$$("#egDrawer .eph-entic,#epPage .eph-entic,.tb-main .eph-pentic").forEach(function(e){if(e.closest("#epRC"))return;
    if(!e.classList.contains("eph-entpal"))e.classList.add("eph-entpal");var m=e.querySelector(".mat-icon");if(ic&&m&&!m.firstElementChild&&m.textContent.trim()!==ic)m.textContent=ic})}catch(e){}}
epStep(entIcon);
/* Details: an icon in front of every field label. Drawn by CSS from data-ki, so the label's own text node stays first. */
var KICON={"State":"sensors","Device profile":"mdi:alpha-d-box","Asset profile":"mdi:alpha-a-box","Credentials type":"security","Access token":"vpn_key","Certificate":"verified_user","Client ID":"fingerprint","User name":"person","Password":"password",
  "Is gateway":"lan","Overwrite activity time for connected device":"update","Owner":"domain","Groups":"folder","Customer":"supervisor_account","Rule chain":"settings_ethernet","Queue":"low_priority","Label":"label","Description":"notes","Created":"schedule",
  "Assigned firmware":"system_update_alt","Assigned software":"apps","Reported firmware":"memory","Reported software":"apps","Edge":"router","Name":"badge","Type":"category","Profile type":"category","Transport type":"swap_horiz","Devices":"memory","Credentials":"security","Edge rule chain":"settings_ethernet","Mobile dashboard":"smartphone","Default dashboard":"dashboard"};
function keyIcons(){try{$$("#egDrawer .epd-row>.epd-k,#epPage .epd-row>.epd-k").forEach(function(k){var n=k.firstChild,t=n&&n.nodeType===3?n.textContent.trim():(k.textContent||"").trim().replace(/\s*\*$/,""),ic=kiInDetails(k.parentElement)?(KICON[t]||KICON[t.replace(/\s*\*$/,"")]||""):"";
    if((k.getAttribute("data-ki")||"")!==ic){if(ic)k.setAttribute("data-ki",ic);else k.removeAttribute("data-ki")}})}catch(e){}}
epStep(keyIcons);
/* Time column: one width in every table of the page (as in Attributes) */
function timeCols(){try{$$("#egDrawer table thead th,#epPage table thead th").forEach(function(th){if(/^(Last update time|Created time|Event time|Timestamp|Time|Start time|Updated time)$/.test(th.textContent.trim())&&!th.classList.contains("eph-tcol"))th.classList.add("eph-tcol")})}catch(e){}}
epStep(timeCols);

/* New widget, step 2: existing dashboards are a table with radio buttons; "Create new dashboard" is the first choice, above it */
var NWDASH=[["Smart home overview","2026-11-12 09:41:07"],["Energy monitoring","2026-10-28 14:05:52"],["Cold chain","2026-10-03 11:17:30"],["Office air quality","2026-09-19 16:48:11"],["Fleet tracking","2026-08-30 08:22:45"],["Water metering","2026-07-14 13:09:26"]];
var dlgNW1=dlgNW;dlgNW=function(){var d=GD.nw;if(!d||!S.wm||d.step!==2)return dlgNW1.apply(this,arguments);
  var keys=S.wm.keys||[],L=WMW[S.wbundle]||[],w=L[Math.max(0,Math.min(L.length-1,S.wm.i||0))]||"";if(d.dm===undefined){d.dm="ex";d.dsel="";d.dnew="";d.dq="";d.dopen=false}
  var qq=(d.dq||"").toLowerCase(),rows=NWDASH.filter(function(x){return x[0].toLowerCase().indexOf(qq)>=0});
  var body='<div class="ep-nwsum">'+mi("show_chart")+'<span><b>'+q(w)+'</b> · '+keys.map(q).join(", ")+'</span></div>'+
    '<label class="ep-nwnew'+(d.dm==="new"?" on":"")+'"><input type="radio" name="nwd" data-nwd="new"'+(d.dm==="new"?" checked":"")+'><span class="t">Create new dashboard</span><input class="epd-in" data-nwdnew placeholder="New dashboard title" data-ph="2" value="'+q(d.dnew||"")+'" aria-label="New dashboard title"></label>'+
    '<div class="ep-nwdh"><span class="t">Existing dashboards</span><label class="eg-search ep-nwds">'+mi("search")+'<input type="text" data-nwdq placeholder="Search dashboards" data-ph="2" value="'+q(d.dq||"")+'" aria-label="Search dashboards"></label></div>'+
    '<div class="ep-nwdt ep-nwgal" role="radiogroup" aria-label="Existing dashboards">'+
    (rows.length?rows.map(function(x){var on=d.dm==="ex"&&d.dsel===x[0];return '<label class="ep-nwdr ep-nwdc'+(on?" on":"")+'"><input type="radio" name="nwd" data-nwd="ex" value="'+q(x[0])+'"'+(on?" checked":"")+'><span class="th">'+dashThumb(x[0],NWDASH.indexOf(x))+'</span><span class="n">'+q(x[0])+'</span><span class="c">'+x[1]+'</span></label>'}).join(""):'<div class="ep-nwde">No dashboards found</div>')+'</div>'+
    '<label class="ep-awdc"><input type="checkbox" data-nwdopen'+(d.dopen?" checked":"")+'> Open dashboard</label>';
  var ok=d.dm==="new"?!!(d.dnew||"").trim():!!d.dsel;
  var foot=dlgBtn("Back","nwback")+'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Add","nwadd",1,!ok);
  nwAcClose();dlgOpen("New widget",body,foot,"ep-dlg-nw ep-dlg-nw2 ep-dlg-nwd")};
function nwdSync(){var d=GD.nw,dl=$(".ep-dlg-nwd");if(!d||!dl)return;var ok=d.dm==="new"?!!(d.dnew||"").trim():!!d.dsel,b=dl.querySelector('[data-dlg="nwadd"]');if(b)b.disabled=!ok;
  var nl=dl.querySelector(".ep-nwnew");if(nl)nl.classList.toggle("on",d.dm==="new");var nr=dl.querySelector('[data-nwd="new"]');if(nr)nr.checked=d.dm==="new";
  [].forEach.call(dl.querySelectorAll("label.ep-nwdr"),function(l){var i=l.querySelector("input"),on=d.dm==="ex"&&i&&i.value===d.dsel;l.classList.toggle("on",on);if(i)i.checked=on})}
document.addEventListener("change",function(ev){var t=ev.target,d=GD.nw;if(!d||!t.closest||!t.closest(".ep-dlg-nwd"))return;
  if(t.matches('[data-nwd="new"]')){d.dm="new";nwdSync();var i=$(".ep-dlg-nwd [data-nwdnew]");if(i)try{i.focus()}catch(e){}}
  else if(t.matches('[data-nwd="ex"]')){d.dm="ex";d.dsel=t.value;nwdSync()}
  else if(t.matches("[data-nwdopen]"))d.dopen=t.checked},true);
document.addEventListener("input",function(ev){var t=ev.target,d=GD.nw;if(!d||!t.closest||!t.closest(".ep-dlg-nwd"))return;
  if(t.matches("[data-nwdnew]")){d.dnew=t.value;d.dm="new";nwdSync()}
  else if(t.matches("[data-nwdq]")){d.dq=t.value;var p=t.selectionStart;dlgNW();var i=$(".ep-dlg-nwd [data-nwdq]");if(i)try{i.focus();i.setSelectionRange(p,p)}catch(e){}}},true);
document.addEventListener("focusin",function(ev){var t=ev.target,d=GD.nw;if(d&&t.matches&&t.matches(".ep-dlg-nwd [data-nwdnew]")&&d.dm!=="new"){d.dm="new";nwdSync()}},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-nwd [data-dlg="nwadd"]'),d=GD.nw;if(!b||!d)return;ev.preventDefault();ev.stopPropagation();if(b.disabled)return;
  var n=d.dm==="new"?(d.dnew||"").trim():d.dsel,op=d.dopen;GD.nw=null;S.wm=null;save();dlgClose();dlgToast((d.dm==="new"?"Dashboard “"+n+"” created, widget added":"Widget added to dashboard “"+n+"”")+(op?" — opening the dashboard":""))},true);


/* ===== 21.12 review (13) ===== */
/* Inline edit: Cancel / Save always sit right under the row being edited (rows are re-ordered after the footer is placed) */
function ffootFix(){try{$$("#egDrawer .epd-sec.editing.eph-fedit,#epPage .epd-sec.editing.eph-fedit").forEach(function(ed){var ft=ed.querySelector(":scope>.epd-sfoot.eph-ffoot");if(!ft)return;
    var tgt=[].filter.call(ed.children,function(c){return c.classList.contains("epd-row")&&!c.classList.contains("eph-fview")&&!c.classList.contains("eph-enote")&&c.style.display!=="none"&&c.offsetHeight>0})[0];if(!tgt)return;
    var last=tgt;while(last.nextElementSibling&&last.nextElementSibling.classList.contains("eph-enote"))last=last.nextElementSibling;if(last.nextElementSibling!==ft)last.insertAdjacentElement("afterend",ft)})}catch(e){}}
epStep(ffootFix);


/* ===== 21.12 review (15) ===== */
/* Entity pills: a variant with a coloured icon and no plate (the AI block's entity palettes). Default stays the plate. */
if(!S.pilliDef){S.pilli="plate";S.pilliDef=1}
PD_NEW.unshift("pilli");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="pilli"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Entity pills (device profile, groups, rule chain): the icon on a grey plate, or a coloured icon without a plate — colours are the entity palettes of the AI block"><span class="k">Pill icon</span><span class="pd-segs">'+[["plate","Plate"],["color","Coloured"]].map(function(o){return '<button data-pd="pilli" data-val="'+o[0]+'" class="'+(S.pilli===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
var PILLPAL={memory:"device",lan:"device",router:"device",domain:"device",devices_other:"device",view_quilt:"device",system_update_alt:"device",folder:"device",folder_open:"device",settings_ethernet:"chain",account_tree:"chain",schedule:"chain",
  supervisor_account:"people",account_circle:"people",business:"people",badge:"people",group:"people",dashboard:"view",dashboards:"view",widgets:"view",input:"path",transform:"path",notification_important:"rule"};
function pillIcons(){try{var on=S.pilli==="color",rt=document.querySelector(".tb-root");if(rt&&rt.classList.contains("ep-pillc")!==on)rt.classList.toggle("ep-pillc",on);
  $$("a.ep-link.eph-lkp").forEach(function(a){var i=a.querySelector(":scope>.mat-icon,:scope>.material-icons");if(!i||i.firstElementChild)return;var pal=PILLPAL[i.textContent.trim()]||"device";if(a.getAttribute("data-pal")!==pal)a.setAttribute("data-pal",pal);
    /* a profile pill carries the AI block's profile icon (mdi alpha-d-box / alpha-a-box) */
    var row=a.closest(".epd-row"),k=row&&row.querySelector(":scope>.epd-k"),lab=k&&k.firstChild?String(k.firstChild.textContent||"").trim():"",md=lab==="Device profile"?"d":lab==="Asset profile"?"a":"";
    if((i.getAttribute("data-mdi")||"")!==md){if(md)i.setAttribute("data-mdi",md);else i.removeAttribute("data-mdi")}})}catch(e){}}
epStep(pillIcons);
/* Code blocks: light highlighting of shell commands (command, flags, strings), as the AI block's code palette. Read-only blocks only. */
function codeHl(){try{$$(".epx .epx-var").forEach(function(v){if(v.closest(".epx-ed")||!/^(Shell|Bash|sh)$/i.test(v.getAttribute("data-lang")||""))return;[].forEach.call(v.querySelectorAll(".epx-ln>.c"),function(c){if(c.querySelector(".hl-cmd,.hl-flag,.hl-str"))return;
    var first=true;[].slice.call(c.childNodes).forEach(function(n){if(n.nodeType!==3){first=false;return}var t=n.textContent,re=first?/("(?:[^"\\]|\\.)*"|'[^']*')|((?:^|\s)-{1,2}[A-Za-z][\w-]*)|(^\s*(?:sudo\s+)?[\w./-]+)/g:/("(?:[^"\\]|\\.)*"|'[^']*')|((?:^|\s)-{1,2}[A-Za-z][\w-]*)/g,last=0,m,fr=document.createDocumentFragment(),hit=false;
      while((m=re.exec(t))){hit=true;if(m.index>last)fr.appendChild(document.createTextNode(t.slice(last,m.index)));var sp=document.createElement("span");sp.className=m[1]?"hl-str":m[2]?"hl-flag":"hl-cmd";sp.textContent=m[0];fr.appendChild(sp);last=m.index+m[0].length}
      first=false;if(!hit)return;if(last<t.length)fr.appendChild(document.createTextNode(t.slice(last)));c.replaceChild(fr,n)})})})}catch(e){}}
epStep(codeHl);
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){if(a[j].nodeType===1&&(a[j].classList.contains("ep-dlg-bd")||a[j].querySelector&&a[j].querySelector(".epx"))){codeHl();pillIcons();return}}}}).observe(document.body,{childList:true})}catch(e){}
/* section icons from the Round set (no custom svg): Alarms = the AI block's alarm icon */
tlGroupIcon=function(n){return n==="Telemetry"?mi("timeline"):n==="Alarms"?mi("notification_important"):n==="Attributes"?ICON_ATTR:/^Assets/.test(n)?mi("domain"):/devices/i.test(n)?mi("memory"):""};


/* ===== 21.12 review (16) ===== */
/* Check connectivity: Operating system is a segmented control (.k-seg of the AI block) over the same select */
var OSICON={Windows:'<svg viewBox="0 0 25 24" width="16" height="16" aria-hidden="true"><path d="M10.1 12.8H2.9V19l7.2.99V12.8Zm0-8.8L2.9 5v6.2h7.2V4Zm1.6-.2v7.4h10.4V2.4L11.7 3.8Zm0 9v7.4l10.4 1.4v-8.8H11.7Z" fill="currentColor"/></svg>',
  MacOS:'<svg viewBox="0 0 25 24" width="16" height="16" aria-hidden="true"><path d="M21.873 16.68c-.517 1.15-.767 1.664-1.432 2.678-.932 1.418-2.247 3.188-3.87 3.199-1.446.013-1.82-.943-3.782-.926-1.961.009-2.37.945-3.818.93-1.625-.015-2.868-1.61-3.8-3.025-2.607-3.97-2.882-8.623-1.272-11.098 1.14-1.755 2.942-2.786 4.635-2.786 1.725 0 2.81.947 4.234.947 1.384 0 2.226-.95 4.22-.95 1.508 0 3.102.822 4.242 2.24-3.727 2.043-3.122 7.366.643 8.791Zm-6.4-12.615C16.2 3.134 16.752 1.82 16.55.48c-1.183.081-2.567.837-3.375 1.815-.733.893-1.34 2.217-1.104 3.497 1.292.042 2.628-.729 3.403-1.727Z" fill="currentColor"/></svg>',
  Linux:'<svg viewBox="0 0 25 24" width="16" height="16" aria-hidden="true"><path d="M20.91 18.862c-.652-.267-.931-.621-.904-1.15.028-.618-.323-1.07-.489-1.249.1-.384.394-1.712 0-2.866-.423-1.235-1.715-3.12-3.05-4.975-.545-.761-.57-1.589-.6-2.547-.03-.914-.062-1.95-.571-3.102C14.742 1.72 13.629 1 12.245 1c-.824 0-1.67.257-2.32.706-1.333.92-1.157 2.925-1.04 4.252.015.182.03.353.039.5.078 1.3.007 1.984-.085 2.193-.06.136-.354.523-.665.933-.322.424-.687.904-.986 1.352-.357.539-.645 1.362-.924 2.159-.204.583-.396 1.133-.584 1.462a1.991 1.991 0 0 0-.193 1.496c-.134.093-.329.277-.493.624-.198.423-.6.65-1.437.811-.384.079-.65.24-.788.48-.202.35-.092.79.008 1.09.149.44.056.72-.111 1.227-.04.116-.083.249-.127.395-.07.23-.045.44.074.623.316.483 1.238.653 2.187.765.567.068 1.187.294 1.787.514.587.214 1.195.436 1.747.504.084.01.168.016.248.016.834 0 1.21-.554 1.33-.781.3-.061 1.333-.257 2.398-.283 1.063-.03 2.091.18 2.383.245.091.175.333.575.718.782.212.115.506.182.808.182.322 0 .935-.076 1.42-.587.483-.512 1.692-1.167 2.575-1.644.197-.107.38-.207.542-.297.496-.275.767-.668.742-1.077-.02-.34-.245-.64-.588-.78Zm-10.975-.098c-.062-.435-.62-.866-1.269-1.365-.53-.409-1.13-.871-1.295-1.263-.341-.808-.072-2.23.398-2.962.232-.366.421-.922.605-1.46.198-.58.402-1.18.631-1.442.363-.41.698-1.208.757-1.837.34.324.867.735 1.353.735.075 0 .148-.01.217-.03.333-.095.823-.378 1.296-.652.409-.236.912-.526 1.102-.553.324.466 2.212 4.643 2.405 5.984a6.34 6.34 0 0 1-.09 2.283 1.678 1.678 0 0 0-.225-.016c-.525 0-.665.287-.7.458-.094.445-.104 1.869-.105 2.188-.19.242-1.151 1.38-2.531 1.584a10.96 10.96 0 0 1-1.56.123c-.405 0-.663-.032-.77-.048l-.694-.793c.274-.135.547-.42.475-.934Z" fill="currentColor"/></svg>'};
function osSeg(){try{$$(".ep-dlg select[data-connos],.ep-dlg select[data-connproto]").forEach(function(sel){var lab=sel.closest("label");if(!lab||lab.querySelector(".k-seg"))return;var os=sel.hasAttribute("data-connos");sel.classList.add("ep-msel-n");sel.tabIndex=-1;lab.classList.add("ep-osseg");
    var g=document.createElement("span");g.className="k-seg";g.setAttribute("role","group");g.setAttribute("aria-label",os?"Operating system":"Protocol");
    g.innerHTML=[].map.call(sel.options,function(o){var v=o.value||o.textContent;return '<button type="button" data-osv="'+q(v)+'" aria-pressed="'+(o.selected?"true":"false")+'"'+(sel.disabled?" disabled":"")+'>'+(os?(OSICON[v]||mi("view_in_ar")):"")+q(o.textContent)+'</button>'}).join("");lab.appendChild(g);
    var cfg=lab.closest(".ep-cfg");if(cfg&&!cfg.classList.contains("ep-cfg-col"))cfg.classList.add("ep-cfg-col");
    if(!os){var note=cfg&&cfg.querySelector(".ep-cnote");if(note&&note.parentElement!==lab)lab.appendChild(note)}})}catch(e){}}
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".k-seg [data-osv]");if(!b)return;ev.preventDefault();ev.stopPropagation();if(b.disabled)return;var lab=b.closest("label"),sel=lab&&lab.querySelector("select");if(!sel||sel.value===b.getAttribute("data-osv"))return;
  sel.value=b.getAttribute("data-osv");sel.dispatchEvent(new Event("change",{bubbles:true}));setTimeout(function(){osSeg()},0)},true);
try{new MutationObserver(function(){if(document.querySelector(".ep-dlg select[data-connos]:not(.ep-msel-n),.ep-dlg select[data-connproto]:not(.ep-msel-n)"))osSeg()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
/* Alarms: with rows selected the platform offers Acknowledge, Clear and Delete (alarm-table-config.ts, groupActionDescriptors) */
function alFrame(fr){return !!fr&&[].some.call(fr.querySelectorAll("thead th"),function(th){return th.textContent.trim()==="Severity"})}
function alSelBar(){try{$$("#egDrawer .eg-tdframe,#epPage .eg-tdframe").forEach(function(fr){var bar=fr.querySelector(".ep-tdselbar");if(!bar||!alFrame(fr))return;var n=fr.querySelectorAll("tbody tr.ep-tdchk").length,t=bar.querySelector(".ep-selt");
    if(t&&!SELM){var s=n===1?"1 alarm selected":n+" alarms selected";if(t.textContent!==s)t.textContent=s}
    if(!bar.querySelector("[data-alsel]")){var del=bar.querySelector('[title="Delete selected"]');var h='<button type="button" class="mdc-button ep-selbtn ep-seltx" data-alsel="ack">'+mi("done")+'<span class="mdc-button__label">Acknowledge</span></button><button type="button" class="mdc-button ep-selbtn ep-seltx" data-alsel="clear">'+mi("clear")+'<span class="mdc-button__label">Clear</span></button>';
      if(del)del.insertAdjacentHTML("afterend",h);else bar.insertAdjacentHTML("beforeend",h)}})}catch(e){}}
epStep(alSelBar);
var tdSelAl=tdSel;tdSel=function(fr){var x=tdSelAl.apply(this,arguments);alSelBar();pinAvail();return x};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-tdselbar [data-alsel]");if(!b)return;ev.preventDefault();ev.stopPropagation();var fr=b.closest(".eg-tdframe"),n=fr.querySelectorAll("tbody tr.ep-tdchk").length,a=b.getAttribute("data-alsel"),w=n===1?"1 alarm":n+" alarms";
  GD.alb={a:a,n:n};dlgOpen((a==="ack"?"Acknowledge ":"Clear ")+w,'<div class="ep-dlg-text">Are you sure you want to '+(a==="ack"?"acknowledge ":"clear ")+w+'?</div>',dlgBtn("No","close")+dlgBtn("Yes","alyes",1),"ep-dlg-confirm")},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="alyes"]');if(!b||!GD.alb)return;ev.preventDefault();ev.stopPropagation();var d=GD.alb;GD.alb=null;dlgClose();
  $$("#egDrawer .eg-tdframe,#epPage .eg-tdframe").forEach(function(fr){if(!alFrame(fr))return;[].forEach.call(fr.querySelectorAll("tr.ep-tdchk"),function(tr){tr.classList.remove("ep-tdchk")});[].forEach.call(fr.querySelectorAll(".eg-tdbox.on,.eg-tdbox.ind"),function(x){x.classList.remove("on","ind")});try{tdSel(fr)}catch(e){}});
  dlgToast((d.n===1?"1 alarm":d.n+" alarms")+(d.a==="ack"?" acknowledged":" cleared"))},true);
/* Pin to Overview is offered only while the selection fits the limit */
function pinAvail(){try{$$("#egDrawer .ep-tdselbar [data-favsel],#epPage .ep-tdselbar [data-favsel]").forEach(function(b){var kind=b.getAttribute("data-favsel"),fr=b.closest(".eg-tdframe"),r=rec();if(!fr||!r)return;var f=favOf(r),add=0;
    [].forEach.call(fr.querySelectorAll("tbody tr.ep-tdchk [data-fav]"),function(x){var k=x.getAttribute("data-fav").split("|").slice(1).join("|");if(f[kind].indexOf(k)<0)add++});
    var off=f[kind].length+add>FAVMAX;if(b.classList.contains("ep-pinoff")!==off)b.classList.toggle("ep-pinoff",off)})}catch(e){}}
epStep(pinAvail);


/* ===== 21.12 review (17) ===== */
/* Pills: the coloured icon without a plate is the default now */
if(!S.pilliDef2){S.pilli="color";S.pilliDef2=1;try{save()}catch(e){}}
/* Relations: the table view is the default and the only one in the tab; the diagram stays as an A/B variant in the designer panel */
if(!S.relvDef3){S.relv="tables";S.relvDef3=1;try{save()}catch(e){}}
if(S.relv==="table")S.relv="tables";
PD_NEW.unshift("relv");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector(".ep-pdrelv"))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap ep-pdrelv" title="Relations tab: tables of parents and children (default), or the diagram"><span class="k">Relations view</span><span class="pd-segs">'+[["tables","Tables"],["diagram","Diagram"]].map(function(o){return '<button data-pd="relv" data-val="'+o[0]+'" class="'+(S.relv===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
/* Queue is a pill right after the rule chain pill; a row with a link pill is one target: hover and click anywhere on it */
function qPill(){try{$$("#egDrawer .epd-row .eph-qinl,#epPage .epd-row .eph-qinl").forEach(function(s){var v=s.parentElement,lk=v&&v.querySelector("a.ep-link.eph-lkp"),q0=s.querySelector(".eph-q");if(!lk||!q0)return;
    var pl=document.createElement("a");pl.className="ep-link eph-lkp eph-qpill";pl.setAttribute("role","text");pl.setAttribute("data-pal","chain");pl.title="Queue: "+q0.textContent.trim();pl.innerHTML=mi("low_priority")+'<span class="t"><small>Queue</small>'+q(q0.textContent.trim())+'</span>';
    lk.insertAdjacentElement("afterend",pl);s.remove()});
  $$("#egDrawer .epd-row,#epPage .epd-row").forEach(function(row){var on=row.querySelectorAll(":scope>.epd-v a.ep-link.eph-lkp:not(.eph-qpill)").length===1&&!row.closest(".editing:not(.eph-fedit)")&&!(row.closest(".eph-fedit")&&!row.classList.contains("eph-fview"));
    if(row.classList.contains("eph-rowgo")!==on)row.classList.toggle("eph-rowgo",on)})}catch(e){}}
epStep(qPill);
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var row=t.closest(".epd-row.eph-rowgo");if(!row||t.closest("a:not(.eph-qpill),button,input,select,textarea,.eph-help,.ep-msel,.eph-tok"))return;
  if(t.closest(".eph-qpill")){ev.preventDefault();ev.stopPropagation();return}var lks=row.querySelectorAll(":scope>.epd-v a.ep-link.eph-lkp:not(.eph-qpill)");if(lks.length!==1)return;lks[0].click()},true);
/* MQTT rows: each value can be copied on its own (the type row copies all three) */
function mqCopyBtns(){try{$$("#egDrawer .eph-mq,#epPage .eph-mq").forEach(function(row){var cn=row.querySelector(":scope>.epd-v>.eph-cnv");if(!cn||cn.querySelector("[data-mqcopy]")||cn.querySelector(".eph-dim"))return;
    var what=row.classList.contains("eph-mqpw")?"p":row.classList.contains("eph-mqu")?"u":"c",nm=what==="p"?"password":what==="u"?"user name":"client ID";
    var host=cn.querySelector(".eph-tok")||cn.firstElementChild||cn;host.insertAdjacentHTML("beforeend",'<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-ic" data-mqcopy="'+what+'" title="Copy '+nm+'" aria-label="Copy '+nm+'">'+mi("content_copy")+'</button>')})}catch(e){}}
epStep(mqCopyBtns);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-mqcopy]");if(!b)return;ev.preventDefault();ev.stopPropagation();var m=mqc(rec()),k=b.getAttribute("data-mqcopy"),v=m[k]||"";
  try{var pr=navigator.clipboard&&navigator.clipboard.writeText(v);if(pr&&pr.catch)pr.catch(function(){})}catch(e){}dlgToast((k==="p"?"Password":k==="u"?"User name":"Client ID")+" copied to clipboard")},true);
/* selection mode: Create widget / Create dashboard carry their icon */
var tdSelModeBarIc=tdSelModeBar;tdSelModeBar=function(fr){var x=tdSelModeBarIc.apply(this,arguments);try{var b=fr.querySelector('.ep-tdselbar [data-selm="done"]');if(b&&SELM){var ic=SELM.act==="ai"?"auto_awesome":"show_chart",cur=b.querySelector(".mat-icon");
    if(!cur||cur.getAttribute("data-sic")!==ic){if(cur)cur.remove();b.insertAdjacentHTML("afterbegin",mi(ic));var n=b.querySelector(".mat-icon");if(n)n.setAttribute("data-sic",ic)}}}catch(e){}return x};


/* ===== 21.12 review (18) ===== */
/* Manage credentials opens the same inline credentials edit as the pencil */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-mcred]");if(!b||S.racth!=="head")return;ev.preventDefault();ev.stopPropagation();FSNAP={};S.dBlk="conn";S.dEdit=0;S.dField="Credentials";save();show()},true);
/* Tab icons are an A/B variant (off by default) */
if(!S.tabicDef){S.tabic="off";S.tabicDef=1;try{save()}catch(e){}}
PD_NEW.unshift("tabic");
(function(){var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="tabic"]'))return;
  host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="Icons in the tab pills of the entity page"><span class="k">Tab icons</span><span class="pd-segs">'+[["off","Off"],["on","On"]].map(function(o){return '<button data-pd="tabic" data-val="'+o[0]+'" class="'+(S.tabic===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)})();
function tabIc(){try{var on=S.tabic==="on",rt=document.querySelector(".tb-root");if(rt&&rt.classList.contains("ep-tabic")!==on)rt.classList.toggle("ep-tabic",on)}catch(e){}}
epStep(tabIc);
/* Is gateway: a button with a confirmation instead of an inline edit (a proposal beyond the platform, where it is a checkbox in the device form) */
function gwBtn(){try{if(S.ent!=="device")return;$$("#egDrawer .epd-row,#epPage .epd-row").forEach(function(row){var k=row.querySelector(":scope>.epd-k");if(!k||!k.firstChild)return;var kt=String(k.firstChild.textContent).trim(),ow=kt==="Overwrite activity time";if(kt!=="Is gateway"&&!ow)return;
    if(row.closest(".editing")&&!row.classList.contains("eph-fview"))return;var v=row.querySelector(":scope>.epd-v");if(!v||v.querySelector(".tb-toggle-header,input,select,.ep-sw,[role=switch]"))return;var pen=v.querySelector(".eph-fpen");if(pen)pen.remove();if(v.querySelector(".eph-gwbtn"))return;var r=rec(),on=ow?!!(r&&S.owat&&S.owat[r.n]):!!(r&&r.gw);
    v.insertAdjacentHTML("beforeend",'<button type="button" class="mdc-button eph-gwbtn" '+(ow?"data-owset":"data-gwset")+'="'+(on?0:1)+'"><span class="mdc-button__label">'+(on?"Disable":"Enable")+'</span></button>')})}catch(e){}}
/* Overwrite activity time: the same Enable / Disable with a confirmation (on the platform it is a toggle in the device form) */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-owset]");if(!b)return;ev.preventDefault();ev.stopPropagation();var on=b.getAttribute("data-owset")==="1",r=rec();if(!r)return;GD.ow={on:on};
  dlgOpen(on?"Overwrite activity time for connected devices?":"Stop overwriting activity time?",'<div class="ep-dlg-text">'+(on?"The activity time of “"+q(r.n)+"” will be updated by the activity of the devices connected through it.":"The activity time of “"+q(r.n)+"” will follow only its own messages.")+'</div>',dlgBtn("Cancel","close")+dlgBtn(on?"Enable":"Disable","owyes",1),"ep-dlg-confirm")},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="owyes"]');if(!b||!GD.ow)return;ev.preventDefault();ev.stopPropagation();var on=GD.ow.on,r=rec();GD.ow=null;dlgClose();if(r){S.owat=S.owat||{};S.owat[r.n]=on?1:0;try{save()}catch(e){}show();dlgToast(on?"Overwrite activity time enabled":"Overwrite activity time disabled")}},true);
epStep(gwBtn);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gwset]");if(!b)return;ev.preventDefault();ev.stopPropagation();var on=b.getAttribute("data-gwset")==="1",r=rec();if(!r)return;GD.gw={on:on};
  dlgOpen(on?"Make this device a gateway?":"Stop using this device as a gateway?",(on?gwExplainH():"")+'<div class="ep-dlg-text">'+(on?"":'<p class="ep-gwoff-t">After you disable it:</p><ul class="ep-gwoff"><li>Devices that connect through “'+q(r.n)+'” stop sending telemetry and attributes to ThingsBoard until they get another gateway.</li><li>Nothing is deleted: the connected devices, their data and their relations stay.</li></ul><label class="ep-gwack"><input type="checkbox" data-gwack><span>I understand that the connected devices will stop sending data</span></label>')+'</div>',dlgBtn("Cancel","close")+dlgBtn(on?"Enable":"Disable","gwyes",1,!on),"ep-dlg-confirm"+(on?" ep-dlg-gwx":" ep-dlg-gwoff"));
  /* 23.12 (13): disabling is a danger action — red button, armed by the checkbox */
  if(!on){var db=document.querySelector('.ep-dlg.ep-dlg-gwoff [data-dlg="gwyes"]');if(db)db.classList.add("ep-dlg-del")}},true);
window.addEventListener("change",function(ev){var t=ev.target;if(!t.hasAttribute||!t.hasAttribute("data-gwack"))return;var b=document.querySelector('.ep-dlg.ep-dlg-gwoff [data-dlg="gwyes"]');if(b)b.disabled=!t.checked},true);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('[data-dlg="gwyes"]');if(!b||!GD.gw)return;ev.preventDefault();ev.stopPropagation();var on=GD.gw.on,r=rec();GD.gw=null;dlgClose();if(r){r.gw=on?1:0;try{save()}catch(e){}show();dlgToast(on?"Gateway enabled":"Gateway disabled")}},true);
/* selection mode: a call to action until something is picked, then the count; one title line */
var tdSelModeBarT=tdSelModeBar;tdSelModeBar=function(fr){var x=tdSelModeBarT.apply(this,arguments);try{var bar=fr.querySelector(".ep-tdselbar.ep-selm-act"),t=bar&&bar.querySelector(".ep-selt");if(t&&SELM){var kind=selKind(fr),n=fr.querySelectorAll("tbody tr.ep-tdchk").length,what=kind==="t"?"telemetry":"attributes",ai=SELM.act==="ai";
    var s=n?(n+" selected for the "+(ai?"dashboard":"widget")):("Select "+what+" for the "+(ai?"dashboard":"widget")),h='<span class="t">'+s+'</span>';if(t.innerHTML!==h)t.innerHTML=h}}catch(e){}return x};
/* row chart button carries the widget icon; "+N more" groups show on hover */
function smallFix(){try{$$("#egDrawer [data-kchart] .mat-icon,#epPage [data-kchart] .mat-icon").forEach(function(i){if(!i.firstElementChild&&i.textContent.trim()!=="show_chart")i.textContent="show_chart"});
  $$("#egDrawer .eph-fmore[data-more],#epPage .eph-fmore[data-more]").forEach(function(m){var t=m.getAttribute("data-more").split("\n").join(", ");if(m.title!==t)m.title=t})}catch(e){}}
epStep(smallFix);


/* ===== 21.12 review (19) ===== */
/* Defaults as agreed: Overview data = Tables (the rest already matches) */
if(!S.ovdDef2){S.ovd="tables";S.ovdDef2=1;try{save()}catch(e){}}
/* New AI dashboard: as on the platform (attribute-table generateDashboard → AiDashboardGenerationService.askInChat) the assistant opens
   and gets "Build a dashboard for {name} showing {keys}"; the selection is cleared */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-tdselbar .ep-selai");if(!b)return;ev.preventDefault();ev.stopPropagation();var fr=b.closest(".eg-tdframe"),r=rec();if(!fr||!r)return;
  var keys=nwChecked(fr);[].forEach.call(fr.querySelectorAll("tr.ep-tdchk"),function(tr){tr.classList.remove("ep-tdchk")});[].forEach.call(fr.querySelectorAll(".eg-tdbox.on,.eg-tdbox.ind"),function(x){x.classList.remove("on","ind")});SELM=null;try{tdSel(fr)}catch(e){}
  S.ai=1;try{save()}catch(e){}renderAI();try{aiSend(keys.length?"Build a dashboard for "+r.n+" showing "+keys.join(", "):"Build a dashboard for "+r.n)}catch(e){}},true);


/* ===== 21.12 review (20) ===== */
/* field icons stay only in the Details group (Details / Connection on the full page) */
function kiInDetails(row){try{var el=row;if(el.parentElement&&el.parentElement.classList.contains("editing"))el=el.parentElement;var p=el.previousElementSibling;
  while(p){if(p.classList.contains("eph-dsub")||p.classList.contains("epd-sech"))return /^(?:[a-z_]+)?(Details|Connection)/.test(p.textContent.trim());p=p.previousElementSibling}}catch(e){}return false}
/* facts strip on the full device page too */
function pageFacts(){try{var pg=document.querySelector("#epPage");if(!pg||S.ent!=="device"||!pg.offsetParent)return;var r=rec();if(!r)return;var cur=pg.querySelector(":scope>.eph-facts");
  if(cur&&cur.getAttribute("data-for")===r.n)return;if(cur)cur.remove();var d=document.createElement("div");d.innerHTML=factsHTML(r);var f=d.firstElementChild;if(!f)return;f.setAttribute("data-for",r.n);f.classList.add("eph-pgfacts");pg.insertBefore(f,pg.firstChild)}catch(e){}}
epStep(pageFacts);epStep(factsC);
/* Row actions and selection, table by table, as on the platform:
   alarms: Details (more_horiz) · audit logs: Details, no selection · events: no selection, no row menu ·
   calculated fields: Reprocess, Copy, Export, Events, Debug configuration, Edit, Delete · alarm rules: Copy, Export, Events, Debug configuration, Edit, Delete ·
   relations: Edit, Delete */
function tblType(fr){var ths=[].map.call(fr.querySelectorAll("thead th"),function(th){return th.textContent.trim()}),has=function(x){return ths.indexOf(x)>=0};
  return has("Severity")&&has("Originator")?"alarm":has("Alarm type")?"ar":has("Event time")?"event":has("Timestamp")?"audit":(has("Name")&&has("Type")&&has("Created time"))?"cf":""}
function rowActs(){try{$$("#egDrawer .eg-tdframe,#epPage .eg-tdframe").forEach(function(fr){var ty=tblType(fr);if((fr.getAttribute("data-tbl")||"")!==ty){if(ty)fr.setAttribute("data-tbl",ty);else fr.removeAttribute("data-tbl")}if(!ty)return;
    var nosel=ty==="event"||ty==="audit";if(fr.classList.contains("ep-nosel")!==nosel)fr.classList.toggle("ep-nosel",nosel);
    [].forEach.call(fr.querySelectorAll("tbody tr"),function(tr){var b=tr.querySelector("td:last-child button");if(!b||b.hasAttribute("data-menu"))return;
      if(ty==="alarm"){if(b.getAttribute("data-rowmenu")!=="alarm"){b.removeAttribute("data-rowact");b.setAttribute("data-rowmenu","alarm");b.title="Actions";b.setAttribute("aria-label","Actions");var i0=b.querySelector(".mat-icon");if(i0&&!i0.firstElementChild)i0.textContent="more_vert"}}
      else if(ty==="audit"){if(b.getAttribute("data-rowact")!=="details"){b.setAttribute("data-rowact","details");b.title="Details";b.setAttribute("aria-label","Details");var i=b.querySelector(".mat-icon");if(i&&!i.firstElementChild)i.textContent="more_horiz"}}
      else if(ty==="cf"||ty==="ar"){if(b.getAttribute("data-rowmenu")!==ty)b.setAttribute("data-rowmenu",ty)}});
    if(ty==="cf"||ty==="ar"){var bar=fr.querySelector(".ep-tdselbar"),t=bar&&bar.querySelector(".ep-selt"),n=fr.querySelectorAll("tbody tr.ep-tdchk").length;if(t&&!SELM){var w=ty==="cf"?"calculated field":"alarm rule",x=n+" "+w+(n===1?"":"s")+" selected";if(t.textContent!==x)t.textContent=x}}})}catch(e){}}
epStep(rowActs);
var tdSelRA=tdSel;tdSel=function(fr){var x=tdSelRA.apply(this,arguments);rowActs();return x};
var ROWMENU={cf:[{t:"Reprocess calculated field",ic:"autorenew"},{t:"Copy",ic:"content_copy"},{t:"Export",ic:"file_download"},{t:"Events",ic:"event_note"},{t:"Debug configuration",ic:"bug_report"},{t:"Edit",ic:"edit"},"-",{t:"Delete",ic:"delete_outline",danger:1}],
  ar:[{t:"Copy",ic:"content_copy"},{t:"Export",ic:"file_download"},{t:"Events",ic:"event_note"},{t:"Debug configuration",ic:"bug_report"},{t:"Edit",ic:"edit"},"-",{t:"Delete",ic:"delete_outline",danger:1}],
  rel:[{t:"Edit",ic:"edit"},"-",{t:"Delete",ic:"delete_outline",danger:1}]};
var ROWCTX=null;
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var mb=t.closest("[data-rowmenu],[data-rmore]");if(mb&&mb.closest("#egDrawer,#epPage")){ev.preventDefault();ev.stopPropagation();var ty=mb.getAttribute("data-rowmenu")||"rel",tr=mb.closest("tr,[data-rnode]"),nm="";
    if(ty==="rel"){nm=(tr&&tr.getAttribute("data-rnode")||"").split("|").slice(1).join("|")}else{var c=tr&&tdN(tr,2);nm=c?c.textContent.trim():""}
    var items=ROWMENU[ty];if(ty==="alarm"){var frA=mb.closest(".eg-tdframe"),thA=frA?[].map.call(frA.querySelectorAll("thead th"),function(th){return th.textContent.trim()}):[],tc=tr&&tr.children[thA.indexOf("Type")],sx=tr?tr.textContent:"";nm=tc?tc.textContent.trim():"";
      items=[{t:"Details",ic:"info_outline"}].concat(/Unacknowledged/.test(sx)?[{t:"Acknowledge",ic:"done_all"}]:[]).concat(/Active/.test(sx)?[{t:"Clear",ic:"clear"}]:[]).concat(["-",{t:"Delete",ic:"delete_outline",danger:1}])}
    if(ROWCTX&&ROWCTX.btn===mb&&document.querySelector(".ep2-menu")){closeMenu();ROWCTX=null;return}openMenu(mb,items);ROWCTX={type:ty,name:nm,btn:mb,tr:tr};return}
  var it=t.closest(".ep2-menu button,.ep2-menu .mat-mdc-menu-item");if(it&&ROWCTX){ev.preventDefault();ev.stopPropagation();var lx=it.querySelector(".mat-mdc-menu-item-text")||it.querySelector("span:last-child")||it,lab=lx.textContent.trim(),c2=ROWCTX;ROWCTX=null;closeMenu();
    var what=c2.type==="cf"?"calculated field":c2.type==="ar"?"alarm rule":c2.type==="alarm"?"alarm":"relation";
    if(c2.type==="alarm"&&lab==="Details"&&c2.tr){var frD=c2.tr.closest(".eg-tdframe"),thD=[].map.call(frD.querySelectorAll("thead th"),function(th){return th.textContent.trim()}),sD=c2.tr.textContent||"";GD.aldet=1;alDetailsRow(frD,c2.tr,thD,/Unacknowledged/.test(sD),/Active/.test(sD));return}
    if(c2.type==="alarm"&&(lab==="Acknowledge"||lab==="Clear")){try{alSet([c2.tr],lab==="Acknowledge"?"ack":"clr")}catch(e){}dlgToast(lab==="Acknowledge"?"1 alarm acknowledged":"1 alarm cleared");return}
    if(lab==="Delete"){GD.rdel={what:what,name:c2.name};dlgOpen("Are you sure you want to delete the "+what+" '"+q(c2.name)+"'?",'<div class="ep-dlg-text">Be careful, after the confirmation the '+what+' and all related data will become unrecoverable.</div>',dlgBtn("No","close")+dlgBtn("Yes","rdelyes",1),"ep-dlg-confirm");return}
    dlgToast("Prototype: "+lab+" — "+c2.name);return}
  if(ROWCTX&&!t.closest(".ep2-menu"))ROWCTX=null;
  var y=t.closest('[data-dlg="rdelyes"]');if(y&&GD.rdel){ev.preventDefault();ev.stopPropagation();var d=GD.rdel;GD.rdel=null;dlgClose();dlgToast("Prototype: the "+d.what+" is not deleted");return}
  var da=t.closest('[data-rowact="details"]');if(da&&da.closest("#egDrawer,#epPage")){ev.preventDefault();ev.stopPropagation();var fr=da.closest(".eg-tdframe"),tr2=da.closest("tr"),ty2=fr?tblType(fr):"";if(!tr2)return;
    var ths=[].map.call(fr.querySelectorAll("thead th"),function(th){return th.textContent.trim()}),rows="";[].forEach.call(tr2.children,function(td,i){var k=ths[i];if(!k||td.classList.contains("eg-tdcb")||(k==="Details"&&td.querySelector("button")))return;rows+='<div class="ep-gfr"><span class="k">'+q(k)+'</span><div class="v">'+td.innerHTML+'</div></div>'});
    if(ty2==="alarm"){var stx=(tr2.textContent||""),un=/Unacknowledged/.test(stx),ac=/Active/.test(stx);GD.aldet=1;alDetailsRow(fr,tr2,ths,un,ac);return}
    var json=['{','  "entityType": "DEVICE",','  "entityName": "'+q((rec()||{}).n||"")+'",','  "actionType": "'+q((tr2.children[ths.indexOf("Type")]||{}).textContent||"")+'",','  "status": "'+q((tr2.children[ths.indexOf("Status")]||{}).textContent||"")+'"','}'];
    try{epxDlgCss()}catch(e){}dlgOpen("Audit log details",'<div class="ep-gform ep-rdet">'+rows+'</div><div class="epx" style="margin-top:12px"><div class="epx-h"><span class="epx-sig epx-lbl">Activity data</span><span class="flex-1"></span><span class="epx-lang">JSON</span></div><div class="epx-b"><div class="epx-var on" data-lang="JSON"><div class="epx-src">'+json.map(function(l,i){return '<div class="epx-ln"><span class="n">'+(i+1)+'</span><span class="c">'+l.replace(/("[^"]*")(\s*:)/g,'<span class="x-pr">$1</span>$2').replace(/: ("[^"]*")/g,': <span class="x-st">$1</span>')+'</span></div>'}).join("")+'</div></div></div></div>',dlgBtn("Close","close"),"ep-dlg-rdet");return}
  var ab=t.closest('[data-dlg="aldack"],[data-dlg="aldclr"]');if(ab&&GD.aldet){ev.preventDefault();ev.stopPropagation();GD.aldet=null;dlgClose();dlgToast(ab.getAttribute("data-dlg")==="aldack"?"1 alarm acknowledged":"1 alarm cleared")}},true);

/* ===== 21.12 review (21): audit before the demo ===== */
/* a new tab always opens from its top (the body kept the previous tab's scroll position) */
var R21TAB="";function tabTop(){var k=(S.row==null?"":S.row)+"|"+(S.gtab||"")+"|"+(S.ent||"");if(k===R21TAB)return;R21TAB=k;
  [].forEach.call(document.querySelectorAll("#egDrawer .epd-body,#epPage .epd-body"),function(b){if(b.scrollTop)b.scrollTop=0})}
epStep(tabTop);

/* help marks: the outlined glyph, as info / error */
EP_ICALIAS.help="help_outline";

/* Alarms › filter. Platform (alarm-filter-config.component.html): the button reads "Alarm filter" and opens a panel with
   Alarm status list (Active, Cleared, Acknowledged, Unacknowledged), Alarm severity list, Alarm type list and Assignee, with Reset / Cancel / Update;
   with a filter set the button reads "Filter: Active, Major". Here it is a dialog (a popover on the platform) and the type list offers this device's alarm types.
   Before this the button opened the audit log filter. */
var ALFS=["Active","Cleared","Acknowledged","Unacknowledged"],ALFV=["Critical","Major","Minor","Warning","Indeterminate"],ALFA=["All","Assigned to me","Tenant admin"];
function almF(){var f=S.almf||{};return {st:(f.st||[]).slice(),sev:(f.sev||[]).slice(),ty:(f.ty||[]).slice(),as:f.as||"All"}}
function almLabel(){var f=almF(),p=[];if(f.st.length)p.push(f.st.join(", "));if(f.sev.length)p.push(f.sev.join(", "));if(f.ty.length)p.push(f.ty.join(", "));if(f.as==="Assigned to me")p.push("Assigned to me");else if(f.as!=="All")p.push("Assigned");return p.length?"Filter: "+p.join(", "):"Alarm filter"}
function almFrame(){if(S.gtab!=="Alarms")return null;return [].filter.call(document.querySelectorAll("#egDrawer .eg-tdframe,#epPage .eg-tdframe"),function(fr){return fr.offsetParent&&tblType(fr)==="alarm"&&fr.querySelector(".eg-tdhead .eg-tdbtn")})[0]}
function almCol(fr,name){var ix=-1;[].forEach.call(fr.querySelectorAll("thead th"),function(th,i){if(th.textContent.trim()===name)ix=i});return ix}
function almTypes(){var fr=almFrame(),o=[];if(!fr)return o;var ix=almCol(fr,"Type");if(ix<0)return o;[].forEach.call(fr.querySelectorAll("tbody tr"),function(tr){var c=tr.children[ix],t=c&&c.textContent.trim();if(t&&o.indexOf(t)<0)o.push(t)});return o.sort()}
function dlgALM(){var d=GD.almf;if(!d)return;var grp=function(lab,key,list,hint){return '<div class="ep-gfr ep-alfr"><span class="k">'+lab+'</span><div class="v"><div class="ep-alfl" role="group" aria-label="'+lab+'">'+list.map(function(t){var on=d[key].indexOf(t)>=0;return '<button type="button" class="ep-alfc'+(on?' on':'')+'" aria-pressed="'+(on?"true":"false")+'" data-almf="'+key+'|'+q(t)+'">'+q(t)+'</button>'}).join("")+'</div>'+(hint?'<div class="ep-alfh">'+(d[key].length?d[key].length+" selected":hint)+'</div>':'')+'</div></div>'};
  var body='<div class="ep-gform ep-almf">'+grp("Alarm status list","st",ALFS)+grp("Alarm severity list","sev",ALFV)+grp("Alarm type list","ty",d.types,"Any type")+
    '<div class="ep-gfr"><span class="k">Assignee</span><div class="v"><select class="epd-in" data-almas="">'+ALFA.map(function(a){return '<option'+(a===d.as?' selected':'')+'>'+a+'</option>'}).join("")+'</select></div></div></div>';
  dlgOpen("Alarm filter",body,dlgBtn("Reset","almreset")+'<span class="flex-1"></span>'+dlgBtn("Cancel","close")+dlgBtn("Update","almgo",1,!d.dirty),"ep-dlg-gadd ep-dlg-gform ep-dlg-alf ep-dlg-almf")}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;
  var ob=t.closest(".eg-tdhead .eg-tdbtn");if(ob&&S.gtab==="Alarms"&&/^(Alarm filter|Filter: )/.test((ob.querySelector(".mdc-button__label")||ob).textContent.trim())&&ob.closest("#egDrawer,#epPage")){ev.preventDefault();ev.stopPropagation();var f=almF();GD.almf={st:f.st,sev:f.sev,ty:f.ty,as:f.as,types:almTypesAll(),dirty:0};dlgALM();return}
  if(!GD.almf)return;var c=t.closest(".ep-dlg-almf [data-almf]");if(c){ev.preventDefault();ev.stopPropagation();var kv=c.getAttribute("data-almf").split("|"),arr=GD.almf[kv[0]],i=arr.indexOf(kv[1]);if(i>=0)arr.splice(i,1);else arr.push(kv[1]);GD.almf.dirty=1;dlgALM();return}
  var b=t.closest(".ep-dlg-almf [data-dlg]");if(!b)return;var k=b.getAttribute("data-dlg");if(k==="close"){GD.almf=null;return}ev.preventDefault();ev.stopPropagation();
  if(k==="almreset"){GD.almf.st=[];GD.almf.sev=[];GD.almf.ty=[];GD.almf.as="All";GD.almf.dirty=1;dlgALM();return}
  if(k==="almgo"){var d=GD.almf;S.almf={st:ALFS.filter(function(x){return d.st.indexOf(x)>=0}),sev:ALFV.filter(function(x){return d.sev.indexOf(x)>=0}),ty:d.ty.slice(),as:d.as};GD.almf=null;dlgClose();save();almApply()}},true);
window.addEventListener("change",function(ev){var s=ev.target&&ev.target.closest&&ev.target.closest(".ep-dlg-almf [data-almas]");if(!s||!GD.almf)return;GD.almf.as=s.value;GD.almf.dirty=1;dlgALM()},true);
var ALMTY={};function almTypesAll(){var k=S.ent+"|"+S.row,a=ALMTY[k]=ALMTY[k]||[];almTypes().forEach(function(x){if(a.indexOf(x)<0)a.push(x)});return a.slice().sort()}
/* the button's caption and the rows follow the filter */
function almApply(){var fr=almFrame();if(!fr)return;almTypesAll();var lab=almLabel(),f=almF();
  [].forEach.call(fr.querySelectorAll(".eg-tdhead .eg-tdbtn .mdc-button__label"),function(l){var t=l.textContent.trim();if(/^(Alarm filter|Filter: )/.test(t)&&t!==lab)l.textContent=lab});
  var any=f.st.length||f.sev.length||f.ty.length||f.as!=="All",shown=0,rows=fr.querySelectorAll("tbody tr");
  var cT=almCol(fr,"Type"),cS=almCol(fr,"Severity"),cA=almCol(fr,"Assignee"),cSt=almCol(fr,"Status");if(cT<0||cS<0||cA<0||cSt<0)return;
  [].forEach.call(rows,function(tr){if(tr.children.length<=cSt)return;var ty=tr.children[cT].textContent.trim(),sv=tr.children[cS].textContent.trim(),as=tr.children[cA].textContent.trim(),st=tr.children[cSt].textContent.trim(),ok=true;
    if(any){var a=f.st.filter(function(x){return x==="Active"||x==="Cleared"}),k=f.st.filter(function(x){return x==="Acknowledged"||x==="Unacknowledged"});
      if(a.length&&!a.some(function(x){return st.indexOf(x)===0}))ok=false;
      if(k.length&&!k.some(function(x){return new RegExp("(^| )"+x+"$").test(st)}))ok=false;
      if(f.sev.length&&f.sev.indexOf(sv)<0)ok=false;if(f.ty.length&&f.ty.indexOf(ty)<0)ok=false;
      if(f.as==="Assigned to me"&&as!=="Tenant admin")ok=false;if(f.as==="Tenant admin"&&as!=="Tenant admin")ok=false}
    var hid=tr.classList.contains("ep-almhide");if(ok===hid)tr.classList.toggle("ep-almhide",!ok);if(ok)shown++});
  var e=fr.querySelector(".ep-almnone");if(any&&!shown&&rows.length){if(!e){e=document.createElement("div");e.className="ep-almnone eg-tdempty";e.textContent="No alarms found";var tb=fr.querySelector(".eg-tdtbl");if(tb)tb.appendChild(e)}}else if(e)e.remove()}
epStep(almApply);

/* Audit logs: the row's Details action already opens the details, so the old "Details" column with the same button is dropped */
function audCol(){[].forEach.call(document.querySelectorAll('#egDrawer .eg-tdframe,#epPage .eg-tdframe'),function(fr){if(!fr.offsetParent||tblType(fr)!=="audit")return;
  var ths=fr.querySelectorAll("thead th"),ix=-1;[].forEach.call(ths,function(th,i){if(th.textContent.trim()==="Details")ix=i});if(ix<0)return;
  if(!ths[ix].classList.contains("ep-r21hide"))ths[ix].classList.add("ep-r21hide");
  [].forEach.call(fr.querySelectorAll("tbody tr"),function(tr){var td=tr.children[ix];if(td&&!td.classList.contains("ep-r21hide"))td.classList.add("ep-r21hide")})})}
epStep(audCol);

/* toolbar actions that are not built in the prototype answer with the same note as the row actions (they did nothing) */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("#egDrawer .eg-tdhead button,#epPage .eg-tdhead button");if(!b||b.disabled)return;
  var t=(b.title||b.getAttribute("aria-label")||"").trim(),ic=((b.querySelector(".mat-icon")||{}).textContent||"").trim(),name="";
  if(t==="Add calculated field"||t==="Add alarm rule")name=t;else if(t==="Import")name="Import calculated field";else if(/^Events filter$/i.test(t))name="Events filter";
  else if(ic==="history"&&b.classList.contains("eg-tdbtn"))name="Time window";
  if(name)dlgToast("Prototype: "+name)},true);

/* stress-test data: an empty calculated fields table was filled with "Name 1 / Type 1"; it gets realistic rows instead */
var stressRows21=stressRows;stressRows=function(cols,rows){if(S.data==="stress"&&cols.join("|")==="Created time|Name|Type"){
  /* calculated fields: a few rows with the platform's types (calculated-fields.type.*), no cloned "name_1" rows */
  var have=rows.map(function(r){return r[1]});return rows.concat([["2026-11-21 04:32:00","Battery level percent","Simple"],["2026-11-18 10:14:27","Dew point","Script"],["2026-11-12 16:45:09","Hourly average temperature","Time series data aggregation"],["2026-11-05 09:20:41","Site zone presence","Geofencing"],["2026-10-28 13:02:15","Room air quality to asset","Propagation"],["2026-10-20 08:11:52","TVOC index","Script"],["2026-10-14 15:40:03","Maintenance due date","Script"]].filter(function(r){return have.indexOf(r[1])<0}))}
  return stressRows21(cols,rows)};

/* device / asset profile: the header icon is the same letter mark as in the profile pills (ENTITY_KINDS: mdi:alpha-d-box / alpha-a-box) */
function profIcon(){var L=S.ent==="deviceProfile"?"D":S.ent==="assetProfile"?"A":"";[].forEach.call(document.querySelectorAll(".tb-root .eph-entic"),function(e){
  if(!L){if(e.dataset.plt){delete e.dataset.plt}return}if(e.dataset.plt!==L)e.dataset.plt=L})}
epStep(profIcon);

/* Version control form: the tick boxes are the common checkbox */
function vcBoxes(){[].forEach.call(document.querySelectorAll(".ep-vccb"),function(l){var ic=l.querySelector(".mat-icon");if(!ic)return;var on=/^check_box$/.test(ic.textContent.trim());if(l.classList.contains("on")!==on)l.classList.toggle("on",on)})}
/* read-only tick marks in lists (the Default column of profiles) are drawn as the common checkbox too */
function defBoxes(){[].forEach.call(document.querySelectorAll("#egTable mat-cell.mat-column-def>.mat-icon"),function(ic){var t=ic.textContent.trim();if(t!=="check_box"&&t!=="check_box_outline_blank")return;var v=t==="check_box"?"1":"0";if(ic.getAttribute("data-box")!==v)ic.setAttribute("data-box",v)})}
epStep(defBoxes);
/* profile actions without a flow in the prototype */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".eph-qacts .epe-btn");if(!b)return;var t=(b.textContent||"").trim();if(t==="Export")dlgToast("Prototype: "+(b.title||"Export"))},true);
epStep(vcBoxes);

/* the list row's ⋮ menu acted on the open entity, not on the row it was opened from: the row is remembered and made current before the item runs */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("#egTable mat-row [data-menu]");if(b){var r=b.closest("mat-row");window.__rowMenu=r?+r.getAttribute("data-row"):null;return}
  var h=ev.target.closest&&ev.target.closest("[data-menu]");if(h){window.__rowMenu=null;return}
  var it=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!it||window.__rowMenu==null||isNaN(window.__rowMenu))return;
  var ix=window.__rowMenu;window.__rowMenu=null;if(ix!==S.row&&E().rows[ix]){S.row=ix;S.gtab="Overview";save()}},true);

/* "1 attributes selected" → "1 attribute selected" (singular for one row, as the platform's plural forms) */
function selSing(){[].forEach.call(document.querySelectorAll(".ep-tdselbar .ep-selt,.ep-selbar .ep-selt"),function(e){var n=e.querySelector(".t")||e;if(n.children.length)return;var t=n.textContent,m=/^1 (.+)s selected$/.exec(t.trim());if(m)n.textContent="1 "+m[1]+" selected"})}
epStep(selSing);

/* ===== 22.12 review (23) ===== */
/* New widget, step 2: existing dashboards are a gallery of cards with a schematic preview (a drawing of a layout, not a real screenshot) */
function dashThumb(name,ix){var h=0,i;for(i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))%9973;var v=(ix>=0?ix:h)%3,B='fill="#fff" stroke="rgba(0,0,0,.1)" stroke-width="1" rx="3"',L='fill="none" stroke="#00695c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"',G='fill="rgba(3,54,51,.18)"',o='<svg viewBox="0 0 200 96" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect width="200" height="96" fill="#f3f4f6"/>';
  if(v===0)o+='<rect x="8" y="8" width="58" height="24" '+B+'/><rect x="71" y="8" width="58" height="24" '+B+'/><rect x="134" y="8" width="58" height="24" '+B+'/><rect x="14" y="14" width="22" height="4" rx="2" '+G+'/><rect x="77" y="14" width="22" height="4" rx="2" '+G+'/><rect x="140" y="14" width="22" height="4" rx="2" '+G+'/><rect x="14" y="22" width="34" height="5" rx="2" fill="rgba(0,0,0,.38)"/><rect x="77" y="22" width="28" height="5" rx="2" fill="rgba(0,0,0,.38)"/><rect x="140" y="22" width="38" height="5" rx="2" fill="rgba(0,0,0,.38)"/><rect x="8" y="37" width="184" height="51" '+B+'/><polyline points="16,76 40,64 62,70 86,52 110,58 134,46 158,56 184,44" '+L+'/>';
  else if(v===1)o+='<rect x="8" y="8" width="112" height="80" '+B+'/><polyline points="16,70 34,60 52,66 70,44 88,52 110,36" '+L+'/><rect x="125" y="8" width="67" height="37" '+B+'/><rect x="125" y="51" width="67" height="37" '+B+'/><rect x="133" y="28" width="8" height="10" '+G+'/><rect x="145" y="22" width="8" height="16" '+G+'/><rect x="157" y="18" width="8" height="20" '+G+'/><rect x="169" y="25" width="8" height="13" '+G+'/><circle cx="158" cy="70" r="11" fill="none" stroke="rgba(3,54,51,.18)" stroke-width="5"/><path d="M158 59a11 11 0 0 1 11 11" fill="none" stroke="#00695c" stroke-width="5"/>';
  else o+='<rect x="8" y="8" width="184" height="42" '+B+'/><rect x="16" y="34" width="10" height="10" '+G+'/><rect x="30" y="26" width="10" height="18" '+G+'/><rect x="44" y="20" width="10" height="24" '+G+'/><rect x="58" y="30" width="10" height="14" '+G+'/><rect x="72" y="16" width="10" height="28" '+G+'/><polyline points="100,40 118,30 136,34 154,20 184,26" '+L+'/><rect x="8" y="55" width="184" height="33" '+B+'/><rect x="16" y="62" width="60" height="3" rx="1.5" fill="rgba(0,0,0,.3)"/><rect x="16" y="70" width="168" height="2" rx="1" fill="rgba(0,0,0,.1)"/><rect x="16" y="76" width="168" height="2" rx="1" fill="rgba(0,0,0,.1)"/><rect x="16" y="82" width="120" height="2" rx="1" fill="rgba(0,0,0,.1)"/>';
  return o+'</svg>'}

/* designer panel: one helper for new switches (they go to the top of the list) */
function pdAdd(key,label,title,opts){PD_NEW.unshift(key);var hostAdd=function(){var host=document.querySelector("#pd .pd-left");if(!host||host.querySelector('[data-pd="'+key+'"]'))return;
    host.insertAdjacentHTML("beforeend",'<div class="pd-seg ep-wrap" title="'+title+'"><span class="k">'+label+'</span><span class="pd-segs">'+opts.map(function(o){return '<button data-pd="'+key+'" data-val="'+o[0]+'" class="'+(S[key]===o[0]?"on":"")+'">'+o[1]+'</button>'}).join("")+'</span></div>');try{pdNewTop()}catch(e){}};
  var sh=show;show=function(){var r=sh.apply(this,arguments);hostAdd();return r};setTimeout(hostAdd,0)}

/* Groups of fields under Details (Organization, Processing, Firmware & software, Mobile app) as accordions:
   collapsed they show a short summary next to the title; a click on the header opens the rows as before. A/B: "Field groups" in the designer panel. */
if(!S.dfoldDef){S.dfold="fold";S.dfoldDef=1;try{save()}catch(e){}}
pdAdd("dfold","Field groups","Groups of fields under Details: collapsed with a summary, or always open",[["fold","Collapsed"],["open","Open"]]);
function foldVal(row){var v=row.querySelector(":scope>.epd-v");if(!v)return "";var pills=v.querySelectorAll("a.eph-lkp");
  var txt=function(n){var c=n.cloneNode(true);[].forEach.call(c.querySelectorAll(".mat-icon,.material-icons,button,.eph-help,.eph-fmore"),function(x){x.remove()});[].forEach.call(c.querySelectorAll("*"),function(x){x.insertAdjacentText("afterend"," ")});return c.textContent.replace(/\s+/g," ").trim()};
  if(pills.length){var o="";[].forEach.call(pills,function(pl,i){var t=txt(pl);if(!t)return;o+=(o?(pl.classList.contains("eph-qpill")?" \u00b7 ":", "):"")+t});return o}return txt(v)}
function foldSum(rows){var parts=[],empty=/^(\u2014|-|None assigned|Not set|No)?$/;rows.forEach(function(r){if(!r.matches(".epd-row"))return;var k=r.querySelector(":scope>.epd-k"),kt=k&&k.firstChild?String(k.firstChild.textContent).trim():"",v=foldVal(r);if(empty.test(v))return;
    if(/^Reported/.test(kt))v=kt+" "+v;else if(/^Assigned/.test(kt)){var n=kt.replace(/^Assigned /,"");v=n.charAt(0).toUpperCase()+n.slice(1)+" "+v}parts.push(v)});return parts.length?parts.join(" \u00b7 "):"Not set"}
function secFold(){try{var on=S.dfold!=="open";S.sfold=S.sfold||{};[].forEach.call(document.querySelectorAll("#egDrawer .eph-dsub,#epPage .eph-dsub"),function(h){var inPage=!!h.closest("#epPage");
    if(inPage){if(h.classList.contains("ep-fold")){h.classList.remove("ep-fold","ep-foldopen");[].forEach.call(h.querySelectorAll(".ep-foldsum,.ep-foldchev"),function(x){x.remove()});var m=h.nextElementSibling;while(m&&!m.matches(".eph-dsub,.epd-sech")){m.classList.remove("ep-foldhid");m=m.nextElementSibling}}return}
    var rows=[],n=h.nextElementSibling;while(n&&!n.matches(".eph-dsub,.epd-sech")){rows.push(n);n=n.nextElementSibling}
    var t=h.firstElementChild,key=t?t.textContent.trim():"";if(!key)return;
    if(!on){if(h.classList.contains("ep-fold")){h.classList.remove("ep-fold","ep-foldopen");var s0=h.querySelector(".ep-foldsum"),c0=h.querySelector(".ep-foldchev");if(s0)s0.remove();if(c0)c0.remove();rows.forEach(function(r){r.classList.remove("ep-foldhid")})}return}
    var editing=rows.some(function(r){return r.matches(".eph-ffoot,.epd-sfoot,.eph-enote")||r.querySelector(".epd-in,.ep-msel,.eph-chipin,textarea,select")}),open=!!S.sfold[key]||editing;
    if(!h.classList.contains("ep-fold")){h.classList.add("ep-fold");h.setAttribute("role","button");h.setAttribute("tabindex","0")}
    if(h.classList.contains("ep-foldopen")!==open)h.classList.toggle("ep-foldopen",open);if(h.getAttribute("aria-expanded")!==String(open))h.setAttribute("aria-expanded",String(open));
    var sum=h.querySelector(".ep-foldsum");if(!sum){sum=document.createElement("span");sum.className="ep-foldsum";t.insertAdjacentElement("afterend",sum)}
    var st=open?"":foldSum(rows);if(sum.getAttribute("data-st")!==st){sum.setAttribute("data-st",st);sum.title=st;sum.innerHTML=st.split(" \u00b7 ").map(function(x){var m=/^([^:]{1,40}): ([\s\S]+)$/.exec(x);return m?'<span class="k">'+q(m[1])+':</span> '+q(m[2]):q(x)}).join('<span class="sep"> \u00b7 </span>')}
    if(!h.querySelector(".ep-foldchev"))h.insertAdjacentHTML("beforeend",'<span class="ep-foldchev">'+mi("expand_more")+'</span>');
    rows.forEach(function(r){var hid=!open;if(r.classList.contains("ep-foldhid")!==hid)r.classList.toggle("ep-foldhid",hid)})})}catch(e){}}
epStep(secFold);
function foldToggle(h){var t=h.firstElementChild,key=t?t.textContent.trim():"";S.sfold=S.sfold||{};S.sfold[key]=!S.sfold[key];try{save()}catch(e){}secFold()}
window.addEventListener("click",function(ev){var h=ev.target.closest&&ev.target.closest(".eph-dsub.ep-fold");if(!h||ev.target.closest("button,a"))return;ev.preventDefault();foldToggle(h)},true);
window.addEventListener("keydown",function(ev){if(ev.key!=="Enter"&&ev.key!==" ")return;var h=ev.target&&ev.target.matches&&ev.target.matches(".eph-dsub.ep-fold")?ev.target:null;if(!h)return;ev.preventDefault();foldToggle(h)},true);

/* Groups panel in the style of the AI assistant's chats rail (ai-assistant.component.scss: .ai-rail-head, .ai-nav, .ai-find, .ai-sect, .ai-row):
   no card — it sits on the page ground; title + collapse, "New group" row, search row, list rows. A/B: "Groups panel" in the designer panel. */
if(S.gnavDef!==2){S.gnav="ai";S.gnavDef=2;try{save()}catch(e){}} /* 22.12: AI rail is the default (set by Vlad) */
pdAdd("gnav","Groups panel","Groups panel: the white card, or the AI assistant's chats rail",[["card","Card"],["ai","AI rail"]]);
function gnavAI(){try{if(!S.gnav)S.gnav="ai";var on=S.gnav==="ai",rt=document.querySelector(".tb-root"),nav=document.getElementById("epGrpNav");if(rt&&rt.classList.contains("ep-gnai")!==on)rt.classList.toggle("ep-gnai",on);if(!nav)return;
  var head=nav.querySelector(".ep-gtitle"),add=nav.querySelector(".ep-tgadd"),col=nav.querySelector(".ep-gtcbtn");if(!head)return;var h2=head.querySelector(".ep-gnh");
  /* collapsed rail in the same style: expand, new group, search — icon buttons as the AI strip */
  var rail=nav.querySelector(".ep-gtcrail");if(rail){var ex=rail.querySelector(".ep-gnrx");
    if(on&&!ex){var ex0=rail.querySelector("[data-gtc]"),tt2=add?(add.title||"Add group"):"Add group";if(ex0)ex0.insertAdjacentHTML("afterend",'<span class="ep-gnrx"><button type="button" class="ep-sqbtn ep-ib ep-ib-md ep-gnx" data-gadd title="'+q(tt2)+'" aria-label="'+q(tt2)+'">'+mi("add")+'</button><button type="button" class="ep-sqbtn ep-ib ep-ib-md ep-gnx" data-gnfind title="Search groups" aria-label="Search groups">'+mi("search")+'</button></span>');[].forEach.call(rail.querySelectorAll(":scope>.ep-sqbtn"),function(b){b.classList.add("ep-gnx")})}
    if(!on&&ex){ex.remove();[].forEach.call(rail.querySelectorAll(".ep-gnx"),function(b){b.classList.remove("ep-gnx")})}}
  if(on){if(!h2&&add){var tt="Groups";head.insertAdjacentHTML("afterbegin",'<h2 class="ep-gnh">'+q(tt)+'</h2>')}
    if(add){if(!add.classList.contains("ep-gnx"))add.classList.add("ep-gnx");var ic=add.querySelector(".mat-icon");if(ic&&ic.textContent.trim()!=="add"){add.dataset.ic=ic.textContent.trim();ic.textContent="add"}if(add.parentElement!==head&&col&&col.parentElement===head)head.insertBefore(add,col)}
    if(col&&!col.classList.contains("ep-gnx"))col.classList.add("ep-gnx")}
  else{if(h2)h2.remove();if(add){if(add.parentElement!==head&&col)head.insertBefore(add,col);add.classList.remove("ep-gnx");var l=add.querySelector(".ep-gnl");if(l)l.remove();var ic2=add.querySelector(".mat-icon");if(ic2&&add.dataset.ic){ic2.textContent=add.dataset.ic;delete add.dataset.ic}}if(col)col.classList.remove("ep-gnx")}}catch(e){}}
epStep(gnavAI);
try{KICON["Overwrite activity time"]="update"}catch(e){}

/* collapsed AI rail: Search expands the panel and puts the cursor in the search field */
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gnfind]");if(!b)return;ev.preventDefault();ev.stopPropagation();var x=document.querySelector("#epGrpNav .ep-gtcrail [data-gtc]");if(x)x.click();
  setTimeout(function(){var i=document.querySelector("#epGrpNav input[data-gq]");if(i)i.focus()},120)},true);

/* ===== 22.12 review (30) ===== */
/* Owner shown as plain text (Tenant) gets a grey entity icon in front, so it reads as an entity like the pills next to it */
function ownIcon(){try{[].forEach.call(document.querySelectorAll("#egDrawer .epd-row,#epPage .epd-row"),function(row){var k=row.querySelector(":scope>.epd-k");if(!k||!k.firstChild||String(k.firstChild.textContent).trim()!=="Owner")return;
  var v=row.querySelector(":scope>.epd-v");if(!v||v.querySelector(".eph-eic,a.eph-lkp,.ep-msel,select,input"))return;var n=v.firstChild;if(!n||n.nodeType!==3||!n.textContent.trim())return;
  v.insertAdjacentHTML("afterbegin",'<span class="eph-eic" aria-hidden="true">'+mi(/^Tenant$/.test(n.textContent.trim())?"domain":"supervisor_account")+'</span>')})}catch(e){}}
epStep(ownIcon);


/* ===== 22.12 review (31) ===== */
/* Alarms table › Details: the full alarm details (fields as rows, Assignee, Details, Activity with comments) — the short version had lost the comments */
function alDetailsRow(fr,tr,ths,un,ac){var r=rec()||{},cell=function(n){var i=ths.indexOf(n);return i>=0&&tr.children[i]?tr.children[i]:null},tx=function(n){var c=cell(n);return c?c.textContent.trim():""},hx=function(n){var c=cell(n);return c?c.innerHTML:""};
  ALDK=(r.n||"")+"|"+tx("Type")+"|"+tx("Created time");var d=ALDC[ALDK]=ALDC[ALDK]||{as:/^Unassigned$/.test(tx("Assignee"))?"":"Tenant Admin",cm:aldSeed(ALDK,tx("Type"),tx("Status"),tx("Assignee")),asc:false};
  var row=function(l,v,cls){return '<div class="ep-ald-r'+(cls?" "+cls:"")+'"><span class="k">'+l+'</span><span class="v">'+v+'</span></div>'};
  var body='<div class="ep-ald2">'+row("Type",q(tx("Type")))+row("Originator",aldEnt(tx("Originator")||r.n||""))+row("Severity",(cell("Severity")&&cell("Severity").firstElementChild)?styClone(cell("Severity").firstElementChild):hx("Severity"))+row("Created time",q(tx("Created time")))+row("Acknowledged",aldSt(tx("Status")))+
    row("Assignee",'<select class="ep-ald-sel" data-aldas aria-label="Assignee">'+ALDUSERS.map(function(u){return '<option value="'+q(u[0])+'"'+(u[0]===d.as?" selected":"")+'>'+q(u[1])+'</option>'}).join("")+'</select>',"ctl")+
    '<details class="ep-ald-det" open><summary>Details</summary><pre>{}</pre></details></div>'+
    '<div class="ep-alc"><div class="ep-alc-h"><span>Activity</span><span class="flex-1"></span><button type="button" class="ep-ib ep-ib-md" data-aldsort>'+mi("sort")+'</button></div>'+
    '<div class="ep-alc-list" aria-live="polite">'+aldListH()+'</div>'+
    '<div class="ep-alc-add"><span class="ep-alc-av">'+aldInit("Tenant Admin")+'</span><input class="ep-alc-in" data-aldin data-ph="1" placeholder="Add a comment…" aria-label="Add a comment" autocomplete="off"><button type="button" class="ep-ib ep-ib-md" data-aldsend title="Send comment" aria-label="Send comment" disabled>'+mi("send")+'</button></div></div>';
  dlgOpen("Alarm details",body,'<span class="flex-1"></span>'+(un?dlgBtn("Acknowledge","aldack"):"")+(ac?dlgBtn("Clear","aldclr",1):"")+(!un&&!ac?dlgBtn("Close","close"):""),"ep-dlg-ald ep-dlg-aldrow");aldSortSync()}

/* list: the actions column takes only the room of its icons; the name column gets what is freed */
var fitCols31=fitCols;fitCols=function(){fitCols31.apply(this,arguments);try{if(!NEW())return;var row=document.querySelector("#egTable mat-row");if(!row)return;
  var n=[].filter.call(row.querySelectorAll(".ep-racts button"),function(b){return getComputedStyle(b).display!=="none"}).length||1,w=Math.max(40,n*24+(n-1)*4+16);
  $$("#egTable :is(mat-cell,mat-header-cell).mat-column-actions").forEach(function(c){["width","min-width","max-width"].forEach(function(k){c.style.setProperty(k,w+"px","important")});c.style.setProperty("flex","0 0 "+w+"px","important")});
  var vis=[].filter.call(row.children,function(c){return c.getBoundingClientRect().width>0}).length,wide=vis>5;
  $$("#egTable :is(mat-cell,mat-header-cell).mat-column-n").forEach(function(c){if(wide)c.style.setProperty("width","21%","important");else c.style.removeProperty("width")})}catch(e){}};

/* dialogs about one entity (Change owner, Add to group, Move to group): the entity is shown as a card, not as a line of text */
function entCardH(r){var prof=S.ent==="deviceProfile"||S.ent==="assetProfile",ic=S.ent==="device"?(r.gw?"lan":"memory"):(ENTICON[S.ent]||"widgets"),nm={device:"Device",asset:"Asset",deviceProfile:"Device profile",assetProfile:"Asset profile",entityView:"Entity view",customer:"Customer",user:"User"}[S.ent]||"",cap=[nm,r.lbl||""].filter(Boolean).join(" · ");
  return '<div class="ep-entcard"><span class="ic'+(prof?" lt":"")+'">'+(prof?(S.ent==="deviceProfile"?"D":"A"):mi(ic))+'</span><span class="tx"><b>'+q(r.n)+'</b>'+(cap?'<small>'+q(cap)+'</small>':'')+'</span></div>'}
function dlgEntCard(){try{var h=document.querySelector(".ep-dlg .ep-dlg-body>.ep-dlg-hint");if(!h||h.querySelector(".ep-entcard"))return;var t=h.textContent.trim();if(!t||/ selected$/.test(t))return;
  var r=E().rows.filter(function(x){return x.n===t})[0];if(!r)return;h.classList.add("ep-dlg-hintcard");h.innerHTML=entCardH(r)}catch(e){}}
var dlgOpen31=dlgOpen;dlgOpen=function(){var x=dlgOpen31.apply(this,arguments);dlgEntCard();return x};

/* entity name: inline edit in the title, as the chat title in the AI assistant — the name turns into an underlined field with ✓ and ✕ (Enter / Esc) */
var TEDIT=null,TPEN='<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-tpen ep-ib" title="Rename" aria-label="Rename">'+mi("edit")+'</button>';
function titleHosts(){var o=[],a=document.querySelector("#egDrawer header .epd-tline");if(a&&a.querySelector(":scope>h2.epd-title"))o.push(a);
  if(S.screen==="page"){var c=document.querySelector(".tb-main-toolbar #egTitle .cur");if(c){if(!c.querySelector(":scope>.eph-tname")){var tn=[].filter.call(c.childNodes,function(n){return n.nodeType===3&&n.nodeValue.trim()})[0];if(tn){var sp=document.createElement("span");sp.className="eph-tname";c.insertBefore(sp,tn);sp.appendChild(tn)}}
    if(c.querySelector(":scope>.eph-tname"))o.push(c)}}return o}
function titleEdit(){try{if(!rec())return;titleHosts().forEach(function(h){if(h.classList.contains("eph-tediting")||h.querySelector(":scope>.eph-tpen"))return;h.insertAdjacentHTML("beforeend",TPEN)})}catch(e){}}
epStep(titleEdit);
function titleEditStart(h){var r=rec();if(!r||!h||h.classList.contains("eph-tediting"))return;if(TEDIT)titleEditEnd(0);var nm=h.querySelector(":scope>h2.epd-title,:scope>.eph-tname");if(!nm)return;
  var cs=getComputedStyle(nm),w=Math.max(160,Math.min(520,nm.getBoundingClientRect().width+24));TEDIT={h:h,old:r.n};h.classList.add("eph-tediting");
  h.insertAdjacentHTML("afterbegin",'<span class="eph-tin"><input class="eph-tinput" value="'+q(r.n)+'" aria-label="Name" spellcheck="false" autocomplete="off" style="width:'+w+'px;font-size:'+cs.fontSize+';font-weight:'+cs.fontWeight+';letter-spacing:'+cs.letterSpacing+'"><button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib eph-tok1" data-tsave title="Save" aria-label="Save">'+mi("check")+'</button><button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib eph-tok1" data-tcancel title="Cancel" aria-label="Cancel">'+mi("close")+'</button></span>');
  var i=h.querySelector(".eph-tinput");if(i){i.focus();i.select()}}
function titleEditEnd(ok){var t=TEDIT;if(!t)return;TEDIT=null;var w=t.h.querySelector(".eph-tin"),i=w&&w.querySelector("input"),v=i?i.value.trim():"";if(w)w.remove();t.h.classList.remove("eph-tediting");
  if(ok&&v&&v!==t.old){var r=rec();if(r){["prof","ota","owat","mqc","credt","tok"].forEach(function(k){if(S[k]&&S[k][t.old]!=null){S[k][v]=S[k][t.old];delete S[k][t.old]}});r.n=v;try{save()}catch(e){}dlgToast("Name changed")}}show()}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var pen=t.closest(".eph-tpen");if(pen){ev.preventDefault();ev.stopPropagation();titleEditStart(pen.parentElement);return}
  if(t.closest("[data-tsave]")){ev.preventDefault();ev.stopPropagation();titleEditEnd(1);return}if(t.closest("[data-tcancel]")){ev.preventDefault();ev.stopPropagation();titleEditEnd(0);return}
  if(TEDIT&&t.closest(".eph-tin")){ev.stopPropagation()}},true);
window.addEventListener("dblclick",function(ev){var h=ev.target.closest&&ev.target.closest("#egDrawer header .epd-tline>h2.epd-title,#egTitle .cur>.eph-tname");if(h){ev.preventDefault();titleEditStart(h.parentElement)}},true);
window.addEventListener("keydown",function(ev){if(!TEDIT||!ev.target.classList||!ev.target.classList.contains("eph-tinput"))return;if(ev.key==="Enter"){ev.preventDefault();ev.stopPropagation();titleEditEnd(1)}else if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();titleEditEnd(0)}},true);


/* ===== 22.12 review (33) ===== */
/* copy buttons: the icon turns into a check mark for a moment (kept through a re-render of the row) */
var COPIED=null,COPIED_T=0,COPYRE=/^(content_copy|copy_all|file_copy)$/;
function copyIc(b){return [].filter.call(b.querySelectorAll(".mat-icon,.material-icons"),function(i){return i.dataset.copied||COPYRE.test(i.textContent.trim())})[0]}
function copyBtns(){return [].filter.call(document.querySelectorAll(".tb-root button,.ep-dlg button"),function(b){return !b.closest(".ep2-menu")&&!!copyIc(b)})}
function copiedApply(){try{if(!COPIED)return;var b=copyBtns()[COPIED.ix];if(!b)return;var ic=copyIc(b);if(ic&&!ic.dataset.copied){ic.dataset.copied=ic.textContent.trim();ic.textContent="check"}}catch(e){}}
function copiedClear(){COPIED=null;[].forEach.call(document.querySelectorAll("[data-copied]"),function(i){i.textContent=i.dataset.copied;delete i.dataset.copied})}
epStep(copiedApply);
window.addEventListener("click",function(ev){try{var b=ev.target.closest&&ev.target.closest("button");if(!b||b.closest(".ep2-menu")||!copyIc(b))return;var ix=copyBtns().indexOf(b);if(ix<0)return;
  setTimeout(function(){clearTimeout(COPIED_T);copiedClear();COPIED={ix:ix};copiedApply();COPIED_T=setTimeout(copiedClear,1400)},0)}catch(e){}},true);


/* ===== 22.12 review (34) ===== */
/* label and description: inline edit in the line under the name — the same pattern as the name (pencil on hover or double click, ✓ / ✕, Enter / Esc) */
var entDesc34=entDesc;entDesc=function(r){return r&&r.descSet?(r.desc||""):entDesc34(r)};
var SEDIT=null,SPEN='<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-spen ep-ib" title="Edit label" aria-label="Edit label">'+mi("edit")+'</button>';
function subHosts(){var o=[],a=document.querySelector("#egDrawer header .eph-hsub");if(a&&a.offsetParent)o.push(a);if(S.screen==="page"){var b=document.querySelector(".tb-main-toolbar .eph-hsub");if(b&&b.offsetParent)o.push(b)}return o}
function subEdit(){try{if(!rec()||["device","asset"].indexOf(S.ent)<0)return;subHosts().forEach(function(h){if(!h.classList.contains("eph-hsub-lb"))h.classList.add("eph-hsub-lb");if(h.classList.contains("eph-sediting"))return;
  if(!h.querySelector(":scope>.lb"))h.insertAdjacentHTML("afterbegin",'<span class="lb eph-hadd" title="Label">No label</span>');if(!h.querySelector(":scope>.eph-spen"))h.insertAdjacentHTML("beforeend",SPEN)})}catch(e){}} /* 22.12 (36): the line keeps the label only, the description is a row under State */
epStep(subEdit);
function subFit(i){i.style.width=Math.max(i.value.length,i.placeholder.length,4)+1.5+"ch"}
function subEditStart(h,which){var r=rec();if(!r||!h||h.classList.contains("eph-sediting"))return;if(SEDIT)subEditEnd(0);if(TEDIT)titleEditEnd(0);h=subHosts().filter(function(x){return x===h})[0]||subHosts()[0];if(!h)return;
  SEDIT={h:h};h.classList.add("eph-sediting");
  h.insertAdjacentHTML("afterbegin",'<span class="eph-sin"><input class="eph-sinput lb" data-sl value="'+q(r.lbl||"")+'" placeholder="Label" aria-label="Label" spellcheck="false" autocomplete="off"><input class="eph-sinput ds" data-sd value="'+q(entDesc(r)||"")+'" placeholder="Description" aria-label="Description" spellcheck="false" autocomplete="off"><button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib eph-tok1" data-ssave title="Save" aria-label="Save">'+mi("check")+'</button><button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib eph-tok1" data-scancel title="Cancel" aria-label="Cancel">'+mi("close")+'</button></span>');
  var l=h.querySelector("[data-sl]"),d=h.querySelector("[data-sd]");subFit(l);var f=which==="ds"?d:l;f.focus();f.select()}
function subEditEnd(ok){var t=SEDIT;if(!t)return;SEDIT=null;var w=t.h.querySelector(".eph-sin"),l=w&&w.querySelector("[data-sl]"),d=w&&w.querySelector("[data-sd]"),lv=l?l.value.trim():null,dv=d?d.value.trim():"";if(w)w.remove();t.h.classList.remove("eph-sediting");
  if(ok&&lv!=null){var r=rec();if(r&&(lv!==(r.lbl||"")||dv!==(entDesc(r)||""))){r.lbl=lv;r.desc=dv;r.descSet=1;try{save()}catch(e){}dlgToast("Label and description saved")}}show()}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var pen=t.closest(".eph-spen");if(pen){ev.preventDefault();ev.stopPropagation();subEditStart(pen.parentElement);return}
  if(t.closest("[data-ssave]")){ev.preventDefault();ev.stopPropagation();subEditEnd(1);return}if(t.closest("[data-scancel]")){ev.preventDefault();ev.stopPropagation();subEditEnd(0);return}
  if(SEDIT&&t.closest(".eph-sin")){ev.stopPropagation()}},true);
window.addEventListener("dblclick",function(ev){var s=ev.target.closest&&ev.target.closest(".eph-hsub>.lb,.eph-hsub>.ds");if(s&&s.parentElement.querySelector(":scope>.eph-spen")){ev.preventDefault();subEditStart(s.parentElement,s.classList.contains("ds")?"ds":"lb")}},true);
window.addEventListener("input",function(ev){var i=ev.target;if(i.classList&&i.classList.contains("eph-sinput")&&i.hasAttribute("data-sl"))subFit(i)},true);
window.addEventListener("keydown",function(ev){if(!SEDIT||!ev.target.classList||!ev.target.classList.contains("eph-sinput"))return;if(ev.key==="Enter"){ev.preventDefault();ev.stopPropagation();subEditEnd(1)}else if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();subEditEnd(0)}},true);

/* ---- alarm details: severity chip as in the table; demo comments; system comments as on the platform ---- */
function styClone(src){var c=src.cloneNode(true),A=[src].concat([].slice.call(src.querySelectorAll("*"))),B=[c].concat([].slice.call(c.querySelectorAll("*"))),P=["display","align-items","gap","font","letter-spacing","color","background-color","padding","margin","border-radius","height","line-height","vertical-align","white-space","fill","stroke","stroke-width","stroke-dasharray","stroke-linejoin","box-sizing"];
  A.forEach(function(e,i){var cs=getComputedStyle(e),t="";P.forEach(function(p){t+=p+":"+cs.getPropertyValue(p)+" !important;"});B[i].setAttribute("style",t.replace(/"/g,"'"))});return c.outerHTML}
/* platform texts (locale en_US, alarm.activity): "Alarm was acknowledged by user …", "Alarm was cleared by user …", "Alarm was assigned by user … to user …" */
var ALDNOTE={"High CO2":[["Tenant Admin","2 h ago","Checked on site: the reading matches the handheld meter."],["Tenant Admin","1 h ago","Ventilation was off after maintenance. Switched it back on, watching the trend."]],
  "Device inactive":[["Tenant Admin","1 d ago","Power outage on the floor. The device came back online on its own."]],
  "High temperature":[["Tenant Admin","3 h ago","Window was open during cleaning, the spike is expected."]],
  "Low battery":[["Tenant Admin","2 d ago","Battery replacement is planned for the next visit."]]};
var ALDGEN=[[],[["Tenant Admin","5 h ago","Looking into it."]],[["Tenant Admin","1 d ago","Created a ticket for the facility team."],["Tenant Admin","20 h ago","Ticket is closed, the threshold stays as it is."]],[]];
function aldSeed(key,type,status,assignee){var h=0,i;for(i=0;i<key.length;i++)h=(h*31+key.charCodeAt(i))>>>0;var out=[],u=(ALDNOTE[type]&&h%3!==0)?ALDNOTE[type]:ALDGEN[h%ALDGEN.length];
  if(assignee&&!/^Unassigned$/.test(assignee))out.push({sys:1,t:"2 d ago",m:"Alarm was assigned by user Tenant Admin to user "+assignee});
  u.forEach(function(c){out.push({a:c[0],t:c[1],m:c[2]})});
  if(/\bAcknowledged/.test(status))out.push({sys:1,t:"40 min ago",m:"Alarm was acknowledged by user Tenant Admin"});
  if(/Cleared/.test(status)&&h%2===0)out.push({sys:1,t:"25 min ago",m:"Alarm was cleared by user Tenant Admin"});return out}
aldListH=function(){var d=ALDC[ALDK]||{cm:[]},l=d.cm.slice();if(!d.asc)l.reverse();
  return l.length?l.map(function(c){return c.sys?'<div class="ep-alc-i ep-alc-sys"><span class="ep-alc-t">'+q(c.m)+'</span><span class="ep-alc-ago">'+q(c.t)+'</span></div>':'<div class="ep-alc-i"><span class="ep-alc-av">'+aldInit(c.a)+'</span><div class="ep-alc-b"><div class="ep-alc-m"><b>'+q(c.a)+'</b><span>'+q(c.t)+'</span></div><div class="ep-alc-t">'+q(c.m)+'</div></div></div>'}).join(""):'<div class="ep-alc-e">No comments yet</div>'};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest('.ep-dlg-aldrow [data-dlg="aldack"],.ep-dlg-aldrow [data-dlg="aldclr"]');if(!b)return;var d=ALDC[ALDK];if(d)d.cm.push({sys:1,t:"Just now",m:b.getAttribute("data-dlg")==="aldack"?"Alarm was acknowledged by user Tenant Admin":"Alarm was cleared by user Tenant Admin"})},true);

/* ---- New widget, step 1: a gallery of widgets (schematic cards, grouped by bundle) on the left, the preview across the height on the right ---- */
function wKind(n){if(/Alarms? table/i.test(n))return "atable";if(/table/i.test(n))return "table";if(/Value and chart/i.test(n))return "vchart";if(/Range chart/.test(n))return "range";if(/Time series chart|Line chart|chart statistics/i.test(n))return "line";
  if(/Point chart/.test(n))return "point";if(/State chart/.test(n))return "state";if(/Bar chart/.test(n))return "bars";if(/^Bars$/.test(n))return "hbars";if(/Horizontal doughnut/.test(n))return "hdonut";if(/Doughnut/.test(n))return "donut";if(/Pie/.test(n))return "pie";
  if(/Polar/.test(n))return "polar";if(/Radar/.test(n))return "radar";if(/thermometer/i.test(n))return "thermo";if(/Compass/.test(n))return "compass";if(/radial|Speed gauge|speedometer/i.test(n))return "radial";if(/vertical bar/i.test(n))return "vbar";
  if(/horizontal bar|LCD bar/i.test(n))return "hbar";if(/gauge/i.test(n))return "arc";if(/tank/i.test(n))return "tank";if(/Battery/.test(n))return "battery";if(/Signal/.test(n))return "signal";if(/Progress/.test(n))return "progress";if(/QR/.test(n))return "qr";
  if(/HTML|Markdown/.test(n))return "code";if(/count/i.test(n))return "count";if(/map/i.test(n))return "map";if(/button/i.test(n))return "button";if(/hierarchy/i.test(n))return "tree";if(/Label widget/.test(n))return "label";if(/GPIO/.test(n))return "gpio";
  if(/Update|input|camera/i.test(n))return "form";if(/card|value/i.test(n))return "value";return "panel"}
function wThumb(n){var k=wKind(n),A="#00695c",L="#b7d6d1",G="#d5dbda",M="#8c9997",o="",ax='<path d="M10 8v38h78" fill="none" stroke="'+G+'" stroke-width="1.5"/>',
  sec=function(cx,cy,r,a0,a1,f){var p=function(a){a=(a-90)*Math.PI/180;return (cx+r*Math.cos(a)).toFixed(1)+" "+(cy+r*Math.sin(a)).toFixed(1)};return '<path d="M'+cx+" "+cy+"L"+p(a0)+"A"+r+" "+r+" 0 "+(a1-a0>180?1:0)+" 1 "+p(a1)+'Z" fill="'+f+'"/>'},
  ring=function(cx,cy,r,w,len,tot,rot,c){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+len+" "+tot+'" transform="rotate('+rot+" "+cx+" "+cy+')" stroke-linecap="butt"/>'};
  if(k==="table"||k==="atable"){o='<rect x="10" y="9" width="76" height="6" rx="2" fill="'+G+'"/>'+[21,31,41].map(function(y,i){return (k==="atable"?'<circle cx="14" cy="'+(y+2)+'" r="2.5" fill="'+["#D12730","#F35E09","#B47604"][i]+'"/>':"")+'<rect x="'+(k==="atable"?22:10)+'" y="'+y+'" width="'+(k==="atable"?28:30)+'" height="4" rx="2" fill="'+M+'" opacity=".6"/><rect x="58" y="'+y+'" width="'+[22,16,26][i]+'" height="4" rx="2" fill="'+L+'"/>'}).join("")}
  else if(k==="line")o=ax+'<polyline points="14,40 26,30 38,34 50,20 62,26 74,14 84,18" fill="none" stroke="'+A+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  else if(k==="range")o=ax+'<rect x="11" y="10" width="76" height="10" fill="#F35E09" opacity=".14"/><rect x="11" y="32" width="76" height="13" fill="'+A+'" opacity=".12"/><polyline points="14,38 26,30 38,34 50,22 62,26 74,14 84,18" fill="none" stroke="'+A+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  else if(k==="point")o=ax+[[18,36],[28,28],[36,34],[46,22],[56,27],[66,16],[78,20],[70,32]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.6" fill="'+A+'"/>'}).join("");
  else if(k==="state")o=ax+'<path d="M14 38h14V18h18v20h14V18h24" fill="none" stroke="'+A+'" stroke-width="2" stroke-linejoin="round"/>';
  else if(k==="bars")o=ax+[[16,22],[30,12],[44,28],[58,18],[72,32]].map(function(p,i){return '<rect x="'+p[0]+'" y="'+(45-p[1])+'" width="9" height="'+p[1]+'" rx="1.5" fill="'+(i%2?L:A)+'"/>'}).join("");
  else if(k==="hbars")o=[[10,60],[21,40],[32,70],[43,28]].map(function(p,i){return '<rect x="12" y="'+p[0]+'" width="'+p[1]+'" height="7" rx="2" fill="'+(i%2?L:A)+'"/>'}).join("");
  else if(k==="pie")o='<circle cx="48" cy="28" r="20" fill="'+L+'"/>'+sec(48,28,20,0,130,A)+sec(48,28,20,130,200,M);
  else if(k==="donut")o=ring(48,28,16,8,101,101,-90,L)+ring(48,28,16,8,40,101,-90,A);
  else if(k==="hdonut")o=ring(30,28,15,7,95,95,-90,L)+ring(30,28,15,7,36,95,-90,A)+[18,27,36].map(function(y,i){return '<rect x="56" y="'+y+'" width="5" height="5" rx="1" fill="'+[A,L,M][i]+'"/><rect x="64" y="'+(y+1)+'" width="'+[22,16,20][i]+'" height="3" rx="1.5" fill="'+G+'"/>'}).join("");
  else if(k==="polar")o=sec(48,28,22,0,90,A)+sec(48,28,15,90,180,L)+sec(48,28,19,180,270,M)+sec(48,28,11,270,360,L);
  else if(k==="radar")o='<polygon points="48,6 69,21 61,46 35,46 27,21" fill="none" stroke="'+G+'" stroke-width="1.5"/><polygon points="48,14 62,24 55,40 39,36 34,23" fill="'+A+'" fill-opacity=".25" stroke="'+A+'" stroke-width="1.5" stroke-linejoin="round"/>';
  else if(k==="thermo")o='<rect x="43" y="5" width="10" height="34" rx="5" fill="none" stroke="'+M+'" stroke-width="1.5"/><rect x="46" y="20" width="4" height="20" fill="'+A+'"/><circle cx="48" cy="44" r="7" fill="'+A+'"/>'+[12,19,26].map(function(y){return '<path d="M58 '+y+'h6" stroke="'+G+'" stroke-width="1.5"/>'}).join("");
  else if(k==="compass")o='<circle cx="48" cy="28" r="20" fill="none" stroke="'+G+'" stroke-width="2"/><polygon points="48,12 53,28 48,28 43,28" fill="'+A+'"/><polygon points="48,44 53,28 43,28" fill="'+M+'" opacity=".6"/>';
  else if(k==="radial")o=ring(48,30,19,5,89.5,119.4,135,G)+ring(48,30,19,5,52,119.4,135,A)+'<path d="M48 30L60 20" stroke="'+M+'" stroke-width="2" stroke-linecap="round"/><circle cx="48" cy="30" r="3" fill="'+M+'"/>';
  else if(k==="arc")o='<path d="M24 42A24 24 0 0 1 72 42" fill="none" stroke="'+G+'" stroke-width="8" stroke-linecap="round"/><path d="M24 42A24 24 0 0 1 58 20.2" fill="none" stroke="'+A+'" stroke-width="8" stroke-linecap="round"/><rect x="39" y="38" width="18" height="6" rx="2" fill="'+M+'" opacity=".6"/>';
  else if(k==="vbar")o=[0,1,2,3,4,5].map(function(i){return '<rect x="38" y="'+(8+i*7)+'" width="20" height="5" rx="1.5" fill="'+(i<2?G:A)+'"/>'}).join("");
  else if(k==="hbar")o=[0,1,2,3,4,5,6,7].map(function(i){return '<rect x="'+(14+i*9)+'" y="20" width="6" height="18" rx="1.5" fill="'+(i>5?G:A)+'"/>'}).join("");
  else if(k==="tank")o='<rect x="30" y="7" width="36" height="42" rx="8" fill="none" stroke="'+M+'" stroke-width="1.5"/><path d="M31.5 28q8.5-5 16.5 0t16.5 0V41a6.5 6.5 0 0 1-6.5 6.5H38A6.5 6.5 0 0 1 31.5 41Z" fill="'+A+'" opacity=".75"/>';
  else if(k==="battery")o='<rect x="24" y="16" width="44" height="24" rx="4" fill="none" stroke="'+M+'" stroke-width="1.5"/><rect x="69.5" y="23" width="4" height="10" rx="1.5" fill="'+M+'"/>'+[0,1,2].map(function(i){return '<rect x="'+(28+i*9)+'" y="20" width="7" height="16" rx="1.5" fill="'+A+'"/>'}).join("");
  else if(k==="signal")o=[0,1,2,3].map(function(i){return '<rect x="'+(28+i*11)+'" y="'+(38-i*8)+'" width="7" height="'+(8+i*8)+'" rx="1.5" fill="'+(i<3?A:G)+'"/>'}).join("");
  else if(k==="progress")o='<rect x="12" y="16" width="30" height="4" rx="2" fill="'+M+'" opacity=".6"/><rect x="12" y="28" width="72" height="8" rx="4" fill="'+G+'"/><rect x="12" y="28" width="46" height="8" rx="4" fill="'+A+'"/>';
  else if(k==="qr"){var Q="1110111,1010101,1110111,0001000,1011101,0100010,1110101".split(",");o=Q.map(function(r,y){return r.split("").map(function(c,x){return c==="1"?'<rect x="'+(30+x*5.2).toFixed(1)+'" y="'+(10+y*5.2).toFixed(1)+'" width="4.2" height="4.2" fill="'+(x<3&&y<3?A:M)+'"/>':""}).join("")}).join("")}
  else if(k==="code")o='<path d="M36 18L26 28l10 10M60 18l10 10-10 10M52 14L44 42" fill="none" stroke="'+A+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  else if(k==="count")o='<circle cx="26" cy="28" r="10" fill="'+L+'"/><rect x="42" y="18" width="26" height="12" rx="3" fill="'+A+'"/><rect x="42" y="35" width="36" height="4" rx="2" fill="'+G+'"/>';
  else if(k==="map")o='<path d="M12 14l22-6 28 6 22-6v34l-22 6-28-6-22 6Z" fill="none" stroke="'+G+'" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 40q14-16 24-8t18-10" fill="none" stroke="'+M+'" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M64 10a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7Z" fill="'+A+'"/><circle cx="64" cy="17" r="2.4" fill="#fff"/>';
  else if(k==="button")o=/Two/.test(n)?'<rect x="14" y="18" width="33" height="20" rx="5" fill="'+A+'"/><rect x="49" y="18" width="33" height="20" rx="5" fill="none" stroke="'+M+'" stroke-width="1.5"/><rect x="22" y="26" width="17" height="4" rx="2" fill="#fff"/><rect x="57" y="26" width="17" height="4" rx="2" fill="'+M+'" opacity=".6"/>':'<rect x="20" y="17" width="56" height="22" rx="6" fill="'+A+'"/><rect x="34" y="26" width="28" height="4" rx="2" fill="#fff"/>';
  else if(k==="tree")o='<path d="M20 14v28M20 22h12M20 34h12M38 34v10M38 44h10" fill="none" stroke="'+G+'" stroke-width="1.5"/><rect x="14" y="8" width="26" height="6" rx="2" fill="'+A+'"/><rect x="32" y="19" width="30" height="6" rx="2" fill="'+L+'"/><rect x="32" y="31" width="24" height="6" rx="2" fill="'+L+'"/><rect x="48" y="41" width="28" height="6" rx="2" fill="'+G+'"/>';
  else if(k==="label")o='<rect x="14" y="14" width="44" height="6" rx="3" fill="'+A+'"/><rect x="14" y="26" width="68" height="4" rx="2" fill="'+G+'"/><rect x="14" y="36" width="52" height="4" rx="2" fill="'+G+'"/>';
  else if(k==="gpio")o=[0,1].map(function(y){return [0,1,2,3,4,5,6].map(function(x){return '<circle cx="'+(18+x*10)+'" cy="'+(22+y*12)+'" r="3.4" fill="'+((x+y*3)%4===0?A:(x+y)%3===0?L:G)+'"/>'}).join("")}).join("");
  else if(k==="form")o='<rect x="12" y="9" width="72" height="11" rx="3" fill="none" stroke="'+M+'" stroke-width="1.5"/><rect x="12" y="24" width="72" height="11" rx="3" fill="none" stroke="'+G+'" stroke-width="1.5"/><rect x="58" y="39" width="26" height="9" rx="3" fill="'+A+'"/>';
  else if(k==="value")o='<rect x="14" y="12" width="28" height="4" rx="2" fill="'+M+'" opacity=".6"/><rect x="14" y="22" width="40" height="14" rx="3" fill="'+A+'"/><rect x="58" y="28" width="12" height="8" rx="2" fill="'+L+'"/><rect x="14" y="42" width="34" height="3" rx="1.5" fill="'+G+'"/>';
  else if(k==="vchart")o='<rect x="12" y="12" width="24" height="4" rx="2" fill="'+M+'" opacity=".6"/><rect x="12" y="24" width="30" height="13" rx="3" fill="'+A+'"/><polyline points="50,36 58,28 64,32 72,20 78,24 86,16" fill="none" stroke="'+A+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  else o='<rect x="12" y="8" width="72" height="40" rx="5" fill="none" stroke="'+G+'" stroke-width="1.5"/><rect x="18" y="14" width="30" height="5" rx="2.5" fill="'+A+'"/><rect x="18" y="26" width="60" height="4" rx="2" fill="'+G+'"/><rect x="18" y="35" width="44" height="4" rx="2" fill="'+G+'"/>';
  return '<svg class="ep-wth" viewBox="0 0 96 56" aria-hidden="true" focusable="false">'+o+'</svg>'}
var NWREAL=/^(Value and chart card|Time series chart|Line chart|Point chart|Range chart|State chart|Bar chart|Bar chart with labels|Bars|Time series table|Pie|Doughnut|Horizontal doughnut|Polar area|Radar)$/;
function nwgCur(){var L=WMW[S.wbundle]||[];return L[Math.max(0,Math.min(L.length-1,(S.wm&&S.wm.i)||0))]||""}
function nwgPvH(){var keys=(S.wm&&S.wm.keys)||[],w=nwgCur();if(!keys.length)return '<div class="ep-nwnone">Add at least one key to see the widget</div>';if(!w)return '<div class="ep-nwnone">Pick a widget</div>';var real=NWREAL.test(w);
  return '<div class="ep-wmcard"><div class="ep-wmct"><span>'+q(w)+'</span>'+(WMTS[w]?'<small>'+mi("schedule")+'Realtime - last 1 hour</small>':'')+'</div><div class="ep-wmpv'+(real?'':' ep-nwgsch')+'">'+(real?wmPreview(w,keys,rec()):wImg(w)+'<div class="ep-nwgkeys">'+keys.map(q).join(" · ")+'</div>')+'</div></div>'+(real?'':'<div class="ep-nwgnote">'+(wImgIx(w)>=0?"Preview image of the widget":"Schematic preview")+'</div>')}
function nwgGalH(){var order=["Tables","Charts","Cards"].concat(WMB.filter(function(b){return ["Tables","Charts","Cards"].indexOf(b)<0})),cur=S.wbundle,ci=(S.wm&&S.wm.i)||0;
  return order.filter(function(b){return (WMW[b]||[]).length}).map(function(b){return '<div class="ep-nwgg" data-b="'+q(b)+'"><div class="ep-nwgc">'+q(b)+'</div><div class="ep-nwggrid" role="radiogroup" aria-label="'+q(b)+'">'+WMW[b].map(function(w,j){return '<label class="ep-nwgw" title="'+q(w)+'"><input type="radio" name="nwgw" value="'+q(b)+"|"+j+'"'+(b===cur&&j===ci?" checked":"")+'><span class="th">'+wImg(w)+'</span><span class="n">'+q(w)+'</span></label>'}).join("")+'</div></div>'}).join("")+'<div class="ep-nwgnone" hidden>No widgets found</div>'}
function nwgFilter(){var d=GD.nw,sc=document.querySelector(".ep-dlg-nwg .ep-nwgsc");if(!d||!sc)return;var t=(d.gq||"").trim().toLowerCase(),any=0;
  [].forEach.call(sc.querySelectorAll(".ep-nwgg"),function(g){var n=0,gb=g.getAttribute("data-b").toLowerCase().indexOf(t)>=0;[].forEach.call(g.querySelectorAll(".ep-nwgw"),function(c){var ok=!t||gb||c.title.toLowerCase().indexOf(t)>=0;c.hidden=!ok;if(ok)n++});g.hidden=!n;any+=n});
  var e=sc.querySelector(".ep-nwgnone");if(e)e.hidden=!!any}
var dlgNW34=dlgNW;dlgNW=function(){var d=GD.nw;if(!d||!S.wm||d.step!==1)return dlgNW34.apply(this,arguments);
  WMW=d.kind==="a"?WMW_A:WMW_T;if(!S.wbundle||!(WMW[S.wbundle]||[]).length)S.wbundle="Tables";
  var keys=S.wm.keys||[],w=nwgCur(),lab=d.kind==="a"?"Attributes":"Telemetry keys",first=!document.querySelector(".ep-dlg-nwg");
  var chips=keys.map(function(k){return '<span class="ep-nwchip">'+q(k)+'<button type="button" data-nwrm="'+q(k)+'" title="Remove '+q(k)+'" aria-label="Remove '+q(k)+'">'+mi("close")+'</button></span>'}).join("");
  var body='<div class="ep-nwg"><div class="ep-nwgl"><div class="ep-nwgsec"><label class="ep-nwgk" for="ep-nwin">'+lab+'</label><div class="ep-nwci">'+chips+'<input id="ep-nwin" class="ep-nwin" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ep-nwac" placeholder="'+(keys.length?"Add key":"Type to find a key")+'" data-ph="2"></div></div>'+
    '<div class="ep-nwghd"><span class="ep-nwgk">Widget</span><label class="ep-nwgs">'+mi("search")+'<input type="text" data-nwgq placeholder="Search widgets" aria-label="Search widgets" autocomplete="off" spellcheck="false" value="'+q(d.gq||"")+'"></label></div>'+
    '<div class="ep-nwgsc">'+nwgGalH()+'</div></div><div class="ep-nwgr"><div class="ep-nwgk">Preview</div><div class="ep-nwgpv" aria-live="polite">'+nwgPvH()+'</div></div></div>';
  nwAcClose();dlgOpen("New widget",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Next","nwnext",1,!(keys.length&&w)),"ep-dlg-nw ep-dlg-nw2 ep-dlg-nwg");
  nwgFilter();var sc=document.querySelector(".ep-dlg-nwg .ep-nwgsc");if(sc){if(first||d.gsc==null){var on=sc.querySelector("input:checked");if(on){var c=on.closest(".ep-nwgw");sc.scrollTop=Math.max(0,c.offsetTop-sc.offsetTop-40)}}else sc.scrollTop=d.gsc;
    sc.addEventListener("scroll",function(){if(GD.nw)GD.nw.gsc=sc.scrollTop},{passive:true})}
  if(NWFOC){var f1=document.querySelector(".ep-dlg-nw .ep-nwin");NWFOC=0;if(f1)try{f1.focus()}catch(e){}}};
window.addEventListener("change",function(ev){var t=ev.target;if(!t.matches||!t.matches('.ep-dlg-nwg input[name="nwgw"]')||!S.wm)return;var v=t.value,i=v.lastIndexOf("|");S.wbundle=v.slice(0,i);S.wm.i=+v.slice(i+1);try{save()}catch(e){}
  var pv=document.querySelector(".ep-dlg-nwg .ep-nwgpv");if(pv)pv.innerHTML=nwgPvH();var nx=document.querySelector('.ep-dlg-nwg [data-dlg="nwnext"]');if(nx)nx.disabled=!((S.wm.keys||[]).length&&nwgCur())},true);
window.addEventListener("input",function(ev){var t=ev.target;if(!t.matches||!t.matches(".ep-dlg-nwg [data-nwgq]")||!GD.nw)return;GD.nw.gq=t.value;nwgFilter()},true);


/* ===== 22.12 review (35) ===== */
/* Widget previews: the platform's own preview images (the ones its "Select widget" gallery shows), taken from the repo's widget types.
   One CSS rule per image, so a card is a class, not a data URI in the markup. A widget with no image keeps the schematic drawing. */
var WIMGK=null;
function wImgIx(n){try{if(!WIMGK){WIMGK=Object.keys(window.EP_WIMG||EP_WIMG||{}).filter(function(k){return k.charAt(0)!=="@"});var css=WIMGK.map(function(k,i){return ".ep-wi-"+i+"{background-image:url("+EP_WIMG[k]+")}"}).join("");var st=document.createElement("style");st.id="ep-wimg-css";st.textContent=css;document.head.appendChild(st)}return WIMGK.indexOf(n)}catch(e){return -1}}
function wImg(n){var i=wImgIx(n);return i>=0?'<span class="ep-wimg ep-wi-'+i+'" role="img" aria-label="'+q(n)+'"></span>':wThumb(n)}
/* Check connectivity: Docker has the platform's icon (ui-ngx/src/assets/docker.svg) */
try{var dk34=EP_WIMG["@docker"];if(dk34){var pth=(dk34.replace(/<defs>[\s\S]*?<\/defs>/g,"").match(/<path[^>]*>/g)||[]);OSICON.Docker='<svg viewBox="0 0 25 24" width="16" height="16" aria-hidden="true">'+pth.map(function(x){return x.replace(/\sfill="[^"]*"/g,"").replace(/\/?>$/,' fill="currentColor"/>')}).join("")+'</svg>'}}catch(e){}


/* ===== 22.12 review (36) ===== */
/* pinning: no limit (set by Vlad) */
FAVMAX=1e6;
/* ---- New widget: filter tabs with counts, greyed widgets that the picked data cannot feed, step 2 as a gallery with "New dashboard" first ---- */
var NWCAT=[["all","All"],["tables","Tables"],["charts","Charts"],["cards","Cards"],["gauges","Gauges"],["maps","Maps"],["control","Control"],["scada","SCADA"],["other","Other"]];
function nwCatOf(b){if(/SCADA/i.test(b))return "scada";if(b==="Charts")return "charts";if(/^(Tables|Entity admin widgets|Entity widgets)$/.test(b))return "tables";if(/^(Cards|HTML widgets|Count widgets|Status indicators|Home page widgets|Advanced analytics bundle)$/.test(b))return "cards";
  if(/gauges|Liquid level/i.test(b))return "gauges";if(b==="Maps")return "maps";if(/^(Buttons|Control widgets|Input widgets|GPIO widgets)$/.test(b))return "control";return "other"}
function nwgOrder(){var first=["Tables","Charts","Cards"];return first.concat(WMB.filter(function(b){return first.indexOf(b)<0})).filter(function(b){return (WMW_T[b]||[]).length})}
nwgGalH=function(){var d=GD.nw,attr=d&&d.kind==="a",cur=S.wbundle,ci=(S.wm&&S.wm.i)||0;
  return nwgOrder().map(function(b){var L=WMW_T[b],U=attr?(WMW_A[b]||[]):L;return '<div class="ep-nwgg" data-b="'+q(b)+'" data-cat="'+nwCatOf(b)+'"><div class="ep-nwgc">'+q(b)+'</div><div class="ep-nwggrid" role="radiogroup" aria-label="'+q(b)+'">'+
    L.map(function(w){var j=U.indexOf(w),off=j<0;return '<label class="ep-nwgw'+(off?" off":"")+'" title="'+q(w)+'"'+(off?' data-why="'+(WMTS[w]?"Needs time series data. Attributes keep only the latest value.":"Shows alarms, not attribute values.")+'"':'')+'><input type="radio" name="nwgw" value="'+q(b)+"|"+j+'"'+(off?" disabled":"")+(!off&&b===cur&&j===ci?" checked":"")+'><span class="th">'+wImg(w)+'</span><span class="n">'+q(w)+'</span></label>'}).join("")+'</div></div>'}).join("")+'<div class="ep-nwgnone" hidden>No widgets found</div>'};
function nwgTabsH(){var d=GD.nw,cnt={all:0};nwgOrder().forEach(function(b){var c=nwCatOf(b),n=WMW_T[b].length;cnt[c]=(cnt[c]||0)+n;cnt.all+=n});var cur=d.gcat||"all";
  return '<div class="ep-nwgtabs" role="tablist" aria-label="Widget kind">'+NWCAT.filter(function(c){return cnt[c[0]]}).map(function(c){return '<button type="button" role="tab" class="ep-nwgtab" data-nwgcat="'+c[0]+'" aria-selected="'+(c[0]===cur)+'">'+c[1]+'<span class="c">'+cnt[c[0]]+'</span></button>'}).join("")+'</div>'}
nwgFilter=function(){var d=GD.nw,sc=document.querySelector(".ep-dlg-nwg .ep-nwgsc");if(!d||!sc)return;var t=(d.gq||"").trim().toLowerCase(),cat=d.gcat||"all",any=0;
  [].forEach.call(sc.querySelectorAll(".ep-nwgg"),function(g){var n=0,inCat=cat==="all"||g.getAttribute("data-cat")===cat,gb=g.getAttribute("data-b").toLowerCase().indexOf(t)>=0;
    [].forEach.call(g.querySelectorAll(".ep-nwgw"),function(c){var ok=inCat&&(!t||gb||(c.querySelector(".n").textContent||"").toLowerCase().indexOf(t)>=0);c.hidden=!ok;if(ok)n++});g.hidden=!n;any+=n});
  var e=sc.querySelector(".ep-nwgnone");if(e)e.hidden=!!any};
var dlgNW36=dlgNW;dlgNW=function(){var d=GD.nw;if(!d||!S.wm)return dlgNW36.apply(this,arguments);
  WMW=d.kind==="a"?WMW_A:WMW_T;if(!S.wbundle||!(WMW[S.wbundle]||[]).length)S.wbundle="Tables";var keys=S.wm.keys||[],w=nwgCur(),lab=d.kind==="a"?"Attributes":"Telemetry keys";
  if(d.step===1){var first=!document.querySelector(".ep-dlg-nwg");
    var chips=keys.map(function(k){return '<span class="ep-nwchip">'+q(k)+'<button type="button" data-nwrm="'+q(k)+'" title="Remove '+q(k)+'" aria-label="Remove '+q(k)+'">'+mi("close")+'</button></span>'}).join("");
    var body='<div class="ep-nwg"><div class="ep-nwgl"><div class="ep-nwgsec"><label class="ep-nwgk" for="ep-nwin">'+lab+'</label><div class="ep-nwci">'+chips+'<input id="ep-nwin" class="ep-nwin" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ep-nwac" placeholder="'+(keys.length?"Add key":"Type to find a key")+'" data-ph="2"></div></div>'+
      '<div class="ep-nwghd"><span class="ep-nwgk">Widget</span><label class="ep-nwgs">'+mi("search")+'<input type="text" data-nwgq placeholder="Search widgets" aria-label="Search widgets" autocomplete="off" spellcheck="false" value="'+q(d.gq||"")+'"></label></div>'+nwgTabsH()+
      '<div class="ep-nwgsc">'+nwgGalH()+'</div></div><div class="ep-nwgr"><div class="ep-nwgk">Preview</div><div class="ep-nwgpv" aria-live="polite">'+nwgPvH()+'</div></div></div>';
    nwAcClose();dlgOpen("New widget",body,dlgBtn("Cancel","close")+'<span class="flex-1"></span>'+dlgBtn("Next: Dashboard","nwnext",1,!(keys.length&&w)),"ep-dlg-nw ep-dlg-nw2 ep-dlg-nwg");
    nwgFilter();var sc=document.querySelector(".ep-dlg-nwg .ep-nwgsc");if(sc){if(first||d.gsc==null){var on=sc.querySelector("input:checked");if(on){var c=on.closest(".ep-nwgw");if(!c.hidden)sc.scrollTop=Math.max(0,c.offsetTop-sc.offsetTop-40)}}else sc.scrollTop=d.gsc;
      sc.addEventListener("scroll",function(){if(GD.nw)GD.nw.gsc=sc.scrollTop},{passive:true})}
    if(NWFOC){var f1=document.querySelector(".ep-dlg-nw .ep-nwin");NWFOC=0;if(f1)try{f1.focus()}catch(e){}}return}
  if(d.dm===undefined){d.dm="ex";d.dsel="";d.dnew="";d.dq="";d.dopen=false}
  var qq=(d.dq||"").toLowerCase(),rows=NWDASH.filter(function(x){return x[0].toLowerCase().indexOf(qq)>=0}),ok=d.dm==="new"?!!(d.dnew||"").trim():!!d.dsel;
  var body2='<div class="ep-nwsum2"><span class="th">'+wImg(w)+'</span><span class="tx"><b>'+q(w)+'</b><small>'+(d.kind==="a"?"Attributes":"Telemetry")+': '+keys.map(q).join(", ")+'</small></span></div>'+
    '<div class="ep-nwdh"><span class="t">Select the dashboard to add the widget to</span><label class="eg-search ep-nwds">'+mi("search")+'<input type="text" data-nwdq placeholder="Search dashboards" data-ph="2" value="'+q(d.dq||"")+'" aria-label="Search dashboards"></label></div>'+
    '<div class="ep-nwdt ep-nwgal" role="radiogroup" aria-label="Dashboards">'+
    '<label class="ep-nwdc ep-nwnew ep-nwnewc'+(d.dm==="new"?" on":"")+'"><input type="radio" name="nwd" data-nwd="new"'+(d.dm==="new"?" checked":"")+'><span class="th">'+mi("add")+'<span>New dashboard</span></span><input class="epd-in" data-nwdnew placeholder="New dashboard title" data-ph="2" value="'+q(d.dnew||"")+'" aria-label="New dashboard title"></label>'+
    rows.map(function(x){var on=d.dm==="ex"&&d.dsel===x[0];return '<label class="ep-nwdr ep-nwdc'+(on?" on":"")+'"><input type="radio" name="nwd" data-nwd="ex" value="'+q(x[0])+'"'+(on?" checked":"")+'><span class="th">'+dashThumb(x[0],NWDASH.indexOf(x))+'</span><span class="n">'+q(x[0])+'</span><span class="c">'+x[1]+'</span></label>'}).join("")+
    (rows.length?'':'<div class="ep-nwde">No dashboards found</div>')+'</div>';
  nwAcClose();dlgOpen("New widget",body2,dlgBtn("Cancel","close")+'<span class="flex-1"></span><label class="ep-awdc ep-nwdopen"><input type="checkbox" data-nwdopen'+(d.dopen?" checked":"")+'> Open dashboard</label>'+dlgBtn("Back","nwback")+dlgBtn("Add","nwadd",1,!ok),"ep-dlg-nw ep-dlg-nw2 ep-dlg-nwd")};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-dlg-nwg [data-nwgcat]");if(!b||!GD.nw)return;ev.preventDefault();GD.nw.gcat=b.getAttribute("data-nwgcat");
  [].forEach.call(b.parentElement.children,function(x){x.setAttribute("aria-selected",String(x===b))});nwgFilter();var sc=document.querySelector(".ep-dlg-nwg .ep-nwgsc");if(sc)sc.scrollTop=0},true);

/* ---- description moves under State (a row of Details with its own inline edit); the header keeps the label ---- */
var DEDIT=false,DDRAFT=null;
function descRow(){try{if(["device","asset"].indexOf(S.ent)<0)return;var r=rec();if(!r)return;
  [].forEach.call(document.querySelectorAll("#egDrawer .eph-detsec"),function(sec){
    var st=[].filter.call(sec.querySelectorAll(".epd-row"),function(x){return !x.classList.contains("eph-descrow")&&/^State/.test(((x.querySelector(".epd-k")||{}).textContent||"").trim())})[0],ds=entDesc(r)||"",html,have=sec.querySelector(".eph-descrow,.eph-descedit");
    if(have){/* the State row can arrive after this step: keep the description right under it */if(st&&!st.closest(".epd-sec.editing")&&st.nextElementSibling!==have)st.insertAdjacentElement("afterend",have);return}
    if(DEDIT)html='<div class="epd-sec editing eph-dblk eph-fedit eph-descedit"><div class="epd-row"><span class="epd-k" data-ki="notes">Description</span><span class="epd-v"><textarea class="epd-in eph-eta" data-desc rows="2" placeholder="What it is, where it is installed, who to contact" data-ph="2" aria-label="Description">'+q(DDRAFT!=null?DDRAFT:ds)+'</textarea></span></div>'+
      '<div class="epd-sfoot eph-ffoot"><button type="button" class="mdc-button mdc-button--outlined mat-mdc-button-base mat-mdc-outlined-button mat-primary" data-desc-x><span class="mdc-button__label">Cancel</span></button><button type="button" class="mdc-button mdc-button--unelevated epd-save mat-mdc-button-base mat-mdc-unelevated-button mat-primary" data-desc-ok><span class="mdc-button__label">Save</span></button></div></div>';
    else html='<div class="epd-row eph-descrow"><span class="epd-k" data-ki="notes">Description</span><span class="epd-v"><span class="eph-descv'+(ds?"":" eph-hadd")+'">'+(ds?q(ds):"No description")+'</span><button type="button" class="mdc-icon-button mat-mdc-icon-button eph-fpen eph-dpen ep-ib" title="Edit Description" aria-label="Edit Description">'+mi("edit")+'</button></span></div>';
    if(st&&!(DEDIT&&st.closest(".epd-sec.editing")))st.insertAdjacentHTML("afterend",html);else{var h=sec.querySelector(":scope>.epd-sech");if(st&&st.closest(".epd-sec.editing"))st.closest(".epd-sec.editing").insertAdjacentHTML("beforebegin",html);else if(h)h.insertAdjacentHTML("afterend",html);else sec.insertAdjacentHTML("afterbegin",html)}
    if(DEDIT){var ta=sec.querySelector("[data-desc]");if(ta&&document.activeElement!==ta&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches("[data-desc]"))){try{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}catch(e){}}}})}catch(e){}}
epStep(descRow);
function descEnd(ok){var ta=document.querySelector("#egDrawer [data-desc]"),v=ta?ta.value.trim():(DDRAFT||"").trim(),r=rec();DEDIT=false;DDRAFT=null;
  if(ok&&r&&v!==(entDesc(r)||"")){r.desc=v;r.descSet=1;try{save()}catch(e){}dlgToast("Description updated")}show()}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;if(t.closest(".eph-dpen")){ev.preventDefault();ev.stopPropagation();DEDIT=true;DDRAFT=null;show();return}
  if(t.closest("[data-desc-ok]")){ev.preventDefault();ev.stopPropagation();descEnd(1);return}if(t.closest("[data-desc-x]")){ev.preventDefault();ev.stopPropagation();descEnd(0)}},true);
window.addEventListener("input",function(ev){if(ev.target.matches&&ev.target.matches("#egDrawer [data-desc]"))DDRAFT=ev.target.value},true);
window.addEventListener("keydown",function(ev){if(!DEDIT||!ev.target.matches||!ev.target.matches("#egDrawer [data-desc]"))return;if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();descEnd(0)}else if(ev.key==="Enter"&&(ev.metaKey||ev.ctrlKey)){ev.preventDefault();ev.stopPropagation();descEnd(1)}},true);
/* header line: the label only */
subEditStart=function(h){var r=rec();if(!r||!h||h.classList.contains("eph-sediting"))return;if(SEDIT)subEditEnd(0);if(TEDIT)titleEditEnd(0);h=subHosts().filter(function(x){return x===h})[0]||subHosts()[0];if(!h)return;SEDIT={h:h};h.classList.add("eph-sediting");
  h.insertAdjacentHTML("afterbegin",'<span class="eph-sin"><input class="eph-sinput lb" data-sl value="'+q(r.lbl||"")+'" placeholder="Label" aria-label="Label" spellcheck="false" autocomplete="off"><button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib eph-tok1" data-ssave title="Save" aria-label="Save">'+mi("check")+'</button><button type="button" class="mdc-icon-button mat-mdc-icon-button ep-ib eph-tok1" data-scancel title="Cancel" aria-label="Cancel">'+mi("close")+'</button></span>');
  var l=h.querySelector("[data-sl]");subFit(l);l.focus();l.select()};
subEditEnd=function(ok){var t=SEDIT;if(!t)return;SEDIT=null;var w=t.h.querySelector(".eph-sin"),l=w&&w.querySelector("[data-sl]"),lv=l?l.value.trim():null;if(w)w.remove();t.h.classList.remove("eph-sediting");
  if(ok&&lv!=null){var r=rec();if(r&&lv!==(r.lbl||"")){r.lbl=lv;try{save()}catch(e){}dlgToast("Label updated")}}show()};


/* ===== 22.12 review (37) ===== */
/* side panel is at most 800px wide */
try{var listDW37=listDW;listDW=function(){var d=listDW37.apply(this,arguments);return d?Math.min(d,800):d}}catch(e){}
/* split list (an entity is open): the state is a marker in front of the name, the State column is not shown */
var fitCols37=fitCols;fitCols=function(){fitCols37.apply(this,arguments);try{var t=$("#egTable .ep-tbl");if(!t)return;/* only when the list is so narrow that the name would get less than 220px next to the State chip */var r0=t.querySelector("mat-row"),on=NEW()&&S.screen==="panel"&&!!(r0&&r0.querySelector(".mat-column-st"))&&(r0.getBoundingClientRect().width-52-108-40)<220;if(t.classList.contains("ep-stdot")!==on)t.classList.toggle("ep-stdot",on);if(!on)return;
  $$("#egTable mat-row").forEach(function(r){var st=r.querySelector(".mat-column-st"),n=r.querySelector(".mat-column-n");if(!st||!n)return;var v=/Inactive/i.test(st.textContent)?"off":/Active/i.test(st.textContent)?"on":"";if(n.getAttribute("data-st")!==v){n.setAttribute("data-st",v);n.title=v==="on"?"Active":v==="off"?"Inactive":""}})}catch(e){}};
/* Alarm filter opens as a popover under its button (as on the platform), not as a modal */
var dlgALM37=dlgALM;dlgALM=function(){dlgALM37.apply(this,arguments);try{var d=document.querySelector(".ep-dlg.ep-dlg-almf");if(!d)return;var bd=d.parentElement;bd.classList.add("ep-dlg-bd-pop");
  var fr=almFrame(),b=fr&&[].filter.call(fr.querySelectorAll(".eg-tdhead .eg-tdbtn"),function(x){return /^(Alarm filter|Filter: )/.test((x.querySelector(".mdc-button__label")||x).textContent.trim())})[0];
  var r=b?b.getBoundingClientRect():{bottom:120,right:innerWidth-24,left:innerWidth-200},W=Math.min(480,innerWidth-32),top=Math.round(r.bottom+6),left=Math.round(Math.max(16,Math.min(r.right-W,innerWidth-W-16)));
  d.style.cssText+=";position:fixed!important;margin:0!important;width:"+W+"px!important;left:"+left+"px!important;top:"+top+"px!important;max-height:"+Math.max(240,innerHeight-top-16)+"px!important"}catch(e){}};
window.addEventListener("mousedown",function(ev){var t=ev.target;if(t&&t.classList&&t.classList.contains("ep-dlg-bd-pop")&&GD.almf){ev.preventDefault();ev.stopPropagation();GD.almf=null;dlgClose()}},true);
/* New widget: the stepper under the title (Widget → Dashboard) */
var dlgNW37=dlgNW;dlgNW=function(){var x=dlgNW37.apply(this,arguments);try{var d=GD.nw,dl=document.querySelector(".ep-dlg.ep-dlg-nwg,.ep-dlg.ep-dlg-nwd");if(!d||!dl||dl.querySelector(":scope>.ep-awst"))return x;var ok=!!((S.wm.keys||[]).length&&nwgCur());
  var st=function(n,t){var on=d.step===n,done=d.step>n;return '<button type="button" class="st'+(on?" on":"")+(done?" done":"")+'" data-nwstep="'+n+'"'+(on?' aria-current="step"':'')+(n===2&&!ok?" disabled":"")+'><span class="ic">'+(done?mi("check"):n)+'</span><span class="lb">'+t+'</span></button>'};
  dl.querySelector(".ep-dlg-head").insertAdjacentHTML("afterend",'<div class="ep-awst ep-nwst2" role="list">'+st(1,"Widget")+st(2,"Dashboard")+'</div>')}catch(e){}return x};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-nwst2 [data-nwstep]"),d=GD.nw;if(!b||!d)return;ev.preventDefault();ev.stopPropagation();var n=+b.getAttribute("data-nwstep");if(b.disabled||n===d.step)return;d.step=n;dlgNW()},true);
window.addEventListener("change",function(ev){if(ev.target.matches&&ev.target.matches('.ep-dlg-nwg input[name="nwgw"]')){var s2=document.querySelector('.ep-nwst2 [data-nwstep="2"]');if(s2)s2.disabled=!((S.wm.keys||[]).length&&nwgCur())}},true);
/* Add new device: a note at the top, as the dialogs of the Edge prototype have (.pf-note). The fact is the platform's: with no credentials set the server generates an access token. */
/* Add new device: the explainer banner at the top, as "What an edge is" in the Edge prototype (title, text, documentation link, picture, Hide; the (?) brings it back) */
var XDEVSVG=(function(){var T="#033633",ar=function(y,lab){return '<line x1="126" y1="'+y+'" x2="276" y2="'+y+'" stroke="rgba(3,54,51,.4)" stroke-width="1.5"/><path d="M270 '+(y-5)+'l7 5-7 5" fill="none" stroke="rgba(3,54,51,.4)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="160" y="'+(y-12)+'" width="82" height="24" rx="12" fill="#fff" stroke="rgba(3,54,51,.4)"/><text x="201" y="'+(y+4)+'" font-size="11.5" font-weight="500" fill="'+T+'" text-anchor="middle">'+lab+'</text>'};
  return '<svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="A device sends telemetry and attributes to ThingsBoard; ThingsBoard stores the data and raises alarms"><g font-family="Roboto,sans-serif">'+
  /* device: a sensor with a display and an antenna */
  '<line x1="96" y1="54" x2="96" y2="34" stroke="'+T+'" stroke-width="1.5" stroke-linecap="round"/><circle cx="96" cy="32" r="2.5" fill="'+T+'"/><path d="M103 25a10 10 0 0 1 0 14M109 19a18 18 0 0 1 0 26" fill="none" stroke="rgba(3,54,51,.4)" stroke-width="1.5" stroke-linecap="round"/>'+
  '<rect x="22" y="54" width="96" height="84" rx="12" fill="#fff" stroke="'+T+'" stroke-width="1.5"/><rect x="32" y="64" width="76" height="38" rx="5" fill="#e3f1ee"/><text x="70" y="89" font-size="15" font-weight="500" fill="'+T+'" text-anchor="middle">23.1 °C</text>'+
  '<circle cx="40" cy="120" r="3.5" fill="#198038"/><rect x="54" y="116" width="22" height="8" rx="4" fill="rgba(0,0,0,.14)"/><rect x="82" y="116" width="26" height="8" rx="4" fill="rgba(0,0,0,.14)"/><text x="70" y="158" font-size="11.5" fill="rgba(0,0,0,.6)" text-anchor="middle">Device</text>'+
  ar(78,"telemetry")+ar(116,"attributes")+
  /* ThingsBoard: a chart from telemetry, values from attributes, an alarm */
  '<rect x="284" y="30" width="164" height="128" rx="10" fill="#fff" stroke="'+T+'" stroke-width="1.5"/><path d="M284 40a10 10 0 0 1 10-10h144a10 10 0 0 1 10 10v16H284Z" fill="'+T+'"/><text x="298" y="48" font-size="12" font-weight="500" fill="#fff">ThingsBoard</text>'+
  '<polyline points="298,96 310,88 322,92 334,78 346,84 358,72 370,80" fill="none" stroke="'+T+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="296" y1="102" x2="372" y2="102" stroke="rgba(0,0,0,.12)"/>'+
  '<rect x="382" y="68" width="56" height="24" rx="6" fill="rgba(209,39,48,.1)"/><circle cx="394" cy="80" r="6" fill="#D12730"/><rect x="393.2" y="76" width="1.6" height="5" rx=".8" fill="#fff"/><circle cx="394" cy="83.4" r="1" fill="#fff"/><text x="403" y="84" font-size="10.5" font-weight="500" fill="#D12730">Alarm</text>'+
  [118,134].map(function(y,i){return '<rect x="298" y="'+y+'" width="'+[44,56][i]+'" height="6" rx="3" fill="rgba(0,0,0,.14)"/><rect x="'+[392,380][i]+'" y="'+y+'" width="'+[46,58][i]+'" height="6" rx="3" fill="rgba(0,105,92,.28)"/>'}).join("")+
  '<text x="366" y="176" font-size="11.5" fill="rgba(0,0,0,.6)" text-anchor="middle">stores data · raises alarms</text></g></svg>'})();
function xdevH(){return '<div class="ep-xban"><div class="tx"><h3 class="t">What a device is</h3><p class="d">A <b>device</b> sends <b>telemetry</b> and <b>attributes</b> to ThingsBoard. Create its record here; it connects later with its <b>credentials</b>.</p><a class="lnk" href="https://thingsboard.io/docs/user-guide/ui/devices/" target="_blank" rel="noopener">Learn more in the documentation'+mi("open_in_new")+'</a></div><div class="pic">'+XDEVSVG+'</div><button type="button" class="hide" data-xdevhide title="Hide this explanation; the (?) brings it back">Hide</button></div>'}
var awShell37=awShell;awShell=function(o){var x=awShell37.apply(this,arguments);try{var dl=document.querySelector(".ep-dlg.ep-aw.ep-aw-dev"),bd=dl&&dl.querySelector(".ep-aw-body");if(bd&&!S.xdevHide&&AW.step===0&&dl.querySelector(".ep-awst")&&!dl.querySelector(".ep-xban:not(.ep-xban-gw)"))bd.insertAdjacentHTML("afterbegin",xdevH())}catch(e){}return x};
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;if(t.closest("[data-xdevhide]")){ev.preventDefault();ev.stopPropagation();S.xdevHide=1;try{save()}catch(e){}var b=document.querySelector(".ep-dlg.ep-aw .ep-xban:not(.ep-xban-gw)");if(b)b.remove();return}
  var h=t.closest('.ep-dlg.ep-aw.ep-aw-dev [data-aw="help"]');if(h&&S.xdevHide){ev.preventDefault();ev.stopPropagation();S.xdevHide=0;try{save()}catch(e){}var bd=document.querySelector(".ep-dlg.ep-aw.ep-aw-dev .ep-aw-body");if(bd&&!bd.querySelector(".ep-xban:not(.ep-xban-gw)")){bd.insertAdjacentHTML("afterbegin",xdevH());bd.scrollTop=0}}},true);


/* ===== 22.12 review (38) ===== */
/* Variant for the Attributes / Latest telemetry tables: the key as a mono chip, and an "fx" mark on keys a calculated field writes
   (as the AI assistant shows keys). The mark is drawn by CSS, so the cell's text stays the key. Demo link key → calculated field. */
if(!S.kchipDef){S.kchip="chip";S.kchipDef=1;try{save()}catch(e){}}
pdAdd("kchip","Table keys","Key column of Attributes and Latest telemetry: plain text, or a mono chip with an fx mark on calculated keys",[["plain","Plain"],["chip","Chip + fx"]]);
var KFX={tvoc:"TVOC index",maintenanceDue:"Maintenance due date",comfortIndex:"Comfort index"};
/* 23.12: the chip starts with the icon of the key's value type (the icons of the Value type choice); time keys are stored as numbers */
var KTY={lastActivityTime:"Integer",lastConnectTime:"Integer",lastDisconnectTime:"Integer",inactivityAlarmTime:"Integer"};
var KVTC={};window.__KVTC=KVTC;
/* 23.12: the same type icon on the key chips of New widget and in its "Add key" list */
function nwKeyIc(){try{$$(".ep-dlg .ep-nwchip").forEach(function(ch){var k=ch.childNodes[0]?ch.childNodes[0].textContent.trim():"",ic=KVTC[k]||"";if((ch.getAttribute("data-vt")||"")!==ic){if(ic)ch.setAttribute("data-vt",ic);else ch.removeAttribute("data-vt")}});
  if(document.querySelector(".ep-dlg .ep-nwkeys"))[].forEach.call(document.querySelectorAll(".ep-mselp .ep-mselo"),function(o){var ic=KVTC[o.textContent.trim()]||"";if(ic&&o.getAttribute("data-vt")!==ic)o.setAttribute("data-vt",ic)})}catch(e){}}
["click","input","focusin","keyup"].forEach(function(n){window.addEventListener(n,function(ev){if(ev.target.closest&&ev.target.closest(".ep-dlg .ep-nwkeys")){setTimeout(nwKeyIc,0);setTimeout(nwKeyIc,80)}},true)});
epStep(nwKeyIc);var mselOpenKI=mselOpen;mselOpen=function(){var r=mselOpenKI.apply(this,arguments);nwKeyIc();return r};
function keyVT(tr,vx,k){try{if(KTY[k])return KTY[k];var td=vx>=0?tr.children[vx]:null;if(!td)return "";var v=td.dataset.raw||(td.childNodes[0]?td.childNodes[0].textContent:"");return kvGuess(v)}catch(e){return ""}}
function keyChips(){try{var on=S.kchip==="chip";$$("#egDrawer .eg-tdframe, #epPage .eg-tdframe").forEach(function(fr){var ths=[].map.call(fr.querySelectorAll("thead th"),function(t){return t.textContent.trim()}),ix=ths.indexOf("Key"),vx=ths.indexOf("Value");if(ix<0)return;
  [].forEach.call(fr.querySelectorAll("tbody tr"),function(tr){var td=tr.children[ix];if(!td)return;var c=td.querySelector(":scope>.ep-kc");
    /* 23.12: a server-computed key (active) gets a lock where the fx mark stands; the reason is in the hover hint, not in a chip by the value */
    var sy=tr.querySelector(".eph-sys");if(sy){sy.remove();tr.setAttribute("data-ksys","1")}
    var lk=td.querySelector(":scope>.ep-klock");
    if(on&&!c){if(td.children.length>(lk?1:0))return;var k=td.textContent.trim();if(!k)return;td.innerHTML='<span class="ep-kc">'+q(k)+'</span>'+(KFX[k]?'<i class="ep-kfx" role="img" tabindex="0" data-why="Calculated field: '+q(KFX[k])+'" aria-label="Calculated field: '+q(KFX[k])+'"></i>':'');lk=null}
    else if(!on&&c){td.textContent=c.textContent;lk=null}
    c=td.querySelector(":scope>.ep-kc");if(c){var vt=keyVT(tr,vx,c.textContent.trim()),ic=KVTIC[vt]||"";if(ic)KVTC[c.textContent.trim()]=ic;if((c.getAttribute("data-vt")||"")!==ic){if(ic){c.setAttribute("data-vt",ic);c.setAttribute("title",vt)}else{c.removeAttribute("data-vt");c.removeAttribute("title")}}}
    if(tr.getAttribute("data-ksys")&&!lk)td.insertAdjacentHTML("beforeend",'<i class="ep-kfx ep-klock" role="img" tabindex="0" data-why="Computed by the server" aria-label="Computed by the server"></i>')})})}catch(e){}}
epStep(keyChips);


/* ===== 22.12 review (39) ===== */
/* greyed widget: the reason on hover / focus */
function tipfHide(){var t=document.querySelector(".ep-tipf");if(t)t.remove()}
window.addEventListener("mouseover",function(ev){var c=ev.target.closest&&ev.target.closest(".ep-dlg-nwg .ep-nwgw.off,.ep-kfx[data-why]");if(!c){tipfHide();return}var t=document.querySelector(".ep-tipf");if(t&&t.__for===c)return;tipfHide();
  t=document.createElement("div");t.className="ep-tipf";t.setAttribute("role","tooltip");t.textContent=c.getAttribute("data-why")||"";t.__for=c;document.body.appendChild(t);var r=c.getBoundingClientRect();t.style.left=Math.round(Math.max(t.offsetWidth/2+8,Math.min(innerWidth-t.offsetWidth/2-8,r.left+r.width/2)))+"px";t.style.top=Math.round(r.top-6)+"px";if(c.title){c.setAttribute("data-t",c.title);c.removeAttribute("title")}},true);
window.addEventListener("scroll",tipfHide,true);window.addEventListener("click",tipfHide,true);

/* Add new device › Groups: the common dropdown instead of the browser's own list; typing filters it */
function awGrpOpen(){try{var i=document.querySelector(".ep-dlg.ep-aw [data-awgrp]");if(!i)return;var cs=i.closest(".cs"),t=i.value.trim().toLowerCase(),f=AW.f,opts=gList(f.owner==="Tenant"?"":f.owner).map(function(g){return g[0]}).filter(function(g){return f.groups.indexOf(g)<0&&(!t||g.toLowerCase().indexOf(t)>=0)}).slice(0,60);
  if(!opts.length){mselClose();return}mselOpen(cs,opts.map(function(g){return {v:g,t:g}}),"",function(v){mselClose();AW.f.groups.push(v);AW.focus="[data-awgrp]";awRender()})}catch(e){}}
window.addEventListener("click",function(ev){var c=ev.target.closest&&ev.target.closest(".ep-dlg.ep-aw .ep-chips .cs");if(!c||ev.target.closest("[data-awchip]"))return;setTimeout(awGrpOpen,0)},true);
window.addEventListener("input",function(ev){if(ev.target.hasAttribute&&ev.target.hasAttribute("data-awgrp"))setTimeout(awGrpOpen,0)},true);

/* Attributes / Latest telemetry (tables with a Key column): Last update time is the last data column. Cells are moved in the DOM;
   code that reads a cell by its original position goes through tdN(). */
function tdN(tr,n){if(!tr)return undefined;try{if(tr.dataset&&tr.dataset.cm){var hr=tr.closest("table").querySelector("thead tr"),p=(hr.dataset.cm||"").split(">"),i=+p[0],l=+p[1];if(n===i)n=l;else if(n>i&&n<=l)n=n-1}}catch(e){}return tr.children[n]}
function colTimeLast(){try{$$("#egDrawer .eg-tdframe table, #epPage .eg-tdframe table").forEach(function(tb){var hr=tb.querySelector("thead tr");if(!hr)return;var i,l;
  if(!hr.dataset.cm){var ths=[].slice.call(hr.children),tx=ths.map(function(t){return t.textContent.trim()});if(tx.indexOf("Key")<0)return;i=tx.indexOf("Last update time");if(i<0)return;l=-1;tx.forEach(function(t,j){if(t)l=j});if(l<=i)return;
    hr.insertBefore(ths[i],ths[l].nextSibling);hr.dataset.cm=i+">"+l;var ds=+tb.getAttribute("data-strong");if(ds>i+1&&ds<=l+1)tb.setAttribute("data-strong",ds-1)}
  var p=hr.dataset.cm.split(">");i=+p[0];l=+p[1];[].forEach.call(tb.querySelectorAll("tbody tr"),function(tr){if(tr.dataset.cm||tr.children.length<=l)return;var c=tr.children;tr.insertBefore(c[i],c[l].nextSibling);tr.dataset.cm="1"})})}catch(e){}}
epStep(colTimeLast);


/* ===== 22.12 review (40) ===== */
/* delete confirmations: the confirming button is red */
var dlgOpen40=dlgOpen;dlgOpen=function(title,body,foot,cls){var x=dlgOpen40.apply(this,arguments);try{if(/\bdelete\b/i.test(String(title).replace(/<[^>]*>/g,""))&&/Are you sure|\?/.test(String(title))){var d=document.querySelector(".ep-dlg-bd:last-of-type .ep-dlg")||document.querySelector(".ep-dlg");if(d)d.classList.add("ep-dlg-danger")}}catch(e){}return x};
/* saved settings from an earlier build: tell the viewer and offer a reset */
(function(){try{var had=!!window.__epHadState;if(!had||S.build===EP_BUILD){if(S.build!==EP_BUILD){S.build=EP_BUILD;save()}return}
  var show1=function(){if(document.getElementById("epStale"))return;var b=document.createElement("div");b.id="epStale";b.setAttribute("role","status");
    b.innerHTML=mi("history")+'<span><b>The prototype was updated.</b> You see it with view settings saved from an earlier version, so some variants may be old.</span><button type="button" data-stale="reset">Reset to defaults</button><button type="button" data-stale="keep">Keep mine</button>';document.body.appendChild(b)};
  if(document.body)show1();else document.addEventListener("DOMContentLoaded",show1);
  window.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("#epStale [data-stale]");if(!t)return;ev.preventDefault();ev.stopPropagation();
    if(t.getAttribute("data-stale")==="reset"){try{localStorage.removeItem(KEY)}catch(e){}location.reload();return}S.build=EP_BUILD;try{save()}catch(e){}var b=document.getElementById("epStale");if(b)b.remove()},true)}catch(e){}})();

/* build label in the corner: which version of the prototype is on the screen */
(function(){try{var add=function(){if(document.getElementById("epVer"))return;var v=document.createElement("div");v.id="epVer";v.title="Prototype build";v.textContent="Build "+EP_BUILD+(typeof EP_BUILT!=="undefined"?" · "+EP_BUILT:"");document.body.appendChild(v)};if(document.body)add();else document.addEventListener("DOMContentLoaded",add)}catch(e){}})();

/* the entity switcher sits in the bottom-left corner (the build label is next to it) */
function entBtnCorner(){try{var eb=document.querySelector(".pd .ep-entbtn");if(!eb)return;if(eb.style.getPropertyValue("left")!=="62px"){eb.style.setProperty("left","62px","important");eb.style.setProperty("right","auto","important");eb.style.setProperty("bottom","12px","important");eb.style.setProperty("transform","none","important")}}catch(e){}}
try{var preLayout41=preLayout;preLayout=function(){var x=preLayout41.apply(this,arguments);entBtnCorner();return x}}catch(e){}
epStep(entBtnCorner);setTimeout(entBtnCorner,0);setTimeout(entBtnCorner,600);window.addEventListener("resize",function(){setTimeout(entBtnCorner,0)});

/* test (22.12): no wide dividers between the groups of the entity page, spacing only. Switch "Section dividers" in the designer panel. */
if(!S.sdiv){S.sdiv="none"}
pdAdd("sdiv","Section dividers","Wide dividers between the groups on the entity page, spacing only, or no lines at all",[["none","Spacing only"],["band","Bands"],["clean","No lines"]]);
function sdivApply(){try{var rt=document.querySelector(".tb-root"),on=S.sdiv!=="band",cl=S.sdiv==="clean";if(rt&&rt.classList.contains("ep-nodiv")!==on)rt.classList.toggle("ep-nodiv",on);if(rt&&rt.classList.contains("ep-noline")!==cl)rt.classList.toggle("ep-noline",cl)}catch(e){}}
epStep(sdivApply);sdivApply();

/* Test (22.12): rows of Calculated fields and Alarm rules as list items, close to the AI assistant's lists — icon, name, what it calculates /
   the condition as a mono chip, severity chip. Switch "Logic rows" in the designer panel. The cells stay in place (code reads them by index). */
if(!S.lrow){S.lrow="list"}
pdAdd("lrow","Logic rows","Calculated fields and Alarm rules: a table, or list rows with what each one does",[["list","List"],["table","Table"]]);
var CFDESC={"Comfort index":"temperature - 0.55 * (1 - humidity / 100) * (temperature - 14.5)","Battery level percent":"(voltage - 3.0) / (4.2 - 3.0) * 100","Dew point":"return {dewPoint: temperature - (100 - humidity) / 5};","TVOC index":"rawVoc / 10","Maintenance due date":"return {maintenanceDue: lastServiceDate + 180 * 86400000};"};
function logicRows(){try{var on=S.lrow!=="table";$$("#egDrawer .eg-tdframe, #epPage .eg-tdframe, #epPage .eph-ovtf").forEach(function(fr){var ths=[].map.call(fr.querySelectorAll("thead th"),function(t){return t.textContent.trim()}),sig=ths.join("|");if(fr.classList.contains("eph-ovtf")){var ov=/^Created time\|Originator\|Type\|Severity\|Assignee\|Status/.test(sig);if(ov&&fr.classList.contains("ep-lrov")!==on)fr.classList.toggle("ep-lrov",on);return}var cf=/Created time\|Name\|Type/.test(sig),ar=/Alarm type\|Severities\|Clear condition/.test(sig),al=/Created time\|Originator\|Type\|Severity\|Assignee\|Status/.test(sig)&&!!fr.querySelector("tbody td.eg-tdcb");if(!cf&&!ar&&!al)return;
  var cls=cf?"ep-lr-cf":ar?"ep-lr-ar":"ep-lr-al";if(al){if(fr.classList.contains("ep-lrows")!==on){fr.classList.toggle("ep-lrows",on);fr.classList.toggle(cls,on)}return}if(fr.classList.contains("ep-lrows")!==on){fr.classList.toggle("ep-lrows",on);fr.classList.toggle(cls,on)}if(!on)return;var r=rec()||{},rules={};try{(AL_RULES[r.kind]||[]).forEach(function(x){rules[x[0]]=x[2]})}catch(e){}
  [].forEach.call(fr.querySelectorAll("tbody tr"),function(tr){if(tr.dataset.lr||tr.children.length<4)return;tr.dataset.lr="1";
    if(cf){var n=tr.children[ths.indexOf("Name")],ty=tr.children[ths.indexOf("Type")],nm=n.textContent.trim().replace(/_\d+$/,""),t=ty.textContent.trim();ty.innerHTML=(CFDESC[nm]&&/^(Simple|Script)$/.test(t)?'<code class="ep-lr-cond" title="Expression">'+q(CFDESC[nm])+'</code>':'')+'<span class="ep-lr-ty">'+q(t)+'</span>'}
    else{var a=tr.children[ths.indexOf("Alarm type")],sv=tr.children[ths.indexOf("Severities")],cl=tr.children[ths.indexOf("Clear condition")],c=rules[a.textContent.trim()];if(c)sv.insertAdjacentHTML("afterbegin",'<code class="ep-lr-cond">'+q(c)+'</code>');var ct=cl.textContent.trim();if(ct&&!cl.querySelector(".ep-lr-cl"))cl.innerHTML='<span class="ep-lr-cl">Clears when: '+q(ct)+'</span>'}})})}catch(e){}}
epStep(logicRows);
/* Last update time in the key tables: the same quiet style as the created time in the Logic lists */
function timeQuiet(){try{$$("#egDrawer .eg-tdframe table, #epPage .eg-tdframe table, .ep-ovt table").forEach(function(tb){var hr=tb.querySelector("thead tr");if(!hr)return;var i=-1;[].forEach.call(hr.children,function(t,j){if(t.textContent.trim()==="Last update time")i=j});if(i<0)return;[].forEach.call(tb.querySelectorAll("tbody tr"),function(tr){var c=tr.children[i];if(c&&!c.classList.contains("ep-tq"))c.classList.add("ep-tq")})})}catch(e){}}
epStep(timeQuiet);

/* 22.12: Processing — Rule chain and Queue are two rows (the queue pill used to follow the rule chain pill in one row) */
function procRows(){try{$$("#egDrawer .epd-row .eph-qpill, #epPage .epd-row .eph-qpill").forEach(function(qp){var row=qp.closest(".epd-row");if(!row||row.classList.contains("eph-qrow"))return;var sm=qp.querySelector("small");if(sm)sm.remove();
  var nr=document.createElement("div");nr.className="epd-row epd-hrow eph-qrow";nr.innerHTML='<span class="epd-k">Queue</span><span class="epd-v eph-fromprof"></span>';nr.lastChild.appendChild(qp);row.parentNode.insertBefore(nr,row.nextSibling)})}catch(e){}}
epStep(procRows);
/* alarm details: a footer that holds only Close is not shown (the header has the close button) */
function aldFoot(){try{var d=document.querySelector(".ep-dlg.ep-dlg-ald");if(!d)return;var f=d.querySelector(":scope>.ep-dlg-foot");if(!f)return;var bs=f.querySelectorAll("button"),only=bs.length===1&&/^\s*Close\s*$/.test(bs[0].textContent);if(d.classList.contains("ep-ald-nofoot")!==only)d.classList.toggle("ep-ald-nofoot",only)}catch(e){}}
epStep(aldFoot);var dlgOpenAF=dlgOpen;dlgOpen=function(){var r=dlgOpenAF.apply(this,arguments);aldFoot();return r};

/* alarm details: the originator is an entity, shown as the entity pill */
function aldEnt(n){var e={},row=null;try{e=E()||{};row=(e.rows||[]).filter(function(x){return x.n===n})[0]||null}catch(x){}var as=/asset/i.test(String(S.ent||""));
  return '<a class="ep-ald-ent" role="link" tabindex="0" data-aldgo="'+q(n)+'" data-pal="'+(as?"asset":"device")+'" title="Open '+q(n)+'">'+mi(as?"domain":(row&&row.gw?"lan":"memory"))+'<span class="t">'+q(n)+'</span>'+(!as&&row?'<i class="st '+(row.st?"on":"off")+'" title="'+(row.st?"Active":"Inactive")+'"></i>':'')+'</a>'}
function aldGo(n){try{var rows=E().rows,ix=-1;rows.forEach(function(x,i){if(ix<0&&x.n===n)ix=i});dlgClose();if(ix>=0&&ix!==S.row){S.row=ix;save();show()}}catch(e){}}
window.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest(".ep-dlg [data-aldgo]");if(!a)return;ev.preventDefault();aldGo(a.getAttribute("data-aldgo"))},true);
window.addEventListener("keydown",function(ev){if(ev.key!=="Enter")return;var a=ev.target&&ev.target.matches&&ev.target.matches(".ep-dlg [data-aldgo]")?ev.target:null;if(a){ev.preventDefault();aldGo(a.getAttribute("data-aldgo"))}},true);

/* Overview › related devices: the state is a status chip, not plain text */
function ovSt(t){return /^(Active|Inactive)$/.test(t)?'<span class="eph-ovst '+(t==="Active"?"on":"off")+'">'+t+'</span>':q(t)}
/* 22.12 (evening): collapsed Processing says which is the rule chain and which is the queue; the summary of a collapsed group starts at the value column of Details */
var foldSumQ=foldSum;foldSum=function(rows){try{if(rows.some(function(r){return r.matches&&r.matches(".epd-row")&&r.querySelector(".eph-qpill")})){var parts=[];rows.forEach(function(r){if(!r.matches||!r.matches(".epd-row"))return;var k=r.querySelector(":scope>.epd-k"),kt=k&&k.firstChild?String(k.firstChild.textContent).trim():"",v=foldVal(r);if(!v)return;
  if(r.querySelector(".eph-qpill")&&!r.classList.contains("eph-qrow")){var qp=r.querySelector(".eph-qpill .t"),qv=qp?qp.textContent.replace(/^Queue/,"").trim():"",rc=r.querySelector(".eph-lkp:not(.eph-qpill) .t");parts.push("Rule chain: "+(rc?rc.textContent.trim():v));if(qv)parts.push("Queue: "+qv);return}
  parts.push((kt?kt+": ":"")+v)});return parts.join(" \u00b7 ")}}catch(e){}return foldSumQ(rows)};
var procRowsB=procRows;procRows=function(){var n=document.querySelectorAll(".eph-qrow").length;procRowsB();if(document.querySelectorAll(".eph-qrow").length!==n){try{secFold()}catch(e){}}};epStep(procRows);
function foldAlign(){try{var d=document.getElementById("egDrawer");if(!d)return;var v=[].filter.call(d.querySelectorAll(".epd-row:not(.ep-foldhid)>.epd-v"),function(x){return x.getBoundingClientRect().width>0})[0];if(!v)return;var vx=v.getBoundingClientRect().left;
  [].forEach.call(d.querySelectorAll(".eph-dsub.ep-fold>.ep-foldsum"),function(s){if(!s.textContent)return;var cur=parseFloat(s.style.marginLeft)||0,dx=vx-s.getBoundingClientRect().left;if(Math.abs(dx)>1){var m=Math.max(0,Math.round(cur+dx));if(m!==cur)s.style.marginLeft=m+"px"}})}catch(e){}}
epStep(foldAlign);
/* Check connectivity: Protocol as cards (the segmented control becomes a row of cards with a line of meaning) */
var PROTOC={HTTP:["language","Request and response. The simplest to try"],MQTT:["sync_alt","Publish and subscribe over an open session"],CoAP:["developer_board","Lightweight, over UDP, for constrained devices"]};
function protoCards(){try{$$(".ep-dlg select[data-connproto]").forEach(function(sel){var lab=sel.closest("label"),g=lab&&lab.querySelector(".k-seg");if(!g)return;var bs=g.querySelectorAll("[data-osv]");
  if(bs.length<2){if(g.classList.contains("ep-pcards"))return;g.classList.add("ep-pcards");lab.classList.add("ep-pcardl");
    [].forEach.call(bs,function(b){var v=b.getAttribute("data-osv"),c=PROTOC[v]||["settings_ethernet",""];b.innerHTML=mi(c[0])+'<b>'+q(v)+'</b><span class="d">'+q(c[1])+'</span>'});return}
  /* 23.12 (30): several protocols — the same switch as Operating system, no icons; a line under it says what the picked protocol is */
  var w=g.parentNode.classList.contains("ep-protow")?g.parentNode:null;if(!w){w=document.createElement("span");w.className="ep-protow";g.parentNode.insertBefore(w,g);w.appendChild(g);w.insertAdjacentHTML("beforeend",'<span class="ep-protocap" aria-live="polite"></span>');lab.classList.add("ep-protol")}
  var on=g.querySelector('[data-osv][aria-pressed="true"]')||g.querySelector("[data-osv].on")||null,v=on?on.getAttribute("data-osv"):sel.value,cap=w.querySelector(".ep-protocap"),t=(PROTOC[v]||["",""])[1];if(cap&&cap.textContent!==t)cap.textContent=t})}catch(e){}}
var osSegPC=osSeg;osSeg=function(){osSegPC();protoCards()};epStep(protoCards);
var dlgOpenPC=dlgOpen;dlgOpen=function(){var r=dlgOpenPC.apply(this,arguments);try{osSeg()}catch(e){}return r};
document.addEventListener("change",function(ev){if(ev.target.closest&&ev.target.closest("[data-connproto],[data-connos]"))setTimeout(function(){try{osSeg()}catch(e){}},0)});

/* 22.12: loading skeleton of the entity page — schematic and universal (not a copy of the device page): a block of label / value rows and a
   table for Overview, a toolbar and a table for the other tabs. Shown when another entity is opened (side panel and full page).
   Designer switch "Skeleton": Auto (about 0.45 s) / Hold (stays, to look at it). */
if(!S.skhold)S.skhold="auto";
pdAdd("skhold","Skeleton","Loading skeleton of the entity page: shown briefly when an entity opens, or held on screen to review it",[["auto","Auto"],["hold","Hold"]]);
function skB(w,c){return '<i class="ep-sk-b'+(c?" "+c:"")+'" style="width:'+w+'"></i>'}
function skTable(n){var W=[["46%","30%","52%"],["62%","22%","44%"],["38%","34%","58%"],["54%","26%","40%"]],h='<div class="ep-sk-tr h">'+skB("56px","s")+skB("40px","s")+skB("88px","s")+'</div>';for(var i=0;i<n;i++){var w=W[i%4];h+='<div class="ep-sk-tr">'+skB(w[0])+skB(w[1])+skB(w[2])+'</div>'}return '<div class="ep-sk-tbl">'+h+'</div>'}
function skH(kind){if(kind==="table")return '<div class="ep-sk-bar">'+skB("220px","f")+'<span class="flex-1"></span>'+skB("32px","q")+skB("32px","q")+'</div>'+skTable(8);
  var rows="";[["22%","36%"],["18%","52%"],["26%","28%"],["20%","44%"]].forEach(function(w){rows+='<div class="ep-sk-r">'+skB("16px","d")+skB(w[0])+'<span class="ep-sk-v">'+skB(w[1])+'</span></div>'});
  return '<div class="ep-sk-sec"><div class="ep-sk-h">'+skB("96px","t")+'<span class="flex-1"></span>'+skB("132px","f")+'</div>'+rows+'</div><div class="ep-sk-sec"><div class="ep-sk-h">'+skB("128px","t")+'<span class="flex-1"></span>'+skB("84px","f")+'</div>'+skTable(4)+'</div><div class="ep-sk-sec"><div class="ep-sk-h">'+skB("104px","t")+'</div>'+skTable(3)+'</div>'}
function skKind(){var t=String((S.screen==="page"?S.tab:S.gtab)||S.gtab||S.tab||"Overview");return /^(Overview|Details)?$/.test(t)?"details":"table"}
function skPut(bd){if(!bd||bd.querySelector(":scope>.ep-sk"))return;var d=document.createElement("div");d.className="ep-sk";d.setAttribute("aria-hidden","true");d.innerHTML=skH(skKind());bd.appendChild(d)}
var SKDONE=null,SKT=0;
function skEnd(){clearTimeout(SKT);SKT=0;$$(".ep-skel").forEach(function(b){b.classList.remove("ep-skel");b.removeAttribute("aria-busy");var d=b.querySelector(":scope>.ep-sk");if(d)d.remove()});var f=SKDONE;SKDONE=null;if(f){try{f()}catch(e){}}}
window.epSkelShow=function(bd,done){try{if(!bd)return;if(!bd.classList.contains("ep-skel")){bd.classList.add("ep-skel");bd.setAttribute("aria-busy","true")}skPut(bd);SKDONE=done||null;clearTimeout(SKT);SKT=0;if(S.skhold!=="hold")SKT=setTimeout(skEnd,450)}catch(e){}};
/* a re-render drops the skeleton node: put it back while loading; leaving Hold ends it */
function skKeep(){try{var bs=$$(".ep-skel");if(!bs.length)return;if(S.skhold!=="hold"&&!SKT){skEnd();return}bs.forEach(skPut)}catch(e){}}
epStep(skKeep);
/* Hold switched on: show the skeleton right away on the open entity */
var skWas=S.skhold;function skHoldWatch(){try{if(S.skhold===skWas)return;skWas=S.skhold;if(S.skhold==="hold"){var b=[].filter.call(document.querySelectorAll("#egDrawer .ep-body, #egDrawer .ep2-cbody, .eg-pagecard .ep-body, .eg-pagecard .tb-page-body"),function(x){return x.offsetParent})[0];if(b)window.epSkelShow(b)}else skEnd()}catch(e){}}
epStep(skHoldWatch);
/* 22.12: full page, Overview — the facts strip is shown at the top of the side card (a copy; the strip under the header is hidden by CSS
   while the copy is there). Other tabs have no side card, the strip stays under the header. */
function factsSide(){try{var pg=document.getElementById("epPage");if(!pg)return;var a=pg.querySelector("aside.eph-side"),top=pg.querySelector(".eph-pgfacts");if(!a||!top)return;var c=a.querySelector(":scope>.ep-fside");
  if(!c){c=document.createElement("div");c.className="eph-facts eph-fstrip eph-fhealth eph-fc ep-fside";a.insertBefore(c,a.firstChild)}if(c.innerHTML!==top.innerHTML)c.innerHTML=top.innerHTML}catch(e){}}
epStep(factsSide);
/* Check connectivity: the groups have names — Settings (protocol, operating system), Instructions (the steps), Latest telemetry */
function connTitles(){try{var d=document.querySelector(".ep-dlg.ep-dlg-conn");if(!d)return;var top=d.querySelector(".ep-dlg-body>.ep-ctop");/* 23.12 (30): no "Settings" / "Instructions" titles */
  var st=d.querySelector(".ep-dlg-body>.ep-cstep:not(.ep-cstep-tel)"),gr=d.querySelector(".ep-dlg-body>.ep-cgt-row");if(gr)gr.remove()}catch(e){}}
epStep(connTitles);var dlgOpenCT=dlgOpen;dlgOpen=function(){var r=dlgOpenCT.apply(this,arguments);connTitles();return r};
var osSegCT=osSeg;osSeg=function(){osSegCT();connTitles()};

/* alarm details: the status is a status pill (active = red wash, cleared = grey) */
function aldSt(t){var a=/^Active/.test(t),u=/Unacknowledged/.test(t);return '<span '+(a?"data-aldact":"data-aldclr")+' hidden></span>'+(u?'<span class="ep-ald-no">Not yet</span>':'<span class="ep-ald-yes">'+mi("done_all")+'Yes</span>')}
/* 23.12: choosing a device profile (inline edit) shows a short line about the picked profile — transport, whether it is the default, its description.
   Beyond the platform (there the select shows only names). */
function profInfoTxt(n){try{var p=awProfList().filter(function(r){return r.n===n})[0];if(!p)return "";var a=[];if(p.tt)a.push("Transport: "+(p.tt==="DEFAULT"?"Default (MQTT, HTTP, CoAP)":p.tt));if(p.def)a.push("Default profile");if(p.desc)a.push(p.desc);return a.join(" \u00b7 ")}catch(e){return ""}}
function profInfo(){try{$$("#egDrawer select[data-eprof], #epPage select[data-eprof]").forEach(function(sel){var v=sel.closest(".epd-v");if(!v)return;var t=profInfoTxt(sel.value),n=v.querySelector(":scope>.eph-profinfo");if(!t){if(n)n.remove();return}
  if(!n){n=document.createElement("div");n.className="eph-profinfo";v.appendChild(n);v.classList.add("eph-vprofinfo")}if(n.textContent!==t)n.textContent=t})}catch(e){}}
epStep(profInfo);document.addEventListener("change",function(ev){if(ev.target&&ev.target.matches&&ev.target.matches("select[data-eprof]"))setTimeout(profInfo,0)});
/* 23.12: an alarm that is not acknowledged has a blue "unread" dot after its type (Alarms tab and Overview) */
function alUnack(){try{$$("#egDrawer .eg-tdframe table, #epPage .eg-tdframe table, .eph-ovtf table").forEach(function(tb){var ths=[].map.call(tb.querySelectorAll("thead th"),function(t){return t.textContent.trim()}),ti=ths.indexOf("Type"),si=ths.indexOf("Status");if(ti<0||si<0||ths.indexOf("Severity")<0)return;
  [].forEach.call(tb.querySelectorAll("tbody tr"),function(tr){var t=tr.children[ti],s=tr.children[si];if(!t||!s)return;/* 23.12 (4): the unread dot is on hold; an active alarm has a red bell before its name and a red name */
    if(t.classList.contains("ep-unack")){t.classList.remove("ep-unack");t.removeAttribute("title")}var ac=/Active/.test(s.textContent);if(t.classList.contains("ep-alact")!==ac)t.classList.toggle("ep-alact",ac);var ak=/(^|\s)Acknowledged/.test(s.textContent);if(t.classList.contains("ep-alack")!==ak)t.classList.toggle("ep-alack",ak);if(tr.classList.contains("ep-alackrow")!==ak)tr.classList.toggle("ep-alackrow",ak);var un2=/Unacknowledged/.test(s.textContent);if(tr.classList.contains("ep-alunrow")!==un2)tr.classList.toggle("ep-alunrow",un2);if(t.classList.contains("ep-alun")!==un2)t.classList.toggle("ep-alun",un2);
    /* the status line of a row: "Active since <when>" or "Cleared" (the acknowledged part is shown by the name's weight and the double check) */
    var ci=ths.indexOf("Created time"),ct=ci>=0&&tr.children[ci]?tr.children[ci].textContent.trim():"",lbl=/^Active/.test(s.textContent.trim())?"Active since "+alSince(ct):"Cleared";if(s.getAttribute("data-l")!==lbl)s.setAttribute("data-l",lbl);if(!s.classList.contains("ep-stl"))s.classList.add("ep-stl")})})}catch(e){}}
epStep(alUnack);
/* 23.12: Add new device banner — a sharper, more technical picture in the platform's colours (dark teal #033633, teal #00695c, mint #8fe3d3, alarm red #D12730) */
XDEVSVG=(function(){var D="#033633",T="#00695c",M="#8fe3d3",pins="",i;
  for(i=0;i<4;i++){var o=36+i*16;pins+='<path d="M'+(14+o)+' 40v-7M'+(14+o)+' 140v7M14 '+(40+o-22)+'h-7M114 '+(40+o-22)+'h7" stroke="'+T+'" stroke-width="2" stroke-linecap="round" opacity=".55"/>'}
  var lane=function(y,lab,w){return '<path d="M121 '+y+'H296" stroke="'+T+'" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round" opacity=".7"/><circle cx="142" cy="'+y+'" r="3" fill="'+T+'"/><circle cx="268" cy="'+y+'" r="3" fill="'+T+'" opacity=".45"/><path d="M289 '+(y-5)+'l7 5-7 5" fill="none" stroke="'+T+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<rect x="'+(205-w/2)+'" y="'+(y-11)+'" width="'+w+'" height="22" rx="6" fill="#fff" stroke="rgba(0,105,92,.45)"/><text x="205" y="'+(y+4)+'" text-anchor="middle" font-family="Roboto Mono,ui-monospace,Menlo,monospace" font-size="10.5" fill="'+D+'">'+lab+'</text>'};
  return '<svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="A device sends telemetry and attributes to ThingsBoard; ThingsBoard stores the data and raises alarms"><defs><linearGradient id="xdA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+M+'" stop-opacity=".45"/><stop offset="1" stop-color="'+M+'" stop-opacity="0"/></linearGradient></defs>'+
    /* device: a chip with pins, a reading and a signal */
    pins+'<rect x="14" y="40" width="100" height="100" rx="14" fill="'+D+'"/><rect x="26" y="52" width="76" height="76" rx="8" fill="none" stroke="'+M+'" stroke-opacity=".35"/>'+
    '<text x="64" y="88" text-anchor="middle" font-family="Roboto Mono,ui-monospace,Menlo,monospace" font-size="17" font-weight="600" fill="#fff">23.1°</text><text x="64" y="104" text-anchor="middle" font-family="Roboto,sans-serif" font-size="9" fill="'+M+'">temperature</text>'+
    '<circle cx="36" cy="118" r="3" fill="'+M+'"/><rect x="45" y="116" width="22" height="4" rx="2" fill="#fff" opacity=".25"/><rect x="71" y="116" width="14" height="4" rx="2" fill="#fff" opacity=".25"/>'+
    '<path d="M98 30a12 12 0 0 1 12 12M98 22a20 20 0 0 1 20 20" fill="none" stroke="'+T+'" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="98" cy="42" r="2.5" fill="'+T+'"/>'+
    '<text x="64" y="164" text-anchor="middle" font-family="Roboto,sans-serif" font-size="11" font-weight="500" fill="rgba(0,0,0,.6)">Device</text>'+
    lane(72,"telemetry",76)+lane(110,"attributes",82)+
    /* platform: a dark panel with a chart, bars and an alarm */
    '<rect x="300" y="24" width="150" height="132" rx="14" fill="'+D+'"/><path d="M300 50h150" stroke="#fff" stroke-opacity=".1"/><circle cx="314" cy="37" r="3" fill="'+M+'"/><text x="324" y="41" font-family="Roboto,sans-serif" font-size="10.5" font-weight="600" fill="#fff">ThingsBoard</text>'+
    '<path d="M312 74h126M312 92h126M312 110h126" stroke="#fff" stroke-opacity=".07"/>'+
    '<path d="M312 106l16-10 14 6 16-20 14 8 16-16 14 6 16-12V118H312Z" fill="url(#xdA)"/><path d="M312 106l16-10 14 6 16-20 14 8 16-16 14 6 16-12" fill="none" stroke="'+M+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="438" cy="68" r="3.5" fill="'+M+'" stroke="'+D+'" stroke-width="2"/>'+
    '<rect x="312" y="128" width="8" height="16" rx="2" fill="'+M+'" opacity=".5"/><rect x="324" y="134" width="8" height="10" rx="2" fill="'+M+'" opacity=".5"/><rect x="336" y="124" width="8" height="20" rx="2" fill="'+M+'" opacity=".8"/><rect x="348" y="131" width="8" height="13" rx="2" fill="'+M+'" opacity=".5"/>'+
    '<rect x="374" y="126" width="64" height="20" rx="10" fill="#D12730"/><path d="M386 131.5a3.6 3.6 0 0 1 3.6 3.6v2.4l1.2 1.6h-9.6l1.2-1.6v-2.4a3.6 3.6 0 0 1 3.6-3.6Z" fill="#fff"/><circle cx="386" cy="141" r="1.2" fill="#fff"/><text x="396" y="140" font-family="Roboto,sans-serif" font-size="10.5" font-weight="500" fill="#fff">Alarm</text>'+
    '<text x="375" y="174" text-anchor="middle" font-family="Roboto,sans-serif" font-size="11" fill="rgba(0,0,0,.6)">stores data · raises alarms</text></svg>'})();
/* list row menu › Manage credentials opens the Device Credentials dialog for that row (the panel's own button keeps the inline edit) */
var CREDROW=null,dlgCredRow=dlgCred;dlgCred=function(r){return dlgCredRow(CREDROW||r)};
var dlgCloseCR=dlgClose;dlgClose=function(){CREDROW=null;return dlgCloseCR.apply(this,arguments)};
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep2-menu button[data-mi]");if(!b)return;var lab=(b.querySelector("span")||b).textContent.trim();if(lab!=="Manage credentials")return;
  var row=window.__epMenuFor&&window.__epMenuFor.closest&&window.__epMenuFor.closest("mat-row");if(!row)return;var r=E().rows[+row.getAttribute("data-row")];if(!r)return;ev.stopPropagation();ev.preventDefault();try{closeMenu()}catch(e){}
  CREDROW=r;try{DLG.cred=(typeof credOf==="function"&&credOf(r))||"token"}catch(e){DLG.cred="token"}dlgCredRow(r);var d=document.querySelector(".ep-dlg.ep-dlg-cred");if(d){var h=d.querySelector(".ep-dlg-head h2");if(h&&!d.querySelector(".ep-credfor"))h.insertAdjacentHTML("afterend",'<span class="ep-credfor">'+q(r.n)+'</span>')}},true);

/* 23.12: every collapsed group says what each value is ("Owner: Tenant · Groups: Office, Factories"); the labels are greyer than the values */
var foldSumL=foldSum;foldSum=function(rows){try{var parts=[],empty=/^(\u2014|-|None assigned|Not set|No)?$/;rows.forEach(function(r){if(!r.matches||!r.matches(".epd-row"))return;var k=r.querySelector(":scope>.epd-k"),kt=k&&k.firstChild?String(k.firstChild.textContent).trim():"",v=foldVal(r);
  if(r.querySelector(".eph-qpill")&&!r.classList.contains("eph-qrow")){var qp=r.querySelector(".eph-qpill .t"),qv=qp?qp.textContent.replace(/^Queue/,"").trim():"",rc=r.querySelector(".eph-lkp:not(.eph-qpill) .t");parts.push("Rule chain: "+(rc?rc.textContent.trim():v));if(qv)parts.push("Queue: "+qv);return}
  if(empty.test(v))return;parts.push((kt?kt+": ":"")+v)});if(parts.length)return parts.join(" \u00b7 ")}catch(e){}return foldSumL(rows)};
/* menus: an item that deletes is red */
function menuDanger(){try{$$(".ep2-menu button").forEach(function(b){var t=(b.querySelector("span:not(.mat-icon)")||b).textContent.replace(/^(delete_outline|delete)/,"").trim();if(/^(Delete|Remove)\b/.test(t)&&!b.classList.contains("ep-mi-danger"))b.classList.add("ep-mi-danger")})}catch(e){}}
epStep(menuDanger);try{new MutationObserver(function(){menuDanger()}).observe(document.body,{childList:true,subtree:false})}catch(e){}
window.addEventListener("click",function(){setTimeout(menuDanger,0);setTimeout(menuDanger,60)},true);

/* 23.12: Overview › Alarms lists only the alarms that still need attention — active or not acknowledged (at most 5) */
function ovAlOpen(h){try{if(!h)return h;var b=document.createElement("div");b.innerHTML=h;var ths=[].map.call(b.querySelectorAll("thead th"),function(t){return t.textContent.trim()}),si=ths.indexOf("Status");if(si<0)return h;var n=0;
  [].slice.call(b.querySelectorAll("tbody tr")).forEach(function(tr){var c=tr.children[si],t=c?c.textContent:"";if(!/^\s*Active/.test(t)||n>=5){tr.remove();return}n++});
  if(!n){var tb=b.querySelector("tbody");if(tb)tb.innerHTML='<tr class="ep-ovnone"><td colspan="'+ths.length+'">No active alarms</td></tr>'}return b.innerHTML}catch(e){return h}}
/* alarm details header as an entity header: icon plate, the alarm type as the name, "Alarm" under it; the Type row is not repeated */
function aldHead(){try{var d=document.querySelector(".ep-dlg.ep-dlg-ald");if(!d||d.querySelector(".ep-aldh-ic"))return;var h=d.querySelector(":scope>.ep-dlg-head"),t=h&&h.querySelector("h2");if(!t)return;
  var row=[].filter.call(d.querySelectorAll(".ep-ald2>.ep-ald-r"),function(r){var k=r.querySelector(".k");return k&&k.textContent.trim()==="Type"})[0];if(!row)return;var ty=row.querySelector(".v").textContent.trim();row.remove();
  t.textContent=ty;t.insertAdjacentHTML("beforeend",d.querySelector("[data-aldact]")?'<span class="ep-ald-st act"><i class="sq"></i>Active</span>':'<span class="ep-ald-st ok">'+mi("check")+'Cleared</span>');t.insertAdjacentHTML("beforebegin",'<span class="ep-aldh-ic">'+mi("notification_important")+'</span>');var w=document.createElement("div");w.className="ep-aldh-t";t.parentNode.insertBefore(w,t);w.appendChild(t);w.insertAdjacentHTML("beforeend",'<span class="s">Alarm</span>');d.setAttribute("aria-label","Alarm details: "+ty)}catch(e){}}
epStep(aldHead);var dlgOpenAH=dlgOpen;dlgOpen=function(){var r=dlgOpenAH.apply(this,arguments);aldHead();return r};

/* Check connectivity: a step's description is a description (it shared the class of the group titles); "instructions" reads as the link it is on the platform */
function connDesc(){try{$$(".ep-dlg.ep-dlg-conn .ep-ftbl .h>span:first-child").forEach(function(x){if(x.textContent.trim()==="Time")x.textContent="Last update time"});$$(".ep-dlg.ep-dlg-conn .ep-cstep>.ep-fpanel-x").forEach(function(x){if(x.classList.contains("ep-cdesc"))return;x.classList.add("ep-cdesc");x.classList.remove("ep-fpanel-x");x.innerHTML=x.innerHTML.replace(/\binstructions\b/,'<a class="ep-cdesc-a" role="link" tabindex="0" title="Opens the installation guide of the tool">instructions</a>')})}catch(e){}}
epStep(connDesc);var connTitlesD=connTitles;connTitles=function(){connTitlesD();connDesc()};var dlgOpenCD=dlgOpen;dlgOpen=function(){var r=dlgOpenCD.apply(this,arguments);connDesc();return r};var osSegCD=osSeg;osSeg=function(){osSegCD();connDesc()};
/* 23.12: the row reads "Gateway: Enabled / Disabled" (was "Is gateway: Yes / No"). The texts in the DOM stay (other code finds the row by them); the visible words come from data-l. */
function gwWords(){try{$$("#egDrawer .epd-row>.epd-k, #epPage .epd-row>.epd-k").forEach(function(k){var f=k.firstChild;if(!f)return;if(f.nodeType===3){if(f.textContent.trim()!=="Is gateway")return;var s=document.createElement("span");s.className="ep-relbl";s.setAttribute("data-l","Gateway");s.textContent=f.textContent;k.replaceChild(s,f)}
  else if(!(f.classList&&f.classList.contains("ep-relbl")))return;try{var ic=kiInDetails(k.parentElement)?(KICON["Is gateway"]||""):"";if(ic&&k.getAttribute("data-ki")!==ic)k.setAttribute("data-ki",ic)}catch(e){}var v=k.parentNode.querySelector(":scope>.epd-v");if(!v)return;[].forEach.call(v.childNodes,function(n){if(n.nodeType!==3)return;var t=n.textContent.trim();if(t!=="No"&&t!=="Yes")return;var x=document.createElement("span");x.className="ep-relbl";x.setAttribute("data-l",t==="Yes"?"Enabled":"Disabled");x.textContent=n.textContent;v.replaceChild(x,n)})})}catch(e){}}
epStep(gwWords);

/* 23.12 (4): a click on an alarm row opens its details (the checkbox, the menu button and links keep their own action) */
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest||t.closest("button,a,input,label,.eg-tdcb,.ep2-menu,[data-rowmenu]"))return;var tr=t.closest("#egDrawer tbody tr, #epPage tbody tr");if(!tr||tr.classList.contains("ep-ovnone"))return;var fr=tr.closest(".eg-tdframe");if(!fr||tblType(fr)!=="alarm")return;
  if(String(window.getSelection&&window.getSelection()||"").length)return;ev.preventDefault();ev.stopPropagation();var ths=[].map.call(fr.querySelectorAll("thead th"),function(th){return th.textContent.trim()}),sx=tr.textContent||"";GD.aldet=1;alDetailsRow(fr,tr,ths,/Unacknowledged/.test(sx),/Active/.test(sx))},true);
/* Overview: besides the connection messages, a banner about active alarms */
function alBan(){try{["#egDrawer","#epPage"].forEach(function(sc){var root=document.querySelector(sc);if(!root)return;var fr=[].filter.call(root.querySelectorAll(".eph-ovt .eph-ovtf"),function(x){return tblType(x)==="alarm"})[0],old=root.querySelector(".eph-cban-al");
  var act=[];if(fr&&tblType(fr)==="alarm"){var ths=[].map.call(fr.querySelectorAll("thead th"),function(t){return t.textContent.trim()}),g=function(tr,n){var c=tr.children[ths.indexOf(n)];return c?c.textContent.trim():""};
    [].forEach.call(fr.querySelectorAll("tbody tr"),function(tr){if(!/^Active/.test(g(tr,"Status")))return;var sc=tr.children[ths.indexOf("Severity")],ch=sc&&sc.firstElementChild;act.push({t:g(tr,"Type"),s:g(tr,"Severity"),sh:ch?ch.outerHTML:q(g(tr,"Severity")),c:g(tr,"Created time"),u:/Unacknowledged/.test(g(tr,"Status"))})})}
  if(!act.length){if(old)old.remove();return}
  var ORD=["Critical","Major","Minor","Warning","Indeterminate"],top=act.slice().sort(function(a,b){return ORD.indexOf(a.s)-ORD.indexOf(b.s)})[0],one=act.length===1;
  var h='<span class="eph-cban-ic">'+mi("notifications_active")+'</span><div class="eph-cban-t"><b>'+(one?"Active alarm: "+q(top.t):act.length+" active alarms")+'</b><div class="eph-cban-d">'+(one?top.sh+'<span>since '+q(top.c)+(top.u?" \u00b7 not acknowledged":"")+'</span>':'<span>Highest severity</span>'+top.sh+'<span>'+q(top.t)+'</span>')+'</div></div><button type="button" class="mdc-button eph-cban-go" data-gtab="Alarms"><span class="mdc-button__label">View alarms</span></button>';
  var body=sc==="#egDrawer"?root.querySelector(".epd-body"):(root.querySelector(".eph-pg")||root.querySelector(".epd-body"));if(!body)return;var bt=body.querySelector(":scope>.eph-bantop");
  if(!bt){bt=document.createElement("div");bt.className="eph-bantop";var qa=body.querySelector(":scope>.eph-qacts");if(qa)qa.insertAdjacentElement("afterend",bt);else body.insertBefore(bt,body.firstChild)}
  if(!old||old.parentNode!==bt){if(old)old.remove();old=document.createElement("div");old.className="eph-cban eph-cban-al";old.setAttribute("role","status");bt.appendChild(old)}
  if(old.getAttribute("data-h")!==h){old.setAttribute("data-h",h);old.innerHTML=h}})}catch(e){}}
epStep(alBan);

/* demo data: an offline device has its "Device inactive" alarm active for 3 days — the strip, the tab badge and the table read the same list */
var alarmsOf24D=alarmsOf24;alarmsOf24=function(r){var a=alarmsOf24D(r);try{if(S.ent==="device"&&r&&scnOf(r)===5&&!a.some(function(x){return x.n==="Device inactive"&&x.b==null})){a=a.slice();a.push({n:"Device inactive",sev:"warning",a:1-4260/1440,b:null})}}catch(e){}return a};
/* alarm details: Acknowledge / Clear sit at the bottom of the fields column; the footer is not shown */
function aldActs(){try{var d=document.querySelector(".ep-dlg.ep-dlg-ald");if(!d)return;var f=d.querySelector(":scope>.ep-dlg-foot"),col=d.querySelector(".ep-ald2");if(!f||!col)return;var bs=[].filter.call(f.querySelectorAll("button"),function(b){return /^(aldack|aldclr)$/.test(b.getAttribute("data-dlg")||"")});
  var box=col.querySelector(":scope>.ep-ald-acts");if(bs.length){if(!box){box=document.createElement("div");box.className="ep-ald-acts";col.appendChild(box)}bs.forEach(function(b){box.appendChild(b)})}
  if(!d.classList.contains("ep-ald-nofoot"))d.classList.add("ep-ald-nofoot")}catch(e){}}
epStep(aldActs);var dlgOpenAA=dlgOpen;dlgOpen=function(){var r=dlgOpenAA.apply(this,arguments);aldActs();return r};

/* 23.12 (6): Acknowledge / Clear change the alarm — from the row menu, the details and the selection bar. The change is kept for the session
   (ALOV by device | type | created time) and re-applied to the rows on every render; the strip, the tab badge and the banner follow. */
var ALOV={},ALCLR={},ALACKT={},ALDTR=null;
function alKey(tr,ths){var g=function(n){var c=tr.children[ths.indexOf(n)];return c?c.textContent.trim():""};return ((rec()||{}).n||"")+"|"+g("Type")+"|"+g("Created time")}
function alThs(fr){return [].map.call(fr.querySelectorAll("thead th"),function(t){return t.textContent.trim()})}
function alSet(trs,what){var dev=(rec()||{}).n||"";trs.forEach(function(tr){var fr=tr&&tr.closest(".eg-tdframe");if(!fr)return;var ths=alThs(fr),k=alKey(tr,ths),o=ALOV[k]=ALOV[k]||{};o[what]=1;var ty=k.split("|")[1],sc=tr.children[ths.indexOf("Status")],was=sc?(sc.getAttribute("data-st0")||sc.textContent):"";
  if(what==="clr"&&/^Active/.test(was))ALCLR[dev+"|"+ty]=1;if(what==="ack")ALACKT[dev+"|"+ty]=1});try{show()}catch(e){}alApply()}
function alApply(){try{$$("#egDrawer .eg-tdframe, #epPage .eg-tdframe").forEach(function(fr){if(tblType(fr)!=="alarm")return;var ths=alThs(fr),si=ths.indexOf("Status"),ov=fr.classList.contains("eph-ovtf");
  [].slice.call(fr.querySelectorAll("tbody tr")).forEach(function(tr){var sc=tr.children[si];if(!sc)return;var o=ALOV[alKey(tr,ths)];if(!o)return;var base=sc.getAttribute("data-st0");if(base==null){base=sc.textContent.trim();sc.setAttribute("data-st0",base)}
    var t=base;if(o.clr)t=t.replace(/^Active/,"Cleared");if(o.ack)t=t.replace(/Unacknowledged/,"Acknowledged");if(sc.textContent.trim()!==t)sc.textContent=t;if(ov&&!/^Active/.test(t))tr.remove()});
  if(ov&&!fr.querySelector("tbody tr")){var tb=fr.querySelector("tbody");if(tb)tb.innerHTML='<tr class="ep-ovnone"><td colspan="'+ths.length+'">No active alarms</td></tr>'}});alUnack();alBan()}catch(e){}}
epStep(alApply);
var alarmsOf24O=alarmsOf24;alarmsOf24=function(r){var a=alarmsOf24O(r);try{var dev=(r&&r.n)||"";a=a.map(function(x){if(x.b==null&&ALCLR[dev+"|"+x.n]){var y={};for(var k in x)y[k]=x[k];y.b=1;y.un=!ALACKT[dev+"|"+x.n];return y}return x})}catch(e){}return a};
var alDetailsRowT=alDetailsRow;alDetailsRow=function(fr,tr){ALDTR=tr;return alDetailsRowT.apply(this,arguments)};
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest)return;var b=t.closest('[data-dlg="aldack"],[data-dlg="aldclr"]');if(b&&ALDTR){var tr=ALDTR;ALDTR=null;if(tr.isConnected)alSet([tr],b.getAttribute("data-dlg")==="aldack"?"ack":"clr");return}
  var sb=t.closest("#egDrawer .ep-tdselbar button, #epPage .ep-tdselbar button");if(sb){var fr=sb.closest(".eg-tdframe"),lab=(sb.textContent||sb.title||"").replace(/^[a-z_]+(?=[A-Z])/,"").trim()||sb.title||"";if(fr&&tblType(fr)==="alarm"&&/^(Acknowledge|Clear)/.test(lab)){var trs=[].slice.call(fr.querySelectorAll("tbody tr.ep-tdchk"));if(trs.length)setTimeout(function(){alSet(trs.filter(function(x){return x.isConnected}),/^Ack/.test(lab)?"ack":"clr")},0)}}},true);
/* alarm details › Activity: a system event is a day-line style row — hairline, quiet words with the user's name in a chip, hairline (the Uplink kit's "Started from" line) */
function aldSysFmt(){try{$$(".ep-dlg.ep-dlg-ald .ep-alc-sys>.ep-alc-t").forEach(function(t){if(t.getAttribute("data-f"))return;t.setAttribute("data-f","1");var x=t.textContent,chip=function(n){return '<span class="ep-alc-chip">'+q(n.trim())+'</span>'};
  var m=/^(.*?by user )(.+?)( to user )(.+)$/.exec(x)||/^(.*?by user )(.+)$/.exec(x);if(!m)return;t.innerHTML=q(m[1].trim())+" "+chip(m[2])+(m[3]?" "+q(m[3].trim())+" "+chip(m[4]):"")})}catch(e){}}
epStep(aldSysFmt);var dlgOpenSF=dlgOpen;dlgOpen=function(){var r=dlgOpenSF.apply(this,arguments);aldSysFmt();return r};
try{new MutationObserver(function(){if(document.querySelector(".ep-dlg.ep-dlg-ald .ep-alc-sys>.ep-alc-t:not([data-f])"))aldSysFmt()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
/* 23.12 (7): Check connectivity — Latest telemetry under the instructions again; its header holds a live mark and "Generate dashboard with AI";
   a line runs under the header while the dialog waits for data; for an active device new values keep arriving. A footer left with Close alone is not shown. */
var CONNT=0;
function connTele(){try{var d=document.querySelector(".ep-dlg.ep-dlg-conn");if(!d)return;var pn=[].filter.call(d.querySelectorAll(".ep-dlg-body>.ep-fpanel"),function(x){return x.querySelector(":scope>.ep-ftbl")})[0];if(!pn)return;
  var act=!!d.querySelector(".ep-cstate:not(.off)"),hd=pn.querySelector(":scope>.ep-cth");
  if(!hd){var t=pn.querySelector(":scope>.ep-fpanel-x");if(!t)return;hd=document.createElement("div");hd.className="ep-cth";hd.innerHTML='<div class="ep-fpanel-t"><span class="ep-sn"></span><span>Check the latest telemetry</span></div><span class="flex-1"></span>';pn.insertBefore(hd,t);t.remove();pn.classList.add("ep-cstep","ep-cstep-tel")}
  var sn=hd.querySelector(".ep-sn"),nn=String(d.querySelectorAll(".ep-dlg-body>.ep-cstep:not(.ep-cstep-tel)").length+1);if(sn&&sn.textContent!==nn)sn.textContent=nn;
  var f=d.querySelector(":scope>.ep-dlg-foot"),gen=f&&f.querySelector("button.ep-dlg-pri");if(gen){var lb=gen.querySelector(".mdc-button__label");if(lb&&/Generate dashboard with AI/.test(lb.textContent))lb.textContent="Generate dashboard";else if(!lb)[].forEach.call(gen.childNodes,function(x){if(x.nodeType===3&&/Generate dashboard with AI/.test(x.textContent))x.textContent="Generate dashboard"});gen.title="Generate dashboard with AI";hd.appendChild(gen)}
  if(f){var left=[].filter.call(f.querySelectorAll("button"),function(b){return b.getBoundingClientRect().width>0||b.offsetParent}),only=!f.querySelector(".ep-awdns")&&left.length<=1;if(d.classList.contains("ep-conn-nofoot")!==only)d.classList.toggle("ep-conn-nofoot",only)}
  if(act&&!CONNT)CONNT=setInterval(connTick,3200)}catch(e){}}
function connTick(){try{var d=document.querySelector(".ep-dlg.ep-dlg-conn"),tb=d&&d.querySelector(".ep-ftbl");if(!tb||!d.querySelector(".ep-cstate:not(.off)")){clearInterval(CONNT);CONNT=0;return}
  var rows=tb.querySelectorAll(":scope>.r");if(!rows.length)return;var last=rows[rows.length-1],top=rows[0],sp=last.querySelectorAll("span");if(sp.length<3)return;
  var tm=top.querySelector("span").textContent.trim(),m=/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)$/.exec(tm),dt=m?new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]+3):new Date(),p2=function(n){return (n<10?"0":"")+n};
  var v=parseFloat(sp[2].textContent),nv=isNaN(v)?sp[2].textContent:String(Math.round((v+(Math.random()-.5)*(Math.abs(v)>50?6:.6))*10)/10);
  var r=document.createElement("div");r.className="r ep-cnew";r.innerHTML='<span>'+dt.getFullYear()+"-"+p2(dt.getMonth()+1)+"-"+p2(dt.getDate())+" "+p2(dt.getHours())+":"+p2(dt.getMinutes())+":"+p2(dt.getSeconds())+'</span><span>'+q(sp[1].textContent)+'</span><span>'+q(nv)+'</span>';
  tb.insertBefore(r,top);last.remove()}catch(e){}}
epStep(connTele);var dlgOpenTL=dlgOpen;dlgOpen=function(){var r=dlgOpenTL.apply(this,arguments);connTele();return r};var osSegTL=osSeg;osSeg=function(){osSegTL();connTele()};
/* the "Gateway inactive" message has an action that opens the gateway */
function gwBanGo(){try{$$("#egDrawer .eph-cban, #epPage .eph-cban").forEach(function(b){var t=b.querySelector(".eph-cban-t>b");if(!t||!/^Gateway inactive/.test(t.textContent)||b.querySelector(".eph-cban-go"))return;b.classList.add("eph-cban-act");b.insertAdjacentHTML("beforeend",'<button type="button" class="mdc-button eph-cban-go" data-gogw><span class="mdc-button__label">Open gateway</span></button>')})}catch(e){}}
epStep(gwBanGo);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gogw]");if(!b)return;ev.preventDefault();ev.stopPropagation();try{var rows=E().rows,ix=-1;rows.forEach(function(x,i){if(ix<0&&x.gw&&i!==S.row)ix=i});if(ix<0){dlgToast("Prototype: no gateway in this list");return}S.row=ix;save();show()}catch(e){}},true);

function alSince(ct){var m=/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)/.exec(ct||"");if(!m)return ct||"";return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2]-1]+" "+(+m[3])+", "+m[4]+":"+m[5]}
/* alarm details: icons in the action buttons */
function aldBtnIc(){try{$$(".ep-dlg.ep-dlg-ald button[data-dlg='aldack'],.ep-dlg.ep-dlg-ald button[data-dlg='aldclr']").forEach(function(b){if(b.getAttribute("data-dlg")!=="aldack"||b.querySelector(".mat-icon"))return;b.insertAdjacentHTML("afterbegin",mi("done_all"))})}catch(e){}}
epStep(aldBtnIc);var aldActsI=aldActs;aldActs=function(){aldActsI();aldBtnIc()};var dlgOpenBI=dlgOpen;dlgOpen=function(){var r=dlgOpenBI.apply(this,arguments);aldBtnIc();return r};

/* 23.12 (8): Details › State — "Check connectivity" is an action at the end of the row, shown on hover (as Enable in the Gateway row); the header keeps Manage credentials */
function stateConn(){try{$$("#egDrawer .epd-row.eph-cnrow>.epd-v, #epPage .epd-row.eph-cnrow>.epd-v").forEach(function(v){if(v.querySelector(":scope>.eph-gwbtn"))return;v.insertAdjacentHTML("beforeend",'<button type="button" class="mdc-button eph-gwbtn eph-ccbtn" data-act="Check connectivity"><span class="mdc-button__label">Check connectivity</span></button>')})}catch(e){}}
epStep(stateConn);
/* Add new device banner, simpler picture: line icons in the platform's teal, no dark panels */
XDEVSVG=(function(){var T="#00695c",W="#e0f2f1",ar=function(y,lab,w){return '<path d="M112 '+y+'H300" stroke="'+T+'" stroke-width="1.5" stroke-linecap="round" opacity=".5"/><path d="M294 '+(y-5)+'l7 5-7 5" fill="none" stroke="'+T+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><rect x="'+(206-w/2)+'" y="'+(y-12)+'" width="'+w+'" height="24" rx="12" fill="#fff" stroke="rgba(0,105,92,.35)"/><text x="206" y="'+(y+4)+'" text-anchor="middle" font-family="Roboto,sans-serif" font-size="11.5" fill="'+T+'">'+lab+'</text>'};
  return '<svg viewBox="0 0 460 170" width="460" height="170" role="img" aria-label="A device sends telemetry and attributes to ThingsBoard"><rect x="28" y="40" width="76" height="76" rx="16" fill="'+W+'"/><rect x="50" y="62" width="32" height="32" rx="6" fill="none" stroke="'+T+'" stroke-width="2"/><rect x="60" y="72" width="12" height="12" rx="2" fill="'+T+'"/><path d="M58 62v-7M66 62v-7M74 62v-7M58 101v-7M66 101v-7M74 101v-7M50 70h-7M50 78h-7M50 86h-7M89 70h-7M89 78h-7M89 86h-7" stroke="'+T+'" stroke-width="2" stroke-linecap="round"/><text x="66" y="136" text-anchor="middle" font-family="Roboto,sans-serif" font-size="12" font-weight="500" fill="rgba(0,0,0,.6)">Device</text>'+
    ar(62,"telemetry",78)+ar(94,"attributes",82)+
    '<rect x="312" y="40" width="120" height="76" rx="16" fill="'+W+'"/><path d="M332 96l16-14 12 8 16-22 14 10 12-10" fill="none" stroke="'+T+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="402" cy="68" r="3.5" fill="'+T+'"/><text x="372" y="136" text-anchor="middle" font-family="Roboto,sans-serif" font-size="12" font-weight="500" fill="rgba(0,0,0,.6)">ThingsBoard</text></svg>'})();

/* 23.12 (9): what a gateway is — a small explainer used in the "Make this device a gateway?" confirmation and in Add new device */
function gwExplainH(){var T="#033633",W="#e4eeec",L="rgba(3,54,51,.4)",dev=function(y){return '<rect x="24" y="'+y+'" width="40" height="40" rx="10" fill="'+W+'"/><rect x="36" y="'+(y+12)+'" width="16" height="16" rx="3.5" fill="none" stroke="'+T+'" stroke-width="1.8"/><rect x="41" y="'+(y+17)+'" width="6" height="6" rx="1" fill="'+T+'"/><path d="M64 '+(y+20)+'H150" stroke="'+L+'" stroke-width="1.5"/>'};
  /* 23.12 (13): the same banner as "What a device is" in Add new device — full width, same type and drawing style */
  return '<div class="ep-xban ep-xban-gw"><div class="tx"><h3 class="t">What a gateway is</h3><p class="d">A <b>gateway</b> is a device that connects <b>other devices</b> to ThingsBoard. Devices that cannot reach the platform themselves send their data to the gateway, and it passes the data on.</p><a class="lnk" href="https://thingsboard.io/docs/iot-gateway/what-is-iot-gateway/" target="_blank" rel="noopener">Learn more in the documentation'+mi("open_in_new")+'</a></div><div class="pic"><svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="Several devices send data to a gateway; the gateway passes it to ThingsBoard">'+dev(16)+dev(68)+dev(120)+
    '<path d="M150 36V140" stroke="'+L+'" stroke-width="1.5"/><path d="M150 88H186" stroke="'+L+'" stroke-width="1.5"/><text x="44" y="178" text-anchor="middle" font-family="Roboto,sans-serif" font-size="12" font-weight="500" fill="rgba(0,0,0,.6)">Devices</text>'+
    '<rect x="186" y="50" width="76" height="76" rx="16" fill="'+W+'"/><rect x="206" y="90" width="36" height="16" rx="4" fill="none" stroke="'+T+'" stroke-width="2"/><circle cx="214" cy="98" r="1.8" fill="'+T+'"/><circle cx="221" cy="98" r="1.8" fill="'+T+'"/><path d="M224 90V78" stroke="'+T+'" stroke-width="2" stroke-linecap="round"/><path d="M216 74a11 11 0 0 1 16 0M211 69a18 18 0 0 1 26 0" fill="none" stroke="'+T+'" stroke-width="2" stroke-linecap="round"/><text x="224" y="146" text-anchor="middle" font-family="Roboto,sans-serif" font-size="12" font-weight="500" fill="rgba(0,0,0,.6)">Gateway</text>'+
    '<path d="M262 88H318" stroke="'+L+'" stroke-width="1.5"/><path d="M312 83l7 5-7 5" fill="none" stroke="'+L+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<rect x="324" y="50" width="116" height="76" rx="16" fill="'+W+'"/><path d="M344 104l15-13 12 8 15-21 13 9 12-9" fill="none" stroke="'+T+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="411" cy="78" r="3.5" fill="'+T+'"/><text x="382" y="146" text-anchor="middle" font-family="Roboto,sans-serif" font-size="12" font-weight="500" fill="rgba(0,0,0,.6)">ThingsBoard</text></svg></div></div>'}
/* alarm action icons: Acknowledge = double check, Clear = a bell with a check — in the selection bar, the row menu and the details */
var BELLCK='<svg class="ep-bellck" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10.5 21.5c1 0 1.8-.8 1.8-1.8H8.7c0 1 .8 1.8 1.8 1.8zm5.4-5.4v-4.5c0-2.76-1.48-5.08-4.05-5.69V5.3c0-.75-.6-1.35-1.35-1.35s-1.35.6-1.35 1.35v.61C6.57 6.52 5.1 8.83 5.1 11.6v4.5l-1.8 1.8v.9h14.4v-.9l-1.8-1.8z"/><circle cx="17.5" cy="7" r="5.2" fill="#fff"/><path d="M14.9 7.1l1.8 1.8 3.3-3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function alIcons(){try{$$('#egDrawer .ep-tdselbar [data-alsel], #epPage .ep-tdselbar [data-alsel], .ep-dlg.ep-dlg-ald button[data-dlg="aldack"], .ep-dlg.ep-dlg-ald button[data-dlg="aldclr"], .ep2-menu button').forEach(function(b){var k=b.getAttribute("data-alsel")||b.getAttribute("data-dlg")||"",lab=(b.querySelector(".mdc-button__label")||b.querySelector("span:not(.mat-icon)")||b).textContent.replace(/^(done_all|done|clear|check)/,"").trim();
  var ack=k==="ack"||k==="aldack"||(b.closest(".ep2-menu")&&lab==="Acknowledge"),clr=k==="clear"||k==="aldclr"||(b.closest(".ep2-menu")&&lab==="Clear"&&ROWCTX&&ROWCTX.type==="alarm");if(!ack&&!clr)return;var ic=b.querySelector(".mat-icon");
  if(ack){if(ic&&ic.textContent!=="done_all")ic.textContent="done_all"}else{if(!b.querySelector(".ep-bellck")){if(ic){ic.outerHTML=BELLCK;ic=null}else b.insertAdjacentHTML("afterbegin",BELLCK)}[].forEach.call(b.querySelectorAll(".mat-icon"),function(x){x.remove()})}})}catch(e){}}
epStep(alIcons);var menuDangerI=menuDanger;menuDanger=function(){menuDangerI();alIcons()};var aldBtnIcI=aldBtnIc;aldBtnIc=function(){aldBtnIcI();alIcons()};
window.addEventListener("click",function(){setTimeout(alIcons,0);setTimeout(alIcons,80)},true);
/* collapsed groups: a grey icon before the title */
var FOLDIC={"Processing":"account_tree","Organization":"corporate_fare","Firmware & software":"system_update_alt","Mobile app":"smartphone","General details":"tune","Details":"tune"};
function foldIcons(){try{$$("#egDrawer .eph-dsub.ep-fold").forEach(function(h){var t=h.firstElementChild;if(!t||t.classList.contains("ep-foldsum"))return;var ic=FOLDIC[t.textContent.trim()]||"";if((t.getAttribute("data-gic")||"")!==ic){if(ic)t.setAttribute("data-gic",ic);else t.removeAttribute("data-gic")}})}catch(e){}}
epStep(foldIcons);
/* Relations › Tables: the line between the tables says where this device stands in the hierarchy (as a system line of Activity) */
function relLine(){try{$$("#egDrawer .eph-rtflow>.eph-rself, #epPage .eph-rtflow>.eph-rself").forEach(function(n){if(n.querySelector(".ep-rline-t"))return;var b=n.querySelector("b"),nm=b?b.textContent.trim():"";n.classList.add("ep-rline");n.insertAdjacentHTML("afterbegin",'<span class="ep-rline-t">Parents above \u00b7 <span class="ep-alc-chip ep-rline-chip">'+mi("memory")+q(nm)+'</span> is here \u00b7 children below</span>')})}catch(e){}}
epStep(relLine);

/* 23.12 (10): selection in tab tables.
   - "Selection bar" (designer): Island (default) — a floating bar at the bottom of the panel with the count and the bulk actions, the toolbar stays; Top — the bar replaces the toolbar.
   - while rows are being picked, a click anywhere on a row toggles it (there is nothing to open from these rows). */
if(!S.selbar)S.selbar="island";
pdAdd("selbar","Selection bar","Picked rows in tab tables: a floating island at the bottom with the count and bulk actions, or a bar in place of the toolbar",[["island","Island"],["top","Top"]]);
function islBar(){var b=[].filter.call(document.querySelectorAll("#egDrawer .eg-tdframe:not(.eph-ovtf)>.eg-tdhead>.ep-tdselbar, #epPage .eg-tdframe:not(.eph-ovtf)>.eg-tdhead>.ep-tdselbar"),function(b){var fr=b.closest(".eg-tdframe");return fr&&fr.offsetParent&&(fr.querySelector("tbody tr.ep-tdchk")||fr.classList.contains("ep-selm"))})[0];if(b)return b;
  /* 23.12: the entity list uses the same island */
  var l=document.querySelector('.eg-screen[data-eg="list"] .mat-mdc-table-toolbar>.ep-selbar');return l&&l.parentNode.offsetParent?l:null}
/* 23.12 (12): island layout — [N] selected · Select all | actions (Delete last) | ×. In a pick mode (widget / dashboard) only that mode's action stays, × cancels the mode.
   When the island is wider than its panel the secondary actions fold to icons. */
function islBtns(bar){var all=[].filter.call(bar.querySelectorAll("button"),function(b){return !b.classList.contains("ep-pinoff")});
  if(bar.classList.contains("ep-selm-act"))return all.filter(function(b){return b.classList.contains("ep-selm-ok")});
  var del=all.filter(function(b){return /^Delete/.test(b.title||"")}),rest=all.filter(function(b){return del.indexOf(b)<0&&!b.classList.contains("ep-selmb")});return rest.concat(del)}
function islRows(bar){var fr=bar.closest(".eg-tdframe");return fr?{tab:1,fr:fr,sel:fr.querySelectorAll("tbody tr.ep-tdchk"),all:fr.querySelectorAll("tbody tr")}:{tab:0,sel:document.querySelectorAll("#egTable mat-row.eg-rowchk"),all:document.querySelectorAll("#egTable mat-row")}}
function islTog(tr,tab){var tg=tab?(tr.querySelector("td.eg-tdcb .eg-tdbox")||tr.querySelector("td.eg-tdcb")):(tr.querySelector("mat-checkbox input")||tr.querySelector("mat-checkbox"));if(!tg)return;
  if(tab)["pointerdown","mousedown","pointerup","mouseup","click"].forEach(function(n){tg.dispatchEvent(new MouseEvent(n,{bubbles:true,cancelable:true,view:window}))});else tg.click()}
function islAll(bar,on){var R=islRows(bar);
  if(!R.tab){/* the list: through its header checkbox (one render instead of one per row) */
    var hd=document.querySelector("#egTable mat-header-row mat-checkbox input")||document.querySelector("#egTable mat-header-row mat-checkbox");if(!hd)return;
    var ok=function(){var n=document.querySelectorAll("#egTable mat-row.eg-rowchk").length;return on?n>=document.querySelectorAll("#egTable mat-row").length:n===0};
    if(ok())return;hd.click();setTimeout(function(){if(!ok()){var h2=document.querySelector("#egTable mat-header-row mat-checkbox input")||document.querySelector("#egTable mat-header-row mat-checkbox");if(h2)h2.click()}setTimeout(function(){try{selBar()}catch(e){}selIsland()},60)},60);return}
  /* tab tables: through the header checkbox as well — one pass instead of a full re-render per row */
  var hc=R.fr.querySelector("thead .eg-tdcb");if(hc){var n=R.sel.length,tot=R.all.length;if(on){if(n<tot)hc.click()}else if(n){if(n<tot)hc.click();hc.click()}return}[].forEach.call(R.all,function(tr){var is=tr.classList.contains(R.tab?"ep-tdchk":"eg-rowchk");if(is!==on)islTog(tr,R.tab)})}
function selIsland(){try{var rt=document.querySelector(".tb-root"),on=S.selbar!=="top";if(rt&&rt.classList.contains("ep-selisl")!==on)rt.classList.toggle("ep-selisl",on);var isl=document.getElementById("epSelIsl");
  var bar=on?islBar():null;
  if(!bar){if(isl)isl.remove();return}
  try{var sr=bar.parentNode.querySelector(":scope>.eg-search");if(sr&&getComputedStyle(sr).display==="none")sr.style.setProperty("display","flex","important")}catch(e){}
  var isList=!bar.classList.contains("ep-tdselbar"),host=bar.closest("#egDrawer")||bar.closest("#epPage")||bar.parentNode,r=host.getBoundingClientRect(),t=bar.querySelector(".ep-selt"),btns=islBtns(bar),mode=bar.classList.contains("ep-selm-act");
  var sig=(t?t.textContent:"")+"|"+btns.map(function(b){return (b.title||"")+b.textContent+(b.disabled?"!":"")}).join("|");
  if(!isl){isl=document.createElement("div");isl.id="epSelIsl";isl.className="ep-selisland";isl.setAttribute("role","toolbar");isl.setAttribute("aria-label","Selected rows");(document.querySelector(".tb-root")||document.body).appendChild(isl)}
  if(isl.getAttribute("data-sig")!==sig){isl.setAttribute("data-sig",sig);isl.classList.toggle("ep-isl-list",isList);isl.classList.remove("cmp");var tx=t?t.textContent.trim():"",mm=/^(\d+)\s+(.*)$/.exec(tx),R=islRows(bar),full=R.all.length&&R.sel.length>=R.all.length;
    isl.innerHTML=(mm?'<span class="n">'+mm[1]+'</span><span class="t">'+q(mode?mm[2]:"selected")+'</span>':'<span class="t">'+q(tx)+'</span>')+(full?'':'<button type="button" class="ep-isl-all" data-islx="all">'+mi("select_all")+'<span class="mdc-button__label">Select all</span></button>')+
      (btns.length?'<i class="sep" aria-hidden="true"></i>':'')+btns.map(function(b,i){var c=b.cloneNode(true);c.setAttribute("data-isl",i);c.removeAttribute("id");if(/^Delete/.test(c.title||"")&&!isList&&!c.querySelector(".mdc-button__label"))c.insertAdjacentHTML("beforeend",'<span class="mdc-button__label">Delete</span>');return c.outerHTML}).join("")+
      '<i class="sep" aria-hidden="true"></i><button type="button" class="ep-isl-x" data-islx="x" title="'+(mode?"Cancel":"Clear selection")+'" aria-label="'+(mode?"Cancel":"Clear selection")+'">'+mi("close")+'</button>'}
  var mw=Math.max(240,Math.round(r.width)-24)+"px";if(isl.style.maxWidth!==mw)isl.style.maxWidth=mw;
  if(!isl.classList.contains("cmp")&&isl.scrollWidth>isl.clientWidth+1)isl.classList.add("cmp");
  var x=Math.round(r.left+r.width/2)+"px";if(isl.style.left!==x)isl.style.left=x}catch(e){}}
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("#epSelIsl [data-isl],#epSelIsl [data-islx]");if(!b)return;ev.preventDefault();ev.stopPropagation();var bar=islBar();if(!bar)return;
  var xk=b.getAttribute("data-islx");if(xk){if(xk==="all")islAll(bar,true);else{var cx=bar.querySelector('[data-selm="cancel"]');if(bar.classList.contains("ep-selm-act")&&cx)cx.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window}));else islAll(bar,false)}setTimeout(selIsland,0);setTimeout(selIsland,150);return}
  var real=islBtns(bar)[+b.getAttribute("data-isl")];if(real)real.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window}));setTimeout(selIsland,0);setTimeout(selIsland,120)},true);
window.addEventListener("click",function(){setTimeout(selIsland,0);setTimeout(selIsland,150)},true);
epStep(selIsland);addEventListener("resize",function(){setTimeout(selIsland,0)});
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest||t.closest("button,a,input,label,select,textarea,.eg-tdcb,.ep2-menu,[data-rowmenu],[data-menu]"))return;var tr=t.closest("#egDrawer tbody tr, #epPage tbody tr");if(!tr)return;var fr=tr.closest(".eg-tdframe");if(!fr||fr.classList.contains("eph-ovtf")||fr.classList.contains("ep-nosel"))return;
  var picking=!!fr.querySelector("tbody tr.ep-tdchk")||(typeof SELM!=="undefined"&&!!SELM);if(!picking)return;var cb=tr.querySelector("td.eg-tdcb");if(!cb)return;ev.preventDefault();ev.stopPropagation();var tg=cb.querySelector(".eg-tdbox")||cb;
  ["pointerdown","mousedown","pointerup","mouseup","click"].forEach(function(n){tg.dispatchEvent(new MouseEvent(n,{bubbles:true,cancelable:true,view:window}))})},true);
/* sticky table toolbar: a shadow while rows are under it */
function stuckShadow(){try{$$("#egDrawer .eg-tdframe>.eg-tdhead, #epPage .eg-tdframe>.eg-tdhead").forEach(function(h){var t=h.parentNode.querySelector(":scope>.eg-tdtbl");if(!t)return;var on=t.getBoundingClientRect().top<h.getBoundingClientRect().bottom-1;if(h.classList.contains("ep-stuck")!==on)h.classList.toggle("ep-stuck",on)})}catch(e){}}
document.addEventListener("scroll",function(){stuckShadow()},true);epStep(stuckShadow);


/* ===== 23.12 review (14): one table is picked from at a time. Starting to pick in another table (the list, or a tab table) drops the
   selection of the previous one — before, the click in the other table was simply ignored. ===== */
function lstClear(){try{var any=0;$$("#egTable mat-row.eg-rowchk, #egTable mat-header-row").forEach(function(r){r.classList.remove("eg-rowchk");[].forEach.call(r.querySelectorAll(".mdc-checkbox"),function(c){c.classList.remove("checked");var i=c.querySelector("input");if(i){i.checked=false;i.indeterminate=false}});any=1});if(any){try{selBar()}catch(e){}try{selSync()}catch(e){}}}catch(e){}}
function tabClear(){try{$$(":is(#egDrawer,#epPage) .eg-tdframe").forEach(function(fr){var cx=fr.querySelector('.ep-tdselbar [data-selm="cancel"]');if(fr.classList.contains("ep-selm")&&cx){cx.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window}));return}
    var rows=fr.querySelectorAll("tbody tr.ep-tdchk"),tot=fr.querySelectorAll("tbody tr").length,hc=fr.querySelector("thead .eg-tdcb");if(!rows.length)return;
    if(hc){if(rows.length<tot)hc.click();hc.click()}
    [].forEach.call(fr.querySelectorAll("tbody tr.ep-tdchk"),function(r){r.classList.remove("ep-tdchk");var b=r.querySelector(".eg-tdbox");if(b)b.classList.remove("on")});try{tdSel(fr)}catch(e){}});try{selSync()}catch(e){}}catch(e){}}
window.addEventListener("click",function(ev){var t=ev.target;if(!t.closest||t.closest("#epSelIsl"))return;var root=document.querySelector(".tb-root");if(!root)return;
  if(t.closest("#egTable mat-checkbox,#egTable .mat-column-select")){if(document.querySelector(":is(#egDrawer,#epPage) .eg-tdtbl tbody tr.ep-tdchk, :is(#egDrawer,#epPage) .eg-tdframe.ep-selm")){tabClear();root.classList.remove("ep-dsel")}return}
  if(document.querySelector("#egTable mat-row.eg-rowchk")&&t.closest(":is(#egDrawer,#epPage) .eg-tdframe :is(.eg-tdcb,.eg-tdhead button)")){lstClear();root.classList.remove("ep-lsel")}},true);


/* 23.12 (15): once the New widget dialog is open the rows picked for it are released (the keys live in the dialog from then on) */
function nwRelease(){try{var d=GD.nw;if(!d||d.__rel||!document.querySelector(".ep-dlg.ep-dlg-nw"))return;d.__rel=1;
  $$(":is(#egDrawer,#epPage) .eg-tdframe").forEach(function(fr){var rows=fr.querySelectorAll("tbody tr.ep-tdchk");if(!rows.length&&!fr.classList.contains("ep-selm"))return;
    [].forEach.call(rows,function(r){r.classList.remove("ep-tdchk");var b=r.querySelector(".eg-tdbox");if(b)b.classList.remove("on")});
    try{if(typeof SELM!=="undefined")SELM=null}catch(e){}fr.classList.remove("ep-selm");var bar=fr.querySelector(".ep-tdselbar");if(bar)bar.classList.remove("ep-selm-act");try{tdSel(fr)}catch(e){}});
  try{selSync()}catch(e){}selIsland()}catch(e){}}
epStep(nwRelease);


/* ===== 23.12 review (16): A/B "Groups place" — the collapsed groups (Organization, Processing, Firmware & software) right under Details
   instead of at the bottom of Overview; Organization goes first there. */
if(!S.grposDef){S.grpos="top";S.grposDef=1;try{save()}catch(e){}}
pdAdd("grpos","Groups place","Organization / Processing / Firmware groups: right under Details, or at the bottom of Overview",[["top","Under Details"],["bottom","Bottom"]]);
function grpPlace(){try{var rt=document.querySelector(".tb-root"),top=S.grpos==="top";if(rt&&rt.classList.contains("ep-grptop")!==top)rt.classList.toggle("ep-grptop",top);
  $$("#egDrawer .eph-dsecs2>.epd-sec, #epPage .eph-dsecs2>.epd-sec").forEach(function(box){var txt=function(h){return ((h.querySelector("span")||h).textContent||"").trim()},folds=[].filter.call(box.children,function(x){return x.classList.contains("eph-dsub")});
    var org=folds.filter(function(f){return /^Organization/.test(txt(f))})[0],pr=folds.filter(function(f){return /^Processing/.test(txt(f))})[0],fw=folds.filter(function(f){return /^Firmware/.test(txt(f))})[0];if(!org||!pr)return;
    var grp=[org],n=org.nextElementSibling;while(n&&!n.classList.contains("eph-dsub")&&!n.classList.contains("epd-sech")){grp.push(n);n=n.nextElementSibling}
    var orgFirst=folds.indexOf(org)<folds.indexOf(pr);
    if(top&&!orgFirst)grp.forEach(function(x){box.insertBefore(x,pr)});
    else if(!top&&orgFirst)grp.forEach(function(x){if(fw)box.insertBefore(x,fw);else box.appendChild(x)})})}catch(e){}}
epStep(grpPlace);


/* ===== 23.12 review (17) ===== */
/* telemetry tables: the value column is "Latest value". The header text itself stays "Value" (code finds the column by it); the label is drawn from data-l. */
function telValHead(){try{$$("#egDrawer .eg-tdframe, #epPage .eg-tdframe").forEach(function(fr){var tel=!!fr.querySelector('.eg-tdhead button[title="Add telemetry"]');if(!tel){var s=fr.closest(".eph-ovts"),t=s&&s.querySelector(".eph-axttl");tel=!!t&&/Telemetry$/.test(t.textContent.trim())}
  [].forEach.call(fr.querySelectorAll("thead th"),function(th){if(th.textContent.trim()!=="Value")return;if(tel){if(th.getAttribute("data-l")!=="Latest value")th.setAttribute("data-l","Latest value")}else if(th.hasAttribute("data-l"))th.removeAttribute("data-l")})})}catch(e){}}
epStep(telValHead);
/* attribute rows get the same quick "Create widget" action as telemetry rows (it runs the row menu's Create widget) */
function attrWidgetBtn(){try{$$(':is(#egDrawer,#epPage) td.eg-tdact>button[data-menu][data-kind="a"]').forEach(function(m){var td=m.parentNode;if(td.querySelector(".eph-kwa")||td.querySelector("[data-kchart]"))return;
  m.insertAdjacentHTML("beforebegin",'<button type="button" class="mdc-icon-button mat-mdc-icon-button eph-ic eph-kchart eph-kwa" data-kwa="1" title="Create widget" aria-label="Create widget">'+mi("show_chart")+'</button>')})}catch(e){}}
epStep(attrWidgetBtn);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-kwa]");if(!b)return;ev.preventDefault();ev.stopPropagation();var m=b.parentNode.querySelector("button[data-menu]");if(!m)return;m.click();
  setTimeout(function(){var it=[].filter.call(document.querySelectorAll(".ep2-menu button"),function(x){return /Create widget$/.test(x.textContent.trim())})[0];if(it)it.click();else try{closeMenu()}catch(e){}},0)},true);


/* ===== 23.12 review (20): A/B "Groups reveal" — Organization, Processing and Firmware & software sit behind one "Show more";
   opened, the groups are shown expanded (no second click per group). The other value keeps the collapsed rows with summaries. */
if(!S.gmoreDef){S.gmore="more";S.gmoreDef=1;try{save()}catch(e){}}
pdAdd("gmore","Groups reveal","Organization / Processing / Firmware: behind one Show more (opened expanded), or as collapsed rows with a summary",[["more","Show more"],["rows","Collapsed rows"]]);
var GMO=0;
function gMore(){try{var on=S.gmore==="more",want=on?"open":"fold";if(S.gmoreApplied!==S.gmore){S.gmoreApplied=S.gmore;if(S.dfold!==want){S.dfold=want;try{save()}catch(e){}try{show()}catch(e){}return}try{save()}catch(e){}}
  $$("#egDrawer .ep-body>.eph-dsecs2").forEach(function(box){var btn=box.previousElementSibling;if(btn&&!btn.classList.contains("ep-gmore"))btn=null;
    if(!on){if(btn)btn.remove();if(box.classList.contains("ep-gmhid"))box.classList.remove("ep-gmhid");return}
    /* 23.12 (31): with nothing on Overview under the groups (no alarms, nothing pinned) the groups are simply shown open, without the Show button */
    var body=box.parentNode,none=![].some.call(body.querySelectorAll(".eph-ovt .eph-ovts"),function(s){return s.offsetParent!==null});
    if(none){if(btn)btn.remove();if(box.classList.contains("ep-gmhid"))box.classList.remove("ep-gmhid");return}
    if(!btn){box.insertAdjacentHTML("beforebegin",'<button type="button" class="ep-gmore" data-gmore="1" aria-expanded="false"><span class="t"></span>'+mi("expand_more")+'</button>');btn=box.previousElementSibling}
    var nm=[].map.call(box.querySelectorAll(".eph-dsub"),function(h){return ((h.querySelector("span")||h).textContent||"").trim()}).filter(function(x){return x}),list=nm.length>1?nm.slice(0,-1).join(", ")+" and "+nm[nm.length-1]:nm.join("");
    var t=btn.querySelector(".t"),lab=(GMO?"Hide ":"Show ")+(list||"more");if(t.textContent!==lab)t.textContent=lab;if(btn.getAttribute("aria-expanded")!==String(!!GMO))btn.setAttribute("aria-expanded",String(!!GMO));
    if(btn.classList.contains("open")!==!!GMO)btn.classList.toggle("open",!!GMO);if(box.classList.contains("ep-gmhid")===!!GMO)box.classList.toggle("ep-gmhid",!GMO)})}catch(e){}}
epStep(gMore);
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gmore]");if(!b)return;ev.preventDefault();ev.stopPropagation();GMO=GMO?0:1;gMore()},true);


/* ===== 23.12 review (23): changing the assignee in alarm details writes the platform's system line into Activity
   (locale en_US alarm.activity: "Alarm was assigned by user … to user …", "Alarm was unassigned by user …"). */
window.addEventListener("change",function(ev){var t=ev.target;if(!t.matches||!t.matches(".ep-dlg-ald [data-aldas]"))return;var d=ALDC[ALDK];if(!d||(d.as||"")===t.value)return;
  d.cm.push({sys:1,t:"Just now",m:t.value?"Alarm was assigned by user Tenant Admin to user "+t.value:"Alarm was unassigned by user Tenant Admin"});
  setTimeout(function(){var l=document.querySelector(".ep-dlg-ald .ep-alc-list");if(l){l.innerHTML=aldListH();l.scrollTop=d.asc?l.scrollHeight:0}try{aldSysFmt()}catch(e){}},0)},true);


/* ===== 23.12 review (25): A/B "Messages" — the Overview messages (no messages, rate limit, active alarm): plain with dark coloured text, or on a coloured plate */
if(!S.banclr)S.banclr="plain";
pdAdd("banclr","Messages","Overview messages: plain with dark coloured text, or on a coloured plate",[["plain","Plain"],["color","Coloured"]]);
function banClr(){try{var rt=document.querySelector(".tb-root"),on=S.banclr!=="color";if(rt&&rt.classList.contains("ep-banplain")!==on)rt.classList.toggle("ep-banplain",on)}catch(e){}}
epStep(banClr);


/* ===== 23.12 review (27): rows that open nothing (attributes, telemetry, events, audit logs) have no hover ground.
   While rows are being picked the hover stays — there a click on the row selects it. */
function noHover(){try{$$("#egDrawer .eg-tdframe, #epPage .eg-tdframe").forEach(function(fr){var ty="";try{ty=tblType(fr)||""}catch(e){}var key=[].some.call(fr.querySelectorAll("thead th"),function(t){return t.textContent.trim()==="Key"}),on=key||ty==="event"||ty==="audit";
  if(fr.classList.contains("ep-nohov")!==on)fr.classList.toggle("ep-nohov",on)})}catch(e){}}
epStep(noHover);


/* 23.12 (29): defaults as asked — Messages: Coloured, Section dividers: No lines */
if(!S.def2912){S.banclr="color";S.sdiv="clean";S.def2912=1;try{save()}catch(e){}try{sdivApply();banClr()}catch(e){}}


/* 23.12 (32): Check connectivity — the device state stands by "Check the latest telemetry" (step 3), not in the dialog header */
function connStMove(){try{var d=document.querySelector(".ep-dlg.ep-dlg-conn");if(!d)return;var t=d.querySelector(".ep-cstep-tel .ep-fpanel-t");if(!t)return;var hs=d.querySelectorAll(".ep-dlg-head .ep-cstate"),cur=t.querySelector(".ep-cstate");
  if(hs.length){var h=hs[hs.length-1];if(cur){if(cur.textContent!==h.textContent||cur.className!==h.className.replace(" ep-cstate-h","")+" ep-cstate-s"){cur.textContent=h.textContent;cur.className=h.className.replace(" ep-cstate-h","")+" ep-cstate-s"}}else{var n=h.cloneNode(true);n.classList.remove("ep-cstate-h");n.classList.add("ep-cstate-s");t.appendChild(n)}}}catch(e){}}
epStep(connStMove);


/* ===== 23.12 review (34): new illustrations for the explainer banners ===== */
/* Illustrations for the explainer banners (device, gateway): soft gradient fills, round shapes, thick round lines.
   Palette: dark green #033633, green #4fbf7f, white for the soft circles and small light details. */
var ILDK="#033633",ILGR="#4fbf7f",ILBG="#ffffff" /* 24.12: the soft circles and small light details are white, not beige */,ILCAP='font-family="Roboto,sans-serif" font-size="12" font-weight="500" fill="rgba(0,0,0,.6)" text-anchor="middle"';
function illDefs(p){return '<defs>'+
 '<linearGradient id="'+p+'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+ILGR+'"/><stop offset="1" stop-color="'+ILGR+'" stop-opacity=".12"/></linearGradient>'+
 '<linearGradient id="'+p+'gs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fca8b"/><stop offset="1" stop-color="#198038"/></linearGradient>'+
 '<linearGradient id="'+p+'d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c5148"/><stop offset="1" stop-color="'+ILDK+'"/></linearGradient>'+
 '<linearGradient id="'+p+'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+ILBG+'"/><stop offset="1" stop-color="'+ILBG+'" stop-opacity=".1"/></linearGradient>'+
 '<linearGradient id="'+p+'t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c5148" stop-opacity=".55"/><stop offset="1" stop-color="#0c5148" stop-opacity="0"/></linearGradient>'+
 '</defs>'}
var ILL_DEV='<svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="A device sends telemetry and attributes to ThingsBoard">'+illDefs("ed")+
 /* soft shapes behind */
 '<circle cx="108" cy="98" r="76" fill="url(#edb)"/>'+
 '<rect x="338" y="8" width="96" height="168" rx="26" fill="url(#edg)" opacity=".7"/>'+
 '<rect x="20" y="20" width="34" height="34" rx="11" fill="url(#edg)" transform="rotate(-14 37 37)"/>'+
 '<rect x="246" y="140" width="26" height="26" rx="9" fill="url(#edt)" transform="rotate(12 259 153)"/>'+
 /* the flows */
 '<path d="M150 80H306M150 116H306" fill="none" stroke="'+ILGR+'" stroke-width="5" stroke-linecap="round"/>'+
 '<circle cx="192" cy="80" r="6" fill="'+ILDK+'"/><circle cx="228" cy="80" r="6" fill="'+ILDK+'"/><circle cx="264" cy="80" r="6" fill="'+ILDK+'"/>'+
 '<circle cx="210" cy="116" r="6" fill="'+ILDK+'"/><circle cx="246" cy="116" r="6" fill="'+ILDK+'"/><circle cx="282" cy="116" r="6" fill="'+ILDK+'"/>'+
 /* the device */
 '<path d="M90 52V39M126 52V39M90 157V144M126 157V144M62 80H49M62 116H49" fill="none" stroke="'+ILGR+'" stroke-width="8" stroke-linecap="round"/>'+   /* 24.12: the pins are green, as the lines that leave the device */
 '<rect x="62" y="52" width="92" height="92" rx="26" fill="#a3d9b6"/>'+   /* 24.12: as the devices in the gateway picture — pale green tile, dark core */
 '<rect x="86" y="76" width="44" height="44" rx="13" fill="url(#edd)"/>'+   /* 24.12: no dot in the core */
 /* the platform */
 '<rect x="306" y="46" width="118" height="104" rx="24" fill="url(#edd)"/>'+
 '<circle cx="326" cy="65" r="3.5" fill="'+ILBG+'" opacity=".55"/><circle cx="338" cy="65" r="3.5" fill="'+ILBG+'" opacity=".55"/><circle cx="350" cy="65" r="3.5" fill="'+ILBG+'" opacity=".55"/>'+
 '<path d="M326 124l19-18 15 9 20-28 16 12" fill="none" stroke="'+ILGR+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="398" cy="98" r="7" fill="'+ILBG+'"/>'+
 '<rect x="386" y="118" width="56" height="46" rx="14" fill="url(#edb)" opacity=".95"/>'+
 '<text x="108" y="180" '+ILCAP+'>Device</text><text x="365" y="180" '+ILCAP+'>ThingsBoard</text></svg>';
function devTile(y){return '<rect x="22" y="'+y+'" width="42" height="42" rx="13" fill="#a3d9b6"/><rect x="35" y="'+(y+13)+'" width="16" height="16" rx="5" fill="'+ILDK+'"/>'}
var ILL_GW='<svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="Several devices send data to a gateway; the gateway passes it to ThingsBoard">'+illDefs("eg")+
 '<circle cx="228" cy="88" r="74" fill="url(#egb)"/>'+
 '<rect x="350" y="4" width="92" height="160" rx="26" fill="url(#egg)" opacity=".7"/>'+
 '<rect x="96" y="6" width="26" height="26" rx="9" fill="url(#egt)" transform="rotate(14 109 19)"/>'+
 /* devices → gateway */
 '<path d="M64 35C128 35 124 88 182 88M64 88H182M64 141C128 141 124 88 182 88" fill="none" stroke="'+ILGR+'" stroke-width="5" stroke-linecap="round"/>'+
 devTile(14)+devTile(67)+devTile(120)+
 /* gateway */
 '<rect x="182" y="42" width="92" height="92" rx="26" fill="url(#egd)"/>'+
 '<rect x="202" y="94" width="52" height="22" rx="9" fill="url(#eggs)"/><circle cx="216" cy="105" r="3.2" fill="'+ILDK+'"/><circle cx="227" cy="105" r="3.2" fill="'+ILDK+'"/>'+
 '<path d="M228 94V80" stroke="'+ILBG+'" stroke-width="4.5" stroke-linecap="round"/><path d="M216 73a17 17 0 0 1 24 0M207 64a30 30 0 0 1 42 0" fill="none" stroke="'+ILBG+'" stroke-width="4.5" stroke-linecap="round"/>'+
 /* gateway → platform */
 '<path d="M274 88H330" stroke="'+ILDK+'" stroke-width="5" stroke-linecap="round"/><path d="M322 78l10 10-10 10" fill="none" stroke="'+ILDK+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+
 '<rect x="340" y="42" width="104" height="92" rx="24" fill="url(#egd)"/>'+
 '<circle cx="358" cy="60" r="3.5" fill="'+ILBG+'" opacity=".55"/><circle cx="370" cy="60" r="3.5" fill="'+ILBG+'" opacity=".55"/>'+
 '<path d="M358 112l16-15 13 8 17-24 14 10" fill="none" stroke="'+ILGR+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="420" cy="90" r="6.5" fill="'+ILBG+'"/>'+
 '<text x="43" y="182" '+ILCAP+'>Devices</text><text x="228" y="154" '+ILCAP+'>Gateway</text><text x="392" y="154" '+ILCAP+'>ThingsBoard</text></svg>';


/* ===== 24.12: a second look for the same two pictures (A/B "Illustrations"): a schema of thick lines, dashed links and dots —
   a dot with a soft halo is a node, a ring is an endpoint, small green dots are the data on its way. One dark green, one green. ===== */
var ILLS='fill="none" stroke="'+ILDK+'" stroke-width="4" stroke-linecap="round"';
function illNode(x,y,h,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+h+'" fill="'+ILGR+'" fill-opacity=".22"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ILDK+'"/>'}
function illHub(x,y){return '<circle cx="'+x+'" cy="'+y+'" r="36" fill="'+ILGR+'" fill-opacity=".22"/><circle cx="'+x+'" cy="'+y+'" r="21" '+ILLS+' stroke-opacity=".85"/><circle cx="'+x+'" cy="'+y+'" r="9" fill="'+ILDK+'"/>'}
function illRing(x,y){return '<circle cx="'+x+'" cy="'+y+'" r="11" fill="#fff" stroke="'+ILDK+'" stroke-width="4" stroke-opacity=".85"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+ILDK+'"/>'}
function illDot(x,y){return '<circle cx="'+x+'" cy="'+y+'" r="6.5" fill="'+ILGR+'"/>'}
var ILL_DEV_L='<svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="A device sends telemetry and attributes to ThingsBoard">'+
 '<circle cx="420" cy="-6" r="120" '+ILLS+' stroke-opacity=".16"/><circle cx="-14" cy="112" r="66" '+ILLS+' stroke-opacity=".16"/>'+
 '<path d="M14 158H446" '+ILLS+' stroke-opacity=".32" stroke-dasharray="8 12"/>'+
 '<path d="M96 84V60Q96 38 118 38H342Q364 38 364 60V84" '+ILLS+' stroke-opacity=".85"/>'+
 '<path d="M96 84V108Q96 130 118 130H342Q364 130 364 108V84" '+ILLS+' stroke-opacity=".55" stroke-dasharray="8 12"/>'+
 illDot(170,38)+illDot(230,38)+illDot(290,38)+illDot(200,130)+illDot(260,130)+
 illNode(96,84,30,13)+illHub(364,84)+
 '<text x="96" y="182" '+ILCAP+'>Device</text><text x="364" y="182" '+ILCAP+'>ThingsBoard</text></svg>';
var ILL_GW_L='<svg viewBox="0 0 460 190" width="460" height="190" role="img" aria-label="Several devices send data to a gateway; the gateway passes it to ThingsBoard">'+
 '<circle cx="386" cy="84" r="68" '+ILLS+' stroke-opacity=".16"/><circle cx="150" cy="-46" r="80" '+ILLS+' stroke-opacity=".16"/>'+
 '<path d="M14 158H446" '+ILLS+' stroke-opacity=".32" stroke-dasharray="8 12"/>'+
 '<path d="M56 30H110Q134 30 134 54V60Q134 84 158 84H184M56 84H184M56 138H110Q134 138 134 114V108Q134 84 158 84" '+ILLS+' stroke-opacity=".85"/>'+
 '<path d="M246 84H346" '+ILLS+' stroke-opacity=".55" stroke-dasharray="8 12"/>'+
 illDot(280,84)+illDot(314,84)+
 illRing(44,30)+illRing(44,84)+illRing(44,138)+
 illNode(214,84,32,14)+illHub(386,84)+
 '<text x="44" y="182" '+ILCAP+'>Devices</text><text x="214" y="182" '+ILCAP+'>Gateway</text><text x="386" y="182" '+ILCAP+'>ThingsBoard</text></svg>';
if(!S.illv)S.illv="fill";
pdAdd("illv","Illustrations","Pictures in the device and gateway explainers: filled shapes, or a schema of lines and dots",[["fill","Filled"],["line","Lines and dots"]]);
function illPick(w){var l=S.illv==="line";return w==="gw"?(l?ILL_GW_L:ILL_GW):(l?ILL_DEV_L:ILL_DEV)}
XDEVSVG=ILL_DEV;
var xdevHIll=xdevH;xdevH=function(){XDEVSVG=illPick("dev");return xdevHIll.apply(this,arguments)};
var gwExplainHIll=gwExplainH;gwExplainH=function(){return gwExplainHIll().replace(/<svg[\s\S]*<\/svg>/,illPick("gw"))};


/* 23.12 (35): Add new device — Device profile and Gateway labels carry the icons these fields have in Details */
function awLabIc(){try{var d=document.querySelector(".ep-dlg.ep-aw.ep-aw-dev");if(!d)return;[].forEach.call(d.querySelectorAll(".ep-aw-body .l"),function(l){if(l.querySelector(".ep-awlic"))return;var t=l.textContent.trim();
  if(/^Device profile/.test(t))l.insertAdjacentHTML("afterbegin",'<i class="ep-awlic ep-awlic-d" aria-hidden="true">D</i>');else if(t==="Gateway")l.insertAdjacentHTML("afterbegin",'<i class="ep-awlic" aria-hidden="true">'+mi("lan")+'</i>')})}catch(e){}}
epStep(awLabIc);var awRenderLI=awRender;awRender=function(){var r=awRenderLI.apply(this,arguments);awLabIc();return r};


/* 23.12 (39): Check connectivity — the lines between the step numbers are measured, so each starts and ends at the same distance from its circles */
function connLines(){try{var d=document.querySelector(".ep-dlg.ep-dlg-conn");if(!d)return;var st=[].slice.call(d.querySelectorAll(".ep-dlg-body>.ep-cstep"));
  st.forEach(function(s,i){var a=s.querySelector(".ep-sn"),nx=st[i+1],b=nx&&nx.querySelector(".ep-sn");if(!a||!b){if(s.hasAttribute("data-ln"))s.removeAttribute("data-ln");return}
    var sr=s.getBoundingClientRect(),ar=a.getBoundingClientRect(),br=b.getBoundingClientRect(),v=[Math.round(ar.left+ar.width/2-sr.left)-0.5,Math.round(ar.bottom-sr.top)+6,Math.max(0,Math.round(br.top-ar.bottom)-12)].join("|");
    if(s.getAttribute("data-ln")===v)return;s.setAttribute("data-ln",v);var p=v.split("|");s.style.setProperty("--lx",p[0]+"px");s.style.setProperty("--lt",p[1]+"px");s.style.setProperty("--lh",p[2]+"px")})}catch(e){}}
epStep(connLines);window.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest(".ep-dlg-conn"))setTimeout(connLines,60)},true);


/* ===== 23.12 (42): is this the newest build? An open page asks the server for version.json (written by tools/build.py next to
   index.html) — on load, when the tab comes back, and every few minutes. Only when the published build differs from the one on the
   screen does the page offer a reload. Works where the prototype is served over http(s); from a file or a preview nothing is asked. ===== */
(function(){try{if(!/^https?:$/.test(location.protocol))return;var busy=0,shown=0;
  var bar=function(){if(shown||document.getElementById("epNewVer"))return;shown=1;var b=document.createElement("div");b.id="epNewVer";b.setAttribute("role","status");
    b.innerHTML=mi("update")+'<span><b>A newer version of the prototype is available.</b> You are looking at an older build.</span><button type="button" data-newver="reload">Reload</button><button type="button" data-newver="later">Later</button>';document.body.appendChild(b)};
  var check=function(){if(busy||shown||document.hidden)return;busy=1;var u=new URL("version.json",location.href);u.search="t="+Date.now();
    fetch(u.toString(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(j){busy=0;if(j&&j.build&&j.build!==EP_BUILD)bar()}).catch(function(){busy=0})};
  window.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("#epNewVer [data-newver]");if(!t)return;ev.preventDefault();ev.stopPropagation();
    if(t.getAttribute("data-newver")==="reload"){var u=new URL(location.href);u.searchParams.set("v",Date.now());location.replace(u.toString());return}var b=document.getElementById("epNewVer");if(b)b.remove()},true);
  setTimeout(check,1500);document.addEventListener("visibilitychange",function(){if(!document.hidden)check()});window.addEventListener("focus",check);setInterval(check,180000)}catch(e){}})();
