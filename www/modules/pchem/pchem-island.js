var StoichPchemBundle=(function(F){"use strict";var Ue=Object.defineProperty;var Se=(F,q,O)=>q in F?Ue(F,q,{enumerable:!0,configurable:!0,writable:!0,value:O}):F[q]=O;var Q=(F,q,O)=>Se(F,typeof q!="symbol"?q+"":q,O);const O=Object.fromEntries([{z:1,symbol:"H",name:"Hydrogen",mass:1.008},{z:2,symbol:"He",name:"Helium",mass:4.0026},{z:3,symbol:"Li",name:"Lithium",mass:6.94},{z:4,symbol:"Be",name:"Beryllium",mass:9.0122},{z:5,symbol:"B",name:"Boron",mass:10.81},{z:6,symbol:"C",name:"Carbon",mass:12.011},{z:7,symbol:"N",name:"Nitrogen",mass:14.007},{z:8,symbol:"O",name:"Oxygen",mass:15.999},{z:9,symbol:"F",name:"Fluorine",mass:18.998},{z:10,symbol:"Ne",name:"Neon",mass:20.18},{z:11,symbol:"Na",name:"Sodium",mass:22.99},{z:12,symbol:"Mg",name:"Magnesium",mass:24.305},{z:13,symbol:"Al",name:"Aluminium",mass:26.982},{z:14,symbol:"Si",name:"Silicon",mass:28.085},{z:15,symbol:"P",name:"Phosphorus",mass:30.974},{z:16,symbol:"S",name:"Sulfur",mass:32.06},{z:17,symbol:"Cl",name:"Chlorine",mass:35.45},{z:18,symbol:"Ar",name:"Argon",mass:39.948},{z:19,symbol:"K",name:"Potassium",mass:39.098},{z:20,symbol:"Ca",name:"Calcium",mass:40.078},{z:21,symbol:"Sc",name:"Scandium",mass:44.956},{z:22,symbol:"Ti",name:"Titanium",mass:47.867},{z:23,symbol:"V",name:"Vanadium",mass:50.942},{z:24,symbol:"Cr",name:"Chromium",mass:51.996},{z:25,symbol:"Mn",name:"Manganese",mass:54.938},{z:26,symbol:"Fe",name:"Iron",mass:55.845},{z:27,symbol:"Co",name:"Cobalt",mass:58.933},{z:28,symbol:"Ni",name:"Nickel",mass:58.693},{z:29,symbol:"Cu",name:"Copper",mass:63.546},{z:30,symbol:"Zn",name:"Zinc",mass:65.38},{z:31,symbol:"Ga",name:"Gallium",mass:69.723},{z:32,symbol:"Ge",name:"Germanium",mass:72.63},{z:33,symbol:"As",name:"Arsenic",mass:74.922},{z:34,symbol:"Se",name:"Selenium",mass:78.971},{z:35,symbol:"Br",name:"Bromine",mass:79.904},{z:36,symbol:"Kr",name:"Krypton",mass:83.798},{z:37,symbol:"Rb",name:"Rubidium",mass:85.468},{z:38,symbol:"Sr",name:"Strontium",mass:87.62},{z:39,symbol:"Y",name:"Yttrium",mass:88.906},{z:40,symbol:"Zr",name:"Zirconium",mass:91.224},{z:41,symbol:"Nb",name:"Niobium",mass:92.906},{z:42,symbol:"Mo",name:"Molybdenum",mass:95.95},{z:43,symbol:"Tc",name:"Technetium",mass:98},{z:44,symbol:"Ru",name:"Ruthenium",mass:101.07},{z:45,symbol:"Rh",name:"Rhodium",mass:102.91},{z:46,symbol:"Pd",name:"Palladium",mass:106.42},{z:47,symbol:"Ag",name:"Silver",mass:107.87},{z:48,symbol:"Cd",name:"Cadmium",mass:112.41},{z:49,symbol:"In",name:"Indium",mass:114.82},{z:50,symbol:"Sn",name:"Tin",mass:118.71},{z:51,symbol:"Sb",name:"Antimony",mass:121.76},{z:52,symbol:"Te",name:"Tellurium",mass:127.6},{z:53,symbol:"I",name:"Iodine",mass:126.9},{z:54,symbol:"Xe",name:"Xenon",mass:131.29},{z:55,symbol:"Cs",name:"Cesium",mass:132.91},{z:56,symbol:"Ba",name:"Barium",mass:137.33},{z:57,symbol:"La",name:"Lanthanum",mass:138.91},{z:58,symbol:"Ce",name:"Cerium",mass:140.12},{z:59,symbol:"Pr",name:"Praseodymium",mass:140.91},{z:60,symbol:"Nd",name:"Neodymium",mass:144.24},{z:61,symbol:"Pm",name:"Promethium",mass:145},{z:62,symbol:"Sm",name:"Samarium",mass:150.36},{z:63,symbol:"Eu",name:"Europium",mass:151.96},{z:64,symbol:"Gd",name:"Gadolinium",mass:157.25},{z:65,symbol:"Tb",name:"Terbium",mass:158.93},{z:66,symbol:"Dy",name:"Dysprosium",mass:162.5},{z:67,symbol:"Ho",name:"Holmium",mass:164.93},{z:68,symbol:"Er",name:"Erbium",mass:167.26},{z:69,symbol:"Tm",name:"Thulium",mass:168.93},{z:70,symbol:"Yb",name:"Ytterbium",mass:173.05},{z:71,symbol:"Lu",name:"Lutetium",mass:174.97},{z:72,symbol:"Hf",name:"Hafnium",mass:178.49},{z:73,symbol:"Ta",name:"Tantalum",mass:180.95},{z:74,symbol:"W",name:"Tungsten",mass:183.84},{z:75,symbol:"Re",name:"Rhenium",mass:186.21},{z:76,symbol:"Os",name:"Osmium",mass:190.23},{z:77,symbol:"Ir",name:"Iridium",mass:192.22},{z:78,symbol:"Pt",name:"Platinum",mass:195.08},{z:79,symbol:"Au",name:"Gold",mass:196.97},{z:80,symbol:"Hg",name:"Mercury",mass:200.59},{z:81,symbol:"Tl",name:"Thallium",mass:204.38},{z:82,symbol:"Pb",name:"Lead",mass:207.2},{z:83,symbol:"Bi",name:"Bismuth",mass:208.98},{z:84,symbol:"Po",name:"Polonium",mass:209},{z:85,symbol:"At",name:"Astatine",mass:210},{z:86,symbol:"Rn",name:"Radon",mass:222},{z:87,symbol:"Fr",name:"Francium",mass:223},{z:88,symbol:"Ra",name:"Radium",mass:226},{z:89,symbol:"Ac",name:"Actinium",mass:227},{z:90,symbol:"Th",name:"Thorium",mass:232.04},{z:91,symbol:"Pa",name:"Protactinium",mass:231.04},{z:92,symbol:"U",name:"Uranium",mass:238.03},{z:93,symbol:"Np",name:"Neptunium",mass:237},{z:94,symbol:"Pu",name:"Plutonium",mass:244},{z:95,symbol:"Am",name:"Americium",mass:243},{z:96,symbol:"Cm",name:"Curium",mass:247},{z:97,symbol:"Bk",name:"Berkelium",mass:247},{z:98,symbol:"Cf",name:"Californium",mass:251},{z:99,symbol:"Es",name:"Einsteinium",mass:252},{z:100,symbol:"Fm",name:"Fermium",mass:257},{z:101,symbol:"Md",name:"Mendelevium",mass:258},{z:102,symbol:"No",name:"Nobelium",mass:259},{z:103,symbol:"Lr",name:"Lawrencium",mass:266},{z:104,symbol:"Rf",name:"Rutherfordium",mass:267},{z:105,symbol:"Db",name:"Dubnium",mass:268},{z:106,symbol:"Sg",name:"Seaborgium",mass:269},{z:107,symbol:"Bh",name:"Bohrium",mass:270},{z:108,symbol:"Hs",name:"Hassium",mass:277},{z:109,symbol:"Mt",name:"Meitnerium",mass:278},{z:110,symbol:"Ds",name:"Darmstadtium",mass:281},{z:111,symbol:"Rg",name:"Roentgenium",mass:282},{z:112,symbol:"Cn",name:"Copernicium",mass:285},{z:113,symbol:"Nh",name:"Nihonium",mass:286},{z:114,symbol:"Fl",name:"Flerovium",mass:289},{z:115,symbol:"Mc",name:"Moscovium",mass:290},{z:116,symbol:"Lv",name:"Livermorium",mass:293},{z:117,symbol:"Ts",name:"Tennessine",mass:294},{z:118,symbol:"Og",name:"Oganesson",mass:294}].map(e=>[e.symbol,e])),it={"(":")","[":"]","{":"}"},xt=new Set([")","]","}"]),It={"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9"};function Dt(e){let a=e.trim();return a=a.replace(/[₀-₉]/g,l=>It[l]??l),a=a.replace(/\^\{?[0-9]*[+-]\}?$/u,""),a=a.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]$/u,""),a=a.replace(/[+-]$/u,""),a.replace(/\s+/g,"")}function Wt(e){const a=[];let l=0,s=0;for(let n=0;n<e.length;n++){const i=e[n];if(i in it)s++;else if(xt.has(i))s=Math.max(0,s-1);else if(s===0){if(i==="·"||i==="•"||i==="*")a.push(e.slice(l,n)),l=n+1;else if(i==="."){const o=n>0?e[n-1]:"",u=n+1<e.length?e[n+1]:"";/[0-9]/.test(o)&&/[0-9]/.test(u)&&n>=2&&/[A-Za-z)\]}]/.test(e[n-2])&&o==="0"||(a.push(e.slice(l,n)),l=n+1)}}}return a.push(e.slice(l)),a}function ot(e,a,l){for(const[s,n]of Object.entries(a))e[s]=(e[s]??0)+n*l}function Jt(e){if(!e)throw new Error("Empty hydrate segment in chemical formula.");let a=0;const l=e.length;function s(d){const m=a;let y=!1;for(;a<l;){const h=e[a];if(h>="0"&&h<="9")a++;else if(h==="."&&!y)y=!0,a++;else break}if(a===m)return 1;const v=Number(e.slice(m,a));if(!Number.isFinite(v)||v<=0)throw new Error(`Invalid multiplier "${e.slice(m,a)}" in formula.`);return v}const n=e[0]>="0"&&e[0]<="9"?s():1;if(a>=l)throw new Error(`Missing chemical species after coefficient in "${e}".`);function i(d){const m={};for(;a<l;){const y=e[a];if(xt.has(y)){if(d===null)throw new Error(`Unmatched closing bracket "${y}" in "${e}".`);if(y!==d)throw new Error(`Mismatched bracket: expected "${d}" but found "${y}".`);return a++,m}if(y in it){const v=it[y];a++;const h=i(v);if(Object.keys(h).length===0)throw new Error(`Empty bracket group "${y}${v}" in "${e}".`);const p=s();ot(m,h,p);continue}if(y>="A"&&y<="Z"){let v=y;if(a++,a<l&&e[a]>="a"&&e[a]<="z"&&(v+=e[a],a++),!O[v])throw new Error(`Unknown chemical element symbol "${v}".`);const h=s();m[v]=(m[v]??0)+h;continue}throw new Error(`Unexpected character "${y}" at position ${a+1} in "${e}".`)}if(d!==null)throw new Error(`Missing closing bracket "${d}" in "${e}".`);return m}const o=i(null),u={};return ot(u,o,n),u}function D(e){const a=String(e??"").trim();if(!a)throw new Error("Enter a chemical formula (e.g., CuSO4·5H2O or [Co(NH3)6]Cl3).");const l=Dt(a);if(!l)throw new Error("Invalid chemical formula.");const s=Wt(l),n={};for(const d of s){const m=Jt(d);ot(n,m,1)}const i=Object.keys(n);if(i.length===0)throw new Error("No elements found in chemical formula.");let o=0;for(const d of i)o+=O[d].mass*n[d];const u=i.map(d=>{const m=O[d],y=n[d],v=m.mass*y,h=o>0?v/o*100:0;return{symbol:d,name:m.name,count:y,massContribution:v,massPercent:h}});return{input:a,normalized:l,counts:n,molarMass:o,breakdown:u}}function tt(e){return e<0n?-e:e}function rt(e,a){let l=tt(e),s=tt(a);for(;s!==0n;){const n=l%s;l=s,s=n}return l===0n?1n:l}function Bt(e,a){return e===0n||a===0n?0n:tt(e/rt(e,a)*a)}const A=class A{constructor(a,l=1n){Q(this,"num");Q(this,"den");if(l===0n)throw new Error("Division by zero in rational solver.");if(a===0n){this.num=0n,this.den=1n;return}const s=l<0n?-1n:1n,n=rt(a,l);this.num=s*a/n,this.den=tt(l)/n}isZero(){return this.num===0n}neg(){return new A(-this.num,this.den)}add(a){return new A(this.num*a.den+a.num*this.den,this.den*a.den)}sub(a){return new A(this.num*a.den-a.num*this.den,this.den*a.den)}mul(a){return new A(this.num*a.num,this.den*a.den)}div(a){if(a.isZero())throw new Error("Division by zero in rational solver.");return new A(this.num*a.den,this.den*a.num)}};Q(A,"ZERO",new A(0n,1n)),Q(A,"ONE",new A(1n,1n));let B=A;function kt(e){const a=e.trim(),l=a.match(/^\d+\s*(.+)$/);return l?l[1].trim():a}function Tt(e){const a=[];let l=0,s=0;for(let i=0;i<e.length;i++){const o=e[i];if(o==="("||o==="["||o==="{")s++;else if(o===")"||o==="]"||o==="}")s=Math.max(0,s-1);else if(o==="+"&&s===0){const u=e.slice(l,i).trim(),d=e.slice(i+1).trim();if(u.length>0&&d.length>0&&!u.endsWith("^")){const m=e[i+1];if(m===" "||m==="	"||/[A-Za-z0-9(\[{]/.test(m)){if(d.startsWith("+"))continue;a.push(u),l=i+1}}}}const n=e.slice(l).trim();return n&&a.push(n),a}function Mt(e){const a=String(e??"").trim();if(!a)throw new Error("Enter a reaction (e.g., Fe2O3 + CO -> Fe + CO2).");const l=a.match(/\s*(?:->|=>|→|⇌|=)\s*/);if(!l||l.index===void 0)throw new Error("Equation must include a reaction arrow (->, =>, →, or =).");const s=a.slice(0,l.index).trim(),n=a.slice(l.index+l[0].length).trim();if(!s||!n)throw new Error("Both reactants and products are required.");const i=Tt(s).map(kt),o=Tt(n).map(kt);if(i.length===0||o.length===0)throw new Error("Provide at least one reactant and one product.");const u=i.map(g=>D(g)),d=o.map(g=>D(g)),m=new Set,y=new Set;u.forEach(g=>Object.keys(g.counts).forEach(E=>m.add(E))),d.forEach(g=>Object.keys(g.counts).forEach(E=>y.add(E)));for(const g of m)if(!y.has(g))throw new Error(`Element "${g}" appears in reactants but is missing from products.`);for(const g of y)if(!m.has(g))throw new Error(`Element "${g}" appears in products but is missing from reactants.`);const v=Array.from(m).sort(),h=u.length,p=h+d.length,$=[...u,...d],b=v.map(g=>$.map((E,X)=>{const U=E.counts[g]??0,P=BigInt(Math.round(U*1e4)),I=new B(P,10000n);return X<h?I:I.neg()})),c=b.length,x=p,w=[];let C=0;for(let g=0;g<x&&C<c;g++){let E=-1;for(let U=C;U<c;U++)if(!b[U][g].isZero()){E=U;break}if(E===-1)continue;if(E!==C){const U=b[C];b[C]=b[E],b[E]=U}const X=b[C][g];for(let U=g;U<x;U++)b[C][U]=b[C][U].div(X);for(let U=0;U<c;U++)if(U!==C&&!b[U][g].isZero()){const P=b[U][g];for(let I=g;I<x;I++)b[U][I]=b[U][I].sub(P.mul(b[C][I]))}w.push(g),C++}const H=new Set(w),z=[];for(let g=0;g<x;g++)H.has(g)||z.push(g);if(z.length===0)throw new Error("This reaction has no non-trivial balanced solution.");if(z.length>1)throw new Error("Equation has multiple independent solutions (underdetermined system). Split into individual reactions.");const N=z[0],K=Array.from({length:x},()=>B.ZERO);K[N]=B.ONE;for(let g=0;g<w.length;g++){const E=w[g];K[E]=b[g][N].neg()}let ht=1n;for(const g of K)ht=Bt(ht,g.den);let _=K.map(g=>g.num*ht/g.den);if(_[0]<0n&&(_=_.map(g=>-g)),_.some(g=>g<=0n))throw new Error("Cannot balance with strictly positive stoichiometric coefficients. Check reactants and products.");let gt=_[0];for(let g=1;g<_.length;g++)gt=rt(gt,_[g]);const Gt=_.map(g=>Number(g/gt)),$t=i.map((g,E)=>({formula:g,coefficient:Gt[E],parsed:u[E]})),yt=o.map((g,E)=>({formula:g,coefficient:Gt[h+E],parsed:d[E]}));for(const g of v){const E=$t.reduce((U,P)=>U+P.coefficient*(P.parsed.counts[g]??0),0),X=yt.reduce((U,P)=>U+P.coefficient*(P.parsed.counts[g]??0),0);if(Math.abs(E-X)>1e-6)throw new Error(`Conservation check failed for element "${g}".`)}const _t=g=>g.map(E=>E.coefficient===1?E.formula:`${E.coefficient} ${E.formula}`).join(" + ");return{reactants:$t,products:yt,formatted:`${_t($t)} → ${_t(yt)}`}}function Vt(e,a,l){if(!Number.isFinite(e)||e<0)throw new Error("Amount must be a non-negative number.");if(a==="mol")return e;if(a==="mmol")return e*.001;if(l<=0)throw new Error("Invalid molar mass.");return a==="g"?e/l:a==="mg"?e*.001/l:a==="kg"?e*1e3/l:e/l}function jt(e,a,l){return a==="g"?e:a==="mg"?e*.001:a==="kg"?e*1e3:a==="mol"?e*l:e*.001*l}function Yt(e,a,l,s){if(l<0||l>=e.products.length)throw new Error("Invalid target product selection.");const n=e.reactants.map(($,b)=>{const c=a[b];if(!c||!Number.isFinite(c.amount)||c.amount<=0)return null;const x=Vt(c.amount,c.unit,$.parsed.molarMass);return{idx:b,moles:x,equivalents:x/$.coefficient}}),i=n.filter($=>$!==null);if(i.length===0)throw new Error("Enter a positive mass or mole amount for at least one reactant.");i.sort(($,b)=>$.equivalents-b.equivalents);const o=i[0],u=o.equivalents,d=e.reactants.map(($,b)=>{const c=n[b],x=c?c.moles:0,w=c?c.equivalents:0,C=b===o.idx,H=u*$.coefficient,z=c?Math.max(0,x-H):0,N=z*$.parsed.molarMass;return{formula:$.formula,coefficient:$.coefficient,molarMass:$.parsed.molarMass,molesProvided:x,reactionEquivalents:w,isLimiting:C,excessMoles:z,excessGrams:N}}),m=e.products[l],y=u*m.coefficient,v=y*m.parsed.molarMass;let h=null,p=null;return s&&Number.isFinite(s.amount)&&s.amount>=0&&(h=jt(s.amount,s.unit,m.parsed.molarMass),p=v>0?h/v*100:null),{limitingIndex:o.idx,limitingFormula:e.reactants[o.idx].formula,reactionExtentMol:u,reactantSummaries:d,targetProduct:{formula:m.formula,coefficient:m.coefficient,molarMass:m.parsed.molarMass,theoreticalYieldMol:y,theoreticalYieldGrams:v,actualYieldGrams:h,percentYield:p}}}const wt={ug:1e-6,mg:.001,g:1,kg:1e3},Et={uL:1e-6,mL:.001,L:1},Ct={uM:1e-6,mM:.001,M:1};function Zt(e,a){return e*wt[a]}function Xt(e,a){return e/wt[a]}function ct(e,a){return e*Et[a]}function dt(e,a){return e/Et[a]}function V(e,a){return e*Ct[a]}function j(e,a){return e/Ct[a]}function Qt(e){const a=[];if(e.c1===null&&a.push("c1"),e.v1===null&&a.push("v1"),e.c2===null&&a.push("c2"),e.v2===null&&a.push("v2"),a.length!==1)throw new Error("Leave exactly one field blank to solve C1V1 = C2V2.");const l=(d,m)=>{if(d!==null&&(!Number.isFinite(d)||d<=0))throw new Error(`${m} must be a positive number.`)};l(e.c1,"C1"),l(e.v1,"V1"),l(e.c2,"C2"),l(e.v2,"V2");const s=a[0];let n=e.c1!==null?V(e.c1,e.c1Unit):0,i=e.v1!==null?ct(e.v1,e.v1Unit):0,o=e.c2!==null?V(e.c2,e.c2Unit):0,u=e.v2!==null?ct(e.v2,e.v2Unit):0;return s==="c1"?n=o*u/i:s==="v1"?i=o*u/n:s==="c2"?o=n*i/u:u=n*i/o,{solvedField:s,c1:j(n,e.c1Unit),v1:dt(i,e.v1Unit),c2:j(o,e.c2Unit),v2:dt(u,e.v2Unit),c1M:n,v1L:i,c2M:o,v2L:u,dilutionFactor:o>0?n/o:0,solventToAddL:Math.max(0,u-i)}}function te(e){const a=[];if(e.mass===null&&a.push("mass"),e.molarMass===null&&a.push("molarMass"),e.volume===null&&a.push("volume"),e.molarity===null&&a.push("molarity"),a.length!==1)throw new Error("Leave exactly one field blank among Mass, Molar Mass, Volume, and Molarity.");for(const[v,h]of[[e.mass,"Mass"],[e.molarMass,"Molar mass"],[e.volume,"Volume"],[e.molarity,"Molarity"]])if(v!==null&&(!Number.isFinite(v)||v<=0))throw new Error(`${h} must be a positive number.`);const l=a[0];let s=e.mass!==null?Zt(e.mass,e.massUnit):0,n=e.molarMass??0,i=e.volume!==null?ct(e.volume,e.volumeUnit):0,o=e.molarity!==null?V(e.molarity,e.molarityUnit):0;l==="mass"?s=o*i*n:l==="molarMass"?n=s/(o*i):l==="volume"?i=s/(n*o):o=s/(n*i);const u=s/n,d=s*1e3/i,m=d*1e3,y=e.solventMassKg!==null&&e.solventMassKg!==void 0&&Number.isFinite(e.solventMassKg)&&e.solventMassKg>0?u/e.solventMassKg:null;return{solvedField:l,mass:Xt(s,e.massUnit),massG:s,molarMass:n,volume:dt(i,e.volumeUnit),volumeL:i,molarity:j(o,e.molarityUnit),molarityM:o,moles:u,ppmMgPerL:d,ppbUgPerL:m,molalityMolPerKg:y}}function ee(e){const a=[];if(e.pH===null&&a.push("pH"),e.pKa===null&&a.push("pKa"),e.baseConc===null&&a.push("baseConc"),e.acidConc===null&&a.push("acidConc"),a.length!==1)throw new Error("Leave exactly one field blank among pH, pKa, [A⁻], and [HA].");if(e.baseConc!==null&&(!Number.isFinite(e.baseConc)||e.baseConc<=0))throw new Error("Conjugate base [A⁻] must be positive.");if(e.acidConc!==null&&(!Number.isFinite(e.acidConc)||e.acidConc<=0))throw new Error("Weak acid [HA] must be positive.");if(e.pH!==null&&!Number.isFinite(e.pH))throw new Error("pH must be a valid number.");if(e.pKa!==null&&!Number.isFinite(e.pKa))throw new Error("pKa must be a valid number.");const l=a[0];let s=e.pH??0,n=e.pKa??0,i=e.baseConc!==null?V(e.baseConc,e.baseUnit):0,o=e.acidConc!==null?V(e.acidConc,e.acidUnit):0;l==="pH"?s=n+Math.log10(i/o):l==="pKa"?n=s-Math.log10(i/o):l==="baseConc"?i=o*Math.pow(10,s-n):o=i/Math.pow(10,s-n);const u=i/o,d=i+o,m=[];return(u<.1||u>10)&&m.push(`[A⁻]/[HA] ratio (${u.toPrecision(3)}) is outside the 0.1–10 (pKa ± 1) buffer capacity window; Henderson-Hasselbalch loses accuracy.`),d<1e-4&&m.push(`Total buffer concentration (${(d*1e6).toFixed(1)} µM) is very dilute (< 10⁻⁴ M); water auto-ionization affects true pH.`),{solvedField:l,pH:s,pKa:n,baseConc:j(i,e.baseUnit),acidConc:j(o,e.acidUnit),baseM:i,acidM:o,ratio:u,totalBufferM:d,warnings:m}}const W=8.314462618;function et(e,a){return a==="C"?e+273.15:e}function Ut(e,a){return a==="C"?e-273.15:e}function ut(e,a){return a==="kJ/mol"?e*1e3:e}function mt(e,a){return a==="kJ/mol"?e/1e3:e}function ae(e,a){return a==="kJ/(mol·K)"?e*1e3:e}function le(e,a){return a==="kJ/(mol·K)"?e/1e3:e}function ne(e){const a=[];if(e.dG===null&&a.push("dG"),e.dH===null&&a.push("dH"),e.T===null&&a.push("T"),e.dS===null&&a.push("dS"),a.length!==1)throw new Error("Leave exactly one field blank among ΔG, ΔH, T, and ΔS.");const l=a[0];let s=e.dG!==null?ut(e.dG,e.dGUnit):0,n=e.dH!==null?ut(e.dH,e.dHUnit):0,i=e.T!==null?et(e.T,e.TUnit):0,o=e.dS!==null?ae(e.dS,e.dSUnit):0;if(e.T!==null&&i<=0)throw new Error("Temperature must be above absolute zero (> 0 K).");if(l==="dG")s=n-i*o;else if(l==="dH")n=s+i*o;else if(l==="dS")o=(n-s)/i;else{if(Math.abs(o)<1e-12)throw new Error("Cannot solve for T when ΔS = 0.");if(i=(n-s)/o,i<=0)throw new Error(`Solved temperature (${i.toFixed(2)} K) is non-physical (≤ 0 K).`)}let u,d=null;return n<0&&o>0?u="Spontaneous at all temperatures (exothermic & entropy-increasing).":n>0&&o<0?u="Non-spontaneous at all temperatures (endothermic & entropy-decreasing).":n<0&&o<0?(d=n/o,u=`Spontaneous at low T (below ${d.toFixed(1)} K / ${(d-273.15).toFixed(1)} °C).`):n>0&&o>0?(d=n/o,u=`Spontaneous at high T (above ${d.toFixed(1)} K / ${(d-273.15).toFixed(1)} °C).`):u=s<0?"Spontaneous (ΔG < 0).":s>0?"Non-spontaneous (ΔG > 0).":"At equilibrium (ΔG = 0).",{solvedField:l,dG:mt(s,e.dGUnit),dH:mt(n,e.dHUnit),T:Ut(i,e.TUnit),dS:le(o,e.dSUnit),dGJ:s,dHJ:n,TK:i,dSJ:o,spontaneous:s<0,quadrantNote:u,crossoverTK:d,crossoverTC:d!==null?d-273.15:null}}function se(e){const a=[];if(e.dG0===null&&a.push("dG0"),e.T===null&&a.push("T"),e.K===null&&a.push("K"),a.length!==1)throw new Error("Leave exactly one field blank among ΔG°, T, and K.");const l=a[0];let s=e.dG0!==null?ut(e.dG0,e.dG0Unit):0,n=e.T!==null?et(e.T,e.TUnit):0,i=e.K??0;if(e.T!==null&&n<=0)throw new Error("Temperature must be above 0 K.");if(e.K!==null&&(!Number.isFinite(i)||i<=0))throw new Error("Equilibrium constant K must be positive.");if(l==="dG0")s=-W*n*Math.log(i);else if(l==="K"){const d=-s/(W*n);i=Math.exp(d)}else{const d=Math.log(i);if(Math.abs(d)<1e-12)throw new Error("Cannot solve for T when K = 1 (ln K = 0).");if(n=-s/(W*d),n<=0)throw new Error("Solved temperature is non-physical (≤ 0 K).")}const o=-s/(W*n*Math.LN10),u=i>1.001?"Product-favored (K > 1, ΔG° < 0)":i<.999?"Reactant-favored (K < 1, ΔG° > 0)":"Balanced equilibrium (K ≈ 1, ΔG° ≈ 0)";return{solvedField:l,dG0:mt(s,e.dG0Unit),dG0J:s,T:Ut(n,e.TUnit),TK:n,K:i,log10K:o,favorability:u}}function ie(e,a){return e===0?`M·${a}⁻¹`:e===1?`${a}⁻¹`:`M⁻¹·${a}⁻¹`}function oe(e){const a=[];if(e.a0===null&&a.push("a0"),e.at===null&&a.push("at"),e.k===null&&a.push("k"),e.t===null&&a.push("t"),a.length!==1)throw new Error("Leave exactly one field blank among [A]₀, [A]_t, k, and t.");const l=a[0];let s=e.a0??0,n=e.at??0,i=e.k??0,o=e.t??0;if(e.a0!==null&&s<=0)throw new Error("[A]₀ must be positive.");if(e.k!==null&&i<=0)throw new Error("Rate constant k must be positive.");if(e.t!==null&&o<0)throw new Error("Time t cannot be negative.");if(e.at!==null&&n<0)throw new Error("[A]_t cannot be negative.");if(e.order===0)if(l==="at")n=Math.max(0,s-i*o);else if(l==="a0")s=n+i*o;else if(l==="k"){if(o<=0)throw new Error("Time t must be > 0 to solve for k.");if(n>=s)throw new Error("[A]_t must be less than [A]₀ for decay.");i=(s-n)/o}else{if(n>s)throw new Error("[A]_t cannot exceed [A]₀.");o=(s-n)/i}else if(e.order===1){if(e.at!==null&&n<=0)throw new Error("[A]_t must be > 0 for 1st-order kinetics.");if(l==="at")n=s*Math.exp(-i*o);else if(l==="a0")s=n*Math.exp(i*o);else if(l==="k"){if(o<=0)throw new Error("Time t must be > 0 to solve for k.");if(n>=s)throw new Error("[A]_t must be less than [A]₀.");i=Math.log(s/n)/o}else{if(n>s)throw new Error("[A]_t cannot exceed [A]₀.");o=Math.log(s/n)/i}}else{if(e.at!==null&&n<=0)throw new Error("[A]_t must be > 0 for 2nd-order kinetics.");if(l==="at")n=1/(1/s+i*o);else if(l==="a0"){const v=1/n-i*o;if(v<=0)throw new Error("No positive [A]₀ satisfies 1/[A]₀ = 1/[A]_t − kt.");s=1/v}else if(l==="k"){if(o<=0)throw new Error("Time t must be > 0 to solve for k.");if(n>=s)throw new Error("[A]_t must be less than [A]₀.");i=(1/n-1/s)/o}else{if(n>s)throw new Error("[A]_t cannot exceed [A]₀.");o=(1/n-1/s)/i}}const u=e.order===0?s/(2*i):e.order===1?Math.LN2/i:1/(i*s),d=Math.max(o*1.25,u*3,1e-6),m=40,y=[];for(let v=0;v<=m;v++){const h=d*v/m;let p;e.order===0?p=Math.max(0,s-i*h):e.order===1?p=s*Math.exp(-i*h):p=1/(1/s+i*h),y.push({t:h,conc:p})}return{solvedField:l,order:e.order,a0:s,at:n,k:i,kUnitLabel:ie(e.order,e.timeUnit),t:o,timeUnit:e.timeUnit,halfLife:u,percentRemaining:s>0?n/s*100:0,curvePoints:y}}function re(e){if(e.T1===null||e.T2===null)throw new Error("Both T1 and T2 are required for two-point Arrhenius.");const a=et(e.T1,e.T1Unit),l=et(e.T2,e.T2Unit);if(a<=0||l<=0)throw new Error("Temperatures must be above 0 K.");if(Math.abs(a-l)<1e-9)throw new Error("T1 and T2 must be distinct temperatures.");const s=[];if(e.EaKJ===null&&s.push("EaKJ"),e.k2===null&&s.push("k2"),e.k1===null&&s.push("k1"),s.length!==1)throw new Error("Leave exactly one field blank among k1, k2, and Ea.");const n=s[0];let i=e.k1??0,o=e.k2??0,u=e.EaKJ!==null?e.EaKJ*1e3:0;if(e.k1!==null&&i<=0)throw new Error("k1 must be positive.");if(e.k2!==null&&o<=0)throw new Error("k2 must be positive.");const d=1/a-1/l;return n==="EaKJ"?u=W*Math.log(o/i)/d:n==="k2"?o=i*Math.exp(u/W*d):i=o/Math.exp(u/W*d),{solvedField:n,k1:i,T1K:a,k2:o,T2K:l,EaKJ:u/1e3,EaJ:u,rateRatio:i>0?o/i:0}}const ce=[{id:"phosphate_1",label:"Phosphate (pKa1)",acidFormula:"H3PO4",baseFormula:"H2PO4⁻",pKa:2.15,usefulRange:"1.2–3.1"},{id:"citrate_1",label:"Citrate (pKa1)",acidFormula:"H3Cit",baseFormula:"H2Cit⁻",pKa:3.13,usefulRange:"2.1–4.1"},{id:"formate",label:"Formate",acidFormula:"HCOOH",baseFormula:"HCOO⁻",pKa:3.75,usefulRange:"2.8–4.8"},{id:"acetate",label:"Acetate",acidFormula:"CH3COOH",baseFormula:"CH3COO⁻",pKa:4.76,usefulRange:"3.8–5.8"},{id:"citrate_2",label:"Citrate (pKa2)",acidFormula:"H2Cit⁻",baseFormula:"HCit²⁻",pKa:4.76,usefulRange:"3.8–5.8"},{id:"mes",label:"MES",acidFormula:"MES-H",baseFormula:"MES⁻",pKa:6.15,usefulRange:"5.5–6.7"},{id:"carbonate_1",label:"Bicarbonate (pKa1)",acidFormula:"H2CO3",baseFormula:"HCO3⁻",pKa:6.35,usefulRange:"5.4–7.4"},{id:"citrate_3",label:"Citrate (pKa3)",acidFormula:"HCit²⁻",baseFormula:"Cit³⁻",pKa:6.4,usefulRange:"5.4–7.4"},{id:"phosphate_2",label:"Phosphate (pKa2)",acidFormula:"H2PO4⁻",baseFormula:"HPO4²⁻",pKa:7.2,usefulRange:"6.2–8.2"},{id:"mops",label:"MOPS",acidFormula:"MOPS-H",baseFormula:"MOPS⁻",pKa:7.2,usefulRange:"6.5–7.9"},{id:"hepes",label:"HEPES",acidFormula:"HEPES-H",baseFormula:"HEPES⁻",pKa:7.55,usefulRange:"6.8–8.2"},{id:"tris",label:"Tris",acidFormula:"Tris-H⁺",baseFormula:"Tris",pKa:8.07,usefulRange:"7.1–9.1"},{id:"borate",label:"Borate",acidFormula:"H3BO3",baseFormula:"B(OH)4⁻",pKa:9.24,usefulRange:"8.2–10.2"},{id:"ammonium",label:"Ammonium",acidFormula:"NH4⁺",baseFormula:"NH3",pKa:9.25,usefulRange:"8.3–10.3"},{id:"carbonate_2",label:"Carbonate (pKa2)",acidFormula:"HCO3⁻",baseFormula:"CO3²⁻",pKa:10.33,usefulRange:"9.3–11.3"},{id:"phosphate_3",label:"Phosphate (pKa3)",acidFormula:"HPO4²⁻",baseFormula:"PO4³⁻",pKa:12.35,usefulRange:"11.4–13.4"}];function de(e=25){const l=Math.min(60,Math.max(0,e))+273.15;return 4470.99/l-6.0875+.01706*l}function ue(e){const a=e.concM;if(!Number.isFinite(a)||a<=0)throw new Error("Concentration must be a positive number (M).");const l=e.tempC!==null&&e.tempC!==void 0&&Number.isFinite(e.tempC)?e.tempC:25,s=de(l),n=Math.pow(10,-s);let i=0,o=0,u=100,d=null;{if(e.pKa===null||e.pKa===void 0||!Number.isFinite(e.pKa))throw new Error("Enter pKa for weak acid calculation.");const v=Math.pow(10,-e.pKa),h=(-v+Math.sqrt(v*v+4*v*a))/2;i=Math.max(h,Math.sqrt(n)*(h<1e-9?1:0)),o=n/i,u=Math.min(100,h/a*100),u>5&&(d=`5% approximation invalid (${u.toFixed(1)}% ionized) — exact quadratic used.`)}const m=-Math.log10(Math.max(i,1e-18)),y=-Math.log10(Math.max(o,1e-18));return{mode:e.mode,pH:m,pOH:y,pKw:s,hConcM:i,ohConcM:o,percentIonized:u,usedApproximationWarning:d}}function me(e){const a=e.filter(b=>Number.isFinite(b.volumeMl)&&b.volumeMl>=0&&Number.isFinite(b.pH)).sort((b,c)=>b.volumeMl-c.volumeMl),l=new Map;for(const b of a){const c=l.get(b.volumeMl)??[];c.push(b.pH),l.set(b.volumeMl,c)}const s=Array.from(l.entries()).map(([b,c])=>({volumeMl:b,pH:c.reduce((x,w)=>x+w,0)/c.length}));if(s.length<2)throw new Error("Provide at least 2 distinct (mL, pH) titration points.");const n=[];let i=-1,o=0;for(let b=0;b<s.length-1;b++){const c=s[b],x=s[b+1],w=x.volumeMl-c.volumeMl;if(w<=1e-9)continue;const C=(x.pH-c.pH)/w;n.push({midVolMl:(c.volumeMl+x.volumeMl)/2,dPhDv:C}),Math.abs(C)>i&&(i=Math.abs(C),o=n.length-1)}const u=n[o],d=u.midVolMl,m=s[o],y=s[o+1]??m,v=(m.pH+y.pH)/2,h=d/2;let p=null;if(h>=s[0].volumeMl&&h<=s[s.length-1].volumeMl)for(let b=0;b<s.length-1;b++){const c=s[b],x=s[b+1];if(h>=c.volumeMl&&h<=x.volumeMl){const w=(h-c.volumeMl)/Math.max(1e-9,x.volumeMl-c.volumeMl);p=c.pH+w*(x.pH-c.pH);break}}const $=s.length<4?"Only a few points provided — add readings closer to the steep jump for sharper V_eq accuracy.":null;return{points:s,derivatives:n,equivalenceVolMl:d,equivalencePH:v,maxSlope:u.dPhDv,halfEquivalenceVolMl:h,estimatedPka:p,warning:$}}function pe(e,a=null){const l=e.filter(c=>Number.isFinite(c.conc)&&c.conc>=0&&Number.isFinite(c.abs));if(l.length<2)throw new Error("Provide at least 2 (concentration, Abs) calibration standards.");const s=l.length,n=l.reduce((c,x)=>c+x.conc,0)/s,i=l.reduce((c,x)=>c+x.abs,0)/s;let o=0,u=0,d=0;for(const c of l){const x=c.conc-n,w=c.abs-i;o+=x*x,u+=x*w,d+=w*w}if(o<=1e-18)throw new Error("Calibration standards must span at least 2 distinct concentrations.");const m=u/o,y=i-m*n;let v=0;for(const c of l){const x=c.abs-(m*c.conc+y);v+=x*x}const h=d>1e-18?Math.max(0,1-v/d):1;let p=null,$=!1;if(a!==null&&Number.isFinite(a)&&Math.abs(m)>1e-12){p=(a-y)/m;const c=Math.min(...l.map(w=>w.abs)),x=Math.max(...l.map(w=>w.abs));$=a<c||a>x}const b=[];return h<.99&&b.push(`Linearity R² = ${h.toFixed(4)} (< 0.99) — check dilutions or stray light.`),$&&b.push("Unknown absorbance lies outside the calibration standard range (extrapolated)."),{standards:l,slope:m,intercept:y,rSquared:h,unknownAbs:a,solvedUnknownConc:p,extrapolated:$,warning:b.length>0?b.join(" "):null}}function St(e){const a=[];for(const l of String(e??"").split(/\r?\n/)){const s=l.trim();if(!s)continue;const n=s.match(/^([+-]?\d+(?:\.\d+)?)\s*(?:[a-zA-Zµ°]+)?\s*(?:[,;:\t]|->|→|\s+)\s*(?:pH|Abs|AU|OD)?\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)/i);if(n){const i=Number(n[1]),o=Number(n[2]);Number.isFinite(i)&&Number.isFinite(o)&&a.push({x:i,y:o})}}return a}function be(e){var C;const m=((C=e.curvePoints[e.curvePoints.length-1])==null?void 0:C.t)||1,y=Math.max(e.a0,1e-9),v=H=>42+Math.min(H,m)/m*284,h=H=>14+(1-Math.max(0,Math.min(H,y))/y)*122,p=e.curvePoints.map((H,z)=>`${z===0?"M":"L"}${v(H.t).toFixed(1)},${h(H.conc).toFixed(1)}`).join(" "),$=v(e.halfLife),b=h(e.a0/2),c=v(e.t),x=h(e.at),w=H=>H>=100||H>0&&H<.01?H.toExponential(1):Number(H.toPrecision(3)).toString();return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 164" width="100%" style="display:block;max-height:190px" role="img" aria-label="Order ${e.order} reaction decay curve">
        <!-- Axes -->
        <line x1="42" y1="14" x2="42" y2="136" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="42" y1="136" x2="326" y2="136" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <!-- Half-life guides -->
        ${e.halfLife<=m?`
          <line x1="42" y1="${b.toFixed(1)}" x2="${$.toFixed(1)}" y2="${b.toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${$.toFixed(1)}" y1="${b.toFixed(1)}" x2="${$.toFixed(1)}" y2="136" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${$.toFixed(1)}" cy="${b.toFixed(1)}" r="3.2" fill="#D99B38" />
          <text x="${Math.min($+5,276).toFixed(1)}" y="${Math.max(b-5,14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">t½=${w(e.halfLife)}${e.timeUnit}</text>
        `:""}
        <!-- Decay curve -->
        <path d="${p}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Solved point -->
        <circle cx="${c.toFixed(1)}" cy="${x.toFixed(1)}" r="4" fill="#EDEFF3" stroke="#121417" stroke-width="1.4" />
        <!-- Axis Labels -->
        <text x="37" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${w(y)}</text>
        <text x="37" y="136" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="42" y="156" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0 ${e.timeUnit}</text>
        <text x="326" y="156" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${w(m)} ${e.timeUnit}</text>
        <text x="184" y="156" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Time (${e.timeUnit}) · [A] (M)</text>
      </svg>
    </div>
  `}function fe(e){const m=Math.min(...e.points.map(c=>c.volumeMl)),y=Math.max(...e.points.map(c=>c.volumeMl),m+1),v=c=>38+(c-m)/Math.max(1e-9,y-m)*288,h=c=>14+(1-Math.max(0,Math.min(14,c))/14)*130,p=e.points.map((c,x)=>`${x===0?"M":"L"}${v(c.volumeMl).toFixed(1)},${h(c.pH).toFixed(1)}`).join(" "),$=v(e.equivalenceVolMl),b=h(e.equivalencePH);return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 172" width="100%" style="display:block;max-height:196px" role="img" aria-label="Titration curve pH vs volume">
        <line x1="38" y1="14" x2="38" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="38" y1="144" x2="326" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="38" y1="${h(7).toFixed(1)}" x2="326" y2="${h(7).toFixed(1)}" stroke="rgba(237,239,243,0.08)" stroke-width="1" stroke-dasharray="2,3" />
        <!-- Equivalence point crosshair -->
        <line x1="${$.toFixed(1)}" y1="14" x2="${$.toFixed(1)}" y2="144" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.75" />
        <path d="${p}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${e.points.map(c=>`<circle cx="${v(c.volumeMl).toFixed(1)}" cy="${h(c.pH).toFixed(1)}" r="2.6" fill="#34C38F" />`).join("")}
        <circle cx="${$.toFixed(1)}" cy="${b.toFixed(1)}" r="4.2" fill="#D99B38" stroke="#121417" stroke-width="1.4" />
        <text x="${Math.min($+6,250).toFixed(1)}" y="${Math.max(b-6,14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">Veq=${e.equivalenceVolMl.toFixed(2)} mL</text>
        ${e.estimatedPka!==null?`
          <circle cx="${v(e.halfEquivalenceVolMl).toFixed(1)}" cy="${h(e.estimatedPka).toFixed(1)}" r="3.4" fill="#EDEFF3" stroke="#121417" stroke-width="1.2" />
          <text x="${Math.max(42,v(e.halfEquivalenceVolMl)-36).toFixed(1)}" y="${Math.min(138,h(e.estimatedPka)+14).toFixed(1)}" fill="#EDEFF3" font-size="9" font-family="IBM Plex Mono, monospace">pKa≈${e.estimatedPka.toFixed(2)}</text>
        `:""}
        <text x="33" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">14</text>
        <text x="33" y="${h(7).toFixed(1)}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">7</text>
        <text x="33" y="144" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="38" y="164" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${m.toFixed(1)}</text>
        <text x="326" y="164" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${y.toFixed(1)} mL</text>
        <text x="182" y="164" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Titrant Volume (mL) · pH</text>
      </svg>
    </div>
  `}function ve(e,a="mM"){const y=[...e.standards.map(K=>K.conc)],v=[...e.standards.map(K=>K.abs)];e.solvedUnknownConc!==null&&e.unknownAbs!==null&&(y.push(e.solvedUnknownConc),v.push(e.unknownAbs));const h=Math.max(...y,1e-6)*1.08,p=Math.max(...v,.1)*1.12,$=Math.min(0,...y),b=Math.min(0,...v),c=K=>42+(K-$)/Math.max(1e-9,h-$)*284,x=K=>14+(1-(K-b)/Math.max(1e-9,p-b))*130,w=$,C=e.slope*w+e.intercept,H=h,z=e.slope*H+e.intercept,N=K=>Math.abs(K)>=100||Math.abs(K)>0&&Math.abs(K)<.01?K.toExponential(1):Number(K.toPrecision(3)).toString();return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 172" width="100%" style="display:block;max-height:196px" role="img" aria-label="Beer-Lambert calibration curve">
        <line x1="42" y1="14" x2="42" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="42" y1="144" x2="326" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${c(w).toFixed(1)}" y1="${x(C).toFixed(1)}" x2="${c(H).toFixed(1)}" y2="${x(z).toFixed(1)}" stroke="#34C38F" stroke-width="1.8" opacity="0.85" />
        ${e.standards.map(K=>`<circle cx="${c(K.conc).toFixed(1)}" cy="${x(K.abs).toFixed(1)}" r="3.4" fill="#34C38F" stroke="#121417" stroke-width="1" />`).join("")}
        ${e.solvedUnknownConc!==null&&e.unknownAbs!==null?`
          <line x1="42" y1="${x(e.unknownAbs).toFixed(1)}" x2="${c(e.solvedUnknownConc).toFixed(1)}" y2="${x(e.unknownAbs).toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${c(e.solvedUnknownConc).toFixed(1)}" y1="${x(e.unknownAbs).toFixed(1)}" x2="${c(e.solvedUnknownConc).toFixed(1)}" y2="144" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${c(e.solvedUnknownConc).toFixed(1)}" cy="${x(e.unknownAbs).toFixed(1)}" r="4.2" fill="#D99B38" stroke="#121417" stroke-width="1.4" />
        `:""}
        <text x="48" y="24" fill="#9DA4B0" font-size="9" font-family="IBM Plex Mono, monospace">R² = ${e.rSquared.toFixed(4)}</text>
        <text x="37" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${N(p)}</text>
        <text x="37" y="144" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${N(b)}</text>
        <text x="42" y="164" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${N($)}</text>
        <text x="326" y="164" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${N(h)} ${a}</text>
        <text x="184" y="164" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Concentration (${a}) · Abs</text>
      </svg>
    </div>
  `}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function M(e){const a=String(e??"").trim();if(!a)return null;const l=Number(a);return Number.isFinite(l)?l:null}function k(e,a=4){if(!Number.isFinite(e))return"—";if(e===0)return"0";const l=Math.abs(e);return l>=1e5||l<.001?e.toExponential(a-1):Number(e.toPrecision(a)).toString()}function Kt(e){return`${e}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function he(){const e="CuSO4·5H2O",a="Fe2O3 + CO -> Fe + CO2";let l=null;try{l=Mt(a)}catch{l=null}return{tab:"stoich",transferNote:null,formulaInput:e,formulaResult:D(e),formulaError:null,eqInput:a,balanced:l,eqError:null,reactantAmounts:[{amount:"15.0",unit:"g"},{amount:"10.0",unit:"g"}],targetProductIdx:0,actualYieldAmount:"9.2",actualYieldUnit:"g",stoichResult:null,stoichError:null,dil:{c1:"1.0",c1Unit:"M",v1:"",v1Unit:"mL",c2:"50",c2Unit:"mM",v2:"250",v2Unit:"mL"},dilResultText:null,dilExtra:[],dilError:null,mol:{formula:"NaCl",mass:"",massUnit:"g",molarMass:"58.44",volume:"500",volumeUnit:"mL",molarity:"0.1",molarityUnit:"M",solventKg:""},molResultText:null,molExtra:[],molError:null,buf:{pH:"",pKa:"4.76",baseConc:"100",baseUnit:"mM",acidConc:"100",acidUnit:"mM"},bufResultText:null,bufExtra:[],bufWarnings:[],bufError:null,ab:{mode:"weak_acid",concM:"0.10",pKa:"4.76",tempC:"25"},abResultText:null,abExtra:[],abWarning:null,abError:null,titr:{rawText:`0.0 mL  2.88
12.5 mL  4.76
20.0 mL  5.36
24.5 mL  6.50
25.5 mL  10.90
30.0 mL  12.00`},titrResultText:null,titrExtra:[],titrSvg:null,titrWarning:null,titrError:null,bl:{rawText:`0.00  0.000
0.10  0.148
0.20  0.295
0.40  0.588`,concUnit:"mM",wavelengthNm:"540",unknownAbs:"0.355"},blResultText:null,blExtra:[],blSvg:null,blWarning:null,blError:null,cmpQuery:"",cmpResults:[],cmpBusy:!1,cmpError:null,kinHalfLifeMin:null,gibbs:{dG:"",dGUnit:"kJ/mol",dH:"-92.4",dHUnit:"kJ/mol",T:"25",TUnit:"C",dS:"-198.7",dSUnit:"J/(mol·K)"},gibbsResultText:null,gibbsExtra:[],gibbsNote:null,gibbsError:null,eqK:{dG0:"-33.0",dG0Unit:"kJ/mol",T:"298.15",TUnit:"K",K:""},eqKResultText:null,eqKExtra:[],eqKError:null,kin:{order:1,a0:"0.50",at:"",k:"0.025",t:"40",timeUnit:"min"},kinResultText:null,kinExtra:[],kinSvg:null,kinError:null,arr:{k1:"0.012",T1:"25",T1Unit:"C",k2:"0.048",T2:"45",T2Unit:"C",EaKJ:""},arrResultText:null,arrExtra:[],arrError:null,newConstName:"",newConstKind:"reagent_mw",newConstFormula:"",newConstValue:""}}let G=null,f=null,at=null,J={pinnedCalcs:[],customConstants:{}},t=he();function lt(){return(J.pinnedCalcs||[]).filter(e=>!e.deletedAt).sort((e,a)=>(a.updatedAt||0)-(e.updatedAt||0))}function Y(){return Object.values(J.customConstants||{}).filter(e=>e&&!e.deletedAt).sort((e,a)=>(a.updatedAt||0)-(e.updatedAt||0))}function nt(e){J=e(J),f==null||f.saveModuleState(J)}function R(e,a,l,s,n){var d,m;const i=Date.now(),o=((d=f==null?void 0:f.getActiveExperiment)==null?void 0:d.call(f))??null,u={id:Kt("pchem"),calcType:e,title:a,inputs:l,units:s,resultSummary:n,note:"",experimentId:(o==null?void 0:o.id)??null,createdAt:i,updatedAt:i,deletedAt:null};nt(y=>({...y,pinnedCalcs:[u,...y.pinnedCalcs||[]].slice(0,120)})),(m=f==null?void 0:f.showToast)==null||m.call(f,`Pinned "${a}"`),T()}function L(e,a,l){var i;const s=[`### PChem · ${e}`,`- **Result:** ${a}`];if(l&&l.length>0)for(const[o,u]of l)s.push(`- ${o}: ${u}`);const n=s.join(`
`);f!=null&&f.appendToTodayLabNote?f.appendToTodayLabNote(n):(i=f==null?void 0:f.showToast)==null||i.call(f,"Lab note bridge unavailable")}function ge(e){var s;const a=e.inputs||{},l=e.units||{};e.calcType==="formula"?(t.tab="stoich",t.formulaInput=String(a.formula??""),Z()):e.calcType==="stoichiometry"?(t.tab="stoich",t.eqInput=String(a.equation??""),st(),t.balanced&&(t.reactantAmounts=t.balanced.reactants.map((n,i)=>({amount:String(a[`r_${i}`]??""),unit:l[`r_${i}`]||"g"})),t.targetProductIdx=Number(a.targetProductIdx??0)||0,t.actualYieldAmount=String(a.actualYieldAmount??""),t.actualYieldUnit=l.actualYieldUnit||"g",Ht())):e.calcType==="dilution"?(t.tab="solutions",t.dil={c1:String(a.c1??""),c1Unit:l.c1Unit||"M",v1:String(a.v1??""),v1Unit:l.v1Unit||"mL",c2:String(a.c2??""),c2Unit:l.c2Unit||"mM",v2:String(a.v2??""),v2Unit:l.v2Unit||"mL"},pt()):e.calcType==="molarity"?(t.tab="solutions",t.mol={formula:String(a.formula??""),mass:String(a.mass??""),massUnit:l.massUnit||"g",molarMass:String(a.molarMass??""),volume:String(a.volume??""),volumeUnit:l.volumeUnit||"mL",molarity:String(a.molarity??""),molarityUnit:l.molarityUnit||"M",solventKg:String(a.solventKg??"")},bt()):e.calcType==="buffer"?(t.tab="solutions",t.buf={pH:String(a.pH??""),pKa:String(a.pKa??""),baseConc:String(a.baseConc??""),baseUnit:l.baseUnit||"mM",acidConc:String(a.acidConc??""),acidUnit:l.acidUnit||"mM"},ft()):e.calcType==="gibbs"?(t.tab="thermo",t.gibbs={dG:String(a.dG??""),dGUnit:l.dGUnit||"kJ/mol",dH:String(a.dH??""),dHUnit:l.dHUnit||"kJ/mol",T:String(a.T??""),TUnit:l.TUnit||"C",dS:String(a.dS??""),dSUnit:l.dSUnit||"J/(mol·K)"},Rt()):e.calcType==="equilibrium"?(t.tab="thermo",t.eqK={dG0:String(a.dG0??""),dG0Unit:l.dG0Unit||"kJ/mol",T:String(a.T??""),TUnit:l.TUnit||"K",K:String(a.K??"")},At()):e.calcType==="kinetics"?(t.tab="thermo",t.kin={order:Number(a.order??1)||1,a0:String(a.a0??""),at:String(a.at??""),k:String(a.k??""),t:String(a.t??""),timeUnit:l.timeUnit||"min"},zt()):e.calcType==="arrhenius"&&(t.tab="thermo",t.arr={k1:String(a.k1??""),T1:String(a.T1??""),T1Unit:l.T1Unit||"C",k2:String(a.k2??""),T2:String(a.T2??""),T2Unit:l.T2Unit||"C",EaKJ:String(a.EaKJ??"")},Nt()),(s=f==null?void 0:f.showToast)==null||s.call(f,`Loaded "${e.title}"`),T()}function Z(){try{t.formulaResult=D(t.formulaInput),t.formulaError=null}catch(e){t.formulaResult=null,t.formulaError=e instanceof Error?e.message:"Invalid formula"}}function st(){try{t.balanced=Mt(t.eqInput),t.eqError=null,t.reactantAmounts=t.balanced.reactants.map((e,a)=>t.reactantAmounts[a]??{amount:"",unit:"g"}),t.targetProductIdx>=t.balanced.products.length&&(t.targetProductIdx=0),t.stoichResult=null,t.stoichError=null}catch(e){t.balanced=null,t.stoichResult=null,t.eqError=e instanceof Error?e.message:"Could not balance equation"}}function Ht(){if(t.balanced)try{const e=t.balanced.reactants.map((s,n)=>{const i=t.reactantAmounts[n],o=i?M(i.amount):null;return o!==null&&o>0?{amount:o,unit:i.unit}:null}),a=M(t.actualYieldAmount),l=a!==null?{amount:a,unit:t.actualYieldUnit}:null;t.stoichResult=Yt(t.balanced,e,t.targetProductIdx,l),t.stoichError=null}catch(e){t.stoichResult=null,t.stoichError=e instanceof Error?e.message:"Stoichiometry error"}}function pt(){try{const e=Qt({c1:M(t.dil.c1),c1Unit:t.dil.c1Unit,v1:M(t.dil.v1),v1Unit:t.dil.v1Unit,c2:M(t.dil.c2),c2Unit:t.dil.c2Unit,v2:M(t.dil.v2),v2Unit:t.dil.v2Unit}),a={c1:`C₁ = ${k(e.c1)} ${t.dil.c1Unit}`,v1:`V₁ = ${k(e.v1)} ${t.dil.v1Unit}`,c2:`C₂ = ${k(e.c2)} ${t.dil.c2Unit}`,v2:`V₂ = ${k(e.v2)} ${t.dil.v2Unit}`};t.dilResultText=a[e.solvedField],t.dilExtra=[["Dilution Factor",`${k(e.dilutionFactor)}×`],["Solvent to Add",`${k(e.solventToAddL*1e3)} mL`]],t.dilError=null}catch(e){t.dilResultText=null,t.dilExtra=[],t.dilError=e instanceof Error?e.message:"Dilution error"}}function bt(){try{const e=te({mass:M(t.mol.mass),massUnit:t.mol.massUnit,molarMass:M(t.mol.molarMass),volume:M(t.mol.volume),volumeUnit:t.mol.volumeUnit,molarity:M(t.mol.molarity),molarityUnit:t.mol.molarityUnit,solventMassKg:M(t.mol.solventKg)}),a={mass:`Mass = ${k(e.mass)} ${t.mol.massUnit}`,molarMass:`MW = ${k(e.molarMass)} g/mol`,volume:`Volume = ${k(e.volume)} ${t.mol.volumeUnit}`,molarity:`Molarity = ${k(e.molarity)} ${t.mol.molarityUnit}`};t.molResultText=a[e.solvedField],t.molExtra=[["Moles",`${k(e.moles)} mol`],["ppm (mg/L)",`${k(e.ppmMgPerL)} ppm`],["ppb (µg/L)",`${k(e.ppbUgPerL)} ppb`],...e.molalityMolPerKg!==null?[["Molality",`${k(e.molalityMolPerKg)} mol/kg`]]:[]],t.molError=null}catch(e){t.molResultText=null,t.molExtra=[],t.molError=e instanceof Error?e.message:"Molarity error"}}function ft(){try{const e=ee({pH:M(t.buf.pH),pKa:M(t.buf.pKa),baseConc:M(t.buf.baseConc),baseUnit:t.buf.baseUnit,acidConc:M(t.buf.acidConc),acidUnit:t.buf.acidUnit}),a={pH:`pH = ${e.pH.toFixed(2)}`,pKa:`pKa = ${e.pKa.toFixed(2)}`,baseConc:`[A⁻] = ${k(e.baseConc)} ${t.buf.baseUnit}`,acidConc:`[HA] = ${k(e.acidConc)} ${t.buf.acidUnit}`};t.bufResultText=a[e.solvedField],t.bufExtra=[["[A⁻]/[HA] Ratio",k(e.ratio)],["Total Buffer",`${k(e.totalBufferM*1e3)} mM`]],t.bufWarnings=e.warnings,t.bufError=null}catch(e){t.bufResultText=null,t.bufExtra=[],t.bufWarnings=[],t.bufError=e instanceof Error?e.message:"Buffer error"}}function $e(){try{const e=ue({mode:t.ab.mode,concM:M(t.ab.concM)??0,pKa:M(t.ab.pKa),tempC:M(t.ab.tempC)});t.abResultText=`pH = ${e.pH.toFixed(2)}`,t.abExtra=[["pOH",e.pOH.toFixed(2)],["[H⁺]",`${k(e.hConcM)} M`],["[OH⁻]",`${k(e.ohConcM)} M`],["pKw (T)",e.pKw.toFixed(2)],["Ionized",`${e.percentIonized.toFixed(2)}%`]],t.abWarning=e.usedApproximationWarning,t.abError=null}catch(e){t.abResultText=null,t.abExtra=[],t.abWarning=null,t.abError=e instanceof Error?e.message:"Acid/base error"}}function Lt(){try{const e=St(t.titr.rawText).map(l=>({volumeMl:l.x,pH:l.y})),a=me(e);t.titrResultText=`V_eq ≈ ${a.equivalenceVolMl.toFixed(2)} mL (pH ${a.equivalencePH.toFixed(2)})`,t.titrExtra=[["Points",String(a.points.length)],["Max ΔpH/ΔV",`${a.maxSlope.toFixed(2)} /mL`],["V½",`${a.halfEquivalenceVolMl.toFixed(2)} mL`],...a.estimatedPka!==null?[["Est. pKa (V½)",a.estimatedPka.toFixed(2)]]:[]],t.titrSvg=fe(a),t.titrWarning=a.warning,t.titrError=null}catch(e){t.titrResultText=null,t.titrExtra=[],t.titrSvg=null,t.titrWarning=null,t.titrError=e instanceof Error?e.message:"Titration error"}}function Ft(){try{const e=St(t.bl.rawText).map(l=>({conc:l.x,abs:l.y})),a=pe(e,M(t.bl.unknownAbs));t.blResultText=a.solvedUnknownConc!==null?`Unknown = ${k(a.solvedUnknownConc)} ${t.bl.concUnit}`:`Slope (ε·b) = ${k(a.slope)} ${t.bl.concUnit}⁻¹`,t.blExtra=[["Slope (ε·b)",k(a.slope)],["Intercept",k(a.intercept)],["R²",a.rSquared.toFixed(5)],...t.bl.wavelengthNm.trim()?[["λ",`${t.bl.wavelengthNm.trim()} nm`]]:[]],t.blSvg=ve(a,t.bl.concUnit||"mM"),t.blWarning=a.warning,t.blError=null}catch(e){t.blResultText=null,t.blExtra=[],t.blSvg=null,t.blWarning=null,t.blError=e instanceof Error?e.message:"Beer-Lambert error"}}async function ye(){if(!(f!=null&&f.lookupCompounds)){t.cmpError="Configure Cloudflare D1 Sync in Settings to search compounds.",T();return}const e=t.cmpQuery.trim();if(!e){t.cmpError="Enter a formula (H2SO4), CAS (64-17-5), or IUPAC prefix (eth).",T();return}t.cmpBusy=!0,t.cmpError=null,T();try{t.cmpResults=await f.lookupCompounds(e),t.cmpResults.length===0&&(t.cmpError=`No D1 compounds matched "${e}".`)}catch(a){t.cmpResults=[],t.cmpError=a instanceof Error?a.message:"Compound lookup failed"}finally{t.cmpBusy=!1,T()}}function Rt(){try{const e=ne({dG:M(t.gibbs.dG),dGUnit:t.gibbs.dGUnit,dH:M(t.gibbs.dH),dHUnit:t.gibbs.dHUnit,T:M(t.gibbs.T),TUnit:t.gibbs.TUnit,dS:M(t.gibbs.dS),dSUnit:t.gibbs.dSUnit}),a={dG:`ΔG = ${k(e.dG)} ${t.gibbs.dGUnit}`,dH:`ΔH = ${k(e.dH)} ${t.gibbs.dHUnit}`,T:`T = ${k(e.T)} ${t.gibbs.TUnit}`,dS:`ΔS = ${k(e.dS)} ${t.gibbs.dSUnit}`};t.gibbsResultText=a[e.solvedField],t.gibbsExtra=[["Spontaneity",e.spontaneous?"Spontaneous (ΔG < 0)":"Non-spontaneous (ΔG ≥ 0)"],["T (Kelvin)",`${e.TK.toFixed(2)} K`],...e.crossoverTK!==null?[["Crossover T_eq",`${e.crossoverTK.toFixed(1)} K (${e.crossoverTC.toFixed(1)} °C)`]]:[]],t.gibbsNote=e.quadrantNote,t.gibbsError=null}catch(e){t.gibbsResultText=null,t.gibbsExtra=[],t.gibbsNote=null,t.gibbsError=e instanceof Error?e.message:"Gibbs error"}}function At(){try{const e=se({dG0:M(t.eqK.dG0),dG0Unit:t.eqK.dG0Unit,T:M(t.eqK.T),TUnit:t.eqK.TUnit,K:M(t.eqK.K)}),a={dG0:`ΔG° = ${k(e.dG0)} ${t.eqK.dG0Unit}`,T:`T = ${k(e.T)} ${t.eqK.TUnit}`,K:`K = ${k(e.K)}`};t.eqKResultText=a[e.solvedField],t.eqKExtra=[["log₁₀(K)",e.log10K.toFixed(3)],["Direction",e.favorability]],t.eqKError=null}catch(e){t.eqKResultText=null,t.eqKExtra=[],t.eqKError=e instanceof Error?e.message:"Equilibrium error"}}function zt(){try{const e=oe({order:t.kin.order,a0:M(t.kin.a0),at:M(t.kin.at),k:M(t.kin.k),t:M(t.kin.t),timeUnit:t.kin.timeUnit}),a={a0:`[A]₀ = ${k(e.a0)} M`,at:`[A]_t = ${k(e.at)} M`,k:`k = ${k(e.k)} ${e.kUnitLabel}`,t:`t = ${k(e.t)} ${e.timeUnit}`};t.kinResultText=a[e.solvedField],t.kinExtra=[["Half-Life t½",`${k(e.halfLife)} ${e.timeUnit}`],["Remaining",`${e.percentRemaining.toFixed(1)}%`],["k Units",e.kUnitLabel]],t.kinSvg=be(e);const l=t.kin.timeUnit==="h"?60:t.kin.timeUnit==="s"?1/60:1;t.kinHalfLifeMin=Math.min(240,Math.max(1,Math.round(e.halfLife*l))),t.kinError=null}catch(e){t.kinResultText=null,t.kinExtra=[],t.kinSvg=null,t.kinHalfLifeMin=null,t.kinError=e instanceof Error?e.message:"Kinetics error"}}function Nt(){try{const e=re({k1:M(t.arr.k1),T1:M(t.arr.T1),T1Unit:t.arr.T1Unit,k2:M(t.arr.k2),T2:M(t.arr.T2),T2Unit:t.arr.T2Unit,EaKJ:M(t.arr.EaKJ)}),a={EaKJ:`Ea = ${k(e.EaKJ)} kJ/mol`,k2:`k₂ = ${k(e.k2)}`,k1:`k₁ = ${k(e.k1)}`};t.arrResultText=a[e.solvedField],t.arrExtra=[["Ea (J/mol)",`${k(e.EaJ)} J/mol`],["Rate Ratio k₂/k₁",`${k(e.rateRatio)}×`]],t.arrError=null}catch(e){t.arrResultText=null,t.arrExtra=[],t.arrError=e instanceof Error?e.message:"Arrhenius error"}}function S(e,a){return e.map(l=>`<option value="${r(l)}"${l===a?" selected":""}>${r(l)}</option>`).join("")}function xe(){const e=Y().filter(l=>l.kind==="reagent_mw"),a=t.formulaResult;return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Compound Lookup (D1 + Offline Cache)</h3>
        <span class="pc-formula-tag">MW · pKa · ΔHf°</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="cmpQuery" aria-label="Search D1 compound by formula, CAS, or name" value="${r(t.cmpQuery)}" placeholder="H2SO4, 64-17-5, or eth" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-cmp-lookup" ${t.cmpBusy?"disabled":""}>${t.cmpBusy?"Searching…":"Lookup"}</button>
      </div>
      ${t.cmpError?`<div class="pc-hint" style="color:var(--text-sec)">${r(t.cmpError)}</div>`:""}
      ${t.cmpResults.length>0?`
        <div style="display:grid;gap:8px;margin-top:8px">
          ${t.cmpResults.slice(0,6).map((l,s)=>{var n,i;return`
            <div class="pc-stat" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div>
                <div class="pc-stat-val" style="font-size:13px">${r(l.iupac_name)} (${r(l.formula)})</div>
                <div class="pc-stat-lbl">CAS ${r(l.cas_number)} · MW ${l.molar_mass} g/mol${l.pka!==null?` · pKa ${l.pka}`:""}${((n=l.thermo)==null?void 0:n.dHf_kJ_mol)!==void 0?` · ΔHf° ${l.thermo.dHf_kJ_mol} kJ/mol`:""}</div>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-mw" data-idx="${s}">Use MW</button>
                ${l.pka!==null?`<button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-pka" data-idx="${s}">Use pKa</button>`:""}
                ${((i=l.thermo)==null?void 0:i.dHf_kJ_mol)!==void 0?`<button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-dhf" data-idx="${s}">Use ΔHf°</button>`:""}
              </div>
            </div>
          `}).join("")}
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Formula Parser &amp; Molar Mass</h3>
        <span class="pc-formula-tag">IUPAC 118</span>
      </div>
      <p class="pc-hint">Supports nested brackets, hydrates (CuSO4·5H2O), and coordination complexes ([Co(NH3)6]Cl3).</p>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="formulaInput" aria-label="Chemical formula" value="${r(t.formulaInput)}" placeholder="e.g. CuSO4·5H2O" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-formula">Parse</button>
      </div>
      <div class="pc-chip-row">
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="CuSO4·5H2O">CuSO4·5H2O</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="[Co(NH3)6]Cl3">[Co(NH3)6]Cl3</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="Ca3(PO4)2">Ca3(PO4)2</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="K4[Fe(CN)6]">K4[Fe(CN)6]</button>
        ${e.map(l=>`<button type="button" class="pc-chip" data-action="preset-formula" data-val="${r(l.formula||l.name)}">${r(l.name)}</button>`).join("")}
      </div>
      ${t.formulaError?`<div class="pc-error">${r(t.formulaError)}</div>`:""}
      ${a?`
        <div class="pc-result">
          <div class="pc-result-main">${a.molarMass.toFixed(3)} g/mol</div>
          <div class="pc-table-wrap">
            <table class="pc-table">
              <thead><tr><th>Element</th><th>Count</th><th>Mass (g/mol)</th><th>Mass %</th></tr></thead>
              <tbody>
                ${a.breakdown.map(l=>`<tr><td>${r(l.symbol)} (${r(l.name)})</td><td>${l.count}</td><td>${l.massContribution.toFixed(3)}</td><td>${l.massPercent.toFixed(2)}%</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-formula">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-formula">Log to Notes</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="use-mw-molarity">Use in Molarity →</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Equation Balancer &amp; Limiting Reagent</h3>
        <span class="pc-formula-tag">Exact Rational RREF</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="eqInput" aria-label="Chemical equation" value="${r(t.eqInput)}" placeholder="e.g. Fe2O3 + CO -> Fe + CO2" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-balance">Balance</button>
      </div>
      <div class="pc-chip-row">
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="Fe2O3 + CO -> Fe + CO2">Fe2O3 + CO</button>
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2">KMnO4 + HCl</button>
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="C3H8 + O2 -> CO2 + H2O">C3H8 Combustion</button>
      </div>
      ${t.eqError?`<div class="pc-error">${r(t.eqError)}</div>`:""}
      ${t.balanced?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.balanced.formatted)}</div>
          <div class="pc-grid-2">
            ${t.balanced.reactants.map((l,s)=>{var n,i;return`
              <div class="pc-field">
                <label class="pc-label">${l.coefficient} ${r(l.formula)} (${l.parsed.molarMass.toFixed(2)} g/mol)</label>
                <div class="pc-input-group">
                  <input class="pc-input" data-reactant-amt="${s}" value="${r(((n=t.reactantAmounts[s])==null?void 0:n.amount)??"")}" placeholder="amount" />
                  <select class="pc-select" data-reactant-unit="${s}">${S(["g","mg","kg","mol","mmol"],((i=t.reactantAmounts[s])==null?void 0:i.unit)??"g")}</select>
                </div>
              </div>
            `}).join("")}
          </div>
          <div class="pc-grid-2">
            <div class="pc-field">
              <label class="pc-label">Target Product</label>
              <select class="pc-select" data-bind="targetProductIdx" style="width:100%">
                ${t.balanced.products.map((l,s)=>`<option value="${s}"${s===t.targetProductIdx?" selected":""}>${l.coefficient} ${r(l.formula)} (${l.parsed.molarMass.toFixed(2)} g/mol)</option>`).join("")}
              </select>
            </div>
            <div class="pc-field">
              <label class="pc-label">Actual Yield (optional for % yield)</label>
              <div class="pc-input-group">
                <input class="pc-input" data-bind="actualYieldAmount" value="${r(t.actualYieldAmount)}" placeholder="optional" />
                <select class="pc-select" data-bind="actualYieldUnit">${S(["g","mg","kg","mol","mmol"],t.actualYieldUnit)}</select>
              </div>
              ${(()=>{var s;const l=(((s=f==null?void 0:f.getLabReadings)==null?void 0:s.call(f))||[]).filter(n=>["g","mg","kg"].includes(n.unit));return l.length===0?"":`<select class="pc-select" data-action="pick-lab-yield" aria-label="Pick actual yield mass from Lab Readings" style="width:100%;margin-top:6px">
                  <option value="">Pick actual yield from Lab Readings…</option>
                  ${l.slice(0,10).map(n=>`<option value="${n.value}|${r(n.unit)}">${n.value} ${r(n.unit)} · ${r(n.sampleLabel||n.sessionTag)}</option>`).join("")}
                </select>`})()}
            </div>
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--primary" data-action="run-stoich">Compute Yield</button>
          </div>
          ${t.stoichError?`<div class="pc-error">${r(t.stoichError)}</div>`:""}
          ${t.stoichResult?`
            <div class="pc-result-grid">
              <div class="pc-stat"><div class="pc-stat-lbl">Limiting Reagent</div><div class="pc-stat-val">${r(t.stoichResult.limitingFormula)}</div></div>
              <div class="pc-stat"><div class="pc-stat-lbl">Theoretical Yield</div><div class="pc-stat-val">${k(t.stoichResult.targetProduct.theoreticalYieldGrams)} g (${k(t.stoichResult.targetProduct.theoreticalYieldMol)} mol)</div></div>
              ${t.stoichResult.targetProduct.percentYield!==null?`<div class="pc-stat"><div class="pc-stat-lbl">Percent Yield</div><div class="pc-stat-val">${t.stoichResult.targetProduct.percentYield.toFixed(1)}%</div></div>`:""}
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm" data-action="pin-stoich">Pin</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-stoich">Log to Notes</button>
            </div>
          `:""}
        </div>
      `:""}
    </section>
  `}function ke(){const e=Y().filter(s=>s.kind==="buffer_pka"),a=Y().filter(s=>s.kind==="stock_molarity"),l=Y().filter(s=>s.kind==="reagent_mw");return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Dilution Calculator</h3>
        <span class="pc-formula-tag">C₁V₁ = C₂V₂</span>
      </div>
      <p class="pc-hint">Leave any 1 of the 4 fields blank to solve for it.</p>
      ${a.length>0?`<div class="pc-chip-row">${a.map(s=>`<button type="button" class="pc-chip" data-action="preset-stock" data-val="${s.value}" data-unit="${r(s.unit||"M")}">${r(s.name)} (${s.value} ${r(s.unit||"M")})</button>`).join("")}</div>`:""}
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Stock C₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.c1" value="${r(t.dil.c1)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.c1Unit">${S(["uM","mM","M"],t.dil.c1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Stock Volume V₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.v1" value="${r(t.dil.v1)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.v1Unit">${S(["uL","mL","L"],t.dil.v1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Target C₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.c2" value="${r(t.dil.c2)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.c2Unit">${S(["uM","mM","M"],t.dil.c2Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Final Volume V₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.v2" value="${r(t.dil.v2)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.v2Unit">${S(["uL","mL","L"],t.dil.v2Unit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-dil">Solve Dilution</button>
      </div>
      ${t.dilError?`<div class="pc-error">${r(t.dilError)}</div>`:""}
      ${t.dilResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.dilResultText)}</div>
          <div class="pc-result-grid">
            ${t.dilExtra.map(([s,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(s)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-dil">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-dil">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Molarity, Molality &amp; ppm/ppb</h3>
        <span class="pc-formula-tag">M = (m / MW) / V</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="mol.formula" aria-label="Formula for molar mass lookup" value="${r(t.mol.formula)}" placeholder="Formula for MW lookup (e.g. NaCl)" />
        <button type="button" class="pc-btn" data-action="lookup-mol-mw">Fill MW</button>
      </div>
      ${l.length>0?`<div class="pc-chip-row">${l.map(s=>`<button type="button" class="pc-chip" data-action="preset-mw" data-name="${r(s.formula||s.name)}" data-val="${s.value}">${r(s.name)} (${s.value} g/mol)</button>`).join("")}</div>`:""}
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Solute Mass</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.mass" value="${r(t.mol.mass)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.massUnit">${S(["ug","mg","g","kg"],t.mol.massUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Molar Mass (g/mol)</label>
          <input class="pc-input" data-bind="mol.molarMass" value="${r(t.mol.molarMass)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Solution Volume</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.volume" value="${r(t.mol.volume)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.volumeUnit">${S(["uL","mL","L"],t.mol.volumeUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Molarity</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.molarity" value="${r(t.mol.molarity)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.molarityUnit">${S(["uM","mM","M"],t.mol.molarityUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Solvent Mass (kg, optional for molality)</label>
          <input class="pc-input" data-bind="mol.solventKg" value="${r(t.mol.solventKg)}" placeholder="optional kg solvent" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-mol">Solve Molarity</button>
      </div>
      ${t.molError?`<div class="pc-error">${r(t.molError)}</div>`:""}
      ${t.molResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.molResultText)}</div>
          <div class="pc-result-grid">
            ${t.molExtra.map(([s,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(s)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-mol">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-mol">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Buffer pH (Henderson-Hasselbalch)</h3>
        <span class="pc-formula-tag">pH = pKa + log([A⁻]/[HA])</span>
      </div>
      <div class="pc-field">
        <label class="pc-label">Bundled &amp; Custom Buffer pKa Presets</label>
        <select class="pc-select" data-action="pick-pka" style="width:100%">
          <option value="">Select a buffer preset to fill pKa…</option>
          ${ce.map(s=>`<option value="${s.pKa}">${r(s.label)} · pKa ${s.pKa.toFixed(2)} (${r(s.acidFormula)}/${r(s.baseFormula)})</option>`).join("")}
          ${e.map(s=>`<option value="${s.value}">Custom: ${r(s.name)} · pKa ${s.value}</option>`).join("")}
        </select>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Buffer pH</label>
          <input class="pc-input" data-bind="buf.pH" value="${r(t.buf.pH)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">pKa</label>
          <input class="pc-input" data-bind="buf.pKa" value="${r(t.buf.pKa)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Conjugate Base [A⁻]</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="buf.baseConc" value="${r(t.buf.baseConc)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="buf.baseUnit">${S(["uM","mM","M"],t.buf.baseUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Weak Acid [HA]</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="buf.acidConc" value="${r(t.buf.acidConc)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="buf.acidUnit">${S(["uM","mM","M"],t.buf.acidUnit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-buf">Solve Buffer</button>
      </div>
      ${t.bufError?`<div class="pc-error">${r(t.bufError)}</div>`:""}
      ${t.bufWarnings.map(s=>`<div class="pc-warn">${r(s)}</div>`).join("")}
      ${t.bufResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.bufResultText)}</div>
          <div class="pc-result-grid">
            ${t.bufExtra.map(([s,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(s)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-buf">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-buf">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Exact Acid / Base pH</h3>
        <span class="pc-formula-tag">Quadratic · pKw(T)</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">System Type</label>
          <select class="pc-select" data-bind="ab.mode" style="width:100%">
            <option value="strong_acid">Strong acid</option>
            <option value="strong_base">Strong base</option>
            <option value="weak_acid" selected>Weak acid (pKa)</option>
            <option value="weak_base">Weak base (pKb)</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Concentration (M)</label>
          <input class="pc-input" data-bind="ab.concM" value="${r(t.ab.concM)}" placeholder="0.10" />
        </div>
        <div class="pc-field">
          <label class="pc-label">pKa (weak only)</label>
          <input class="pc-input" data-bind="ab.pKa" value="${r(t.ab.pKa)}" placeholder="4.76" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature (°C)</label>
          <input class="pc-input" data-bind="ab.tempC" value="${r(t.ab.tempC)}" placeholder="25" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-ab">Solve pH</button>
      </div>
      ${t.abError?`<div class="pc-error">${r(t.abError)}</div>`:""}
      ${t.abWarning?`<div class="pc-warn">${r(t.abWarning)}</div>`:""}
      ${t.abResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.abResultText)}</div>
          <div class="pc-result-grid">
            ${t.abExtra.map(([s,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(s)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-ab">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-ab">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Titration Curve Analyzer</h3>
        <span class="pc-formula-tag">ΔpH/ΔV · V_eq · pKa</span>
      </div>
      <div class="pc-field">
        <label class="pc-label">Volume (mL) and pH pairs (one per line)</label>
        <textarea class="pc-input" data-bind="titr.rawText" rows="5" style="min-height:96px;padding:8px 10px;resize:vertical;font-family:var(--font-mono);font-size:12px">${r(t.titr.rawText)}</textarea>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-titr">Analyze Titration</button>
      </div>
      ${t.titrError?`<div class="pc-error">${r(t.titrError)}</div>`:""}
      ${t.titrWarning?`<div class="pc-warn">${r(t.titrWarning)}</div>`:""}
      ${t.titrResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.titrResultText)}</div>
          <div class="pc-result-grid">
            ${t.titrExtra.map(([s,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(s)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          ${t.titrSvg||""}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-titr">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-titr">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Beer-Lambert Calibration</h3>
        <span class="pc-formula-tag">A = ε·b·c</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Wavelength λ (nm)</label>
          <input class="pc-input" data-bind="bl.wavelengthNm" value="${r(t.bl.wavelengthNm)}" placeholder="540" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Unknown Abs (optional)</label>
          <input class="pc-input" data-bind="bl.unknownAbs" value="${r(t.bl.unknownAbs)}" placeholder="0.355" />
        </div>
      </div>
      <div class="pc-field">
        <label class="pc-label">Standards (conc, Abs per line) · Unit</label>
        <div style="display:grid;grid-template-columns:1fr 82px;gap:8px;align-items:start">
          <textarea class="pc-input" data-bind="bl.rawText" rows="4" style="min-height:84px;padding:8px 10px;resize:vertical;font-family:var(--font-mono);font-size:12px">${r(t.bl.rawText)}</textarea>
          <select class="pc-select" data-bind="bl.concUnit">${S(["uM","mM","M"],t.bl.concUnit)}</select>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-bl">Fit Calibration</button>
      </div>
      ${t.blError?`<div class="pc-error">${r(t.blError)}</div>`:""}
      ${t.blWarning?`<div class="pc-warn">${r(t.blWarning)}</div>`:""}
      ${t.blResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.blResultText)}</div>
          <div class="pc-result-grid">
            ${t.blExtra.map(([s,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(s)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          ${t.blSvg||""}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-bl">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-bl">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>
  `}function Te(){return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Gibbs Free Energy</h3>
        <span class="pc-formula-tag">ΔG = ΔH − TΔS</span>
      </div>
      <p class="pc-hint">Auto-normalizes kJ/mol vs J/(mol·K) and °C vs K. Leave 1 field blank.</p>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">ΔG</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dG" value="${r(t.gibbs.dG)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dGUnit">${S(["kJ/mol","J/mol"],t.gibbs.dGUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">ΔH (Enthalpy)</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dH" value="${r(t.gibbs.dH)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dHUnit">${S(["kJ/mol","J/mol"],t.gibbs.dHUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.T" value="${r(t.gibbs.T)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.TUnit">${S(["C","K"],t.gibbs.TUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">ΔS (Entropy)</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dS" value="${r(t.gibbs.dS)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dSUnit">${S(["J/(mol·K)","kJ/(mol·K)"],t.gibbs.dSUnit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-gibbs">Solve Gibbs</button>
      </div>
      ${t.gibbsError?`<div class="pc-error">${r(t.gibbsError)}</div>`:""}
      ${t.gibbsResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.gibbsResultText)}</div>
          <div class="pc-result-grid">
            ${t.gibbsExtra.map(([e,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(e)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          ${t.gibbsNote?`<p class="pc-hint" style="color:var(--text-sec)">${r(t.gibbsNote)}</p>`:""}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-gibbs">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-gibbs">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Equilibrium Constant</h3>
        <span class="pc-formula-tag">ΔG° = −RT ln K</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">ΔG°</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="eqK.dG0" value="${r(t.eqK.dG0)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="eqK.dG0Unit">${S(["kJ/mol","J/mol"],t.eqK.dG0Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="eqK.T" value="${r(t.eqK.T)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="eqK.TUnit">${S(["K","C"],t.eqK.TUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Equilibrium Constant K</label>
          <input class="pc-input" data-bind="eqK.K" value="${r(t.eqK.K)}" placeholder="blank to solve (e.g. 1e5)" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-eqk">Solve Equilibrium</button>
      </div>
      ${t.eqKError?`<div class="pc-error">${r(t.eqKError)}</div>`:""}
      ${t.eqKResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.eqKResultText)}</div>
          <div class="pc-result-grid">
            ${t.eqKExtra.map(([e,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(e)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-eqk">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-eqk">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Integrated Rate Laws &amp; Decay Curve</h3>
        <span class="pc-formula-tag">0th / 1st / 2nd Order</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Reaction Order</label>
          <select class="pc-select" data-bind="kin.order" style="width:100%">
            <option value="0"${t.kin.order===0?" selected":""}>0th Order ([A] = [A]₀ − kt)</option>
            <option value="1"${t.kin.order===1?" selected":""}>1st Order (ln[A] = ln[A]₀ − kt)</option>
            <option value="2"${t.kin.order===2?" selected":""}>2nd Order (1/[A] = 1/[A]₀ + kt)</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Time Unit</label>
          <select class="pc-select" data-bind="kin.timeUnit" style="width:100%">${S(["s","min","h"],t.kin.timeUnit)}</select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Initial [A]₀ (M)</label>
          <input class="pc-input" data-bind="kin.a0" value="${r(t.kin.a0)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Concentration [A]_t (M)</label>
          <input class="pc-input" data-bind="kin.at" value="${r(t.kin.at)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Rate Constant k</label>
          <input class="pc-input" data-bind="kin.k" value="${r(t.kin.k)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Elapsed Time t (${r(t.kin.timeUnit)})</label>
          <input class="pc-input" data-bind="kin.t" value="${r(t.kin.t)}" placeholder="blank to solve" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-kin">Solve Kinetics</button>
      </div>
      ${t.kinError?`<div class="pc-error">${r(t.kinError)}</div>`:""}
      ${t.kinResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.kinResultText)}</div>
          <div class="pc-result-grid">
            ${t.kinExtra.map(([e,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(e)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          ${t.kinSvg||""}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-kin">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-kin">Log to Notes</button>
            ${t.kinHalfLifeMin&&(f!=null&&f.startLabTimer)?`<button type="button" class="pc-btn pc-btn--sm" data-action="start-kin-timer">Start t½ Timer (${t.kinHalfLifeMin}m)</button>`:""}
          </div>
        </div>
      `:""}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Two-Point Arrhenius Equation</h3>
        <span class="pc-formula-tag">ln(k₂/k₁) = (Ea/R)(1/T₁ − 1/T₂)</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Rate Constant k₁</label>
          <input class="pc-input" data-bind="arr.k1" value="${r(t.arr.k1)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="arr.T1" value="${r(t.arr.T1)}" />
            <select class="pc-select" data-bind="arr.T1Unit">${S(["C","K"],t.arr.T1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Rate Constant k₂</label>
          <input class="pc-input" data-bind="arr.k2" value="${r(t.arr.k2)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="arr.T2" value="${r(t.arr.T2)}" />
            <select class="pc-select" data-bind="arr.T2Unit">${S(["C","K"],t.arr.T2Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Activation Energy Ea (kJ/mol)</label>
          <input class="pc-input" data-bind="arr.EaKJ" value="${r(t.arr.EaKJ)}" placeholder="blank to solve" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-arr">Solve Arrhenius</button>
      </div>
      ${t.arrError?`<div class="pc-error">${r(t.arrError)}</div>`:""}
      ${t.arrResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.arrResultText)}</div>
          <div class="pc-result-grid">
            ${t.arrExtra.map(([e,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(e)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-arr">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-arr">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>
  `}function Me(){const e=lt(),a=Y();return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Pinned Lab Calculations</h3>
        <span class="pc-formula-tag">Synced · Schema v2</span>
      </div>
      <p class="pc-hint">Tap Open to reload any calculation live into its calculator with all inputs and units restored.</p>
      ${e.length===0?'<p class="pc-hint">No pinned calculations yet. Solve any formula, dilution, buffer, or kinetics calculation and tap Pin.</p>':e.map(l=>`
          <div class="pc-list-item">
            <div style="min-width:0;flex:1">
              <div style="font-weight:600;font-size:13px;color:var(--text)">${r(l.title)}</div>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald);margin-top:2px">${r(l.resultSummary)}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${r(l.calcType)} · ${new Date(l.updatedAt).toLocaleString()}</div>
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm pc-btn--primary" data-action="open-pin" data-id="${r(l.id)}">Open</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-pin" data-id="${r(l.id)}">Log</button>
              <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-pin" data-id="${r(l.id)}">Delete</button>
            </div>
          </div>
        `).join("")}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Custom Reagents &amp; Constants</h3>
        <span class="pc-formula-tag">Quick-Picks</span>
      </div>
      <p class="pc-hint">Save frequently used lab reagents (MW, stock M, or buffer pKa) to surface them as one-tap quick-picks.</p>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Name</label>
          <input class="pc-input" data-bind="newConstName" value="${r(t.newConstName)}" placeholder="e.g. EDTA Stock" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Type</label>
          <select class="pc-select" data-bind="newConstKind" style="width:100%">
            <option value="reagent_mw"${t.newConstKind==="reagent_mw"?" selected":""}>Reagent Molar Mass (g/mol)</option>
            <option value="stock_molarity"${t.newConstKind==="stock_molarity"?" selected":""}>Stock Concentration (M)</option>
            <option value="buffer_pka"${t.newConstKind==="buffer_pka"?" selected":""}>Custom Buffer pKa</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Formula (optional)</label>
          <input class="pc-input" data-bind="newConstFormula" value="${r(t.newConstFormula)}" placeholder="e.g. C10H16N2O8" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Numeric Value</label>
          <input class="pc-input" data-bind="newConstValue" value="${r(t.newConstValue)}" placeholder="e.g. 292.24" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="add-const">Add Reagent Preset</button>
      </div>
      ${a.map(l=>`
        <div class="pc-list-item">
          <div>
            <div style="font-weight:600;font-size:13px">${r(l.name)} ${l.formula?`<span style="color:var(--text-muted);font-family:var(--font-mono)">(${r(l.formula)})</span>`:""}</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald)">${l.value} ${r(l.unit)} · ${r(l.kind)}</div>
          </div>
          <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-const" data-id="${r(l.id)}">Remove</button>
        </div>
      `).join("")}
    </section>
  `}function we(e,a){if(e==="formulaInput")t.formulaInput=a;else if(e==="eqInput")t.eqInput=a;else if(e==="targetProductIdx")t.targetProductIdx=Number(a)||0;else if(e==="actualYieldAmount")t.actualYieldAmount=a;else if(e==="actualYieldUnit")t.actualYieldUnit=a;else if(e==="newConstName")t.newConstName=a;else if(e==="newConstKind")t.newConstKind=a;else if(e==="newConstFormula")t.newConstFormula=a;else if(e==="newConstValue")t.newConstValue=a;else if(e.startsWith("dil."))t.dil[e.slice(4)]=a;else if(e.startsWith("mol."))t.mol[e.slice(4)]=a;else if(e.startsWith("buf."))t.buf[e.slice(4)]=a;else if(e.startsWith("gibbs."))t.gibbs[e.slice(6)]=a;else if(e.startsWith("eqK."))t.eqK[e.slice(4)]=a;else if(e.startsWith("kin.")){const l=e.slice(4);l==="order"?t.kin.order=Number(a):t.kin[l]=a}else e.startsWith("arr.")&&(t.arr[e.slice(4)]=a)}function T(){if(!G)return;const e=lt().length;let a="";t.tab==="stoich"?a=xe():t.tab==="solutions"?a=ke():t.tab==="thermo"?a=Te():a=Me(),G.innerHTML=`
    <div id="pchem-root">
      ${t.transferNote?`<div class="pc-transfer-banner"><span>From Lab Scanner: ${r(t.transferNote)}</span><button type="button" class="pc-btn pc-btn--sm" data-action="dismiss-transfer">Dismiss</button></div>`:""}
      <div class="pc-tabs" role="tablist" aria-label="Physical Chemistry tools">
        <button type="button" role="tab" aria-selected="${t.tab==="stoich"}" class="pc-tab ${t.tab==="stoich"?"active":""}" data-action="set-tab" data-tab="stoich">Stoich</button>
        <button type="button" role="tab" aria-selected="${t.tab==="solutions"}" class="pc-tab ${t.tab==="solutions"?"active":""}" data-action="set-tab" data-tab="solutions">Solutions</button>
        <button type="button" role="tab" aria-selected="${t.tab==="thermo"}" class="pc-tab ${t.tab==="thermo"?"active":""}" data-action="set-tab" data-tab="thermo">Thermo</button>
        <button type="button" role="tab" aria-selected="${t.tab==="pinned"}" class="pc-tab ${t.tab==="pinned"?"active":""}" data-action="set-tab" data-tab="pinned">Pinned ${e>0?`<span class="pc-badge">${e}</span>`:""}</button>
      </div>
      ${a}
    </div>
  `,Ee(G),Ce(G)}function Ee(e){let a=0;e.querySelectorAll(".pc-field").forEach(l=>{var u;const s=l.querySelector("label.pc-label"),n=Array.from(l.querySelectorAll("input, select"));if(!n.length)return;const i=((u=s==null?void 0:s.textContent)==null?void 0:u.trim())||"Field",o=n[0];o.id||(o.id=`pc-ctl-${++a}`),o.name||(o.name=o.dataset.bind||o.id),s&&!s.htmlFor&&(s.htmlFor=o.id);for(let d=1;d<n.length;d++){const m=n[d];m.id||(m.id=`pc-ctl-${++a}`),m.name||(m.name=m.dataset.bind||m.id),m.getAttribute("aria-label")||m.setAttribute("aria-label",m.tagName==="SELECT"?`${i} unit`:i)}}),e.querySelectorAll("input, select").forEach(l=>{var n,i,o;if(l.id||(l.id=`pc-ctl-${++a}`),l.name||(l.name=l.dataset.bind||l.id),!!!e.querySelector(`label[for="${l.id}"]`)&&!l.getAttribute("aria-label")){const u=(o=(i=(n=l.closest(".pc-card"))==null?void 0:n.querySelector(".pc-card-title"))==null?void 0:i.textContent)==null?void 0:o.trim(),d=l instanceof HTMLInputElement&&l.placeholder||u||l.dataset.bind||"Input";l.setAttribute("aria-label",d)}})}function Ce(e){var a,l;e.querySelectorAll("[data-bind]").forEach(s=>{const n=s.tagName==="SELECT"?"change":"input";s.addEventListener(n,()=>{we(s.dataset.bind,s.value)})}),(a=e.querySelector('[data-action="pick-lab-yield"]'))==null||a.addEventListener("change",s=>{const n=s.target.value;if(n){const[i,o]=n.split("|");t.actualYieldAmount=i,["g","mg","kg"].includes(o)&&(t.actualYieldUnit=o),T()}}),e.querySelectorAll("[data-reactant-amt]").forEach(s=>{s.addEventListener("input",()=>{const n=Number(s.dataset.reactantAmt);t.reactantAmounts[n]&&(t.reactantAmounts[n].amount=s.value)})}),e.querySelectorAll("[data-reactant-unit]").forEach(s=>{s.addEventListener("change",()=>{const n=Number(s.dataset.reactantUnit);t.reactantAmounts[n]&&(t.reactantAmounts[n].unit=s.value)})}),(l=e.querySelector('[data-action="pick-pka"]'))==null||l.addEventListener("change",s=>{const n=s.target.value;n&&(t.buf.pKa=n,T())}),e.querySelectorAll("[data-action]").forEach(s=>{s.tagName!=="SELECT"&&s.addEventListener("click",()=>{var i,o,u,d,m,y,v,h;const n=s.dataset.action;if(n==="set-tab")t.tab=s.dataset.tab||"stoich",T();else if(n==="dismiss-transfer")t.transferNote=null,T();else if(n==="preset-formula")t.formulaInput=s.dataset.val||"",Z(),T();else if(n==="run-formula")Z(),T();else if(n==="pin-formula"&&t.formulaResult)R("formula",`MW: ${t.formulaResult.input}`,{formula:t.formulaResult.input},{},`${t.formulaResult.molarMass.toFixed(3)} g/mol`);else if(n==="log-formula"&&t.formulaResult)L(`Molar Mass (${t.formulaResult.input})`,`${t.formulaResult.molarMass.toFixed(3)} g/mol`,t.formulaResult.breakdown.map(p=>[p.symbol,`${p.count} atoms · ${p.massPercent.toFixed(2)}%`]));else if(n==="use-mw-molarity"&&t.formulaResult)t.mol.formula=t.formulaResult.input,t.mol.molarMass=t.formulaResult.molarMass.toFixed(3),t.tab="solutions",T();else if(n==="preset-eq")t.eqInput=s.dataset.val||"",st(),T();else if(n==="run-balance")st(),T();else if(n==="run-stoich")Ht(),T();else if(n==="pin-stoich"&&t.balanced&&t.stoichResult){const p={equation:t.balanced.formatted,targetProductIdx:t.targetProductIdx,actualYieldAmount:t.actualYieldAmount},$={actualYieldUnit:t.actualYieldUnit};t.reactantAmounts.forEach((b,c)=>{p[`r_${c}`]=b.amount,$[`r_${c}`]=b.unit}),R("stoichiometry",`Yield: ${t.stoichResult.targetProduct.formula}`,p,$,`Limiting: ${t.stoichResult.limitingFormula} · Theo: ${k(t.stoichResult.targetProduct.theoreticalYieldGrams)} g`)}else if(n==="log-stoich"&&t.balanced&&t.stoichResult){const p=t.stoichResult.targetProduct;L(`Stoichiometry (${t.balanced.formatted})`,`Theoretical ${p.formula} = ${k(p.theoreticalYieldGrams)} g (${k(p.theoreticalYieldMol)} mol)`,[["Limiting Reagent",t.stoichResult.limitingFormula],...p.percentYield!==null?[["Percent Yield",`${p.percentYield.toFixed(1)}%`]]:[]])}else if(n==="preset-stock")t.dil.c1=s.dataset.val||"",t.dil.c1Unit=s.dataset.unit||"M",T();else if(n==="run-dil")pt(),T();else if(n==="pin-dil"&&t.dilResultText)R("dilution",`Dilution (${t.dil.c1||"?"}→${t.dil.c2||"?"})`,{c1:t.dil.c1,v1:t.dil.v1,c2:t.dil.c2,v2:t.dil.v2},{c1Unit:t.dil.c1Unit,v1Unit:t.dil.v1Unit,c2Unit:t.dil.c2Unit,v2Unit:t.dil.v2Unit},t.dilResultText);else if(n==="log-dil"&&t.dilResultText)L("Dilution (C₁V₁ = C₂V₂)",t.dilResultText,t.dilExtra);else if(n==="lookup-mol-mw"){try{const p=D(t.mol.formula);t.mol.molarMass=p.molarMass.toFixed(3),t.molError=null}catch(p){t.molError=p instanceof Error?p.message:"Invalid formula"}T()}else if(n==="preset-mw")t.mol.formula=s.dataset.name||"",t.mol.molarMass=s.dataset.val||"",T();else if(n==="run-mol")bt(),T();else if(n==="pin-mol"&&t.molResultText)R("molarity",`Molarity: ${t.mol.formula||"Solution"}`,{formula:t.mol.formula,mass:t.mol.mass,molarMass:t.mol.molarMass,volume:t.mol.volume,molarity:t.mol.molarity,solventKg:t.mol.solventKg},{massUnit:t.mol.massUnit,volumeUnit:t.mol.volumeUnit,molarityUnit:t.mol.molarityUnit},t.molResultText);else if(n==="log-mol"&&t.molResultText)L(`Molarity (${t.mol.formula||"Solution"})`,t.molResultText,t.molExtra);else if(n==="run-buf")ft(),T();else if(n==="pin-buf"&&t.bufResultText)R("buffer",`Buffer (pKa ${t.buf.pKa||"?"})`,{pH:t.buf.pH,pKa:t.buf.pKa,baseConc:t.buf.baseConc,acidConc:t.buf.acidConc},{baseUnit:t.buf.baseUnit,acidUnit:t.buf.acidUnit},t.bufResultText);else if(n==="log-buf"&&t.bufResultText)L("Buffer pH (Henderson-Hasselbalch)",t.bufResultText,t.bufExtra);else if(n==="run-gibbs")Rt(),T();else if(n==="pin-gibbs"&&t.gibbsResultText)R("gibbs",`Gibbs (${t.gibbsResultText})`,{dG:t.gibbs.dG,dH:t.gibbs.dH,T:t.gibbs.T,dS:t.gibbs.dS},{dGUnit:t.gibbs.dGUnit,dHUnit:t.gibbs.dHUnit,TUnit:t.gibbs.TUnit,dSUnit:t.gibbs.dSUnit},t.gibbsResultText);else if(n==="log-gibbs"&&t.gibbsResultText)L("Gibbs Free Energy",t.gibbsResultText,t.gibbsExtra);else if(n==="run-eqk")At(),T();else if(n==="pin-eqk"&&t.eqKResultText)R("equilibrium",`Equilibrium (${t.eqKResultText})`,{dG0:t.eqK.dG0,T:t.eqK.T,K:t.eqK.K},{dG0Unit:t.eqK.dG0Unit,TUnit:t.eqK.TUnit},t.eqKResultText);else if(n==="log-eqk"&&t.eqKResultText)L("Equilibrium Constant",t.eqKResultText,t.eqKExtra);else if(n==="run-kin")zt(),T();else if(n==="pin-kin"&&t.kinResultText)R("kinetics",`Order ${t.kin.order} Kinetics`,{order:t.kin.order,a0:t.kin.a0,at:t.kin.at,k:t.kin.k,t:t.kin.t},{timeUnit:t.kin.timeUnit},t.kinResultText);else if(n==="log-kin"&&t.kinResultText)L(`Integrated Rate Law (Order ${t.kin.order})`,t.kinResultText,t.kinExtra);else if(n==="run-cmp-lookup")ye();else if(n==="apply-cmp-mw"){const p=t.cmpResults[Number(s.dataset.idx)];p&&(t.formulaInput=p.formula,t.mol.formula=p.formula,t.mol.molarMass=String(p.molar_mass),Z(),(i=f==null?void 0:f.showToast)==null||i.call(f,`Loaded ${p.formula} (${p.molar_mass} g/mol)`),T())}else if(n==="apply-cmp-pka"){const p=t.cmpResults[Number(s.dataset.idx)];p&&p.pka!==null&&(t.buf.pKa=String(p.pka),t.ab.pKa=String(p.pka),t.tab="solutions",(o=f==null?void 0:f.showToast)==null||o.call(f,`Loaded ${p.iupac_name} pKa ${p.pka}`),T())}else if(n==="apply-cmp-dhf"){const p=t.cmpResults[Number(s.dataset.idx)];p&&((u=p.thermo)==null?void 0:u.dHf_kJ_mol)!==void 0&&(t.gibbs.dH=String(p.thermo.dHf_kJ_mol),t.gibbs.dHUnit="kJ/mol",t.tab="thermo",(d=f==null?void 0:f.showToast)==null||d.call(f,`Loaded ΔHf° = ${p.thermo.dHf_kJ_mol} kJ/mol`),T())}else if(n==="run-ab")$e(),T();else if(n==="pin-ab"&&t.abResultText)R("acid_base",`Acid/Base (${t.ab.mode.replace("_"," ")})`,{...t.ab},{},t.abResultText);else if(n==="log-ab"&&t.abResultText)L(`Acid/Base pH (${t.ab.mode.replace("_"," ")})`,t.abResultText,t.abExtra);else if(n==="run-titr")Lt(),T();else if(n==="pin-titr"&&t.titrResultText)R("titration","Titration Equivalence",{rawText:t.titr.rawText},{},t.titrResultText);else if(n==="log-titr"&&t.titrResultText)L("Titration Curve Analysis",t.titrResultText,t.titrExtra);else if(n==="run-bl")Ft(),T();else if(n==="pin-bl"&&t.blResultText)R("beer_lambert",`Beer-Lambert (${t.bl.wavelengthNm||"spec"} nm)`,{...t.bl},{concUnit:t.bl.concUnit},t.blResultText);else if(n==="log-bl"&&t.blResultText)L("Beer-Lambert Calibration",t.blResultText,t.blExtra);else if(n==="start-kin-timer"&&t.kinHalfLifeMin)(m=f==null?void 0:f.startLabTimer)==null||m.call(f,{task:`Kinetics t½ (Order ${t.kin.order})`,durationMin:t.kinHalfLifeMin});else if(n==="run-arr")Nt(),T();else if(n==="pin-arr"&&t.arrResultText)R("arrhenius",`Arrhenius (${t.arrResultText})`,{k1:t.arr.k1,T1:t.arr.T1,k2:t.arr.k2,T2:t.arr.T2,EaKJ:t.arr.EaKJ},{T1Unit:t.arr.T1Unit,T2Unit:t.arr.T2Unit},t.arrResultText);else if(n==="log-arr"&&t.arrResultText)L("Arrhenius Activation Energy",t.arrResultText,t.arrExtra);else if(n==="open-pin"){const p=lt().find($=>$.id===s.dataset.id);p&&ge(p)}else if(n==="log-pin"){const p=lt().find($=>$.id===s.dataset.id);p&&L(p.title,p.resultSummary)}else if(n==="del-pin"){const p=s.dataset.id,$=Date.now();nt(b=>({...b,pinnedCalcs:(b.pinnedCalcs||[]).map(c=>c.id===p?{...c,deletedAt:$,updatedAt:$}:c)})),T()}else if(n==="add-const"){const p=t.newConstName.trim();let $=M(t.newConstValue);const b=t.newConstFormula.trim();if(!p){(y=f==null?void 0:f.showToast)==null||y.call(f,"Enter a reagent/constant name");return}if($===null&&t.newConstKind==="reagent_mw"&&b)try{$=Number(D(b).molarMass.toFixed(3))}catch{$=null}if($===null||$<=0){(v=f==null?void 0:f.showToast)==null||v.call(f,"Enter a valid positive value (or formula for MW)");return}const c=Kt("rc"),x=t.newConstKind==="reagent_mw"?"g/mol":t.newConstKind==="stock_molarity"?"M":"pKa",w={id:c,name:p,kind:t.newConstKind,formula:b,value:$,unit:x,updatedAt:Date.now(),deletedAt:null};nt(C=>({...C,customConstants:{...C.customConstants||{},[c]:w}})),t.newConstName="",t.newConstFormula="",t.newConstValue="",(h=f==null?void 0:f.showToast)==null||h.call(f,`Saved preset "${p}"`),T()}else if(n==="del-const"){const p=s.dataset.id;if(!p)return;const $=Date.now();nt(b=>{var x;const c=(x=b.customConstants)==null?void 0:x[p];return c?{...b,customConstants:{...b.customConstants,[p]:{...c,deletedAt:$,updatedAt:$}}}:b}),T()}})})}function Pt(e,a){var l,s;vt(),G=e,f=a,J=((l=a.getModuleState)==null?void 0:l.call(a))||{pinnedCalcs:[],customConstants:{}},at=((s=a.subscribe)==null?void 0:s.call(a,n=>{J=n||{pinnedCalcs:[],customConstants:{}},t.tab==="pinned"&&T()}))??null,a.initialSubRoute&&["stoich","solutions","thermo","pinned"].includes(a.initialSubRoute)&&(t.tab=a.initialSubRoute),T()}function vt(){at&&(at(),at=null),G&&(G.innerHTML="",G=null),f=null}function qt(e){["stoich","solutions","thermo","pinned"].includes(e)&&(t.tab=e,T())}function Ot(e){if(!e||typeof e!="object")return;const a=e;if(a.kind==="buffer"){t.tab="solutions",a.pH!==null&&a.pH!==void 0&&Number.isFinite(a.pH)&&(t.buf.pH=String(a.pH)),a.pKa!==null&&a.pKa!==void 0&&Number.isFinite(a.pKa)&&(t.buf.pKa=String(a.pKa)),a.concUnit&&(t.buf.acidUnit=a.concUnit,t.buf.baseUnit=a.concUnit),a.acidConc!==null&&a.acidConc!==void 0&&(t.buf.acidConc=String(a.acidConc)),a.baseConc!==null&&a.baseConc!==void 0&&(t.buf.baseConc=String(a.baseConc)),a.pH!==null&&a.pH!==void 0&&a.pKa!==null&&a.pKa!==void 0&&a.acidConc&&!a.baseConc?t.buf.baseConc="":a.pH!==null&&a.pH!==void 0&&a.pKa!==null&&a.pKa!==void 0&&a.acidConc&&a.baseConc&&(t.buf.pH=""),ft();const i=a.tempC!==null&&a.tempC!==void 0?` · ${a.tempC} °C`:"";t.transferNote=`Loaded buffer data (${a.label||"Lab note"}${i}) into Henderson-Hasselbalch solver.`,T();return}if(a.kind==="titration"&&Array.isArray(a.points)&&a.points.length>=2){t.tab="solutions",t.titr.rawText=a.points.map(i=>`${i.volumeMl} mL  ${i.pH}`).join(`
`),Lt(),t.transferNote=`Loaded ${a.points.length} titration points (${a.label||"Lab note"}) into Titration Analyzer.`,T();return}if(a.kind==="beer_lambert"&&Array.isArray(a.standards)&&a.standards.length>=2){t.tab="solutions",t.bl.rawText=a.standards.map(i=>`${i.conc}  ${i.abs}`).join(`
`),a.concUnit&&["uM","mM","M"].includes(a.concUnit)&&(t.bl.concUnit=a.concUnit),a.wavelengthNm!==null&&a.wavelengthNm!==void 0&&(t.bl.wavelengthNm=String(a.wavelengthNm)),a.unknownAbs!==null&&a.unknownAbs!==void 0&&(t.bl.unknownAbs=String(a.unknownAbs)),Ft(),t.transferNote=`Loaded ${a.standards.length} calibration standards into Beer-Lambert curve.`,T();return}if(a.kind==="molarity"){if(t.tab="solutions",a.mass!==null&&a.mass!==void 0&&(t.mol.mass=String(a.mass)),a.massUnit&&(t.mol.massUnit=a.massUnit),a.volume!==null&&a.volume!==void 0&&(t.mol.volume=String(a.volume)),a.volumeUnit&&(t.mol.volumeUnit=a.volumeUnit),a.formula){t.mol.formula=a.formula;try{t.mol.molarMass=D(a.formula).molarMass.toFixed(3)}catch{}}t.mol.molarity="",bt(),t.transferNote=`Loaded solution prep (${a.formula||a.label||"Lab note"}) into Molarity calculator.`,T();return}if(a.kind==="dilution"){t.tab="solutions",a.c1!==null&&a.c1!==void 0&&(t.dil.c1=String(a.c1)),a.c1Unit&&(t.dil.c1Unit=a.c1Unit),a.v1!==null&&a.v1!==void 0&&(t.dil.v1=String(a.v1)),a.v1Unit&&(t.dil.v1Unit=a.v1Unit),a.v2!==null&&a.v2!==void 0&&(t.dil.v2=String(a.v2)),a.v2Unit&&(t.dil.v2Unit=a.v2Unit),t.dil.c2=a.c2!==null&&a.c2!==void 0?String(a.c2):"",a.c2Unit&&(t.dil.c2Unit=a.c2Unit),pt(),t.transferNote=`Loaded dilution (${a.label||"Lab note"}) into C₁V₁ = C₂V₂ calculator.`,T();return}if(a.kind==="formula"){t.tab="stoich",t.formulaInput=a.formula,Z(),t.transferNote=`Parsed formula ${a.formula} from Lab Note.`,T();return}if(a.kind==="equation"){t.tab="stoich",t.eqInput=a.equation,st(),t.transferNote="Balanced equation from Lab Note.",T();return}if(!("value"in a)||!Number.isFinite(a.value))return;const l=String(a.unit||"").trim(),s=l.toLowerCase(),n=a.sampleLabel?`${a.sampleLabel}: `:"";if(l==="g"||l==="mg"||l==="kg"||l==="ug"||l==="µg")t.tab="solutions",t.mol.mass=String(a.value),t.mol.massUnit=l==="µg"?"ug":l,t.mol.molarity="",t.transferNote=`Loaded balance reading (${n}${a.value} ${l}) into Molarity mass.`;else if(s==="ph"){t.tab="solutions",t.buf.pH=String(a.value),t.buf.baseConc="",a.tempC!==null&&a.tempC!==void 0&&(t.ab.tempC=String(a.tempC));const i=a.tempC!==null&&a.tempC!==void 0&&Math.abs(a.tempC-25)>2?` (Temp ${a.tempC} °C — check Tris dpKa/dT ≈ −0.028/°C)`:"";t.transferNote=`Loaded pH meter reading (${n}pH ${a.value}${i}) into Buffer calculator.`}else l==="mL"||l==="uL"||l==="µL"||l==="L"?(t.tab="solutions",t.dil.v1=String(a.value),t.dil.v1Unit=l==="µL"?"uL":l,t.transferNote=`Loaded volume (${n}${a.value} ${l}) into Dilution V₁.`):l==="Abs"||l==="%T"?(t.tab="solutions",t.bl.unknownAbs=String(a.value),a.wavelengthNm!==null&&a.wavelengthNm!==void 0&&(t.bl.wavelengthNm=String(a.wavelengthNm)),t.transferNote=`Loaded spectrophotometer reading (${n}${a.value} ${l}) into Beer-Lambert unknown.`):l==="°C"||l==="C"||l==="K"?(t.tab="thermo",t.gibbs.T=String(a.value),t.gibbs.TUnit=l==="K"?"K":"C",t.gibbs.dG="",t.transferNote=`Loaded temperature (${n}${a.value} ${l}) into Gibbs calculator.`):t.transferNote=`Received lab reading: ${n}${a.value} ${l}`;T()}if(typeof window<"u"){const e=window;e.StoichModules=e.StoichModules||{},e.StoichModules.pchem={mount:Pt,unmount:vt,setSubRoute:qt,receiveTransfer:Ot}}return F.mount=Pt,F.receiveTransfer=Ot,F.setSubRoute=qt,F.unmount=vt,Object.defineProperty(F,Symbol.toStringTag,{value:"Module"}),F})({});
