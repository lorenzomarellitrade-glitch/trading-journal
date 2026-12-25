// Test dell'interfaccia (gira in Chrome headless, vedi README). Dati: window.__rows dal mock.
(async function(){
const R=[];const ok=(n,c,x)=>R.push((c?"PASS ":"FAIL ")+n+(c?"":" :: "+(x||"")));
const errs=[];window.addEventListener("error",e=>errs.push(e.message));
const W=ms=>new Promise(r=>setTimeout(r,ms));
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const go=async h=>{location.hash=h;await W(80)};
const clk=async el=>{el.click();await W(60)};
const typ=async(sel,v)=>{const el=$(sel);el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));await W(40)};
try{
 await W(300);
 if(window.__NO_SESSION){
  ok("login: schermata visibile",!$("#login").hidden&&$("#app").hidden);
  $("#email").value="test@test.it";$("#password").value="sbagliata";$("#loginForm").dispatchEvent(new Event("submit",{cancelable:true}));await W(150);
  ok("login: errore con password sbagliata",/sbagliat/.test($("#loginErr").textContent),$("#loginErr").textContent);
  $("#password").value="giusta";$("#loginForm").dispatchEvent(new Event("submit",{cancelable:true}));await W(300);
  ok("login: entra",$("#login").hidden&&!$("#app").hidden);
 }
 await W(200);
 ok("app visibile, login nascosto",!$("#app").hidden&&$("#login").hidden);
 const N=window.__rows.length;
 // ---- SESSIONE (diario)
 await go("#sessione");
 const oggi=new Date(),kOggi=oggi.getFullYear()+"-"+String(oggi.getMonth()+1).padStart(2,"0")+"-"+String(oggi.getDate()).padStart(2,"0");
 ok("sessione: si apre da sola, menu su Sessione",!!$("#comp")&&$('#nav a[data-v="sessione"]').classList.contains("on"));
 ok("sessione: orologio parte",/\d\d:\d\d:\d\d/.test($("#clk").textContent));
 ok("sessione: oro con le due finestre",$$("[data-w]").length===2&&/8:00–10:30/.test($("#win").textContent));
 ok("sessione: oro da W a M5",$$("[data-ctf]").map(b=>b.dataset.ctf).join()==="W,D,H4,H1,M15,M5");
 ok("sessione: giorno di oggi",$("#sesDate").value===kOggi);
 ok("sessione vuota oggi: messaggio",/La sessione è vuota/.test($("#feed").textContent));
 ok("sessione: striscia della settimana in cima, da lunedì a venerdì",($(".sside .blk")===$("#sReso")||!!$(".tit+#sReso.eroe"))&&$$("#sReso .wd").length>=5&&/lun \d/.test($("#sReso .wdays").textContent)&&/mese/.test($("#sReso").textContent),$("#sReso")&&$("#sReso").textContent);
 ok("sessione: oggi vuoto = trattino, giorno di oggi evidenziato",/oggi —/.test($("#sReso").textContent)&&([0,6].includes(new Date().getDay())?$$("#sReso .wd.on").length<=1:$$("#sReso .wd.on").length===1),$("#sReso").textContent);
 await clk($("#cInvia"));ok("sessione: nota vuota non parte",/Scrivi cosa vedi/.test($("#toast").textContent));
 await clk($('[data-ctf="H4"]'));await clk($('[data-cb="up"]'));
 ok("sessione: time frame e bias scelti",$('[data-ctf="H4"]').classList.contains("on")&&$('[data-cb="up"]').classList.contains("on"));
 await typ("#cTxt","Compressione nella PRZ");
 {const b=new Blob([Uint8Array.from(atob("R0lGODlhAQABAAAAACwAAAAAAQABAAA="),c=>c.charCodeAt(0))],{type:"image/png"});const dt=new DataTransfer();dt.items.add(new File([b],"s.png",{type:"image/png"}));const pe=new Event("paste",{bubbles:true});Object.defineProperty(pe,"clipboardData",{value:dt});document.dispatchEvent(pe);await W(80)}
 ok("sessione: screenshot incollato nel compositore, testo rimasto",$$(".cth img").length===1&&$("#cTxt").value==="Compressione nella PRZ");
 await clk($("#cInvia"));await W(250);
 {const w=window.__W.filter(x=>x[0]==="insertN");const r=w[0]&&w[0][1];
  ok("sessione: nota salvata con mercato, giorno, ora, TF, bias, testo",w.length===1&&r.strategia==="xau"&&r.data===kOggi&&/^\d\d:\d\d$/.test(r.ora)&&r.tf==="H4"&&r.bias==="up"&&r.testo==="Compressione nella PRZ"&&r.tipo==="nota",JSON.stringify(r));
  ok("sessione: screenshot caricato e scritto nella nota",window.__files.some(f=>f.startsWith("uid-1/note-"+r.id+"/"))&&window.__W.some(x=>x[0]==="updateN"&&x[1].immagini.length===1));}
 ok("sessione: nota nel flusso e nella lettura, compositore pulito",/Compressione nella PRZ/.test($("#feed").textContent)&&/Compressione nella PRZ/.test($(".mtf").textContent)&&$("#cTxt").value===""&&$$(".cth").length===0);
 ok("sessione: lettura con il daily di 9 giorni fa scaduto",/ancora niente/.test([...$$(".mtf div")].find(d=>d.querySelector("b").textContent==="D").textContent));
 {const card=$$(".ncard").find(c=>/Compressione/.test(c.textContent));await clk(card.querySelector("[data-nedit]"))}
 ok("modifica nota: testo nel compositore",$("#cTxt").value==="Compressione nella PRZ"&&/modificando/.test($("#comp").textContent)&&$$(".cth img").length===1);
 await typ("#cTxt","Compressione nella PRZ, aspetto Asia");await clk($("#cInvia"));await W(200);
 ok("modifica nota: aggiornata",window.__W.filter(x=>x[0]==="updateN").slice(-1)[0][1].testo==="Compressione nella PRZ, aspetto Asia"&&/aspetto Asia/.test($("#feed").textContent));
 {const card=$$(".ncard").find(c=>/aspetto Asia/.test(c.textContent));await clk(card.querySelector("[data-ndel]"))}
 ok("elimina nota: chiede conferma",/sì, elimina/.test($("#feed").textContent));
 await clk($$("[data-ndel]").find(b=>/sì/.test(b.textContent)));await W(150);
 ok("elimina nota: tolta con le immagini",window.__W.some(x=>x[0]==="deleteN")&&!/aspetto Asia/.test($("#feed").textContent));
 // screenshot che non si carica: niente doppioni, si riprova
 {const nI=window.__W.filter(x=>x[0]==="insertN").length;window.__FAILUP=true;
  await typ("#cTxt","Nota con screenshot difficile");
  const b=new Blob([Uint8Array.from(atob("R0lGODlhAQABAAAAACwAAAAAAQABAAA="),c=>c.charCodeAt(0))],{type:"image/png"});const dt=new DataTransfer();dt.items.add(new File([b],"s.png",{type:"image/png"}));const pe=new Event("paste",{bubbles:true});Object.defineProperty(pe,"clipboardData",{value:dt});document.dispatchEvent(pe);await W(80);
  await clk($("#cInvia"));await W(250);
  ok("screenshot fallito: nota salvata una volta, compositore pieno con avviso",window.__W.filter(x=>x[0]==="insertN").length===nI+1&&$$(".cth img").length===1&&/già salvato/.test($("#comp").textContent)&&/non sono entrati/.test($("#toast").textContent),$("#toast").textContent);
  window.__FAILUP=false;await clk($("#cInvia"));await W(250);
  const u=window.__W.filter(x=>x[0]==="updateN").slice(-1)[0][1];
  ok("screenshot fallito: riprova senza doppione e collega l'immagine",window.__W.filter(x=>x[0]==="insertN").length===nI+1&&u.testo==="Nota con screenshot difficile"&&u.immagini.length===1&&$$(".cth").length===0&&!/già salvato/.test($("#comp").textContent));}
 // giorno passato
 await clk($('[data-dg="-1"]'));const ieri=$("#sesDate").value;
 ok("giorno prima: data cambiata e tasto oggi",ieri<kOggi&&!!$('[data-dg="0"]'));
 ok("giorno prima: avviso nel compositore con il giorno e il tasto per tornare a oggi",!!$("#avvGiorno")&&/non su oggi/.test($("#avvGiorno").textContent)&&!!$('#avvGiorno [data-dg="0"]'));
 await clk($('[data-ctf="D"]'));await typ("#cTxt","Scritta il giorno dopo");await typ("[data-cora]","17:20");await clk($("#cInvia"));await W(200);
 {const r=window.__W.filter(x=>x[0]==="insertN").slice(-1)[0][1];ok("giorno prima: nota con data di ieri e orario scelto",r.data===ieri&&r.ora==="17:20"&&r.tf==="D",JSON.stringify(r))}
 // sposta la nota di ieri a oggi, e poi di nuovo a ieri
 {const card=$$(".ncard").find(c=>/Scritta il giorno dopo/.test(c.textContent));await clk(card.querySelector("[data-nedit]"));
  ok("sposta nota: in modifica compare il giorno",!!$("[data-cdata]")&&$("[data-cdata]").value===ieri&&!$("#avvGiorno"));
  await typ("[data-cdata]",kOggi);await clk($("#cInvia"));await W(200);
  const u=window.__W.filter(x=>x[0]==="updateN").slice(-1)[0][1];
  ok("sposta nota: salvata con il giorno nuovo e tolta da ieri",u.data===kOggi&&u.testo==="Scritta il giorno dopo"&&!/Scritta il giorno dopo/.test($("#feed").textContent)&&/Nota spostata/.test($("#toast").textContent),JSON.stringify(u));
  await clk($('[data-dg="0"]'));ok("sposta nota: compare su oggi, senza avviso",/Scritta il giorno dopo/.test($("#feed").textContent)&&!$("#avvGiorno"));
  const c2=$$(".ncard").find(c=>/Scritta il giorno dopo/.test(c.textContent));await clk(c2.querySelector("[data-nedit]"));await typ("[data-cdata]",ieri);await clk($("#cInvia"));await W(200);
  ok("sposta nota: rimessa a ieri",window.__W.filter(x=>x[0]==="updateN").slice(-1)[0][1].data===ieri);await clk($('[data-dg="-1"]'));}
 await clk($('[data-dg="0"]'));ok("torna a oggi",$("#sesDate").value===kOggi);
 // giorno nuovo con la pagina rimasta aperta (Lore, 2026-11-23): "oggi" si ricalcola da solo
 {const D0=window.Date;class D1 extends D0{constructor(...x){if(x.length)super(...x);else super(D0.now()+86400000)}}
  const dm=new D0(D0.now()+86400000),kDom=dm.getFullYear()+"-"+String(dm.getMonth()+1).padStart(2,"0")+"-"+String(dm.getDate()).padStart(2,"0");
  window.Date=D1;await W(1300);
  ok("giorno nuovo a pagina aperta: la sessione passa al giorno nuovo",$("#sesDate").value===kDom,$("#sesDate").value);
  ok("giorno nuovo: niente tasto per tornare a oggi",!$('[data-dg="0"]'));
  ok("giorno nuovo: data in testata aggiornata",$("#hdDate").textContent.includes(String(dm.getDate()).padStart(2,"0")+"."+String(dm.getMonth()+1).padStart(2,"0")),$("#hdDate").textContent);
  window.Date=D0;await W(1300);
  ok("giorno nuovo: con l'orologio vero torna al giorno vero",$("#sesDate").value===kOggi,$("#sesDate").value);}
 // forex
 await clk($('[data-sm="fx"]'));
 ok("forex: da W a H1, niente finestre",$$("[data-ctf]").map(b=>b.dataset.ctf).join()==="W,D,H4,H1"&&!$("[data-w]")&&/il setup decide/.test($("#view").textContent));
 await clk($('[data-cmode="trade"]'));ok("forex: trade parte con due posizioni",$("[data-cpos]").classList.contains("on"));
 // coppia del forex
 await clk($('[data-pc=""]'));
 ok("coppia: barra delle coppie solo sul forex, parte da tutte",!!$("#pairs")&&$('[data-pc=""]').classList.contains("on")&&/nessuna coppia/.test($("[data-cpair]").textContent));
 await typ("[data-crr]","1:2");await typ("#cTxt","prova");await clk($("#cInvia"));
 ok("coppia: trade forex senza coppia non parte",/Scegli la coppia/.test($("#toast").textContent)&&!window.__W.some(x=>x[0]==="insert"&&x[1].motivo==="prova"));
 await clk($('[data-cmode="nota"]'));
 $("#newPair").value="eur/usd";$("#newPair").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));await W(60);
 ok("coppia: nuova coppia scritta a mano diventa EURUSD ed è scelta",!!$('[data-pc="EURUSD"]')&&$('[data-pc="EURUSD"]').classList.contains("on")&&/EURUSD/.test($("[data-cpair]").textContent)&&/EURUSD/.test($(".fday").textContent));
 await clk($('[data-ctf="D"]'));await clk($('[data-cb="dn"]'));await typ("#cTxt","Daily ribassista sotto la AOI");await clk($("#cInvia"));await W(200);
 {const r=window.__W.filter(x=>x[0]==="insertN").slice(-1)[0][1];ok("coppia: nota forex salvata con la coppia",r.strategia==="fx"&&r.coppia==="EURUSD"&&r.tf==="D",JSON.stringify(r));}
 ok("coppia: etichetta sulla nota e lettura della coppia",!!$(".ncard .tfb.pr")&&/Daily ribassista/.test($(".mtf").textContent));
 $("#newPair").value="gbpjpy";$("#newPair").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));await W(60);
 ok("coppia: su un'altra coppia la nota non si vede e la lettura è vuota",!/Daily ribassista/.test($("#feed").textContent)&&!/Daily ribassista/.test($(".mtf").textContent));
 await clk($('[data-pc=""]'));ok("coppia: tutte le rimostra",/Daily ribassista/.test($("#feed").textContent));
 await clk($('[data-sm="xau"]'));ok("coppia: sull'oro niente barra",!$("#pairs")&&!$("[data-cpair]"));await clk($('[data-sm="fx"]'));await clk($('[data-cmode="trade"]'));
 await clk($('[data-cmode="nota"]'));await clk($('[data-sm="xau"]'));
 // ---- NUOVO TRADE dal calendario
 await go("#calendario");
 ok("calendario: 7 intestazioni e giorni",$$(".cal .h").length===7&&$$(".cal .d").length>=28);
 let day=$$(".cal .d[data-cal]").find(d=>d.dataset.cal===kOggi);await clk(day);await W(60);
 ok("calendario: tocco sul giorno apre il diario di quel giorno",location.hash==="#sessione"&&$("#sesDate").value===kOggi&&$("#sheet").hidden);
 await go("#calendario");ok("calendario: pallino delle note",$$(".cal .d .dots i.n").length>=1);
 day=$$(".cal .d[data-cal]").find(d=>d.dataset.cal===kOggi);
 await clk($("[data-newday]"));
 ok("calendario: + trade apre il nuovo trade",!$("#sheet").hidden&&/Nuovo trade/.test($("#sheetIn h2").textContent));
 ok("nuovo: data del giorno toccato",$('[data-ff="d"]').value===day.dataset.cal);
 ok("nuovo: campo perché entro",!!$('[data-ff="why"]'));$('[data-ff="why"]').value="Rottura pulita";$('[data-ff="why"]').dispatchEvent(new Event("input",{bubbles:true}));await W(30);
 ok("nuovo: orario precompilato e sessione a pulsanti",/\d\d:\d\d/.test($('[data-ff="ora"]').value)&&$$("[data-fse]").length===5);
 await typ('[data-ff="ora"]',"16:45");ok("nuovo: cambiando l'orario la sessione segue",$('[data-fse="Londra + New York"]').classList.contains("on"));
 await clk($('[data-fse="Londra"]'));ok("nuovo: sessione scelta a mano",$('[data-fse="Londra"]').classList.contains("on"));
 await clk($('[data-fd="short"]'));
 ok("nuovo: scheda come il diario, niente checklist, confluenze e stato prima",!$("[data-fc]")&&!$("[data-fk]")&&!$("#newConf")&&!$("[data-fp]")&&!/checklist/i.test($("#sheetIn").textContent));
 ok("nuovo: rischio precompilato 2 %",$('[data-ff="risk"]').value==="2");
 await typ('[data-ff="rrTxt"]',"1:x");ok("nuovo: RR sbagliato segnato in rosso",$('[data-ff="rrTxt"]').classList.contains("bad")&&$('[data-calc="tp"]').value==="—");
 $('[data-ff="rrTxt"]').focus();await typ('[data-ff="rrTxt"]',"1:2,5");ok("nuovo: RR 1:2,5 con rischio 2 = SL -2 %, TP +5 %",$('[data-calc="sl"]').value==="-2,00 %"&&$('[data-calc="tp"]').value==="+5,00 %"&&!$('[data-ff="rrTxt"]').classList.contains("bad"),$('[data-calc="tp"]').value);
 ok("nuovo: scrivendo l'RR il cursore resta nel campo",document.activeElement===$('[data-ff="rrTxt"]'));
 await typ('[data-ff="risk"]',"1");ok("nuovo: cambia il rischio, cambiano SL e TP",$('[data-calc="sl"]').value==="-1,00 %"&&$('[data-calc="tp"]').value==="+2,50 %");
 await typ('[data-ff="rrTxt"]',"1:2");ok("nuovo: riepilogo con rischio e RR",/1 % · 1:2/.test($(".sum").textContent));
 await typ('[data-ff="tv"]',"https://www.tradingview.com/x/AbCd1234/");
 ok("nuovo: anteprima TradingView collegata al link",!!$('.gal a[href="https://www.tradingview.com/x/AbCd1234/"]'));
 // screenshot incollato
 const blob=new Blob([Uint8Array.from(atob("R0lGODlhAQABAAAAACwAAAAAAQABAAA="),c=>c.charCodeAt(0))],{type:"image/png"});
 const file=new File([blob],"s.png",{type:"image/png"});const dt=new DataTransfer();dt.items.add(file);
 const pe=new Event("paste",{bubbles:true});Object.defineProperty(pe,"clipboardData",{value:dt});document.dispatchEvent(pe);await W(80);
 ok("nuovo: screenshot incollato compare",$$(".drop .thumbs img").length===1&&/immagini[^\d]*2/.test($(".sum").textContent.replace(/\s+/g," ")));
 await clk($("#saveSheet"));await W(250);
 ok("salva: scheda chiusa e toast",$("#sheet").hidden&&/salvato/.test($("#toast").textContent),$("#toast").textContent);
 const ins=window.__W.filter(w=>w[0]==="insert");ok("salva: una riga inserita con i dati giusti",ins.length===1&&ins[0][1].direzione==="short"&&ins[0][1].sessione==="Londra"&&ins[0][1].ora==="16:45"&&ins[0][1].aperto===true&&ins[0][1].motivo==="Rottura pulita"&&ins[0][1].rischio===1&&ins[0][1].rr===2,JSON.stringify(ins[0]&&ins[0][1]));
 ok("salva: screenshot caricato nella cartella dell'utente",window.__files.filter(f=>!f.includes("/note-")).length===1&&window.__files.filter(f=>!f.includes("/note-"))[0].startsWith("uid-1/u"));
 const up=window.__W.filter(w=>w[0]==="update");ok("salva: percorso immagine scritto nel trade",up.length===1&&up[0][1].immagini.length===1);
 ok("calendario: il giorno mostra il trade aperto",/aperto/.test($("#view").textContent));
 // ---- CHIUSURA dal flusso della sessione
 await go("#sessione");const idT=ins[0][1].id;ok("sessione: trade nel flusso con perché, rischio e RR",!!$('[data-close="'+idT+'"]')&&/Rottura pulita/.test($("#feed").textContent)&&/rischio 1 % · 1:2/.test($("#feed").textContent));
 await clk($('[data-close="'+idT+'"]'));ok("chiudi: scheda di chiusura con galleria",/Chiudi il trade/.test($("#sheetIn h2").textContent)&&$$(".gal a").length===2);
 await clk($("#saveSheet"));ok("chiudi: senza esito non salva",!$("#sheet").hidden&&/Manca l'esito/.test($("#toast").textContent));
 ok("chiudi: quattro pulsanti con i valori",$$("[data-fout]").length===4&&/\+2,00 %/.test($('[data-fout="tp"]').textContent)&&/-1,00 %/.test($('[data-fout="sl"]').textContent));
 await clk($('[data-fout="tp"]'));ok("chiudi: TP preso = +2 % e +2 R",/\+2,00 % · \+2 R/.test($("#sheetIn").textContent));
 await clk($('[data-fout="altro"]'));$('[data-ff="res"]').focus();await typ('[data-ff="res"]',"1.5");ok("chiudi: altro, R calcolata = esito / rischio",$('[data-ff="r"]').value==="1.5"&&document.activeElement===$('[data-ff="res"]'));
 await clk($('[data-fout="sl"]'));ok("chiudi: SL preso = -1 % e -1 R",/-1,00 % · -1 R/.test($("#sheetIn").textContent)&&!$('[data-ff="res"]'));await clk($('[data-fpl="0"]'));await clk($('[data-fo="ci penso troppo"]'));
 $('[data-ff="less"]').value="Entrato presto.";$('[data-ff="less"]').dispatchEvent(new Event("input",{bubbles:true}));await W(30);
 ok("chiudi: scrivere la lezione non ridisegna",document.activeElement===$('[data-ff="less"]')||$('[data-ff="less"]').value==="Entrato presto.");
 await clk($("#saveSheet"));await W(200);
 const cl=window.__W.filter(w=>w[0]==="update").slice(-1)[0][1];
 ok("chiudi: riga aggiornata (esito, R, piano no, stato dopo, lezione, chiuso)",cl.esito_pct===-1&&cl.r===-1&&!("rrTxt" in cl)&&!("out" in cl)&&cl.piano===false&&cl.stato_dopo==="ci penso troppo"&&cl.lezione==="Entrato presto."&&cl.aperto===false,JSON.stringify(cl));
 ok("sessione: lezione e esito nel flusso",/Entrato presto/.test($("#feed").textContent)&&/-1,00 %/.test($("#feed").textContent));
 // ---- TRADE dal compositore
 await clk($('[data-cmode="trade"]'));ok("compositore trade: rischio 2, posizione unica sull'oro",$("[data-crisk]").value==="2"&&!$("[data-cpos]").classList.contains("on"));
 await typ("[data-crr]","1:x");await clk($("#cInvia"));ok("compositore trade: RR sbagliato non salva",/RR non valido/.test($("#toast").textContent));
 await typ("[data-crr]","1:2");await clk($('[data-cdir="short"]'));await typ("#cTxt","Fallimento e rottura al 5'");await clk($("#cInvia"));await W(250);
 {const r=window.__W.filter(x=>x[0]==="insert").slice(-1)[0][1];ok("compositore trade: salvato aperto con motivo",r.direzione==="short"&&r.rischio===2&&r.rr===2&&r.motivo==="Fallimento e rottura al 5'"&&r.aperto===true&&r.strategia==="xau"&&r.data===kOggi&&r.posizioni===null&&r.checklist.length===5,JSON.stringify(r));
  ok("compositore trade: nel flusso con Chiudi il trade",!!$('[data-close="'+r.id+'"]')&&$("#cTxt").value===""&&!$("[data-crisk]"));}
 // ---- LISTA TRADE
 await go("#trade");
 ok("trade: quadrotti con immagine",$$(".tcard").length===N+2&&$$(".tcard .im img").length>=1);
 await clk($('[data-tv="list"]'));ok("trade: vista lista",$$(".tlist .tr").length===N+2);
 {const fx=window.__rows.some(r=>r.strategia==="fx");// "Tutti": oro e forex insieme se ci sono trade forex
 ok("trade: striscia sopra la lista",!!$("#tReso")&&$$("#tReso .wd").length>=5&&(fx?/oro \+ forex/.test($("#tReso").textContent)&&$$("#tReso .wleg i.fx").length===1:/XAUUSD/.test($("#tReso .wk-top").textContent)),$("#tReso")&&$("#tReso").textContent);}
 await clk($('[data-tf="fx"]'));ok("trade: filtro forex",$$(".tlist .tr").length===window.__rows.filter(r=>r.strategia==="fx").length);
 ok("trade: striscia solo del forex col filtro",/FOREX/.test($("#tReso .wk-top").textContent)&&!$("#tReso .wd i.xau"));
 await clk($('[data-tf="all"]'));await clk($('[data-tv="grid"]'));
 // ---- MODIFICA ed ELIMINA
 await clk($$(".tcard").find(c=>!c.querySelector(".res.o")));ok("trade chiuso: si apre la scheda modificabile",/Il trade/.test($("#sheetIn h2").textContent)&&!$("[data-fc]")&&!!$('[data-ff="why"]')&&$$("[data-fout]").length===4&&$('[data-fout="sl"]').classList.contains("on"),[$("#sheetIn h2").textContent,!!$("[data-fc]"),!!$('[data-ff="why"]'),$$("[data-fout]").length,$("#sheetIn main").textContent.slice(0,300)].join(" | "));
 await clk($('[data-fout="tp"]'));await typ('[data-ff="rrTxt"]',"1:");await typ('[data-ff="rrTxt"]',"1:3");ok("modifica: RR corretto a metà, TP resta scelto e si ricalcola",$('[data-fout="tp"]').classList.contains("on")&&/· \+3 R/.test($("#sheetIn").textContent));
 await typ('[data-ff="rrTxt"]',"1:");await clk($("#saveSheet"));ok("modifica: trade chiuso senza esito non si salva",!$("#sheet").hidden&&(/Manca l'esito|RR non valido/.test($("#toast").textContent)));
 await typ('[data-ff="rrTxt"]',"1:2");
 await clk($("#delAsk"));ok("elimina: chiede conferma",!!$("#delYes"));
 await clk($("#delYes"));await W(150);
 ok("elimina: riga tolta e immagini rimosse",window.__rows.length===N+1&&window.__W.some(w=>w[0]==="remove")&&$("#sheet").hidden);
 // ---- DUE POSIZIONI (forex: 2 % = 1 % a TP1 1:1 + 1 % a TP finale)
 await go("#nuovo");await clk($('[data-fs="fx"]'));
 ok("coppia: campo nella scheda solo sul forex",!!$('[data-ff="c"]'));await typ('[data-ff="c"]',"gbp-usd");
 ok("due posizioni: sul forex parte con due posizioni",$('[data-fpos="2"]').classList.contains("on")&&$('[data-ff="p1r"]').value==="1"&&$('[data-calc="r2"]').value==="1"&&$('[data-ff="p1rr"]').value==="1:1");
 await typ('[data-ff="rrTxt"]',"1:3");ok("due posizioni: TP1 +1 %, TP +3 %, stop -2 %",$('[data-calc="tp1"]').value==="+1,00 %"&&$('[data-calc="tp2"]').value==="+3,00 %"&&/-2,00 %/.test($('[data-calc="sl"]').textContent));
 await typ('[data-ff="p1r"]',"1.5");ok("due posizioni: divisione 1,5 + 0,5",$('[data-calc="r2"]').value==="0,5"&&$('[data-calc="tp2"]').value==="+1,50 %");
 await typ('[data-ff="p1r"]',"2");ok("due posizioni: pos. 1 uguale al totale segnata in rosso",$('[data-ff="p1r"]').classList.contains("bad"));
 await clk($("#saveSheet"));ok("due posizioni: con divisione sbagliata non salva",!$("#sheet").hidden&&/posizione 1/.test($("#toast").textContent));
 await typ('[data-ff="p1r"]',"1");ok("due posizioni: riepilogo",/2 posizioni · 1:1 \/ 1:3/.test($(".sum").textContent));
 await clk($("#saveSheet"));await W(250);
 const ins2=window.__W.filter(w=>w[0]==="insert").slice(-1)[0][1];
 ok("due posizioni: riga salvata",ins2.strategia==="fx"&&ins2.coppia==="GBPUSD"&&ins2.rischio===2&&ins2.rr===3&&ins2.posizioni&&ins2.posizioni.rischio1===1&&ins2.posizioni.rr1===1&&ins2.posizioni.esito1===null,JSON.stringify(ins2));
 await go("#sessione");await clk($('[data-sm="fx"]'));ok("due posizioni: nel flusso forex",/2 posizioni · 1:1 \/ 1:3/.test($("#feed").textContent));
 await clk($("[data-close]"));ok("due posizioni: chiusura con due file di pulsanti",$$("[data-po1]").length===4&&$$("[data-po2]").length===4);
 await clk($('[data-po1="altro"]'));await clk($('[data-po2="sl"]'));ok("due posizioni: pos. 1 a mano senza % non dà esito",!!$('[data-ff="p1res"]')&&/esitototale—/.test($("#sheetIn").textContent.replace(/\s+/g,"")));
 $('[data-ff="p1res"]').focus();await typ('[data-ff="p1res"]',"-0.3");ok("due posizioni: pos. 1 a mano -0,3 + SL = -1,30 %, -0,65 R",/[-−]1,30 % · -0,65 R/.test($("#sheetIn").textContent)&&document.activeElement===$('[data-ff="p1res"]'));
 await clk($('[data-po2="altro"]'));ok("due posizioni: tolgo lo SL della pos. 2",true);
 await clk($('[data-po1="tp"]'));await clk($("#saveSheet"));ok("due posizioni: con una sola posizione scelta non chiude",!$("#sheet").hidden&&/Manca l'esito/.test($("#toast").textContent));
 await clk($('[data-po2="be"]'));ok("due posizioni: TP1 + pareggio = +1 %, +0,5 R",/\+1,00 % · \+0,5 R/.test($("#sheetIn").textContent));
 await clk($('[data-po2="altro"]'));$('[data-ff="p2res"]').focus();await typ('[data-ff="p2res"]',"1.5");ok("due posizioni: TP1 + altro 1,5 = +2,5 %, +1,25 R",/\+2,50 % · \+1,25 R/.test($("#sheetIn").textContent)&&document.activeElement===$('[data-ff="p2res"]'));
 await clk($('[data-po2="tp"]'));ok("due posizioni: TP1 + TP = +4 %, +2 R",/\+4,00 % · \+2 R/.test($("#sheetIn").textContent));
 await clk($("#saveSheet"));await W(200);
 const cl2=window.__W.filter(w=>w[0]==="update").slice(-1)[0][1];
 ok("due posizioni: riga chiusa",cl2.esito_pct===4&&cl2.r===2&&cl2.aperto===false&&cl2.posizioni.esito1==="tp"&&cl2.posizioni.esito2==="tp"&&cl2.posizioni.esito2_pct===null,JSON.stringify(cl2));
 // ---- GIORNO PASSATO: orario a mano
 await go("#sessione");await clk($('[data-sm="xau"]'));await clk($('[data-dg="-1"]'));{const ieri=$("#sesDate").value;
 await clk($("#newBtn"));ok("giorno prima: + Nuovo trade apre quel giorno, senza orario",$('[data-ff="d"]').value===ieri&&$('[data-ff="ora"]').value==="");
 await typ('[data-ff="ora"]',"9");ok("scheda: orario 9 = sessione Londra",$('[data-fse="Londra"]').classList.contains("on"));await clk($("#cancelSheet"));
 await clk($('[data-cmode="trade"]'));await typ("[data-crr]","1:2");await clk($("#cInvia"));ok("giorno prima: trade senza orario chiede l'orario",/scrivi l'orario di entrata/.test($("#toast").textContent));
 await typ("[data-cora]","25");await clk($("#cInvia"));ok("orario sbagliato non salva",/Orario non valido/.test($("#toast").textContent));
 await typ("[data-cora]","9");await typ("#cTxt","Trade di ieri");await clk($("#cInvia"));await W(250);
 {const r=window.__W.filter(x=>x[0]==="insert").slice(-1)[0][1];ok("giorno prima: trade con data di ieri, 09:00, Londra",r.data===ieri&&r.ora==="09:00"&&r.sessione==="Londra"&&r.motivo==="Trade di ieri",JSON.stringify(r));
}
 await clk($('[data-dg="0"]'));}
 // ---- STATISTICHE
 await go("#statistiche");
 {const v=$("#view").textContent;ok("statistiche: i blocchi del processo",["Quando segui il piano","Tutti i time frame d'accordo","trade a favore del bias","Sicurezza a fine sessione","Le parole della tua strategia","Pazienza","Le tue finestre","Costanza","Quando fai il tuo","Il risultato","Resoconto con Sara"].every(k=>v.includes(k))&&(!N||$$("svg").length>=1),["Quando segui il piano","Tutti i time frame d'accordo","trade a favore del bias","Sicurezza a fine sessione","Le parole della tua strategia","Pazienza","Le tue finestre","Costanza","Quando fai il tuo","Il risultato","Resoconto con Sara"].filter(k=>!v.includes(k)).join()+" svg"+$$("svg").length);
 ok("statistiche: niente confluenze né stato prima",!/Le confluenze|Come ero prima/.test(v));}
 if(N){ok("statistiche: time frame a favore del bias (daily)",$$(".hbars")[0].textContent.includes("D"));ok("statistiche: sicurezza a fine sessione",/4\/5/.test($("#view").textContent));ok("statistiche: quando fai il tuo con i trade da piano vinti",$$(".tcard").length>=1)}
 await clk($("[data-exp]"));await W(100);ok("esporta: file per Sara con note e trade",/# Diario XAUUSD/.test(window.__ultimoExport||"")&&/Scritta il giorno dopo/.test(window.__ultimoExport)&&/TRADE short/.test(window.__ultimoExport)||/TRADE/.test(window.__ultimoExport),(window.__ultimoExport||"").slice(0,200));
 ok("esporta: i link alle immagini durano almeno 10 anni",window.__scadLink>=3650*86400,"durata chiesta: "+window.__scadLink+" s");
 await clk($('[data-st="fx"]'));
 ok("coppia: statistiche forex con le coppie",/Le tue coppie/.test($("#view").textContent)&&!!$('[data-stc="GBPUSD"]'),$("#view").textContent.slice(0,200));
 await clk($('[data-stc="GBPUSD"]'));ok("coppia: filtro sulla coppia",$('[data-stc="GBPUSD"]').classList.contains("on")&&/GBPUSD · \d+ trade chiusi/.test($("#view").textContent)&&!/Le tue coppie/.test($("#view").textContent));
 await clk($('[data-stc=""]'));
 ok("statistiche: passa a forex, senza finestre",$('[data-st="fx"]').classList.contains("on")&&!/Le tue finestre/.test($("#view").textContent)&&/AOI/.test($("#view").textContent));
 // ---- RACCOLTA TRIGGER (2026-12-25): una chat staccata dai trade
 {const nT=JSON.stringify(window.__rows),nN=JSON.stringify(window.__note),oss=()=>window.__oss,ult=()=>window.__oss[window.__oss.length-1],tolti=()=>window.__W.filter(x=>x[0]==="remove").flatMap(x=>x[1]);
  const foto=async()=>{const c=document.createElement("canvas");c.width=c.height=4;const b=await new Promise(r=>c.toBlob(r)),dt=new DataTransfer();dt.items.add(new File([b],"p.png",{type:"image/png"}));const e=new Event("paste",{bubbles:true});Object.defineProperty(e,"clipboardData",{value:dt});document.dispatchEvent(e);await W(60)};
  const tipo=async n=>{await clk($("[data-onew]"));await typ("#oNome",n);await clk($("[data-onok]"));await W(60)};
  const inv=async()=>{if(!$("#oOra").value)await typ("#oOra","9:00");await clk($("#oInvia"))};
  await go("#trigger");ok("raccolta: sezione nel menu, vuota, con la chat",$('#nav a[data-v="trigger"]').classList.contains("on")&&/Ancora niente/.test($("#view").textContent)&&!!$("#oComp"));
  await clk($("#oInvia"));ok("raccolta: vuota non si invia",!oss().length&&/Incolla uno screenshot/.test($("#toast").textContent));
  await tipo("Primo");await tipo("Secondo");ok("raccolta: i tipi nuovi prendono A e B e si selezionano",window.__trigger.length===1&&window.__trigger[0].varianti.map(v=>v.k+v.t).join()==="APrimo,BSecondo"&&$('[data-ot="B"]').classList.contains("on"));
  await tipo("primo ");ok("raccolta: stesso nome, nessun doppione",window.__trigger[0].varianti.length===2&&$('[data-ot="A"]').classList.contains("on"));
  await foto();await foto();await typ("#oTxt","potrei entrare di qua");await inv();await W(150);
  ok("raccolta: due screenshot, testo e tipo salvati",oss().length===1&&ult().immagini.length===2&&ult().testo==="potrei entrare di qua"&&ult().tipo==="A"&&!!ult().ora,JSON.stringify(ult()));
  ok("raccolta: scheda nella chat e campo pulito",$$("#oFeed .ncard").length===1&&$$("#oFeed .shot").length===2&&$("#oTxt").value===""&&!$("[data-ot].on"));
  await foto();await inv();await W(150);ok("raccolta: solo screenshot, senza tipo",oss().length===2&&ult().tipo===null&&ult().testo==="");
  await typ("#oOra","25");await typ("#oTxt","x");await inv();ok("raccolta: orario sbagliato fermato, testo conservato",oss().length===2&&$("#oTxt").value==="x");
  {const d=$("#oData");d.value="2026-10-05";d.dispatchEvent(new Event("change",{bubbles:true}));await W(60)}await typ("#oOra","9:15");await inv();await W(120);
  ok("raccolta: giorno e ora passati, prima in ordine",ult().data==="2026-10-05"&&ult().ora==="09:15"&&$("#oFeed .ncard p").textContent==="x",JSON.stringify(ult()));
  {const id=oss()[1].id;await clk($(`[data-otag="${id}"]`));await clk($('[data-oset="B"]'));await W(80);ok("raccolta: tipo cambiato dall'etichetta",oss()[1].tipo==="B"&&oss()[1].immagini.length===1);}
  await clk($('[data-of="B"]'));ok("raccolta: filtro B",$$("#oFeed .ncard").length===1);await clk($('[data-of="-"]'));ok("raccolta: filtro senza tipo",$$("#oFeed .ncard").length===1&&/x/.test($("#oFeed").textContent));
  await clk($('[data-of="A"]'));await typ("#oTxt","altra");await inv();await W(120);ok("raccolta: inviata con un filtro diverso, si vede lo stesso",$$("#oFeed .ncard").length===4);
  // fascia oraria e com'è andata
  {const n=oss().length;await typ("#oTxt","fascia");await clk($("#oInvia"));ok("raccolta: senza ora non si invia, il testo resta",oss().length===n&&/da che ora a che ora/.test($("#toast").textContent)&&$("#oTxt").value==="fascia");
   await typ("#oOra","915");await typ("#oFine","9:05");await clk($("#oInvia"));ok("raccolta: fascia al contrario fermata",oss().length===n&&/finisce prima/.test($("#toast").textContent));
   await typ("#oFine","99");await clk($("#oInvia"));ok("raccolta: fine sbagliata fermata",oss().length===n&&/non valido/.test($("#toast").textContent));
   await typ("#oFine","940");await clk($('[data-oe="no"]'));ok("raccolta: scegliere l'esito non perde gli orari",$("#oOra").value==="915"&&$("#oFine").value==="940"&&$('[data-oe="no"]').classList.contains("on"));
   await clk($("#oInvia"));await W(120);const x=ult(),el=()=>$(`[data-o="${x.id}"]`);ok("raccolta: fascia ed esito salvati e in vista",x.ora==="09:15"&&x.ora_fine==="09:40"&&x.esito==="no"&&/09:15.*09:40/.test(el().textContent)&&/1:2 no/.test(el().textContent)&&!$("[data-oe].on")&&$("#oOra").value===""&&$("#oFine").value==="",JSON.stringify(x));
   await clk($(`[data-oedit="${x.id}"]`));ok("raccolta: modifica riporta fascia ed esito",$("#oOra").value==="09:15"&&$("#oFine").value==="09:40"&&$('[data-oe="no"]').classList.contains("on"));
   await clk($('[data-oe="si"]'));await clk($("#oInvia"));await W(120);ok("raccolta: esito corretto",oss().find(y=>y.id===x.id).esito==="si"&&oss().find(y=>y.id===x.id).ora_fine==="09:40"&&oss().length===n+1);
   await clk($(`[data-oedit="${x.id}"]`));await clk($('[data-oe="si"]'));await typ("#oFine","");await clk($("#oInvia"));await W(120);const y=oss().find(z=>z.id===x.id);ok("raccolta: esito e fine si possono togliere",y.esito===null&&y.ora_fine===null&&y.ora==="09:15");}
  {const n=oss().length;await typ("#oTxt","rr");await typ("#oOra","10");await typ("#oMax","tanto");await clk($("#oInvia"));ok("raccolta: RR massimo scritto male fermato",oss().length===n&&/RR massimo non valido/.test($("#toast").textContent));
   await typ("#oMax","1:4,5");await clk($('[data-oe="no"]'));await clk($("#oInvia"));ok("raccolta: 1:2 no con massimo 1:4,5 fermato",oss().length===n&&/Correggi/.test($("#toast").textContent)&&$("#oMax").value==="1:4,5");
   await clk($('[data-oe="no"]'));await clk($("#oInvia"));await W(120);const x=ult();ok("raccolta: dal massimo si capisce che 1:2 è raggiunto",x.rr_max===4.5&&x.esito==="si"&&/1:2 sì · max 1:4,5/.test($(`[data-o="${x.id}"]`).textContent)&&$("#oMax").value==="",JSON.stringify(x));
   await clk($(`[data-oedit="${x.id}"]`));ok("raccolta: modifica riporta l'RR massimo",$("#oMax").value==="1:4,5"&&$('[data-oe="si"]').classList.contains("on"));await typ("#oMax","1,5");ok("raccolta: il sì/no segue il massimo mentre scrivo",$('[data-oe="no"]').classList.contains("on")&&!$('[data-oe="si"]').classList.contains("on"));await clk($("#oInvia"));await W(120);const y=oss().find(z=>z.id===x.id);ok("raccolta: massimo sotto 1:2 = non raggiunto",y.rr_max===1.5&&y.esito==="no");
   await typ("#oTxt","giusto due");await typ("#oOra","11");await typ("#oMax","1:2");await clk($("#oInvia"));await W(120);ok("raccolta: massimo 1:2 esatto = raggiunto",ult().esito==="si"&&ult().rr_max===2);
   await clk($(`[data-oedit="${y.id}"]`));await typ("#oMax","");await clk($("#oInvia"));await W(120);const z=oss().find(q=>q.id===x.id);ok("raccolta: tolto il massimo, il sì/no ricavato non resta",z.rr_max===null&&z.esito===null,JSON.stringify(z));}
  {const n=oss().length;await typ("#oTxt","rr rete");await typ("#oOra","12");await typ("#oMax","1:4");window.__FAILUP=true;await foto();await clk($("#oInvia"));await W(150);window.__FAILUP=false;await typ("#oMax","");await clk($("#oInvia"));await W(150);
   ok("raccolta: massimo tolto dopo uno screenshot fallito, niente sì rimasto",oss().length===n+1&&ult().rr_max===null&&ult().esito===null&&ult().immagini.length===1,JSON.stringify(ult()));
   const a=ult(),b=oss()[0],R=id=>oss().find(q=>q.id===id);await clk($(`[data-oedit="${a.id}"]`));await typ("#oFine","12:30");await clk($(`[data-oedit="${b.id}"]`));ok("raccolta: orari cambiati e non salvati, modifica non li butta",$("#oFine").value==="12:30"&&/Prima salva/.test($("#toast").textContent));
   Object.assign(R(a.id),{rr_max:7,esito:"si",testo:"dal Mac"});await clk($("#oInvia"));await W(120);ok("raccolta: due pagine aperte, si scrive solo quello che ho cambiato",R(a.id).rr_max===7&&R(a.id).esito==="si"&&R(a.id).testo==="dal Mac"&&R(a.id).ora_fine==="12:30"&&R(a.id).immagini.length===1,JSON.stringify(R(a.id)));
   Object.assign(R(a.id),{ora_fine:"12:45"});await clk($(`[data-oedit="${a.id}"]`));ok("raccolta: modifica parte dalla versione più nuova",$("#oFine").value==="12:45"&&$("#oMax").value==="1:7");await clk($("#oAnnulla"));
   await typ("#oOra","8");await clk($(`[data-oedit="${a.id}"]`));ok("raccolta: bozza con solo gli orari non si perde",$("#oOra").value==="8"&&/Prima invia/.test($("#toast").textContent));await typ("#oOra","");
   await typ("#oTxt","senza ora");await clk($("[data-onew]"));await clk($("#oInvia"));ok("raccolta: senza ora con nuovo tipo aperto, porta al campo ora",document.activeElement===$("#oOra")&&$("#oTxt").value==="senza ora");await typ("#oTxt","")}
  // rete che cade
  {const n=oss().length;window.__FAILUP=true;await foto();await typ("#oTxt","rete");await inv();await W(150);ok("raccolta: screenshot fallito, resta lì da riprovare",oss().length===n+1&&/non sono entrati/.test($("#toast").textContent)&&$$("#oComp .cth").length===1);
   window.__FAILUP=false;await inv();await W(150);ok("raccolta: riprovo, una riga sola con lo screenshot",oss().length===n+1&&ult().immagini.length===1&&!$("#oComp .cth"));
   window.__FAIL=true;await typ("#oTxt","non va");await inv();await W(120);window.__FAIL=false;ok("raccolta: salvataggio fallito, il testo resta",oss().length===n+1&&$("#oTxt").value==="non va");await typ("#oTxt","");await typ("#oOra","")}
  // modifica: togliere uno screenshot e cambiare testo
  {const o=oss()[0],via=o.immagini[0];await clk($(`[data-oedit="${o.id}"]`));ok("raccolta: modifica carica tutto",$("#oTxt").value==="potrei entrare di qua"&&$$("#oComp .cth").length===2&&$('[data-ot="A"]').classList.contains("on"));
   await clk($("[data-ormk]"));await typ("#oTxt","cambiato");await inv();await W(150);const x=oss().find(y=>y.id===o.id);ok("raccolta: modificata, tolto solo quello screenshot",x.testo==="cambiato"&&x.immagini.length===1&&!x.immagini.includes(via)&&tolti().includes(via)&&!tolti().includes(x.immagini[0]),JSON.stringify(x));}
  // nomi dei tipi e punti
  await clk($("[data-ed]"));ok("raccolta: un tipo usato non si può togliere",!$("[data-edx]"));await tipo("Terzo");await typ('[data-edt="0"]',"Rinominato");await typ("#edP","uno\n\ndue");await clk($("[data-edok]"));await W(80);
  ok("raccolta: rinomina, punti, e il tipo aggiunto nel frattempo resta",window.__trigger[0].varianti.map(v=>v.k+v.t).join()==="ARinominato,BSecondo,CTerzo"&&window.__trigger[0].punti.join()==="uno,due"&&/A · Rinominato/.test($("#oFeed").textContent),JSON.stringify(window.__trigger[0]));
  // casi trovati dal revisore
  {const d=$("#oData"),n=oss().length;d.focus();d.value="2026-10-01";d.dispatchEvent(new Event("change",{bubbles:true}));await W(40);ok("raccolta: scrivere la data non sposta il cursore",$("#oData")===d&&document.activeElement===d);
   d.value="2026-10-11";d.dispatchEvent(new Event("change",{bubbles:true}));await typ("#oTxt","primo testo");window.__FAILUP=true;await foto();await inv();await W(150);
   await typ("#oTxt","testo corretto");await clk($('[data-ot="B"]'));window.__FAILUP=false;await inv();await W(150);const x=ult();
   ok("raccolta: corretto prima di riprovare, si salva la correzione",oss().length===n+1&&x.data==="2026-10-11"&&x.testo==="testo corretto"&&x.tipo==="B"&&x.immagini.length===1,JSON.stringify(x));
   await typ("#oTxt","uno");await foto();await typ("#oOra","9:00");$("#oInvia").click();await foto();await W(200);ok("raccolta: incollato durante il salvataggio, resta pronto per il prossimo",ult().testo==="uno"&&ult().immagini.length===1&&$$("#oComp .cth").length===1&&$("#oTxt").value==="");
   await clk($(`[data-oedit="${x.id}"]`));ok("raccolta: modifica non butta la bozza",$$("#oComp .cth").length===1&&/Prima invia/.test($("#toast").textContent));await clk($("[data-ormp]"));
   await clk($(`[data-oedit="${x.id}"]`));await clk($(`[data-otag="${x.id}"]`));await clk($('[data-oset="A"]'));await inv();await W(100);ok("raccolta: tipo cambiato dall'etichetta durante la modifica, resta",oss().find(y=>y.id===x.id).tipo==="A");}
  // Mac e telefono aperti insieme
  {window.__trigger[0]={...window.__trigger[0],varianti:[...window.__trigger[0].varianti,{k:"D",t:"dal telefono"}]};const o=oss()[1];o.immagini=[...o.immagini,"altrove.png"];
   await tipo("dal Mac");ok("raccolta: due pagine aperte, i tipi non si sovrascrivono",window.__trigger[0].varianti.map(v=>v.k+v.t).slice(-2).join()==="Ddal telefono,Edal Mac",JSON.stringify(window.__trigger[0].varianti));
   await clk($(`[data-otag="${o.id}"]`));await clk($('[data-oset="C"]'));ok("raccolta: l'etichetta cambia solo il tipo",oss().find(y=>y.id===o.id).tipo==="C"&&oss().find(y=>y.id===o.id).immagini.includes("altrove.png"));
   await clk($("[data-ed]"));await clk($$("[data-edx]").pop());await clk($("[data-edok]"));await W(60);ok("raccolta: tolto un tipo mai usato, non resta scelto di nascosto",!window.__trigger[0].varianti.some(v=>v.k==="E")&&!$("[data-ot].on"));}
  // posizione e bozza
  await typ("#oTxt","bozza");await go("#trade");await go("#trigger");ok("raccolta: la bozza resta se cambio sezione",$("#oTxt").value==="bozza");await typ("#oTxt","");
  // elimina
  {const n=oss().length,o=oss()[0],im=o.immagini[0];await clk($(`[data-odel="${o.id}"]`));await clk($(`[data-odel="${o.id}"]`));ok("raccolta: il doppio clic non elimina, chiede conferma",oss().length===n);await W(600);await clk($(`[data-odel="${o.id}"]`));await W(80);ok("raccolta: eliminata con il suo screenshot, le altre restano",oss().length===n-1&&!oss().some(x=>x.id===o.id)&&tolti().includes(im));}
  ok("raccolta: trade e diario mai toccati",JSON.stringify(window.__rows)===nT&&JSON.stringify(window.__note)===nN);
  // il trigger non sta più nei trade
  await clk($("#newBtn"));ok("scheda trade: niente trigger",!/Trigger di entrata|screenshot M1/i.test($("#sheet").textContent));
  {const n=window.__rows.length;if($('[data-fs="xau"]'))await clk($('[data-fs="xau"]'));window.__FAILUP=true;await foto();await clk($("#saveSheet"));await W(150);ok("scheda trade: screenshot fallito, resta aperta",!$("#sheet").hidden&&window.__rows.length===n+1);window.__FAILUP=false;await clk($("#saveSheet"));await W(150);ok("scheda trade: riprovo, nessun doppione",$("#sheet").hidden&&window.__rows.length===n+1&&window.__rows[n].immagini.length===1);}
  await go("#statistiche");ok("statistiche: niente trigger",!/Trigger ·/.test($("#view").textContent));}
 // ---- IMPOSTAZIONI
 await clk($("#gearBtn"));ok("impostazioni: stato archivio e mail",/collegato/.test($("#syncSt").textContent)&&/test@test.it/.test($("#who").textContent));
 await clk($('#pop [data-pal="verde"]'));ok("impostazioni: verde toglie data-pal",!document.documentElement.hasAttribute("data-pal"));
 await clk($('#pop [data-pal="mono"]'));ok("impostazioni: mono rimesso",document.documentElement.getAttribute("data-pal")==="mono");
 await clk($("#logoutBtn"));await W(100);ok("esci: torna al login",!$("#login").hidden&&$("#app").hidden);
 {const P="prova/scade.png",n0=window.__firme||0,DN=Date.now;
  await window.__urlFor(P);await window.__urlFor(P);const una=(window.__firme||0)-n0===1;
  Date.now=()=>DN()+51*60000;await window.__urlFor(P);Date.now=DN;
  ok("immagini: il link si riusa, ma dopo 50 minuti se ne chiede uno nuovo (scade dopo un'ora)",una&&(window.__firme||0)-n0===2,"firme chieste: "+((window.__firme||0)-n0));}
 ok("niente scroll orizzontale",document.documentElement.scrollWidth<=window.innerWidth+1,document.documentElement.scrollWidth+">"+window.innerWidth);
 ok("niente errori JS",errs.length===0,errs.join(" | "));
}catch(e){R.push("FAIL eccezione :: "+e.message+" "+(e.stack||"").split("\n")[1])}
const pre=document.createElement("pre");pre.id="esito";pre.textContent=R.join("\n");document.body.appendChild(pre);
})();
