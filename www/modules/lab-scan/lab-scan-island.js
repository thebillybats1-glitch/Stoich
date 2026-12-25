var StoichLabScanBundle=(function(R){"use strict";const H=/\b(?:TARE|CAL|HOLD|MODE|MAX|MIN|NET|GROSS|STABLE|AUTO|ZERO|UNIT|PRINT|ATC|READY|RANGE|ESC|MENU|ENTER)\b/gi;function j(t){return String(t??"").replace(/\r/g,`
`).replace(H," ").replace(/[−–—]/g,"-").split(/(\s+)/).map(r=>{if(!r||/^\s+$/.test(r)||/^(?:pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)$/i.test(r))return r;const a=r.match(/^([+-]?[0-9OoDlI|SsBZ.,]+)(pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)?$/i);if(a){const m=a[1],c=a[2]??"";if(/[0-9.,]/.test(m)){const l=m.replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".");return c?`${l} ${c}`:l}}const i=r.match(/^pH([+-]?[0-9OoDlI|SsBZ.,]+)$/i);return i?`pH ${i[1].replace(/[OoD]/g,"0").replace(/[lI|]/g,"1").replace(/[Ss]/g,"5").replace(/B/g,"8").replace(/Z/g,"2").replace(/,/g,".")}`:r}).join("").replace(/[ \t]+/g," ").trim()}const k={g:{canonical:"g",instrument:"balance",minReasonable:0,maxReasonable:5e4},mg:{canonical:"mg",instrument:"balance",minReasonable:0,maxReasonable:1e6},ug:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},µg:{canonical:"µg",instrument:"balance",minReasonable:0,maxReasonable:1e6},kg:{canonical:"kg",instrument:"balance",minReasonable:0,maxReasonable:500},ph:{canonical:"pH",instrument:"ph_meter",minReasonable:0,maxReasonable:14},mv:{canonical:"mV",instrument:"ph_meter",minReasonable:-2e3,maxReasonable:2e3},abs:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},au:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},od:{canonical:"Abs",instrument:"spec",minReasonable:-.5,maxReasonable:5},"%t":{canonical:"%T",instrument:"spec",minReasonable:0,maxReasonable:100},nm:{canonical:"nm",instrument:"spec",minReasonable:180,maxReasonable:1200},"°c":{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},c:{canonical:"°C",instrument:"thermometer",minReasonable:-200,maxReasonable:500},k:{canonical:"K",instrument:"thermometer",minReasonable:0,maxReasonable:1e3},ml:{canonical:"mL",instrument:"burette",minReasonable:0,maxReasonable:1e4},ul:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},µl:{canonical:"µL",instrument:"burette",minReasonable:0,maxReasonable:1e4},l:{canonical:"L",instrument:"burette",minReasonable:0,maxReasonable:1e3}};function z(t){const n=j(t),r=[];let a=null;const i=n.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i);if(i){const u=Number(i[1]);Number.isFinite(u)&&u>=-50&&u<=200&&(a=u)}let m=null;const c=n.match(/(\d+(?:\.\d+)?)\s*nm\b/i);if(c){const u=Number(c[1]);Number.isFinite(u)&&u>=180&&u<=1200&&(m=u)}const l=/\bpH\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const u of n.matchAll(l)){const p=Number(u[1]);if(!Number.isFinite(p))continue;const g=p>=0&&p<=14;r.push({value:p,unit:"pH",instrumentType:"ph_meter",wavelengthNm:null,tempC:a,matchedText:u[0].trim(),confidence:g?.96:.45})}const o=/\b(?:Abs|AU|OD)\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;for(const u of n.matchAll(o)){const p=Number(u[1]);if(!Number.isFinite(p))continue;const g=p>=-.5&&p<=5;r.push({value:p,unit:"Abs",instrumentType:"spec",wavelengthNm:m,tempC:null,matchedText:u[0].trim(),confidence:g?.94:.45})}const d=/([+-]?\d+(?:\.\d+)?)\s*(mg|ug|µg|kg|g|pH|mV|Abs|AU|OD|%T|nm|°C|mL|uL|µL|L|K)\b/gi;for(const u of n.matchAll(d)){const p=Number(u[1]);if(!Number.isFinite(p))continue;const g=u[2].toLowerCase(),$=k[g];if(!$)continue;let x=p>=$.minReasonable&&p<=$.maxReasonable?.92:.4;$.canonical==="nm"&&/\b(?:Abs|AU|OD)\b/i.test(n)&&(x=.65),$.canonical==="°C"&&/\bpH\b/i.test(n)&&(x=.65),r.push({value:p,unit:$.canonical,instrumentType:$.instrument,wavelengthNm:$.canonical==="Abs"?m:null,tempC:$.instrument==="ph_meter"?a:null,matchedText:u[0].trim(),confidence:x})}if(r.length===0){const u=/([+-]?\d+\.\d+|\d+)/g;for(const p of n.matchAll(u)){const g=Number(p[1]);Number.isFinite(g)&&r.push({value:g,unit:"g",instrumentType:"balance",wavelengthNm:null,tempC:null,matchedText:p[0],confidence:p[0].includes(".")?.55:.35})}}const b=new Map;for(const u of r){const p=`${u.value}|${u.unit}`,g=b.get(p);(!g||u.confidence>g.confidence)&&b.set(p,u)}const v=Array.from(b.values()).sort((u,p)=>p.confidence-u.confidence);return{sanitizedText:n,candidates:v,best:v[0]??null}}function K(t,n,r){const a=t.length;if(a===0)return{sessionTag:n,unit:r,n:0,mean:0,sd:null,rsdPercent:null,min:0,max:0};const i=t.reduce((d,b)=>d+b,0)/a,m=Math.min(...t),c=Math.max(...t);let l=null,o=null;if(a>=2){const d=t.reduce((b,v)=>b+(v-i)*(v-i),0)/(a-1);l=Math.sqrt(d),o=Math.abs(i)>1e-12?l/Math.abs(i)*100:null}return{sessionTag:n,unit:r,n:a,mean:i,sd:l,rsdPercent:o,min:m,max:c}}function C(t){const n=t.filter(i=>!i.deletedAt).sort((i,m)=>(m.timestamp||0)-(i.timestamp||0)),r=new Map;for(const i of n){const m=(i.sessionTag||"").trim()||"General",c=r.get(m)??[];c.push(i),r.set(m,c)}const a=[];for(const[i,m]of r.entries()){const c=new Map;for(const o of m){const d=o.unit||"",b=c.get(d)??[];b.push(o.value),c.set(d,b)}const l=Array.from(c.entries()).map(([o,d])=>K(d,i,o));a.push({sessionTag:i,readings:m,statsByUnit:l})}return a}function G(t){const n=String(t??"");return/[",\r\n]/.test(n)?`"${n.replace(/"/g,'""')}"`:n}function V(t){const n=["timestamp_iso","session_tag","sample_label","instrument_type","value","unit","wavelength_nm","temp_c","source","note"].join(","),r=t.filter(a=>!a.deletedAt).sort((a,i)=>(a.timestamp||0)-(i.timestamp||0)).map(a=>[new Date(a.timestamp).toISOString(),a.sessionTag||"General",a.sampleLabel||"",a.instrumentType,a.value,a.unit,a.wavelengthNm??"",a.tempC??"",a.source,a.note||""].map(G).join(","));return[n,...r].join(`
`)}function _(t){if(!Number.isFinite(t))return"—";const n=Math.abs(t);return n===0?"0":n>=1e5||n<.001?t.toExponential(3):Number(t.toPrecision(4)).toString()}function W(t,n="Lab Readings"){const r=t.filter(c=>!c.deletedAt).sort((c,l)=>(c.timestamp||0)-(l.timestamp||0));if(r.length===0)return`### ${n}

_No readings recorded._`;const a=[`### ${n}`,"","| Time | Session | Sample | Instrument | Value | Aux | Source | Note |","|---|---|---|---|---:|---|---|---|"];for(const c of r){const l=new Date(c.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),o=[];c.wavelengthNm!==null&&o.push(`${c.wavelengthNm} nm`),c.tempC!==null&&o.push(`${c.tempC} °C`);const d=b=>b.replace(/\|/g,"\\|").replace(/\n/g," ");a.push(`| ${l} | ${d(c.sessionTag||"General")} | ${d(c.sampleLabel||"—")} | ${d(c.instrumentType)} | **${c.value} ${d(c.unit)}** | ${o.join(", ")||"—"} | ${c.source} | ${d(c.note||"—")} |`)}const i=C(r),m=[];for(const c of i)for(const l of c.statsByUnit)if(l.n>=2&&l.sd!==null){const o=l.rsdPercent!==null?` (${l.rsdPercent.toFixed(2)}% RSD)`:"";m.push(`- **${c.sessionTag} (${l.unit}, n=${l.n}):** ${_(l.mean)} ± ${_(l.sd)} ${l.unit}${o}`)}return m.length>0&&a.push("","**Replicate Summary:**",...m),a.join(`
`)}function N(){var n;const t=window.Capacitor;return((n=t==null?void 0:t.Plugins)==null?void 0:n.LabOcr)??null}function f(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function q(){return`lab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function L(t){if(!Number.isFinite(t))return"—";if(t===0)return"0";const n=Math.abs(t);return n>=1e5||n<.001?t.toExponential(3):Number(t.toPrecision(4)).toString()}const Z=["g","mg","µg","pH","mV","Abs","%T","nm","°C","K","mL","µL","L"];let y=null,e=null,A=null,w={readings:[]},T=null,s={cameraActive:!1,cameraError:null,ocrBusy:!1,rawOcrInput:"",candidates:[],value:"",unit:"g",instrumentType:"balance",sampleLabel:"",sessionTag:"",wavelengthNm:"",tempC:"",note:"",source:"manual",sessionFilter:"__all__"};function P(){T&&(T.getTracks().forEach(t=>t.stop()),T=null),s.cameraActive=!1}function F(t){w=t(w),e==null||e.saveModuleState(w)}function D(t,n="ocr"){s.value=String(t.value),s.unit=t.unit,s.instrumentType=t.instrumentType,t.wavelengthNm!==null&&(s.wavelengthNm=String(t.wavelengthNm)),t.tempC!==null&&(s.tempC=String(t.tempC)),s.source=n}function M(t,n){var a,i;s.rawOcrInput=t;const r=z(t);s.candidates=r.candidates,r.best?(D(r.best,n),(a=e==null?void 0:e.showToast)==null||a.call(e,`Extracted ${r.best.value} ${r.best.unit} — tap Log Reading to save`)):(i=e==null?void 0:e.showToast)==null||i.call(e,"No numeric instrument reading found — enter manually")}async function X(){var t;if(s.cameraError=null,!((t=navigator.mediaDevices)!=null&&t.getUserMedia)){s.cameraError="Live camera stream unavailable in this browser; use Capture Photo or Manual Entry.",h();return}try{T=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:!1}),s.cameraActive=!0,h();const n=y==null?void 0:y.querySelector("#ls-video");n&&T&&(n.srcObject=T,await n.play().catch(()=>{}))}catch(n){s.cameraError=n instanceof Error?n.message:"Camera permission denied.",s.cameraActive=!1,h()}}async function Y(){var d,b,v;const t=N(),n=y==null?void 0:y.querySelector("#ls-video");if(!n||!n.videoWidth||!n.videoHeight){(d=e==null?void 0:e.showToast)==null||d.call(e,"Start camera viewfinder first");return}const r=document.createElement("canvas"),a=Math.round(n.videoWidth*.12),i=Math.round(n.videoHeight*.28),m=Math.max(1,Math.round(n.videoWidth*.76)),c=Math.max(1,Math.round(n.videoHeight*.44));r.width=m,r.height=c;const l=r.getContext("2d");if(!l)return;l.drawImage(n,a,i,m,c,0,0,m,c);const o=r.toDataURL("image/jpeg",.9);if(!(t!=null&&t.recognizeBase64)){(b=e==null?void 0:e.showToast)==null||b.call(e,"Offline ML Kit OCR runs natively on Stoich Android APK. Enter or paste readout below on Web.");return}s.ocrBusy=!0,h();try{const u=await t.recognizeBase64({base64Image:o});M(u.rawText||"","ocr")}catch(u){(v=e==null?void 0:e.showToast)==null||v.call(e,u instanceof Error?u.message:"Offline OCR failed")}finally{s.ocrBusy=!1,h()}}async function J(){var n,r;const t=N();if(!(t!=null&&t.captureAndRecognize)){(n=e==null?void 0:e.showToast)==null||n.call(e,"Native ML Kit camera capture is available on the Android APK");return}s.ocrBusy=!0,h();try{const a=await t.captureAndRecognize();M(a.rawText||"","ocr")}catch(a){(r=e==null?void 0:e.showToast)==null||r.call(e,a instanceof Error?a.message:"Camera capture cancelled")}finally{s.ocrBusy=!1,h()}}async function S(t,n,r,a){var p,g,$,E,x;if(t.length===0){(p=e==null?void 0:e.showToast)==null||p.call(e,"No readings in current filter to export");return}const i=n==="csv"?V(t):W(t,`Lab Readings · ${a}`);if(r==="note"){e!=null&&e.appendToTodayLabNote?e.appendToTodayLabNote(i):(g=e==null?void 0:e.showToast)==null||g.call(e,"Lab Notes bridge unavailable");return}if(r==="copy"){try{await navigator.clipboard.writeText(i),($=e==null?void 0:e.showToast)==null||$.call(e,`Copied ${n.toUpperCase()} to clipboard`)}catch{(E=e==null?void 0:e.showToast)==null||E.call(e,"Clipboard unavailable — try File Export")}return}const m=new Date().toISOString().slice(0,10),l=`stoich-lab-${a.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,24)||"all"}-${m}.${n}`,o=n==="csv"?"text/csv":"text/markdown",d=N();if(d!=null&&d.shareTextFile)try{await d.shareTextFile({filename:l,mimeType:o,content:i});return}catch{}const b=new Blob([i],{type:o}),v=URL.createObjectURL(b),u=document.createElement("a");u.href=v,u.download=l,document.body.appendChild(u),u.click(),u.remove(),setTimeout(()=>URL.revokeObjectURL(v),1e3),(x=e==null?void 0:e.showToast)==null||x.call(e,`Saved ${l}`)}function h(){if(!y)return;const t=!!N(),n=(w.readings||[]).filter(l=>!l.deletedAt),a=C(n).map(l=>l.sessionTag),i=s.sessionFilter==="__all__"?n:n.filter(l=>((l.sessionTag||"").trim()||"General")===s.sessionFilter),m=C(i),c=s.sessionFilter==="__all__"?"All Sessions":s.sessionFilter;y.innerHTML=`
    <div id="lab-scan-root">
      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Instrument capture and 7-segment parser</h3>
            <p class="ls-sub">${t?"Bundled offline ML Kit OCR active. Align the display inside the green frame.":"Paste or type a display readout below. On-device camera OCR activates in the Android APK."}</p>
          </div>
          <span class="ls-meta ${t?"ls-meta--ok":""}">
            ${t?"ML Kit offline":"Web fallback"}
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
            <button type="button" class="ls-btn ${t?"ls-btn--primary":""}" data-action="start-cam">Open ROI viewfinder</button>
            ${t?`<button type="button" class="ls-btn" data-action="native-camera-ocr" ${s.ocrBusy?"disabled":""}>Capture photo</button>`:""}
          </div>
        `}

        ${s.cameraError?`<div class="ls-sub" style="color:var(--amber)">${f(s.cameraError)}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-raw-ocr">Raw display text</label>
          <div style="display:flex;gap:8px">
            <input id="ls-raw-ocr" name="rawOcrInput" class="ls-input" data-bind="rawOcrInput" value="${f(s.rawOcrInput)}" placeholder='TARE O.4281 g · pH 7.4l 24.8 °C · 0.384 Abs 540 nm' />
            <button type="button" class="ls-btn" data-action="parse-raw">Parse</button>
          </div>
        </div>

        ${s.candidates.length>0?`
          <div class="ls-chip-row">
            ${s.candidates.map((l,o)=>`<button type="button" class="ls-chip" data-action="pick-cand" data-idx="${o}">${l.value} ${f(l.unit)} (${Math.round(l.confidence*100)}%)</button>`).join("")}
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
            <input id="ls-value" name="value" class="ls-input" data-bind="value" value="${f(s.value)}" placeholder="0.4281" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-unit">Unit</label>
            <select id="ls-unit" name="unit" class="ls-select" data-bind="unit">
              ${Z.map(l=>`<option value="${f(l)}"${l===s.unit?" selected":""}>${f(l)}</option>`).join("")}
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
            <input id="ls-session-tag" name="sessionTag" class="ls-input ls-input--prose" data-bind="sessionTag" value="${f(s.sessionTag)}" placeholder="Titration #2" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-sample-label">Sample label</label>
            <input id="ls-sample-label" name="sampleLabel" class="ls-input ls-input--prose" data-bind="sampleLabel" value="${f(s.sampleLabel)}" placeholder="Trial 1 · Std 50 mM" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-wavelength">Wavelength (nm) and temp (°C)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input id="ls-wavelength" name="wavelengthNm" class="ls-input" data-bind="wavelengthNm" aria-label="Wavelength in nanometers" value="${f(s.wavelengthNm)}" placeholder="nm" />
              <input id="ls-temp" name="tempC" class="ls-input" data-bind="tempC" aria-label="Temperature in degrees Celsius" value="${f(s.tempC)}" placeholder="°C" />
            </div>
          </div>
        </div>

        ${a.length>0?`<div class="ls-chip-row">${a.slice(0,6).map(l=>`<button type="button" class="ls-chip" data-action="fill-session" data-val="${f(l)}">${f(l)}</button>`).join("")}</div>`:""}

        <div class="ls-field">
          <label class="ls-label" for="ls-note">Note (optional)</label>
          <input id="ls-note" name="note" class="ls-input ls-input--prose" data-bind="note" value="${f(s.note)}" placeholder="After 3rd recrystallization" />
        </div>

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="save-reading">Log reading</button>
          <button type="button" class="ls-btn" data-action="clear-form">Clear</button>
        </div>
      </section>

      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Session readings and replicate stats</h3>
            <p class="ls-sub">Grouped by experiment with n, mean ± SD, %RSD, PChem handoff, and Markdown or CSV export</p>
          </div>
          ${n.length>0?`<select id="ls-session-filter" name="sessionFilter" aria-label="Filter readings by session" class="ls-select ls-input--prose" data-bind="sessionFilter" style="width:auto;min-width:144px;height:32px;font-size:12px">
                  <option value="__all__"${s.sessionFilter==="__all__"?" selected":""}>All sessions (${n.length})</option>
                  ${a.map(l=>`<option value="${f(l)}"${s.sessionFilter===l?" selected":""}>${f(l)}</option>`).join("")}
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
                  <strong style="font-size:13px;font-weight:500">${f(l.sessionTag)}</strong>
                  <span class="ls-meta">${l.readings.length} reading${l.readings.length===1?"":"s"}</span>
                </div>
                <div class="ls-stat-strip">
                  ${l.statsByUnit.map(o=>{if(o.n>=2&&o.sd!==null){const d=o.rsdPercent!==null?` · ${o.rsdPercent.toFixed(2)}% RSD`:"";return`<span class="ls-stat-pill">n=${o.n} · ${L(o.mean)} ± ${L(o.sd)} ${f(o.unit)}${d}</span>`}return`<span class="ls-stat-pill">n=1 · ${L(o.mean)} ${f(o.unit)}</span>`}).join("")}
                </div>
                ${l.readings.map(o=>`
                  <div class="ls-reading-row">
                    <div>
                      <div class="ls-val">${o.value} ${f(o.unit)}</div>
                      <div class="ls-sub" style="font-size:11px">
                        ${f(o.sampleLabel||o.instrumentType)}
                        ${o.wavelengthNm!==null?` · ${o.wavelengthNm} nm`:""}
                        ${o.tempC!==null?` · ${o.tempC} °C`:""}
                        · ${new Date(o.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
                        · ${f(o.source)}
                      </div>
                      ${o.note?`<div class="ls-sub" style="font-size:11px;color:var(--text-muted)">${f(o.note)}</div>`:""}
                    </div>
                    <div class="ls-actions">
                      <button type="button" class="ls-btn ls-btn--sm" data-action="send-pchem" data-id="${f(o.id)}">Send to PChem →</button>
                      <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="del-reading" data-id="${f(o.id)}">×</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            `).join("")}`}
      </section>
    </div>
  `,Q(y,i,c)}function Q(t,n,r){t.querySelectorAll("[data-bind]").forEach(a=>{const i=a.tagName==="SELECT"?"change":"input";a.addEventListener(i,()=>{const m=a.dataset.bind;s[m]=a.value,m==="sessionFilter"&&h()})}),t.querySelectorAll("[data-action]").forEach(a=>{a.addEventListener("click",()=>{var m,c;const i=a.dataset.action;if(i==="start-cam")X();else if(i==="stop-cam")P(),h();else if(i==="scan-roi")Y();else if(i==="native-camera-ocr")J();else if(i==="parse-raw")M(s.rawOcrInput,"manual"),h();else if(i==="pick-cand"){const l=Number(a.dataset.idx),o=s.candidates[l];o&&(D(o,s.source),h())}else if(i==="fill-session")s.sessionTag=a.dataset.val||"",h();else if(i==="clear-form")s.value="",s.sampleLabel="",s.wavelengthNm="",s.tempC="",s.note="",s.source="manual",h();else if(i==="save-reading"){const l=Number(s.value.trim());if(!s.value.trim()||!Number.isFinite(l)){(m=e==null?void 0:e.showToast)==null||m.call(e,"Enter a valid numeric reading value");return}const o=Date.now(),d=s.wavelengthNm.trim()?Number(s.wavelengthNm.trim()):null,b=s.tempC.trim()?Number(s.tempC.trim()):null,v={id:q(),value:l,unit:s.unit||"g",instrumentType:s.instrumentType,sampleLabel:s.sampleLabel.trim(),sessionTag:s.sessionTag.trim()||"General",wavelengthNm:d!==null&&Number.isFinite(d)?d:null,tempC:b!==null&&Number.isFinite(b)?b:null,source:s.source,note:s.note.trim(),timestamp:o,updatedAt:o,deletedAt:null};F(u=>({readings:[v,...u.readings||[]].slice(0,500)})),s.value="",s.note="",s.source="manual",(c=e==null?void 0:e.showToast)==null||c.call(e,`Logged ${v.value} ${v.unit}`),h()}else if(i==="del-reading"){const l=a.dataset.id,o=Date.now();F(d=>({readings:(d.readings||[]).map(b=>b.id===l?{...b,deletedAt:o,updatedAt:o}:b)})),h()}else if(i==="send-pchem"){const l=a.dataset.id,o=(w.readings||[]).find(d=>d.id===l&&!d.deletedAt);o&&(e!=null&&e.openModuleWithPayload)&&e.openModuleWithPayload("pchem","",{value:o.value,unit:o.unit,sampleLabel:o.sampleLabel||o.sessionTag,instrumentType:o.instrumentType})}else i==="export-md-note"?S(n,"md","note",r):i==="export-md-copy"?S(n,"md","copy",r):i==="export-csv-copy"?S(n,"csv","copy",r):i==="export-csv-file"?S(n,"csv","file",r):i==="export-md-file"&&S(n,"md","file",r)})})}function I(t,n){var r,a;O(),y=t,e=n,w=((r=n.getModuleState)==null?void 0:r.call(n))||{readings:[]},A=((a=n.subscribe)==null?void 0:a.call(n,i=>{w=i||{readings:[]},h()}))??null,h()}function O(){P(),A&&(A(),A=null),y&&(y.innerHTML="",y=null),e=null}function U(t){h()}if(typeof window<"u"){const t=window;t.StoichModules=t.StoichModules||{},t.StoichModules["lab-scan"]={mount:I,unmount:O,setSubRoute:U}}return R.mount=I,R.setSubRoute=U,R.unmount=O,Object.defineProperty(R,Symbol.toStringTag,{value:"Module"}),R})({});
