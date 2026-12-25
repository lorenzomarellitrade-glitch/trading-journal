// Aspetto (stile Orbita, sfondo Neve), portato dall'anteprima il 2026-12-19. Ritocchi dopo ogni disegno della pagina: titolo, numero grande, curva, quadranti. Nessuna funzione del journal cambia.
(function(){
const H=document.documentElement,V=document.getElementById("view"),JL=window.JL;
const leggi=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},scrivi=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const Q=new URLSearchParams(location.search),F={};
const TEMI={carbone:["Carbone","montagne"],viola:["Viola","buco-nero"],blu:["Blu","vette"],nero:["Nero","buco-nero-grigio"],petrolio:["Petrolio","nebbia"],vino:["Vino","dune"],chiaro:["Chiaro","statua"]};
const SF={neve:"Neve",auto:"Auto",statua:"Statua",seta:"Seta",marmo:"Marmo",quadrante:"Quadrante",pelle:"Pelle",metallo:"Bronzo",montagne:"Montagne",vette:"Vette",dune:"Dune",nebbia:"Nebbia","buco-nero":"Buco nero"},LUSSO=["seta","marmo","quadrante","pelle","metallo"];
for(const k of Object.keys(SF))F[k]=new URL("aspetto/sfondi/"+k+".jpg",location.href).href;
const ACC=["#D8B778","#7048F8","#3F95FF","#02F0E0","#3FFF7C","#FF8A1F","#FF5C6E","#FF5BD0","#F2F2F4"],CHIARI=["#D8B778","#02F0E0","#3FFF7C","#FF8A1F","#FF5C6E","#FF5BD0","#F2F2F4"];
const ST={tema:"chiaro",accento:"#7048F8",sfondo:"neve",schede:"vetro",numero:"si",vetro:"72",buio:"30"};
for(const k in ST)ST[k]=Q.get(k)||leggi("aspetto-"+k,ST[k]);let MIA=leggi("aspetto-mia","");
const u0=s=>s.sfondo==="mia"?"si":"no";
function applica(){const t=TEMI[ST.tema]?ST.tema:"carbone";H.dataset.tema=t;H.dataset.numero=ST.numero;H.dataset.schede=ST.schede;
  const u=ST.sfondo==="no"?"":ST.sfondo==="mia"&&MIA?MIA:F[ST.sfondo]||F.seta||"";H.dataset.lusso=LUSSO.includes(ST.sfondo)?"si":"no";H.dataset.piena=["auto","statua","neve"].includes(ST.sfondo)?"si":"no";H.dataset.neve=ST.sfondo==="neve"?"si":"no";H.dataset.mia=u0(ST);H.dataset.foto=u?"si":"no";
  const y=H.style;y.setProperty("--foto",u?`url("${u}")`:"none");const terra=["montagne","vette","dune","nebbia"].includes(ST.sfondo);y.setProperty("--dove",terra?"50% 100%":"50% 38%");y.setProperty("--quanto",terra?"max(118vw,189vh) auto":"cover");y.setProperty("--viola",ST.accento);y.setProperty("--su",CHIARI.includes(ST.accento)?"#0B0714":"#fff");
  const pi=(100-ST.vetro)/100;y.setProperty("--pieno",(ST.sfondo==="neve"?.55+.45*pi:pi).toFixed(2));y.setProperty("--velo",u?(ST.buio/100).toFixed(2):"0")}
applica();
const IC={sessione:'<path d="M4 5h16M4 12h10M4 19h7"/><circle cx="18" cy="16" r="3"/>',calendario:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',trade:'<path d="M7 4v4M7 16v4M17 3v5M17 15v5"/><rect x="5" y="8" width="4" height="8" rx="1"/><rect x="15" y="8" width="4" height="7" rx="1"/>',trigger:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',statistiche:'<path d="M4 19h16M7 16v-5M12 16V6M17 16v-8"/>'};
document.querySelectorAll("#nav a").forEach(a=>{a.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${IC[a.dataset.v]}</svg><span>${a.textContent}</span>`});
/* pannello Aspetto, nell'ingranaggio */
const pop=document.getElementById("pop"),box=document.createElement("div");box.className="antset";
const seg=(k,o)=>`<div class="seg">${o.map(([v,n])=>`<button type="button" data-at="${k}:${v}">${n}</button>`).join("")}</div>`;
box.innerHTML=`<h3>Aspetto</h3><div class="lab">Tema</div><div class="temi">${Object.entries(TEMI).map(([k,[n,f]])=>`<button type="button" data-at="tema:${k}"><i class="tinta t-${k}"></i><span>${n}</span></button>`).join("")}</div>
<div class="lab">Accento</div><div class="accenti">${ACC.map(c=>`<button type="button" data-at="accento:${c}" style="background-color:${c}" aria-label="Accento ${c}"></button>`).join("")}</div>
<div class="lab">Sfondo</div><div class="temi">${Object.entries(SF).map(([k,n])=>`<button type="button" data-at="sfondo:${k}"><i style="background-image:url('${F[k]||""}')"></i><span>${n}</span></button>`).join("")}<button type="button" data-at="sfondo:mia"><i class="mia">+</i><span>La mia foto</span></button><button type="button" data-at="sfondo:no"><i></i><span>Nessuno</span></button></div>
<label class="riga"><span>Trasparenza</span><input type="range" min="10" max="96" data-cursore="vetro"></label><label class="riga"><span>Buio dello sfondo</span><input type="range" min="0" max="85" data-cursore="buio"></label>
<div class="lab">Schede</div>${seg("schede",[["vetro","Vetro"],["nessuna","Nessuna"]])}<div class="lab">Numero grande</div>${seg("numero",[["si","Sì"],["no","No"]])}<input type="file" accept="image/*" id="miaFoto">`;
pop.prepend(box);
const segna=()=>{box.querySelectorAll("[data-at]").forEach(b=>{const i=b.dataset.at.indexOf(":");b.classList.toggle("on",ST[b.dataset.at.slice(0,i)]===b.dataset.at.slice(i+1))});box.querySelectorAll("[data-cursore]").forEach(c=>c.value=ST[c.dataset.cursore])};segna();
const metti=(k,v)=>{if(k==="sfondo"&&(v==="statua"||v==="neve")&&ST.tema!=="chiaro"){ST.tema="chiaro";scrivi("aspetto-tema","chiaro")}if(k==="sfondo"&&v!=="statua"&&v!=="neve"&&v!=="mia"&&v!=="no"&&ST.tema==="chiaro"){ST.tema="blu";scrivi("aspetto-tema","blu")}ST[k]=v;scrivi("aspetto-"+k,v);applica();segna()};
box.addEventListener("click",e=>{const b=e.target.closest("[data-at]");if(!b)return;const i=b.dataset.at.indexOf(":"),k=b.dataset.at.slice(0,i),v=b.dataset.at.slice(i+1);if(k==="sfondo"&&v==="mia"){document.getElementById("miaFoto").click();if(!MIA)return}metti(k,v)});
box.addEventListener("input",e=>{const c=e.target.dataset.cursore;if(c)metti(c,e.target.value)});
box.querySelector("#miaFoto").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const g=new Image(),u=URL.createObjectURL(f);g.onload=()=>{const s=Math.min(1,2200/Math.max(g.width,g.height)),c=document.createElement("canvas");c.width=g.width*s;c.height=g.height*s;c.getContext("2d").drawImage(g,0,0,c.width,c.height);MIA=c.toDataURL("image/jpeg",.84);scrivi("aspetto-mia",MIA);metti("sfondo","mia");URL.revokeObjectURL(u)};g.src=u;e.target.value=""});
function curva(){const L=JL.closedOf(typeof T!=="undefined"?T:[]);let a=0;const v=[0,...L.slice(-18).map(t=>a+=t.res)];if(v.length<2)return"";const w=1000,h=260,mn=Math.min(...v),mx=Math.max(...v),sp=mx-mn||1;
  const P=v.map((y,i)=>[i/(v.length-1)*w,h-30-(y-mn)/sp*(h-70)]);let p="M"+P[0].join(" ");for(let i=1;i<P.length;i++){const c=(P[i-1][0]+P[i][0])/2;p+=` C${c} ${P[i-1][1]},${c} ${P[i][1]},${P[i].join(" ")}`}
  return`<svg class="hcurva" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--viola)" stop-opacity=".34"/><stop offset="1" stop-color="var(--viola)" stop-opacity="0"/></linearGradient></defs><path d="${p} L${w} ${h} L0 ${h}Z" fill="url(#hc)"/><path d="${p}" fill="none" stroke="var(--viola-2)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
function quadrante(n){const C=Math.PI*50;return`<svg class="quad" viewBox="0 0 124 70" aria-hidden="true"><path d="M12 62a50 50 0 0 1 100 0" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="11"/><path d="M12 62a50 50 0 0 1 100 0" fill="none" stroke="url(#hq)" stroke-width="11" stroke-dasharray="${C*n/100} ${C}"/><defs><linearGradient id="hq"><stop offset="0" stop-color="var(--viola)"/><stop offset="1" stop-color="var(--viola-2)"/></linearGradient></defs></svg>`}
let y0=0;addEventListener("scroll",()=>{y0=scrollY},{passive:true});
function vesti(){
  if(!V.firstElementChild||V.querySelector(".tit"))return;
  const v=(location.hash||"#sessione").slice(1),h=new Date().getHours();
  const nome={calendario:"Calendario",trade:"I miei trade",trigger:"I miei trigger",statistiche:"Statistiche"}[v]||(h<13?"Buongiorno, Lore":h<18?"Buon pomeriggio, Lore":"Buonasera, Lore");
  const t=document.createElement("div");t.className="tit";t.innerHTML=`<h2>${nome}</h2>`;
  const ses=V.querySelector(".sesbar"),r=V.querySelector("#sReso"),tr=V.querySelector("#tReso");
  V.prepend(t);if(ses)t.append(ses);
  const tools=V.querySelector(".tools");if(tools)t.append(tools);
  const e=r||tr;if(e){e.classList.add("eroe");e.insertAdjacentHTML("afterbegin",curva()+'<i class="oriz"></i>');if(r)t.after(r)}
  if(v==="statistiche")V.querySelectorAll(".g-stats:first-of-type .kpis,.col>.g-stats:nth-child(2) .kpis").forEach(k=>k.querySelectorAll(".kpi").forEach(x=>{const n=parseFloat(x.querySelector("b").textContent);if(!x.querySelector(".quad")&&isFinite(n))x.insertAdjacentHTML("afterbegin",quadrante(n))}));
  if(Math.abs(scrollY-y0)>2)scrollTo(0,y0);
}
new MutationObserver(vesti).observe(V,{childList:true});addEventListener("hashchange",()=>{y0=0;scrollTo(0,0)});vesti();
})();
