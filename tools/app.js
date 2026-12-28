/* ================================================================
   ENTITY PAGE prototype — app layer (baseline = platform as of 27.11.2026)
   One engine for every entity in tools/entities.js: list, side panel, details page, edit mode, tabs.
   The kit (platform CSS, HELPERS, INSPECTORS, v5 upgrade, dock, navigation) comes from
   edge-management-ui/index.html; tools/build.py splices it around this file.
   ================================================================ */
(function(){
"use strict";
/* @@HELPERS@@ */
/* @@ENTITIES@@ */
Object.keys(ENT).forEach(function(k){ENT[k].rows.forEach(function(r,i){r.id=k+"-"+i})});

/* ================================================================
   STATE
   ================================================================ */
var KEY="entity-page-proto-v3"; /* review 02.12: new key — everyone starts from the current defaults, old saved settings are ignored */
var DEF={dtw:"lbl",pinv:"timeline",tlm:"pts",tlw:"24 h",pvDef:1,actpos:"ov",aoDef:1,ent:"device",preset:"3",ver:"h",pver:"h",p3Def:1,mng:"menu",mDef:1,gaDef:1,body:"cards",bcDef:1,pstyle:"card",rad:"12",data:"stress",gview:"title",layout:"cards",fDef:1,lcDef:1,gDef:1,dDef:1,eDef:1,cDef:1,entOpen:1,screen:"panel",row:0,tab:0,edit:"0",gtab:"Details",sub:"",editSec:-1,insp:"",fold:0,size:"full"};
function clone(o){return JSON.parse(JSON.stringify(o))}
function load(){try{var j=JSON.parse(localStorage.getItem(KEY)||"null");window.__epHadState=!!j;if(j)return Object.assign(clone(DEF),j)}catch(e){}return clone(DEF)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var S=load();if(!ENT[S.ent])S.ent="device";
/* every load opens on the entity: side panel of the first record, Details tab, view mode */
S.screen="panel";S.row=0;S.tab=0;S.edit="0";if(!S.mDef){S.mng="menu";S.mDef=1} if(!S.pvDef){S.pinv="plain";S.pvDef=1} if(!S.tlDef2){S.pinv="timeline";S.tlm="pts";S.tlDef2=1} if(!S.r12Def){S.rad="12";S.r12Def=1} if(!S.dtwDef){S.dtw="lbl";S.dtwDef=1} /* 09.12: 12 px corners by default */ /* 08.12: Timeline + Points by default */ if(!S.aoDef){S.actpos="ov";S.aoDef=1} /* review 03.12: Manage entities via the button by default */ if(!S.p3Def){S.preset="3";S.ver="h";S.pver="h";S.layout="cards";S.p3Def=1} /* review 03.12: preset 3 + Cards is the default */ S.gtab=S.ver==="h"?"Overview":"Details";S.sub="";S.editSec=-1;S.dEdit=false;if(!S.fDef){S.layout="flat";S.fDef=1} if(!S.gaDef){S.ver="g";S.pver="g";S.gaDef=1} if(!S.bcDef){S.body="cards";S.bcDef=1} if(!S.lcDef){S.layout="cards";S.lcDef=1} /* review 03.12: Cards is the default layout */ /* review 02.12: Grey + cards is the default content */ if(location.hash==="#page"){S.screen="page";try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}} /* "Open in a new tab" opens the details page */ /* review 02.12: G · All is the default */ /* review 02.12: Flat is the default layout */ if(!S.gDef){S.ver="e";S.pstyle="card";S.rad="8";S.data="stress";S.gview="title";S.preset="1";S.gDef=1;S.cDef=1;S.eDef=1;S.dDef=1} /* review 01.12: default = Side panel · E · Card · 8 px · Stress test · Title dropdown · View */ /* review 27.11: D is the default for the side panel */if(!S.ver)S.ver="a";if(!S.trDef){S.gview="tree";S.trDef=1} if(S.gview==="title")S.gview="tree"; /* 14.12 review: the Title dropdown variant is removed */ /* review 11.12: Groups › Hierarchy by default */ 
function resetTabs(){S.tab=0;S.edit="0";S.gtab=(typeof V==="function"&&V()==="h")?"Overview":"Details";S.sub="";S.editSec=-1;S.dEdit=false}
window.egS=function(){return S};window.egSave=save;
function E(){applyStress();return ENT[S.ent]}
/* review 01.12: stress test — many more items everywhere (list rows, long names, groups, table tabs) to check how the layouts hold up */
var STRESS_CUST=["Customer D","Acme Facilities","North Plant","My New Customer"];var STRESS_GR=["Office","LoRaWAN","Gateways","Factories","Warehouse A","Warehouse B","Cold chain","Retail stores","Kyiv region","Lviv region","Odesa port","Pilot — phase 2","Production line 1","Production line 2","HVAC","Energy meters","Water meters","Smart parking","Street lighting","Fleet","Long group name used to check how the column truncates"];
var STRESS_ON=null;
function applyStress(){var on=S.data==="stress";if(STRESS_ON===on)return;STRESS_ON=on;
  Object.keys(ENT).forEach(function(k){var e=ENT[k];if(!e.__base)e.__base=e.rows.slice();if(!on){e.rows=e.__base.slice();return}
    var base=e.__base,out=base.map(function(b,i){var r={};for(var f in b)r[f]=Array.isArray(b[f])?b[f].slice():b[f];if(e.rtabs&&e.rtabs.some(function(t){return t[1]==="Groups"}))r.gr=(r.gr||[]).concat([STRESS_GR[i%STRESS_GR.length]]).filter(function(g,k,a){return a.indexOf(g)===k});return r}),n=base.length,target=Math.max(300,n);
    for(var j=n;j<target;j++){var b=base[j%n],r={};for(var f in b)r[f]=Array.isArray(b[f])?b[f].slice():b[f];
      var num=String(j+1).padStart(3,"0");r.n=(j%9===4?b.n+"-with-a-very-long-descriptive-name-for-stress-testing-"+num:b.n+"-"+num);
      if("st" in b&&typeof b.st==="number")r.st=(j%3)?1:0;
      if(b.c){var d=new Date(2026,10,27-(j%60),(j*7)%24,(j*13)%60,(j*29)%60);r.c=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+":"+String(d.getSeconds()).padStart(2,"0")}
      /* review 01.12: groups get many members too (each row sits in 1–3 groups) */
      if(e.cols&&e.cols.some(function(c){return c[0]==="cust"})&&!b.cust&&j%3===1)r.cust=STRESS_CUST[j%STRESS_CUST.length]; /* 11.12: customers own part of the stress rows, so the Hierarchy view has branches */
      r.gr=[STRESS_GR[j%STRESS_GR.length]].concat(j%2?[STRESS_GR[(j*3+5)%STRESS_GR.length]]:[]).concat(j%3===0?[STRESS_GR[(j*7+2)%STRESS_GR.length]]:[]).filter(function(g,k,a){return a.indexOf(g)===k});
      out.push(r)}
    e.rows=out});
  if(S.row>=ENT[S.ent].rows.length)S.row=0}
function stressRows(cols,rows){if(S.data!=="stress")return rows;var out=rows.slice(),n=rows.length,target=40;
  for(var j=n;j<target;j++){if(n){var b=rows[j%n].slice();b[0]=typeof b[0]==="string"&&/^\d{4}-/.test(b[0])?b[0].replace(/(\d\d):(\d\d):(\d\d)$/,function(m,h,mi_,s){return String((+h+j)%24).padStart(2,"0")+":"+mi_+":"+String((+s+j)%60).padStart(2,"0")}):b[0];
      if(b.length>1&&typeof b[1]==="string"&&!/</.test(b[1]))b[1]=b[1]+(j%7===3?"_with_a_long_key_name_"+j:"_"+j);out.push(b)}
    else out.push(cols.map(function(c,i){return i===0?"2026-11-27 10:"+String(j%60).padStart(2,"0")+":00":c+" "+(j+1)}))}
  return out}
function rec(){var e=E();return e.rows[S.row]||e.rows[0]}

var SPARK='<mat-icon class="mat-icon notranslate mat-icon-no-color ep-spark"><svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%" aria-hidden="true"><path d="M19,1L17.74,3.75L15,5L17.74,6.26L19,9L20.25,6.26L23,5L20.25,3.75M9,4L6.5,9.5L1,12L6.5,14.5L9,20L11.5,14.5L17,12L11.5,9.5M19,15L17.74,17.74L15,19L17.74,20.25L19,23L20.25,20.25L23,19L20.25,17.74"/></svg></mat-icon>';
function icon(n){return n==="spark"?SPARK:mi(n)}
var CB='<mat-checkbox class="mat-mdc-checkbox"><div class="mdc-checkbox"><div class="mdc-checkbox__background"></div></div></mat-checkbox>';

/* ================================================================
   SHELL: side menu, breadcrumbs, router tabs, table toolbar
   ================================================================ */
function setMenu(){var e=E(),sn=$("mat-sidenav.tb-site-sidenav");if(!sn)return;
  $$("a.tb-active",sn).forEach(function(a){a.classList.remove("tb-active")});
  var ln=$('tb-menu-link>a[data-menu="'+e.menu+'"]',sn);if(ln)ln.classList.add("tb-active");
  var tg=$('tb-menu-toggle>a[data-menu="'+e.parent+'"]',sn);if(!tg)return;tg.classList.add("tb-active");
  var mt=tg.parentNode,ul=mt.querySelector(":scope>ul.tb-menu-toggle-list");if(mt.classList.contains("eg-open"))return;
  mt.classList.add("eg-open");tg.classList.add("tb-toggled");var ic=tg.querySelector(".tb-toggle-icon");if(ic)ic.classList.add("tb-toggled");
  if(ul){ul.classList.add("tb-toggled");if(!sn.classList.contains("tb-collapsed"))ul.style.height=(ul.children.length*40)+"px"}}
window.epMenu=function(key){var k=Object.keys(ENT).filter(function(x){return ENT[x].menu===key})[0];if(k){S.ent=k;S.row=0;resetTabs();S.screen="list";save();show()}};
/* review 27.11: breadcrumbs as in the edge kit / platform — .eg-bc, 16px, chevron_right icon; a single level stays the 24px page title */
function crumbs(r){var gb0=$("#epGrpBack");if(gb0&&!(S.grp&&S.screen!=="page"))gb0.remove();var e=E(),t=$("#egTitle"),sep='<span class="sep">'+mi("chevron_right")+'</span>';
  var parts=e.crumb.slice();if(hasGroups()&&selLabel())parts[parts.length-1]=selLabel();if(S.screen==="page")parts.push(r.n);
  t.classList.toggle("ep-t2",NEW());
  if(parts.length<2){if(NEW())t.innerHTML='<span class="cur ep-tt2">'+(parts[0]||"")+'</span>';else t.textContent=parts[0]||"";return}
  var dd=hasGroupCol()&&S.screen!=="page";
  /* 03.12 review (as in the Edge prototype): breadcrumbs 14/400 on top, the current item (list or entity name) 20/500 under them */
  /* 03.12 review: the group picker ("All devices ▾") lives in the top bar instead of "Devices › All"; the list toolbar keeps just the search */
  if(NEW()&&hasGroups()&&GV()==="title"&&S.screen!=="page"){var pre=parts.slice(0,-1); /* 03.12 review: the first level (e.g. Devices) stays above the group title */
    t.innerHTML=(pre.length?'<span class="eg-bc ep-bc2">'+pre.map(function(x,k){return '<a data-ep="crumb0">'+x+'</a>'}).join(sep)+'</span>':'')+
      '<button class="cur ep-bcdd ep-tt2" type="button" data-bcdd="1">'+(S.grp?q(S.grp):"All "+e.title.toLowerCase())+mi("arrow_drop_down")+'</button>';
    /* 03.12 review: inside a group — a back arrow returns to All */
    t.classList.toggle("ep-hasback",!!S.grp);var tb0=$("#epGrpBack");if(tb0)tb0.remove();
    if(S.grp){(t.closest(".tb-breadcrumb")||t).insertAdjacentHTML("beforebegin",'<button id="epGrpBack" class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" data-ep="grpback" title="Back to all '+e.title.toLowerCase()+'">'+mi("arrow_back")+'</button>')}
    return}
  if(NEW()){var last=parts[parts.length-1];
    t.innerHTML='<span class="eg-bc ep-bc2">'+parts.slice(0,-1).map(function(x,k){return '<a data-ep="'+(k===0?'crumb0':'back')+'">'+x+'</a>'}).join(sep)+'</span>'+
      (dd&&GV()==="title"?'<button class="cur ep-bcdd ep-tt2" type="button" data-bcdd="1">'+last+mi("arrow_drop_down")+'</button>':'<span class="cur ep-tt2">'+last+'</span>');return}
  t.innerHTML='<span class="eg-bc">'+parts.map(function(x,k){if(k<parts.length-1)return '<a data-ep="'+(k===0?'crumb0':'back')+'">'+x+'</a>';return dd&&k===parts.length-1?'<button class="cur ep-bcdd" type="button" data-bcdd="1">'+x+mi("arrow_drop_down")+'</button>':'<span class="cur">'+x+'</span>'}).join(sep)+'</span>'}
/* review 01.12: new versions — All / Groups become a navigation column next to the table; pick a group to filter the list */
function hasGroups(){var e=E();return !!(NEW()&&e.rtabs&&e.rtabs.some(function(t){return t[1]==="Groups"}))} /* boolean: classList.toggle(x, undefined) would flip the class */
/* review 01.12: group view — "col": a column next to the table; "title": no column, the toolbar title "All devices ▾" picks the group */
/* audit 02.12: GAUTO — the group column has no room at all (even as a rail), so the groups move into the title dropdown by themselves */
var GAUTO=false;function GV(){return GAUTO?"title":(S.gview==="title"?"tree":S.gview||"col")}
function hasGroupCol(){return hasGroups()&&(GV()==="col"||GV()==="tree")}
/* review 11.12: Hierarchy — the group column as a tree (as Customers › Hierarchy on the platform): All › tenant groups, then customers › their groups */
function OWN(){return GV()==="tree"&&hasGroups()?(S.own||""):""}
function inSel(r){if(S.lq){var qq=S.lq.trim().toLowerCase();if(qq&&[r.n,r.lbl,r.p,r.cust].join(" ").toLowerCase().indexOf(qq)<0)return false} /* review 14.12: the list search filters by name, label, profile, customer */if(!hasGroups())return true;var o=OWN();if(o&&r.cust!==o)return false;return !S.grp||(r.gr||[]).indexOf(S.grp)>=0}
function selLabel(){var o=OWN();return o?(S.grp?o+" · "+S.grp:o):S.grp}
function gExp(k){S.gexp=S.gexp||{};return S.gexp[k]===undefined?(k==="root"||k==="cust"||k==="tg"):!!S.gexp[k]}
/* review 11.12: Hierarchy as on the platform — search, add group, per-node ⋮ actions (details, share, public / private, copy Id, delete), Public / Private filter */
var GPUB0=["Smart parking","Street lighting","LoRaWAN"]; /* tenant groups that start public (demo) */
function gKey(o,g){return (o||"")+"|"+(g||"")}
function gPub(o,g){var m=S.gpub||{},k=gKey(o,g);return k in m?!!m[k]:(!o&&GPUB0.indexOf(g)>=0)}
function gDel(o,g){return !!(S.gdel||{})[gKey(o,g)]}
function gList(o){var e=E(),c={};e.rows.forEach(function(r){if(o&&r.cust!==o)return;(r.gr||[]).forEach(function(g){c[g]=(c[g]||0)+1})});
  (S.ugroups||[]).forEach(function(u){if(u.ent===S.ent&&(u.own||"")===(o||"")&&!(u.n in c))c[u.n]=0});
  return Object.keys(c).filter(function(g){return !gDel(o,g)}).sort(function(a,b){return a.localeCompare(b)}).map(function(g){return [g,c[g]]})}
function treeNav(e){S.own="";var rows=e.rows,cs={};rows.forEach(function(r){if(r.cust)cs[r.cust]=(cs[r.cust]||0)+1});var cl=Object.keys(cs).sort();if(S.own&&!cs[S.own])S.own="";
  var qq=(S.gq||"").trim().toLowerCase(),pv=S.gpv||"all",srch=!!qq;
  var hit=function(t){return !qq||String(t).toLowerCase().indexOf(qq)>=0};
  var pass=function(o,g){return (pv==="all"||(pv==="pub")===gPub(o,g))};
  var gof=function(o,all){return gList(o).filter(function(g){return pass(o,g[0])&&(all||hit(g[0]))})};
  var mk=function(H,t){if(!qq)return q(t);var i=String(t).toLowerCase().indexOf(qq);return i<0?q(t):q(t.slice(0,i))+'<mark>'+q(t.slice(i,i+qq.length))+'</mark>'+q(t.slice(i+qq.length))};
  var node=function(lv,o,g,label,n,ic,key,kind){var on=(S.own||"")===o&&(S.grp||"")===g,ex=key&&(srch||gExp(key)),pub=kind==="g"&&gPub(o,g);
    return '<a class="ep-gitem ep-titem'+(on?' active':'')+'" data-lv="'+lv+'" style="--lv:'+lv+'" data-grp="'+q(g)+'" data-own="'+q(o)+'" title="'+q(label+" · "+n+(pub?" · Public":""))+'">'+(key?'<span class="ep-ttog" data-gexp="'+q(key)+'">'+mi(ex?"expand_more":"chevron_right")+'</span>':'<span class="ep-ttog ep-tsp"></span>')+mi(ic)+'<span class="ep-gcnt">'+n+'</span><span class="t">'+mk(0,label)+'</span>'+(pub?'<span class="ep-tpub" title="Public">'+mi("public")+'</span>':'')+'<span class="n">'+n+'</span>'+(kind?'<span class="ep-tmore" data-gmenu="'+kind+'|'+q(o)+'|'+q(g)+'" title="More actions">'+mi("more_vert")+'</span>':'')+(on?'<span class="ep-tchev">'+mi("chevron_right")+'</span>':'')+'</a>'};
  var cap=function(label,n,ic,key,add){return node(1,"__"+key,"",label,n,ic,key,key==="tg"?"t":"u").replace('class="ep-gitem ep-titem','class="ep-gitem ep-titem ep-tcap').replace(/data-grp="[^"]*" /,'').replace('data-own=','data-cap="'+key+'" data-own=').replace('<span class="n">',add?'<span class="ep-tadd" data-gadd="'+q(add)+'" title="Add entity group">'+mi("add")+'</span><span class="n">':'<span class="n">')};
  var none=function(lv,t){return '<div class="ep-gnone ep-tnone" style="--lv:'+lv+'">'+t+'</div>'};
  /* review 14.12: one level only — a flat list: All, a divider, the groups; no chevrons or indent guides */
  var h=node(0,"","","All "+e.title.toLowerCase(),rows.length,"account_tree",null,"g")+'<div class="ep-gsep ep-tsep"></div>';
  {var tg=gof("");
    /* review 14.12 (option A): as on the platform's Devices › Groups — only the tenant's groups; customers' groups live in Customers › Hierarchy */
    h+=tg.length?tg.map(function(g){return node(0,"",g[0],g[0],g[1],"folder_open",null,"g")}).join(""):(srch?'<div class="ep-gnone ep-tnone ep-tnores">No groups match “'+q(S.gq)+'”</div>':none(1,pv==="all"?"No groups yet":"No "+(pv==="pub"?"public":"private")+" groups"))}
  return h}
function groupsOf(){var c={};E().rows.forEach(function(r){(r.gr||[]).forEach(function(g){c[g]=(c[g]||0)+1})});return Object.keys(c).sort().map(function(g){return [g,c[g]]})}
function grpNav(){var scr=$('.eg-screen[data-eg="list"]'),el=$("#epGrpNav"),on=hasGroupCol();$(".tb-root").classList.toggle("ep-hasgrp",on);$(".tb-root").classList.toggle("ep-gcol",on&&!!S.gcol);
  if(!on){if(el)el.remove();if(!hasGroups())S.grp="";return}
  var gs=GV()==="tree"?gList(OWN()):groupsOf();if(S.grp&&!gs.some(function(g){return g[0]===S.grp}))S.grp="";
  if(!el){el=document.createElement("nav");el.id="epGrpNav";el.className="ep-grpnav";scr.insertBefore(el,scr.firstChild)}
  var e=E(),it=function(g,n,ic){return '<a class="ep-gitem'+((S.grp||"")===g?' active':'')+'" data-grp="'+q(g)+'" title="'+q((g||"All")+" · "+n)+'">'+mi(ic)+'<span class="ep-gcnt">'+n+'</span><span class="t">'+(g||"All")+'</span><span class="n">'+n+'</span></a>'};
  /* review 01.12: the group column can be collapsed to a rail (←| / |→), as Grafana's outline */
  var tg='<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-gtoggle" data-gcol="1" title="'+(S.gcol?'Expand groups':'Collapse groups')+'">'+mi(S.gcol?"last_page":"first_page")+'</button>';
  if(GV()==="tree"){el.classList.add("ep-tree");if(S.gcol){S.gcol=0;$(".tb-root").classList.remove("ep-gcol")} /* review 14.12: no collapse here */var pv=S.gpv||"all";
    el.innerHTML='<div class="ep-gtitle ep-tgsearch"><label class="ep-tsearch">'+mi("search")+'<input data-gq="1" placeholder="Search groups" value="'+q(S.gq||"")+'" autocomplete="off">'+(S.gq?'<span class="ep-tclr" data-gqclr="1" title="Clear">'+mi("close")+'</span>':'')+'</label><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-tgadd" data-gadd="" title="Add '+(E().name||"entity").toLowerCase()+' group">'+mi("create_new_folder")+'</button></div>'+
      '<div class="ep-ttools"><div class="tb-toggle-header ep-tpvt" data-seg title="Show groups by visibility">'+[["all","All"],["pub","Public"],["prv","Private"]].map(function(x){return '<span class="tb-toggle'+(pv===x[0]?' checked':'')+'" data-gpv="'+x[0]+'">'+x[1]+'</span>'}).join("")+'</div></div>'+
      '<div class="ep-tbody">'+treeNav(e)+'</div>';
    requestAnimationFrame(function(){var ac=el.querySelector(".ep-titem.active");if(!ac)return;var nr=el.getBoundingClientRect(),ar=ac.getBoundingClientRect();if(ar.top<nr.top+52)el.scrollTop-=nr.top+52-ar.top;else if(ar.bottom>nr.bottom-80)el.scrollTop+=ar.bottom-nr.bottom+80});return} /* the picked node stays in view */el.classList.remove("ep-tree");
  el.innerHTML='<div class="ep-gtitle"><span class="t">Groups</span>'+tg+'</div>'+it("",e.rows.length,"list")+'<div class="ep-gsep"></div>'+(gs.length?gs.map(function(g){return it(g[0],g[1],"folder_open")}).join(""):'<div class="ep-gnone">No groups yet</div>')}
document.addEventListener("click",function(ev){var c=ev.target.closest&&ev.target.closest("[data-gcol]");if(!c)return;ev.stopPropagation();S.gcol=S.gcol?0:1;save();show();setTimeout(function(){try{dispatchEvent(new Event("resize"))}catch(e){}},50)},true);
document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest("[data-gmenu],[data-gadd],[data-gpv],[data-gqclr],.ep-tsearch"))return;var x=ev.target.closest&&ev.target.closest("[data-gexp]");if(x){ev.stopPropagation();ev.preventDefault();var k=x.getAttribute("data-gexp");S.gexp=S.gexp||{};S.gexp[k]=gExp(k)?0:1;save();show();return}
  var c=ev.target.closest&&ev.target.closest(".ep-tcap");if(c){ev.stopPropagation();var ck=c.getAttribute("data-cap");S.gexp=S.gexp||{};S.gexp[ck]=gExp(ck)?0:1;save();show();return}
  var g=ev.target.closest&&ev.target.closest("[data-grp]");if(!g)return;ev.stopPropagation();closeMenu();S.grp=g.getAttribute("data-grp");S.own=g.getAttribute("data-own")||"";if(S.own){S.gexp=S.gexp||{};S.gexp["c:"+S.own]=1}save();show()},true);
function routerTabs(){var e=E(),nav=$("nav.tb-router-tabs");grpNav();
  if(!e.rtabs||S.screen==="page"||hasGroups()){nav.style.display="none";return}nav.style.display="";
  $(".mat-mdc-tab-links",nav).innerHTML=e.rtabs.map(function(t,i){return '<a class="mdc-tab mat-mdc-tab-link mat-mdc-focus-indicator'+(i===0?' mdc-tab--active mat-mdc-tab-label-active':' eg-tabnoclick')+'"><span class="mdc-tab__content"><span class="mdc-tab__text-label">'+(t[0]?mi(t[0]):'')+'<span>'+t[1]+'</span></span></span><span class="mdc-tab-indicator'+(i===0?' mdc-tab-indicator--active':'')+'"><span class="mdc-tab-indicator__content mdc-tab-indicator__content--underline"></span></span></a>'}).join("")}
var SW_ON='<mat-slide-toggle class="mat-mdc-slide-toggle mat-primary ep-incl"><div class="mdc-form-field mat-internal-form-field"><button class="mdc-switch mdc-switch--selected mdc-switch--checked" role="switch" type="button" aria-checked="true"><span class="mdc-switch__track"></span><span class="mdc-switch__handle-track"><span class="mdc-switch__handle"><span class="mdc-switch__shadow"><span class="mdc-elevation-overlay"></span></span><span class="mdc-switch__ripple"></span><span class="mdc-switch__icons"><svg class="mdc-switch__icon mdc-switch__icon--on" viewBox="0 0 24 24"><path d="M19.69,5.23L8.96,15.96l-4.23-4.23L2.96,13.5l6,6L21.46,7L19.69,5.23z"></path></svg><svg class="mdc-switch__icon mdc-switch__icon--off" viewBox="0 0 24 24"><path d="M20 13H4v-2h16v2z"></path></svg></span></span></span></button><label class="mdc-label">Include customer entities</label></div></mat-slide-toggle>';
function toolbar(){var e=E();
  /* new versions: the search field takes the title's place (the breadcrumb already names the list); Current keeps the platform's title + search icon */
  var ttl=false; /* 03.12 review: the group picker moved to the top bar */
  var srch=ttl?(S.grp?'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-grpback" title="Back to all '+e.title.toLowerCase()+'" data-ep="grpback">'+mi("arrow_back")+'</button>':'')+'<button class="ep-ttitle ep-ttldd" type="button" data-bcdd="1">'+(S.grp?q(S.grp):"All "+e.title.toLowerCase())+mi("arrow_drop_down")+'</button>':NEW()?'<label class="eg-search eg-tsearch ep-tsearch">'+mi("search")+'<input placeholder="Search '+e.title.toLowerCase().replace(/^ota /,'OTA ').replace(/javascript/,'JavaScript')+'" autocomplete="off"></label>':'<span class="ep-ttitle">'+e.title+'</span>';
  $("#epTbLeft").innerHTML=srch+(e.filter?(NEW()?ibtn("filter_list",e.filter) /* review 27.11: icon button in the new versions */:'<button class="mdc-button mat-mdc-button-base mdc-button--outlined mat-mdc-outlined-button">'+mi("filter_list")+'<span class="mdc-button__label">'+e.filter+'</span></button>'):'')+(e.incl?SW_ON:'');
  $("#epTbRight").innerHTML=(ttl?'<label class="eg-search eg-tsearch ep-tsearch ep-tsearch-r">'+mi("search")+'<input placeholder="Search '+e.title.toLowerCase().replace(/^ota /,'OTA ').replace(/javascript/,'JavaScript')+'" autocomplete="off"></label>' /* review 01.12: title-dropdown view — search stays expanded, before Refresh */:'')+ibtn("refresh","Refresh")+(NEW()?'':ibtn("search","Search"))+(e.ai&&!NEW() /* review 01.12: in the new versions AI lives in the platform header */?'<button class="mdc-button mat-mdc-button-base mdc-button--outlined mat-mdc-outlined-button ep-ai-o">'+SPARK+'<span class="mdc-button__label">Configure with AI</span></button>':'')+
    (NEW()&&hasGroups()?'<button class="mdc-button mat-mdc-button-base mdc-button--outlined mat-mdc-outlined-button ep-addgrp" title="Add group">'+mi("create_new_folder")+'<span class="mdc-button__label">Add group</span></button>':'')+ /* 03.12 review: groups can be added next to Add … */
    '<button class="mdc-button mat-mdc-button-base mdc-button--unelevated mat-mdc-unelevated-button ep-addbtn" title="'+e.add+'">'+mi("add")+'<span class="mdc-button__label">'+e.add+'</span></button>'}

/* ================================================================
   LIST — tb-entities-table
   ================================================================ */
function cellHtml(c,r){var v=r[c[0]];
  if(c[2]==="state")return tbStatus(v?"ok":"off",v?"Active":"Inactive");
  if(c[2]==="istatus")return tbStatus("off",v);
  if(c[2]==="check")return mi(v?"check_box":"check_box_outline_blank","ep-gwic");
  if(c[2]==="chips")return (v||[]).map(function(g){return '<span class="eg-chip">'+g+'</span>'}).join(" ");
  return v==null?"":String(v)}
/* column priority for narrow lists (split screen): p1 always, p2 down to ~640px, p3 only when the table is wide */
function prio(c,i){if(c[0]==="n"||c[0]==="st")return "ep-p1";var f=E().cols.filter(function(x){return ["c","n","st"].indexOf(x[0])<0})[0];return f&&f[0]===c[0]?"ep-p2":"ep-p3"}
function renderList(){var e=E();
  var head='<mat-header-row class="mat-mdc-header-row mdc-data-table__header-row mat-row-select"><mat-header-cell class="mat-mdc-header-cell mdc-data-table__header-cell mat-column-select">'+CB+'</mat-header-cell>'+
    e.cols.map(function(c,i){return '<mat-header-cell class="mat-mdc-header-cell mdc-data-table__header-cell mat-column-'+c[0]+(i===0?' ep-created':'')+' '+prio(c,i)+'"><div class="mat-sort-header-container'+(i===0?' sorted':'')+'"><div class="mat-sort-header-content">'+c[1]+'</div><div class="mat-sort-header-arrow">'+(i===0?mi("arrow_downward","ep-sortic"):'')+'</div></div></mat-header-cell>'}).join("")+
    '<mat-header-cell class="mat-mdc-header-cell mdc-data-table__header-cell mat-column-actions ep-p3" style="width:'+(e.racts.length*40+16)+'px!important"></mat-header-cell></mat-header-row>';
  function cell(k,h,p){return '<mat-cell class="mat-mdc-cell mdc-data-table__cell mat-column-'+k+(p?' '+p:'')+'">'+h+'</mat-cell>'}
  var rowsA=e.rows.map(function(r,i){if(!inSel(r))return "";return '<mat-row class="mat-mdc-row mdc-data-table__row" data-row="'+i+'">'+cell("select",CB)+e.cols.map(function(c,ci){var h=cellHtml(c,r);/* review 02.12: plain text is clipped to two lines, the full value is in the tooltip */if(h&&String(h).indexOf("<")<0)h='<span class="ep-clip" title="'+String(h).replace(/"/g,"&quot;")+'">'+h+'</span>';return cell(c[0],h,prio(c,ci))}).join("")+
    cell("actions",'<div class="ep-racts">'+e.racts.map(function(a){return '<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="'+a[1]+'">'+icon(a[0])+'</button>'}).join("")+'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-rmore" title="More actions" data-menu="rowacts">'+mi("more_vert")+'</button></div>',"ep-p3")+'</mat-row>'}),rows=rowsA.join("");
  /* 24.12 speed: the list is 300 rows (about 14 000 elements) and show() used to rebuild all of them on every click, even when a
     click only switched a tab in the panel or opened another device. Now the rows already on the page are kept when nothing about
     the list changed: the same markup, the same settings (everything in S except the open tab and the open row), and no ticked
     rows (a rebuild clears the ticks, so with ticks the list is still rebuilt as before). When another device is opened, only two
     rows are made anew: the one that was open and the one that is open now, so nothing of the old highlight can stay behind.
     window.__epNoListCache=1 turns this off (used by the comparison test). */
  var lbox=$("#egTable"),lhtml='<div class="eg-tbl fixed ep-tbl">'+head+rows+'</div>',lkey=lhtml+"\u0001"+JSON.stringify(S,function(k,v){return k==="gtab"||k==="row"?undefined:v}),lc=window.__epLC;
  if(window.__epNoListCache||!lc||lc.key!==lkey||lc.node!==lbox.firstElementChild||!lc.node||lbox.querySelector("mat-row.eg-rowchk,.mdc-checkbox.checked,input:checked,input:indeterminate")){lbox.innerHTML=lhtml;window.__epLC={key:lkey,node:lbox.firstElementChild,row:S.row}}
  else if(lc.row!==S.row){var lfresh=function(r){var t=document.createElement("template");t.innerHTML=rowsA[+r.getAttribute("data-row")]||"";if(t.content.firstElementChild)r.parentNode.replaceChild(t.content.firstElementChild,r)};
    [].forEach.call(lbox.querySelectorAll('mat-row.selected,mat-row.tb-current-entity,mat-row[data-row="'+lc.row+'"],mat-row[data-row="'+S.row+'"]'),lfresh);lc.row=S.row}
  fitCols();setTimeout(selBar,0); /* review 02.12: columns are fitted in the same frame as the render, so a click never flashes the table down to one column */
  var nv=e.rows.filter(inSel).length;$("#epRange").textContent=(nv?"1 – "+nv:"0")+" of "+nv}

/* ================================================================
   ENTITY DETAILS — one renderer for the side panel and the details page
   ================================================================ */
var EDF=false;function ED(){return EDF}
function q(v){return String(v==null?"":v).replace(/"/g,"&quot;")}
function hint(h){return h&&ED()?'<div class="ep-hint">'+h+'</div>':''}
function fldF(l,v,h){if(ED())return '<div class="eg-ofield eg-ofin"><label'+(v?'':' class="ph"')+'>'+l+'</label><input class="v" value="'+q(v)+'" placeholder="'+(v?'':l.replace(/\*$/,""))+'"></div>'+hint(h);
  return v?'<div class="eg-ofield"><label>'+l+'</label><div class="v">'+v+'</div></div>':'<div class="eg-ofield"><div class="v">'+l.replace(/\*$/,"")+'</div></div>'}
function swHtml(l,on){var dis=!ED();
  return '<div class="ep-switch'+(dis?' dis':'')+'"><mat-slide-toggle class="mat-mdc-slide-toggle mat-primary'+(dis?' mat-disabled':'')+'"><div class="mdc-form-field mat-internal-form-field"><button class="mdc-switch '+(on?'mdc-switch--selected mdc-switch--checked':'mdc-switch--unselected')+(dis?' mdc-switch--disabled':'')+'" role="switch" type="button" aria-checked="'+(on?'true':'false')+'"'+(dis?' disabled':'')+'><span class="mdc-switch__track"></span><span class="mdc-switch__handle-track"><span class="mdc-switch__handle"><span class="mdc-switch__shadow"><span class="mdc-elevation-overlay"></span></span><span class="mdc-switch__ripple"></span><span class="mdc-switch__icons"><svg class="mdc-switch__icon mdc-switch__icon--on" viewBox="0 0 24 24"><path d="M19.69,5.23L8.96,15.96l-4.23-4.23L2.96,13.5l6,6L21.46,7L19.69,5.23z"></path></svg><svg class="mdc-switch__icon mdc-switch__icon--off" viewBox="0 0 24 24"><path d="M20 13H4v-2h16v2z"></path></svg></span></span></span></button><label class="mdc-label">'+l+'</label></div></mat-slide-toggle></div>'}
function field(f){var k=f[0],l=f[1],v=f[2];
  if(k==="F")return fldF(l,v,f[3]);
  if(k==="L"){if(ED())return '<div class="eg-ofield eg-ofin ep-ac"><label>'+l+'</label><input class="v" value="'+q(v)+'"><span class="ep-acbtns">'+mi("close")+mi("edit")+'</span></div>';
    return v?'<div class="eg-ofield"><label>'+l+'</label><div class="v"><a class="ep-link">'+v+'</a></div></div>':fldF(l,v)}
  if(k==="P")return ED()?'<div class="eg-ofield eg-ofin"><label>'+l+'</label><input class="v" type="password" value="'+q(v)+'"></div>':'<div class="eg-ofield"><label>'+l+'</label><div class="v">'+v+'</div></div>';
  if(k==="K")return '<div class="ep-krow">'+fldF(l,v)+'<button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base ep-kcopy" title="Copy">'+mi("content_paste")+'</button></div>';
  if(k==="T")return swHtml(l,v);
  if(k==="H")return '<div class="ep-sect">'+l+'</div>';
  if(k==="I")return infoBox(l,v);
  if(k==="CMD")return cmdBox(v);
  if(k==="IMG")return '<div class="ep-imgf"><label>'+l+'</label><div class="ep-img">No image</div></div>';
  if(k==="SEG")return '<div class="tb-toggle-header ep-seg">'+v.map(function(o){return '<span class="tb-toggle'+(o===f[3]?' checked':'')+'">'+o+'</span>'}).join("")+'</div>';
  if(k==="X")return '<div class="ep-code"><div class="ep-code-h"><span>'+l+'</span><span class="flex-1"></span>'+mi("help_outline")+mi("fullscreen")+'</div><pre>'+String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</pre></div>';
  if(k==="PERM")return '<div class="ep-perm"><div class="ep-perm-h">'+l+mi("expand_less")+'</div><div class="eg-ofield"><label>Operations*</label><div class="v ep-chips">'+(v||[]).map(function(o){return '<span class="ep-opchip">'+o+'</span>'}).join("")+'</div></div></div>';
  if(k==="ARGS")return '<div class="ep-args"><table><thead><tr><th>Name</th><th>Entity type</th><th>Target entity</th><th>Type</th><th>Key</th><th></th></tr></thead><tbody>'+(v||[]).map(function(a){return '<tr><td>'+a[0]+'</td><td>'+a[1]+'</td><td></td><td>'+a[2]+'</td><td><span class="ep-keychip">'+a[3]+'</span></td><td class="ep-argact">'+mi("visibility")+mi("delete")+'</td></tr>'}).join("")+'</tbody></table><button class="mdc-button mdc-button--outlined ep-addarg" disabled><span class="mdc-button__label">Add argument</span></button></div>';
  return ""}
function actBtn(a,page){var copy=a.charAt(0)==="#",ai=a.charAt(0)==="*";var t=a.replace(/^[#*]/,""),ic=null;var m=/^([a-z_]+):(.*)$/.exec(t);if(m){ic=m[1];t=m[2]}
  if(page&&t==="Open details page")return "";
  if(copy)return '<button class="mdc-button mdc-button--outlined eg-copybtn ep-copy">'+mi(ic||"content_copy")+'<span class="mdc-button__label">'+t+'</span></button>';
  return '<button class="mdc-button mdc-button--outlined ep-abtn'+(/^Delete/.test(t)?' ep-del':'')+(ai?' ep-ai':'')+'">'+(ic?icon(ic):'')+'<span class="mdc-button__label">'+t+'</span></button>'}
function detailsBody(r,page){var e=E();
  var acts=ED()?'':e.acts.map(function(row){var h=row.map(function(a){return actBtn(a,page)}).join("");return h?'<div class="ep-acts">'+h+'</div>':''}).join("");
  return acts+'<div class="ep-form">'+e.fields(r).map(field).join("")+'</div>'}

function telOf(r){return {energy:[["power","2.41 kW"],["voltage","229.8 V"],["current","10.5 A"],["energyToday","18.6 kWh"]],thermo:[["temperature","22.4"],["targetTemperature","22"],["humidity","41"]],
    air:[["co2","612"],["temperature","23.1"],["humidity","38"],["tvoc","118"]],gw:[["connectedDevices","14"],["msgCount","3,482"],["cpuUsage","23 %"]],
    truck:[["latitude","50.4501"],["longitude","30.5234"],["cargoTemperature","-18.2"],["doorOpen","false"]],room:[["temperature","22.8"],["occupancy","4"]],tank:[["depth","1.42"],["fillLevelPercent","63"]]}[r.kind]||[];}
/* 08.12: attributes as data, so the Overview favourites and the Attributes tab show the same values: [key, value, minutes ago] */
function attrsOf(r){var act=r.st!==0;
  if(S.ent==="device")return [["active",String(act),1],["lastActivityTime",act?"1795767720000":"1795501920000",2],["lastConnectTime","1795498200000",64],["lastDisconnectTime","1795501980000",65],
    ["installationSite",r.lbl||"Room 204",9000],["maintenanceDue","2027-01-15",9000],["fwVersion",r.fw?r.fw.replace(/^.* /,""):"1.4.2",4320],["serialNumber","SN-"+(r.c||"0").replace(/\D/g,"").slice(2,10),12000]];
  if(S.ent==="edge")return [["active","true",1],["edgeVersion","4.4.0",3],["lastSyncTime","1795271020000",4320]];
  if(S.ent==="asset")return [["tankHeight","2.4",9000],["floor","2",9000],["area","48 m²",9000]];return []}
/* the other tabs: demo tables in the platform's entity-table look (kit: eg-td*) */
function tabDemo(name,r){var e=E();
  var sel=function(lbl,val){return '<label class="eg-tdsel"><span class="l">'+lbl+'</span><span class="v">'+val+'</span>'+mi("arrow_drop_down")+'</label>'};
  var chip=function(t,c){return '<span class="eg-tdchip eg-td-'+c+'">'+t+'</span>'};
  var tm=function(m){var x=new Date(2026,10,27,10,32-m);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")+" "+String(x.getHours()).padStart(2,"0")+":"+String(x.getMinutes()).padStart(2,"0")+":"+String((m*17)%60).padStart(2,"0")};
  var frame=function(title,tools,cols,rows,empty){rows=stressRows(cols,rows);
    return '<div class="eg-tdframe"><div class="eg-tdhead"><label class="eg-search eg-tsearch eg-tdsearch">'+mi("search")+'<input placeholder="Search '+title.toLowerCase()+'"></label><span class="flex-1"></span>'+tools+'</div>'+
      (rows.length?'<div class="eg-tdtbl"><table><thead><tr><th class="eg-tdcb"><span class="eg-tdbox"></span></th>'+cols.map(function(c){return '<th>'+c+'</th>'}).join("")+'<th></th></tr></thead><tbody>'+
      rows.map(function(x){return '<tr><td class="eg-tdcb"><span class="eg-tdbox"></span></td>'+x.map(function(c){return '<td>'+c+'</td>'}).join("")+'<td class="eg-tdact">'+ibtn("more_vert","More")+'</td></tr>'}).join("")+'</tbody></table></div>'
      :'<div class="eg-tdempty">'+(empty||"No data")+'</div>')+
      '<div class="eg-tdfoot">'+(rows.length?'1 – '+rows.length+' of '+rows.length:'0 of 0')+'</div></div>'};
  var std=ibtn("refresh","Refresh"),act=r.st!==0,T=name.toLowerCase(),nm=r.n;
  /* 15.12 platform check: outlined toolbar buttons (alarm filter, time window, audit log filter) and no search where the platform has none */
  var tbtn=function(ic,t){return '<button class="mdc-button mdc-button--outlined eg-tdbtn" type="button">'+mi(ic)+'<span class="mdc-button__label">'+t+'</span></button>'};
  var nosearch=function(h){return h.replace(/<label class="eg-search eg-tsearch eg-tdsearch">[\s\S]*?<\/label>/,"")};
  var clrOf=function(c){var m=/^(\S+) (>|<) (.+?)(?: for .*)?$/.exec(c);return m?m[1]+(m[2]===">"?" ≤ ":" ≥ ")+m[3]:/inactive/i.test(c)?"Device is active again":"—"};
  var TEL=telOf(r);
  if(T==="attributes")return frame("Attributes",sel("Attributes scope","Server attributes")+ibtn("add","Add attribute")+ibtn("search","Search")+std,["Last update","Key","Value"],
    attrsOf(r).map(function(a){return [tm(a[2]),a[0],a[1]]}),"No attributes");
  if(T==="latest telemetry")return frame("Latest telemetry",ibtn("add","Add telemetry")+ibtn("search","Search")+std,["Last update","Key","Value"],/* 22.12: an inactive device keeps its last values (as on the platform), only older */TEL.map(function(k,i){return [tm(act?1+i:4320+i),k[0],k[1]]}),"No telemetry");
  if(T==="calculated fields")return frame("Calculated fields",ibtn("add","Add calculated field")+ibtn("file_upload","Import")+ibtn("search","Search")+std,["Created time","Name","Type"],r.kind==="air"||r.n==="Smart Thermostats"?[[tm(9000),"Comfort index","Simple"]]:[],"No calculated fields");
  if(T==="alarm rules")return frame("Alarm rules",ibtn("add","Add alarm rule")+ibtn("search","Search")+std,["Created time","Alarm type","Severities","Clear condition"],typeof alarmRulesOf==="function"?alarmRulesOf(r).map(function(x,i){return [tm(60*24*(60-i*11)+i*97),x[0],chip(ALSEV[x[1]][0],x[1]),clrOf(x[2])]}):r.kind==="energy"||r.kind==="truck"?[[tm(12000),r.kind==="truck"?"Cargo temperature high":"Power overload",chip("Critical","critical"),clrOf(r.kind==="truck"?"cargoTemperature > -15":"power > 5 kW")]]:[],"No alarm rules");
  if(T==="alarms"){var AL=typeof alarmRows==="function"?alarmRows(r,nm,tm,chip):[];if(typeof alarmRows!=="function"){if(r.st===0)AL.push([tm(720),nm,"Device inactive",chip("Warning","warning"),"Active Unacknowledged","Unassigned"]);if(r.kind==="energy")AL.push([tm(2880),nm,"Power overload",chip("Critical","critical"),"Cleared Acknowledged","Tenant admin"]);}
    return frame("Alarms",tbtn("filter_list","Alarm filter")+tbtn("history","For all time")+ibtn("search","Search")+std,["Created time","Originator","Type","Severity","Assignee","Status"],AL.map(function(x){return [x[0],x[1],x[2],x[3],x[5],x[4]]}),"No alarms found")}
  if(T==="events")return nosearch(frame("Events",sel("Event type",S.ent==="calcField"||S.ent==="converter"||S.ent==="integration"?"Debug":"Lifecycle event")+tbtn("history","last 30 days")+'<span class="flex-1"></span>'+ibtn("filter_list","Events Filter")+std,["Event time","Server","Event","Status","Error"],[
    [tm(64),"tb-core-0","STARTED",chip("Success","ok"),""],[tm(1450),"tb-core-1","UPDATED",chip("Success","ok"),""],[tm(10080),"tb-core-0","STARTED",chip("Success","ok"),""]]));
  if(T==="relations")return frame("Relations",sel("Direction","From")+ibtn("add","Add relation")+ibtn("search","Search")+std,["Type","To entity type","To entity name"],r.gw?[["Created","Device","Thermostat T-101"],["Created","Device","AM308 Room 101"]]:S.ent==="asset"?[["Contains","Device","AM308 Room 101"]]:[],"No relations");
  if(T==="audit logs"){var det=ibtn("more_horiz","Details");return frame("Audit logs",tbtn("filter_list","Audit log filter")+tbtn("history","last 30 days")+ibtn("search","Search")+std,["Timestamp","User","Type","Status","Details"],[
    [tm(12),"tenant@thingsboard.org","Updated",chip("Success","ok"),det],[tm(10080),"tenant@thingsboard.org","Added",chip("Success","ok"),det]])}
  if(T==="downlinks")return frame("Downlinks",std,["Created time","Type","Action","Entity ID","Status","Data"],[[tm(3),"DEVICE","ATTRIBUTES_UPDATED",'<span class="eg-tdmono">784f394c-42b6-…</span>',chip("Deployed","ok"),'<a class="eg-tdlink">View</a>']]);
  if(T==="manage entities"){var A=EDGE_ASG,cur=A.filter(function(a){return a[1]===S.asg})[0]||A[0],rc=cur[1]==="Rule chains",sing=cur[1].replace(/ies$/,"y").replace(/s$/,""),nm2=nm.replace(/[^0-9A-Za-z]+/g,"-");
    var RCN=["Edge Root Rule Chain","Edge Telemetry Processing","Edge Alarms","Edge RPC Handling","Edge Attributes Sync"],rows=[];
    for(var i=0;i<cur[2];i++)rows.push([tm(i*2880+30),rc?RCN[i%RCN.length]+(i===0?" (Root)":""):sing+" "+nm2+"-"+(i+1),rc?(i===0?"Yes":"No"):cur[4][i%cur[4].length]]);
    var nav='<nav class="eg-entnav ep-entnav" aria-label="Entity types"><tb-side-menu><ul class="tb-side-menu flex flex-col items-stretch justify-start">'+A.map(function(a){return '<li><tb-menu-link><a class="mdc-button mat-mdc-button-base mat-mdc-button mat-unthemed'+(a===cur?' tb-active':'')+'" data-asg="'+a[1]+'" href="javascript:void(0)">'+mi(a[0])+'<span class="mdc-button__label"><span>'+a[1]+'</span><span class="eg-mn">'+a[2]+'</span></span></a></tb-menu-link></li>'}).join("")+'</ul></tb-side-menu></nav>';
    return '<div class="ep-asg">'+nav+'<div class="ep-asgmain">'+frame(cur[1],ibtn("add","Assign "+cur[1].toLowerCase())+std,["Created time","Name",rc?"Root":cur[3]],rows,"No "+cur[1].toLowerCase()+" assigned to this edge")+'</div></div>'}
  if(T==="api keys")return frame("API keys",ibtn("add","Generate API key")+ibtn("search","Search")+std,["Created time","Description","Expiration time","Enabled"],[],"No API keys");
  if(T==="transport configuration")return '<div class="ep-form">'+field(["F","Transport type*",r.tt==="MQTT"?"MQTT":"Default"])+(r.tt==="MQTT"?field(["F","Telemetry topic filter","v1/devices/me/telemetry"])+field(["F","Attributes publish topic filter","v1/devices/me/attributes"]):'<div class="ep-note">Supports basic MQTT, HTTP and CoAP transport</div>')+'</div>';
  if(T==="device provisioning")return '<div class="ep-form">'+field(["F","Provision strategy","Disabled"])+'</div>';
  if(T==="application profiles & bulk actions")return frame("Application profiles",std,["Name","Type"],[],"No application profiles");
  if(T==="version control"){var vf=function(l,v){return '<label class="ep-ofield"><span class="l">'+l+'</span><input value="'+(v||"")+'"></label>'},vcb=function(l){return '<label class="ep-vccb">'+mi("check_box_outline_blank")+'<span>'+l+'</span></label>'};
    return '<div class="eg-tdframe ep-vcset"><div class="ep-vch"><b>Repository settings</b><span class="flex-1"></span>'+ibtn("help","Help")+'</div><div class="ep-vcb">'+vf("Repository URL*","")+vf("Default branch name","main")+vcb("Read-only")+vcb("Show merge commits")+
      '<div class="ep-vcsub">Authentication settings</div>'+sel("Authentication method*","Password / access token")+vf("Username","")+vf("Password / access token","")+
      '<div class="ep-vca"><button class="mdc-button mdc-button--outlined eg-tdbtn" type="button"><span class="mdc-button__label">Check access</span></button><button class="mdc-button mdc-button--unelevated ep-vcsave" type="button" disabled><span class="mdc-button__label">Save</span></button></div></div></div>'}
  return '<div class="eg-tdframe ep-vc"><div class="eg-tdempty">'+name+'</div></div>'}

function tabsNav(cls){return '<div class="eg-tabsbar"><button class="eg-tabarrow" data-tarr="-1" tabindex="-1">'+mi("chevron_left")+'</button><nav class="'+cls+'">'+E().tabs.map(function(t,i){return '<a data-tab="'+i+'"'+(i===S.tab?' class="active"':'')+'>'+t+'</a>'}).join("")+'</nav><button class="eg-tabarrow" data-tarr="1" tabindex="-1">'+mi("chevron_right")+'</button></div>'}
function editFabs(){return '<button class="ep-fab ep-fab-ok is-disabled" title="Apply changes" data-ep="apply">'+mi("done")+'</button><button class="ep-fab" title="Decline changes" data-ep="decline">'+mi("close")+'</button>'}
function bodyHtml(r,page){return S.tab===0||ED()?detailsBody(r,page):'<div class="ep-tabbody">'+tabDemo(E().tabs[S.tab],r)+'</div>'}
function renderDrawer(r){EDF=S.edit==="1";var dr=$("#egDrawer"),e=E();
  dr.innerHTML='<header class="tb-details-header"><div class="tb-details-titles"><span class="tb-details-title">'+r.n+'</span><span class="tb-details-sub">'+e.sub+'</span></div><span class="flex-1"></span>'+
    (ED()?editFabs():'<button class="tb-help-btn" title="Go to help page">'+mi("help")+'</button><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Close" data-ep="close">'+mi("close")+'</button><button class="ep-fab ep-fab-edit" title="Edit '+e.name.toLowerCase()+'" data-ep="edit">'+mi("edit")+'</button>')+'</header>'+
    (ED()?'':tabsNav("tb-details-tabs"))+'<div class="tb-details-body ep-body">'+bodyHtml(r,false)+'</div>';
  dr.classList.toggle("ep-editing",ED())}
function renderPage(r){EDF=S.edit==="1";var p=$("#epPage"),e=E();
  p.innerHTML='<header class="tb-page-head"><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Back" data-ep="back">'+mi("arrow_back")+'</button><div class="tb-page-titles"><div class="ep-ttl"><h2 class="tb-page-h2">'+r.n+'</h2>'+(ED()?'':'<button class="tb-help-btn ep-help-inline" title="Go to help page">'+mi("help")+'</button>')+'</div><span class="tb-page-sub">'+e.sub+'</span></div><span class="flex-1"></span>'+
    (ED()?editFabs():'<button class="ep-fab ep-fab-edit" title="Edit '+e.name.toLowerCase()+'" data-ep="edit">'+mi("edit")+'</button>')+'</header>'+
    (ED()?'':tabsNav("tb-page-tabs"))+'<div class="tb-page-body ep-body">'+bodyHtml(r,true)+'</div>';
  $(".eg-pagecard").classList.toggle("ep-editing",ED())}

/* @@V2@@ */

/* ================================================================
   ROUTING
   ================================================================ */
/* review 01.12: screen changes animate — the details page slides / fades in, and the list comes back the same way */
var LASTSCR=null;function screenAnim(){var cur=S.screen==="page"?"page":"list";if(LASTSCR&&LASTSCR!==cur){var el=$(cur==="page"?'.eg-screen[data-eg="page"] .eg-pagecard':'.eg-screen[data-eg="list"] .tb-entity-table-content');var gn=cur==="list"?$("#epGrpNav"):null;
    [el,gn].forEach(function(x){if(!x)return;x.classList.remove("ep-in");void x.offsetWidth;x.classList.add("ep-in")})}LASTSCR=cur}
/* review 01.12: the list never gets narrower than its toolbar needs (search, filter, refresh, add all visible) — the panel gives way */
var LISTMIN=420,DRAWERMIN=480; /* review 01.12: the details panel keeps at least 480px */
function railOn(){return hasGroupCol()&&(!!S.gcol||$(".tb-root").classList.contains("ep-gauto"))}
function listLeft(){return 8+(hasGroupCol()?(railOn()?72:220)+4:0)}
/* review 01.12: when the screen is too narrow for groups + list + panel (+ docked assistant), the group column folds to its rail
   and the list may go down to 360px — nothing overlaps */
/* audit 02.12: one place decides what gives way when the space gets tight, in this order:
   1 the docked assistant narrows (down to 320) · 2 groups fold to the rail · 3 the list narrows to 360 ·
   4 groups move into the title dropdown · 5 the assistant stops pushing the page and lies over it · 6 the panel covers the list */
function minContent(){var panel=S.screen==="panel"&&NEW()&&!PGLIST();return panel?8+360+4+DRAWERMIN+8:S.screen==="page"?560:8+360+8}
window.epMinContent=minContent;
function availW(){return innerWidth-$(".tb-main").getBoundingClientRect().left}
function fitLayout(){var root=$(".tb-root");if(!root)return;
  if(!NEW()){root.classList.remove("ep-gauto","ep-pfull","ep-aiover");root.style.removeProperty("--ep-lmin");if(GAUTO){GAUTO=false}return}
  var panel=S.screen==="panel"&&!PGLIST(),avail=availW(),docked=!!S.ai&&window.aiFloat&&!aiFloat();
  var over=docked&&avail-320<minContent();root.classList.toggle("ep-aiover",over);root.classList.toggle("ep-aion",docked&&!over);
  var aiEl=$("#epAi");if(aiEl)aiEl.classList.toggle("ep-aipover",over);
  var main=avail-(docked&&!over?(window.aiW?aiW():364):0);
  var grp=hasGroups()&&/^(col|tree)$/.test(S.gview||"col");
  var PW23=panel&&!S.splitW?Math.max(DRAWERMIN,Math.floor(main*2/3)):DRAWERMIN; /* 15.12: an opened entity takes 2/3 by default */
  var need=function(gw,lmin,pw){return 8+(gw?gw+4:0)+lmin+(panel?4+(pw||DRAWERMIN):0)+8};
  var gauto=grp&&need(72,360)>main,flip=gauto!==GAUTO;GAUTO=gauto;
  var col=grp&&!gauto,auto=col&&!S.gcol&&need(220,LISTMIN,(S.gview||"col")==="col"?PW23:0)>main; /* 15.12: with an entity open at 2/3 the groups column folds to the rail (not the tree — it has no rail) */root.classList.toggle("ep-gauto",auto);root.classList.toggle("ep-gcol",col&&(!!S.gcol||auto));
  var gw=col?(railOn()?72:220):0,lmin=need(gw,LISTMIN,PW23)>main?360:LISTMIN;if(need(gw,lmin,PW23)>main)lmin=Math.max(240,Math.floor(lmin-(need(gw,lmin,PW23)-main)));root.style.setProperty("--ep-lmin",lmin+"px");LISTMIN_EFF=lmin;
  root.classList.toggle("ep-pfull",panel&&need(0,360)>main);
  if(flip&&!fitLayout.busy){fitLayout.busy=1;setTimeout(function(){try{show()}finally{fitLayout.busy=0}},0)}}
var LISTMIN_EFF=420;
/* review 01.12: when a table in the panel needs horizontal scrolling and the list still has room to give,
   the splitter shows a green ‹ button instead of the dots — one click widens the panel just enough for the table */
function schedFit(){clearTimeout(window.__epFit);window.__epFit=setTimeout(checkFit,480)}
function fitTarget(){var dr=$("#egDrawer"),sp=$("#epSplitter");if(!dr||!sp||!NEW()||S.screen!=="panel"||PGLIST()||!dr.classList.contains("open"))return 0;
  var t=[].filter.call(dr.querySelectorAll(".eg-tdtbl,.ep-args"),function(x){return x.offsetParent})[0];if(!t)return 0;
  var over=t.scrollWidth-t.clientWidth;if(over<=1)return 0;
  var wa=$(".tb-workarea").getBoundingClientRect().width,maxDw=Math.floor(wa-(listLeft()+LISTMIN_EFF+4)),cur=Math.round(dr.getBoundingClientRect().width)+($(".tb-root").classList.contains("ep-pcard")?8:0);
  if(maxDw<=cur+8)return 0;return Math.min(maxDw,cur+over+4)}
function checkFit(){var sp=$("#epSplitter");if(!sp)return;var tg=fitTarget(),b=$(".ep-fitbtn",sp);sp.classList.toggle("ep-canfit",!!tg);
  if(tg&&!b){sp.insertAdjacentHTML("beforeend",'<button class="ep-fitbtn" type="button" title="Widen the panel to fit the table">'+mi("chevron_left")+'</button>')}
  if(!tg&&b)b.remove()}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".ep-fitbtn");if(!b)return;ev.stopPropagation();ev.preventDefault();var tg=fitTarget();if(!tg)return;S.splitW=tg;save();setDW(tg+"px");setTimeout(function(){fitTabs();checkFit()},480)},true);
document.addEventListener("pointerdown",function(ev){if(ev.target.closest&&ev.target.closest(".ep-fitbtn"))ev.stopPropagation()},true);
addEventListener("resize",schedFit);
window.epRelayout=function(){if(S.screen==="panel"&&NEW())setDW(PGLIST()?"calc(100% - 416px)":S.splitW?S.splitW+"px":"66.667%");else fitLayout();schedFit()};
addEventListener("resize",function(){clearTimeout(window.__epRL);window.__epRL=setTimeout(function(){epRelayout();navAutoLater()},60)});
/* the widest the docked assistant may get without squeezing the list / panel below their minimums */
window.epAiMax=function(){return Math.max(320,Math.min(720,Math.round(availW()-minContent())))};
function setDW(v){var root=$(".tb-root");if(!NEW()||PGLIST()){root.style.setProperty("--ep-dw",v);return}
  fitLayout();var left=listLeft();root.style.setProperty("--ep-dw","min(max("+v+", "+DRAWERMIN+"px), calc(100% - "+(left+LISTMIN_EFF+4)+"px))")}
function show(){
  var r=rec(),pg=S.screen==="page";
  $$(".eg-screen").forEach(function(s){s.classList.toggle("on",s.getAttribute("data-eg")===(pg?"page":"list"))});
  $(".tb-main").setAttribute("data-screen",pg?"page":"list");
  setMenu();crumbs(r);routerTabs();toolbar();renderList();
  var dr=$("#egDrawer");
  /* split screen (new versions): the list gives up its right part to the panel instead of being covered (Jira); Current keeps today's overlay */
  var root=$(".tb-root");root.classList.toggle("ep-split",NEW()&&S.screen==="panel");root.classList.toggle("ep-new",NEW());root.classList.toggle("ep-ef",V()==="c"||V()==="e"||V()==="f"||V()==="g");root.classList.toggle("ep-vg",V()==="g");root.classList.toggle("ep-bodyc",NEW()&&S.body==="cards"&&S.layout==="flat") /* 03.12 review: in the Cards layout details stay as rows (no grey + cards) */;root.classList.toggle("ep-pglist",PGLIST());root.classList.toggle("ep-r12",NEW()&&S.rad==="12");root.classList.toggle("ep-btnplat",NEW()&&S.btn==="plat");root.classList.toggle("ep-flat",NEW()&&S.layout==="flat");document.body.classList.toggle("ep-flatbody",NEW()&&S.layout==="flat");root.classList.toggle("ep-pcard",NEW()&&S.screen==="panel"&&(S.pstyle||"card")==="card");setDW(PGLIST()?"calc(100% - 416px)":S.splitW?S.splitW+"px":"100%");
  navAutoLater();
  var pc=$(".eg-pagecard");pc.classList.toggle("ep2-page",NEW());if(!NEW())pc.removeAttribute("data-ver");
  if(S.screen==="panel"){(ROWS()?renderDrawerD:NEW()?renderDrawer2:renderDrawer)(r);requestAnimationFrame(function(){dr.classList.add("open")});var rw=$('mat-row[data-row="'+S.row+'"]');if(rw)rw.classList.add("selected")}
  else dr.classList.remove("open");
  pageListOff();
  if(pg)(ROWS()?renderPageD:NEW()?renderPage2:renderPage)(r);
  document.title=E().title+" — Entity page prototype";
  renderControls();renderAI();screenAnim();clearTimeout(window.__epRL2);window.__epRL2=setTimeout(function(){if(window.epRelayout)epRelayout()},460);setTimeout(syncArrows,30);setTimeout(fitTabs,0);setTimeout(fitBar,0);schedFit()}
/* review 27.11: opening the split screen collapses the side menu to its mini mode; closing it brings the menu back (only if we collapsed it) */
/* review 02.12: the side menu starts collapsed (mini) and is never opened or closed automatically after that */
function navAutoLater(){if(window.__epNavInit)return;window.__epNavInit=1;var f=function(){setTimeout(function(){var sn=$("mat-sidenav.tb-site-sidenav"),tg=$("#egNavToggle");if(sn&&tg&&!sn.classList.contains("tb-collapsed"))tg.click();S.navAuto=0;save()},0)};if(document.readyState==="complete")f();else addEventListener("load",f,{once:true})}
function navAuto(on){}
function go(sc){S.screen=sc;if(sc!=="panel"&&sc!=="page")S.edit="0";save();show()}
window.epGoList=function(){S.edit="0";go("list")};
/* split divider: drag to resize the panel; double-click resets; the width is kept */
(function(){var sp=$("#epSplitter");if(!sp)return;var st=null;
  sp.addEventListener("pointerdown",function(ev){var wa=$(".tb-workarea").getBoundingClientRect();st={r:wa.right};sp.setPointerCapture(ev.pointerId);$(".tb-root").classList.add("ep-resizing");ev.preventDefault()});
  sp.addEventListener("pointermove",function(ev){if(!st)return;var wa=$(".tb-workarea").getBoundingClientRect(),w=Math.round(Math.max(DRAWERMIN,Math.min(wa.width-(listLeft()+LISTMIN_EFF+4),st.r-ev.clientX)));S.splitW=w;setDW(w+"px")});
  sp.addEventListener("pointerup",function(){if(!st)return;st=null;$(".tb-root").classList.remove("ep-resizing");save();fitTabs();schedFit()});
  sp.addEventListener("dblclick",function(){S.splitW=0;save();setDW("66.667%");setTimeout(fitTabs,400)})})();

/* tab strip arrows (mat-tab-header pagination): scroll by 3/4 of the visible width */
function syncArrows(){$$(".eg-tabsbar").forEach(function(b){var n=b.querySelector("nav"),a=b.querySelectorAll(".eg-tabarrow");if(!n)return;
  var over=n.scrollWidth>n.clientWidth+1;a.forEach(function(x){x.style.display=over?"":"none"});
  if(over){a[0].classList.toggle("off",n.scrollLeft<=0);a[1].classList.toggle("off",n.scrollLeft+n.clientWidth>=n.scrollWidth-1)}
  var act=n.querySelector("a.active");if(act&&!b.__sc){b.__sc=1;var l=act.offsetLeft,rr=l+act.offsetWidth;if(rr>n.scrollLeft+n.clientWidth)n.scrollLeft=rr-n.clientWidth+24}})}
addEventListener("resize",function(){clearTimeout(window.__epR);window.__epR=setTimeout(syncArrows,100)});

document.addEventListener("click",function(ev){var t=ev.target;
  if(t.closest(".pd,.pd-pop"))return;
  var row=t.closest("#egTable mat-row");
  if(row&&!t.closest(".mat-column-select,.mat-column-actions")){S.row=+row.getAttribute("data-row");resetTabs();go("panel");return}
  var tab=t.closest(".tb-details-tabs a,.tb-page-tabs a");if(tab){S.tab=+tab.getAttribute("data-tab");save();var sl=tab.closest(".eg-tabsbar").querySelector("nav").scrollLeft;show();var nb=$(S.screen==="page"?"#epPage .eg-tabsbar nav":"#egDrawer .eg-tabsbar nav");if(nb){nb.parentNode.__sc=1;nb.scrollLeft=sl;syncArrows()}return}
  var arr=t.closest(".eg-tabarrow");if(arr){var n=arr.parentNode.querySelector("nav");n.scrollBy({left:(+arr.getAttribute("data-tarr"))*n.clientWidth*.75,behavior:"smooth"});setTimeout(syncArrows,350);return}
  var b=t.closest("[data-ep]");if(b){var a=b.getAttribute("data-ep");
    if(a==="close"){S.editSec=-1;S.pmax=0;$(".tb-root").classList.remove("ep-pglist");$(".tb-root").classList.remove("ep-split");navAuto(false);$("#egDrawer").classList.remove("open");$$("mat-row.selected").forEach(function(x){x.classList.remove("selected")});S.screen="list";save();setTimeout(renderControls,0);return}
    if(a==="edit"){S.edit="1";save();show();return}
    if(a==="decline"||a==="apply"){S.edit="0";save();show();return}
    if(a==="ai"){S.ai=S.ai?0:1;save();renderAI();setTimeout(function(){try{dispatchEvent(new Event("resize"))}catch(e){}},50);return}
    if(a==="pmax"){S.pmax=S.pmax?0:1;save();show();return}
    /* review 01.12: the first breadcrumb level opens the whole list (All), not the last group */
    if(a==="grpback"){S.grp="";S.own="";save();show();return}
    if(a==="crumb0"){S.grp="";S.own="";S.edit="0";go("list");return}
    if(a==="back"){go("list");return}}
  var op=t.closest(".ep-abtn");if(op&&/Open details page/.test(op.textContent)){go("page");return}
},false);

/* @@INSPECTORS@@ */

/* ================================================================
   PROTOTYPE CONTROLS (dock): Spacing, Styles, Task, Reset, navigation, A/B (Entity, Screen, Mode), fold
   ================================================================ */
var pd=$("#pd");
(function(){var host=$("#pd .pd-left");if(!host)return;
  host.insertAdjacentHTML("afterbegin",'<div class="ep-dgrp">View</div>');
  /* review 27.11: Screen first, then Version, then Mode */
  var scr=$('[data-pd="screen"]',host);scr=scr&&scr.closest(".pd-seg");(scr||host).insertAdjacentHTML(scr?"afterend":"beforeend",'<div class="pd-seg ep-wrap" title="Current platform or a new version (research.md)"><span class="k">Version</span><span class="pd-segs"><button data-pd="ver" data-val="cur" title="As on thingsboard.cloud today">Current</button><button data-pd="ver" data-val="g" title="New style; every tab and every action of today’s platform, nothing grouped or hidden">G · All</button><button data-pd="ver" data-val="a" title="Summary + grouped tabs, panel and page">A · Summary</button><button data-pd="ver" data-val="b" title="Page: details in a right column">B · Columns</button><button data-pd="ver" data-val="c" title="Page: side navigation">C · Side nav</button><button data-pd="ver" data-val="d" title="Details as label | value rows, Edit per section, all actions in ⋮ (from Episodes prototype v3)">D · Rows</button><button data-pd="ver" data-val="e" title="Actions under the title; tabs by task: Details · Attributes · Latest telemetry · Alarms · Logic · Relations · Activity">E · Tasks</button><button data-pd="ver" data-val="f" title="Actions under the title; Overview first (key fields, latest telemetry, active alarms)">F · Overview</button><button data-pd="ver" data-val="h" title="Overview per entity type (as the Edge overview, no dashboard); header in the top bar; main action + ⋮">H · Overview</button></span><span class="ep-vnote"></span></div><div class="pd-seg ep-wrap ep-lstyle" title="Cards on a grey background, or one white surface with grey dividers"><span class="k">Layout</span><span class="pd-segs"><button data-pd="layout" data-val="cards">Cards</button><button data-pd="layout" data-val="flat">Flat</button></span></div><div class="pd-seg ep-wrap ep-bstyle2" title="Inside the panel / page: white, or a grey background with every section and table as a card"><span class="k">Content</span><span class="pd-segs"><button data-pd="body" data-val="plain">White</button><button data-pd="body" data-val="cards">Grey + cards</button></span></div><div class="pd-seg ep-wrap ep-pstyle" title="Side panel: attached to the edge or a card like the table"><span class="k">Panel</span><span class="pd-segs"><button data-pd="pstyle" data-val="card">Card</button><button data-pd="pstyle" data-val="edge">Attached</button></span></div><div class="pd-seg ep-wrap ep-rstyle" title="Corner radius of the cards"><span class="k">Corners</span><span class="pd-segs"><button data-pd="rad" data-val="8">8 px</button><button data-pd="rad" data-val="12">12 px</button></span></div><div class="pd-seg ep-wrap ep-bstyle" title="Button corners (height stays 28px)"><span class="k">Buttons</span><span class="pd-segs"><button data-pd="btn" data-val="8">8 px</button><button data-pd="btn" data-val="plat">Platform</button></span></div><div class="pd-seg ep-wrap ep-dstyle" title="Stress test: many more items everywhere"><span class="k">Data</span><span class="pd-segs"><button data-pd="data" data-val="normal">Normal</button><button data-pd="data" data-val="stress">Stress test</button></span></div><div class="pd-seg ep-wrap ep-gview" title="How the list picks a group"><span class="k">Groups</span><span class="pd-segs"><button data-pd="gview" data-val="col">Side column</button><button data-pd="gview" data-val="tree" title="Tree as Customers › Hierarchy: All › groups, customers › their groups">Hierarchy</button></span></div><div class="pd-seg ep-wrap" title="Edge: how assigned entities open"><span class="k">Manage entities</span><span class="pd-segs"><button data-pd="mng" data-val="tab">Tab</button><button data-pd="mng" data-val="menu">Menu → page</button></span></div><div class="pd-seg ep-wrap" title="Variant 3: actions in the header, or inside the Overview next to the data they act on"><span class="k">Actions</span><span class="pd-segs"><button data-pd="actpos" data-val="head">Header</button><button data-pd="actpos" data-val="ov" title="Work in progress">In overview · WIP</button></span></div><div class="pd-seg ep-wrap" title="Variant 3: pinned telemetry and attributes on the Overview"><span class="k">Pinned keys</span><span class="pd-segs"><button data-pd="pinv" data-val="plain" title="Value and age; the chart opens on demand">Values</button><button data-pd="pinv" data-val="arrival" title="When the data arrives: messages per 30 min over 24 h, interval and gaps">Arrival</button><button data-pd="pinv" data-val="timeline" title="One time axis: connection and every pinned key as a lane with each message as a point (as the Memfault device timeline)">Timeline</button><button data-pd="pinv" data-val="rows">Sparklines</button><button data-pd="pinv" data-val="cards">Cards + charts</button></span></div><div class="pd-seg ep-wrap" title="Timeline variant: points joined by lines, each message as a dot only, or plain area charts"><span class="k">Timeline</span><span class="pd-segs"><button data-pd="tlm" data-val="lines">Lines</button><button data-pd="tlm" data-val="pts">Points</button><button data-pd="tlm" data-val="chart">Charts</button></span></div><div class="pd-seg ep-wrap" title="Details on the Overview: one list of rows, or grouped into sections (General details, Connection, Organization, Firmware &amp; software)"><span class="k">Details</span><span class="pd-segs"><button data-pd="dvar" data-val="rows">Rows</button><button data-pd="dvar" data-val="sections">Sections</button></span></div><div class="pd-seg ep-wrap" title="Full page: the Details card on the right or on the left of the overview"><span class="k">Page details</span><span class="pd-segs"><button data-pd="pside" data-val="right">Right</button><button data-pd="pside" data-val="left">Left</button></span></div><div class="pd-seg ep-wrap" title="How a Details block is edited: Block — Edit in the block header, Save / Cancel under the fields (PatternFly full edit); Header — Save / Cancel take the place of Edit in the block header (SAP Fiori partial edit); Field — a pencil on each row edits that field alone, ✓ / ✕ next to it (Jira, Salesforce Lightning)"><span class="k">Edit style</span><span class="pd-segs"><button data-pd="edst" data-val="block">Block</button><button data-pd="edst" data-val="hdr">Header</button><button data-pd="edst" data-val="field">Field</button></span></div><div class="pd-seg ep-wrap" title="Connection &amp; data in the Timeline variant: every key as a lane on one time axis, or Connection on top and every chart as its own widget in a fixed grid (like a dashboard)"><span class="k">Data layout</span><span class="pd-segs"><button data-pd="pinl" data-val="lanes">Lanes</button><button data-pd="pinl" data-val="dash">Dashboard</button></span></div><div class="pd-seg ep-wrap" title="Group rows of the timeline (Telemetry, Alarms): on a grey ground or plain"><span class="k">Timeline groups</span><span class="pd-segs"><button data-pd="tlsub" data-val="grey">Grey</button><button data-pd="tlsub" data-val="plain">Plain</button></span></div><div class="pd-seg ep-wrap" title="Links to other entities (profile, groups, rule chain, related entities): plain links or outlined pills with an icon"><span class="k">Entity links</span><span class="pd-segs"><button data-pd="lkchip" data-val="text">Text</button><button data-pd="lkchip" data-val="pill">Pills</button></span></div><div class="pd-seg ep-wrap" title="A line of key facts under the header: Profile, Groups, Connection, Customer, ID"><span class="k">Header facts</span><span class="pd-segs"><button data-pd="hfacts" data-val="off">Off</button><button data-pd="hfacts" data-val="on">Chips</button><button data-pd="hfacts" data-val="strip">Strip</button></span></div><div class="pd-seg ep-wrap" title="Relations tab of a device / asset: diagram, parents and children as tables, or one flat list"><span class="k">Relations</span><span class="pd-segs"><button data-pd="relv" data-val="diagram">Diagram</button><button data-pd="relv" data-val="tables">Tables</button><button data-pd="relv" data-val="table">List</button></span></div><div class="pd-seg ep-wrap" title="Timeline data: Default shows everything; Real shows only what the platform can serve today (tech engineer, 09.12)"><span class="k">Timeline data</span><span class="pd-segs"><button data-pd="tlreal" data-val="demo">Default</button><button data-pd="tlreal" data-val="real" title="Connection from inactivity alarms, messages per hour, manual attribute changes, problem devices first">Real</button></span></div><div class="pd-seg ep-wrap" title="Details: which text carries the weight (500) — the values or the field names"><span class="k">Details text</span><span class="pd-segs"><button data-pd="dtw" data-val="val">Values 500</button><button data-pd="dtw" data-val="lbl">Labels 500</button></span></div><div class="pd-seg ep-wrap" title="Key properties: a Details card in the Overview, or a strip under the title on every tab (as Memfault)"><span class="k">Details</span><span class="pd-segs"><button data-pd="hstrip" data-val="card">Card</button><button data-pd="hstrip" data-val="strip">Strip</button></span></div>')})();
/* review 27.11: entities are not variants — a compact switcher in the dock bar, apart from A/B */
/* review 27.11: open by default; drag by the title, close with ×, the dock button shows / hides it; position is kept */
function entWin(){var w=$("#epEntPop");if(!w)return;w.classList.toggle("open",!!S.entOpen);
  if(S.entOpen){if(S.entPos)entPlace(S.entPos[0],S.entPos[1]);else entDefault()}}
/* review 27.11: with Variants & modes open by default, the Entity window starts right under it (it used to sit behind it on short screens) */
function entDefault(){var go=function(){var w=$("#epEntPop");if(!w||!S.entOpen||S.entPos)return;var v=$("#pd.pd-drw-on .pd-left"),y;
    if(v){var r=v.getBoundingClientRect();y=Math.round(r.bottom+8)}else y=null;
    if(y!==null){w.style.maxHeight=Math.max(200,innerHeight-y-88)+"px";entPlace(16,y)}else{w.style.maxHeight="";entPlace(16,innerHeight-w.offsetHeight-96)}};
  if(document.readyState==="complete")setTimeout(go,0);else addEventListener("load",function(){setTimeout(go,0)},{once:true})}
function entPlace(x,y){var w=$("#epEntPop");x=Math.max(8,Math.min(innerWidth-w.offsetWidth-8,x));y=Math.max(8,Math.min(innerHeight-w.offsetHeight-8,y));w.style.left=x+"px";w.style.top=y+"px";return [x,y]}
(function(){var w=$("#epEntPop");if(!w)return;var h=$(".ep-entdrag",w),st=null;
  $(".ep-entx",w).addEventListener("click",function(ev){ev.preventDefault();ev.stopPropagation();S.entOpen=0;save();entWin();renderControls()});
  h.addEventListener("pointerdown",function(ev){if(ev.target.closest(".ep-entx"))return;var r=w.getBoundingClientRect();st={dx:ev.clientX-r.left,dy:ev.clientY-r.top};h.setPointerCapture(ev.pointerId);w.classList.add("dragging");ev.preventDefault()});
  h.addEventListener("pointermove",function(ev){if(st)entPlace(ev.clientX-st.dx,ev.clientY-st.dy)});
  h.addEventListener("pointerup",function(){if(!st)return;var r=w.getBoundingClientRect();S.entPos=[Math.round(r.left),Math.round(r.top)];save();st=null;w.classList.remove("dragging")});
  addEventListener("resize",function(){if(S.entOpen){if(S.entPos)entPlace(S.entPos[0],S.entPos[1]);else entDefault()}})})();
(function(){var pop=$("#epEntPop .ep-entlist");if(!pop)return;
  pop.innerHTML=ENT_ORDER.map(function(g){return '<div class="ep-ecap2">'+g[0]+'</div>'+g[1].map(function(k){return '<button class="ep-entitem" data-pd="ent" data-val="'+k+'">'+ENT[k].name+'</button>'}).join("")}).join("")})();
function closePops(){$$(".pd-pop.open").forEach(function(p){p.classList.remove("open")})}
window.egClosePops=closePops;
function openPop(pop,anchor){closePops();pop.classList.add("open");var r=anchor.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  pop.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.right-pw))+"px";pop.style.top=Math.max(8,r.top-ph-10)+"px"}
/* review 01.12: two saved setups, switched by the 1 · 2 pill in the dock bar
   1 — Side panel · E · Card · 8 px · Stress test · Title dropdown
   2 — Side panel · D · Card · 8 px · Normal · Side column, LoRaWAN group, AM308 Room 101 on Alarms, AI docked */
var PRESETS={"1":{screen:"panel",ver:"g",pver:"g",gtab:"Details",pstyle:"card",rad:"8",gview:"tree",ai:0},
  "2":{screen:"panel",ver:"d",pver:"g",gtab:"Details",pstyle:"card",rad:"8",gview:"col",ai:0,gcol:0} /* review 10.12: preset 2 does not open the AI panel */,
  "3":{screen:"panel",ver:"h",pver:"h",gtab:"Overview",pstyle:"card",rad:"8",gview:"tree",ai:0} /* review 11.12: Hierarchy is the default group view */};
/* review 01.12: a setup changes only the view — the same entity, row, group and tab stay open (and the Data choice stays) */
function applyPreset(k){var p=PRESETS[k];if(!p)return;Object.keys(p).forEach(function(f){S[f]=p[f]});S.preset=k;S.dEdit=false;S.editSec=-1;S.pmax=0;
  save();show();renderAI();setTimeout(function(){try{dispatchEvent(new Event("resize"))}catch(e){}},60)}
function renderControls(){
  pd.classList.add("designer");pd.classList.toggle("folded",!!S.fold);
  $('[data-pd="spacing"]').classList.toggle("on",S.insp==="spacing");$('[data-pd="styles"]').classList.toggle("on",S.insp==="styles");
  /* side panel: only the versions that differ there (B and C change the details page only) */
  var panel=S.screen==="panel";
  var okv=S.screen==="page"?PAGEV:PANELV;$$('[data-pd="ver"]').forEach(function(x){x.style.display=okv.indexOf(x.getAttribute("data-val"))>=0?"":"none"});
  var ps=$(".ep-pstyle");if(ps)ps.style.display=panel&&NEW()?"":"none";var rs=$(".ep-rstyle");if(rs)rs.style.display=NEW()?"":"none";var gv=$(".ep-gview");if(gv)gv.style.display=NEW()?"":"none";var bs=$(".ep-bstyle");if(bs)bs.style.display=NEW()?"":"none";var ls=$(".ep-lstyle");if(ls)ls.style.display=NEW()?"":"none";var bs2=$(".ep-bstyle2");if(bs2)bs2.style.display=NEW()?"":"none";if(ps&&S.layout==="flat")ps.style.display="none";var vn=$(".ep-vnote");if(vn){vn.textContent=panel?"C changes only the details page.":"D is a side panel variant.";vn.style.display=""}
  var el=$("#epEntLbl");if(el)el.textContent=E().name;var eb=$(".ep-entbtn");if(eb)eb.classList.toggle("on",!!S.entOpen);
  $$(".pd-segs [data-val],.ep-eitem[data-val],.ep-entitem[data-val]").forEach(function(x){var k=x.getAttribute("data-pd"),cv=k==="edit"&&ROWS()?(typeof S.dEdit==="number"?"1":"0"):k==="edit"&&NEW()?(S.editSec>=0?"1":"0"):String(S[k]);if(k==="ver")cv=V();if(k==="pstyle")cv=S.pstyle||"card";if(k==="rad")cv=S.rad||"8";if(k==="btn")cv=S.btn||"8";if(k==="layout")cv=S.layout||"flat";if(k==="body")cv=S.body||"cards";if(k==="data")cv=S.data||"normal";if(k==="gview")cv=S.gview||"col";if(k==="actpos")cv=S.actpos||"head";if(k==="pinv")cv=S.pinv||"plain";if(k==="tlm")cv=S.tlm||"lines";var on=cv===x.getAttribute("data-val");x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false")})}
pd.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;var a=b.getAttribute("data-pd");if(!a)return;ev.preventDefault();
  if(b.hasAttribute("data-val")){var v=b.getAttribute("data-val");
    if(a==="ent"){S.ent=v;S.row=0;resetTabs();S.screen="list";save();show();return} /* 03.12 review: switching entity opens the full-width table, no item opened */
    if(a==="screen"){S.edit="0";go(v);return}
    if(a==="preset"){applyPreset(v);return}
    if(a==="ver"){if(S.screen==="page")S.pver=v;else S.ver=v;resetTabs();save();show();return}
    if(a==="edit"){if(v==="1"&&S.screen==="list")S.screen="panel";if(ROWS()){S.gtab=TABS()[0][0];S.sub="";S.dEdit=v==="1"?0:false}else if(NEW()){S.gtab="Details";S.sub="";S.editSec=v==="1"?(sections(rec())[0]||{i:0}).i:-1}else{S.edit=v;if(v==="1")S.tab=0}save();show();return}
    S[a]=v;save();show();return}
  if(a==="spacing"||a==="styles"){S.insp=S.insp===a?"":a;if(!S.insp)hideInsp();save();renderControls();return}
  if(a==="entmenu"){S.entOpen=S.entOpen?0:1;save();entWin();renderControls();return}
  if(a==="task"){var tp=$("#pdTaskPop");if(tp.classList.contains("open"))closePops();else openPop(tp,b);return}
  if(a==="reset"){/* 28.12: Reset gives the agreed defaults — the saved state is dropped and the page starts again, so every one-time default is applied (a bare clone of DEF left the A/B switches empty) */try{localStorage.removeItem(KEY)}catch(e){}try{location.hash=""}catch(e){}location.reload();return}
  if(a==="fold"){S.fold=S.fold?0:1;save();closePops();hideInsp();renderControls();return}});
document.addEventListener("click",function(ev){if(!ev.target.closest(".pd-pop,.pd"))closePops()});

show();
setTimeout(entWin,0);
/* review 01.12: the last breadcrumb picks the group from a dropdown (All + groups) */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-bcdd]");if(!b)return;ev.stopPropagation();
  if($(".ep2-menu.ep-grpmenu")){closeMenu();$$("[data-bcdd]").forEach(function(x){x.setAttribute("aria-expanded","false")});return}closeMenu();b.setAttribute("aria-expanded","true");var e=E(),gs=groupsOf(),cur=S.grp||"";
  var row=function(g,n){return '<button data-grp="'+q(g)+'"'+(g===cur?' class="on"':'')+'><span>'+(g||(GV()==="title"?"All "+e.title.toLowerCase():"All"))+'</span><span class="ep-mn">'+n+'</span></button>'};
  var m=document.createElement("div");m.className="tb-hmenu ep2-menu ep-grpmenu";m.innerHTML=row("",e.rows.length)+(gs.length?'<div class="tb-hmenu-sep"></div>'+gs.map(function(g){return row(g[0],g[1])}).join(""):"");
  document.body.appendChild(m);
  /* review 01.12: the menu opens right under the ▾ arrow, and scrolls when the list is long */
  var ar=(b.querySelector(".mat-icon")||b).getBoundingClientRect(),top=ar.bottom+4;m.style.top=top+"px";m.style.maxHeight=Math.max(200,innerHeight-top-16)+"px";m.style.overflowY="auto";
  var place=function(){m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,ar.left-8))+"px"};place();setTimeout(place,0) /* the menu upgrade (V5) keeps the right edge — place it again under the arrow */},true);
/* review 02.12: list columns by available width, not by fixed breakpoints — Name and State always, then the other columns
   in their order, Created time and the row actions last; a column shows only when its minimum width still fits */
function fitCols(){var t=$("#egTable .ep-tbl"),box=$('.eg-screen[data-eg="list"] .tb-entity-table-content');if(!t||!box)return;
  var on=NEW()&&!PGLIST();t.classList.toggle("ep-colfit",on);if(!on){$$("#egTable .ep-hide").forEach(function(x){x.classList.remove("ep-hide")});return}
  var e=E(),W=box.clientWidth-56,MIN={n:200,st:120,c:170,lbl:120,gw:90,gr:180},order=[];
  e.cols.forEach(function(c){if(c[0]==="n"||c[0]==="st")order.push(c[0])});
  if(e.cols.some(function(c){return c[0]==="c"}))order.push("c"); /* 03.12 review: Created time is back (after Name / State by priority) */
  e.cols.forEach(function(c){if(["n","st","c"].indexOf(c[0])<0)order.push(c[0])});
  /* the row actions never overlap the columns: all icons when Name (+ State) still fit next to them, otherwise one ⋮ */
  var full=e.racts.length*48+24,need=MIN.n+40+(order.indexOf("st")>=0?MIN.st:0),fold=e.racts.length>1&&(W-full<need||S.screen==="panel"), /* 17.12 review: with the side panel open the row actions always fold into one ⋮ */avail=W-(fold?64:full),used=0,show={actions:1},stop=false;
  order.forEach(function(k,i){var w=MIN[k]||150;if(k==="st"){show[k]=1;used+=w;return} /* review 14.12: State always shows as the status chip, never as a dot */if(!stop&&(i<1||used+w<=avail)){show[k]=1;used+=w}else stop=true});
  t.classList.toggle("ep-actfold",fold);
  /* the actions column gets exactly the room its icons need (inline !important beats the older width rules) */
  var aw=fold?64:full;$$("#egTable :is(mat-cell,mat-header-cell).mat-column-actions").forEach(function(c){c.style.setProperty("flex","0 0 "+aw+"px","important");c.style.setProperty("width",aw+"px","important");c.style.setProperty("min-width",aw+"px","important");c.style.setProperty("max-width",aw+"px","important")});
  $$("#egTable mat-header-cell, #egTable mat-cell").forEach(function(x){var m=(x.className.match(/mat-column-([a-z0-9]+)/i)||[])[1];if(!m||m==="select")return;x.classList.toggle("ep-hide",!show[m])})}
(function(){var ro=new ResizeObserver(function(){clearTimeout(window.__epFC);window.__epFC=setTimeout(fitCols,30)});
  function arm(){var b=$('.eg-screen[data-eg="list"] .tb-entity-table-content');if(b)ro.observe(b)}
  if(document.readyState==="complete")arm();else addEventListener("load",arm,{once:true})})();
/* review 02.12: selection bar — while rows are checked the list toolbar becomes the platform's green "N selected" bar */
function selBar(){var tb=$('.eg-screen[data-eg="list"] .mat-mdc-table-toolbar');if(!tb)return;var n=$$("#egTable mat-row.eg-rowchk").length,bar=$(".ep-selbar",tb),e=E();
  if(!n){if(bar)bar.remove();return}
  var lbl=n+" "+(n===1?e.name.toLowerCase():e.title.toLowerCase())+" selected";
  if(!bar){tb.insertAdjacentHTML("beforeend",'<div class="ep-selbar"><span class="ep-selt"></span><span class="flex-1"></span><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Delete selected">'+mi("delete")+'</button></div>');bar=$(".ep-selbar",tb)}
  $(".ep-selt",bar).textContent=lbl}
document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest("#egTable mat-checkbox"))setTimeout(selBar,0)});
/* 03.12 review: row selection in the tab tables (details side); list selection and details selection exclude each other */
function tdSel(fr){var n=fr.querySelectorAll("tbody tr.ep-tdchk").length,all=fr.querySelectorAll("tbody tr").length,hd=fr.querySelector(".eg-tdhead"),bar=hd&&hd.querySelector(".ep-tdselbar");
  var hb=fr.querySelector("thead .eg-tdbox");if(hb){hb.classList.toggle("on",n>0&&n===all);hb.classList.toggle("ind",n>0&&n<all)}
  if(!hd)return;if(!n){if(bar)bar.remove();return}
  if(!bar){hd.insertAdjacentHTML("beforeend",'<div class="ep-selbar ep-tdselbar"><span class="ep-selt"></span><span class="flex-1"></span><button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Delete selected">'+mi("delete")+'</button></div>');bar=hd.querySelector(".ep-tdselbar")}
  bar.querySelector(".ep-selt").textContent=n+" selected"}
function selSync(){var root=$(".tb-root");if(!root)return;
  root.classList.toggle("ep-lsel",$$("#egTable mat-row.eg-rowchk").length>0);
  root.classList.toggle("ep-dsel",$$(":is(#egDrawer,#epPage) .eg-tdtbl tbody tr.ep-tdchk").length>0)}
document.addEventListener("click",function(ev){var t=ev.target,root=$(".tb-root");
  if(root&&root.classList.contains("ep-dsel")&&t.closest&&t.closest("#egTable mat-checkbox,#egTable .mat-column-select")){ev.preventDefault();ev.stopPropagation();return}
  var cb=t.closest&&t.closest(".eg-tdtbl .eg-tdcb");
  if(cb){ev.stopPropagation();if(root&&root.classList.contains("ep-lsel"))return;var fr=cb.closest(".eg-tdframe"),rows=fr.querySelectorAll("tbody tr");
    if(cb.closest("thead")){var on=fr.querySelectorAll("tbody tr.ep-tdchk").length<rows.length;[].forEach.call(rows,function(r){r.classList.toggle("ep-tdchk",on);var b=r.querySelector(".eg-tdbox");if(b)b.classList.toggle("on",on)})}
    else{var tr=cb.closest("tr"),on2=!tr.classList.contains("ep-tdchk");tr.classList.toggle("ep-tdchk",on2);var bx=tr.querySelector(".eg-tdbox");if(bx)bx.classList.toggle("on",on2)}
    tdSel(fr);selSync();return}
  setTimeout(selSync,0)},true);
/* review 02.12: information items of the platform panels — info notes, dark command blocks, image placeholders */
function infoBox(t,v){return '<div class="ep-info">'+mi("info_outline")+'<div>'+(t?'<b>'+t+'</b><br>':'')+v+'</div></div>'}
function cmdBox(v){return '<div class="ep-cmd"><button class="mdc-button ep-cmdcopy" title="Copy">'+mi("content_copy")+'<span>Copy</span></button><pre>'+String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</pre></div>'}
window.infoBox=infoBox;window.cmdBox=cmdBox;
})();



