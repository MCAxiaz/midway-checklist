import "./style.css";
import {HEROES,EFF,SHARED,SPOOL,POOL,ANT,AFX,PARTS,ATTR,COST,RCP} from "./data.js";

const KEY="midway-checklist-v1";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// lower case, no apostrophes, other symbols as spaces, so "devils will" finds Devil's Will
// a count in a right-aligned box as wide as its total, so the text does not move as the count changes
const cnt=(n,t)=>`<span class="n" style="width:${String(t).length}ch">${n}</span> / ${t}`;
const fold=s=>s.toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
let got=new Set();
try{got=new Set(JSON.parse(localStorage.getItem(KEY)||"[]"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...got]))}catch(e){}};
const $=id=>document.getElementById(id);

// exclusive souvenirs
const EX=HEROES.flatMap(([h,l])=>l.split("|").map(n=>({id:"s:"+slug(n),n,h})));
// icons, all served from public/icons:
// heroes/<hero>, attributes/<attribute>, antiques/<antique or part>, items/<Dota item>,
// souvenirs/shared/<souvenir> and souvenirs/hero/<hero>/<souvenir>
const icon=p=>`icons/${p}.webp`;
const hImg=h=>icon("heroes/"+slug(h));
const aImg=k=>icon("attributes/"+k);
const ANTN=new Set([...ANT.map(a=>a[0]),...Object.keys(PARTS)]);
const IDIR=Object.fromEntries([...SHARED.map(n=>[n,"souvenirs/shared"]),...HEROES.flatMap(([h,l])=>l.split("|").map(n=>[n,"souvenirs/hero/"+slug(h)]))]);
const sImg=n=>`<img class="ic" loading="lazy" alt="" src="${icon(IDIR[n]+"/"+slug(n))}" data-n="${esc(n)}">`;
const iImg=n=>`<img class="ic" loading="lazy" alt="" src="${icon((ANTN.has(n)?"antiques/":"items/")+slug(n))}" data-n="${esc(n)}">`;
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
// a part has nothing to collect: a plain tile that only shows its details
const ptile=n=>`<div class="t part" tabindex="0" role="img" aria-label="${esc(n)}" data-id="p:${slug(n)}">${iImg(n)}</div>`;
// what one hero can get: antiques in its pool, its own souvenirs, shared souvenirs in its pool
const HI=Object.fromEntries(HN.map(h=>[h,{ants:ANT.filter(a=>inPool(h,a[0])),ex:EX.filter(o=>o.h===h),sh:SH.filter(o=>sPool(h,o.n))}]));
const n0=ids=>ids.filter(i=>got.has(i)).length;
let cur=HN[0];
try{const s=localStorage.getItem(KEY+":hero");if(HI[s])cur=s}catch(e){}

$("oX").style.setProperty("--n",Math.max(...HEROES.map(x=>x[1].split("|").length)));
function drawC(){
  stale.C=false;
  const ok=id=>!(hideH&&got.has(id));
  // search: antiques by name or recipe item, souvenirs by name, hero souvenirs also by hero
  const q=fold($("qC").value),has=t=>!q||fold(t).includes(q);
  const mA=ANT.filter(([n,r])=>has(n+" "+r)),mS=SH.filter(o=>has(o.n)),mX=EX.filter(o=>has(o.h)||has(o.n));
  const a=mA.filter(([n])=>ok(aid(n)));
  $("oA").innerHTML=a.map(([n])=>tile(aid(n),n,iImg(n))).join("");
  const p=Object.keys(PARTS).filter(n=>has(n+" "+PARTS[n]));
  $("oP").innerHTML=p.length?p.map(ptile).join(""):'<p class="empty">No matches.</p>';
  const s=mS.filter(o=>ok(o.id));
  $("oS").innerHTML=s.map(o=>tile(o.id,o.n,sImg(o.n))).join("");
  let nx=0;
  // one row per primary attribute, like the hero picker
  $("oX").innerHTML=ATTR.map(([t,k,hs])=>{
    const boxes=hs.map(h=>{
      const l=mX.filter(o=>o.h===h&&ok(o.id));nx+=l.length;
      return l.length?`<div class="hx" data-hx="${esc(h)}"><img src="${hImg(h)}" alt="${esc(h)}" title="${esc(h)}" loading="lazy">${l.map(o=>tile(o.id,o.n,sImg(o.n))).join("")}</div>`:"";
    }).join("");
    return boxes?`<div class="xa" role="group" aria-label="${t}"><img src="${aImg(k)}" alt="${t}" title="${t}"><div class="xg">${boxes}</div></div>`:"";
  }).join("");
  for(const[k,n,m]of[["oA",a.length,mA.length],["oS",s.length,mS.length],["oX",nx,mX.length]])if(!n)$(k).innerHTML=`<p class="empty">${m?"All collected.":"No matches."}</p>`;
  countsC();
}
function countsC(){
  $("cA").innerHTML=cnt(n0(ANT.map(a=>aid(a[0]))),ANT.length);
  $("cS").innerHTML=cnt(n0(SH.map(o=>o.id)),SH.length);
  $("cX").innerHTML=cnt(n0(EX.map(o=>o.id)),EX.length);
  $("cV").innerHTML=cnt(n0(ALLS.map(o=>o.id)),ALLS.length);
}
function drawPick(){
  const pk=h=>{
    const d5=got.has(hid(h));
    return`<button type="button" class="pk${d5?" d5":""}" data-pk="${esc(h)}" aria-pressed="${h===cur}" title="${esc(h)}"><img src="${hImg(h)}" alt="${esc(h)}${d5?", beaten on difficulty 5":""}" loading="lazy"></button>`;
  };
  $("pick").innerHTML=ATTR.map(([t,k,l])=>`<div class="att" role="group" aria-label="${t}"><img src="${aImg(k)}" alt="${t}" title="${t}"><div class="picker">${l.map(pk).join("")}</div></div>`).join("");
}
function drawHero(){
  stale.H=false;
  const h=cur,I=HI[h],d5=got.has(hid(h));
  const parts=Object.keys(PARTS).filter(p=>USED[p].some(a=>inPool(h,a)));
  $("hp").innerHTML=`<h3><img src="${hImg(h)}" alt=""${d5?' class="d5"':""}><span class="hn">${esc(h)}</span><button type="button" class="d5b" aria-pressed="${d5}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/></svg>Beat D5</button></h3>
${sec("h4","gg","Antiques",I.ants.map(a=>aid(a[0])),I.ants.filter(a=>!(hideH&&got.has(aid(a[0])))).map(([nm])=>card(aid(nm),nm,iImg(nm))))}
<h5 class="gh">Parts</h5><div class="grid">${parts.map(p=>`<div class="item part" tabindex="0" data-id="p:${slug(p)}">${iImg(p)}<span class="nm">${esc(p)}</span></div>`).join("")}</div>
<h4 class="gg">Souvenirs <span class="ct" data-sec="${[...I.ex,...I.sh].map(o=>o.id).join(" ")}"></span></h4>
${sec("h5","gh","Hero souvenirs",I.ex.map(o=>o.id),I.ex.filter(o=>!(hideH&&got.has(o.id))).map(o=>card(o.id,o.n,sImg(o.n))))}
${sec("h5","gh","Shared souvenirs",I.sh.map(o=>o.id),I.sh.filter(o=>!(hideH&&got.has(o.id))).map(o=>card(o.id,o.n,sImg(o.n))))}`;
  countsH();
}
let hideH=false;
$("qC").addEventListener("input",drawC);
const stale={C:false,H:false};
for(const k of["mC","mH"])$(k).addEventListener("input",e=>{hideH=$("mC").checked=$("mH").checked=e.target.checked;drawC();drawHero()});
const sec=(tag,cls,t,ids,cards)=>`<${tag} class="${cls}">${t} <span class="ct" data-sec="${ids.join(" ")}">${cnt(n0(ids),ids.length)}</span></${tag}>${cards.length?`<div class="grid">${cards.join("")}</div>`:'<p class="empty">All collected.</p>'}`;
function countsH(){
  document.querySelectorAll("[data-sec]").forEach(s=>{const l=s.dataset.sec.split(" ");s.innerHTML=cnt(n0(l),l.length)});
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

const cImg=n=>iImg(n).replace(' class="ic"','');
const gold=g=>`<span class="g"><img src="${icon("ui/gold")}" alt="Gold" title="Gold">${g}</span>`;
// a build path entry with its gold cost: "2 Bracer" shows 2 × Bracer and the cost of one
const chip=(c,mk)=>{const k=/^(\d+) (.*)$/.exec(c),n=k?k[2]:c;return`<span class="c${mk?" mk":""}">${cImg(n)}${k?k[1]+" × ":""}${esc(n)}${COST[n]?gold(COST[n]):""}</span>`};
const rchip=p=>RCP[p]?`<span class="c">${cImg("Recipe")}Recipe${gold(RCP[p])}</span>`:"";
// one way to build p, ending with its recipe if it needs one; mark: a part to highlight, with its own recipe, inside the path
const list=(r,mark,p)=>`<div class="path">${r.split("+").map(x=>x.trim()).map(c=>chip(c,c===mark)+(PARTS[c]?`<div class="sub${c===mark?" mk":""}">${list(PARTS[c],mark,c)}</div>`:"")).join("")}${rchip(p)}</div>`;
const path=(r,mark,p)=>r.split("|").map(x=>list(x,mark,p)).join('<div class="or">or</div>');
const total=n=>COST[n]?`<div class="tot">${gold(COST[n])}</div>`:"";
const PBY=Object.fromEntries(Object.keys(PARTS).map(n=>["p:"+slug(n),n]));
const USED=Object.fromEntries(Object.keys(PARTS).map(n=>[n,ANT.filter(a=>a[1].split(/[+|]/).some(c=>c.trim()===n)).map(a=>a[0])]));
const ANTBY=Object.fromEntries(ANT.map(a=>[aid(a[0]),a]));
const SVBY=Object.fromEntries(ALLS.map(o=>[o.id,o]));
// heroes that can be offered an antique or shared souvenir, in picker order
const whoGets=can=>`<div class="lab">Heroes</div><div class="who">${ATTR.flatMap(([,,l])=>l).filter(can).map(h=>`<img src="${hImg(h)}" alt="${esc(h)}" title="${esc(h)}">`).join("")}</div>`;
// an antique's or part's stats, then each effect with its attribute bonuses, summoned units, cooldown, cast range and area, and mana cost on the active one
const afx=n=>{
  const x=AFX[n];if(!x)return"";
  const ic=(n,label,v)=>`<span><img class="fi ${n}" src="${icon("ui/"+n)}" alt="${label}" title="${label}">${v}</span>`;
  const unit=([nm,d,rows])=>`<div class="unit"><div class="un">${esc(nm)}</div><p>${esc(d)}</p><dl>${rows.map(([l,v])=>`<dt>${esc(l)}</dt><dd>${esc(String(v))}</dd>`).join("")}</dl></div>`;
  const mode=([at,b])=>`<div class="md"><img src="${aImg(at.toLowerCase())}" alt="${esc(at)}" title="${esc(at)}"><span>${b.map(esc).join(", ")}</span></div>`;
  const cost=(k,cd,rg,ar)=>[rg?ic("range","Cast range",esc(rg)):"",ar?ic("area","Area of effect",ar):"",cd?ic("cooldown","Cooldown",cd+"s"):"",k==="active"&&x.mana?ic("mana","Mana cost",x.mana):""].join("");
  return(x.s.length?`<ul class="st">${x.s.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:"")
    +x.fx.map(([nm,k,l,cd,rg,ar],i)=>`<div class="fx ${k}">${nm?`<div class="fn"><span class="k">${k==="active"?"Active":"Passive"}</span>${esc(nm)}</div>`:""}${l.map(t=>`<p>${esc(t)}</p>`).join("")}${i===0&&x.modes?`<div class="modes">${x.modes.map(mode).join("")}</div>`:""}${i===0&&x.units?x.units.map(unit).join(""):""}${cost(k,cd,rg,ar)?`<div class="cost">${cost(k,cd,rg,ar)}</div>`:""}</div>`).join("");
};
// a souvenir's text: the first line as plain text, then each later "Name: effect" line in its own box with the name in bold
const sfx=t=>{const[h,...r]=t.split("\n");return esc(h)+r.map(l=>{const i=l.indexOf(": ");return`<div class="fx">${i>0?`<div class="fn">${esc(l.slice(0,i))}</div><p>${esc(l.slice(i+2))}</p>`:`<p>${esc(l)}</p>`}</div>`}).join("")};
function tipHtml(id,all){
  const o=SVBY[id];
  if(o){const e=EFF[o.n];return`<b>${esc(o.n)}</b>${e?sfx(e[0]):""}${e&&e[1]?`<small>${esc(e[1])}</small>`:""}${SHARED.includes(o.n)?whoGets(h=>sPool(h,o.n)):""}`}
  // a part: the full build path of each antique it goes into (on the Heroes tab, only the selected hero's), with the part marked
  const pn=PBY[id];if(pn)return`<b>${esc(pn)}</b>${total(pn)}${afx(pn)}<div class="lab">Used in</div>${USED[pn].filter(a=>all||inPool(cur,a)).map(a=>`<div class="path tree">${chip(a)}<div class="sub">${path(ANTBY[aid(a)][1],pn,a)}</div></div>`).join("")}`;
  const a=ANTBY[id];if(a)return`<b>${esc(a[0])}</b>${total(a[0])}${afx(a[0])}<div class="lab">Build path</div>${path(a[1],"",a[0])}${whoGets(h=>inPool(h,a[0]))}`;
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
  const h=tipHtml(it.dataset.id,!!it.closest("#collection"));if(!h){tip.hidden=true;return}
  tip.innerHTML=h;tip.classList.toggle("fade",fade);tip.hidden=false;
  const r=it.getBoundingClientRect(),t=tip.getBoundingClientRect();
  // below the tile, else above it, else beside it when it is too tall for either
  let y=r.bottom+8,x=Math.max(12,Math.min(r.left,innerWidth-t.width-12));
  if(y+t.height>innerHeight-8){
    if(r.top-t.height-16>=0)y=r.top-t.height-8;
    else{y=Math.max(8,innerHeight-t.height-8);x=r.right+8+t.width<=innerWidth-12?r.right+8:Math.max(12,r.left-t.width-8)}
  }
  tip.style.top=y+"px";tip.style.left=x+"px";
}
const hideTip=()=>{clearTimeout(tipT);tipFor=null;if(!tip.hidden)tipOff=Date.now();tip.hidden=true};
const TIPS=".item,.t";
// touch screens: a tap fires mouseover and focus too, so the tooltip stays shut;
// a tap ticks the item, and press and hold opens its details in a panel at the bottom of the screen (a part has no tick, so a tap opens it)
let touch=false,hold=0,held=false,hx=0,hy=0;
const HOLD_MS=450;
addEventListener("pointerdown",e=>{
  touch=e.pointerType==="touch";clearTimeout(hold);held=false;
  const it=touch&&e.target.closest(TIPS);if(!it)return;
  hx=e.clientX;hy=e.clientY;
  hold=setTimeout(()=>{held=true;navigator.vibrate?.(10);openSheet(it)},HOLD_MS);
},{capture:true});
// a finger that moves is scrolling, not holding
addEventListener("pointermove",e=>{if(Math.hypot(e.clientX-hx,e.clientY-hy)>10)clearTimeout(hold)},{capture:true});
for(const t of["pointerup","pointercancel"])addEventListener(t,()=>clearTimeout(hold),{capture:true});
// while the panel is open, only its own content scrolls: a touch on the backdrop, on a panel too short to scroll, or the rest of the hold that opened it, must not drag the page
// (the page also stops scrolling while the panel is open, but some phone browsers still let a touch drag it)
addEventListener("touchmove",e=>{if(e.cancelable&&sheet.open&&(e.target===sheet||!sheet.contains(e.target)||sheetB.scrollHeight<=sheetB.clientHeight))e.preventDefault()},{capture:true,passive:false});
// a page that starts scrolling during the hold cancels it
addEventListener("scroll",()=>{if(!held)clearTimeout(hold)},{capture:true,passive:true});
addEventListener("keydown",()=>{touch=false},{capture:true});
// the click that ends a hold must not also tick the item
document.addEventListener("click",e=>{
  if(held){held=false;e.preventDefault();e.stopPropagation();return}
  const pt=touch&&e.target.closest(".part");if(pt)openSheet(pt);
},{capture:true});
// Android opens its own menu on a long press
document.addEventListener("contextmenu",e=>{if(touch&&e.target.closest(TIPS))e.preventDefault()});
document.addEventListener("mouseover",e=>{if(touch)return;const it=e.target.closest(TIPS);it?showTip(it):hideTip()});
document.addEventListener("focusin",e=>{const it=!touch&&e.target.closest(TIPS);it?showTip(it,true):hideTip()});
const sheet=$("sheet"),sheetB=$("sheetB");
function openSheet(it){
  hideTip();
  // the name goes in the panel's top bar, beside the close button
  const h=tipHtml(it.dataset.id,!!it.closest("#collection")),m=/^<b>(.*?)<\/b>/.exec(h);
  $("sheetT").innerHTML=m?m[1]:"";$("sheetB").innerHTML=m?h.slice(m[0].length):h;
  sheet.showModal();sheetB.scrollTop=0;
}
$("sheetX").addEventListener("click",()=>sheet.close());
// a tap on the dimmed page around the panel closes it
sheet.addEventListener("click",e=>{if(e.target===sheet)sheet.close()});
document.addEventListener("focusout",hideTip);
addEventListener("scroll",hideTip,{passive:true});
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()});
function stats(){
  const a=n0(ANT.map(x=>aid(x[0]))),s=n0(ALLS.map(o=>o.id)),h=n0(HN.map(hid));
  $("sA").firstChild.textContent=a;$("bA").style.transform=`scaleX(${Math.min(a/22,1)})`;
  $("sS").firstChild.textContent=s;$("bS").style.transform=`scaleX(${s/ALLS.length})`;
  $("sH").firstChild.textContent=h;$("bH").style.transform=`scaleX(${h/HN.length})`;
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

// export / import progress
const dlg=$("dlg");
// Import stays disabled until the box has a code
function okState(){const e=!$("dX").value.trim();$("dOk").disabled=e;$("dOk").title=e?"Enter a progress code first":""}
$("dX").addEventListener("input",okState);
let mode="";
function open(m){
  mode=m;$("dM").textContent="";
  if(m==="x"){$("dT").textContent="Export progress";$("dX").value=btoa(unescape(encodeURIComponent(JSON.stringify([...got]))));$("dX").readOnly=true;$("dCopy").hidden=false;$("dPaste").hidden=true;$("dOk").hidden=true}
  else{$("dT").textContent="Import progress";$("dX").value="";$("dX").readOnly=false;$("dCopy").hidden=true;$("dPaste").hidden=false;$("dOk").hidden=false;
    const can=!!navigator.clipboard?.readText;$("dPaste").disabled=!can;$("dPaste").title=can?"Paste":"Pasting needs the site's HTTPS address";okState()}
  dlg.showModal();
  // on import, start on Paste rather than the text box, so phones don't open the keyboard
  if(m==="i")($("dPaste").disabled?$("dC"):$("dPaste")).focus();
}
$("exp").addEventListener("click",()=>open("x"));
$("imp").addEventListener("click",()=>open("i"));
$("dC").addEventListener("click",()=>dlg.close());
// the clipboard API needs HTTPS; on a plain HTTP page (such as a local test server) fall back to copying the selected text
$("dCopy").addEventListener("click",async()=>{const x=$("dX");let ok=false;
  try{await navigator.clipboard.writeText(x.value);ok=true}catch(e){x.focus();x.select();x.setSelectionRange(0,x.value.length);try{ok=document.execCommand("copy")}catch(e2){}}
  $("dM").textContent=ok?"Copied.":"Copy failed. Select the code and copy it by hand."});
// reading the clipboard also needs HTTPS, and the browser may ask for permission first
$("dPaste").addEventListener("click",async()=>{
  try{const t=(await navigator.clipboard.readText()).trim();if(!t)throw 0;$("dX").value=t;$("dM").textContent="";okState();$("dOk").focus()}
  catch(e){$("dM").textContent="Paste failed. Paste the code into the box by hand."}});
$("dOk").addEventListener("click",()=>{
  try{const arr=JSON.parse(decodeURIComponent(escape(atob($("dX").value.trim()))));if(!Array.isArray(arr))throw 0;got=new Set(arr.filter(x=>typeof x==="string"));save();draw();dlg.close()}
  catch(e){$("dM").textContent="That code isn't valid. Paste the full code from Export progress."}
});

show(fromHash(),false);draw();
