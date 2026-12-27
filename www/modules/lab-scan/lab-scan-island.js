var StoichLabScanBundle=(function(E){"use strict";const nt=/\b(?:TARE|CAL|HOLD|MODE|MAX|MIN|NET|GROSS|STABLE|AUTO|ZERO|UNIT|PRINT|ATC|READY|RANGE|ESC|MENU|ENTER)\b/gi;function st(e){return String(e??"").replace(/\r/g,`
`).replace(nt," ").replace(/[−–—]/g,"-").split(/(\s+)/).map(r=>{if(!r||/^\s+$/.test(r)||/^(?:pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)$/i.test(r))return r;const a=r.match(/^([+-]?[0-9OoDlI|SsBZ.,]+)(pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)?$/i);if(a){const u=a[1],c=a[2]??"";if(/[0-9.,]/.test(u)){const l=u.replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".");return c?`${l} ${c}`:l}}const o=r.match(/^pH([+-]?[0-9OoDlI|SsBZ.,]+)$/i);return o?`pH ${o[1].replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".")}`:r}).join("").replace(/[ \t]+/g," ").trim()}const at={g:{canonical:"g",instrument:"balance",minReasonable:0,maxReasonable:5e4},mg:{canonical:"mg",instrument:"balance",minReasonable:0,maxReasonable:1e6},ug:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},µg:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},kg:{canonical:"kg",instrument:"balance",minReasonable:0,maxReasonable:500},ph:{canonical:"pH",instrument:"ph_meter",minReasonable:0,maxReasonable:14},mv:{canonical:"mV",instrument:"ph_meter",minReasonable:-2e3,maxReasonable:2e3},abs:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},au:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},od:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},"%t":{canonical:"%T",instrument:"spec",minReasonable:0,maxReasonable:100},nm:{canonical:"nm",instrument:"spec",minReasonable:180,maxReasonable:1200},"°c":{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},c:{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},k:{canonical:"K",instrument:"thermometer",minReasonable:0,maxReasonable:1e3},ml:{canonical:"mL",instrument:"burette",minReasonable:0,maxReasonable:1e4},ul:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},µl:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},l:{canonical:"L",instrument:"burette",minReasonable:0,maxReasonable:1e3}};function ot(e){const s=st(e),r=[];let a=null;const o=s.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i);if(o){const m=Number(o[1]);Number.isFinite(m)&&m>=-50&&m<=200&&(a=m)}let u=null;const c=s.match(/(\d+(?:\.\d+)?)\s*nm\b/i);if(c){const m=Number(c[1]);Number.isFinite(m)&&m>=180&&m<=1200&&(u=m)}const l=/\bpH\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const m of s.matchAll(l)){const g=Number(m[1]);if(!Number.isFinite(g))continue;const w=g>=0&&g<=14;r.push({value:g,unit:"pH",instrumentType:"ph_meter",wavelengthNm:null,tempC:a,matchedText:m[0].trim(),confidence:w?.96:.45})}const i=/\b(?:Abs|AU|OD)\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const m of s.matchAll(i)){const g=Number(m[1]);if(!Number.isFinite(g))continue;const w=g>=-.5&&g<=5;r.push({value:g,unit:"Abs",instrumentType:"spec",wavelengthNm:u,tempC:null,matchedText:m[0].trim(),confidence:w?.94:.45})}const b=/([+-]?\d+(?:\.\d+)?)\s*(mg|ug|µg|kg|g|pH|mV|Abs|AU|OD|%T|nm|°C|mL|uL|µL|L|K)\b/gi;for(const m of s.matchAll(b)){const g=Number(m[1]);if(!Number.isFinite(g))continue;const w=m[2].toLowerCase(),d=at[w];if(!d)continue;let f=g>=d.minReasonable&&g<=d.maxReasonable?.92:.4;d.canonical==="nm"&&/\b(?:Abs|AU|OD)\b/i.test(s)&&(f=.65),d.canonical==="°C"&&/\bpH\b/i.test(s)&&(f=.65),r.push({value:g,unit:d.canonical,instrumentType:d.instrument,wavelengthNm:d.canonical==="Abs"?u:null,tempC:d.instrument==="ph_meter"?a:null,matchedText:m[0].trim(),confidence:f})}if(r.length===0){const m=/([+-]?\d+\.\d+|\d+)/g;for(const g of s.matchAll(m)){const w=Number(g[1]);Number.isFinite(w)&&r.push({value:w,unit:"g",instrumentType:"balance",wavelengthNm:null,tempC:null,matchedText:g[0],confidence:g[0].includes(".")?.55:.35})}}const T=new Map;for(const m of r){const g=`${m.value}|${m.unit}`,w=T.get(g);(!w||m.confidence>w.confidence)&&T.set(g,m)}const S=Array.from(T.values()).sort((m,g)=>g.confidence-m.confidence);return{sanitizedText:s,candidates:S,best:S[0]??null}}const lt=[{match:/\b(?:h3po4|phosphat(?:e|e\s*1))\b/i,name:"Phosphate (pKa1)",pKa:2.15},{match:/\b(?:citrat(?:e)?)\b/i,name:"Citrate (pKa2)",pKa:4.76},{match:/\b(?:formate|hcooh|formic)\b/i,name:"Formate",pKa:3.75},{match:/\b(?:acetate|acetic|ch3cooh|naoac|hoac)\b/i,name:"Acetate",pKa:4.76},{match:/\bmes\b/i,name:"MES",pKa:6.15},{match:/\b(?:bicarbonate|h2co3|hco3)\b/i,name:"Bicarbonate (pKa1)",pKa:6.35},{match:/\b(?:pbs|h2po4|hpo4|phosphate)\b/i,name:"Phosphate (pKa2)",pKa:7.2},{match:/\bmops\b/i,name:"MOPS",pKa:7.2},{match:/\bhepes\b/i,name:"HEPES",pKa:7.55},{match:/\btris\b/i,name:"Tris",pKa:8.07},{match:/\bborate\b/i,name:"Borate",pKa:9.24},{match:/\b(?:ammonium|nh4)\b/i,name:"Ammonium",pKa:9.25},{match:/\bcarbonate\b/i,name:"Carbonate (pKa2)",pKa:10.33}],it=[{match:/\b(?:sn2|williamson|nacn|nal|backside)\b/i,deckId:"sn2",label:"SN2 Mechanisms"},{match:/\b(?:sn1|solvolysis|carbocation)\b/i,deckId:"sn1",label:"SN1 Mechanisms"},{match:/\b(?:e2|t-?buok|zaitsev|hofmann|dehydrohalogenation)\b/i,deckId:"e2",label:"E2 Elimination"},{match:/\b(?:e1|dehydration)\b/i,deckId:"e1",label:"E1 Elimination"},{match:/\b(?:markovnikov|roor|peroxide|hbr|br2|alkene\s+add)\b/i,deckId:"addition",label:"Alkene Addition"},{match:/\b(?:eas|friedel|nitration|bromination|benzene|hno3)\b/i,deckId:"eas",label:"EAS Aromatic"}];function D(e){const s=e.toLowerCase();return s==="um"||s==="µm"?"uM":s==="mm"?"mM":"M"}function k(e){const s=e.toLowerCase();return s==="ul"||s==="µl"?"uL":s==="ml"?"mL":"L"}function Z(e){const s=e.toLowerCase();return s==="ug"||s==="µg"?"ug":s==="mg"?"mg":s==="kg"?"kg":"g"}function Y(e){const s=String(e??"").replace(/\r/g,`
`),r=s.split(`
`).map(h=>h.trim()).filter(Boolean),a=[],o=s.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i),u=o?Number(o[1]):null,c=s.match(/(\d{3,4}(?:\.\d+)?)\s*nm\b/i),l=c&&Number(c[1])>=180&&Number(c[1])<=1200?Number(c[1]):null,i=[];for(const h of r){const y=h.match(/^(\d+(?:\.\d+)?)\s*mL\s*(?:[:;,=\-–—→]|\s+)\s*(?:pH\s*[:=]?\s*)?(\d+(?:\.\d+)?)(?:\s*pH)?\b/i);if(y){const M=Number(y[1]),L=Number(y[2]);Number.isFinite(M)&&M>=0&&M<=5e3&&Number.isFinite(L)&&L>=0&&L<=14&&i.push({volumeMl:M,pH:L})}}i.length>=2&&a.push({kind:"titration",label:`Plot Titration (${i.length} pts)`,summary:`${i[0].volumeMl}–${i[i.length-1].volumeMl} mL · Find V_eq & pKa`,points:i,tempC:u});const b=[];let T="mM",S=null;for(const h of r){const y=h.match(/\b(?:unk|unknown|sample)\b[^\d+-]*([+-]?\d+(?:\.\d+)?)\s*(?:Abs|AU|OD)\b/i);if(y&&Number.isFinite(Number(y[1]))){S=Number(y[1]);continue}const M=h.match(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\s*(?:[:;,=\-–—→]|\s+)\s*(?:Abs\s*[:=]?\s*)?([+-]?\d+(?:\.\d+)?)\s*(?:Abs|AU|OD)\b/i);if(M){const L=Number(M[1]),R=Number(M[3]);Number.isFinite(L)&&L>=0&&Number.isFinite(R)&&R>=-.5&&R<=5&&(T=D(M[2]),b.push({conc:L,abs:R}))}}b.length>=2&&a.push({kind:"beer_lambert",label:`Beer-Lambert Fit (${b.length} stds${l?` · ${l} nm`:""})`,summary:`OLS slope ε·b & R²${S!==null?` · Solve unknown (${S} Abs)`:""}`,wavelengthNm:l,standards:b,concUnit:T,unknownAbs:S});const m=s.match(/\bpH\s*[:=]?\s*(\d+(?:\.\d+)?)\b/i)??s.match(/(\d+(?:\.\d+)?)\s*pH\b/i),g=s.match(/\bpKa\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/i),w=lt.find(h=>h.match.test(s))??null,d=Array.from(s.matchAll(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b/g));if(m||g||w){const h=m?Number(m[1]):null,y=h!==null&&h>=0&&h<=14?h:null,M=g?Number(g[1]):(w==null?void 0:w.pKa)??null,L=d[0]?Number(d[0][1]):null,R=d[1]?Number(d[1][1]):null,et=d[0]?D(d[0][2]):"M";if(y!==null||M!==null){const U=[];y!==null&&U.push(`pH ${y}`),M!==null&&U.push(`pKa ${M}`),w&&U.push(w.name),L!==null&&R!==null&&U.push(`${L}/${R} ${et}`),u!==null&&U.push(`${u} °C`),a.push({kind:"buffer",label:`Buffer / pH (${y!==null?`pH ${y}`:(w==null?void 0:w.name)??`pKa ${M}`})`,summary:U.join(" · "),pH:y,pKa:M,baseConc:R,acidConc:L,concUnit:et,tempC:u,matchedBufferName:(w==null?void 0:w.name)??null})}}const p=s.match(/(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b[^.\n]{0,40}?(?:->|→|to|in)\s*(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/i);p&&a.push({kind:"dilution",label:"Dilution (C1V1 = C2V2)",summary:`${p[1]} ${k(p[2])} of ${p[3]} ${D(p[4])} → ${p[5]} ${k(p[6])}`,v1:Number(p[1]),v1Unit:k(p[2]),c1:Number(p[3]),c1Unit:D(p[4]),v2:Number(p[5]),v2Unit:k(p[6]),c2:null,c2Unit:D(p[4])});const f=s.match(/(\d+(?:\.\d+)?)\s*(ug|µg|mg|kg|g)\s*(?:of\s+)?([A-Z][a-z]?(?:\d+)?(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)*(?:[·.]\d*H2O)?)?\s+(?:in|to)\s+(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/);if(f){const h=(f[3]||"").trim();a.push({kind:"molarity",label:`Molarity (${f[1]} ${Z(f[2])}${h?` ${h}`:""})`,summary:`in ${f[4]} ${k(f[5])}${h?" · Auto MW":""}`,mass:Number(f[1]),massUnit:Z(f[2]),volume:Number(f[4]),volumeUnit:k(f[5]),formula:h})}for(const h of r)if(/(?:->|→|⇌)/.test(h)&&/[A-Z][a-z]?\d*/.test(h)&&!/\bmL\b|\bAbs\b|\bM\b\s*->/i.test(h)){const y=h.replace(/^eq(?:uation)?\s*[:=]\s*/i,"").trim();if(y.includes("+")||/\d/.test(y)){a.push({kind:"equation",label:"Balance Equation",summary:y.slice(0,72),equation:y.replace(/→/g,"->")});break}}const A=new Set,v=/\b((?:[A-Z][a-z]?\d*){2,}(?:[·.]\d*H2O)?|[A-Z][a-z]?\((?:[A-Z][a-z]?\d*)+\)\d+)\b/g;for(const h of s.matchAll(v)){const y=h[1];if(!(/^(?:PH|OD|AU|AT|IN|TO|IF|ON|OK|NO|ID|SD|MW|UV|IR|GC|LC|MS|NMR|TLC|PCR|PBS|MES|MOPS|Tris|HEPES|EDTA|DMSO|EtOAc|EtOH|MeOH|SN|EA|RSD|ATC|MAX|MIN|CAL|HOLD|MODE|AUTO|ZERO|UNIT|H2O2)$/i.test(y)&&y!=="H2O2")&&!A.has(y)&&(A.add(y),a.push({kind:"formula",label:`Molar Mass · ${y}`,summary:"Parse formula & elemental composition",formula:y}),A.size>=2))break}const x=s.match(/(?:(?:stir|heat|reflux|incubate|cool|wait|dry|centrifuge|shake|hold|mix)\s+(?:for\s+)?)?(\d{1,3})\s*(min(?:ute)?s?|hrs?|hours?)\b/i);if(x){const h=Number(x[1]),y=/^h/i.test(x[2]),M=Math.min(240,Math.max(1,y?h*60:h));a.push({kind:"timer",label:`Start ${M}m Lab Timer`,summary:x[0].trim().slice(0,64),durationMin:M,task:x[0].trim().slice(0,64)})}for(const h of r){const y=h.match(/^(?:TODO|TASK|ACTION|\[\s*\])\s*[:\-]?\s*(.+)$/i);if(y&&y[1].trim()){const M=y[1].trim().slice(0,120);if(a.push({kind:"task",label:"Add to Protocol Tasks",summary:M,text:M}),a.filter(L=>L.kind==="task").length>=3)break}}for(const h of it)if(h.match.test(s)){a.push({kind:"orgo",label:`Drill ${h.label}`,summary:"Open matching reaction deck in Organic Mechanisms",deckId:h.deckId,query:s.slice(0,60)});break}return{rawText:s,actions:a}}function rt(e,s,r){const a=e.length;if(a===0)return{sessionTag:s,unit:r,n:0,mean:0,sd:null,rsdPercent:null,min:0,max:0};const o=e.reduce((b,T)=>b+T,0)/a,u=Math.min(...e),c=Math.max(...e);let l=null,i=null;if(a>=2){const b=e.reduce((T,S)=>T+(S-o)*(S-o),0)/(a-1);l=Math.sqrt(b),i=Math.abs(o)>1e-12?l/Math.abs(o)*100:null}return{sessionTag:s,unit:r,n:a,mean:o,sd:l,rsdPercent:i,min:u,max:c}}function W(e){const s=e.filter(o=>!o.deletedAt).sort((o,u)=>(u.timestamp||0)-(o.timestamp||0)),r=new Map;for(const o of s){const u=(o.sessionTag||"").trim()||"General",c=r.get(u)??[];c.push(o),r.set(u,c)}const a=[];for(const[o,u]of r.entries()){const c=new Map;for(const i of u){const b=i.unit||"",T=c.get(b)??[];T.push(i.value),c.set(b,T)}const l=Array.from(c.entries()).map(([i,b])=>rt(b,o,i));a.push({sessionTag:o,readings:u,statsByUnit:l})}return a}function ct(e){const s=String(e??"");return/[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}function ut(e){const s=["timestamp_iso","session_tag","sample_label","instrument_type","value","unit","wavelength_nm","temp_c","source","note"].join(","),r=e.filter(a=>!a.deletedAt).sort((a,o)=>(a.timestamp||0)-(o.timestamp||0)).map(a=>[new Date(a.timestamp).toISOString(),a.sessionTag||"General",a.sampleLabel||"",a.instrumentType,a.value,a.unit,a.wavelengthNm??"",a.tempC??"",a.source,a.note||""].map(ct).join(","));return[s,...r].join(`
`)}function X(e){if(!Number.isFinite(e))return"—";const s=Math.abs(e);return s===0?"0":s>=1e5||s<.001?e.toExponential(3):Number(e.toPrecision(4)).toString()}function mt(e,s="Lab Readings"){const r=e.filter(c=>!c.deletedAt).sort((c,l)=>(c.timestamp||0)-(l.timestamp||0));if(r.length===0)return`### ${s}

_No readings recorded._`;const a=[`### ${s}`,"","| Time | Session | Sample | Instrument | Value | Aux | Source | Note |","|---|---|---|---|---:|---|---|---|"];for(const c of r){const l=new Date(c.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),i=[];c.wavelengthNm!==null&&i.push(`${c.wavelengthNm} nm`),c.tempC!==null&&i.push(`${c.tempC} °C`);const b=T=>T.replace(/\|/g,"\\|").replace(/\n/g," ");a.push(`| ${l} | ${b(c.sessionTag||"General")} | ${b(c.sampleLabel||"—")} | ${b(c.instrumentType)} | **${c.value} ${b(c.unit)}** | ${i.join(", ")||"—"} | ${c.source} | ${b(c.note||"—")} |`)}const o=W(r),u=[];for(const c of o)for(const l of c.statsByUnit)if(l.n>=2&&l.sd!==null){const i=l.rsdPercent!==null?` (${l.rsdPercent.toFixed(2)}% RSD)`:"";u.push(`- **${c.sessionTag} (${l.unit}, n=${l.n}):** ${X(l.mean)} ± ${X(l.sd)} ${l.unit}${i}`)}return u.length>0&&a.push("","**Replicate Summary:**",...u),a.join(`
`)}function _(){var s;const e=window.Capacitor;return((s=e==null?void 0:e.Plugins)==null?void 0:s.LabOcr)??null}function $(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function dt(){return`lab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function j(e){if(!Number.isFinite(e))return"—";if(e===0)return"0";const s=Math.abs(e);return s>=1e5||s<.001?e.toExponential(3):Number(e.toPrecision(4)).toString()}const pt=["g","mg","µg","pH","mV","Abs","%T","nm","°C","K","mL","µL","L"];let C=null,t=null,K=null,F=null,P={readings:[]},I={},O=null;function bt(){const e=new Date,s=e.getFullYear(),r=String(e.getMonth()+1).padStart(2,"0"),a=String(e.getDate()).padStart(2,"0");return`${s}-${r}-${a}`}async function z(){if(!(t!=null&&t.listScanPhotos)){I={};return}try{const e=await t.listScanPhotos({targetType:"reading"}),s={};for(const r of e)s[r.targetId]||(s[r.targetId]=[]),s[r.targetId].push(r);I=s}catch{I={}}}let n={scanMode:"meter",cameraActive:!1,cameraError:null,ocrBusy:!1,rawOcrInput:"",noteInput:"",noteActions:[],candidates:[],value:"",unit:"g",instrumentType:"balance",sampleLabel:"",sessionTag:"",wavelengthNm:"",tempC:"",note:"",source:"manual",sessionFilter:"__all__",pendingPhotoDataUrl:null,pendingPhotoName:"",attachPhoto:!0};function q(){O&&(O.getTracks().forEach(e=>e.stop()),O=null),n.cameraActive=!1}function J(e){P=e(P),t==null||t.saveModuleState(P)}function Q(e,s="ocr"){n.value=String(e.value),n.unit=e.unit,n.instrumentType=e.instrumentType,e.wavelengthNm!==null&&(n.wavelengthNm=String(e.wavelengthNm)),e.tempC!==null&&(n.tempC=String(e.tempC)),n.source=s}function G(e,s){var a,o,u;if(n.scanMode==="note"){n.noteInput=e;const c=Y(e);n.noteActions=c.actions,(a=t==null?void 0:t.showToast)==null||a.call(t,c.actions.length>0?`Detected ${c.actions.length} chemistry action${c.actions.length===1?"":"s"}`:"No structured chemistry actions detected — try adding units, pH, or formulas");return}n.rawOcrInput=e;const r=ot(e);n.candidates=r.candidates,r.best?(Q(r.best,s),(o=t==null?void 0:t.showToast)==null||o.call(t,`Extracted ${r.best.value} ${r.best.unit} — tap Log Reading to save`)):(u=t==null?void 0:t.showToast)==null||u.call(t,"No numeric instrument reading found — enter manually")}function ht(e){var s,r,a,o,u,c,l,i,b,T;if(e.kind==="buffer")(s=t==null?void 0:t.openModuleWithPayload)==null||s.call(t,"pchem","solutions",{kind:"buffer",pH:e.pH,pKa:e.pKa,baseConc:e.baseConc,acidConc:e.acidConc,concUnit:e.concUnit,tempC:e.tempC,label:e.matchedBufferName||"Lab note"});else if(e.kind==="titration")(r=t==null?void 0:t.openModuleWithPayload)==null||r.call(t,"pchem","solutions",{kind:"titration",points:e.points,tempC:e.tempC,label:"Lab note titration"});else if(e.kind==="beer_lambert")(a=t==null?void 0:t.openModuleWithPayload)==null||a.call(t,"pchem","solutions",{kind:"beer_lambert",wavelengthNm:e.wavelengthNm,standards:e.standards,concUnit:e.concUnit,unknownAbs:e.unknownAbs,label:"Lab note spec"});else if(e.kind==="molarity")(o=t==null?void 0:t.openModuleWithPayload)==null||o.call(t,"pchem","solutions",{kind:"molarity",mass:e.mass,massUnit:e.massUnit,volume:e.volume,volumeUnit:e.volumeUnit,formula:e.formula,label:"Lab note prep"});else if(e.kind==="dilution")(u=t==null?void 0:t.openModuleWithPayload)==null||u.call(t,"pchem","solutions",{kind:"dilution",c1:e.c1,c1Unit:e.c1Unit,v1:e.v1,v1Unit:e.v1Unit,c2:e.c2,c2Unit:e.c2Unit,v2:e.v2,v2Unit:e.v2Unit,label:"Lab note dilution"});else if(e.kind==="formula")(c=t==null?void 0:t.openModuleWithPayload)==null||c.call(t,"pchem","stoich",{kind:"formula",formula:e.formula});else if(e.kind==="equation")(l=t==null?void 0:t.openModuleWithPayload)==null||l.call(t,"pchem","stoich",{kind:"equation",equation:e.equation});else if(e.kind==="timer")(i=t==null?void 0:t.startLabTimer)==null||i.call(t,{task:e.task,durationMin:e.durationMin});else{if(e===null)return;e.kind==="task"?(b=t==null?void 0:t.addProtocolTask)==null||b.call(t,e.text):e.kind==="orgo"&&((T=t==null?void 0:t.openModuleWithPayload)==null||T.call(t,"orgo","",{deckId:e.deckId,query:e.query}))}}async function ft(){var e;if(n.cameraError=null,!((e=navigator.mediaDevices)!=null&&e.getUserMedia)){n.cameraError="Live camera stream unavailable in this browser; use Capture Photo or Manual Entry.",N();return}try{O=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:!1}),n.cameraActive=!0,N();const s=C==null?void 0:C.querySelector("#ls-video");s&&O&&(s.srcObject=O,await s.play().catch(()=>{}))}catch(s){n.cameraError=s instanceof Error?s.message:"Camera permission denied.",n.cameraActive=!1,N()}}async function yt(){var b,T,S;const e=_(),s=C==null?void 0:C.querySelector("#ls-video");if(!s||!s.videoWidth||!s.videoHeight){(b=t==null?void 0:t.showToast)==null||b.call(t,"Start camera viewfinder first");return}const r=document.createElement("canvas"),a=Math.round(s.videoWidth*.12),o=Math.round(s.videoHeight*.28),u=Math.max(1,Math.round(s.videoWidth*.76)),c=Math.max(1,Math.round(s.videoHeight*.44));r.width=u,r.height=c;const l=r.getContext("2d");if(!l)return;l.drawImage(s,a,o,u,c,0,0,u,c);const i=r.toDataURL("image/jpeg",.9);if(n.pendingPhotoDataUrl=i,n.pendingPhotoName="ROI capture",n.attachPhoto=!0,!(e!=null&&e.recognizeBase64)){(T=t==null?void 0:t.showToast)==null||T.call(t,"Snapshot ready to attach. Offline ML Kit OCR runs natively on Stoich Android APK."),N();return}n.ocrBusy=!0,N();try{const m=await e.recognizeBase64({base64Image:i});G(m.rawText||"","ocr")}catch(m){(S=t==null?void 0:t.showToast)==null||S.call(t,m instanceof Error?m.message:"Offline OCR failed")}finally{n.ocrBusy=!1,N()}}async function gt(){var s,r;const e=_();if(!(e!=null&&e.captureAndRecognize)){(s=t==null?void 0:t.showToast)==null||s.call(t,"Native ML Kit camera capture is available on the Android APK");return}n.ocrBusy=!0,N();try{const a=await e.captureAndRecognize();G(a.rawText||"","ocr")}catch(a){(r=t==null?void 0:t.showToast)==null||r.call(t,a instanceof Error?a.message:"Camera capture cancelled")}finally{n.ocrBusy=!1,N()}}async function H(e,s,r,a){var g,w,d,p,f;if(e.length===0){(g=t==null?void 0:t.showToast)==null||g.call(t,"No readings in current filter to export");return}const o=s==="csv"?ut(e):mt(e,`Lab Readings · ${a}`);if(r==="note"){t!=null&&t.appendToTodayLabNote?t.appendToTodayLabNote(o):(w=t==null?void 0:t.showToast)==null||w.call(t,"Lab Notes bridge unavailable");return}if(r==="copy"){try{await navigator.clipboard.writeText(o),(d=t==null?void 0:t.showToast)==null||d.call(t,`Copied ${s.toUpperCase()} to clipboard`)}catch{(p=t==null?void 0:t.showToast)==null||p.call(t,"Clipboard unavailable — try File Export")}return}const u=new Date().toISOString().slice(0,10),l=`stoich-lab-${a.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,24)||"all"}-${u}.${s}`,i=s==="csv"?"text/csv":"text/markdown",b=_();if(b!=null&&b.shareTextFile)try{await b.shareTextFile({filename:l,mimeType:i,content:o});return}catch{}const T=new Blob([o],{type:i}),S=URL.createObjectURL(T),m=document.createElement("a");m.href=S,m.download=l,document.body.appendChild(m),m.click(),m.remove(),setTimeout(()=>URL.revokeObjectURL(S),1e3),(f=t==null?void 0:t.showToast)==null||f.call(t,`Saved ${l}`)}function N(){if(!C)return;const e=!!_(),s=(P.readings||[]).filter(l=>!l.deletedAt),a=W(s).map(l=>l.sessionTag),o=n.sessionFilter==="__all__"?s:s.filter(l=>((l.sessionTag||"").trim()||"General")===n.sessionFilter),u=W(o),c=n.sessionFilter==="__all__"?"All Sessions":n.sessionFilter;C.innerHTML=`
    <div id="lab-scan-root">
      <div class="ls-chip-row" role="tablist" aria-label="Scanner mode" style="margin-bottom:2px">
        <button type="button" class="ls-chip${n.scanMode==="meter"?" is-active":""}" role="tab" aria-selected="${n.scanMode==="meter"}" data-action="set-mode" data-mode="meter" style="${n.scanMode==="meter"?"border-color:var(--accent);color:var(--accent);background:var(--accent-soft)":""}">Meter / Display</button>
        <button type="button" class="ls-chip${n.scanMode==="note"?" is-active":""}" role="tab" aria-selected="${n.scanMode==="note"}" data-action="set-mode" data-mode="note" style="${n.scanMode==="note"?"border-color:var(--accent);color:var(--accent);background:var(--accent-soft)":""}">Lab Note → Actions</button>
      </div>

      ${n.scanMode==="note"?`
      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Lab note scanner and smart router</h3>
            <p class="ls-sub">Scan a notebook/whiteboard or paste notes to jump directly into PChem pH, titration, Beer-Lambert, molarity, Orgo decks, timers, or tasks.</p>
          </div>
          <span class="ls-meta ${e?"ls-meta--ok":""}">${e?"ML Kit offline":"Text & paste"}</span>
        </div>

        ${e?`
        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="native-camera-ocr" ${n.ocrBusy?"disabled":""}>${n.ocrBusy?"Scanning…":"Scan note page"}</button>
        </div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-note-scan">Lab note text</label>
          <textarea id="ls-note-scan" name="noteInput" class="ls-input ls-input--prose" data-bind="noteInput" rows="5" style="min-height:112px;resize:vertical;padding:10px 12px" placeholder="Example:&#10;Acetate buffer pH 4.94 at 25.0 °C&#10;0.10 M CH3COOH and 0.15 M NaOAc&#10;1.245 g NaCl in 250 mL&#10;Stir 15 min&#10;TODO: calibrate pH probe 4.01/7.00">${$(n.noteInput)}</textarea>
        </div>

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="analyze-note">Detect chemistry actions</button>
          <button type="button" class="ls-btn" data-action="save-scanned-note">Save to today's Lab Note</button>
          <label class="ls-btn" style="cursor:pointer">
            <span>Attach photo</span>
            <input type="file" accept="image/*" capture="environment" data-action="pick-photo-file" style="display:none" />
          </label>
          <button type="button" class="ls-btn" data-action="clear-note">Clear</button>
        </div>

        ${n.pendingPhotoDataUrl?`
          <div class="ls-photo-preview">
            <img src="${n.pendingPhotoDataUrl}" alt="Pending note photo preview" />
            <div style="flex:1;min-width:0">
              <div style="font-size:12px;color:var(--text);font-weight:500">${$(n.pendingPhotoName||"Attached photo")}</div>
              <div class="ls-sub" style="font-size:11px">Will compress &amp; attach to today's Lab Note on save</div>
            </div>
            <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="clear-pending-photo">×</button>
          </div>
        `:""}

        ${n.noteActions.length>0?`
          <div style="display:grid;gap:8px;margin-top:6px">
            <span class="ls-label">Detected actions (${n.noteActions.length})</span>
            ${n.noteActions.map((l,i)=>`
              <div class="ls-reading-row" style="align-items:center">
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--text)">${$(l.label)}</div>
                  <div class="ls-sub" style="font-size:11.5px">${$(l.summary)}</div>
                </div>
                <button type="button" class="ls-btn ls-btn--sm ls-btn--primary" data-action="run-note-action" data-idx="${i}">Open →</button>
              </div>
            `).join("")}
          </div>
        `:""}
      </section>
      `:`
      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Instrument capture and 7-segment parser</h3>
            <p class="ls-sub">${e?"Bundled offline ML Kit OCR active. Align the display inside the green frame.":"Paste or type a display readout below. On-device camera OCR activates in the Android APK."}</p>
          </div>
          <span class="ls-meta ${e?"ls-meta--ok":""}">
            ${e?"ML Kit offline":"Web fallback"}
          </span>
        </div>

        ${n.cameraActive?`
          <div class="ls-viewfinder">
            <video id="ls-video" class="ls-video" playsinline muted autoplay></video>
            <div class="ls-roi-box">
              <span class="ls-roi-label">Align balance, pH, or spec display</span>
            </div>
          </div>
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn--primary" data-action="scan-roi" ${n.ocrBusy?"disabled":""}>${n.ocrBusy?"Scanning…":"Scan ROI display"}</button>
            <button type="button" class="ls-btn" data-action="stop-cam">Stop camera</button>
          </div>
        `:`
          <div class="ls-actions">
            <button type="button" class="ls-btn ${e?"ls-btn--primary":""}" data-action="start-cam">Open ROI viewfinder</button>
            ${e?`<button type="button" class="ls-btn" data-action="native-camera-ocr" ${n.ocrBusy?"disabled":""}>Capture photo</button>`:""}
          </div>
        `}

        ${n.cameraError?`<div class="ls-sub" style="color:var(--amber)">${$(n.cameraError)}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-raw-ocr">Raw display text</label>
          <div style="display:flex;gap:8px">
            <input id="ls-raw-ocr" name="rawOcrInput" class="ls-input" data-bind="rawOcrInput" value="${$(n.rawOcrInput)}" placeholder='TARE O.4281 g · pH 7.4l 24.8 °C · 0.384 Abs 540 nm' />
            <button type="button" class="ls-btn" data-action="parse-raw">Parse</button>
          </div>
        </div>

        ${n.candidates.length>0?`
          <div class="ls-chip-row">
            ${n.candidates.map((l,i)=>`<button type="button" class="ls-chip" data-action="pick-cand" data-idx="${i}">${l.value} ${$(l.unit)} (${Math.round(l.confidence*100)}%)</button>`).join("")}
          </div>
        `:""}
      </section>

      <section class="ls-card">
        <div class="ls-row">
          <h3 class="ls-title">Confirm and log reading</h3>
          <span class="ls-meta">${n.source==="ocr"?"OCR extracted":"Manual entry"}</span>
        </div>

        <div class="ls-grid-2">
          <div class="ls-field">
            <label class="ls-label" for="ls-value">Reading value</label>
            <input id="ls-value" name="value" class="ls-input" data-bind="value" value="${$(n.value)}" placeholder="0.4281" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-unit">Unit</label>
            <select id="ls-unit" name="unit" class="ls-select" data-bind="unit">
              ${pt.map(l=>`<option value="${$(l)}"${l===n.unit?" selected":""}>${$(l)}</option>`).join("")}
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-instrument">Instrument</label>
            <select id="ls-instrument" name="instrumentType" class="ls-select ls-input--prose" data-bind="instrumentType">
              <option value="balance"${n.instrumentType==="balance"?" selected":""}>Analytical balance</option>
              <option value="ph_meter"${n.instrumentType==="ph_meter"?" selected":""}>pH / mV meter</option>
              <option value="spec"${n.instrumentType==="spec"?" selected":""}>Spectrophotometer</option>
              <option value="burette"${n.instrumentType==="burette"?" selected":""}>Burette / pipette</option>
              <option value="thermometer"${n.instrumentType==="thermometer"?" selected":""}>Thermometer</option>
              <option value="other"${n.instrumentType==="other"?" selected":""}>Other</option>
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-session-tag">Experiment or session tag</label>
            <input id="ls-session-tag" name="sessionTag" class="ls-input ls-input--prose" data-bind="sessionTag" value="${$(n.sessionTag)}" placeholder="Titration #2" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-sample-label">Sample label</label>
            <input id="ls-sample-label" name="sampleLabel" class="ls-input ls-input--prose" data-bind="sampleLabel" value="${$(n.sampleLabel)}" placeholder="Trial 1 · Std 50 mM" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-wavelength">Wavelength (nm) and temp (°C)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input id="ls-wavelength" name="wavelengthNm" class="ls-input" data-bind="wavelengthNm" aria-label="Wavelength in nanometers" value="${$(n.wavelengthNm)}" placeholder="nm" />
              <input id="ls-temp" name="tempC" class="ls-input" data-bind="tempC" aria-label="Temperature in degrees Celsius" value="${$(n.tempC)}" placeholder="°C" />
            </div>
          </div>
        </div>

        ${a.length>0?`<div class="ls-chip-row">${a.slice(0,6).map(l=>`<button type="button" class="ls-chip" data-action="fill-session" data-val="${$(l)}">${$(l)}</button>`).join("")}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-note">Note (optional)</label>
          <input id="ls-note" name="note" class="ls-input ls-input--prose" data-bind="note" value="${$(n.note)}" placeholder="After 3rd recrystallization" />
        </div>

        ${n.pendingPhotoDataUrl?`
          <div class="ls-photo-preview">
            <img src="${n.pendingPhotoDataUrl}" alt="Pending reading snapshot" />
            <div style="flex:1;min-width:0">
              <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text);cursor:pointer">
                <input type="checkbox" data-action="toggle-attach-photo" ${n.attachPhoto?"checked":""} />
                <span>Attach compressed photo to reading</span>
              </label>
              <div class="ls-sub" style="font-size:11px">Stored in IndexedDB offline · syncs to R2 vault</div>
            </div>
            <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="clear-pending-photo">×</button>
          </div>
        `:""}

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="save-reading">Log reading</button>
          <label class="ls-btn" style="cursor:pointer">
            <span>Attach photo</span>
            <input type="file" accept="image/*" capture="environment" data-action="pick-photo-file" style="display:none" />
          </label>
          <button type="button" class="ls-btn" data-action="clear-form">Clear</button>
        </div>
      </section>
      `}

      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Session readings and replicate stats</h3>
            <p class="ls-sub">Grouped by experiment with n, mean ± SD, %RSD, PChem handoff, and Markdown or CSV export</p>
          </div>
          ${s.length>0?`<select id="ls-session-filter" name="sessionFilter" aria-label="Filter readings by session" class="ls-select ls-input--prose" data-bind="sessionFilter" style="width:auto;min-width:144px;height:32px;font-size:12px">
                  <option value="__all__"${n.sessionFilter==="__all__"?" selected":""}>All sessions (${s.length})</option>
                  ${a.map(l=>`<option value="${$(l)}"${n.sessionFilter===l?" selected":""}>${$(l)}</option>`).join("")}
                </select>`:""}
        </div>

        ${u.length===0?'<p class="ls-sub">No readings logged yet. Parse a display readout or enter a value above.</p>':`
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-note">Insert table into today's note</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-copy">Copy Markdown</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-csv-copy">Copy CSV</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-csv-file">Export .csv</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-file">Export .md</button>
          </div>
          ${u.map(l=>`
              <div class="ls-session">
                <div class="ls-row">
                  <strong style="font-size:13px;font-weight:500">${$(l.sessionTag)}</strong>
                  <span class="ls-meta">${l.readings.length} reading${l.readings.length===1?"":"s"}</span>
                </div>
                <div class="ls-stat-strip">
                  ${l.statsByUnit.map(i=>{if(i.n>=2&&i.sd!==null){const b=i.rsdPercent!==null?` · ${i.rsdPercent.toFixed(2)}% RSD`:"";return`<span class="ls-stat-pill">n=${i.n} · ${j(i.mean)} ± ${j(i.sd)} ${$(i.unit)}${b}</span>`}return`<span class="ls-stat-pill">n=1 · ${j(i.mean)} ${$(i.unit)}</span>`}).join("")}
                </div>
                ${l.readings.map(i=>`
                  <div class="ls-reading-row">
                    <div>
                      <div class="ls-val">${i.value} ${$(i.unit)}</div>
                      <div class="ls-sub" style="font-size:11px">
                        ${$(i.sampleLabel||i.instrumentType)}
                        ${i.wavelengthNm!==null?` · ${i.wavelengthNm} nm`:""}
                        ${i.tempC!==null?` · ${i.tempC} °C`:""}
                        · ${new Date(i.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
                        · ${$(i.source)}
                      </div>
                      ${i.note?`<div class="ls-sub" style="font-size:11px;color:var(--text-muted)">${$(i.note)}</div>`:""}
                      ${(I[i.id]||[]).length>0?`
                        <div class="ls-thumb-row">
                          ${(I[i.id]||[]).map(b=>`
                            <button type="button" class="ls-thumb-btn" data-action="open-photo" data-photo-id="${$(b.id)}" title="${b.uploaded?"Synced to R2 vault":"Stored locally (pending upload)"}">
                              ${b.thumbDataUrl?`<img src="${b.thumbDataUrl}" alt="Reading photo" />`:'<span class="ls-thumb-placeholder">IMG</span>'}
                              <span class="ls-thumb-dot ${b.uploaded?"is-synced":""}"></span>
                            </button>
                          `).join("")}
                        </div>
                      `:""}
                    </div>
                    <div class="ls-actions">
                      <button type="button" class="ls-btn ls-btn--sm" data-action="send-pchem" data-id="${$(i.id)}">Send to PChem →</button>
                      <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="del-reading" data-id="${$(i.id)}">×</button>
                    </div>
                  </div>
                `).join("")}
                ${l.readings.filter(i=>i.unit.toLowerCase()==="ph").length>=2||l.readings.filter(i=>i.unit==="Abs").length>=2?`
                  <div class="ls-actions" style="margin-top:6px">
                    ${l.readings.filter(i=>i.unit.toLowerCase()==="ph").length>=2?`<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-titration" data-session="${$(l.sessionTag)}">Plot pH readings in Titration →</button>`:""}
                    ${l.readings.filter(i=>i.unit==="Abs").length>=2?`<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-bl" data-session="${$(l.sessionTag)}">Send Abs readings to Beer-Lambert →</button>`:""}
                  </div>
                `:""}
              </div>
            `).join("")}`}
      </section>
    </div>
  `,vt(C,o,c)}function vt(e,s,r){e.querySelectorAll("[data-bind]").forEach(a=>{const o=a.tagName==="SELECT"?"change":"input";a.addEventListener(o,()=>{const u=a.dataset.bind;n[u]=a.value,u==="sessionFilter"&&N()})}),e.querySelectorAll('input[data-action="pick-photo-file"]').forEach(a=>{a.addEventListener("change",()=>{var c;const o=(c=a.files)==null?void 0:c[0];if(!o)return;const u=new FileReader;u.onload=()=>{typeof u.result=="string"&&(n.pendingPhotoDataUrl=u.result,n.pendingPhotoName=o.name||"Attached photo",n.attachPhoto=!0,N())},u.readAsDataURL(o)})}),e.querySelectorAll('input[data-action="toggle-attach-photo"]').forEach(a=>{a.addEventListener("change",()=>{n.attachPhoto=a.checked})}),e.querySelectorAll("[data-action]").forEach(a=>{a.tagName!=="INPUT"&&a.addEventListener("click",()=>{var u,c,l,i,b,T,S,m,g,w;const o=a.dataset.action;if(o==="set-mode")n.scanMode=a.dataset.mode==="note"?"note":"meter",n.scanMode==="note"&&q(),N();else if(o==="clear-pending-photo")n.pendingPhotoDataUrl=null,n.pendingPhotoName="",N();else if(o==="open-photo"){const d=a.dataset.photoId;d&&((u=t==null?void 0:t.openScanPhoto)==null||u.call(t,d))}else if(o==="analyze-note")n.noteActions=Y(n.noteInput).actions,n.noteActions.length===0&&((c=t==null?void 0:t.showToast)==null||c.call(t,"No structured chemistry actions detected")),N();else if(o==="save-scanned-note"){const d=n.noteInput.trim();if(!d&&!n.pendingPhotoDataUrl){(l=t==null?void 0:t.showToast)==null||l.call(t,"Enter note text or attach a photo first");return}if(d&&((i=t==null?void 0:t.appendToTodayLabNote)==null||i.call(t,`### Scanned Lab Note

${d}`)),n.pendingPhotoDataUrl&&(t!=null&&t.saveScanPhoto)){const p=n.pendingPhotoDataUrl;n.pendingPhotoDataUrl=null,n.pendingPhotoName="",t.saveScanPhoto({targetType:"note",targetId:bt(),source:p,ocrText:d,caption:"Scanned lab note"}).then(()=>{var f;(f=t==null?void 0:t.showToast)==null||f.call(t,"Photo attached to today's Lab Note"),z().then(()=>N())}).catch(f=>{var A;(A=t==null?void 0:t.showToast)==null||A.call(t,f instanceof Error?f.message:"Photo save failed")})}N()}else if(o==="clear-note")n.noteInput="",n.noteActions=[],n.pendingPhotoDataUrl=null,n.pendingPhotoName="",N();else if(o==="run-note-action"){const d=n.noteActions[Number(a.dataset.idx)];d&&ht(d)}else if(o==="send-session-titration"){const d=a.dataset.session||"General",p=(P.readings||[]).filter(v=>!v.deletedAt&&((v.sessionTag||"").trim()||"General")===d&&v.unit.toLowerCase()==="ph").sort((v,x)=>v.timestamp-x.timestamp),f=p.map((v,x)=>{const h=(v.sampleLabel+" "+v.note).match(/(\d+(?:\.\d+)?)\s*mL\b/i);return{volumeMl:h?Number(h[1]):x*5,pH:v.value}}),A=p.find(v=>v.tempC!==null);(b=t==null?void 0:t.openModuleWithPayload)==null||b.call(t,"pchem","solutions",{kind:"titration",points:f,tempC:(A==null?void 0:A.tempC)??null,label:d})}else if(o==="send-session-bl"){const d=a.dataset.session||"General",p=(P.readings||[]).filter(v=>!v.deletedAt&&((v.sessionTag||"").trim()||"General")===d&&v.unit==="Abs").sort((v,x)=>v.timestamp-x.timestamp),f=p.map((v,x)=>{const h=(v.sampleLabel+" "+v.note).match(/(\d+(?:\.\d+)?)\s*(?:uM|µM|mM|M)\b/i);return{conc:h?Number(h[1]):x*.1,abs:v.value}}),A=((T=p.find(v=>v.wavelengthNm!==null))==null?void 0:T.wavelengthNm)??null;(S=t==null?void 0:t.openModuleWithPayload)==null||S.call(t,"pchem","solutions",{kind:"beer_lambert",wavelengthNm:A,standards:f,concUnit:"mM",label:d})}else if(o==="start-cam")ft();else if(o==="stop-cam")q(),N();else if(o==="scan-roi")yt();else if(o==="native-camera-ocr")gt();else if(o==="parse-raw")G(n.rawOcrInput,"manual"),N();else if(o==="pick-cand"){const d=Number(a.dataset.idx),p=n.candidates[d];p&&(Q(p,n.source),N())}else if(o==="fill-session")n.sessionTag=a.dataset.val||"",N();else if(o==="clear-form")n.value="",n.sampleLabel="",n.wavelengthNm="",n.tempC="",n.note="",n.source="manual",N();else if(o==="save-reading"){const d=Number(n.value.trim());if(!n.value.trim()||!Number.isFinite(d)){(m=t==null?void 0:t.showToast)==null||m.call(t,"Enter a valid numeric reading value");return}const p=Date.now(),f=n.wavelengthNm.trim()?Number(n.wavelengthNm.trim()):null,A=n.tempC.trim()?Number(n.tempC.trim()):null,v=((g=t==null?void 0:t.getActiveExperiment)==null?void 0:g.call(t))??null,x={id:dt(),value:d,unit:n.unit||"g",instrumentType:n.instrumentType,sampleLabel:n.sampleLabel.trim(),sessionTag:n.sessionTag.trim()||(v==null?void 0:v.title)||"General",wavelengthNm:f!==null&&Number.isFinite(f)?f:null,tempC:A!==null&&Number.isFinite(A)?A:null,source:n.source,note:n.note.trim(),experimentId:(v==null?void 0:v.id)??null,timestamp:p,updatedAt:p,deletedAt:null};J(M=>({readings:[x,...M.readings||[]].slice(0,500)}));const h=n.attachPhoto&&n.pendingPhotoDataUrl?n.pendingPhotoDataUrl:null,y=n.rawOcrInput;n.pendingPhotoDataUrl=null,n.pendingPhotoName="",n.value="",n.note="",n.source="manual",(w=t==null?void 0:t.showToast)==null||w.call(t,`Logged ${x.value} ${x.unit}`),h&&(t!=null&&t.saveScanPhoto)&&t.saveScanPhoto({targetType:"reading",targetId:x.id,source:h,ocrText:y,caption:x.sampleLabel||x.sessionTag}).then(()=>z().then(()=>N())).catch(M=>{var L;(L=t==null?void 0:t.showToast)==null||L.call(t,M instanceof Error?M.message:"Photo save failed")}),N()}else if(o==="del-reading"){const d=a.dataset.id,p=Date.now();J(f=>({readings:(f.readings||[]).map(A=>A.id===d?{...A,deletedAt:p,updatedAt:p}:A)})),N()}else if(o==="send-pchem"){const d=a.dataset.id,p=(P.readings||[]).find(f=>f.id===d&&!f.deletedAt);p&&(t!=null&&t.openModuleWithPayload)&&t.openModuleWithPayload("pchem","",{kind:"reading",value:p.value,unit:p.unit,sampleLabel:p.sampleLabel||p.sessionTag,instrumentType:p.instrumentType,tempC:p.tempC,wavelengthNm:p.wavelengthNm})}else o==="export-md-note"?H(s,"md","note",r):o==="export-md-copy"?H(s,"md","copy",r):o==="export-csv-copy"?H(s,"csv","copy",r):o==="export-csv-file"?H(s,"csv","file",r):o==="export-md-file"&&H(s,"md","file",r)})})}function B(e,s){var r,a,o;V(),C=e,t=s,P=((r=s.getModuleState)==null?void 0:r.call(s))||{readings:[]},K=((a=s.subscribe)==null?void 0:a.call(s,u=>{P=u||{readings:[]},N()}))??null,F=((o=s.subscribePhotos)==null?void 0:o.call(s,()=>{z().then(()=>N())}))??null,z().then(()=>N()),N()}function V(){q(),K&&(K(),K=null),F&&(F(),F=null),C&&(C.innerHTML="",C=null),t=null}function tt(e){N()}if(typeof window<"u"){const e=window;e.StoichModules=e.StoichModules||{},e.StoichModules["lab-scan"]={mount:B,unmount:V,setSubRoute:tt}}return E.mount=B,E.setSubRoute=tt,E.unmount=V,Object.defineProperty(E,Symbol.toStringTag,{value:"Module"}),E})({});
