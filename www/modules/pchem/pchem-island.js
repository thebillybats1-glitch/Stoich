var StoichPchemBundle=(function(S){"use strict";var he=Object.defineProperty;var ge=(S,P,q)=>P in S?he(S,P,{enumerable:!0,configurable:!0,writable:!0,value:q}):S[P]=q;var W=(S,P,q)=>ge(S,typeof P!="symbol"?P+"":P,q);const q=Object.fromEntries([{z:1,symbol:"H",name:"Hydrogen",mass:1.008},{z:2,symbol:"He",name:"Helium",mass:4.0026},{z:3,symbol:"Li",name:"Lithium",mass:6.94},{z:4,symbol:"Be",name:"Beryllium",mass:9.0122},{z:5,symbol:"B",name:"Boron",mass:10.81},{z:6,symbol:"C",name:"Carbon",mass:12.011},{z:7,symbol:"N",name:"Nitrogen",mass:14.007},{z:8,symbol:"O",name:"Oxygen",mass:15.999},{z:9,symbol:"F",name:"Fluorine",mass:18.998},{z:10,symbol:"Ne",name:"Neon",mass:20.18},{z:11,symbol:"Na",name:"Sodium",mass:22.99},{z:12,symbol:"Mg",name:"Magnesium",mass:24.305},{z:13,symbol:"Al",name:"Aluminium",mass:26.982},{z:14,symbol:"Si",name:"Silicon",mass:28.085},{z:15,symbol:"P",name:"Phosphorus",mass:30.974},{z:16,symbol:"S",name:"Sulfur",mass:32.06},{z:17,symbol:"Cl",name:"Chlorine",mass:35.45},{z:18,symbol:"Ar",name:"Argon",mass:39.948},{z:19,symbol:"K",name:"Potassium",mass:39.098},{z:20,symbol:"Ca",name:"Calcium",mass:40.078},{z:21,symbol:"Sc",name:"Scandium",mass:44.956},{z:22,symbol:"Ti",name:"Titanium",mass:47.867},{z:23,symbol:"V",name:"Vanadium",mass:50.942},{z:24,symbol:"Cr",name:"Chromium",mass:51.996},{z:25,symbol:"Mn",name:"Manganese",mass:54.938},{z:26,symbol:"Fe",name:"Iron",mass:55.845},{z:27,symbol:"Co",name:"Cobalt",mass:58.933},{z:28,symbol:"Ni",name:"Nickel",mass:58.693},{z:29,symbol:"Cu",name:"Copper",mass:63.546},{z:30,symbol:"Zn",name:"Zinc",mass:65.38},{z:31,symbol:"Ga",name:"Gallium",mass:69.723},{z:32,symbol:"Ge",name:"Germanium",mass:72.63},{z:33,symbol:"As",name:"Arsenic",mass:74.922},{z:34,symbol:"Se",name:"Selenium",mass:78.971},{z:35,symbol:"Br",name:"Bromine",mass:79.904},{z:36,symbol:"Kr",name:"Krypton",mass:83.798},{z:37,symbol:"Rb",name:"Rubidium",mass:85.468},{z:38,symbol:"Sr",name:"Strontium",mass:87.62},{z:39,symbol:"Y",name:"Yttrium",mass:88.906},{z:40,symbol:"Zr",name:"Zirconium",mass:91.224},{z:41,symbol:"Nb",name:"Niobium",mass:92.906},{z:42,symbol:"Mo",name:"Molybdenum",mass:95.95},{z:43,symbol:"Tc",name:"Technetium",mass:98},{z:44,symbol:"Ru",name:"Ruthenium",mass:101.07},{z:45,symbol:"Rh",name:"Rhodium",mass:102.91},{z:46,symbol:"Pd",name:"Palladium",mass:106.42},{z:47,symbol:"Ag",name:"Silver",mass:107.87},{z:48,symbol:"Cd",name:"Cadmium",mass:112.41},{z:49,symbol:"In",name:"Indium",mass:114.82},{z:50,symbol:"Sn",name:"Tin",mass:118.71},{z:51,symbol:"Sb",name:"Antimony",mass:121.76},{z:52,symbol:"Te",name:"Tellurium",mass:127.6},{z:53,symbol:"I",name:"Iodine",mass:126.9},{z:54,symbol:"Xe",name:"Xenon",mass:131.29},{z:55,symbol:"Cs",name:"Cesium",mass:132.91},{z:56,symbol:"Ba",name:"Barium",mass:137.33},{z:57,symbol:"La",name:"Lanthanum",mass:138.91},{z:58,symbol:"Ce",name:"Cerium",mass:140.12},{z:59,symbol:"Pr",name:"Praseodymium",mass:140.91},{z:60,symbol:"Nd",name:"Neodymium",mass:144.24},{z:61,symbol:"Pm",name:"Promethium",mass:145},{z:62,symbol:"Sm",name:"Samarium",mass:150.36},{z:63,symbol:"Eu",name:"Europium",mass:151.96},{z:64,symbol:"Gd",name:"Gadolinium",mass:157.25},{z:65,symbol:"Tb",name:"Terbium",mass:158.93},{z:66,symbol:"Dy",name:"Dysprosium",mass:162.5},{z:67,symbol:"Ho",name:"Holmium",mass:164.93},{z:68,symbol:"Er",name:"Erbium",mass:167.26},{z:69,symbol:"Tm",name:"Thulium",mass:168.93},{z:70,symbol:"Yb",name:"Ytterbium",mass:173.05},{z:71,symbol:"Lu",name:"Lutetium",mass:174.97},{z:72,symbol:"Hf",name:"Hafnium",mass:178.49},{z:73,symbol:"Ta",name:"Tantalum",mass:180.95},{z:74,symbol:"W",name:"Tungsten",mass:183.84},{z:75,symbol:"Re",name:"Rhenium",mass:186.21},{z:76,symbol:"Os",name:"Osmium",mass:190.23},{z:77,symbol:"Ir",name:"Iridium",mass:192.22},{z:78,symbol:"Pt",name:"Platinum",mass:195.08},{z:79,symbol:"Au",name:"Gold",mass:196.97},{z:80,symbol:"Hg",name:"Mercury",mass:200.59},{z:81,symbol:"Tl",name:"Thallium",mass:204.38},{z:82,symbol:"Pb",name:"Lead",mass:207.2},{z:83,symbol:"Bi",name:"Bismuth",mass:208.98},{z:84,symbol:"Po",name:"Polonium",mass:209},{z:85,symbol:"At",name:"Astatine",mass:210},{z:86,symbol:"Rn",name:"Radon",mass:222},{z:87,symbol:"Fr",name:"Francium",mass:223},{z:88,symbol:"Ra",name:"Radium",mass:226},{z:89,symbol:"Ac",name:"Actinium",mass:227},{z:90,symbol:"Th",name:"Thorium",mass:232.04},{z:91,symbol:"Pa",name:"Protactinium",mass:231.04},{z:92,symbol:"U",name:"Uranium",mass:238.03},{z:93,symbol:"Np",name:"Neptunium",mass:237},{z:94,symbol:"Pu",name:"Plutonium",mass:244},{z:95,symbol:"Am",name:"Americium",mass:243},{z:96,symbol:"Cm",name:"Curium",mass:247},{z:97,symbol:"Bk",name:"Berkelium",mass:247},{z:98,symbol:"Cf",name:"Californium",mass:251},{z:99,symbol:"Es",name:"Einsteinium",mass:252},{z:100,symbol:"Fm",name:"Fermium",mass:257},{z:101,symbol:"Md",name:"Mendelevium",mass:258},{z:102,symbol:"No",name:"Nobelium",mass:259},{z:103,symbol:"Lr",name:"Lawrencium",mass:266},{z:104,symbol:"Rf",name:"Rutherfordium",mass:267},{z:105,symbol:"Db",name:"Dubnium",mass:268},{z:106,symbol:"Sg",name:"Seaborgium",mass:269},{z:107,symbol:"Bh",name:"Bohrium",mass:270},{z:108,symbol:"Hs",name:"Hassium",mass:277},{z:109,symbol:"Mt",name:"Meitnerium",mass:278},{z:110,symbol:"Ds",name:"Darmstadtium",mass:281},{z:111,symbol:"Rg",name:"Roentgenium",mass:282},{z:112,symbol:"Cn",name:"Copernicium",mass:285},{z:113,symbol:"Nh",name:"Nihonium",mass:286},{z:114,symbol:"Fl",name:"Flerovium",mass:289},{z:115,symbol:"Mc",name:"Moscovium",mass:290},{z:116,symbol:"Lv",name:"Livermorium",mass:293},{z:117,symbol:"Ts",name:"Tennessine",mass:294},{z:118,symbol:"Og",name:"Oganesson",mass:294}].map(t=>[t.symbol,t])),lt={"(":")","[":"]","{":"}"},gt=new Set([")","]","}"]),Gt={"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9"};function Ot(t){let a=t.trim();return a=a.replace(/[₀-₉]/g,s=>Gt[s]??s),a=a.replace(/\^\{?[0-9]*[+-]\}?$/u,""),a=a.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]$/u,""),a=a.replace(/[+-]$/u,""),a.replace(/\s+/g,"")}function It(t){const a=[];let s=0,l=0;for(let n=0;n<t.length;n++){const i=t[n];if(i in lt)l++;else if(gt.has(i))l=Math.max(0,l-1);else if(l===0){if(i==="·"||i==="•"||i==="*")a.push(t.slice(s,n)),s=n+1;else if(i==="."){const o=n>0?t[n-1]:"",c=n+1<t.length?t[n+1]:"";/[0-9]/.test(o)&&/[0-9]/.test(c)&&n>=2&&/[A-Za-z)\]}]/.test(t[n-2])&&o==="0"||(a.push(t.slice(s,n)),s=n+1)}}}return a.push(t.slice(s)),a}function nt(t,a,s){for(const[l,n]of Object.entries(a))t[l]=(t[l]??0)+n*s}function Jt(t){if(!t)throw new Error("Empty hydrate segment in chemical formula.");let a=0;const s=t.length;function l(u){const d=a;let b=!1;for(;a<s;){const g=t[a];if(g>="0"&&g<="9")a++;else if(g==="."&&!b)b=!0,a++;else break}if(a===d)return 1;const p=Number(t.slice(d,a));if(!Number.isFinite(p)||p<=0)throw new Error(`Invalid multiplier "${t.slice(d,a)}" in formula.`);return p}const n=t[0]>="0"&&t[0]<="9"?l():1;if(a>=s)throw new Error(`Missing chemical species after coefficient in "${t}".`);function i(u){const d={};for(;a<s;){const b=t[a];if(gt.has(b)){if(u===null)throw new Error(`Unmatched closing bracket "${b}" in "${t}".`);if(b!==u)throw new Error(`Mismatched bracket: expected "${u}" but found "${b}".`);return a++,d}if(b in lt){const p=lt[b];a++;const g=i(p);if(Object.keys(g).length===0)throw new Error(`Empty bracket group "${b}${p}" in "${t}".`);const U=l();nt(d,g,U);continue}if(b>="A"&&b<="Z"){let p=b;if(a++,a<s&&t[a]>="a"&&t[a]<="z"&&(p+=t[a],a++),!q[p])throw new Error(`Unknown chemical element symbol "${p}".`);const g=l();d[p]=(d[p]??0)+g;continue}throw new Error(`Unexpected character "${b}" at position ${a+1} in "${t}".`)}if(u!==null)throw new Error(`Missing closing bracket "${u}" in "${t}".`);return d}const o=i(null),c={};return nt(c,o,n),c}function _(t){const a=String(t??"").trim();if(!a)throw new Error("Enter a chemical formula (e.g., CuSO4·5H2O or [Co(NH3)6]Cl3).");const s=Ot(a);if(!s)throw new Error("Invalid chemical formula.");const l=It(s),n={};for(const u of l){const d=Jt(u);nt(n,d,1)}const i=Object.keys(n);if(i.length===0)throw new Error("No elements found in chemical formula.");let o=0;for(const u of i)o+=q[u].mass*n[u];const c=i.map(u=>{const d=q[u],b=n[u],p=d.mass*b,g=o>0?p/o*100:0;return{symbol:u,name:d.name,count:b,massContribution:p,massPercent:g}});return{input:a,normalized:s,counts:n,molarMass:o,breakdown:c}}function Z(t){return t<0n?-t:t}function it(t,a){let s=Z(t),l=Z(a);for(;l!==0n;){const n=s%l;s=l,l=n}return s===0n?1n:s}function _t(t,a){return t===0n||a===0n?0n:Z(t/it(t,a)*a)}const R=class R{constructor(a,s=1n){W(this,"num");W(this,"den");if(s===0n)throw new Error("Division by zero in rational solver.");if(a===0n){this.num=0n,this.den=1n;return}const l=s<0n?-1n:1n,n=it(a,s);this.num=l*a/n,this.den=Z(s)/n}isZero(){return this.num===0n}neg(){return new R(-this.num,this.den)}add(a){return new R(this.num*a.den+a.num*this.den,this.den*a.den)}sub(a){return new R(this.num*a.den-a.num*this.den,this.den*a.den)}mul(a){return new R(this.num*a.num,this.den*a.den)}div(a){if(a.isZero())throw new Error("Division by zero in rational solver.");return new R(this.num*a.den,this.den*a.num)}};W(R,"ZERO",new R(0n,1n)),W(R,"ONE",new R(1n,1n));let D=R;function yt(t){const a=t.trim(),s=a.match(/^\d+\s*(.+)$/);return s?s[1].trim():a}function $t(t){const a=[];let s=0,l=0;for(let i=0;i<t.length;i++){const o=t[i];if(o==="("||o==="["||o==="{")l++;else if(o===")"||o==="]"||o==="}")l=Math.max(0,l-1);else if(o==="+"&&l===0){const c=t.slice(s,i).trim(),u=t.slice(i+1).trim();if(c.length>0&&u.length>0&&!c.endsWith("^")){const d=t[i+1];if(d===" "||d==="	"||/[A-Za-z0-9(\[{]/.test(d)){if(u.startsWith("+"))continue;a.push(c),s=i+1}}}}const n=t.slice(s).trim();return n&&a.push(n),a}function Tt(t){const a=String(t??"").trim();if(!a)throw new Error("Enter a reaction (e.g., Fe2O3 + CO -> Fe + CO2).");const s=a.match(/\s*(?:->|=>|→|⇌|=)\s*/);if(!s||s.index===void 0)throw new Error("Equation must include a reaction arrow (->, =>, →, or =).");const l=a.slice(0,s.index).trim(),n=a.slice(s.index+s[0].length).trim();if(!l||!n)throw new Error("Both reactants and products are required.");const i=$t(l).map(yt),o=$t(n).map(yt);if(i.length===0||o.length===0)throw new Error("Provide at least one reactant and one product.");const c=i.map(m=>_(m)),u=o.map(m=>_(m)),d=new Set,b=new Set;c.forEach(m=>Object.keys(m.counts).forEach(T=>d.add(T))),u.forEach(m=>Object.keys(m.counts).forEach(T=>b.add(T)));for(const m of d)if(!b.has(m))throw new Error(`Element "${m}" appears in reactants but is missing from products.`);for(const m of b)if(!d.has(m))throw new Error(`Element "${m}" appears in products but is missing from reactants.`);const p=Array.from(d).sort(),g=c.length,U=g+u.length,w=[...c,...u],y=p.map(m=>w.map((T,V)=>{const k=T.counts[m]??0,L=BigInt(Math.round(k*1e4)),O=new D(L,10000n);return V<g?O:O.neg()})),C=y.length,K=U,A=[];let x=0;for(let m=0;m<K&&x<C;m++){let T=-1;for(let k=x;k<C;k++)if(!y[k][m].isZero()){T=k;break}if(T===-1)continue;if(T!==x){const k=y[x];y[x]=y[T],y[T]=k}const V=y[x][m];for(let k=m;k<K;k++)y[x][k]=y[x][k].div(V);for(let k=0;k<C;k++)if(k!==x&&!y[k][m].isZero()){const L=y[k][m];for(let O=m;O<K;O++)y[k][O]=y[k][O].sub(L.mul(y[x][O]))}A.push(m),x++}const M=new Set(A),z=[];for(let m=0;m<K;m++)M.has(m)||z.push(m);if(z.length===0)throw new Error("This reaction has no non-trivial balanced solution.");if(z.length>1)throw new Error("Equation has multiple independent solutions (underdetermined system). Split into individual reactions.");const at=z[0],st=Array.from({length:K},()=>D.ZERO);st[at]=D.ONE;for(let m=0;m<A.length;m++){const T=A[m];st[T]=y[m][at].neg()}let pt=1n;for(const m of st)pt=_t(pt,m.den);let G=st.map(m=>m.num*pt/m.den);if(G[0]<0n&&(G=G.map(m=>-m)),G.some(m=>m<=0n))throw new Error("Cannot balance with strictly positive stoichiometric coefficients. Check reactants and products.");let ft=G[0];for(let m=1;m<G.length;m++)ft=it(ft,G[m]);const qt=G.map(m=>Number(m/ft)),vt=i.map((m,T)=>({formula:m,coefficient:qt[T],parsed:c[T]})),ht=o.map((m,T)=>({formula:m,coefficient:qt[g+T],parsed:u[T]}));for(const m of p){const T=vt.reduce((k,L)=>k+L.coefficient*(L.parsed.counts[m]??0),0),V=ht.reduce((k,L)=>k+L.coefficient*(L.parsed.counts[m]??0),0);if(Math.abs(T-V)>1e-6)throw new Error(`Conservation check failed for element "${m}".`)}const Nt=m=>m.map(T=>T.coefficient===1?T.formula:`${T.coefficient} ${T.formula}`).join(" + ");return{reactants:vt,products:ht,formatted:`${Nt(vt)} → ${Nt(ht)}`}}function Dt(t,a,s){if(!Number.isFinite(t)||t<0)throw new Error("Amount must be a non-negative number.");if(a==="mol")return t;if(a==="mmol")return t*.001;if(s<=0)throw new Error("Invalid molar mass.");return a==="g"?t/s:a==="mg"?t*.001/s:a==="kg"?t*1e3/s:t/s}function Yt(t,a,s){return a==="g"?t:a==="mg"?t*.001:a==="kg"?t*1e3:a==="mol"?t*s:t*.001*s}function Bt(t,a,s,l){if(s<0||s>=t.products.length)throw new Error("Invalid target product selection.");const n=t.reactants.map((w,y)=>{const C=a[y];if(!C||!Number.isFinite(C.amount)||C.amount<=0)return null;const K=Dt(C.amount,C.unit,w.parsed.molarMass);return{idx:y,moles:K,equivalents:K/w.coefficient}}),i=n.filter(w=>w!==null);if(i.length===0)throw new Error("Enter a positive mass or mole amount for at least one reactant.");i.sort((w,y)=>w.equivalents-y.equivalents);const o=i[0],c=o.equivalents,u=t.reactants.map((w,y)=>{const C=n[y],K=C?C.moles:0,A=C?C.equivalents:0,x=y===o.idx,M=c*w.coefficient,z=C?Math.max(0,K-M):0,at=z*w.parsed.molarMass;return{formula:w.formula,coefficient:w.coefficient,molarMass:w.parsed.molarMass,molesProvided:K,reactionEquivalents:A,isLimiting:x,excessMoles:z,excessGrams:at}}),d=t.products[s],b=c*d.coefficient,p=b*d.parsed.molarMass;let g=null,U=null;return l&&Number.isFinite(l.amount)&&l.amount>=0&&(g=Yt(l.amount,l.unit,d.parsed.molarMass),U=p>0?g/p*100:null),{limitingIndex:o.idx,limitingFormula:t.reactants[o.idx].formula,reactionExtentMol:c,reactantSummaries:u,targetProduct:{formula:d.formula,coefficient:d.coefficient,molarMass:d.parsed.molarMass,theoreticalYieldMol:b,theoreticalYieldGrams:p,actualYieldGrams:g,percentYield:U}}}const kt={ug:1e-6,mg:.001,g:1,kg:1e3},Et={uL:1e-6,mL:.001,L:1},wt={uM:1e-6,mM:.001,M:1};function jt(t,a){return t*kt[a]}function Vt(t,a){return t/kt[a]}function ot(t,a){return t*Et[a]}function rt(t,a){return t/Et[a]}function Y(t,a){return t*wt[a]}function B(t,a){return t/wt[a]}function Wt(t){const a=[];if(t.c1===null&&a.push("c1"),t.v1===null&&a.push("v1"),t.c2===null&&a.push("c2"),t.v2===null&&a.push("v2"),a.length!==1)throw new Error("Leave exactly one field blank to solve C1V1 = C2V2.");const s=(u,d)=>{if(u!==null&&(!Number.isFinite(u)||u<=0))throw new Error(`${d} must be a positive number.`)};s(t.c1,"C1"),s(t.v1,"V1"),s(t.c2,"C2"),s(t.v2,"V2");const l=a[0];let n=t.c1!==null?Y(t.c1,t.c1Unit):0,i=t.v1!==null?ot(t.v1,t.v1Unit):0,o=t.c2!==null?Y(t.c2,t.c2Unit):0,c=t.v2!==null?ot(t.v2,t.v2Unit):0;return l==="c1"?n=o*c/i:l==="v1"?i=o*c/n:l==="c2"?o=n*i/c:c=n*i/o,{solvedField:l,c1:B(n,t.c1Unit),v1:rt(i,t.v1Unit),c2:B(o,t.c2Unit),v2:rt(c,t.v2Unit),c1M:n,v1L:i,c2M:o,v2L:c,dilutionFactor:o>0?n/o:0,solventToAddL:Math.max(0,c-i)}}function Zt(t){const a=[];if(t.mass===null&&a.push("mass"),t.molarMass===null&&a.push("molarMass"),t.volume===null&&a.push("volume"),t.molarity===null&&a.push("molarity"),a.length!==1)throw new Error("Leave exactly one field blank among Mass, Molar Mass, Volume, and Molarity.");for(const[p,g]of[[t.mass,"Mass"],[t.molarMass,"Molar mass"],[t.volume,"Volume"],[t.molarity,"Molarity"]])if(p!==null&&(!Number.isFinite(p)||p<=0))throw new Error(`${g} must be a positive number.`);const s=a[0];let l=t.mass!==null?jt(t.mass,t.massUnit):0,n=t.molarMass??0,i=t.volume!==null?ot(t.volume,t.volumeUnit):0,o=t.molarity!==null?Y(t.molarity,t.molarityUnit):0;s==="mass"?l=o*i*n:s==="molarMass"?n=l/(o*i):s==="volume"?i=l/(n*o):o=l/(n*i);const c=l/n,u=l*1e3/i,d=u*1e3,b=t.solventMassKg!==null&&t.solventMassKg!==void 0&&Number.isFinite(t.solventMassKg)&&t.solventMassKg>0?c/t.solventMassKg:null;return{solvedField:s,mass:Vt(l,t.massUnit),massG:l,molarMass:n,volume:rt(i,t.volumeUnit),volumeL:i,molarity:B(o,t.molarityUnit),molarityM:o,moles:c,ppmMgPerL:u,ppbUgPerL:d,molalityMolPerKg:b}}function Xt(t){const a=[];if(t.pH===null&&a.push("pH"),t.pKa===null&&a.push("pKa"),t.baseConc===null&&a.push("baseConc"),t.acidConc===null&&a.push("acidConc"),a.length!==1)throw new Error("Leave exactly one field blank among pH, pKa, [A⁻], and [HA].");if(t.baseConc!==null&&(!Number.isFinite(t.baseConc)||t.baseConc<=0))throw new Error("Conjugate base [A⁻] must be positive.");if(t.acidConc!==null&&(!Number.isFinite(t.acidConc)||t.acidConc<=0))throw new Error("Weak acid [HA] must be positive.");if(t.pH!==null&&!Number.isFinite(t.pH))throw new Error("pH must be a valid number.");if(t.pKa!==null&&!Number.isFinite(t.pKa))throw new Error("pKa must be a valid number.");const s=a[0];let l=t.pH??0,n=t.pKa??0,i=t.baseConc!==null?Y(t.baseConc,t.baseUnit):0,o=t.acidConc!==null?Y(t.acidConc,t.acidUnit):0;s==="pH"?l=n+Math.log10(i/o):s==="pKa"?n=l-Math.log10(i/o):s==="baseConc"?i=o*Math.pow(10,l-n):o=i/Math.pow(10,l-n);const c=i/o,u=i+o,d=[];return(c<.1||c>10)&&d.push(`[A⁻]/[HA] ratio (${c.toPrecision(3)}) is outside the 0.1–10 (pKa ± 1) buffer capacity window; Henderson-Hasselbalch loses accuracy.`),u<1e-4&&d.push(`Total buffer concentration (${(u*1e6).toFixed(1)} µM) is very dilute (< 10⁻⁴ M); water auto-ionization affects true pH.`),{solvedField:s,pH:l,pKa:n,baseConc:B(i,t.baseUnit),acidConc:B(o,t.acidUnit),baseM:i,acidM:o,ratio:c,totalBufferM:u,warnings:d}}const I=8.314462618;function X(t,a){return a==="C"?t+273.15:t}function Ct(t,a){return a==="C"?t-273.15:t}function ct(t,a){return a==="kJ/mol"?t*1e3:t}function ut(t,a){return a==="kJ/mol"?t/1e3:t}function Qt(t,a){return a==="kJ/(mol·K)"?t*1e3:t}function te(t,a){return a==="kJ/(mol·K)"?t/1e3:t}function ee(t){const a=[];if(t.dG===null&&a.push("dG"),t.dH===null&&a.push("dH"),t.T===null&&a.push("T"),t.dS===null&&a.push("dS"),a.length!==1)throw new Error("Leave exactly one field blank among ΔG, ΔH, T, and ΔS.");const s=a[0];let l=t.dG!==null?ct(t.dG,t.dGUnit):0,n=t.dH!==null?ct(t.dH,t.dHUnit):0,i=t.T!==null?X(t.T,t.TUnit):0,o=t.dS!==null?Qt(t.dS,t.dSUnit):0;if(t.T!==null&&i<=0)throw new Error("Temperature must be above absolute zero (> 0 K).");if(s==="dG")l=n-i*o;else if(s==="dH")n=l+i*o;else if(s==="dS")o=(n-l)/i;else{if(Math.abs(o)<1e-12)throw new Error("Cannot solve for T when ΔS = 0.");if(i=(n-l)/o,i<=0)throw new Error(`Solved temperature (${i.toFixed(2)} K) is non-physical (≤ 0 K).`)}let c,u=null;return n<0&&o>0?c="Spontaneous at all temperatures (exothermic & entropy-increasing).":n>0&&o<0?c="Non-spontaneous at all temperatures (endothermic & entropy-decreasing).":n<0&&o<0?(u=n/o,c=`Spontaneous at low T (below ${u.toFixed(1)} K / ${(u-273.15).toFixed(1)} °C).`):n>0&&o>0?(u=n/o,c=`Spontaneous at high T (above ${u.toFixed(1)} K / ${(u-273.15).toFixed(1)} °C).`):c=l<0?"Spontaneous (ΔG < 0).":l>0?"Non-spontaneous (ΔG > 0).":"At equilibrium (ΔG = 0).",{solvedField:s,dG:ut(l,t.dGUnit),dH:ut(n,t.dHUnit),T:Ct(i,t.TUnit),dS:te(o,t.dSUnit),dGJ:l,dHJ:n,TK:i,dSJ:o,spontaneous:l<0,quadrantNote:c,crossoverTK:u,crossoverTC:u!==null?u-273.15:null}}function ae(t){const a=[];if(t.dG0===null&&a.push("dG0"),t.T===null&&a.push("T"),t.K===null&&a.push("K"),a.length!==1)throw new Error("Leave exactly one field blank among ΔG°, T, and K.");const s=a[0];let l=t.dG0!==null?ct(t.dG0,t.dG0Unit):0,n=t.T!==null?X(t.T,t.TUnit):0,i=t.K??0;if(t.T!==null&&n<=0)throw new Error("Temperature must be above 0 K.");if(t.K!==null&&(!Number.isFinite(i)||i<=0))throw new Error("Equilibrium constant K must be positive.");if(s==="dG0")l=-I*n*Math.log(i);else if(s==="K"){const u=-l/(I*n);i=Math.exp(u)}else{const u=Math.log(i);if(Math.abs(u)<1e-12)throw new Error("Cannot solve for T when K = 1 (ln K = 0).");if(n=-l/(I*u),n<=0)throw new Error("Solved temperature is non-physical (≤ 0 K).")}const o=-l/(I*n*Math.LN10),c=i>1.001?"Product-favored (K > 1, ΔG° < 0)":i<.999?"Reactant-favored (K < 1, ΔG° > 0)":"Balanced equilibrium (K ≈ 1, ΔG° ≈ 0)";return{solvedField:s,dG0:ut(l,t.dG0Unit),dG0J:l,T:Ct(n,t.TUnit),TK:n,K:i,log10K:o,favorability:c}}function se(t,a){return t===0?`M·${a}⁻¹`:t===1?`${a}⁻¹`:`M⁻¹·${a}⁻¹`}function le(t){const a=[];if(t.a0===null&&a.push("a0"),t.at===null&&a.push("at"),t.k===null&&a.push("k"),t.t===null&&a.push("t"),a.length!==1)throw new Error("Leave exactly one field blank among [A]₀, [A]_t, k, and t.");const s=a[0];let l=t.a0??0,n=t.at??0,i=t.k??0,o=t.t??0;if(t.a0!==null&&l<=0)throw new Error("[A]₀ must be positive.");if(t.k!==null&&i<=0)throw new Error("Rate constant k must be positive.");if(t.t!==null&&o<0)throw new Error("Time t cannot be negative.");if(t.at!==null&&n<0)throw new Error("[A]_t cannot be negative.");if(t.order===0)if(s==="at")n=Math.max(0,l-i*o);else if(s==="a0")l=n+i*o;else if(s==="k"){if(o<=0)throw new Error("Time t must be > 0 to solve for k.");if(n>=l)throw new Error("[A]_t must be less than [A]₀ for decay.");i=(l-n)/o}else{if(n>l)throw new Error("[A]_t cannot exceed [A]₀.");o=(l-n)/i}else if(t.order===1){if(t.at!==null&&n<=0)throw new Error("[A]_t must be > 0 for 1st-order kinetics.");if(s==="at")n=l*Math.exp(-i*o);else if(s==="a0")l=n*Math.exp(i*o);else if(s==="k"){if(o<=0)throw new Error("Time t must be > 0 to solve for k.");if(n>=l)throw new Error("[A]_t must be less than [A]₀.");i=Math.log(l/n)/o}else{if(n>l)throw new Error("[A]_t cannot exceed [A]₀.");o=Math.log(l/n)/i}}else{if(t.at!==null&&n<=0)throw new Error("[A]_t must be > 0 for 2nd-order kinetics.");if(s==="at")n=1/(1/l+i*o);else if(s==="a0"){const p=1/n-i*o;if(p<=0)throw new Error("No positive [A]₀ satisfies 1/[A]₀ = 1/[A]_t − kt.");l=1/p}else if(s==="k"){if(o<=0)throw new Error("Time t must be > 0 to solve for k.");if(n>=l)throw new Error("[A]_t must be less than [A]₀.");i=(1/n-1/l)/o}else{if(n>l)throw new Error("[A]_t cannot exceed [A]₀.");o=(1/n-1/l)/i}}const c=t.order===0?l/(2*i):t.order===1?Math.LN2/i:1/(i*l),u=Math.max(o*1.25,c*3,1e-6),d=40,b=[];for(let p=0;p<=d;p++){const g=u*p/d;let U;t.order===0?U=Math.max(0,l-i*g):t.order===1?U=l*Math.exp(-i*g):U=1/(1/l+i*g),b.push({t:g,conc:U})}return{solvedField:s,order:t.order,a0:l,at:n,k:i,kUnitLabel:se(t.order,t.timeUnit),t:o,timeUnit:t.timeUnit,halfLife:c,percentRemaining:l>0?n/l*100:0,curvePoints:b}}function ne(t){if(t.T1===null||t.T2===null)throw new Error("Both T1 and T2 are required for two-point Arrhenius.");const a=X(t.T1,t.T1Unit),s=X(t.T2,t.T2Unit);if(a<=0||s<=0)throw new Error("Temperatures must be above 0 K.");if(Math.abs(a-s)<1e-9)throw new Error("T1 and T2 must be distinct temperatures.");const l=[];if(t.EaKJ===null&&l.push("EaKJ"),t.k2===null&&l.push("k2"),t.k1===null&&l.push("k1"),l.length!==1)throw new Error("Leave exactly one field blank among k1, k2, and Ea.");const n=l[0];let i=t.k1??0,o=t.k2??0,c=t.EaKJ!==null?t.EaKJ*1e3:0;if(t.k1!==null&&i<=0)throw new Error("k1 must be positive.");if(t.k2!==null&&o<=0)throw new Error("k2 must be positive.");const u=1/a-1/s;return n==="EaKJ"?c=I*Math.log(o/i)/u:n==="k2"?o=i*Math.exp(c/I*u):i=o/Math.exp(c/I*u),{solvedField:n,k1:i,T1K:a,k2:o,T2K:s,EaKJ:c/1e3,EaJ:c,rateRatio:i>0?o/i:0}}const ie=[{id:"phosphate_1",label:"Phosphate (pKa1)",acidFormula:"H3PO4",baseFormula:"H2PO4⁻",pKa:2.15,usefulRange:"1.2–3.1"},{id:"citrate_1",label:"Citrate (pKa1)",acidFormula:"H3Cit",baseFormula:"H2Cit⁻",pKa:3.13,usefulRange:"2.1–4.1"},{id:"formate",label:"Formate",acidFormula:"HCOOH",baseFormula:"HCOO⁻",pKa:3.75,usefulRange:"2.8–4.8"},{id:"acetate",label:"Acetate",acidFormula:"CH3COOH",baseFormula:"CH3COO⁻",pKa:4.76,usefulRange:"3.8–5.8"},{id:"citrate_2",label:"Citrate (pKa2)",acidFormula:"H2Cit⁻",baseFormula:"HCit²⁻",pKa:4.76,usefulRange:"3.8–5.8"},{id:"mes",label:"MES",acidFormula:"MES-H",baseFormula:"MES⁻",pKa:6.15,usefulRange:"5.5–6.7"},{id:"carbonate_1",label:"Bicarbonate (pKa1)",acidFormula:"H2CO3",baseFormula:"HCO3⁻",pKa:6.35,usefulRange:"5.4–7.4"},{id:"citrate_3",label:"Citrate (pKa3)",acidFormula:"HCit²⁻",baseFormula:"Cit³⁻",pKa:6.4,usefulRange:"5.4–7.4"},{id:"phosphate_2",label:"Phosphate (pKa2)",acidFormula:"H2PO4⁻",baseFormula:"HPO4²⁻",pKa:7.2,usefulRange:"6.2–8.2"},{id:"mops",label:"MOPS",acidFormula:"MOPS-H",baseFormula:"MOPS⁻",pKa:7.2,usefulRange:"6.5–7.9"},{id:"hepes",label:"HEPES",acidFormula:"HEPES-H",baseFormula:"HEPES⁻",pKa:7.55,usefulRange:"6.8–8.2"},{id:"tris",label:"Tris",acidFormula:"Tris-H⁺",baseFormula:"Tris",pKa:8.07,usefulRange:"7.1–9.1"},{id:"borate",label:"Borate",acidFormula:"H3BO3",baseFormula:"B(OH)4⁻",pKa:9.24,usefulRange:"8.2–10.2"},{id:"ammonium",label:"Ammonium",acidFormula:"NH4⁺",baseFormula:"NH3",pKa:9.25,usefulRange:"8.3–10.3"},{id:"carbonate_2",label:"Carbonate (pKa2)",acidFormula:"HCO3⁻",baseFormula:"CO3²⁻",pKa:10.33,usefulRange:"9.3–11.3"},{id:"phosphate_3",label:"Phosphate (pKa3)",acidFormula:"HPO4²⁻",baseFormula:"PO4³⁻",pKa:12.35,usefulRange:"11.4–13.4"}];function oe(t){var x;const d=((x=t.curvePoints[t.curvePoints.length-1])==null?void 0:x.t)||1,b=Math.max(t.a0,1e-9),p=M=>42+Math.min(M,d)/d*284,g=M=>14+(1-Math.max(0,Math.min(M,b))/b)*122,U=t.curvePoints.map((M,z)=>`${z===0?"M":"L"}${p(M.t).toFixed(1)},${g(M.conc).toFixed(1)}`).join(" "),w=p(t.halfLife),y=g(t.a0/2),C=p(t.t),K=g(t.at),A=M=>M>=100||M>0&&M<.01?M.toExponential(1):Number(M.toPrecision(3)).toString();return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 164" width="100%" style="display:block;max-height:190px" role="img" aria-label="Order ${t.order} reaction decay curve">
        <!-- Axes -->
        <line x1="42" y1="14" x2="42" y2="136" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="42" y1="136" x2="326" y2="136" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <!-- Half-life guides -->
        ${t.halfLife<=d?`
          <line x1="42" y1="${y.toFixed(1)}" x2="${w.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${w.toFixed(1)}" y1="${y.toFixed(1)}" x2="${w.toFixed(1)}" y2="136" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${w.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#D99B38" />
          <text x="${Math.min(w+5,276).toFixed(1)}" y="${Math.max(y-5,14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">t½=${A(t.halfLife)}${t.timeUnit}</text>
        `:""}
        <!-- Decay curve -->
        <path d="${U}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Solved point -->
        <circle cx="${C.toFixed(1)}" cy="${K.toFixed(1)}" r="4" fill="#EDEFF3" stroke="#121417" stroke-width="1.4" />
        <!-- Axis Labels -->
        <text x="37" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${A(b)}</text>
        <text x="37" y="136" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="42" y="156" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0 ${t.timeUnit}</text>
        <text x="326" y="156" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${A(d)} ${t.timeUnit}</text>
        <text x="184" y="156" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Time (${t.timeUnit}) · [A] (M)</text>
      </svg>
    </div>
  `}function r(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function h(t){const a=String(t??"").trim();if(!a)return null;const s=Number(a);return Number.isFinite(s)?s:null}function f(t,a=4){if(!Number.isFinite(t))return"—";if(t===0)return"0";const s=Math.abs(t);return s>=1e5||s<.001?t.toExponential(a-1):Number(t.toPrecision(a)).toString()}function Ut(t){return`${t}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function re(){const t="CuSO4·5H2O",a="Fe2O3 + CO -> Fe + CO2";let s=null;try{s=Tt(a)}catch{s=null}return{tab:"stoich",transferNote:null,formulaInput:t,formulaResult:_(t),formulaError:null,eqInput:a,balanced:s,eqError:null,reactantAmounts:[{amount:"15.0",unit:"g"},{amount:"10.0",unit:"g"}],targetProductIdx:0,actualYieldAmount:"9.2",actualYieldUnit:"g",stoichResult:null,stoichError:null,dil:{c1:"1.0",c1Unit:"M",v1:"",v1Unit:"mL",c2:"50",c2Unit:"mM",v2:"250",v2Unit:"mL"},dilResultText:null,dilExtra:[],dilError:null,mol:{formula:"NaCl",mass:"",massUnit:"g",molarMass:"58.44",volume:"500",volumeUnit:"mL",molarity:"0.1",molarityUnit:"M",solventKg:""},molResultText:null,molExtra:[],molError:null,buf:{pH:"",pKa:"4.76",baseConc:"100",baseUnit:"mM",acidConc:"100",acidUnit:"mM"},bufResultText:null,bufExtra:[],bufWarnings:[],bufError:null,gibbs:{dG:"",dGUnit:"kJ/mol",dH:"-92.4",dHUnit:"kJ/mol",T:"25",TUnit:"C",dS:"-198.7",dSUnit:"J/(mol·K)"},gibbsResultText:null,gibbsExtra:[],gibbsNote:null,gibbsError:null,eqK:{dG0:"-33.0",dG0Unit:"kJ/mol",T:"298.15",TUnit:"K",K:""},eqKResultText:null,eqKExtra:[],eqKError:null,kin:{order:1,a0:"0.50",at:"",k:"0.025",t:"40",timeUnit:"min"},kinResultText:null,kinExtra:[],kinSvg:null,kinError:null,arr:{k1:"0.012",T1:"25",T1Unit:"C",k2:"0.048",T2:"45",T2Unit:"C",EaKJ:""},arrResultText:null,arrExtra:[],arrError:null,newConstName:"",newConstKind:"reagent_mw",newConstFormula:"",newConstValue:""}}let N=null,v=null,Q=null,J={pinnedCalcs:[],customConstants:{}},e=re();function tt(){return(J.pinnedCalcs||[]).filter(t=>!t.deletedAt).sort((t,a)=>(a.updatedAt||0)-(t.updatedAt||0))}function j(){return Object.values(J.customConstants||{}).filter(t=>t&&!t.deletedAt).sort((t,a)=>(a.updatedAt||0)-(t.updatedAt||0))}function et(t){J=t(J),v==null||v.saveModuleState(J)}function H(t,a,s,l,n){var c;const i=Date.now(),o={id:Ut("pchem"),calcType:t,title:a,inputs:s,units:l,resultSummary:n,note:"",createdAt:i,updatedAt:i,deletedAt:null};et(u=>({...u,pinnedCalcs:[o,...u.pinnedCalcs||[]].slice(0,120)})),(c=v==null?void 0:v.showToast)==null||c.call(v,`Pinned "${a}"`),$()}function F(t,a,s){var i;const l=[`### PChem · ${t}`,`- **Result:** ${a}`];if(s&&s.length>0)for(const[o,c]of s)l.push(`- ${o}: ${c}`);const n=l.join(`
`);v!=null&&v.appendToTodayLabNote?v.appendToTodayLabNote(n):(i=v==null?void 0:v.showToast)==null||i.call(v,"Lab note bridge unavailable")}function ce(t){var l;const a=t.inputs||{},s=t.units||{};t.calcType==="formula"?(e.tab="stoich",e.formulaInput=String(a.formula??""),dt()):t.calcType==="stoichiometry"?(e.tab="stoich",e.eqInput=String(a.equation??""),mt(),e.balanced&&(e.reactantAmounts=e.balanced.reactants.map((n,i)=>({amount:String(a[`r_${i}`]??""),unit:s[`r_${i}`]||"g"})),e.targetProductIdx=Number(a.targetProductIdx??0)||0,e.actualYieldAmount=String(a.actualYieldAmount??""),e.actualYieldUnit=s.actualYieldUnit||"g",xt())):t.calcType==="dilution"?(e.tab="solutions",e.dil={c1:String(a.c1??""),c1Unit:s.c1Unit||"M",v1:String(a.v1??""),v1Unit:s.v1Unit||"mL",c2:String(a.c2??""),c2Unit:s.c2Unit||"mM",v2:String(a.v2??""),v2Unit:s.v2Unit||"mL"},Mt()):t.calcType==="molarity"?(e.tab="solutions",e.mol={formula:String(a.formula??""),mass:String(a.mass??""),massUnit:s.massUnit||"g",molarMass:String(a.molarMass??""),volume:String(a.volume??""),volumeUnit:s.volumeUnit||"mL",molarity:String(a.molarity??""),molarityUnit:s.molarityUnit||"M",solventKg:String(a.solventKg??"")},Kt()):t.calcType==="buffer"?(e.tab="solutions",e.buf={pH:String(a.pH??""),pKa:String(a.pKa??""),baseConc:String(a.baseConc??""),baseUnit:s.baseUnit||"mM",acidConc:String(a.acidConc??""),acidUnit:s.acidUnit||"mM"},St()):t.calcType==="gibbs"?(e.tab="thermo",e.gibbs={dG:String(a.dG??""),dGUnit:s.dGUnit||"kJ/mol",dH:String(a.dH??""),dHUnit:s.dHUnit||"kJ/mol",T:String(a.T??""),TUnit:s.TUnit||"C",dS:String(a.dS??""),dSUnit:s.dSUnit||"J/(mol·K)"},Rt()):t.calcType==="equilibrium"?(e.tab="thermo",e.eqK={dG0:String(a.dG0??""),dG0Unit:s.dG0Unit||"kJ/mol",T:String(a.T??""),TUnit:s.TUnit||"K",K:String(a.K??"")},Ft()):t.calcType==="kinetics"?(e.tab="thermo",e.kin={order:Number(a.order??1)||1,a0:String(a.a0??""),at:String(a.at??""),k:String(a.k??""),t:String(a.t??""),timeUnit:s.timeUnit||"min"},At()):t.calcType==="arrhenius"&&(e.tab="thermo",e.arr={k1:String(a.k1??""),T1:String(a.T1??""),T1Unit:s.T1Unit||"C",k2:String(a.k2??""),T2:String(a.T2??""),T2Unit:s.T2Unit||"C",EaKJ:String(a.EaKJ??"")},Ht()),(l=v==null?void 0:v.showToast)==null||l.call(v,`Loaded "${t.title}"`),$()}function dt(){try{e.formulaResult=_(e.formulaInput),e.formulaError=null}catch(t){e.formulaResult=null,e.formulaError=t instanceof Error?t.message:"Invalid formula"}}function mt(){try{e.balanced=Tt(e.eqInput),e.eqError=null,e.reactantAmounts=e.balanced.reactants.map((t,a)=>e.reactantAmounts[a]??{amount:"",unit:"g"}),e.targetProductIdx>=e.balanced.products.length&&(e.targetProductIdx=0),e.stoichResult=null,e.stoichError=null}catch(t){e.balanced=null,e.stoichResult=null,e.eqError=t instanceof Error?t.message:"Could not balance equation"}}function xt(){if(e.balanced)try{const t=e.balanced.reactants.map((l,n)=>{const i=e.reactantAmounts[n],o=i?h(i.amount):null;return o!==null&&o>0?{amount:o,unit:i.unit}:null}),a=h(e.actualYieldAmount),s=a!==null?{amount:a,unit:e.actualYieldUnit}:null;e.stoichResult=Bt(e.balanced,t,e.targetProductIdx,s),e.stoichError=null}catch(t){e.stoichResult=null,e.stoichError=t instanceof Error?t.message:"Stoichiometry error"}}function Mt(){try{const t=Wt({c1:h(e.dil.c1),c1Unit:e.dil.c1Unit,v1:h(e.dil.v1),v1Unit:e.dil.v1Unit,c2:h(e.dil.c2),c2Unit:e.dil.c2Unit,v2:h(e.dil.v2),v2Unit:e.dil.v2Unit}),a={c1:`C₁ = ${f(t.c1)} ${e.dil.c1Unit}`,v1:`V₁ = ${f(t.v1)} ${e.dil.v1Unit}`,c2:`C₂ = ${f(t.c2)} ${e.dil.c2Unit}`,v2:`V₂ = ${f(t.v2)} ${e.dil.v2Unit}`};e.dilResultText=a[t.solvedField],e.dilExtra=[["Dilution Factor",`${f(t.dilutionFactor)}×`],["Solvent to Add",`${f(t.solventToAddL*1e3)} mL`]],e.dilError=null}catch(t){e.dilResultText=null,e.dilExtra=[],e.dilError=t instanceof Error?t.message:"Dilution error"}}function Kt(){try{const t=Zt({mass:h(e.mol.mass),massUnit:e.mol.massUnit,molarMass:h(e.mol.molarMass),volume:h(e.mol.volume),volumeUnit:e.mol.volumeUnit,molarity:h(e.mol.molarity),molarityUnit:e.mol.molarityUnit,solventMassKg:h(e.mol.solventKg)}),a={mass:`Mass = ${f(t.mass)} ${e.mol.massUnit}`,molarMass:`MW = ${f(t.molarMass)} g/mol`,volume:`Volume = ${f(t.volume)} ${e.mol.volumeUnit}`,molarity:`Molarity = ${f(t.molarity)} ${e.mol.molarityUnit}`};e.molResultText=a[t.solvedField],e.molExtra=[["Moles",`${f(t.moles)} mol`],["ppm (mg/L)",`${f(t.ppmMgPerL)} ppm`],["ppb (µg/L)",`${f(t.ppbUgPerL)} ppb`],...t.molalityMolPerKg!==null?[["Molality",`${f(t.molalityMolPerKg)} mol/kg`]]:[]],e.molError=null}catch(t){e.molResultText=null,e.molExtra=[],e.molError=t instanceof Error?t.message:"Molarity error"}}function St(){try{const t=Xt({pH:h(e.buf.pH),pKa:h(e.buf.pKa),baseConc:h(e.buf.baseConc),baseUnit:e.buf.baseUnit,acidConc:h(e.buf.acidConc),acidUnit:e.buf.acidUnit}),a={pH:`pH = ${t.pH.toFixed(2)}`,pKa:`pKa = ${t.pKa.toFixed(2)}`,baseConc:`[A⁻] = ${f(t.baseConc)} ${e.buf.baseUnit}`,acidConc:`[HA] = ${f(t.acidConc)} ${e.buf.acidUnit}`};e.bufResultText=a[t.solvedField],e.bufExtra=[["[A⁻]/[HA] Ratio",f(t.ratio)],["Total Buffer",`${f(t.totalBufferM*1e3)} mM`]],e.bufWarnings=t.warnings,e.bufError=null}catch(t){e.bufResultText=null,e.bufExtra=[],e.bufWarnings=[],e.bufError=t instanceof Error?t.message:"Buffer error"}}function Rt(){try{const t=ee({dG:h(e.gibbs.dG),dGUnit:e.gibbs.dGUnit,dH:h(e.gibbs.dH),dHUnit:e.gibbs.dHUnit,T:h(e.gibbs.T),TUnit:e.gibbs.TUnit,dS:h(e.gibbs.dS),dSUnit:e.gibbs.dSUnit}),a={dG:`ΔG = ${f(t.dG)} ${e.gibbs.dGUnit}`,dH:`ΔH = ${f(t.dH)} ${e.gibbs.dHUnit}`,T:`T = ${f(t.T)} ${e.gibbs.TUnit}`,dS:`ΔS = ${f(t.dS)} ${e.gibbs.dSUnit}`};e.gibbsResultText=a[t.solvedField],e.gibbsExtra=[["Spontaneity",t.spontaneous?"Spontaneous (ΔG < 0)":"Non-spontaneous (ΔG ≥ 0)"],["T (Kelvin)",`${t.TK.toFixed(2)} K`],...t.crossoverTK!==null?[["Crossover T_eq",`${t.crossoverTK.toFixed(1)} K (${t.crossoverTC.toFixed(1)} °C)`]]:[]],e.gibbsNote=t.quadrantNote,e.gibbsError=null}catch(t){e.gibbsResultText=null,e.gibbsExtra=[],e.gibbsNote=null,e.gibbsError=t instanceof Error?t.message:"Gibbs error"}}function Ft(){try{const t=ae({dG0:h(e.eqK.dG0),dG0Unit:e.eqK.dG0Unit,T:h(e.eqK.T),TUnit:e.eqK.TUnit,K:h(e.eqK.K)}),a={dG0:`ΔG° = ${f(t.dG0)} ${e.eqK.dG0Unit}`,T:`T = ${f(t.T)} ${e.eqK.TUnit}`,K:`K = ${f(t.K)}`};e.eqKResultText=a[t.solvedField],e.eqKExtra=[["log₁₀(K)",t.log10K.toFixed(3)],["Direction",t.favorability]],e.eqKError=null}catch(t){e.eqKResultText=null,e.eqKExtra=[],e.eqKError=t instanceof Error?t.message:"Equilibrium error"}}function At(){try{const t=le({order:e.kin.order,a0:h(e.kin.a0),at:h(e.kin.at),k:h(e.kin.k),t:h(e.kin.t),timeUnit:e.kin.timeUnit}),a={a0:`[A]₀ = ${f(t.a0)} M`,at:`[A]_t = ${f(t.at)} M`,k:`k = ${f(t.k)} ${t.kUnitLabel}`,t:`t = ${f(t.t)} ${t.timeUnit}`};e.kinResultText=a[t.solvedField],e.kinExtra=[["Half-Life t½",`${f(t.halfLife)} ${t.timeUnit}`],["Remaining",`${t.percentRemaining.toFixed(1)}%`],["k Units",t.kUnitLabel]],e.kinSvg=oe(t),e.kinError=null}catch(t){e.kinResultText=null,e.kinExtra=[],e.kinSvg=null,e.kinError=t instanceof Error?t.message:"Kinetics error"}}function Ht(){try{const t=ne({k1:h(e.arr.k1),T1:h(e.arr.T1),T1Unit:e.arr.T1Unit,k2:h(e.arr.k2),T2:h(e.arr.T2),T2Unit:e.arr.T2Unit,EaKJ:h(e.arr.EaKJ)}),a={EaKJ:`Ea = ${f(t.EaKJ)} kJ/mol`,k2:`k₂ = ${f(t.k2)}`,k1:`k₁ = ${f(t.k1)}`};e.arrResultText=a[t.solvedField],e.arrExtra=[["Ea (J/mol)",`${f(t.EaJ)} J/mol`],["Rate Ratio k₂/k₁",`${f(t.rateRatio)}×`]],e.arrError=null}catch(t){e.arrResultText=null,e.arrExtra=[],e.arrError=t instanceof Error?t.message:"Arrhenius error"}}function E(t,a){return t.map(s=>`<option value="${r(s)}"${s===a?" selected":""}>${r(s)}</option>`).join("")}function ue(){const t=j().filter(s=>s.kind==="reagent_mw"),a=e.formulaResult;return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Formula Parser &amp; Molar Mass</h3>
        <span class="pc-formula-tag">IUPAC 118</span>
      </div>
      <p class="pc-hint">Supports nested brackets, hydrates (CuSO4·5H2O), and coordination complexes ([Co(NH3)6]Cl3).</p>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="formulaInput" aria-label="Chemical formula" value="${r(e.formulaInput)}" placeholder="e.g. CuSO4·5H2O" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-formula">Parse</button>
      </div>
      <div class="pc-chip-row">
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="CuSO4·5H2O">CuSO4·5H2O</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="[Co(NH3)6]Cl3">[Co(NH3)6]Cl3</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="Ca3(PO4)2">Ca3(PO4)2</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="K4[Fe(CN)6]">K4[Fe(CN)6]</button>
        ${t.map(s=>`<button type="button" class="pc-chip" data-action="preset-formula" data-val="${r(s.formula||s.name)}">${r(s.name)}</button>`).join("")}
      </div>
      ${e.formulaError?`<div class="pc-error">${r(e.formulaError)}</div>`:""}
      ${a?`
        <div class="pc-result">
          <div class="pc-result-main">${a.molarMass.toFixed(3)} g/mol</div>
          <table class="pc-table">
            <thead><tr><th>Element</th><th>Count</th><th>Mass (g/mol)</th><th>Mass %</th></tr></thead>
            <tbody>
              ${a.breakdown.map(s=>`<tr><td>${r(s.symbol)} (${r(s.name)})</td><td>${s.count}</td><td>${s.massContribution.toFixed(3)}</td><td>${s.massPercent.toFixed(2)}%</td></tr>`).join("")}
            </tbody>
          </table>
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
        <input class="pc-input" data-bind="eqInput" aria-label="Chemical equation" value="${r(e.eqInput)}" placeholder="e.g. Fe2O3 + CO -> Fe + CO2" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-balance">Balance</button>
      </div>
      <div class="pc-chip-row">
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="Fe2O3 + CO -> Fe + CO2">Fe2O3 + CO</button>
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2">KMnO4 + HCl</button>
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="C3H8 + O2 -> CO2 + H2O">C3H8 Combustion</button>
      </div>
      ${e.eqError?`<div class="pc-error">${r(e.eqError)}</div>`:""}
      ${e.balanced?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.balanced.formatted)}</div>
          <div class="pc-grid-2">
            ${e.balanced.reactants.map((s,l)=>{var n,i;return`
              <div class="pc-field">
                <label class="pc-label">${s.coefficient} ${r(s.formula)} (${s.parsed.molarMass.toFixed(2)} g/mol)</label>
                <div class="pc-input-group">
                  <input class="pc-input" data-reactant-amt="${l}" value="${r(((n=e.reactantAmounts[l])==null?void 0:n.amount)??"")}" placeholder="amount" />
                  <select class="pc-select" data-reactant-unit="${l}">${E(["g","mg","kg","mol","mmol"],((i=e.reactantAmounts[l])==null?void 0:i.unit)??"g")}</select>
                </div>
              </div>
            `}).join("")}
          </div>
          <div class="pc-grid-2">
            <div class="pc-field">
              <label class="pc-label">Target Product</label>
              <select class="pc-select" data-bind="targetProductIdx" style="width:100%">
                ${e.balanced.products.map((s,l)=>`<option value="${l}"${l===e.targetProductIdx?" selected":""}>${s.coefficient} ${r(s.formula)} (${s.parsed.molarMass.toFixed(2)} g/mol)</option>`).join("")}
              </select>
            </div>
            <div class="pc-field">
              <label class="pc-label">Actual Yield (optional for % yield)</label>
              <div class="pc-input-group">
                <input class="pc-input" data-bind="actualYieldAmount" value="${r(e.actualYieldAmount)}" placeholder="optional" />
                <select class="pc-select" data-bind="actualYieldUnit">${E(["g","mg","kg","mol","mmol"],e.actualYieldUnit)}</select>
              </div>
            </div>
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--primary" data-action="run-stoich">Compute Yield</button>
          </div>
          ${e.stoichError?`<div class="pc-error">${r(e.stoichError)}</div>`:""}
          ${e.stoichResult?`
            <div class="pc-result-grid">
              <div class="pc-stat"><div class="pc-stat-lbl">Limiting Reagent</div><div class="pc-stat-val">${r(e.stoichResult.limitingFormula)}</div></div>
              <div class="pc-stat"><div class="pc-stat-lbl">Theoretical Yield</div><div class="pc-stat-val">${f(e.stoichResult.targetProduct.theoreticalYieldGrams)} g (${f(e.stoichResult.targetProduct.theoreticalYieldMol)} mol)</div></div>
              ${e.stoichResult.targetProduct.percentYield!==null?`<div class="pc-stat"><div class="pc-stat-lbl">Percent Yield</div><div class="pc-stat-val">${e.stoichResult.targetProduct.percentYield.toFixed(1)}%</div></div>`:""}
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm" data-action="pin-stoich">Pin</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-stoich">Log to Notes</button>
            </div>
          `:""}
        </div>
      `:""}
    </section>
  `}function de(){const t=j().filter(l=>l.kind==="buffer_pka"),a=j().filter(l=>l.kind==="stock_molarity"),s=j().filter(l=>l.kind==="reagent_mw");return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Dilution Calculator</h3>
        <span class="pc-formula-tag">C₁V₁ = C₂V₂</span>
      </div>
      <p class="pc-hint">Leave any 1 of the 4 fields blank to solve for it.</p>
      ${a.length>0?`<div class="pc-chip-row">${a.map(l=>`<button type="button" class="pc-chip" data-action="preset-stock" data-val="${l.value}" data-unit="${r(l.unit||"M")}">${r(l.name)} (${l.value} ${r(l.unit||"M")})</button>`).join("")}</div>`:""}
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Stock C₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.c1" value="${r(e.dil.c1)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.c1Unit">${E(["uM","mM","M"],e.dil.c1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Stock Volume V₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.v1" value="${r(e.dil.v1)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.v1Unit">${E(["uL","mL","L"],e.dil.v1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Target C₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.c2" value="${r(e.dil.c2)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.c2Unit">${E(["uM","mM","M"],e.dil.c2Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Final Volume V₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.v2" value="${r(e.dil.v2)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.v2Unit">${E(["uL","mL","L"],e.dil.v2Unit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-dil">Solve Dilution</button>
      </div>
      ${e.dilError?`<div class="pc-error">${r(e.dilError)}</div>`:""}
      ${e.dilResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.dilResultText)}</div>
          <div class="pc-result-grid">
            ${e.dilExtra.map(([l,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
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
        <input class="pc-input" data-bind="mol.formula" aria-label="Formula for molar mass lookup" value="${r(e.mol.formula)}" placeholder="Formula for MW lookup (e.g. NaCl)" />
        <button type="button" class="pc-btn" data-action="lookup-mol-mw">Fill MW</button>
      </div>
      ${s.length>0?`<div class="pc-chip-row">${s.map(l=>`<button type="button" class="pc-chip" data-action="preset-mw" data-name="${r(l.formula||l.name)}" data-val="${l.value}">${r(l.name)} (${l.value} g/mol)</button>`).join("")}</div>`:""}
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Solute Mass</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.mass" value="${r(e.mol.mass)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.massUnit">${E(["ug","mg","g","kg"],e.mol.massUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Molar Mass (g/mol)</label>
          <input class="pc-input" data-bind="mol.molarMass" value="${r(e.mol.molarMass)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Solution Volume</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.volume" value="${r(e.mol.volume)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.volumeUnit">${E(["uL","mL","L"],e.mol.volumeUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Molarity</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.molarity" value="${r(e.mol.molarity)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.molarityUnit">${E(["uM","mM","M"],e.mol.molarityUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Solvent Mass (kg, optional for molality)</label>
          <input class="pc-input" data-bind="mol.solventKg" value="${r(e.mol.solventKg)}" placeholder="optional kg solvent" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-mol">Solve Molarity</button>
      </div>
      ${e.molError?`<div class="pc-error">${r(e.molError)}</div>`:""}
      ${e.molResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.molResultText)}</div>
          <div class="pc-result-grid">
            ${e.molExtra.map(([l,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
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
          ${ie.map(l=>`<option value="${l.pKa}">${r(l.label)} · pKa ${l.pKa.toFixed(2)} (${r(l.acidFormula)}/${r(l.baseFormula)})</option>`).join("")}
          ${t.map(l=>`<option value="${l.value}">Custom: ${r(l.name)} · pKa ${l.value}</option>`).join("")}
        </select>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Buffer pH</label>
          <input class="pc-input" data-bind="buf.pH" value="${r(e.buf.pH)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">pKa</label>
          <input class="pc-input" data-bind="buf.pKa" value="${r(e.buf.pKa)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Conjugate Base [A⁻]</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="buf.baseConc" value="${r(e.buf.baseConc)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="buf.baseUnit">${E(["uM","mM","M"],e.buf.baseUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Weak Acid [HA]</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="buf.acidConc" value="${r(e.buf.acidConc)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="buf.acidUnit">${E(["uM","mM","M"],e.buf.acidUnit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-buf">Solve Buffer</button>
      </div>
      ${e.bufError?`<div class="pc-error">${r(e.bufError)}</div>`:""}
      ${e.bufWarnings.map(l=>`<div class="pc-warn">${r(l)}</div>`).join("")}
      ${e.bufResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.bufResultText)}</div>
          <div class="pc-result-grid">
            ${e.bufExtra.map(([l,n])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(n)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-buf">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-buf">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>
  `}function me(){return`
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
            <input class="pc-input" data-bind="gibbs.dG" value="${r(e.gibbs.dG)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dGUnit">${E(["kJ/mol","J/mol"],e.gibbs.dGUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">ΔH (Enthalpy)</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dH" value="${r(e.gibbs.dH)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dHUnit">${E(["kJ/mol","J/mol"],e.gibbs.dHUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.T" value="${r(e.gibbs.T)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.TUnit">${E(["C","K"],e.gibbs.TUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">ΔS (Entropy)</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dS" value="${r(e.gibbs.dS)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dSUnit">${E(["J/(mol·K)","kJ/(mol·K)"],e.gibbs.dSUnit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-gibbs">Solve Gibbs</button>
      </div>
      ${e.gibbsError?`<div class="pc-error">${r(e.gibbsError)}</div>`:""}
      ${e.gibbsResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.gibbsResultText)}</div>
          <div class="pc-result-grid">
            ${e.gibbsExtra.map(([t,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(t)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          ${e.gibbsNote?`<p class="pc-hint" style="color:var(--text-sec)">${r(e.gibbsNote)}</p>`:""}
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
            <input class="pc-input" data-bind="eqK.dG0" value="${r(e.eqK.dG0)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="eqK.dG0Unit">${E(["kJ/mol","J/mol"],e.eqK.dG0Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="eqK.T" value="${r(e.eqK.T)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="eqK.TUnit">${E(["K","C"],e.eqK.TUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Equilibrium Constant K</label>
          <input class="pc-input" data-bind="eqK.K" value="${r(e.eqK.K)}" placeholder="blank to solve (e.g. 1e5)" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-eqk">Solve Equilibrium</button>
      </div>
      ${e.eqKError?`<div class="pc-error">${r(e.eqKError)}</div>`:""}
      ${e.eqKResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.eqKResultText)}</div>
          <div class="pc-result-grid">
            ${e.eqKExtra.map(([t,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(t)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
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
            <option value="0"${e.kin.order===0?" selected":""}>0th Order ([A] = [A]₀ − kt)</option>
            <option value="1"${e.kin.order===1?" selected":""}>1st Order (ln[A] = ln[A]₀ − kt)</option>
            <option value="2"${e.kin.order===2?" selected":""}>2nd Order (1/[A] = 1/[A]₀ + kt)</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Time Unit</label>
          <select class="pc-select" data-bind="kin.timeUnit" style="width:100%">${E(["s","min","h"],e.kin.timeUnit)}</select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Initial [A]₀ (M)</label>
          <input class="pc-input" data-bind="kin.a0" value="${r(e.kin.a0)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Concentration [A]_t (M)</label>
          <input class="pc-input" data-bind="kin.at" value="${r(e.kin.at)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Rate Constant k</label>
          <input class="pc-input" data-bind="kin.k" value="${r(e.kin.k)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Elapsed Time t (${r(e.kin.timeUnit)})</label>
          <input class="pc-input" data-bind="kin.t" value="${r(e.kin.t)}" placeholder="blank to solve" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-kin">Solve Kinetics</button>
      </div>
      ${e.kinError?`<div class="pc-error">${r(e.kinError)}</div>`:""}
      ${e.kinResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.kinResultText)}</div>
          <div class="pc-result-grid">
            ${e.kinExtra.map(([t,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(t)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          ${e.kinSvg||""}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-kin">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-kin">Log to Notes</button>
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
          <input class="pc-input" data-bind="arr.k1" value="${r(e.arr.k1)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="arr.T1" value="${r(e.arr.T1)}" />
            <select class="pc-select" data-bind="arr.T1Unit">${E(["C","K"],e.arr.T1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Rate Constant k₂</label>
          <input class="pc-input" data-bind="arr.k2" value="${r(e.arr.k2)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="arr.T2" value="${r(e.arr.T2)}" />
            <select class="pc-select" data-bind="arr.T2Unit">${E(["C","K"],e.arr.T2Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Activation Energy Ea (kJ/mol)</label>
          <input class="pc-input" data-bind="arr.EaKJ" value="${r(e.arr.EaKJ)}" placeholder="blank to solve" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-arr">Solve Arrhenius</button>
      </div>
      ${e.arrError?`<div class="pc-error">${r(e.arrError)}</div>`:""}
      ${e.arrResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(e.arrResultText)}</div>
          <div class="pc-result-grid">
            ${e.arrExtra.map(([t,a])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(t)}</div><div class="pc-stat-val">${r(a)}</div></div>`).join("")}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-arr">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-arr">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>
  `}function be(){const t=tt(),a=j();return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Pinned Lab Calculations</h3>
        <span class="pc-formula-tag">Synced · Schema v2</span>
      </div>
      <p class="pc-hint">Tap Open to reload any calculation live into its calculator with all inputs and units restored.</p>
      ${t.length===0?'<p class="pc-hint">No pinned calculations yet. Solve any formula, dilution, buffer, or kinetics calculation and tap Pin.</p>':t.map(s=>`
          <div class="pc-list-item">
            <div style="min-width:0;flex:1">
              <div style="font-weight:600;font-size:13px;color:var(--text)">${r(s.title)}</div>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald);margin-top:2px">${r(s.resultSummary)}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${r(s.calcType)} · ${new Date(s.updatedAt).toLocaleString()}</div>
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm pc-btn--primary" data-action="open-pin" data-id="${r(s.id)}">Open</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-pin" data-id="${r(s.id)}">Log</button>
              <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-pin" data-id="${r(s.id)}">Delete</button>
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
          <input class="pc-input" data-bind="newConstName" value="${r(e.newConstName)}" placeholder="e.g. EDTA Stock" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Type</label>
          <select class="pc-select" data-bind="newConstKind" style="width:100%">
            <option value="reagent_mw"${e.newConstKind==="reagent_mw"?" selected":""}>Reagent Molar Mass (g/mol)</option>
            <option value="stock_molarity"${e.newConstKind==="stock_molarity"?" selected":""}>Stock Concentration (M)</option>
            <option value="buffer_pka"${e.newConstKind==="buffer_pka"?" selected":""}>Custom Buffer pKa</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Formula (optional)</label>
          <input class="pc-input" data-bind="newConstFormula" value="${r(e.newConstFormula)}" placeholder="e.g. C10H16N2O8" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Numeric Value</label>
          <input class="pc-input" data-bind="newConstValue" value="${r(e.newConstValue)}" placeholder="e.g. 292.24" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="add-const">Add Reagent Preset</button>
      </div>
      ${a.map(s=>`
        <div class="pc-list-item">
          <div>
            <div style="font-weight:600;font-size:13px">${r(s.name)} ${s.formula?`<span style="color:var(--text-muted);font-family:var(--font-mono)">(${r(s.formula)})</span>`:""}</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald)">${s.value} ${r(s.unit)} · ${r(s.kind)}</div>
          </div>
          <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-const" data-id="${r(s.id)}">Remove</button>
        </div>
      `).join("")}
    </section>
  `}function pe(t,a){if(t==="formulaInput")e.formulaInput=a;else if(t==="eqInput")e.eqInput=a;else if(t==="targetProductIdx")e.targetProductIdx=Number(a)||0;else if(t==="actualYieldAmount")e.actualYieldAmount=a;else if(t==="actualYieldUnit")e.actualYieldUnit=a;else if(t==="newConstName")e.newConstName=a;else if(t==="newConstKind")e.newConstKind=a;else if(t==="newConstFormula")e.newConstFormula=a;else if(t==="newConstValue")e.newConstValue=a;else if(t.startsWith("dil."))e.dil[t.slice(4)]=a;else if(t.startsWith("mol."))e.mol[t.slice(4)]=a;else if(t.startsWith("buf."))e.buf[t.slice(4)]=a;else if(t.startsWith("gibbs."))e.gibbs[t.slice(6)]=a;else if(t.startsWith("eqK."))e.eqK[t.slice(4)]=a;else if(t.startsWith("kin.")){const s=t.slice(4);s==="order"?e.kin.order=Number(a):e.kin[s]=a}else t.startsWith("arr.")&&(e.arr[t.slice(4)]=a)}function $(){if(!N)return;const t=tt().length;let a="";e.tab==="stoich"?a=ue():e.tab==="solutions"?a=de():e.tab==="thermo"?a=me():a=be(),N.innerHTML=`
    <div id="pchem-root">
      ${e.transferNote?`<div class="pc-transfer-banner"><span>From Lab Scanner: ${r(e.transferNote)}</span><button type="button" class="pc-btn pc-btn--sm" data-action="dismiss-transfer">Dismiss</button></div>`:""}
      <div class="pc-tabs" role="tablist" aria-label="Physical Chemistry tools">
        <button type="button" role="tab" aria-selected="${e.tab==="stoich"}" class="pc-tab ${e.tab==="stoich"?"active":""}" data-action="set-tab" data-tab="stoich">Stoich</button>
        <button type="button" role="tab" aria-selected="${e.tab==="solutions"}" class="pc-tab ${e.tab==="solutions"?"active":""}" data-action="set-tab" data-tab="solutions">Solutions</button>
        <button type="button" role="tab" aria-selected="${e.tab==="thermo"}" class="pc-tab ${e.tab==="thermo"?"active":""}" data-action="set-tab" data-tab="thermo">Thermo</button>
        <button type="button" role="tab" aria-selected="${e.tab==="pinned"}" class="pc-tab ${e.tab==="pinned"?"active":""}" data-action="set-tab" data-tab="pinned">Pinned ${t>0?`<span class="pc-badge">${t}</span>`:""}</button>
      </div>
      ${a}
    </div>
  `,fe(N),ve(N)}function fe(t){let a=0;t.querySelectorAll(".pc-field").forEach(s=>{var c;const l=s.querySelector("label.pc-label"),n=Array.from(s.querySelectorAll("input, select"));if(!n.length)return;const i=((c=l==null?void 0:l.textContent)==null?void 0:c.trim())||"Field",o=n[0];o.id||(o.id=`pc-ctl-${++a}`),o.name||(o.name=o.dataset.bind||o.id),l&&!l.htmlFor&&(l.htmlFor=o.id);for(let u=1;u<n.length;u++){const d=n[u];d.id||(d.id=`pc-ctl-${++a}`),d.name||(d.name=d.dataset.bind||d.id),d.getAttribute("aria-label")||d.setAttribute("aria-label",d.tagName==="SELECT"?`${i} unit`:i)}}),t.querySelectorAll("input, select").forEach(s=>{var n,i,o;if(s.id||(s.id=`pc-ctl-${++a}`),s.name||(s.name=s.dataset.bind||s.id),!!!t.querySelector(`label[for="${s.id}"]`)&&!s.getAttribute("aria-label")){const c=(o=(i=(n=s.closest(".pc-card"))==null?void 0:n.querySelector(".pc-card-title"))==null?void 0:i.textContent)==null?void 0:o.trim(),u=s instanceof HTMLInputElement&&s.placeholder||c||s.dataset.bind||"Input";s.setAttribute("aria-label",u)}})}function ve(t){var a;t.querySelectorAll("[data-bind]").forEach(s=>{const l=s.tagName==="SELECT"?"change":"input";s.addEventListener(l,()=>{pe(s.dataset.bind,s.value)})}),t.querySelectorAll("[data-reactant-amt]").forEach(s=>{s.addEventListener("input",()=>{const l=Number(s.dataset.reactantAmt);e.reactantAmounts[l]&&(e.reactantAmounts[l].amount=s.value)})}),t.querySelectorAll("[data-reactant-unit]").forEach(s=>{s.addEventListener("change",()=>{const l=Number(s.dataset.reactantUnit);e.reactantAmounts[l]&&(e.reactantAmounts[l].unit=s.value)})}),(a=t.querySelector('[data-action="pick-pka"]'))==null||a.addEventListener("change",s=>{const l=s.target.value;l&&(e.buf.pKa=l,$())}),t.querySelectorAll("[data-action]").forEach(s=>{s.tagName!=="SELECT"&&s.addEventListener("click",()=>{var n,i,o;const l=s.dataset.action;if(l==="set-tab")e.tab=s.dataset.tab||"stoich",$();else if(l==="dismiss-transfer")e.transferNote=null,$();else if(l==="preset-formula")e.formulaInput=s.dataset.val||"",dt(),$();else if(l==="run-formula")dt(),$();else if(l==="pin-formula"&&e.formulaResult)H("formula",`MW: ${e.formulaResult.input}`,{formula:e.formulaResult.input},{},`${e.formulaResult.molarMass.toFixed(3)} g/mol`);else if(l==="log-formula"&&e.formulaResult)F(`Molar Mass (${e.formulaResult.input})`,`${e.formulaResult.molarMass.toFixed(3)} g/mol`,e.formulaResult.breakdown.map(c=>[c.symbol,`${c.count} atoms · ${c.massPercent.toFixed(2)}%`]));else if(l==="use-mw-molarity"&&e.formulaResult)e.mol.formula=e.formulaResult.input,e.mol.molarMass=e.formulaResult.molarMass.toFixed(3),e.tab="solutions",$();else if(l==="preset-eq")e.eqInput=s.dataset.val||"",mt(),$();else if(l==="run-balance")mt(),$();else if(l==="run-stoich")xt(),$();else if(l==="pin-stoich"&&e.balanced&&e.stoichResult){const c={equation:e.balanced.formatted,targetProductIdx:e.targetProductIdx,actualYieldAmount:e.actualYieldAmount},u={actualYieldUnit:e.actualYieldUnit};e.reactantAmounts.forEach((d,b)=>{c[`r_${b}`]=d.amount,u[`r_${b}`]=d.unit}),H("stoichiometry",`Yield: ${e.stoichResult.targetProduct.formula}`,c,u,`Limiting: ${e.stoichResult.limitingFormula} · Theo: ${f(e.stoichResult.targetProduct.theoreticalYieldGrams)} g`)}else if(l==="log-stoich"&&e.balanced&&e.stoichResult){const c=e.stoichResult.targetProduct;F(`Stoichiometry (${e.balanced.formatted})`,`Theoretical ${c.formula} = ${f(c.theoreticalYieldGrams)} g (${f(c.theoreticalYieldMol)} mol)`,[["Limiting Reagent",e.stoichResult.limitingFormula],...c.percentYield!==null?[["Percent Yield",`${c.percentYield.toFixed(1)}%`]]:[]])}else if(l==="preset-stock")e.dil.c1=s.dataset.val||"",e.dil.c1Unit=s.dataset.unit||"M",$();else if(l==="run-dil")Mt(),$();else if(l==="pin-dil"&&e.dilResultText)H("dilution",`Dilution (${e.dil.c1||"?"}→${e.dil.c2||"?"})`,{c1:e.dil.c1,v1:e.dil.v1,c2:e.dil.c2,v2:e.dil.v2},{c1Unit:e.dil.c1Unit,v1Unit:e.dil.v1Unit,c2Unit:e.dil.c2Unit,v2Unit:e.dil.v2Unit},e.dilResultText);else if(l==="log-dil"&&e.dilResultText)F("Dilution (C₁V₁ = C₂V₂)",e.dilResultText,e.dilExtra);else if(l==="lookup-mol-mw"){try{const c=_(e.mol.formula);e.mol.molarMass=c.molarMass.toFixed(3),e.molError=null}catch(c){e.molError=c instanceof Error?c.message:"Invalid formula"}$()}else if(l==="preset-mw")e.mol.formula=s.dataset.name||"",e.mol.molarMass=s.dataset.val||"",$();else if(l==="run-mol")Kt(),$();else if(l==="pin-mol"&&e.molResultText)H("molarity",`Molarity: ${e.mol.formula||"Solution"}`,{formula:e.mol.formula,mass:e.mol.mass,molarMass:e.mol.molarMass,volume:e.mol.volume,molarity:e.mol.molarity,solventKg:e.mol.solventKg},{massUnit:e.mol.massUnit,volumeUnit:e.mol.volumeUnit,molarityUnit:e.mol.molarityUnit},e.molResultText);else if(l==="log-mol"&&e.molResultText)F(`Molarity (${e.mol.formula||"Solution"})`,e.molResultText,e.molExtra);else if(l==="run-buf")St(),$();else if(l==="pin-buf"&&e.bufResultText)H("buffer",`Buffer (pKa ${e.buf.pKa||"?"})`,{pH:e.buf.pH,pKa:e.buf.pKa,baseConc:e.buf.baseConc,acidConc:e.buf.acidConc},{baseUnit:e.buf.baseUnit,acidUnit:e.buf.acidUnit},e.bufResultText);else if(l==="log-buf"&&e.bufResultText)F("Buffer pH (Henderson-Hasselbalch)",e.bufResultText,e.bufExtra);else if(l==="run-gibbs")Rt(),$();else if(l==="pin-gibbs"&&e.gibbsResultText)H("gibbs",`Gibbs (${e.gibbsResultText})`,{dG:e.gibbs.dG,dH:e.gibbs.dH,T:e.gibbs.T,dS:e.gibbs.dS},{dGUnit:e.gibbs.dGUnit,dHUnit:e.gibbs.dHUnit,TUnit:e.gibbs.TUnit,dSUnit:e.gibbs.dSUnit},e.gibbsResultText);else if(l==="log-gibbs"&&e.gibbsResultText)F("Gibbs Free Energy",e.gibbsResultText,e.gibbsExtra);else if(l==="run-eqk")Ft(),$();else if(l==="pin-eqk"&&e.eqKResultText)H("equilibrium",`Equilibrium (${e.eqKResultText})`,{dG0:e.eqK.dG0,T:e.eqK.T,K:e.eqK.K},{dG0Unit:e.eqK.dG0Unit,TUnit:e.eqK.TUnit},e.eqKResultText);else if(l==="log-eqk"&&e.eqKResultText)F("Equilibrium Constant",e.eqKResultText,e.eqKExtra);else if(l==="run-kin")At(),$();else if(l==="pin-kin"&&e.kinResultText)H("kinetics",`Order ${e.kin.order} Kinetics`,{order:e.kin.order,a0:e.kin.a0,at:e.kin.at,k:e.kin.k,t:e.kin.t},{timeUnit:e.kin.timeUnit},e.kinResultText);else if(l==="log-kin"&&e.kinResultText)F(`Integrated Rate Law (Order ${e.kin.order})`,e.kinResultText,e.kinExtra);else if(l==="run-arr")Ht(),$();else if(l==="pin-arr"&&e.arrResultText)H("arrhenius",`Arrhenius (${e.arrResultText})`,{k1:e.arr.k1,T1:e.arr.T1,k2:e.arr.k2,T2:e.arr.T2,EaKJ:e.arr.EaKJ},{T1Unit:e.arr.T1Unit,T2Unit:e.arr.T2Unit},e.arrResultText);else if(l==="log-arr"&&e.arrResultText)F("Arrhenius Activation Energy",e.arrResultText,e.arrExtra);else if(l==="open-pin"){const c=tt().find(u=>u.id===s.dataset.id);c&&ce(c)}else if(l==="log-pin"){const c=tt().find(u=>u.id===s.dataset.id);c&&F(c.title,c.resultSummary)}else if(l==="del-pin"){const c=s.dataset.id,u=Date.now();et(d=>({...d,pinnedCalcs:(d.pinnedCalcs||[]).map(b=>b.id===c?{...b,deletedAt:u,updatedAt:u}:b)})),$()}else if(l==="add-const"){const c=e.newConstName.trim();let u=h(e.newConstValue);const d=e.newConstFormula.trim();if(!c){(n=v==null?void 0:v.showToast)==null||n.call(v,"Enter a reagent/constant name");return}if(u===null&&e.newConstKind==="reagent_mw"&&d)try{u=Number(_(d).molarMass.toFixed(3))}catch{u=null}if(u===null||u<=0){(i=v==null?void 0:v.showToast)==null||i.call(v,"Enter a valid positive value (or formula for MW)");return}const b=Ut("rc"),p=e.newConstKind==="reagent_mw"?"g/mol":e.newConstKind==="stock_molarity"?"M":"pKa",g={id:b,name:c,kind:e.newConstKind,formula:d,value:u,unit:p,updatedAt:Date.now(),deletedAt:null};et(U=>({...U,customConstants:{...U.customConstants||{},[b]:g}})),e.newConstName="",e.newConstFormula="",e.newConstValue="",(o=v==null?void 0:v.showToast)==null||o.call(v,`Saved preset "${c}"`),$()}else if(l==="del-const"){const c=s.dataset.id;if(!c)return;const u=Date.now();et(d=>{var p;const b=(p=d.customConstants)==null?void 0:p[c];return b?{...d,customConstants:{...d.customConstants,[c]:{...b,deletedAt:u,updatedAt:u}}}:d}),$()}})})}function zt(t,a){var s,l;bt(),N=t,v=a,J=((s=a.getModuleState)==null?void 0:s.call(a))||{pinnedCalcs:[],customConstants:{}},Q=((l=a.subscribe)==null?void 0:l.call(a,n=>{J=n||{pinnedCalcs:[],customConstants:{}},e.tab==="pinned"&&$()}))??null,a.initialSubRoute&&["stoich","solutions","thermo","pinned"].includes(a.initialSubRoute)&&(e.tab=a.initialSubRoute),$()}function bt(){Q&&(Q(),Q=null),N&&(N.innerHTML="",N=null),v=null}function Lt(t){["stoich","solutions","thermo","pinned"].includes(t)&&(e.tab=t,$())}function Pt(t){if(!t||typeof t!="object")return;const a=t;if(!Number.isFinite(a.value))return;const s=String(a.unit||"").trim(),l=a.sampleLabel?`${a.sampleLabel}: `:"";s==="g"||s==="mg"||s==="kg"||s==="ug"?(e.tab="solutions",e.mol.mass=String(a.value),e.mol.massUnit=s,e.mol.molarity="",e.transferNote=`Loaded balance reading (${l}${a.value} ${s}) into Molarity mass.`):s.toLowerCase()==="ph"?(e.tab="solutions",e.buf.pH=String(a.value),e.buf.baseConc="",e.transferNote=`Loaded pH meter reading (${l}pH ${a.value}) into Buffer calculator.`):s==="°C"||s==="C"||s==="K"?(e.tab="thermo",e.gibbs.T=String(a.value),e.gibbs.TUnit=s==="K"?"K":"C",e.gibbs.dG="",e.transferNote=`Loaded temperature (${l}${a.value} ${s}) into Gibbs calculator.`):e.transferNote=`Received lab reading: ${l}${a.value} ${s}`,$()}if(typeof window<"u"){const t=window;t.StoichModules=t.StoichModules||{},t.StoichModules.pchem={mount:zt,unmount:bt,setSubRoute:Lt,receiveTransfer:Pt}}return S.mount=zt,S.receiveTransfer=Pt,S.setSubRoute=Lt,S.unmount=bt,Object.defineProperty(S,Symbol.toStringTag,{value:"Module"}),S})({});
