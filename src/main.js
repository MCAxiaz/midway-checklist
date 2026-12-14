import "./style.css";
import {HEROES,EFF,COMP,SHARED,SPOOL,POOL,NOTE,ANT,PARTS,LOCAL,ICON,ATTR} from "./data.js";

const KEY="midway-checklist-v1";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
let got=new Set();
try{got=new Set(JSON.parse(localStorage.getItem(KEY)||"[]"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...got]))}catch(e){}};
const $=id=>document.getElementById(id);

// exclusive souvenirs
const EX=HEROES.flatMap(([h,c,l])=>l.split("|").map(n=>({id:"s:"+slug(n),n,h,c})));
const CDN="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/";
const hImg=c=>`${CDN}heroes/${c}.png`;
// local icons: public/icons/antiques, public/icons/souvenirs/shared and public/icons/souvenirs/hero/<hero>
const IDIR=Object.fromEntries([...Object.keys(LOCAL).map(n=>[n,"antiques"]),...SHARED.map(n=>[n,"souvenirs/shared"]),...HEROES.flatMap(([h,,l])=>l.split("|").map(n=>[n,"souvenirs/hero/"+slug(h)]))]);
const sImg=n=>`<img class="ic" loading="lazy" alt="" src="icons/${IDIR[n]}/${slug(n)}.png" data-n="${esc(n)}">`;
const ph=n=>`<span class="ic ph" aria-hidden="true">${esc(n.split(/[\s-]+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0]).join(""))}</span>`;
const iImg=n=>LOCAL[n]?sImg(n):`<img class="ic" loading="lazy" alt="" src="${CDN}items/${ICON[n]||n.toLowerCase().replace(/'/g,"").replace(/[^a-z0-9]+/g,"_")}.png" data-n="${esc(n)}">`;
const hid=h=>"h:"+slug(h);
const SH=SHARED.map(n=>({id:"s:"+slug(n),n}));
const ALLS=[...EX,...SH];
// Vambrace is a step to Apex, which every hero can build
const inPool=(h,a)=>a==="Vambrace"||POOL[h].includes(a);
const sPool=(h,n)=>SPOOL[h].includes(SHARED.indexOf(n));

const HN=HEROES.map(([h])=>h);
const card=(id,n,img)=>`<label class="item${got.has(id)?" on":""}" data-id="${id}"><input type="checkbox" ${got.has(id)?"checked":""}>${img}<span class="nm">${esc(n)}</span></label>`;
const tile=(id,n,img)=>`<label class="t${got.has(id)?" on":""}" data-id="${id}"><input type="checkbox" aria-label="${esc(n)}" ${got.has(id)?"checked":""}>${img}</label>`;
const aid=n=>"a:"+slug(n);
// what one hero can get: antiques in its pool, its own souvenirs, shared souvenirs in its pool
const HI=Object.fromEntries(HN.map(h=>[h,{ants:ANT.filter(a=>inPool(h,a[0])),ex:EX.filter(o=>o.h===h),sh:SH.filter(o=>sPool(h,o.n))}]));
const n0=ids=>ids.filter(i=>got.has(i)).length;
let cur=HN[0];
try{const s=localStorage.getItem(KEY+":hero");if(HI[s])cur=s}catch(e){}

$("oX").style.setProperty("--n",Math.max(...HEROES.map(x=>x[2].split("|").length)));
function drawC(){
  stale.C=false;
  const ok=id=>!(hideH&&got.has(id));
  const a=ANT.filter(([n])=>ok(aid(n)));
  $("oA").innerHTML=a.map(([n])=>tile(aid(n),n,iImg(n))).join("");
  const s=SH.filter(o=>ok(o.id));
  $("oS").innerHTML=s.map(o=>tile(o.id,o.n,sImg(o.n))).join("");
  let nx=0;
  // one row per primary attribute, like the hero picker
  $("oX").innerHTML=ATTR.map(([t,k,hs])=>{
    const boxes=hs.map(h=>{
      const c=HEROES.find(x=>x[0]===h)[1],l=EX.filter(o=>o.h===h&&ok(o.id));nx+=l.length;
      return l.length?`<div class="hx" data-hx="${esc(h)}"><img src="${hImg(c)}" alt="${esc(h)}" title="${esc(h)}" loading="lazy">${l.map(o=>tile(o.id,o.n,sImg(o.n))).join("")}</div>`:"";
    }).join("");
    return boxes?`<div class="xa" role="group" aria-label="${t}"><img src="${CDN}icons/hero_${k}.png" alt="${t}" title="${t}"><div class="xg">${boxes}</div></div>`:"";
  }).join("");
  for(const[k,n]of[["oA",a.length],["oS",s.length],["oX",nx]])if(!n)$(k).innerHTML='<p class="empty">All collected.</p>';
  countsC();
}
function countsC(){
  $("cA").textContent=`${n0(ANT.map(a=>aid(a[0])))} / ${ANT.length}`;
  $("cS").textContent=`${n0(SH.map(o=>o.id))} / ${SH.length}`;
  $("cX").textContent=`${n0(EX.map(o=>o.id))} / ${EX.length}`;
  $("cV").textContent=`${n0(ALLS.map(o=>o.id))} / ${ALLS.length}`;
}
function drawPick(){
  const pk=([h,c])=>{
    const d5=got.has(hid(h));
    return`<button type="button" class="pk${d5?" d5":""}" data-pk="${esc(h)}" aria-pressed="${h===cur}" title="${esc(h)}"><img src="${hImg(c)}" alt="${esc(h)}${d5?", beaten on difficulty 5":""}" loading="lazy"></button>`;
  };
  $("pick").innerHTML=ATTR.map(([t,k,l])=>`<div class="att" role="group" aria-label="${t}"><img src="${CDN}icons/hero_${k}.png" alt="${t}" title="${t}"><div class="picker">${l.map(h=>pk(HEROES.find(x=>x[0]===h))).join("")}</div></div>`).join("");
}
function drawHero(){
  stale.H=false;
  const h=cur,c=HEROES.find(x=>x[0]===h)[1],I=HI[h],d5=got.has(hid(h));
  const parts=Object.keys(PARTS).filter(p=>USED[p].some(a=>inPool(h,a)));
  $("hp").innerHTML=`<h3><img src="${hImg(c)}" alt=""${d5?' class="d5"':""}><span class="hn">${esc(h)}</span><button type="button" class="d5b" aria-pressed="${d5}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/></svg>Beat D5</button></h3>
${sec("h4","gg","Antiques",I.ants.map(a=>aid(a[0])),I.ants.filter(a=>!(hideH&&got.has(aid(a[0])))).map(([nm])=>card(aid(nm),nm,iImg(nm))))}
<h5 class="gh">Parts</h5><div class="grid">${parts.map(p=>`<div class="item part" tabindex="0" data-id="p:${slug(p)}">${iImg(p)}<span class="nm">${esc(p)}</span></div>`).join("")}</div>
<h4 class="gg">Souvenirs <span class="ct" data-sec="${[...I.ex,...I.sh].map(o=>o.id).join(" ")}"></span></h4>
${sec("h5","gh","Hero souvenirs",I.ex.map(o=>o.id),I.ex.filter(o=>!(hideH&&got.has(o.id))).map(o=>card(o.id,o.n,sImg(o.n))))}
${sec("h5","gh","Shared souvenirs",I.sh.map(o=>o.id),I.sh.filter(o=>!(hideH&&got.has(o.id))).map(o=>card(o.id,o.n,sImg(o.n))))}`;
  countsH();
}
let hideH=false;
const stale={C:false,H:false};
for(const k of["mC","mH"])$(k).addEventListener("input",e=>{hideH=$("mC").checked=$("mH").checked=e.target.checked;drawC();drawHero()});
const sec=(tag,cls,t,ids,cards)=>`<${tag} class="${cls}">${t} <span class="ct" data-sec="${ids.join(" ")}">${n0(ids)} / ${ids.length}</span></${tag}>${cards.length?`<div class="grid">${cards.join("")}</div>`:'<p class="empty">All collected.</p>'}`;
function countsH(){
  document.querySelectorAll("[data-sec]").forEach(s=>{const l=s.dataset.sec.split(" ");s.textContent=`${n0(l)} / ${l.length}`});
}
// right-click (or the context menu key) on a hero toggles Beat D5
// Beat D5: set from the hero card button, or by right-clicking (or the context menu key on) a hero tile
function toggleD5(h){
  const id=hid(h),on=!got.has(id);on?got.add(id):got.delete(id);save();
  const f=document.activeElement?.dataset?.pk;drawPick();stats();
  if(f)document.querySelector(`[data-pk="${CSS.escape(f)}"]`).focus();
  if(h===cur){$("hp").querySelector(".d5b").setAttribute("aria-pressed",on);$("hp").querySelector("h3 img").classList.toggle("d5",on)}
}
$("pick").addEventListener("contextmenu",e=>{const b=e.target.closest("[data-pk]");if(!b)return;e.preventDefault();toggleD5(b.dataset.pk)});
$("hp").addEventListener("click",e=>{if(e.target.closest(".d5b"))toggleD5(cur)});
$("pick").addEventListener("click",e=>{const b=e.target.closest("[data-pk]");if(!b)return;cur=b.dataset.pk;try{localStorage.setItem(KEY+":hero",cur)}catch(x){}
  document.querySelectorAll("[data-pk]").forEach(x=>x.setAttribute("aria-pressed",x===b));drawHero()});

const cImg=n=>COMP[n]?`<img alt="" src="${CDN}items/${COMP[n]}.png">`:iImg(n).replace(' class="ic"','').replace('class="ic ph"','class="ph"');
const chip=(c,mk)=>{const k=/^(\d+) (.*)$/.exec(c),n=k?k[2]:c;return`<span class="c${mk?" mk":""}">${cImg(n)}${k?k[1]+" × ":""}${esc(n)}</span>`};
// mark: a part to highlight, with its own recipe, inside the path
const list=(r,mark)=>`<div class="path">${r.split("+").map(x=>x.trim()).map(c=>chip(c,c===mark)+(PARTS[c]?`<div class="sub${c===mark?" mk":""}">${list(PARTS[c],mark)}</div>`:"")).join("")}</div>`;
const path=(r,mark)=>r.split("|").map(x=>list(x,mark)).join('<div class="or">or</div>');
const PBY=Object.fromEntries(Object.keys(PARTS).map(n=>["p:"+slug(n),n]));
const USED=Object.fromEntries(Object.keys(PARTS).map(n=>[n,ANT.filter(a=>a[1].split(/[+|]/).some(c=>c.trim()===n)).map(a=>a[0])]));
const ANTBY=Object.fromEntries(ANT.map(a=>[aid(a[0]),a]));
const SVBY=Object.fromEntries(ALLS.map(o=>[o.id,o]));
// heroes that can be offered an antique or shared souvenir, in picker order
const whoGets=can=>`<div class="lab">Heroes</div><div class="who">${ATTR.flatMap(([,,l])=>l).filter(can).map(h=>`<img src="${hImg(HEROES.find(x=>x[0]===h)[1])}" alt="${esc(h)}" title="${esc(h)}">`).join("")}</div>`;
function tipHtml(id){
  const o=SVBY[id];
  if(o){const e=EFF[o.n];return`<b>${esc(o.n)}</b>${e?esc(e[0]):""}${e&&e[1]?`<small>${esc(e[1])}</small>`:""}${SHARED.includes(o.n)?whoGets(h=>sPool(h,o.n)):""}`}
  // a part: the full build path of each antique it goes into for the selected hero, with the part marked
  const pn=PBY[id];if(pn)return`<b>${esc(pn)}</b>${USED[pn].filter(a=>inPool(cur,a)).map(a=>`<div class="path tree">${chip(a)}<div class="sub">${path(ANTBY[aid(a)][1],pn)}</div></div>`).join("")}`;
  const a=ANTBY[id];if(a)return`<b>${esc(a[0])}</b>${esc(a[2])}<div class="lab">Build path</div>${path(a[1])}${NOTE[a[0]]?`<small>${esc(NOTE[a[0]])}</small>`:""}${whoGets(h=>inPool(h,a[0]))}`;
  return"";
}
const tip=$("tip");
let tipT=0,tipFor=null,tipOff=0;
function showTip(it,now){
  if(it===tipFor&&!tip.hidden)return;
  clearTimeout(tipT);tipFor=it;
  const warm=!tip.hidden||Date.now()-tipOff<300;
  if(now||warm)renderTip(it,!warm);else tipT=setTimeout(()=>renderTip(it,true),150);
}
function renderTip(it,fade){
  const h=tipHtml(it.dataset.id);if(!h){tip.hidden=true;return}
  tip.innerHTML=h;tip.classList.toggle("fade",fade);tip.hidden=false;
  const r=it.getBoundingClientRect(),t=tip.getBoundingClientRect();
  let y=r.bottom+8;if(y+t.height>innerHeight-8)y=Math.max(8,r.top-t.height-8);
  tip.style.top=y+"px";tip.style.left=Math.max(12,Math.min(r.left,innerWidth-t.width-12))+"px";
}
const hideTip=()=>{clearTimeout(tipT);tipFor=null;if(!tip.hidden)tipOff=Date.now();tip.hidden=true};
const TIPS=".item,.t";
document.addEventListener("mouseover",e=>{const it=e.target.closest(TIPS);it?showTip(it):hideTip()});
document.addEventListener("focusin",e=>{const it=e.target.closest(TIPS);it?showTip(it,true):hideTip()});
document.addEventListener("focusout",hideTip);
addEventListener("scroll",hideTip,{passive:true});
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()});
function stats(){
  const a=n0(ANT.map(x=>aid(x[0]))),s=n0(ALLS.map(o=>o.id)),h=n0(HN.map(hid));
  $("sA").textContent=`${a} / 22`;$("bA").style.transform=`scaleX(${Math.min(a/22,1)})`;
  $("sS").textContent=`${s} / ${ALLS.length}`;$("bS").style.transform=`scaleX(${s/ALLS.length})`;
  $("sH").textContent=`${h} / ${HN.length}`;$("bH").style.transform=`scaleX(${h/HN.length})`;
}
const draw=()=>{drawC();drawPick();drawHero();stats()};

document.addEventListener("change",e=>{
  const it=e.target.closest("[data-id]");if(!it||!e.target.matches("input[type=checkbox]"))return;
  const id=it.dataset.id,on=e.target.checked;
  on?got.add(id):got.delete(id);
  save();
  // update every copy of this item in place, so focus stays where it is
  document.querySelectorAll(`[data-id="${id}"]`).forEach(x=>{x.classList.toggle("on",on);const c=x.querySelector("input");if(c)c.checked=on});
  // with Hide collected on, a newly ticked item stays where it is until the view is next drawn, so nothing moves under the pointer
  if(hideH)stale.C=stale.H=true;
  countsC();countsH();stats();
});
// tabs: each tab keeps its own scroll position; the hash names the open tab without adding history entries
const TABS={C:"collection",H:"heroes"},pos={};
let tab="";
const fromHash=()=>location.hash==="#heroes"?"H":"C";
// scroll position that puts the top of a panel just under the sticky bar
const panelTop=k=>$(TABS[k]).getBoundingClientRect().top+scrollY-document.querySelector("nav.tabs").offsetHeight-8;
function show(k,user){
  if(k===tab){if(user)scrollTo(0,Math.min(scrollY,panelTop(k)));return}
  const first=!tab;
  if(tab)pos[tab]=scrollY;
  tab=k;
  for(const t of "CH"){$(TABS[t]).hidden=t!==k;$("t"+t).setAttribute("aria-selected",t===k);$("t"+t).tabIndex=t===k?0:-1}
  if(user)history.replaceState(null,"","#"+TABS[k]);
  hideTip();
  if(stale[k])(k==="C"?drawC:drawHero)();
  if(first)return;
  // back to where you were, or on a first visit, keep the bar in place without jumping to the header
  scrollTo(0,pos[k]!=null?pos[k]:Math.min(scrollY,panelTop(k)));
}
for(const t of "CH")$("t"+t).addEventListener("click",()=>show(t,true));
document.querySelector("[role=tablist]").addEventListener("keydown",e=>{
  const order=["C","H"],i=order.indexOf(tab);
  const j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:order.length-1}[e.key];
  if(j==null)return;
  e.preventDefault();
  const k=order[(j+order.length)%order.length];
  show(k,true);$("t"+k).focus();
});
addEventListener("hashchange",()=>show(fromHash(),false));
// a missing icon becomes a letter badge
document.addEventListener("error",e=>{const t=e.target;if(t.tagName==="IMG"&&t.dataset.n&&!t.dataset.f){t.dataset.f=1;t.outerHTML=ph(t.dataset.n)}},true);

// copy / load progress
const dlg=$("dlg");
let mode="";
function open(m){
  mode=m;$("dM").textContent="";
  if(m==="x"){$("dT").textContent="Copy progress";$("dN").hidden=true;$("dX").value=btoa(unescape(encodeURIComponent(JSON.stringify([...got]))));$("dX").readOnly=true;$("dCopy").hidden=false;$("dOk").hidden=true}
  else{$("dT").textContent="Load progress";$("dN").hidden=false;$("dN").textContent="Paste a progress code. It replaces what is ticked now.";$("dX").value="";$("dX").readOnly=false;$("dCopy").hidden=true;$("dOk").hidden=false}
  dlg.showModal();
}
$("exp").addEventListener("click",()=>open("x"));
$("imp").addEventListener("click",()=>open("i"));
$("dC").addEventListener("click",()=>dlg.close());
$("dCopy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("dX").value);$("dM").textContent="Copied."}catch(e){$("dX").select();$("dM").textContent="Copy failed. Select the code and copy it by hand."}});
$("dOk").addEventListener("click",()=>{
  try{const arr=JSON.parse(decodeURIComponent(escape(atob($("dX").value.trim()))));if(!Array.isArray(arr))throw 0;got=new Set(arr.filter(x=>typeof x==="string"));save();draw();dlg.close()}
  catch(e){$("dM").textContent="That code isn't valid. Paste the full code from Copy progress."}
});

show(fromHash(),false);draw();
