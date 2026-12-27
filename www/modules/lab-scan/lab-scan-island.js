var StoichLabScanBundle=(function(D){"use strict";const st=/\b(?:TARE|CAL|HOLD|MODE|MAX|MIN|NET|GROSS|STABLE|AUTO|ZERO|UNIT|PRINT|ATC|READY|RANGE|ESC|MENU|ENTER)\b/gi;function at(e){return String(e??"").replace(/\r/g,`
`).replace(st," ").replace(/[−–—]/g,"-").split(/(\s+)/).map(i=>{if(!i||/^\s+$/.test(i)||/^(?:pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)$/i.test(i))return i;const a=i.match(/^([+-]?[0-9OoDlI|SsBZ.,]+)(pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)?$/i);if(a){const m=a[1],u=a[2]??"";if(/[0-9.,]/.test(m)){const b=m.replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".");return u?`${b} ${u}`:b}}const o=i.match(/^pH([+-]?[0-9OoDlI|SsBZ.,]+)$/i);return o?`pH ${o[1].replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".")}`:i}).join("").replace(/[ \t]+/g," ").trim()}const ot={g:{canonical:"g",instrument:"balance",minReasonable:0,maxReasonable:5e4},mg:{canonical:"mg",instrument:"balance",minReasonable:0,maxReasonable:1e6},ug:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},µg:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},kg:{canonical:"kg",instrument:"balance",minReasonable:0,maxReasonable:500},ph:{canonical:"pH",instrument:"ph_meter",minReasonable:0,maxReasonable:14},mv:{canonical:"mV",instrument:"ph_meter",minReasonable:-2e3,maxReasonable:2e3},abs:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},au:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},od:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},"%t":{canonical:"%T",instrument:"spec",minReasonable:0,maxReasonable:100},nm:{canonical:"nm",instrument:"spec",minReasonable:180,maxReasonable:1200},"°c":{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},c:{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},k:{canonical:"K",instrument:"thermometer",minReasonable:0,maxReasonable:1e3},ml:{canonical:"mL",instrument:"burette",minReasonable:0,maxReasonable:1e4},ul:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},µl:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},l:{canonical:"L",instrument:"burette",minReasonable:0,maxReasonable:1e3}};function lt(e){const s=at(e),i=[];let a=null;const o=s.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i);if(o){const p=Number(o[1]);Number.isFinite(p)&&p>=-50&&p<=200&&(a=p)}let m=null;const u=s.match(/(\d+(?:\.\d+)?)\s*nm\b/i);if(u){const p=Number(u[1]);Number.isFinite(p)&&p>=180&&p<=1200&&(m=p)}const b=/\bpH\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const p of s.matchAll(b)){const y=Number(p[1]);if(!Number.isFinite(y))continue;const $=y>=0&&y<=14;i.push({value:y,unit:"pH",instrumentType:"ph_meter",wavelengthNm:null,tempC:a,matchedText:p[0].trim(),confidence:$?.96:.45})}const f=/\b(?:Abs|AU|OD)\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const p of s.matchAll(f)){const y=Number(p[1]);if(!Number.isFinite(y))continue;const $=y>=-.5&&y<=5;i.push({value:y,unit:"Abs",instrumentType:"spec",wavelengthNm:m,tempC:null,matchedText:p[0].trim(),confidence:$?.94:.45})}const l=/([+-]?\d+(?:\.\d+)?)\s*(mg|ug|µg|kg|g|pH|mV|Abs|AU|OD|%T|nm|°C|mL|uL|µL|L|K)\b/gi;for(const p of s.matchAll(l)){const y=Number(p[1]);if(!Number.isFinite(y))continue;const $=p[2].toLowerCase(),M=ot[$];if(!M)continue;let h=y>=M.minReasonable&&y<=M.maxReasonable?.92:.4;M.canonical==="nm"&&/\b(?:Abs|AU|OD)\b/i.test(s)&&(h=.65),M.canonical==="°C"&&/\bpH\b/i.test(s)&&(h=.65),i.push({value:y,unit:M.canonical,instrumentType:M.instrument,wavelengthNm:M.canonical==="Abs"?m:null,tempC:M.instrument==="ph_meter"?a:null,matchedText:p[0].trim(),confidence:h})}if(i.length===0){const p=/([+-]?\d+\.\d+|\d+)/g;for(const y of s.matchAll(p)){const $=Number(y[1]);Number.isFinite($)&&i.push({value:$,unit:"g",instrumentType:"balance",wavelengthNm:null,tempC:null,matchedText:y[0],confidence:y[0].includes(".")?.55:.35})}}const r=new Map;for(const p of i){const y=`${p.value}|${p.unit}`,$=r.get(y);(!$||p.confidence>$.confidence)&&r.set(y,p)}const N=Array.from(r.values()).sort((p,y)=>y.confidence-p.confidence);return{sanitizedText:s,candidates:N,best:N[0]??null}}const it=[{match:/\b(?:h3po4|phosphat(?:e|e\s*1))\b/i,name:"Phosphate (pKa1)",pKa:2.15},{match:/\b(?:citrat(?:e)?)\b/i,name:"Citrate (pKa2)",pKa:4.76},{match:/\b(?:formate|hcooh|formic)\b/i,name:"Formate",pKa:3.75},{match:/\b(?:acetate|acetic|ch3cooh|naoac|hoac)\b/i,name:"Acetate",pKa:4.76},{match:/\bmes\b/i,name:"MES",pKa:6.15},{match:/\b(?:bicarbonate|h2co3|hco3)\b/i,name:"Bicarbonate (pKa1)",pKa:6.35},{match:/\b(?:pbs|h2po4|hpo4|phosphate)\b/i,name:"Phosphate (pKa2)",pKa:7.2},{match:/\bmops\b/i,name:"MOPS",pKa:7.2},{match:/\bhepes\b/i,name:"HEPES",pKa:7.55},{match:/\btris\b/i,name:"Tris",pKa:8.07},{match:/\bborate\b/i,name:"Borate",pKa:9.24},{match:/\b(?:ammonium|nh4)\b/i,name:"Ammonium",pKa:9.25},{match:/\bcarbonate\b/i,name:"Carbonate (pKa2)",pKa:10.33}],rt=[{match:/\b(?:sn2|williamson|nacn|nal|backside)\b/i,deckId:"sn2",label:"SN2 Mechanisms"},{match:/\b(?:sn1|solvolysis|carbocation)\b/i,deckId:"sn1",label:"SN1 Mechanisms"},{match:/\b(?:e2|t-?buok|zaitsev|hofmann|dehydrohalogenation)\b/i,deckId:"e2",label:"E2 Elimination"},{match:/\b(?:e1|dehydration)\b/i,deckId:"e1",label:"E1 Elimination"},{match:/\b(?:markovnikov|roor|peroxide|hbr|br2|alkene\s+add)\b/i,deckId:"addition",label:"Alkene Addition"},{match:/\b(?:eas|friedel|nitration|bromination|benzene|hno3)\b/i,deckId:"eas",label:"EAS Aromatic"}];function I(e){const s=e.toLowerCase();return s==="um"||s==="µm"?"uM":s==="mm"?"mM":"M"}function O(e){const s=e.toLowerCase();return s==="ul"||s==="µl"?"uL":s==="ml"?"mL":"L"}function Y(e){const s=e.toLowerCase();return s==="ug"||s==="µg"?"ug":s==="mg"?"mg":s==="kg"?"kg":"g"}function J(e){const s=String(e??"").slice(0,8e3).replace(/\r/g,`
`),i=s.split(`
`).map(d=>d.trim()).filter(Boolean).slice(0,200),a=[],o=s.match(/([+-]?\d+(?:\.\d+)?)[ \t]*°[ \t]*C\b/i),m=o?Number(o[1]):null,u=s.match(/(\d{3,4}(?:\.\d+)?)[ \t]*nm\b/i),b=u&&Number(u[1])>=180&&Number(u[1])<=1200?Number(u[1]):null,f=[];for(const d of i){const c=d.match(/^(\d+(?:\.\d+)?)[ \t]*mL(?:[ \t]*[:;,=\-–—→][ \t]*|[ \t]+)(?:pH[ \t]*[:=]?[ \t]*)?(\d+(?:\.\d+)?)(?:[ \t]*pH)?\b/i);if(c){const v=Number(c[1]),A=Number(c[2]);Number.isFinite(v)&&v>=0&&v<=5e3&&Number.isFinite(A)&&A>=0&&A<=14&&f.push({volumeMl:v,pH:A})}}f.length>=2&&a.push({kind:"titration",label:`Plot Titration (${f.length} pts)`,summary:`${f[0].volumeMl}–${f[f.length-1].volumeMl} mL · Find V_eq & pKa`,points:f,tempC:m});const l=[];let r="mM",N=null;for(const d of i){const c=d.match(/\b(?:unk|unknown|sample)\b[^\d+\-\n]{0,32}([+-]?\d+(?:\.\d+)?)[ \t]*(?:Abs|AU|OD)\b/i);if(c&&Number.isFinite(Number(c[1]))){N=Number(c[1]);continue}const v=d.match(/(\d+(?:\.\d+)?)[ \t]*(uM|µM|mM|M)(?:[ \t]*[:;,=\-–—→][ \t]*|[ \t]+)(?:Abs[ \t]*[:=]?[ \t]*)?([+-]?\d+(?:\.\d+)?)[ \t]*(?:Abs|AU|OD)\b/i);if(v){const A=Number(v[1]),R=Number(v[3]);Number.isFinite(A)&&A>=0&&Number.isFinite(R)&&R>=-.5&&R<=5&&(r=I(v[2]),l.push({conc:A,abs:R}))}}l.length>=2&&a.push({kind:"beer_lambert",label:`Beer-Lambert Fit (${l.length} stds${b?` · ${b} nm`:""})`,summary:`OLS slope ε·b & R²${N!==null?` · Solve unknown (${N} Abs)`:""}`,wavelengthNm:b,standards:l,concUnit:r,unknownAbs:N});const p=s.match(/\bpH\s*[:=]?\s*(\d+(?:\.\d+)?)\b/i)??s.match(/(\d+(?:\.\d+)?)\s*pH\b/i),y=s.match(/\bpKa\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/i),$=it.find(d=>d.match.test(s))??null,M=Array.from(s.matchAll(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b/g));if(p||y||$){const d=p?Number(p[1]):null,c=d!==null&&d>=0&&d<=14?d:null,v=y?Number(y[1]):($==null?void 0:$.pKa)??null,A=M[0]?Number(M[0][1]):null,R=M[1]?Number(M[1][1]):null,K=M[0]?I(M[0][2]):"M";if(c!==null||v!==null){const E=[];c!==null&&E.push(`pH ${c}`),v!==null&&E.push(`pKa ${v}`),$&&E.push($.name),A!==null&&R!==null&&E.push(`${A}/${R} ${K}`),m!==null&&E.push(`${m} °C`),a.push({kind:"buffer",label:`Buffer / pH (${c!==null?`pH ${c}`:($==null?void 0:$.name)??`pKa ${v}`})`,summary:E.join(" · "),pH:c,pKa:v,baseConc:R,acidConc:A,concUnit:K,tempC:m,matchedBufferName:($==null?void 0:$.name)??null})}}const S=s.match(/(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b[^.\n]{0,40}?(?:->|→|to|in)\s*(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/i);S&&a.push({kind:"dilution",label:"Dilution (C1V1 = C2V2)",summary:`${S[1]} ${O(S[2])} of ${S[3]} ${I(S[4])} → ${S[5]} ${O(S[6])}`,v1:Number(S[1]),v1Unit:O(S[2]),c1:Number(S[3]),c1Unit:I(S[4]),v2:Number(S[5]),v2Unit:O(S[6]),c2:null,c2Unit:I(S[4])});const h=s.match(/(\d+(?:\.\d+)?)[ \t]*(ug|µg|mg|kg|g)(?:[ \t]+of)?(?:[ \t]+([A-Z][A-Za-z0-9()[\]·.]{0,39}))?[ \t]+(?:in|to)[ \t]+(\d+(?:\.\d+)?)[ \t]*(uL|µL|mL|L)\b/);if(h){const d=(h[3]||"").trim();a.push({kind:"molarity",label:`Molarity (${h[1]} ${Y(h[2])}${d?` ${d}`:""})`,summary:`in ${h[4]} ${O(h[5])}${d?" · Auto MW":""}`,mass:Number(h[1]),massUnit:Y(h[2]),volume:Number(h[4]),volumeUnit:O(h[5]),formula:d})}for(const d of i)if(/(?:->|→|⇌)/.test(d)&&/[A-Z][a-z]?\d*/.test(d)&&!/\bmL\b|\bAbs\b|\bM\b\s*->/i.test(d)){const c=d.replace(/^eq(?:uation)?\s*[:=]\s*/i,"").trim();if(c.includes("+")||/\d/.test(c)){a.push({kind:"equation",label:"Balance Equation",summary:c.slice(0,72),equation:c.replace(/→/g,"->")});break}}const x=new Set,T=/\b((?:[A-Z][a-z]?\d*){2,}(?:[·.]\d*H2O)?|[A-Z][a-z]?\((?:[A-Z][a-z]?\d*)+\)\d+)\b/g;for(const d of s.matchAll(T)){const c=d[1];if(!(/^(?:PH|OD|AU|AT|IN|TO|IF|ON|OK|NO|ID|SD|MW|UV|IR|GC|LC|MS|NMR|TLC|PCR|PBS|MES|MOPS|Tris|HEPES|EDTA|DMSO|EtOAc|EtOH|MeOH|SN|EA|RSD|ATC|MAX|MIN|CAL|HOLD|MODE|AUTO|ZERO|UNIT|H2O2)$/i.test(c)&&c!=="H2O2")&&!x.has(c)&&(x.add(c),a.push({kind:"formula",label:`Molar Mass · ${c}`,summary:"Parse formula & elemental composition",formula:c}),x.size>=2))break}const L=s.match(/(?:(?:stir|heat|reflux|incubate|cool|wait|dry|centrifuge|shake|hold|mix)\s+(?:for\s+)?)?(\d{1,3})\s*(min(?:ute)?s?|hrs?|hours?)\b/i);if(L){const d=Number(L[1]),c=/^h/i.test(L[2]),v=Math.min(240,Math.max(1,c?d*60:d));a.push({kind:"timer",label:`Start ${v}m Lab Timer`,summary:L[0].trim().slice(0,64),durationMin:v,task:L[0].trim().slice(0,64)})}for(const d of i){const c=d.match(/^(?:TODO|TASK|ACTION|\[\s*\])\s*[:\-]?\s*(.+)$/i);if(c&&c[1].trim()){const v=c[1].trim().slice(0,120);if(a.push({kind:"task",label:"Add to Protocol Tasks",summary:v,text:v}),a.filter(A=>A.kind==="task").length>=3)break}}for(const d of rt)if(d.match.test(s)){a.push({kind:"orgo",label:`Drill ${d.label}`,summary:"Open matching reaction deck in Organic Mechanisms",deckId:d.deckId,query:s.slice(0,60)});break}return{rawText:s,actions:a}}function ct(e,s,i){const a=e.length;if(a===0)return{sessionTag:s,unit:i,n:0,mean:0,sd:null,rsdPercent:null,min:0,max:0};const o=e.reduce((l,r)=>l+r,0)/a,m=Math.min(...e),u=Math.max(...e);let b=null,f=null;if(a>=2){const l=e.reduce((r,N)=>r+(N-o)*(N-o),0)/(a-1);b=Math.sqrt(l),f=Math.abs(o)>1e-12?b/Math.abs(o)*100:null}return{sessionTag:s,unit:i,n:a,mean:o,sd:b,rsdPercent:f,min:m,max:u}}function q(e){const s=e.filter(o=>!o.deletedAt).sort((o,m)=>(m.timestamp||0)-(o.timestamp||0)),i=new Map;for(const o of s){const m=(o.sessionTag||"").trim()||"General",u=i.get(m)??[];u.push(o),i.set(m,u)}const a=[];for(const[o,m]of i.entries()){const u=new Map;for(const f of m){const l=f.unit||"",r=u.get(l)??[];r.push(f.value),u.set(l,r)}const b=Array.from(u.entries()).map(([f,l])=>ct(l,o,f));a.push({sessionTag:o,readings:m,statsByUnit:b})}return a}function ut(e){const s=String(e??"");return/[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}function mt(e){const s=["timestamp_iso","session_tag","sample_label","instrument_type","value","unit","wavelength_nm","temp_c","source","note"].join(","),i=e.filter(a=>!a.deletedAt).sort((a,o)=>(a.timestamp||0)-(o.timestamp||0)).map(a=>[new Date(a.timestamp).toISOString(),a.sessionTag||"General",a.sampleLabel||"",a.instrumentType,a.value,a.unit,a.wavelengthNm??"",a.tempC??"",a.source,a.note||""].map(ut).join(","));return[s,...i].join(`
`)}function Q(e){if(!Number.isFinite(e))return"—";const s=Math.abs(e);return s===0?"0":s>=1e5||s<.001?e.toExponential(3):Number(e.toPrecision(4)).toString()}function dt(e,s="Lab Readings"){const i=e.filter(u=>!u.deletedAt).sort((u,b)=>(u.timestamp||0)-(b.timestamp||0));if(i.length===0)return`### ${s}

_No readings recorded._`;const a=[`### ${s}`,"","| Time | Session | Sample | Instrument | Value | Aux | Source | Note |","|---|---|---|---|---:|---|---|---|"];for(const u of i){const b=new Date(u.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),f=[];u.wavelengthNm!==null&&f.push(`${u.wavelengthNm} nm`),u.tempC!==null&&f.push(`${u.tempC} °C`);const l=r=>r.replace(/\|/g,"\\|").replace(/\n/g," ");a.push(`| ${b} | ${l(u.sessionTag||"General")} | ${l(u.sampleLabel||"—")} | ${l(u.instrumentType)} | **${u.value} ${l(u.unit)}** | ${f.join(", ")||"—"} | ${u.source} | ${l(u.note||"—")} |`)}const o=q(i),m=[];for(const u of o)for(const b of u.statsByUnit)if(b.n>=2&&b.sd!==null){const f=b.rsdPercent!==null?` (${b.rsdPercent.toFixed(2)}% RSD)`:"";m.push(`- **${u.sessionTag} (${b.unit}, n=${b.n}):** ${Q(b.mean)} ± ${Q(b.sd)} ${b.unit}${f}`)}return m.length>0&&a.push("","**Replicate Summary:**",...m),a.join(`
`)}function F(){var s;const e=window.Capacitor;return((s=e==null?void 0:e.Plugins)==null?void 0:s.LabOcr)??null}function g(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function U(e){const s=String(e??"");return/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)?s:""}function pt(){return`lab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function G(e){if(!Number.isFinite(e))return"—";if(e===0)return"0";const s=Math.abs(e);return s>=1e5||s<.001?e.toExponential(3):Number(e.toPrecision(4)).toString()}const bt=["g","mg","µg","pH","mV","Abs","%T","nm","°C","K","mL","µL","L"];let C=null,t=null,z=null,W=null,P={readings:[]},H={},k=null;function ht(){const e=new Date,s=e.getFullYear(),i=String(e.getMonth()+1).padStart(2,"0"),a=String(e.getDate()).padStart(2,"0");return`${s}-${i}-${a}`}async function j(){if(!(t!=null&&t.listScanPhotos)){H={};return}try{const e=await t.listScanPhotos({targetType:"reading"}),s={};for(const i of e)s[i.targetId]||(s[i.targetId]=[]),s[i.targetId].push(i);H=s}catch{H={}}}let n={scanMode:"meter",cameraActive:!1,cameraError:null,ocrBusy:!1,rawOcrInput:"",noteInput:"",noteActions:[],candidates:[],value:"",unit:"g",instrumentType:"balance",sampleLabel:"",sessionTag:"",wavelengthNm:"",tempC:"",note:"",source:"manual",sessionFilter:"__all__",pendingPhotoDataUrl:null,pendingPhotoName:"",attachPhoto:!0};function V(){k&&(k.getTracks().forEach(e=>e.stop()),k=null),n.cameraActive=!1}function B(e){P=e(P),t==null||t.saveModuleState(P)}function tt(e,s="ocr"){n.value=String(e.value),n.unit=e.unit,n.instrumentType=e.instrumentType,e.wavelengthNm!==null&&(n.wavelengthNm=String(e.wavelengthNm)),e.tempC!==null&&(n.tempC=String(e.tempC)),n.source=s}function Z(e,s){var a,o,m;if(n.scanMode==="note"){n.noteInput=e;const u=J(e);n.noteActions=u.actions,(a=t==null?void 0:t.showToast)==null||a.call(t,u.actions.length>0?`Detected ${u.actions.length} chemistry action${u.actions.length===1?"":"s"}`:"No structured chemistry actions detected — try adding units, pH, or formulas");return}n.rawOcrInput=e;const i=lt(e);n.candidates=i.candidates,i.best?(tt(i.best,s),(o=t==null?void 0:t.showToast)==null||o.call(t,`Extracted ${i.best.value} ${i.best.unit} — tap Log Reading to save`)):(m=t==null?void 0:t.showToast)==null||m.call(t,"No numeric instrument reading found — enter manually")}function ft(e){var s,i,a,o,m,u,b,f,l,r;if(e.kind==="buffer")(s=t==null?void 0:t.openModuleWithPayload)==null||s.call(t,"pchem","solutions",{kind:"buffer",pH:e.pH,pKa:e.pKa,baseConc:e.baseConc,acidConc:e.acidConc,concUnit:e.concUnit,tempC:e.tempC,label:e.matchedBufferName||"Lab note"});else if(e.kind==="titration")(i=t==null?void 0:t.openModuleWithPayload)==null||i.call(t,"pchem","solutions",{kind:"titration",points:e.points,tempC:e.tempC,label:"Lab note titration"});else if(e.kind==="beer_lambert")(a=t==null?void 0:t.openModuleWithPayload)==null||a.call(t,"pchem","solutions",{kind:"beer_lambert",wavelengthNm:e.wavelengthNm,standards:e.standards,concUnit:e.concUnit,unknownAbs:e.unknownAbs,label:"Lab note spec"});else if(e.kind==="molarity")(o=t==null?void 0:t.openModuleWithPayload)==null||o.call(t,"pchem","solutions",{kind:"molarity",mass:e.mass,massUnit:e.massUnit,volume:e.volume,volumeUnit:e.volumeUnit,formula:e.formula,label:"Lab note prep"});else if(e.kind==="dilution")(m=t==null?void 0:t.openModuleWithPayload)==null||m.call(t,"pchem","solutions",{kind:"dilution",c1:e.c1,c1Unit:e.c1Unit,v1:e.v1,v1Unit:e.v1Unit,c2:e.c2,c2Unit:e.c2Unit,v2:e.v2,v2Unit:e.v2Unit,label:"Lab note dilution"});else if(e.kind==="formula")(u=t==null?void 0:t.openModuleWithPayload)==null||u.call(t,"pchem","stoich",{kind:"formula",formula:e.formula});else if(e.kind==="equation")(b=t==null?void 0:t.openModuleWithPayload)==null||b.call(t,"pchem","stoich",{kind:"equation",equation:e.equation});else if(e.kind==="timer")(f=t==null?void 0:t.startLabTimer)==null||f.call(t,{task:e.task,durationMin:e.durationMin});else{if(e===null)return;e.kind==="task"?(l=t==null?void 0:t.addProtocolTask)==null||l.call(t,e.text):e.kind==="orgo"&&((r=t==null?void 0:t.openModuleWithPayload)==null||r.call(t,"orgo","",{deckId:e.deckId,query:e.query}))}}async function yt(){var e;if(n.cameraError=null,!((e=navigator.mediaDevices)!=null&&e.getUserMedia)){n.cameraError="Live camera stream unavailable in this browser; use Capture Photo or Manual Entry.",w();return}try{k=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:!1}),n.cameraActive=!0,w();const s=C==null?void 0:C.querySelector("#ls-video");s&&k&&(s.srcObject=k,await s.play().catch(()=>{}))}catch(s){n.cameraError=s instanceof Error?s.message:"Camera permission denied.",n.cameraActive=!1,w()}}async function gt(){var l,r,N;const e=F(),s=C==null?void 0:C.querySelector("#ls-video");if(!s||!s.videoWidth||!s.videoHeight){(l=t==null?void 0:t.showToast)==null||l.call(t,"Start camera viewfinder first");return}const i=document.createElement("canvas"),a=Math.round(s.videoWidth*.12),o=Math.round(s.videoHeight*.28),m=Math.max(1,Math.round(s.videoWidth*.76)),u=Math.max(1,Math.round(s.videoHeight*.44));i.width=m,i.height=u;const b=i.getContext("2d");if(!b)return;b.drawImage(s,a,o,m,u,0,0,m,u);const f=i.toDataURL("image/jpeg",.9);if(n.pendingPhotoDataUrl=f,n.pendingPhotoName="ROI capture",n.attachPhoto=!0,!(e!=null&&e.recognizeBase64)){(r=t==null?void 0:t.showToast)==null||r.call(t,"Snapshot ready to attach. Offline ML Kit OCR runs natively on Stoich Android APK."),w();return}n.ocrBusy=!0,w();try{const p=await e.recognizeBase64({base64Image:f});Z(p.rawText||"","ocr")}catch(p){(N=t==null?void 0:t.showToast)==null||N.call(t,p instanceof Error?p.message:"Offline OCR failed")}finally{n.ocrBusy=!1,w()}}async function vt(){var s,i;const e=F();if(!(e!=null&&e.captureAndRecognize)){(s=t==null?void 0:t.showToast)==null||s.call(t,"Native ML Kit camera capture is available on the Android APK");return}n.ocrBusy=!0,w();try{const a=await e.captureAndRecognize();Z(a.rawText||"","ocr")}catch(a){(i=t==null?void 0:t.showToast)==null||i.call(t,a instanceof Error?a.message:"Camera capture cancelled")}finally{n.ocrBusy=!1,w()}}async function _(e,s,i,a){var y,$,M,S,h;if(e.length===0){(y=t==null?void 0:t.showToast)==null||y.call(t,"No readings in current filter to export");return}const o=s==="csv"?mt(e):dt(e,`Lab Readings · ${a}`);if(i==="note"){t!=null&&t.appendToTodayLabNote?t.appendToTodayLabNote(o):($=t==null?void 0:t.showToast)==null||$.call(t,"Lab Notes bridge unavailable");return}if(i==="copy"){try{await navigator.clipboard.writeText(o),(M=t==null?void 0:t.showToast)==null||M.call(t,`Copied ${s.toUpperCase()} to clipboard`)}catch{(S=t==null?void 0:t.showToast)==null||S.call(t,"Clipboard unavailable — try File Export")}return}const m=new Date().toISOString().slice(0,10),b=`stoich-lab-${a.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,24)||"all"}-${m}.${s}`,f=s==="csv"?"text/csv":"text/markdown",l=F();if(l!=null&&l.shareTextFile)try{await l.shareTextFile({filename:b,mimeType:f,content:o});return}catch{}const r=new Blob([o],{type:f}),N=URL.createObjectURL(r),p=document.createElement("a");p.href=N,p.download=b,document.body.appendChild(p),p.click(),p.remove(),setTimeout(()=>URL.revokeObjectURL(N),1e3),(h=t==null?void 0:t.showToast)==null||h.call(t,`Saved ${b}`)}function w(){var f;if(!C)return;const e=!!F(),s=(P.readings||[]).filter(l=>!l.deletedAt),a=q(s).map(l=>l.sessionTag),o=n.sessionFilter==="__all__"?s:s.filter(l=>((l.sessionTag||"").trim()||"General")===n.sessionFilter),m=q(o),u=n.sessionFilter==="__all__"?"All Sessions":n.sessionFilter,b=((f=t==null?void 0:t.getActiveExperiment)==null?void 0:f.call(t))??null;if(C.innerHTML=`
    <div id="lab-scan-root">
      ${b?`<div style="display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:var(--bg-card);border:1px solid var(--border)"><span class="ls-meta ls-meta--ok">Active run</span><span style="color:var(--text);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${g(b.title)}</span><span style="margin-left:auto;font-size:11px;color:var(--text-muted)">Readings auto-link</span></div>`:""}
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
          <textarea id="ls-note-scan" name="noteInput" class="ls-input ls-input--prose" data-bind="noteInput" rows="5" style="min-height:112px;resize:vertical;padding:10px 12px" placeholder="Example:&#10;Acetate buffer pH 4.94 at 25.0 °C&#10;0.10 M CH3COOH and 0.15 M NaOAc&#10;1.245 g NaCl in 250 mL&#10;Stir 15 min&#10;TODO: calibrate pH probe 4.01/7.00">${g(n.noteInput)}</textarea>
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

        ${U(n.pendingPhotoDataUrl)?`
          <div class="ls-photo-preview">
            <img src="${U(n.pendingPhotoDataUrl)}" alt="Pending note photo preview" />
            <div style="flex:1;min-width:0">
              <div style="font-size:12px;color:var(--text);font-weight:500">${g(n.pendingPhotoName||"Attached photo")}</div>
              <div class="ls-sub" style="font-size:11px">Will compress &amp; attach to today's Lab Note on save</div>
            </div>
            <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="clear-pending-photo">×</button>
          </div>
        `:""}

        ${n.noteActions.length>0?`
          <div style="display:grid;gap:8px;margin-top:6px">
            <span class="ls-label">Detected actions (${n.noteActions.length})</span>
            ${n.noteActions.map((l,r)=>`
              <div class="ls-reading-row" style="align-items:center">
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--text)">${g(l.label)}</div>
                  <div class="ls-sub" style="font-size:11.5px">${g(l.summary)}</div>
                </div>
                <button type="button" class="ls-btn ls-btn--sm ls-btn--primary" data-action="run-note-action" data-idx="${r}">Open →</button>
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

        ${n.cameraError?`<div class="ls-sub" style="color:var(--amber)">${g(n.cameraError)}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-raw-ocr">Raw display text</label>
          <div style="display:flex;gap:8px">
            <input id="ls-raw-ocr" name="rawOcrInput" class="ls-input" data-bind="rawOcrInput" value="${g(n.rawOcrInput)}" placeholder='TARE O.4281 g · pH 7.4l 24.8 °C · 0.384 Abs 540 nm' />
            <button type="button" class="ls-btn" data-action="parse-raw">Parse</button>
          </div>
        </div>

        ${n.candidates.length>0?`
          <div class="ls-chip-row">
            ${n.candidates.map((l,r)=>`<button type="button" class="ls-chip" data-action="pick-cand" data-idx="${r}">${l.value} ${g(l.unit)} (${Math.round(l.confidence*100)}%)</button>`).join("")}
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
            <input id="ls-value" name="value" class="ls-input" data-bind="value" value="${g(n.value)}" placeholder="0.4281" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-unit">Unit</label>
            <select id="ls-unit" name="unit" class="ls-select" data-bind="unit">
              ${bt.map(l=>`<option value="${g(l)}"${l===n.unit?" selected":""}>${g(l)}</option>`).join("")}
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
            <input id="ls-session-tag" name="sessionTag" class="ls-input ls-input--prose" data-bind="sessionTag" value="${g(n.sessionTag)}" placeholder="Titration #2" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-sample-label">Sample label</label>
            <input id="ls-sample-label" name="sampleLabel" class="ls-input ls-input--prose" data-bind="sampleLabel" value="${g(n.sampleLabel)}" placeholder="Trial 1 · Std 50 mM" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-wavelength">Wavelength (nm) and temp (°C)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input id="ls-wavelength" name="wavelengthNm" class="ls-input" data-bind="wavelengthNm" aria-label="Wavelength in nanometers" value="${g(n.wavelengthNm)}" placeholder="nm" />
              <input id="ls-temp" name="tempC" class="ls-input" data-bind="tempC" aria-label="Temperature in degrees Celsius" value="${g(n.tempC)}" placeholder="°C" />
            </div>
          </div>
        </div>

        ${a.length>0?`<div class="ls-chip-row">${a.slice(0,6).map(l=>`<button type="button" class="ls-chip" data-action="fill-session" data-val="${g(l)}">${g(l)}</button>`).join("")}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-note">Note (optional)</label>
          <input id="ls-note" name="note" class="ls-input ls-input--prose" data-bind="note" value="${g(n.note)}" placeholder="After 3rd recrystallization" />
        </div>

        ${U(n.pendingPhotoDataUrl)?`
          <div class="ls-photo-preview">
            <img src="${U(n.pendingPhotoDataUrl)}" alt="Pending reading snapshot" />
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
                  ${a.map(l=>`<option value="${g(l)}"${n.sessionFilter===l?" selected":""}>${g(l)}</option>`).join("")}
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
          ${m.map(l=>`
              <div class="ls-session">
                <div class="ls-row">
                  <strong style="font-size:13px;font-weight:500">${g(l.sessionTag)}</strong>
                  <span class="ls-meta">${l.readings.length} reading${l.readings.length===1?"":"s"}</span>
                </div>
                <div class="ls-stat-strip">
                  ${l.statsByUnit.map(r=>{if(r.n>=2&&r.sd!==null){const N=r.rsdPercent!==null?` · ${r.rsdPercent.toFixed(2)}% RSD`:"";return`<span class="ls-stat-pill">n=${r.n} · ${G(r.mean)} ± ${G(r.sd)} ${g(r.unit)}${N}</span>`}return`<span class="ls-stat-pill">n=1 · ${G(r.mean)} ${g(r.unit)}</span>`}).join("")}
                </div>
                ${l.readings.map(r=>`
                  <div class="ls-reading-row">
                    <div>
                      <div class="ls-val">${r.value} ${g(r.unit)}</div>
                      <div class="ls-sub" style="font-size:11px">
                        ${g(r.sampleLabel||r.instrumentType)}
                        ${r.wavelengthNm!==null?` · ${r.wavelengthNm} nm`:""}
                        ${r.tempC!==null?` · ${r.tempC} °C`:""}
                        · ${new Date(r.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
                        · ${g(r.source)}
                      </div>
                      ${r.note?`<div class="ls-sub" style="font-size:11px;color:var(--text-muted)">${g(r.note)}</div>`:""}
                      ${(H[r.id]||[]).length>0?`
                        <div class="ls-thumb-row">
                          ${(H[r.id]||[]).map(N=>`
                            <button type="button" class="ls-thumb-btn" data-action="open-photo" data-photo-id="${g(N.id)}" title="${N.uploaded?"Synced to R2 vault":"Stored locally (pending upload)"}">
                              ${U(N.thumbDataUrl)?`<img src="${U(N.thumbDataUrl)}" alt="Reading photo" />`:'<span class="ls-thumb-placeholder">IMG</span>'}
                              <span class="ls-thumb-dot ${N.uploaded?"is-synced":""}"></span>
                            </button>
                          `).join("")}
                        </div>
                      `:""}
                    </div>
                    <div class="ls-actions">
                      <button type="button" class="ls-btn ls-btn--sm" data-action="send-pchem" data-id="${g(r.id)}">Send to PChem →</button>
                      <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="del-reading" data-id="${g(r.id)}">×</button>
                    </div>
                  </div>
                `).join("")}
                ${l.readings.filter(r=>r.unit.toLowerCase()==="ph").length>=2||l.readings.filter(r=>r.unit==="Abs").length>=2?`
                  <div class="ls-actions" style="margin-top:6px">
                    ${l.readings.filter(r=>r.unit.toLowerCase()==="ph").length>=2?`<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-titration" data-session="${g(l.sessionTag)}">Plot pH readings in Titration →</button>`:""}
                    ${l.readings.filter(r=>r.unit==="Abs").length>=2?`<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-bl" data-session="${g(l.sessionTag)}">Send Abs readings to Beer-Lambert →</button>`:""}
                  </div>
                `:""}
              </div>
            `).join("")}`}
      </section>
    </div>
  `,$t(C,o,u),n.cameraActive&&k){const l=C.querySelector("#ls-video");l&&l.srcObject!==k&&(l.srcObject=k,l.play().catch(()=>{}))}}function $t(e,s,i){e.querySelectorAll("[data-bind]").forEach(a=>{const o=a.tagName==="SELECT"?"change":"input";a.addEventListener(o,()=>{const m=a.dataset.bind;n[m]=a.value,m==="sessionFilter"&&w()})}),e.querySelectorAll('input[data-action="pick-photo-file"]').forEach(a=>{a.addEventListener("change",()=>{var u;const o=(u=a.files)==null?void 0:u[0];if(!o)return;const m=new FileReader;m.onload=()=>{typeof m.result=="string"&&(n.pendingPhotoDataUrl=m.result,n.pendingPhotoName=o.name||"Attached photo",n.attachPhoto=!0,w())},m.readAsDataURL(o)})}),e.querySelectorAll('input[data-action="toggle-attach-photo"]').forEach(a=>{a.addEventListener("change",()=>{n.attachPhoto=a.checked})}),e.querySelectorAll("[data-action]").forEach(a=>{a.tagName!=="INPUT"&&a.addEventListener("click",()=>{var m,u,b,f,l,r,N,p,y,$,M,S;const o=a.dataset.action;if(o==="set-mode")n.scanMode=a.dataset.mode==="note"?"note":"meter",n.scanMode==="note"&&V(),w();else if(o==="clear-pending-photo")n.pendingPhotoDataUrl=null,n.pendingPhotoName="",w();else if(o==="open-photo"){const h=a.dataset.photoId;h&&((m=t==null?void 0:t.openScanPhoto)==null||m.call(t,h))}else if(o==="analyze-note")n.noteActions=J(n.noteInput).actions,n.noteActions.length===0&&((u=t==null?void 0:t.showToast)==null||u.call(t,"No structured chemistry actions detected")),w();else if(o==="save-scanned-note"){const h=n.noteInput.trim();if(!h&&!n.pendingPhotoDataUrl){(b=t==null?void 0:t.showToast)==null||b.call(t,"Enter note text or attach a photo first");return}if(h&&((f=t==null?void 0:t.appendToTodayLabNote)==null||f.call(t,`### Scanned Lab Note

${h}`)),n.pendingPhotoDataUrl&&(t!=null&&t.saveScanPhoto)){const x=n.pendingPhotoDataUrl;n.pendingPhotoDataUrl=null,n.pendingPhotoName="",t.saveScanPhoto({targetType:"note",targetId:ht(),source:x,ocrText:h,caption:"Scanned lab note"}).then(()=>{var T;(T=t==null?void 0:t.showToast)==null||T.call(t,"Photo attached to today's Lab Note"),j().then(()=>w())}).catch(T=>{var L;(L=t==null?void 0:t.showToast)==null||L.call(t,T instanceof Error?T.message:"Photo save failed")})}w()}else if(o==="clear-note")n.noteInput="",n.noteActions=[],n.pendingPhotoDataUrl=null,n.pendingPhotoName="",w();else if(o==="run-note-action"){const h=n.noteActions[Number(a.dataset.idx)];h&&ft(h)}else if(o==="send-session-titration"){const h=a.dataset.session||"General",x=(P.readings||[]).filter(c=>!c.deletedAt&&((c.sessionTag||"").trim()||"General")===h&&c.unit.toLowerCase()==="ph").sort((c,v)=>c.timestamp-v.timestamp);let T=0;const L=x.map((c,v)=>{const A=(c.sampleLabel+" "+c.note).match(/(\d+(?:\.\d+)?)\s*mL\b/i);return A||T++,{volumeMl:A?Number(A[1]):v*5,pH:c.value}});T>0&&((l=t==null?void 0:t.showToast)==null||l.call(t,`Note: ${T} point${T===1?"":"s"} lacked mL labels — placeholder volumes used (verify X-axis)`));const d=x.find(c=>c.tempC!==null);(r=t==null?void 0:t.openModuleWithPayload)==null||r.call(t,"pchem","solutions",{kind:"titration",points:L,tempC:(d==null?void 0:d.tempC)??null,label:h})}else if(o==="send-session-bl"){const h=a.dataset.session||"General",x=(P.readings||[]).filter(c=>!c.deletedAt&&((c.sessionTag||"").trim()||"General")===h&&c.unit==="Abs").sort((c,v)=>c.timestamp-v.timestamp);let T=0;const L=x.map((c,v)=>{const A=(c.sampleLabel+" "+c.note).match(/(\d+(?:\.\d+)?)\s*(?:uM|µM|mM|M)\b/i);return A||T++,{conc:A?Number(A[1]):v*.1,abs:c.value}});T>0&&((N=t==null?void 0:t.showToast)==null||N.call(t,`Note: ${T} standard${T===1?"":"s"} lacked conc units — placeholder X-axis used (verify)`));const d=((p=x.find(c=>c.wavelengthNm!==null))==null?void 0:p.wavelengthNm)??null;(y=t==null?void 0:t.openModuleWithPayload)==null||y.call(t,"pchem","solutions",{kind:"beer_lambert",wavelengthNm:d,standards:L,concUnit:"mM",label:h})}else if(o==="start-cam")yt();else if(o==="stop-cam")V(),w();else if(o==="scan-roi")gt();else if(o==="native-camera-ocr")vt();else if(o==="parse-raw")Z(n.rawOcrInput,"manual"),w();else if(o==="pick-cand"){const h=Number(a.dataset.idx),x=n.candidates[h];x&&(tt(x,n.source),w())}else if(o==="fill-session")n.sessionTag=a.dataset.val||"",w();else if(o==="clear-form")n.value="",n.sampleLabel="",n.wavelengthNm="",n.tempC="",n.note="",n.source="manual",w();else if(o==="save-reading"){const h=Number(n.value.trim());if(!n.value.trim()||!Number.isFinite(h)){($=t==null?void 0:t.showToast)==null||$.call(t,"Enter a valid numeric reading value");return}const x=Date.now(),T=n.wavelengthNm.trim()?Number(n.wavelengthNm.trim()):null,L=n.tempC.trim()?Number(n.tempC.trim()):null,d=((M=t==null?void 0:t.getActiveExperiment)==null?void 0:M.call(t))??null,c={id:pt(),value:h,unit:n.unit||"g",instrumentType:n.instrumentType,sampleLabel:n.sampleLabel.trim(),sessionTag:n.sessionTag.trim()||(d==null?void 0:d.title)||"General",wavelengthNm:T!==null&&Number.isFinite(T)?T:null,tempC:L!==null&&Number.isFinite(L)?L:null,source:n.source,note:n.note.trim(),experimentId:(d==null?void 0:d.id)??null,timestamp:x,updatedAt:x,deletedAt:null};B(R=>({readings:[c,...R.readings||[]].slice(0,500)}));const v=n.attachPhoto&&n.pendingPhotoDataUrl?n.pendingPhotoDataUrl:null,A=n.rawOcrInput;n.pendingPhotoDataUrl=null,n.pendingPhotoName="",n.value="",n.note="",n.source="manual",(S=t==null?void 0:t.showToast)==null||S.call(t,`Logged ${c.value} ${c.unit}`),v&&(t!=null&&t.saveScanPhoto)&&t.saveScanPhoto({targetType:"reading",targetId:c.id,source:v,ocrText:A,caption:c.sampleLabel||c.sessionTag}).then(()=>j().then(()=>w())).catch(R=>{var K;(K=t==null?void 0:t.showToast)==null||K.call(t,R instanceof Error?R.message:"Photo save failed")}),w()}else if(o==="del-reading"){const h=a.dataset.id,x=Date.now();B(T=>({readings:(T.readings||[]).map(L=>L.id===h?{...L,deletedAt:x,updatedAt:x}:L)})),w()}else if(o==="send-pchem"){const h=a.dataset.id,x=(P.readings||[]).find(T=>T.id===h&&!T.deletedAt);x&&(t!=null&&t.openModuleWithPayload)&&t.openModuleWithPayload("pchem","",{kind:"reading",value:x.value,unit:x.unit,sampleLabel:x.sampleLabel||x.sessionTag,instrumentType:x.instrumentType,tempC:x.tempC,wavelengthNm:x.wavelengthNm})}else o==="export-md-note"?_(s,"md","note",i):o==="export-md-copy"?_(s,"md","copy",i):o==="export-csv-copy"?_(s,"csv","copy",i):o==="export-csv-file"?_(s,"csv","file",i):o==="export-md-file"&&_(s,"md","file",i)})})}function et(e,s){var i,a,o;X(),C=e,t=s,P=((i=s.getModuleState)==null?void 0:i.call(s))||{readings:[]},z=((a=s.subscribe)==null?void 0:a.call(s,m=>{P=m||{readings:[]},w()}))??null,W=((o=s.subscribePhotos)==null?void 0:o.call(s,()=>{j().then(()=>w())}))??null,j().then(()=>w()),w()}function X(){V(),z&&(z(),z=null),W&&(W(),W=null),C&&(C.innerHTML="",C=null),t=null}function nt(e){w()}if(typeof window<"u"){const e=window;e.StoichModules=e.StoichModules||{},e.StoichModules["lab-scan"]={mount:et,unmount:X,setSubRoute:nt}}return D.mount=et,D.setSubRoute=nt,D.unmount=X,Object.defineProperty(D,Symbol.toStringTag,{value:"Module"}),D})({});
