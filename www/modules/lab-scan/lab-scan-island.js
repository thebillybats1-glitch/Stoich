var StoichLabScanBundle=(function(P){"use strict";const B=/\b(?:TARE|CAL|HOLD|MODE|MAX|MIN|NET|GROSS|STABLE|AUTO|ZERO|UNIT|PRINT|ATC|READY|RANGE|ESC|MENU|ENTER)\b/gi;function tt(e){return String(e??"").replace(/\r/g,`
`).replace(B," ").replace(/[−–—]/g,"-").split(/(\s+)/).map(r=>{if(!r||/^\s+$/.test(r)||/^(?:pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)$/i.test(r))return r;const a=r.match(/^([+-]?[0-9OoDlI|SsBZ.,]+)(pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)?$/i);if(a){const m=a[1],c=a[2]??"";if(/[0-9.,]/.test(m)){const o=m.replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".");return c?`${o} ${c}`:o}}const l=r.match(/^pH([+-]?[0-9OoDlI|SsBZ.,]+)$/i);return l?`pH ${l[1].replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".")}`:r}).join("").replace(/[ \t]+/g," ").trim()}const et={g:{canonical:"g",instrument:"balance",minReasonable:0,maxReasonable:5e4},mg:{canonical:"mg",instrument:"balance",minReasonable:0,maxReasonable:1e6},ug:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},µg:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},kg:{canonical:"kg",instrument:"balance",minReasonable:0,maxReasonable:500},ph:{canonical:"pH",instrument:"ph_meter",minReasonable:0,maxReasonable:14},mv:{canonical:"mV",instrument:"ph_meter",minReasonable:-2e3,maxReasonable:2e3},abs:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},au:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},od:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},"%t":{canonical:"%T",instrument:"spec",minReasonable:0,maxReasonable:100},nm:{canonical:"nm",instrument:"spec",minReasonable:180,maxReasonable:1200},"°c":{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},c:{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},k:{canonical:"K",instrument:"thermometer",minReasonable:0,maxReasonable:1e3},ml:{canonical:"mL",instrument:"burette",minReasonable:0,maxReasonable:1e4},ul:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},µl:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},l:{canonical:"L",instrument:"burette",minReasonable:0,maxReasonable:1e3}};function nt(e){const n=tt(e),r=[];let a=null;const l=n.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i);if(l){const d=Number(l[1]);Number.isFinite(d)&&d>=-50&&d<=200&&(a=d)}let m=null;const c=n.match(/(\d+(?:\.\d+)?)\s*nm\b/i);if(c){const d=Number(c[1]);Number.isFinite(d)&&d>=180&&d<=1200&&(m=d)}const o=/\bpH\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const d of n.matchAll(o)){const y=Number(d[1]);if(!Number.isFinite(y))continue;const u=y>=0&&y<=14;r.push({value:y,unit:"pH",instrumentType:"ph_meter",wavelengthNm:null,tempC:a,matchedText:d[0].trim(),confidence:u?.96:.45})}const i=/\b(?:Abs|AU|OD)\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const d of n.matchAll(i)){const y=Number(d[1]);if(!Number.isFinite(y))continue;const u=y>=-.5&&y<=5;r.push({value:y,unit:"Abs",instrumentType:"spec",wavelengthNm:m,tempC:null,matchedText:d[0].trim(),confidence:u?.94:.45})}const b=/([+-]?\d+(?:\.\d+)?)\s*(mg|ug|µg|kg|g|pH|mV|Abs|AU|OD|%T|nm|°C|mL|uL|µL|L|K)\b/gi;for(const d of n.matchAll(b)){const y=Number(d[1]);if(!Number.isFinite(y))continue;const u=d[2].toLowerCase(),p=et[u];if(!p)continue;let g=y>=p.minReasonable&&y<=p.maxReasonable?.92:.4;p.canonical==="nm"&&/\b(?:Abs|AU|OD)\b/i.test(n)&&(g=.65),p.canonical==="°C"&&/\bpH\b/i.test(n)&&(g=.65),r.push({value:y,unit:p.canonical,instrumentType:p.instrument,wavelengthNm:p.canonical==="Abs"?m:null,tempC:p.instrument==="ph_meter"?a:null,matchedText:d[0].trim(),confidence:g})}if(r.length===0){const d=/([+-]?\d+\.\d+|\d+)/g;for(const y of n.matchAll(d)){const u=Number(y[1]);Number.isFinite(u)&&r.push({value:u,unit:"g",instrumentType:"balance",wavelengthNm:null,tempC:null,matchedText:y[0],confidence:y[0].includes(".")?.55:.35})}}const M=new Map;for(const d of r){const y=`${d.value}|${d.unit}`,u=M.get(y);(!u||d.confidence>u.confidence)&&M.set(y,d)}const A=Array.from(M.values()).sort((d,y)=>y.confidence-d.confidence);return{sanitizedText:n,candidates:A,best:A[0]??null}}const st=[{match:/\b(?:h3po4|phosphat(?:e|e\s*1))\b/i,name:"Phosphate (pKa1)",pKa:2.15},{match:/\b(?:citrat(?:e)?)\b/i,name:"Citrate (pKa2)",pKa:4.76},{match:/\b(?:formate|hcooh|formic)\b/i,name:"Formate",pKa:3.75},{match:/\b(?:acetate|acetic|ch3cooh|naoac|hoac)\b/i,name:"Acetate",pKa:4.76},{match:/\bmes\b/i,name:"MES",pKa:6.15},{match:/\b(?:bicarbonate|h2co3|hco3)\b/i,name:"Bicarbonate (pKa1)",pKa:6.35},{match:/\b(?:pbs|h2po4|hpo4|phosphate)\b/i,name:"Phosphate (pKa2)",pKa:7.2},{match:/\bmops\b/i,name:"MOPS",pKa:7.2},{match:/\bhepes\b/i,name:"HEPES",pKa:7.55},{match:/\btris\b/i,name:"Tris",pKa:8.07},{match:/\bborate\b/i,name:"Borate",pKa:9.24},{match:/\b(?:ammonium|nh4)\b/i,name:"Ammonium",pKa:9.25},{match:/\bcarbonate\b/i,name:"Carbonate (pKa2)",pKa:10.33}],at=[{match:/\b(?:sn2|williamson|nacn|nal|backside)\b/i,deckId:"sn2",label:"SN2 Mechanisms"},{match:/\b(?:sn1|solvolysis|carbocation)\b/i,deckId:"sn1",label:"SN1 Mechanisms"},{match:/\b(?:e2|t-?buok|zaitsev|hofmann|dehydrohalogenation)\b/i,deckId:"e2",label:"E2 Elimination"},{match:/\b(?:e1|dehydration)\b/i,deckId:"e1",label:"E1 Elimination"},{match:/\b(?:markovnikov|roor|peroxide|hbr|br2|alkene\s+add)\b/i,deckId:"addition",label:"Alkene Addition"},{match:/\b(?:eas|friedel|nitration|bromination|benzene|hno3)\b/i,deckId:"eas",label:"EAS Aromatic"}];function I(e){const n=e.toLowerCase();return n==="um"||n==="µm"?"uM":n==="mm"?"mM":"M"}function O(e){const n=e.toLowerCase();return n==="ul"||n==="µl"?"uL":n==="ml"?"mL":"L"}function q(e){const n=e.toLowerCase();return n==="ug"||n==="µg"?"ug":n==="mg"?"mg":n==="kg"?"kg":"g"}function V(e){const n=String(e??"").replace(/\r/g,`
`),r=n.split(`
`).map(f=>f.trim()).filter(Boolean),a=[],l=n.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i),m=l?Number(l[1]):null,c=n.match(/(\d{3,4}(?:\.\d+)?)\s*nm\b/i),o=c&&Number(c[1])>=180&&Number(c[1])<=1200?Number(c[1]):null,i=[];for(const f of r){const v=f.match(/^(\d+(?:\.\d+)?)\s*mL\s*(?:[:;,=\-–—→]|\s+)\s*(?:pH\s*[:=]?\s*)?(\d+(?:\.\d+)?)(?:\s*pH)?\b/i);if(v){const T=Number(v[1]),x=Number(v[2]);Number.isFinite(T)&&T>=0&&T<=5e3&&Number.isFinite(x)&&x>=0&&x<=14&&i.push({volumeMl:T,pH:x})}}i.length>=2&&a.push({kind:"titration",label:`Plot Titration (${i.length} pts)`,summary:`${i[0].volumeMl}–${i[i.length-1].volumeMl} mL · Find V_eq & pKa`,points:i,tempC:m});const b=[];let M="mM",A=null;for(const f of r){const v=f.match(/\b(?:unk|unknown|sample)\b[^\d+-]*([+-]?\d+(?:\.\d+)?)\s*(?:Abs|AU|OD)\b/i);if(v&&Number.isFinite(Number(v[1]))){A=Number(v[1]);continue}const T=f.match(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\s*(?:[:;,=\-–—→]|\s+)\s*(?:Abs\s*[:=]?\s*)?([+-]?\d+(?:\.\d+)?)\s*(?:Abs|AU|OD)\b/i);if(T){const x=Number(T[1]),k=Number(T[3]);Number.isFinite(x)&&x>=0&&Number.isFinite(k)&&k>=-.5&&k<=5&&(M=I(T[2]),b.push({conc:x,abs:k}))}}b.length>=2&&a.push({kind:"beer_lambert",label:`Beer-Lambert Fit (${b.length} stds${o?` · ${o} nm`:""})`,summary:`OLS slope ε·b & R²${A!==null?` · Solve unknown (${A} Abs)`:""}`,wavelengthNm:o,standards:b,concUnit:M,unknownAbs:A});const d=n.match(/\bpH\s*[:=]?\s*(\d+(?:\.\d+)?)\b/i)??n.match(/(\d+(?:\.\d+)?)\s*pH\b/i),y=n.match(/\bpKa\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/i),u=st.find(f=>f.match.test(n))??null,p=Array.from(n.matchAll(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b/g));if(d||y||u){const f=d?Number(d[1]):null,v=f!==null&&f>=0&&f<=14?f:null,T=y?Number(y[1]):(u==null?void 0:u.pKa)??null,x=p[0]?Number(p[0][1]):null,k=p[1]?Number(p[1][1]):null,Q=p[0]?I(p[0][2]):"M";if(v!==null||T!==null){const U=[];v!==null&&U.push(`pH ${v}`),T!==null&&U.push(`pKa ${T}`),u&&U.push(u.name),x!==null&&k!==null&&U.push(`${x}/${k} ${Q}`),m!==null&&U.push(`${m} °C`),a.push({kind:"buffer",label:`Buffer / pH (${v!==null?`pH ${v}`:(u==null?void 0:u.name)??`pKa ${T}`})`,summary:U.join(" · "),pH:v,pKa:T,baseConc:k,acidConc:x,concUnit:Q,tempC:m,matchedBufferName:(u==null?void 0:u.name)??null})}}const $=n.match(/(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b[^.\n]{0,40}?(?:->|→|to|in)\s*(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/i);$&&a.push({kind:"dilution",label:"Dilution (C1V1 = C2V2)",summary:`${$[1]} ${O($[2])} of ${$[3]} ${I($[4])} → ${$[5]} ${O($[6])}`,v1:Number($[1]),v1Unit:O($[2]),c1:Number($[3]),c1Unit:I($[4]),v2:Number($[5]),v2Unit:O($[6]),c2:null,c2Unit:I($[4])});const g=n.match(/(\d+(?:\.\d+)?)\s*(ug|µg|mg|kg|g)\s*(?:of\s+)?([A-Z][a-z]?(?:\d+)?(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)*(?:[·.]\d*H2O)?)?\s+(?:in|to)\s+(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/);if(g){const f=(g[3]||"").trim();a.push({kind:"molarity",label:`Molarity (${g[1]} ${q(g[2])}${f?` ${f}`:""})`,summary:`in ${g[4]} ${O(g[5])}${f?" · Auto MW":""}`,mass:Number(g[1]),massUnit:q(g[2]),volume:Number(g[4]),volumeUnit:O(g[5]),formula:f})}for(const f of r)if(/(?:->|→|⇌)/.test(f)&&/[A-Z][a-z]?\d*/.test(f)&&!/\bmL\b|\bAbs\b|\bM\b\s*->/i.test(f)){const v=f.replace(/^eq(?:uation)?\s*[:=]\s*/i,"").trim();if(v.includes("+")||/\d/.test(v)){a.push({kind:"equation",label:"Balance Equation",summary:v.slice(0,72),equation:v.replace(/→/g,"->")});break}}const h=new Set,C=/\b((?:[A-Z][a-z]?\d*){2,}(?:[·.]\d*H2O)?|[A-Z][a-z]?\((?:[A-Z][a-z]?\d*)+\)\d+)\b/g;for(const f of n.matchAll(C)){const v=f[1];if(!(/^(?:PH|OD|AU|AT|IN|TO|IF|ON|OK|NO|ID|SD|MW|UV|IR|GC|LC|MS|NMR|TLC|PCR|PBS|MES|MOPS|Tris|HEPES|EDTA|DMSO|EtOAc|EtOH|MeOH|SN|EA|RSD|ATC|MAX|MIN|CAL|HOLD|MODE|AUTO|ZERO|UNIT|H2O2)$/i.test(v)&&v!=="H2O2")&&!h.has(v)&&(h.add(v),a.push({kind:"formula",label:`Molar Mass · ${v}`,summary:"Parse formula & elemental composition",formula:v}),h.size>=2))break}const S=n.match(/(?:(?:stir|heat|reflux|incubate|cool|wait|dry|centrifuge|shake|hold|mix)\s+(?:for\s+)?)?(\d{1,3})\s*(min(?:ute)?s?|hrs?|hours?)\b/i);if(S){const f=Number(S[1]),v=/^h/i.test(S[2]),T=Math.min(240,Math.max(1,v?f*60:f));a.push({kind:"timer",label:`Start ${T}m Lab Timer`,summary:S[0].trim().slice(0,64),durationMin:T,task:S[0].trim().slice(0,64)})}for(const f of r){const v=f.match(/^(?:TODO|TASK|ACTION|\[\s*\])\s*[:\-]?\s*(.+)$/i);if(v&&v[1].trim()){const T=v[1].trim().slice(0,120);if(a.push({kind:"task",label:"Add to Protocol Tasks",summary:T,text:T}),a.filter(x=>x.kind==="task").length>=3)break}}for(const f of at)if(f.match.test(n)){a.push({kind:"orgo",label:`Drill ${f.label}`,summary:"Open matching reaction deck in Organic Mechanisms",deckId:f.deckId,query:n.slice(0,60)});break}return{rawText:n,actions:a}}function ot(e,n,r){const a=e.length;if(a===0)return{sessionTag:n,unit:r,n:0,mean:0,sd:null,rsdPercent:null,min:0,max:0};const l=e.reduce((b,M)=>b+M,0)/a,m=Math.min(...e),c=Math.max(...e);let o=null,i=null;if(a>=2){const b=e.reduce((M,A)=>M+(A-l)*(A-l),0)/(a-1);o=Math.sqrt(b),i=Math.abs(l)>1e-12?o/Math.abs(l)*100:null}return{sessionTag:n,unit:r,n:a,mean:l,sd:o,rsdPercent:i,min:m,max:c}}function K(e){const n=e.filter(l=>!l.deletedAt).sort((l,m)=>(m.timestamp||0)-(l.timestamp||0)),r=new Map;for(const l of n){const m=(l.sessionTag||"").trim()||"General",c=r.get(m)??[];c.push(l),r.set(m,c)}const a=[];for(const[l,m]of r.entries()){const c=new Map;for(const i of m){const b=i.unit||"",M=c.get(b)??[];M.push(i.value),c.set(b,M)}const o=Array.from(c.entries()).map(([i,b])=>ot(b,l,i));a.push({sessionTag:l,readings:m,statsByUnit:o})}return a}function lt(e){const n=String(e??"");return/[",\r\n]/.test(n)?`"${n.replace(/"/g,'""')}"`:n}function it(e){const n=["timestamp_iso","session_tag","sample_label","instrument_type","value","unit","wavelength_nm","temp_c","source","note"].join(","),r=e.filter(a=>!a.deletedAt).sort((a,l)=>(a.timestamp||0)-(l.timestamp||0)).map(a=>[new Date(a.timestamp).toISOString(),a.sessionTag||"General",a.sampleLabel||"",a.instrumentType,a.value,a.unit,a.wavelengthNm??"",a.tempC??"",a.source,a.note||""].map(lt).join(","));return[n,...r].join(`
`)}function G(e){if(!Number.isFinite(e))return"—";const n=Math.abs(e);return n===0?"0":n>=1e5||n<.001?e.toExponential(3):Number(e.toPrecision(4)).toString()}function rt(e,n="Lab Readings"){const r=e.filter(c=>!c.deletedAt).sort((c,o)=>(c.timestamp||0)-(o.timestamp||0));if(r.length===0)return`### ${n}

_No readings recorded._`;const a=[`### ${n}`,"","| Time | Session | Sample | Instrument | Value | Aux | Source | Note |","|---|---|---|---|---:|---|---|---|"];for(const c of r){const o=new Date(c.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),i=[];c.wavelengthNm!==null&&i.push(`${c.wavelengthNm} nm`),c.tempC!==null&&i.push(`${c.tempC} °C`);const b=M=>M.replace(/\|/g,"\\|").replace(/\n/g," ");a.push(`| ${o} | ${b(c.sessionTag||"General")} | ${b(c.sampleLabel||"—")} | ${b(c.instrumentType)} | **${c.value} ${b(c.unit)}** | ${i.join(", ")||"—"} | ${c.source} | ${b(c.note||"—")} |`)}const l=K(r),m=[];for(const c of l)for(const o of c.statsByUnit)if(o.n>=2&&o.sd!==null){const i=o.rsdPercent!==null?` (${o.rsdPercent.toFixed(2)}% RSD)`:"";m.push(`- **${c.sessionTag} (${o.unit}, n=${o.n}):** ${G(o.mean)} ± ${G(o.sd)} ${o.unit}${i}`)}return m.length>0&&a.push("","**Replicate Summary:**",...m),a.join(`
`)}function _(){var n;const e=window.Capacitor;return((n=e==null?void 0:e.Plugins)==null?void 0:n.LabOcr)??null}function w(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ct(){return`lab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function F(e){if(!Number.isFinite(e))return"—";if(e===0)return"0";const n=Math.abs(e);return n>=1e5||n<.001?e.toExponential(3):Number(e.toPrecision(4)).toString()}const ut=["g","mg","µg","pH","mV","Abs","%T","nm","°C","K","mL","µL","L"];let L=null,t=null,D=null,R={readings:[]},E=null,s={scanMode:"meter",cameraActive:!1,cameraError:null,ocrBusy:!1,rawOcrInput:"",noteInput:"",noteActions:[],candidates:[],value:"",unit:"g",instrumentType:"balance",sampleLabel:"",sessionTag:"",wavelengthNm:"",tempC:"",note:"",source:"manual",sessionFilter:"__all__"};function z(){E&&(E.getTracks().forEach(e=>e.stop()),E=null),s.cameraActive=!1}function Z(e){R=e(R),t==null||t.saveModuleState(R)}function X(e,n="ocr"){s.value=String(e.value),s.unit=e.unit,s.instrumentType=e.instrumentType,e.wavelengthNm!==null&&(s.wavelengthNm=String(e.wavelengthNm)),e.tempC!==null&&(s.tempC=String(e.tempC)),s.source=n}function W(e,n){var a,l,m;if(s.scanMode==="note"){s.noteInput=e;const c=V(e);s.noteActions=c.actions,(a=t==null?void 0:t.showToast)==null||a.call(t,c.actions.length>0?`Detected ${c.actions.length} chemistry action${c.actions.length===1?"":"s"}`:"No structured chemistry actions detected — try adding units, pH, or formulas");return}s.rawOcrInput=e;const r=nt(e);s.candidates=r.candidates,r.best?(X(r.best,n),(l=t==null?void 0:t.showToast)==null||l.call(t,`Extracted ${r.best.value} ${r.best.unit} — tap Log Reading to save`)):(m=t==null?void 0:t.showToast)==null||m.call(t,"No numeric instrument reading found — enter manually")}function mt(e){var n,r,a,l,m,c,o,i,b,M;if(e.kind==="buffer")(n=t==null?void 0:t.openModuleWithPayload)==null||n.call(t,"pchem","solutions",{kind:"buffer",pH:e.pH,pKa:e.pKa,baseConc:e.baseConc,acidConc:e.acidConc,concUnit:e.concUnit,tempC:e.tempC,label:e.matchedBufferName||"Lab note"});else if(e.kind==="titration")(r=t==null?void 0:t.openModuleWithPayload)==null||r.call(t,"pchem","solutions",{kind:"titration",points:e.points,tempC:e.tempC,label:"Lab note titration"});else if(e.kind==="beer_lambert")(a=t==null?void 0:t.openModuleWithPayload)==null||a.call(t,"pchem","solutions",{kind:"beer_lambert",wavelengthNm:e.wavelengthNm,standards:e.standards,concUnit:e.concUnit,unknownAbs:e.unknownAbs,label:"Lab note spec"});else if(e.kind==="molarity")(l=t==null?void 0:t.openModuleWithPayload)==null||l.call(t,"pchem","solutions",{kind:"molarity",mass:e.mass,massUnit:e.massUnit,volume:e.volume,volumeUnit:e.volumeUnit,formula:e.formula,label:"Lab note prep"});else if(e.kind==="dilution")(m=t==null?void 0:t.openModuleWithPayload)==null||m.call(t,"pchem","solutions",{kind:"dilution",c1:e.c1,c1Unit:e.c1Unit,v1:e.v1,v1Unit:e.v1Unit,c2:e.c2,c2Unit:e.c2Unit,v2:e.v2,v2Unit:e.v2Unit,label:"Lab note dilution"});else if(e.kind==="formula")(c=t==null?void 0:t.openModuleWithPayload)==null||c.call(t,"pchem","stoich",{kind:"formula",formula:e.formula});else if(e.kind==="equation")(o=t==null?void 0:t.openModuleWithPayload)==null||o.call(t,"pchem","stoich",{kind:"equation",equation:e.equation});else if(e.kind==="timer")(i=t==null?void 0:t.startLabTimer)==null||i.call(t,{task:e.task,durationMin:e.durationMin});else{if(e===null)return;e.kind==="task"?(b=t==null?void 0:t.addProtocolTask)==null||b.call(t,e.text):e.kind==="orgo"&&((M=t==null?void 0:t.openModuleWithPayload)==null||M.call(t,"orgo","",{deckId:e.deckId,query:e.query}))}}async function dt(){var e;if(s.cameraError=null,!((e=navigator.mediaDevices)!=null&&e.getUserMedia)){s.cameraError="Live camera stream unavailable in this browser; use Capture Photo or Manual Entry.",N();return}try{E=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:!1}),s.cameraActive=!0,N();const n=L==null?void 0:L.querySelector("#ls-video");n&&E&&(n.srcObject=E,await n.play().catch(()=>{}))}catch(n){s.cameraError=n instanceof Error?n.message:"Camera permission denied.",s.cameraActive=!1,N()}}async function pt(){var b,M,A;const e=_(),n=L==null?void 0:L.querySelector("#ls-video");if(!n||!n.videoWidth||!n.videoHeight){(b=t==null?void 0:t.showToast)==null||b.call(t,"Start camera viewfinder first");return}const r=document.createElement("canvas"),a=Math.round(n.videoWidth*.12),l=Math.round(n.videoHeight*.28),m=Math.max(1,Math.round(n.videoWidth*.76)),c=Math.max(1,Math.round(n.videoHeight*.44));r.width=m,r.height=c;const o=r.getContext("2d");if(!o)return;o.drawImage(n,a,l,m,c,0,0,m,c);const i=r.toDataURL("image/jpeg",.9);if(!(e!=null&&e.recognizeBase64)){(M=t==null?void 0:t.showToast)==null||M.call(t,"Offline ML Kit OCR runs natively on Stoich Android APK. Enter or paste readout below on Web.");return}s.ocrBusy=!0,N();try{const d=await e.recognizeBase64({base64Image:i});W(d.rawText||"","ocr")}catch(d){(A=t==null?void 0:t.showToast)==null||A.call(t,d instanceof Error?d.message:"Offline OCR failed")}finally{s.ocrBusy=!1,N()}}async function bt(){var n,r;const e=_();if(!(e!=null&&e.captureAndRecognize)){(n=t==null?void 0:t.showToast)==null||n.call(t,"Native ML Kit camera capture is available on the Android APK");return}s.ocrBusy=!0,N();try{const a=await e.captureAndRecognize();W(a.rawText||"","ocr")}catch(a){(r=t==null?void 0:t.showToast)==null||r.call(t,a instanceof Error?a.message:"Camera capture cancelled")}finally{s.ocrBusy=!1,N()}}async function H(e,n,r,a){var y,u,p,$,g;if(e.length===0){(y=t==null?void 0:t.showToast)==null||y.call(t,"No readings in current filter to export");return}const l=n==="csv"?it(e):rt(e,`Lab Readings · ${a}`);if(r==="note"){t!=null&&t.appendToTodayLabNote?t.appendToTodayLabNote(l):(u=t==null?void 0:t.showToast)==null||u.call(t,"Lab Notes bridge unavailable");return}if(r==="copy"){try{await navigator.clipboard.writeText(l),(p=t==null?void 0:t.showToast)==null||p.call(t,`Copied ${n.toUpperCase()} to clipboard`)}catch{($=t==null?void 0:t.showToast)==null||$.call(t,"Clipboard unavailable — try File Export")}return}const m=new Date().toISOString().slice(0,10),o=`stoich-lab-${a.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,24)||"all"}-${m}.${n}`,i=n==="csv"?"text/csv":"text/markdown",b=_();if(b!=null&&b.shareTextFile)try{await b.shareTextFile({filename:o,mimeType:i,content:l});return}catch{}const M=new Blob([l],{type:i}),A=URL.createObjectURL(M),d=document.createElement("a");d.href=A,d.download=o,document.body.appendChild(d),d.click(),d.remove(),setTimeout(()=>URL.revokeObjectURL(A),1e3),(g=t==null?void 0:t.showToast)==null||g.call(t,`Saved ${o}`)}function N(){if(!L)return;const e=!!_(),n=(R.readings||[]).filter(o=>!o.deletedAt),a=K(n).map(o=>o.sessionTag),l=s.sessionFilter==="__all__"?n:n.filter(o=>((o.sessionTag||"").trim()||"General")===s.sessionFilter),m=K(l),c=s.sessionFilter==="__all__"?"All Sessions":s.sessionFilter;L.innerHTML=`
    <div id="lab-scan-root">
      <div class="ls-chip-row" role="tablist" aria-label="Scanner mode" style="margin-bottom:2px">
        <button type="button" class="ls-chip${s.scanMode==="meter"?" is-active":""}" role="tab" aria-selected="${s.scanMode==="meter"}" data-action="set-mode" data-mode="meter" style="${s.scanMode==="meter"?"border-color:var(--accent);color:var(--accent);background:var(--accent-soft)":""}">Meter / Display</button>
        <button type="button" class="ls-chip${s.scanMode==="note"?" is-active":""}" role="tab" aria-selected="${s.scanMode==="note"}" data-action="set-mode" data-mode="note" style="${s.scanMode==="note"?"border-color:var(--accent);color:var(--accent);background:var(--accent-soft)":""}">Lab Note → Actions</button>
      </div>

      ${s.scanMode==="note"?`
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
          <button type="button" class="ls-btn ls-btn--primary" data-action="native-camera-ocr" ${s.ocrBusy?"disabled":""}>${s.ocrBusy?"Scanning…":"Scan note page"}</button>
        </div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-note-scan">Lab note text</label>
          <textarea id="ls-note-scan" name="noteInput" class="ls-input ls-input--prose" data-bind="noteInput" rows="5" style="min-height:112px;resize:vertical;padding:10px 12px" placeholder="Example:&#10;Acetate buffer pH 4.94 at 25.0 °C&#10;0.10 M CH3COOH and 0.15 M NaOAc&#10;1.245 g NaCl in 250 mL&#10;Stir 15 min&#10;TODO: calibrate pH probe 4.01/7.00">${w(s.noteInput)}</textarea>
        </div>

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="analyze-note">Detect chemistry actions</button>
          <button type="button" class="ls-btn" data-action="save-scanned-note">Save to today's Lab Note</button>
          <button type="button" class="ls-btn" data-action="clear-note">Clear</button>
        </div>

        ${s.noteActions.length>0?`
          <div style="display:grid;gap:8px;margin-top:6px">
            <span class="ls-label">Detected actions (${s.noteActions.length})</span>
            ${s.noteActions.map((o,i)=>`
              <div class="ls-reading-row" style="align-items:center">
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--text)">${w(o.label)}</div>
                  <div class="ls-sub" style="font-size:11.5px">${w(o.summary)}</div>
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

        ${s.cameraActive?`
          <div class="ls-viewfinder">
            <video id="ls-video" class="ls-video" playsinline muted autoplay></video>
            <div class="ls-roi-box">
              <span class="ls-roi-label">Align balance, pH, or spec display</span>
            </div>
          </div>
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn--primary" data-action="scan-roi" ${s.ocrBusy?"disabled":""}>${s.ocrBusy?"Scanning…":"Scan ROI display"}</button>
            <button type="button" class="ls-btn" data-action="stop-cam">Stop camera</button>
          </div>
        `:`
          <div class="ls-actions">
            <button type="button" class="ls-btn ${e?"ls-btn--primary":""}" data-action="start-cam">Open ROI viewfinder</button>
            ${e?`<button type="button" class="ls-btn" data-action="native-camera-ocr" ${s.ocrBusy?"disabled":""}>Capture photo</button>`:""}
          </div>
        `}

        ${s.cameraError?`<div class="ls-sub" style="color:var(--amber)">${w(s.cameraError)}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-raw-ocr">Raw display text</label>
          <div style="display:flex;gap:8px">
            <input id="ls-raw-ocr" name="rawOcrInput" class="ls-input" data-bind="rawOcrInput" value="${w(s.rawOcrInput)}" placeholder='TARE O.4281 g · pH 7.4l 24.8 °C · 0.384 Abs 540 nm' />
            <button type="button" class="ls-btn" data-action="parse-raw">Parse</button>
          </div>
        </div>

        ${s.candidates.length>0?`
          <div class="ls-chip-row">
            ${s.candidates.map((o,i)=>`<button type="button" class="ls-chip" data-action="pick-cand" data-idx="${i}">${o.value} ${w(o.unit)} (${Math.round(o.confidence*100)}%)</button>`).join("")}
          </div>
        `:""}
      </section>

      <section class="ls-card">
        <div class="ls-row">
          <h3 class="ls-title">Confirm and log reading</h3>
          <span class="ls-meta">${s.source==="ocr"?"OCR extracted":"Manual entry"}</span>
        </div>

        <div class="ls-grid-2">
          <div class="ls-field">
            <label class="ls-label" for="ls-value">Reading value</label>
            <input id="ls-value" name="value" class="ls-input" data-bind="value" value="${w(s.value)}" placeholder="0.4281" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-unit">Unit</label>
            <select id="ls-unit" name="unit" class="ls-select" data-bind="unit">
              ${ut.map(o=>`<option value="${w(o)}"${o===s.unit?" selected":""}>${w(o)}</option>`).join("")}
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-instrument">Instrument</label>
            <select id="ls-instrument" name="instrumentType" class="ls-select ls-input--prose" data-bind="instrumentType">
              <option value="balance"${s.instrumentType==="balance"?" selected":""}>Analytical balance</option>
              <option value="ph_meter"${s.instrumentType==="ph_meter"?" selected":""}>pH / mV meter</option>
              <option value="spec"${s.instrumentType==="spec"?" selected":""}>Spectrophotometer</option>
              <option value="burette"${s.instrumentType==="burette"?" selected":""}>Burette / pipette</option>
              <option value="thermometer"${s.instrumentType==="thermometer"?" selected":""}>Thermometer</option>
              <option value="other"${s.instrumentType==="other"?" selected":""}>Other</option>
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-session-tag">Experiment or session tag</label>
            <input id="ls-session-tag" name="sessionTag" class="ls-input ls-input--prose" data-bind="sessionTag" value="${w(s.sessionTag)}" placeholder="Titration #2" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-sample-label">Sample label</label>
            <input id="ls-sample-label" name="sampleLabel" class="ls-input ls-input--prose" data-bind="sampleLabel" value="${w(s.sampleLabel)}" placeholder="Trial 1 · Std 50 mM" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-wavelength">Wavelength (nm) and temp (°C)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input id="ls-wavelength" name="wavelengthNm" class="ls-input" data-bind="wavelengthNm" aria-label="Wavelength in nanometers" value="${w(s.wavelengthNm)}" placeholder="nm" />
              <input id="ls-temp" name="tempC" class="ls-input" data-bind="tempC" aria-label="Temperature in degrees Celsius" value="${w(s.tempC)}" placeholder="°C" />
            </div>
          </div>
        </div>

        ${a.length>0?`<div class="ls-chip-row">${a.slice(0,6).map(o=>`<button type="button" class="ls-chip" data-action="fill-session" data-val="${w(o)}">${w(o)}</button>`).join("")}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-note">Note (optional)</label>
          <input id="ls-note" name="note" class="ls-input ls-input--prose" data-bind="note" value="${w(s.note)}" placeholder="After 3rd recrystallization" />
        </div>

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="save-reading">Log reading</button>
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
          ${n.length>0?`<select id="ls-session-filter" name="sessionFilter" aria-label="Filter readings by session" class="ls-select ls-input--prose" data-bind="sessionFilter" style="width:auto;min-width:144px;height:32px;font-size:12px">
                  <option value="__all__"${s.sessionFilter==="__all__"?" selected":""}>All sessions (${n.length})</option>
                  ${a.map(o=>`<option value="${w(o)}"${s.sessionFilter===o?" selected":""}>${w(o)}</option>`).join("")}
                </select>`:""}
        </div>

        ${m.length===0?'<p class="ls-sub">No readings logged yet. Parse a display readout or enter a value above.</p>':`
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-note">Insert table into today's note</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-copy">Copy Markdown</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-csv-copy">Copy CSV</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-csv-file">Export .csv</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-file">Export .md</button>
          </div>
          ${m.map(o=>`
              <div class="ls-session">
                <div class="ls-row">
                  <strong style="font-size:13px;font-weight:500">${w(o.sessionTag)}</strong>
                  <span class="ls-meta">${o.readings.length} reading${o.readings.length===1?"":"s"}</span>
                </div>
                <div class="ls-stat-strip">
                  ${o.statsByUnit.map(i=>{if(i.n>=2&&i.sd!==null){const b=i.rsdPercent!==null?` · ${i.rsdPercent.toFixed(2)}% RSD`:"";return`<span class="ls-stat-pill">n=${i.n} · ${F(i.mean)} ± ${F(i.sd)} ${w(i.unit)}${b}</span>`}return`<span class="ls-stat-pill">n=1 · ${F(i.mean)} ${w(i.unit)}</span>`}).join("")}
                </div>
                ${o.readings.map(i=>`
                  <div class="ls-reading-row">
                    <div>
                      <div class="ls-val">${i.value} ${w(i.unit)}</div>
                      <div class="ls-sub" style="font-size:11px">
                        ${w(i.sampleLabel||i.instrumentType)}
                        ${i.wavelengthNm!==null?` · ${i.wavelengthNm} nm`:""}
                        ${i.tempC!==null?` · ${i.tempC} °C`:""}
                        · ${new Date(i.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
                        · ${w(i.source)}
                      </div>
                      ${i.note?`<div class="ls-sub" style="font-size:11px;color:var(--text-muted)">${w(i.note)}</div>`:""}
                    </div>
                    <div class="ls-actions">
                      <button type="button" class="ls-btn ls-btn--sm" data-action="send-pchem" data-id="${w(i.id)}">Send to PChem →</button>
                      <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="del-reading" data-id="${w(i.id)}">×</button>
                    </div>
                  </div>
                `).join("")}
                ${o.readings.filter(i=>i.unit.toLowerCase()==="ph").length>=2||o.readings.filter(i=>i.unit==="Abs").length>=2?`
                  <div class="ls-actions" style="margin-top:6px">
                    ${o.readings.filter(i=>i.unit.toLowerCase()==="ph").length>=2?`<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-titration" data-session="${w(o.sessionTag)}">Plot pH readings in Titration →</button>`:""}
                    ${o.readings.filter(i=>i.unit==="Abs").length>=2?`<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-bl" data-session="${w(o.sessionTag)}">Send Abs readings to Beer-Lambert →</button>`:""}
                  </div>
                `:""}
              </div>
            `).join("")}`}
      </section>
    </div>
  `,ht(L,l,c)}function ht(e,n,r){e.querySelectorAll("[data-bind]").forEach(a=>{const l=a.tagName==="SELECT"?"change":"input";a.addEventListener(l,()=>{const m=a.dataset.bind;s[m]=a.value,m==="sessionFilter"&&N()})}),e.querySelectorAll("[data-action]").forEach(a=>{a.addEventListener("click",()=>{var m,c,o,i,b,M,A,d,y;const l=a.dataset.action;if(l==="set-mode")s.scanMode=a.dataset.mode==="note"?"note":"meter",s.scanMode==="note"&&z(),N();else if(l==="analyze-note")s.noteActions=V(s.noteInput).actions,s.noteActions.length===0&&((m=t==null?void 0:t.showToast)==null||m.call(t,"No structured chemistry actions detected")),N();else if(l==="save-scanned-note"){const u=s.noteInput.trim();if(!u){(c=t==null?void 0:t.showToast)==null||c.call(t,"Enter or scan note text first");return}(o=t==null?void 0:t.appendToTodayLabNote)==null||o.call(t,`### Scanned Lab Note

${u}`)}else if(l==="clear-note")s.noteInput="",s.noteActions=[],N();else if(l==="run-note-action"){const u=s.noteActions[Number(a.dataset.idx)];u&&mt(u)}else if(l==="send-session-titration"){const u=a.dataset.session||"General",p=(R.readings||[]).filter(h=>!h.deletedAt&&((h.sessionTag||"").trim()||"General")===u&&h.unit.toLowerCase()==="ph").sort((h,C)=>h.timestamp-C.timestamp),$=p.map((h,C)=>{const S=(h.sampleLabel+" "+h.note).match(/(\d+(?:\.\d+)?)\s*mL\b/i);return{volumeMl:S?Number(S[1]):C*5,pH:h.value}}),g=p.find(h=>h.tempC!==null);(i=t==null?void 0:t.openModuleWithPayload)==null||i.call(t,"pchem","solutions",{kind:"titration",points:$,tempC:(g==null?void 0:g.tempC)??null,label:u})}else if(l==="send-session-bl"){const u=a.dataset.session||"General",p=(R.readings||[]).filter(h=>!h.deletedAt&&((h.sessionTag||"").trim()||"General")===u&&h.unit==="Abs").sort((h,C)=>h.timestamp-C.timestamp),$=p.map((h,C)=>{const S=(h.sampleLabel+" "+h.note).match(/(\d+(?:\.\d+)?)\s*(?:uM|µM|mM|M)\b/i);return{conc:S?Number(S[1]):C*.1,abs:h.value}}),g=((b=p.find(h=>h.wavelengthNm!==null))==null?void 0:b.wavelengthNm)??null;(M=t==null?void 0:t.openModuleWithPayload)==null||M.call(t,"pchem","solutions",{kind:"beer_lambert",wavelengthNm:g,standards:$,concUnit:"mM",label:u})}else if(l==="start-cam")dt();else if(l==="stop-cam")z(),N();else if(l==="scan-roi")pt();else if(l==="native-camera-ocr")bt();else if(l==="parse-raw")W(s.rawOcrInput,"manual"),N();else if(l==="pick-cand"){const u=Number(a.dataset.idx),p=s.candidates[u];p&&(X(p,s.source),N())}else if(l==="fill-session")s.sessionTag=a.dataset.val||"",N();else if(l==="clear-form")s.value="",s.sampleLabel="",s.wavelengthNm="",s.tempC="",s.note="",s.source="manual",N();else if(l==="save-reading"){const u=Number(s.value.trim());if(!s.value.trim()||!Number.isFinite(u)){(A=t==null?void 0:t.showToast)==null||A.call(t,"Enter a valid numeric reading value");return}const p=Date.now(),$=s.wavelengthNm.trim()?Number(s.wavelengthNm.trim()):null,g=s.tempC.trim()?Number(s.tempC.trim()):null,h=((d=t==null?void 0:t.getActiveExperiment)==null?void 0:d.call(t))??null,C={id:ct(),value:u,unit:s.unit||"g",instrumentType:s.instrumentType,sampleLabel:s.sampleLabel.trim(),sessionTag:s.sessionTag.trim()||(h==null?void 0:h.title)||"General",wavelengthNm:$!==null&&Number.isFinite($)?$:null,tempC:g!==null&&Number.isFinite(g)?g:null,source:s.source,note:s.note.trim(),experimentId:(h==null?void 0:h.id)??null,timestamp:p,updatedAt:p,deletedAt:null};Z(S=>({readings:[C,...S.readings||[]].slice(0,500)})),s.value="",s.note="",s.source="manual",(y=t==null?void 0:t.showToast)==null||y.call(t,`Logged ${C.value} ${C.unit}`),N()}else if(l==="del-reading"){const u=a.dataset.id,p=Date.now();Z($=>({readings:($.readings||[]).map(g=>g.id===u?{...g,deletedAt:p,updatedAt:p}:g)})),N()}else if(l==="send-pchem"){const u=a.dataset.id,p=(R.readings||[]).find($=>$.id===u&&!$.deletedAt);p&&(t!=null&&t.openModuleWithPayload)&&t.openModuleWithPayload("pchem","",{kind:"reading",value:p.value,unit:p.unit,sampleLabel:p.sampleLabel||p.sessionTag,instrumentType:p.instrumentType,tempC:p.tempC,wavelengthNm:p.wavelengthNm})}else l==="export-md-note"?H(n,"md","note",r):l==="export-md-copy"?H(n,"md","copy",r):l==="export-csv-copy"?H(n,"csv","copy",r):l==="export-csv-file"?H(n,"csv","file",r):l==="export-md-file"&&H(n,"md","file",r)})})}function Y(e,n){var r,a;j(),L=e,t=n,R=((r=n.getModuleState)==null?void 0:r.call(n))||{readings:[]},D=((a=n.subscribe)==null?void 0:a.call(n,l=>{R=l||{readings:[]},N()}))??null,N()}function j(){z(),D&&(D(),D=null),L&&(L.innerHTML="",L=null),t=null}function J(e){N()}if(typeof window<"u"){const e=window;e.StoichModules=e.StoichModules||{},e.StoichModules["lab-scan"]={mount:Y,unmount:j,setSubRoute:J}}return P.mount=Y,P.setSubRoute=J,P.unmount=j,Object.defineProperty(P,Symbol.toStringTag,{value:"Module"}),P})({});
