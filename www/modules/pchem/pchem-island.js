var StoichPchemBundle=(function(A){"use strict";var qe=Object.defineProperty;var _e=(A,_,O)=>_ in A?qe(A,_,{enumerable:!0,configurable:!0,writable:!0,value:O}):A[_]=O;var at=(A,_,O)=>_e(A,typeof _!="symbol"?_+"":_,O);const O=Object.fromEntries([{z:1,symbol:"H",name:"Hydrogen",mass:1.008},{z:2,symbol:"He",name:"Helium",mass:4.0026},{z:3,symbol:"Li",name:"Lithium",mass:6.94},{z:4,symbol:"Be",name:"Beryllium",mass:9.0122},{z:5,symbol:"B",name:"Boron",mass:10.81},{z:6,symbol:"C",name:"Carbon",mass:12.011},{z:7,symbol:"N",name:"Nitrogen",mass:14.007},{z:8,symbol:"O",name:"Oxygen",mass:15.999},{z:9,symbol:"F",name:"Fluorine",mass:18.998},{z:10,symbol:"Ne",name:"Neon",mass:20.18},{z:11,symbol:"Na",name:"Sodium",mass:22.99},{z:12,symbol:"Mg",name:"Magnesium",mass:24.305},{z:13,symbol:"Al",name:"Aluminium",mass:26.982},{z:14,symbol:"Si",name:"Silicon",mass:28.085},{z:15,symbol:"P",name:"Phosphorus",mass:30.974},{z:16,symbol:"S",name:"Sulfur",mass:32.06},{z:17,symbol:"Cl",name:"Chlorine",mass:35.45},{z:18,symbol:"Ar",name:"Argon",mass:39.948},{z:19,symbol:"K",name:"Potassium",mass:39.098},{z:20,symbol:"Ca",name:"Calcium",mass:40.078},{z:21,symbol:"Sc",name:"Scandium",mass:44.956},{z:22,symbol:"Ti",name:"Titanium",mass:47.867},{z:23,symbol:"V",name:"Vanadium",mass:50.942},{z:24,symbol:"Cr",name:"Chromium",mass:51.996},{z:25,symbol:"Mn",name:"Manganese",mass:54.938},{z:26,symbol:"Fe",name:"Iron",mass:55.845},{z:27,symbol:"Co",name:"Cobalt",mass:58.933},{z:28,symbol:"Ni",name:"Nickel",mass:58.693},{z:29,symbol:"Cu",name:"Copper",mass:63.546},{z:30,symbol:"Zn",name:"Zinc",mass:65.38},{z:31,symbol:"Ga",name:"Gallium",mass:69.723},{z:32,symbol:"Ge",name:"Germanium",mass:72.63},{z:33,symbol:"As",name:"Arsenic",mass:74.922},{z:34,symbol:"Se",name:"Selenium",mass:78.971},{z:35,symbol:"Br",name:"Bromine",mass:79.904},{z:36,symbol:"Kr",name:"Krypton",mass:83.798},{z:37,symbol:"Rb",name:"Rubidium",mass:85.468},{z:38,symbol:"Sr",name:"Strontium",mass:87.62},{z:39,symbol:"Y",name:"Yttrium",mass:88.906},{z:40,symbol:"Zr",name:"Zirconium",mass:91.224},{z:41,symbol:"Nb",name:"Niobium",mass:92.906},{z:42,symbol:"Mo",name:"Molybdenum",mass:95.95},{z:43,symbol:"Tc",name:"Technetium",mass:98},{z:44,symbol:"Ru",name:"Ruthenium",mass:101.07},{z:45,symbol:"Rh",name:"Rhodium",mass:102.91},{z:46,symbol:"Pd",name:"Palladium",mass:106.42},{z:47,symbol:"Ag",name:"Silver",mass:107.87},{z:48,symbol:"Cd",name:"Cadmium",mass:112.41},{z:49,symbol:"In",name:"Indium",mass:114.82},{z:50,symbol:"Sn",name:"Tin",mass:118.71},{z:51,symbol:"Sb",name:"Antimony",mass:121.76},{z:52,symbol:"Te",name:"Tellurium",mass:127.6},{z:53,symbol:"I",name:"Iodine",mass:126.9},{z:54,symbol:"Xe",name:"Xenon",mass:131.29},{z:55,symbol:"Cs",name:"Cesium",mass:132.91},{z:56,symbol:"Ba",name:"Barium",mass:137.33},{z:57,symbol:"La",name:"Lanthanum",mass:138.91},{z:58,symbol:"Ce",name:"Cerium",mass:140.12},{z:59,symbol:"Pr",name:"Praseodymium",mass:140.91},{z:60,symbol:"Nd",name:"Neodymium",mass:144.24},{z:61,symbol:"Pm",name:"Promethium",mass:145},{z:62,symbol:"Sm",name:"Samarium",mass:150.36},{z:63,symbol:"Eu",name:"Europium",mass:151.96},{z:64,symbol:"Gd",name:"Gadolinium",mass:157.25},{z:65,symbol:"Tb",name:"Terbium",mass:158.93},{z:66,symbol:"Dy",name:"Dysprosium",mass:162.5},{z:67,symbol:"Ho",name:"Holmium",mass:164.93},{z:68,symbol:"Er",name:"Erbium",mass:167.26},{z:69,symbol:"Tm",name:"Thulium",mass:168.93},{z:70,symbol:"Yb",name:"Ytterbium",mass:173.05},{z:71,symbol:"Lu",name:"Lutetium",mass:174.97},{z:72,symbol:"Hf",name:"Hafnium",mass:178.49},{z:73,symbol:"Ta",name:"Tantalum",mass:180.95},{z:74,symbol:"W",name:"Tungsten",mass:183.84},{z:75,symbol:"Re",name:"Rhenium",mass:186.21},{z:76,symbol:"Os",name:"Osmium",mass:190.23},{z:77,symbol:"Ir",name:"Iridium",mass:192.22},{z:78,symbol:"Pt",name:"Platinum",mass:195.08},{z:79,symbol:"Au",name:"Gold",mass:196.97},{z:80,symbol:"Hg",name:"Mercury",mass:200.59},{z:81,symbol:"Tl",name:"Thallium",mass:204.38},{z:82,symbol:"Pb",name:"Lead",mass:207.2},{z:83,symbol:"Bi",name:"Bismuth",mass:208.98},{z:84,symbol:"Po",name:"Polonium",mass:209},{z:85,symbol:"At",name:"Astatine",mass:210},{z:86,symbol:"Rn",name:"Radon",mass:222},{z:87,symbol:"Fr",name:"Francium",mass:223},{z:88,symbol:"Ra",name:"Radium",mass:226},{z:89,symbol:"Ac",name:"Actinium",mass:227},{z:90,symbol:"Th",name:"Thorium",mass:232.04},{z:91,symbol:"Pa",name:"Protactinium",mass:231.04},{z:92,symbol:"U",name:"Uranium",mass:238.03},{z:93,symbol:"Np",name:"Neptunium",mass:237},{z:94,symbol:"Pu",name:"Plutonium",mass:244},{z:95,symbol:"Am",name:"Americium",mass:243},{z:96,symbol:"Cm",name:"Curium",mass:247},{z:97,symbol:"Bk",name:"Berkelium",mass:247},{z:98,symbol:"Cf",name:"Californium",mass:251},{z:99,symbol:"Es",name:"Einsteinium",mass:252},{z:100,symbol:"Fm",name:"Fermium",mass:257},{z:101,symbol:"Md",name:"Mendelevium",mass:258},{z:102,symbol:"No",name:"Nobelium",mass:259},{z:103,symbol:"Lr",name:"Lawrencium",mass:266},{z:104,symbol:"Rf",name:"Rutherfordium",mass:267},{z:105,symbol:"Db",name:"Dubnium",mass:268},{z:106,symbol:"Sg",name:"Seaborgium",mass:269},{z:107,symbol:"Bh",name:"Bohrium",mass:270},{z:108,symbol:"Hs",name:"Hassium",mass:277},{z:109,symbol:"Mt",name:"Meitnerium",mass:278},{z:110,symbol:"Ds",name:"Darmstadtium",mass:281},{z:111,symbol:"Rg",name:"Roentgenium",mass:282},{z:112,symbol:"Cn",name:"Copernicium",mass:285},{z:113,symbol:"Nh",name:"Nihonium",mass:286},{z:114,symbol:"Fl",name:"Flerovium",mass:289},{z:115,symbol:"Mc",name:"Moscovium",mass:290},{z:116,symbol:"Lv",name:"Livermorium",mass:293},{z:117,symbol:"Ts",name:"Tennessine",mass:294},{z:118,symbol:"Og",name:"Oganesson",mass:294}].map(e=>[e.symbol,e])),Mt=256,Et=16,Ct=12,W=1e6,rt={"(":")","[":"]","{":"}"},Ut=new Set([")","]","}"]),ee={"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9"};function ae(e){let a=e.trim();return a=a.replace(/[₀-₉]/g,n=>ee[n]??n),a=a.replace(/\^\{?[0-9]*[+-]\}?$/u,""),a=a.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]$/u,""),a=a.replace(/[+-]$/u,""),a.replace(/\s+/g,"")}function ne(e){const a=[];let n=0,l=0;for(let s=0;s<e.length;s++){const o=e[s];if(o in rt)l++;else if(Ut.has(o))l=Math.max(0,l-1);else if(l===0){if(o==="·"||o==="•"||o==="*")a.push(e.slice(n,s)),n=s+1;else if(o==="."){const i=s>0?e[s-1]:"",u=s+1<e.length?e[s+1]:"",d=e.slice(s+1),c=/^\d*(?:H2O|D2O|NH3|EtOH|MeOH|CHCl3|DMSO|DMF)(?=$|[·•*.)\]}])/i.test(d);/[0-9]/.test(i)&&/[0-9]/.test(u)&&!c||(a.push(e.slice(n,s)),n=s+1)}}}return a.push(e.slice(n)),a}function ct(e,a,n){if(!Number.isFinite(n)||n<=0||n>W)throw new Error(`Formula multiplier exceeds safe limit (${W}).`);for(const[l,s]of Object.entries(a)){const o=(e[l]??0)+s*n;if(!Number.isFinite(o)||o>W)throw new Error(`Atom count for "${l}" exceeds safe limit (${W}).`);e[l]=o}}function le(e){if(!e)throw new Error("Empty hydrate segment in chemical formula.");let a=0;const n=e.length;function l(d){const c=a;let v=!1;for(;a<n;){const b=e[a];if(b>="0"&&b<="9")a++;else if(b==="."&&!v)v=!0,a++;else break}if(a===c)return 1;const m=Number(e.slice(c,a));if(!Number.isFinite(m)||m<=0||m>W)throw new Error(`Invalid multiplier "${e.slice(c,a)}" in formula.`);return m}const s=e[0]>="0"&&e[0]<="9"?l():1;if(a>=n)throw new Error(`Missing chemical species after coefficient in "${e}".`);function o(d,c){if(c>Et)throw new Error(`Bracket nesting exceeds maximum depth (${Et}).`);const v={};for(;a<n;){const m=e[a];if(Ut.has(m)){if(d===null)throw new Error(`Unmatched closing bracket "${m}" in "${e}".`);if(m!==d)throw new Error(`Mismatched bracket: expected "${d}" but found "${m}".`);return a++,v}if(m in rt){const b=rt[m];a++;const T=o(b,c+1);if(Object.keys(T).length===0)throw new Error(`Empty bracket group "${m}${b}" in "${e}".`);const k=l();ct(v,T,k);continue}if(m>="A"&&m<="Z"){let b=m;if(a++,a<n&&e[a]>="a"&&e[a]<="z"&&(b+=e[a],a++),!O[b])throw new Error(`Unknown chemical element symbol "${b}".`);const T=l(),k=(v[b]??0)+T;if(!Number.isFinite(k)||k>W)throw new Error(`Atom count for "${b}" exceeds safe limit (${W}).`);v[b]=k;continue}throw new Error(`Unexpected character "${m}" at position ${a+1} in "${e}".`)}if(d!==null)throw new Error(`Missing closing bracket "${d}" in "${e}".`);return v}const i=o(null,0),u={};return ct(u,i,s),u}function J(e){const a=String(e??"").trim();if(!a)throw new Error("Enter a chemical formula (e.g., CuSO4·5H2O or [Co(NH3)6]Cl3).");if(a.length>Mt)throw new Error(`Formula exceeds maximum length (${Mt} characters).`);const n=ae(a);if(!n)throw new Error("Invalid chemical formula.");const l=ne(n);if(l.length>Ct)throw new Error(`Formula exceeds maximum hydrate/adduct segments (${Ct}).`);const s={};for(const d of l){const c=le(d);ct(s,c,1)}const o=Object.keys(s);if(o.length===0)throw new Error("No elements found in chemical formula.");let i=0;for(const d of o)i+=O[d].mass*s[d];const u=o.map(d=>{const c=O[d],v=s[d],m=c.mass*v,b=i>0?m/i*100:0;return{symbol:d,name:c.name,count:v,massContribution:m,massPercent:b}});return{input:a,normalized:n,counts:s,molarMass:i,breakdown:u}}function nt(e){return e<0n?-e:e}function dt(e,a){let n=nt(e),l=nt(a);for(;l!==0n;){const s=n%l;n=l,l=s}return n===0n?1n:n}function se(e,a){return e===0n||a===0n?0n:nt(e/dt(e,a)*a)}const N=class N{constructor(a,n=1n){at(this,"num");at(this,"den");if(n===0n)throw new Error("Division by zero in rational solver.");if(a===0n){this.num=0n,this.den=1n;return}const l=n<0n?-1n:1n,s=dt(a,n);this.num=l*a/s,this.den=nt(n)/s}isZero(){return this.num===0n}neg(){return new N(-this.num,this.den)}add(a){return new N(this.num*a.den+a.num*this.den,this.den*a.den)}sub(a){return new N(this.num*a.den-a.num*this.den,this.den*a.den)}mul(a){return new N(this.num*a.num,this.den*a.den)}div(a){if(a.isZero())throw new Error("Division by zero in rational solver.");return new N(this.num*a.den,this.den*a.num)}};at(N,"ZERO",new N(0n,1n)),at(N,"ONE",new N(1n,1n));let j=N;const St=512,Kt=20,Ht=25;function Ft(e){const a=e.trim(),n=a.match(/^\d+\s*(.+)$/);return n?n[1].trim():a}function Lt(e){const a=[];let n=0,l=0;for(let o=0;o<e.length;o++){const i=e[o];if(i==="("||i==="["||i==="{")l++;else if(i===")"||i==="]"||i==="}")l=Math.max(0,l-1);else if(i==="+"&&l===0){const u=e.slice(n,o).trim(),d=e.slice(o+1).trim();if(u.length>0&&d.length>0&&!u.endsWith("^")){const c=e[o+1];if(c===" "||c==="	"||/[A-Za-z0-9(\[{]/.test(c)){if(d.startsWith("+"))continue;a.push(u),n=o+1}}}}const s=e.slice(n).trim();return s&&a.push(s),a}function At(e){const a=String(e??"").trim();if(!a)throw new Error("Enter a reaction (e.g., Fe2O3 + CO -> Fe + CO2).");if(a.length>St)throw new Error(`Equation exceeds maximum length (${St} characters).`);const n=a.match(/\s*(?:->|=>|→|⇌|=)\s*/);if(!n||n.index===void 0)throw new Error("Equation must include a reaction arrow (->, =>, →, or =).");const l=a.slice(0,n.index).trim(),s=a.slice(n.index+n[0].length).trim();if(!l||!s)throw new Error("Both reactants and products are required.");const o=Lt(l).map(Ft),i=Lt(s).map(Ft);if(o.length===0||i.length===0)throw new Error("Provide at least one reactant and one product.");if(o.length+i.length>Kt)throw new Error(`Equation exceeds maximum species limit (${Kt}).`);const u=o.map(g=>J(g)),d=i.map(g=>J(g)),c=new Set,v=new Set;u.forEach(g=>Object.keys(g.counts).forEach(M=>c.add(M))),d.forEach(g=>Object.keys(g.counts).forEach(M=>v.add(M)));for(const g of c)if(!v.has(g))throw new Error(`Element "${g}" appears in reactants but is missing from products.`);for(const g of v)if(!c.has(g))throw new Error(`Element "${g}" appears in products but is missing from reactants.`);const m=Array.from(c).sort();if(m.length>Ht)throw new Error(`Equation exceeds maximum unique elements (${Ht}).`);const b=u.length,T=b+d.length,k=[...u,...d],h=m.map(g=>k.map((M,et)=>{const C=M.counts[g]??0,q=BigInt(Math.round(C*1e4)),D=new j(q,10000n);return et<b?D:D.neg()})),f=h.length,y=T,E=[];let U=0;for(let g=0;g<y&&U<f;g++){let M=-1;for(let C=U;C<f;C++)if(!h[C][g].isZero()){M=C;break}if(M===-1)continue;if(M!==U){const C=h[U];h[U]=h[M],h[M]=C}const et=h[U][g];for(let C=g;C<y;C++)h[U][C]=h[U][C].div(et);for(let C=0;C<f;C++)if(C!==U&&!h[C][g].isZero()){const q=h[C][g];for(let D=g;D<y;D++)h[C][D]=h[C][D].sub(q.mul(h[U][D]))}E.push(g),U++}const H=new Set(E),z=[];for(let g=0;g<y;g++)H.has(g)||z.push(g);if(z.length===0)throw new Error("This reaction has no non-trivial balanced solution.");if(z.length>1)throw new Error("Equation has multiple independent solutions (underdetermined system). Split into individual reactions.");const P=z[0],K=Array.from({length:y},()=>j.ZERO);K[P]=j.ONE;for(let g=0;g<E.length;g++){const M=E[g];K[M]=h[g][P].neg()}let xt=1n;for(const g of K)xt=se(xt,g.den);let I=K.map(g=>g.num*xt/g.den);if(I[0]<0n&&(I=I.map(g=>-g)),I.some(g=>g<=0n))throw new Error("Cannot balance with strictly positive stoichiometric coefficients. Check reactants and products.");let kt=I[0];for(let g=1;g<I.length;g++)kt=dt(kt,I[g]);const Pe=BigInt(Number.MAX_SAFE_INTEGER),Qt=I.map(g=>{const M=g/kt;if(M>Pe)throw new Error("Stoichiometric coefficients exceed safe integer range.");return Number(M)}),wt=o.map((g,M)=>({formula:g,coefficient:Qt[M],parsed:u[M]})),Tt=i.map((g,M)=>({formula:g,coefficient:Qt[b+M],parsed:d[M]}));for(const g of m){const M=wt.reduce((C,q)=>C+q.coefficient*(q.parsed.counts[g]??0),0),et=Tt.reduce((C,q)=>C+q.coefficient*(q.parsed.counts[g]??0),0);if(Math.abs(M-et)>1e-6)throw new Error(`Conservation check failed for element "${g}".`)}const te=g=>g.map(M=>M.coefficient===1?M.formula:`${M.coefficient} ${M.formula}`).join(" + ");return{reactants:wt,products:Tt,formatted:`${te(wt)} → ${te(Tt)}`}}function oe(e,a,n){if(!Number.isFinite(e)||e<0)throw new Error("Amount must be a non-negative number.");if(a==="mol")return e;if(a==="mmol")return e*.001;if(n<=0)throw new Error("Invalid molar mass.");return a==="g"?e/n:a==="mg"?e*.001/n:a==="kg"?e*1e3/n:e/n}function ie(e,a,n){return a==="g"?e:a==="mg"?e*.001:a==="kg"?e*1e3:a==="mol"?e*n:e*.001*n}function re(e,a,n,l){if(n<0||n>=e.products.length)throw new Error("Invalid target product selection.");const s=e.reactants.map((k,h)=>{const f=a[h];if(!f||!Number.isFinite(f.amount)||f.amount<=0)return null;const y=oe(f.amount,f.unit,k.parsed.molarMass);return{idx:h,moles:y,equivalents:y/k.coefficient}}),o=s.filter(k=>k!==null);if(o.length===0)throw new Error("Enter a positive mass or mole amount for at least one reactant.");o.sort((k,h)=>k.equivalents-h.equivalents);const i=o[0],u=i.equivalents,d=e.reactants.map((k,h)=>{const f=s[h],y=f?f.moles:0,E=f?f.equivalents:0,U=h===i.idx,H=u*k.coefficient,z=f?Math.max(0,y-H):0,P=z*k.parsed.molarMass;return{formula:k.formula,coefficient:k.coefficient,molarMass:k.parsed.molarMass,molesProvided:y,reactionEquivalents:E,isLimiting:U,excessMoles:z,excessGrams:P}}),c=e.products[n],v=u*c.coefficient,m=v*c.parsed.molarMass;let b=null,T=null;return l&&Number.isFinite(l.amount)&&l.amount>=0&&(b=ie(l.amount,l.unit,c.parsed.molarMass),T=m>0?b/m*100:null),{limitingIndex:i.idx,limitingFormula:e.reactants[i.idx].formula,reactionExtentMol:u,reactantSummaries:d,targetProduct:{formula:c.formula,coefficient:c.coefficient,molarMass:c.parsed.molarMass,theoreticalYieldMol:v,theoreticalYieldGrams:m,actualYieldGrams:b,percentYield:T}}}const Rt={ug:1e-6,mg:.001,g:1,kg:1e3},Nt={uL:1e-6,mL:.001,L:1},zt={uM:1e-6,mM:.001,M:1};function ce(e,a){return e*Rt[a]}function de(e,a){return e/Rt[a]}function ut(e,a){return e*Nt[a]}function mt(e,a){return e/Nt[a]}function Y(e,a){return e*zt[a]}function X(e,a){return e/zt[a]}function ue(e){const a=[];if(e.c1===null&&a.push("c1"),e.v1===null&&a.push("v1"),e.c2===null&&a.push("c2"),e.v2===null&&a.push("v2"),a.length!==1)throw new Error("Leave exactly one field blank to solve C1V1 = C2V2.");const n=(d,c)=>{if(d!==null&&(!Number.isFinite(d)||d<=0))throw new Error(`${c} must be a positive number.`)};n(e.c1,"C1"),n(e.v1,"V1"),n(e.c2,"C2"),n(e.v2,"V2");const l=a[0];let s=e.c1!==null?Y(e.c1,e.c1Unit):0,o=e.v1!==null?ut(e.v1,e.v1Unit):0,i=e.c2!==null?Y(e.c2,e.c2Unit):0,u=e.v2!==null?ut(e.v2,e.v2Unit):0;return l==="c1"?s=i*u/o:l==="v1"?o=i*u/s:l==="c2"?i=s*o/u:u=s*o/i,{solvedField:l,c1:X(s,e.c1Unit),v1:mt(o,e.v1Unit),c2:X(i,e.c2Unit),v2:mt(u,e.v2Unit),c1M:s,v1L:o,c2M:i,v2L:u,dilutionFactor:i>0?s/i:0,solventToAddL:Math.max(0,u-o)}}function me(e){const a=[];if(e.mass===null&&a.push("mass"),e.molarMass===null&&a.push("molarMass"),e.volume===null&&a.push("volume"),e.molarity===null&&a.push("molarity"),a.length!==1)throw new Error("Leave exactly one field blank among Mass, Molar Mass, Volume, and Molarity.");for(const[m,b]of[[e.mass,"Mass"],[e.molarMass,"Molar mass"],[e.volume,"Volume"],[e.molarity,"Molarity"]])if(m!==null&&(!Number.isFinite(m)||m<=0))throw new Error(`${b} must be a positive number.`);const n=a[0];let l=e.mass!==null?ce(e.mass,e.massUnit):0,s=e.molarMass??0,o=e.volume!==null?ut(e.volume,e.volumeUnit):0,i=e.molarity!==null?Y(e.molarity,e.molarityUnit):0;n==="mass"?l=i*o*s:n==="molarMass"?s=l/(i*o):n==="volume"?o=l/(s*i):i=l/(s*o);const u=l/s,d=l*1e3/o,c=d*1e3,v=e.solventMassKg!==null&&e.solventMassKg!==void 0&&Number.isFinite(e.solventMassKg)&&e.solventMassKg>0?u/e.solventMassKg:null;return{solvedField:n,mass:de(l,e.massUnit),massG:l,molarMass:s,volume:mt(o,e.volumeUnit),volumeL:o,molarity:X(i,e.molarityUnit),molarityM:i,moles:u,ppmMgPerL:d,ppbUgPerL:c,molalityMolPerKg:v}}function pe(e){const a=[];if(e.pH===null&&a.push("pH"),e.pKa===null&&a.push("pKa"),e.baseConc===null&&a.push("baseConc"),e.acidConc===null&&a.push("acidConc"),a.length!==1)throw new Error("Leave exactly one field blank among pH, pKa, [A⁻], and [HA].");if(e.baseConc!==null&&(!Number.isFinite(e.baseConc)||e.baseConc<=0))throw new Error("Conjugate base [A⁻] must be positive.");if(e.acidConc!==null&&(!Number.isFinite(e.acidConc)||e.acidConc<=0))throw new Error("Weak acid [HA] must be positive.");if(e.pH!==null&&!Number.isFinite(e.pH))throw new Error("pH must be a valid number.");if(e.pKa!==null&&!Number.isFinite(e.pKa))throw new Error("pKa must be a valid number.");const n=a[0];let l=e.pH??0,s=e.pKa??0,o=e.baseConc!==null?Y(e.baseConc,e.baseUnit):0,i=e.acidConc!==null?Y(e.acidConc,e.acidUnit):0;n==="pH"?l=s+Math.log10(o/i):n==="pKa"?s=l-Math.log10(o/i):n==="baseConc"?o=i*Math.pow(10,l-s):i=o/Math.pow(10,l-s);const u=o/i,d=o+i,c=[];return(u<.1||u>10)&&c.push(`[A⁻]/[HA] ratio (${u.toPrecision(3)}) is outside the 0.1–10 (pKa ± 1) buffer capacity window; Henderson-Hasselbalch loses accuracy.`),d<1e-4&&c.push(`Total buffer concentration (${(d*1e6).toFixed(1)} µM) is very dilute (< 10⁻⁴ M); water auto-ionization affects true pH.`),{solvedField:n,pH:l,pKa:s,baseConc:X(o,e.baseUnit),acidConc:X(i,e.acidUnit),baseM:o,acidM:i,ratio:u,totalBufferM:d,warnings:c}}const B=8.314462618;function lt(e,a){return a==="C"?e+273.15:e}function Pt(e,a){return a==="C"?e-273.15:e}function pt(e,a){return a==="kJ/mol"?e*1e3:e}function bt(e,a){return a==="kJ/mol"?e/1e3:e}function be(e,a){return a==="kJ/(mol·K)"?e*1e3:e}function fe(e,a){return a==="kJ/(mol·K)"?e/1e3:e}function ve(e){const a=[];if(e.dG===null&&a.push("dG"),e.dH===null&&a.push("dH"),e.T===null&&a.push("T"),e.dS===null&&a.push("dS"),a.length!==1)throw new Error("Leave exactly one field blank among ΔG, ΔH, T, and ΔS.");const n=a[0];let l=e.dG!==null?pt(e.dG,e.dGUnit):0,s=e.dH!==null?pt(e.dH,e.dHUnit):0,o=e.T!==null?lt(e.T,e.TUnit):0,i=e.dS!==null?be(e.dS,e.dSUnit):0;if(e.T!==null&&o<=0)throw new Error("Temperature must be above absolute zero (> 0 K).");if(n==="dG")l=s-o*i;else if(n==="dH")s=l+o*i;else if(n==="dS")i=(s-l)/o;else{if(Math.abs(i)<1e-12)throw new Error("Cannot solve for T when ΔS = 0.");if(o=(s-l)/i,o<=0)throw new Error(`Solved temperature (${o.toFixed(2)} K) is non-physical (≤ 0 K).`)}let u,d=null;return s<0&&i>0?u="Spontaneous at all temperatures (exothermic & entropy-increasing).":s>0&&i<0?u="Non-spontaneous at all temperatures (endothermic & entropy-decreasing).":s<0&&i<0?(d=s/i,u=`Spontaneous at low T (below ${d.toFixed(1)} K / ${(d-273.15).toFixed(1)} °C).`):s>0&&i>0?(d=s/i,u=`Spontaneous at high T (above ${d.toFixed(1)} K / ${(d-273.15).toFixed(1)} °C).`):u=l<0?"Spontaneous (ΔG < 0).":l>0?"Non-spontaneous (ΔG > 0).":"At equilibrium (ΔG = 0).",{solvedField:n,dG:bt(l,e.dGUnit),dH:bt(s,e.dHUnit),T:Pt(o,e.TUnit),dS:fe(i,e.dSUnit),dGJ:l,dHJ:s,TK:o,dSJ:i,spontaneous:l<0,quadrantNote:u,crossoverTK:d,crossoverTC:d!==null?d-273.15:null}}function he(e){const a=[];if(e.dG0===null&&a.push("dG0"),e.T===null&&a.push("T"),e.K===null&&a.push("K"),a.length!==1)throw new Error("Leave exactly one field blank among ΔG°, T, and K.");const n=a[0];let l=e.dG0!==null?pt(e.dG0,e.dG0Unit):0,s=e.T!==null?lt(e.T,e.TUnit):0,o=e.K??0;if(e.T!==null&&s<=0)throw new Error("Temperature must be above 0 K.");if(e.K!==null&&(!Number.isFinite(o)||o<=0))throw new Error("Equilibrium constant K must be positive.");if(n==="dG0")l=-B*s*Math.log(o);else if(n==="K"){const d=-l/(B*s);o=Math.exp(d)}else{const d=Math.log(o);if(Math.abs(d)<1e-12)throw new Error("Cannot solve for T when K = 1 (ln K = 0).");if(s=-l/(B*d),s<=0)throw new Error("Solved temperature is non-physical (≤ 0 K).")}const i=-l/(B*s*Math.LN10),u=o>1.001?"Product-favored (K > 1, ΔG° < 0)":o<.999?"Reactant-favored (K < 1, ΔG° > 0)":"Balanced equilibrium (K ≈ 1, ΔG° ≈ 0)";return{solvedField:n,dG0:bt(l,e.dG0Unit),dG0J:l,T:Pt(s,e.TUnit),TK:s,K:o,log10K:i,favorability:u}}function ge(e,a){return e===0?`M·${a}⁻¹`:e===1?`${a}⁻¹`:`M⁻¹·${a}⁻¹`}function $e(e){const a=[];if(e.a0===null&&a.push("a0"),e.at===null&&a.push("at"),e.k===null&&a.push("k"),e.t===null&&a.push("t"),a.length!==1)throw new Error("Leave exactly one field blank among [A]₀, [A]_t, k, and t.");const n=a[0];let l=e.a0??0,s=e.at??0,o=e.k??0,i=e.t??0;if(e.a0!==null&&l<=0)throw new Error("[A]₀ must be positive.");if(e.k!==null&&o<=0)throw new Error("Rate constant k must be positive.");if(e.t!==null&&i<0)throw new Error("Time t cannot be negative.");if(e.at!==null&&s<0)throw new Error("[A]_t cannot be negative.");if(e.order===0)if(n==="at")s=Math.max(0,l-o*i);else if(n==="a0")l=s+o*i;else if(n==="k"){if(i<=0)throw new Error("Time t must be > 0 to solve for k.");if(s>=l)throw new Error("[A]_t must be less than [A]₀ for decay.");o=(l-s)/i}else{if(s>l)throw new Error("[A]_t cannot exceed [A]₀.");i=(l-s)/o}else if(e.order===1){if(e.at!==null&&s<=0)throw new Error("[A]_t must be > 0 for 1st-order kinetics.");if(n==="at")s=l*Math.exp(-o*i);else if(n==="a0")l=s*Math.exp(o*i);else if(n==="k"){if(i<=0)throw new Error("Time t must be > 0 to solve for k.");if(s>=l)throw new Error("[A]_t must be less than [A]₀.");o=Math.log(l/s)/i}else{if(s>l)throw new Error("[A]_t cannot exceed [A]₀.");i=Math.log(l/s)/o}}else{if(e.at!==null&&s<=0)throw new Error("[A]_t must be > 0 for 2nd-order kinetics.");if(n==="at")s=1/(1/l+o*i);else if(n==="a0"){const m=1/s-o*i;if(m<=0)throw new Error("No positive [A]₀ satisfies 1/[A]₀ = 1/[A]_t − kt.");l=1/m}else if(n==="k"){if(i<=0)throw new Error("Time t must be > 0 to solve for k.");if(s>=l)throw new Error("[A]_t must be less than [A]₀.");o=(1/s-1/l)/i}else{if(s>l)throw new Error("[A]_t cannot exceed [A]₀.");i=(1/s-1/l)/o}}const u=e.order===0?l/(2*o):e.order===1?Math.LN2/o:1/(o*l),d=Math.max(i*1.25,u*3,1e-6),c=40,v=[];for(let m=0;m<=c;m++){const b=d*m/c;let T;e.order===0?T=Math.max(0,l-o*b):e.order===1?T=l*Math.exp(-o*b):T=1/(1/l+o*b),v.push({t:b,conc:T})}return{solvedField:n,order:e.order,a0:l,at:s,k:o,kUnitLabel:ge(e.order,e.timeUnit),t:i,timeUnit:e.timeUnit,halfLife:u,percentRemaining:l>0?s/l*100:0,curvePoints:v}}function ye(e){if(e.T1===null||e.T2===null)throw new Error("Both T1 and T2 are required for two-point Arrhenius.");const a=lt(e.T1,e.T1Unit),n=lt(e.T2,e.T2Unit);if(a<=0||n<=0)throw new Error("Temperatures must be above 0 K.");if(Math.abs(a-n)<1e-9)throw new Error("T1 and T2 must be distinct temperatures.");const l=[];if(e.EaKJ===null&&l.push("EaKJ"),e.k2===null&&l.push("k2"),e.k1===null&&l.push("k1"),l.length!==1)throw new Error("Leave exactly one field blank among k1, k2, and Ea.");const s=l[0];let o=e.k1??0,i=e.k2??0,u=e.EaKJ!==null?e.EaKJ*1e3:0;if(e.k1!==null&&o<=0)throw new Error("k1 must be positive.");if(e.k2!==null&&i<=0)throw new Error("k2 must be positive.");const d=1/a-1/n;return s==="EaKJ"?u=B*Math.log(i/o)/d:s==="k2"?i=o*Math.exp(u/B*d):o=i/Math.exp(u/B*d),{solvedField:s,k1:o,T1K:a,k2:i,T2K:n,EaKJ:u/1e3,EaJ:u,rateRatio:o>0?i/o:0}}const xe=[{id:"phosphate_1",label:"Phosphate (pKa1)",acidFormula:"H3PO4",baseFormula:"H2PO4⁻",pKa:2.15,usefulRange:"1.2–3.1"},{id:"citrate_1",label:"Citrate (pKa1)",acidFormula:"H3Cit",baseFormula:"H2Cit⁻",pKa:3.13,usefulRange:"2.1–4.1"},{id:"formate",label:"Formate",acidFormula:"HCOOH",baseFormula:"HCOO⁻",pKa:3.75,usefulRange:"2.8–4.8"},{id:"acetate",label:"Acetate",acidFormula:"CH3COOH",baseFormula:"CH3COO⁻",pKa:4.76,usefulRange:"3.8–5.8"},{id:"citrate_2",label:"Citrate (pKa2)",acidFormula:"H2Cit⁻",baseFormula:"HCit²⁻",pKa:4.76,usefulRange:"3.8–5.8"},{id:"mes",label:"MES",acidFormula:"MES-H",baseFormula:"MES⁻",pKa:6.15,usefulRange:"5.5–6.7"},{id:"carbonate_1",label:"Bicarbonate (pKa1)",acidFormula:"H2CO3",baseFormula:"HCO3⁻",pKa:6.35,usefulRange:"5.4–7.4"},{id:"citrate_3",label:"Citrate (pKa3)",acidFormula:"HCit²⁻",baseFormula:"Cit³⁻",pKa:6.4,usefulRange:"5.4–7.4"},{id:"phosphate_2",label:"Phosphate (pKa2)",acidFormula:"H2PO4⁻",baseFormula:"HPO4²⁻",pKa:7.2,usefulRange:"6.2–8.2"},{id:"mops",label:"MOPS",acidFormula:"MOPS-H",baseFormula:"MOPS⁻",pKa:7.2,usefulRange:"6.5–7.9"},{id:"hepes",label:"HEPES",acidFormula:"HEPES-H",baseFormula:"HEPES⁻",pKa:7.55,usefulRange:"6.8–8.2"},{id:"tris",label:"Tris",acidFormula:"Tris-H⁺",baseFormula:"Tris",pKa:8.07,usefulRange:"7.1–9.1"},{id:"borate",label:"Borate",acidFormula:"H3BO3",baseFormula:"B(OH)4⁻",pKa:9.24,usefulRange:"8.2–10.2"},{id:"ammonium",label:"Ammonium",acidFormula:"NH4⁺",baseFormula:"NH3",pKa:9.25,usefulRange:"8.3–10.3"},{id:"carbonate_2",label:"Carbonate (pKa2)",acidFormula:"HCO3⁻",baseFormula:"CO3²⁻",pKa:10.33,usefulRange:"9.3–11.3"},{id:"phosphate_3",label:"Phosphate (pKa3)",acidFormula:"HPO4²⁻",baseFormula:"PO4³⁻",pKa:12.35,usefulRange:"11.4–13.4"}];function ke(e=25){const n=Math.min(60,Math.max(0,e))+273.15;return 4470.99/n-6.0875+.01706*n}function we(e){const a=e.concM;if(!Number.isFinite(a)||a<=0)throw new Error("Concentration must be a positive number (M).");const n=e.tempC!==null&&e.tempC!==void 0&&Number.isFinite(e.tempC)?e.tempC:25,l=ke(n),s=Math.pow(10,-l);let o=0,i=0,u=100,d=null;if(e.mode==="strong_acid")o=(a+Math.sqrt(a*a+4*s))/2,i=s/o,u=100;else if(e.mode==="strong_base")i=(a+Math.sqrt(a*a+4*s))/2,o=s/i,u=100;else if(e.mode==="weak_acid"){if(e.pKa===null||e.pKa===void 0||!Number.isFinite(e.pKa))throw new Error("Enter pKa for weak acid calculation.");const m=Math.pow(10,-e.pKa),b=(-m+Math.sqrt(m*m+4*m*a))/2;o=Math.max(b,Math.sqrt(s)*(b<1e-9?1:0)),i=s/o,u=Math.min(100,b/a*100),u>5&&(d=`5% approximation invalid (${u.toFixed(1)}% ionized) — exact quadratic used.`)}else{if(e.pKa===null||e.pKa===void 0||!Number.isFinite(e.pKa))throw new Error("Enter pKb (or conjugate pKa in the field) for weak base calculation.");const m=Math.pow(10,-e.pKa),b=(-m+Math.sqrt(m*m+4*m*a))/2;i=Math.max(b,Math.sqrt(s)*(b<1e-9?1:0)),o=s/i,u=Math.min(100,b/a*100),u>5&&(d=`5% approximation invalid (${u.toFixed(1)}% ionized) — exact quadratic used.`)}const c=-Math.log10(Math.max(o,1e-18)),v=-Math.log10(Math.max(i,1e-18));return{mode:e.mode,pH:c,pOH:v,pKw:l,hConcM:o,ohConcM:i,percentIonized:u,usedApproximationWarning:d}}function Te(e){const a=e.filter(h=>Number.isFinite(h.volumeMl)&&h.volumeMl>=0&&Number.isFinite(h.pH)).sort((h,f)=>h.volumeMl-f.volumeMl),n=new Map;for(const h of a){const f=n.get(h.volumeMl)??[];f.push(h.pH),n.set(h.volumeMl,f)}const l=Array.from(n.entries()).map(([h,f])=>({volumeMl:h,pH:f.reduce((y,E)=>y+E,0)/f.length}));if(l.length<2)throw new Error("Provide at least 2 distinct (mL, pH) titration points.");const s=[];let o=-1,i=0;for(let h=0;h<l.length-1;h++){const f=l[h],y=l[h+1],E=y.volumeMl-f.volumeMl;if(E<=1e-9)continue;const U=(y.pH-f.pH)/E;s.push({midVolMl:(f.volumeMl+y.volumeMl)/2,dPhDv:U}),Math.abs(U)>o&&(o=Math.abs(U),i=s.length-1)}const u=s[i],d=u.midVolMl,c=l[i],v=l[i+1]??c,m=(c.pH+v.pH)/2,b=d/2;let T=null;if(b>=l[0].volumeMl&&b<=l[l.length-1].volumeMl)for(let h=0;h<l.length-1;h++){const f=l[h],y=l[h+1];if(b>=f.volumeMl&&b<=y.volumeMl){const E=(b-f.volumeMl)/Math.max(1e-9,y.volumeMl-f.volumeMl);T=f.pH+E*(y.pH-f.pH);break}}const k=l.length<4?"Only a few points provided — add readings closer to the steep jump for sharper V_eq accuracy.":null;return{points:l,derivatives:s,equivalenceVolMl:d,equivalencePH:m,maxSlope:u.dPhDv,halfEquivalenceVolMl:b,estimatedPka:T,warning:k}}function Me(e,a=null){const n=e.filter(f=>Number.isFinite(f.conc)&&f.conc>=0&&Number.isFinite(f.abs));if(n.length<2)throw new Error("Provide at least 2 (concentration, Abs) calibration standards.");const l=n.length,s=n.reduce((f,y)=>f+y.conc,0)/l,o=n.reduce((f,y)=>f+y.abs,0)/l;let i=0,u=0,d=0;for(const f of n){const y=f.conc-s,E=f.abs-o;i+=y*y,u+=y*E,d+=E*E}if(i<=1e-18)throw new Error("Calibration standards must span at least 2 distinct concentrations.");const c=u/i,v=o-c*s;let m=0;for(const f of n){const y=f.abs-(c*f.conc+v);m+=y*y}const b=d>1e-18?Math.max(0,1-m/d):1;let T=null,k=!1;if(a!==null&&Number.isFinite(a)&&Math.abs(c)>1e-12){T=(a-v)/c;const f=Math.min(...n.map(E=>E.abs)),y=Math.max(...n.map(E=>E.abs));k=a<f||a>y}const h=[];return b<.99&&h.push(`Linearity R² = ${b.toFixed(4)} (< 0.99) — check dilutions or stray light.`),k&&h.push("Unknown absorbance lies outside the calibration standard range (extrapolated)."),{standards:n,slope:c,intercept:v,rSquared:b,unknownAbs:a,solvedUnknownConc:T,extrapolated:k,warning:h.length>0?h.join(" "):null}}function qt(e){const a=[];for(const n of String(e??"").split(/\r?\n/)){const l=n.trim();if(!l)continue;const s=l.match(/^([+-]?\d+(?:\.\d+)?)\s*(?:[a-zA-Zµ°]+)?\s*(?:[,;:\t]|->|→|\s+)\s*(?:pH|Abs|AU|OD)?\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)/i);if(s){const o=Number(s[1]),i=Number(s[2]);Number.isFinite(o)&&Number.isFinite(i)&&a.push({x:o,y:i})}}return a}function Ee(e){var U;const c=((U=e.curvePoints[e.curvePoints.length-1])==null?void 0:U.t)||1,v=Math.max(e.a0,1e-9),m=H=>42+Math.min(H,c)/c*284,b=H=>14+(1-Math.max(0,Math.min(H,v))/v)*122,T=e.curvePoints.map((H,z)=>`${z===0?"M":"L"}${m(H.t).toFixed(1)},${b(H.conc).toFixed(1)}`).join(" "),k=m(e.halfLife),h=b(e.a0/2),f=m(e.t),y=b(e.at),E=H=>H>=100||H>0&&H<.01?H.toExponential(1):Number(H.toPrecision(3)).toString();return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 164" width="100%" style="display:block;max-height:190px" role="img" aria-label="Order ${e.order} reaction decay curve">
        <!-- Axes -->
        <line x1="42" y1="14" x2="42" y2="136" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="42" y1="136" x2="326" y2="136" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <!-- Half-life guides -->
        ${e.halfLife<=c?`
          <line x1="42" y1="${h.toFixed(1)}" x2="${k.toFixed(1)}" y2="${h.toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${k.toFixed(1)}" y1="${h.toFixed(1)}" x2="${k.toFixed(1)}" y2="136" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${k.toFixed(1)}" cy="${h.toFixed(1)}" r="3.2" fill="#D99B38" />
          <text x="${Math.min(k+5,276).toFixed(1)}" y="${Math.max(h-5,14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">t½=${E(e.halfLife)}${e.timeUnit}</text>
        `:""}
        <!-- Decay curve -->
        <path d="${T}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Solved point -->
        <circle cx="${f.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#EDEFF3" stroke="#121417" stroke-width="1.4" />
        <!-- Axis Labels -->
        <text x="37" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${E(v)}</text>
        <text x="37" y="136" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="42" y="156" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0 ${e.timeUnit}</text>
        <text x="326" y="156" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${E(c)} ${e.timeUnit}</text>
        <text x="184" y="156" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Time (${e.timeUnit}) · [A] (M)</text>
      </svg>
    </div>
  `}function Ce(e){const c=Math.min(...e.points.map(f=>f.volumeMl)),v=Math.max(...e.points.map(f=>f.volumeMl),c+1),m=f=>38+(f-c)/Math.max(1e-9,v-c)*288,b=f=>14+(1-Math.max(0,Math.min(14,f))/14)*130,T=e.points.map((f,y)=>`${y===0?"M":"L"}${m(f.volumeMl).toFixed(1)},${b(f.pH).toFixed(1)}`).join(" "),k=m(e.equivalenceVolMl),h=b(e.equivalencePH);return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 172" width="100%" style="display:block;max-height:196px" role="img" aria-label="Titration curve pH vs volume">
        <line x1="38" y1="14" x2="38" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="38" y1="144" x2="326" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="38" y1="${b(7).toFixed(1)}" x2="326" y2="${b(7).toFixed(1)}" stroke="rgba(237,239,243,0.08)" stroke-width="1" stroke-dasharray="2,3" />
        <!-- Equivalence point crosshair -->
        <line x1="${k.toFixed(1)}" y1="14" x2="${k.toFixed(1)}" y2="144" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.75" />
        <path d="${T}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${e.points.map(f=>`<circle cx="${m(f.volumeMl).toFixed(1)}" cy="${b(f.pH).toFixed(1)}" r="2.6" fill="#34C38F" />`).join("")}
        <circle cx="${k.toFixed(1)}" cy="${h.toFixed(1)}" r="4.2" fill="#D99B38" stroke="#121417" stroke-width="1.4" />
        <text x="${Math.min(k+6,250).toFixed(1)}" y="${Math.max(h-6,14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">Veq=${e.equivalenceVolMl.toFixed(2)} mL</text>
        ${e.estimatedPka!==null?`
          <circle cx="${m(e.halfEquivalenceVolMl).toFixed(1)}" cy="${b(e.estimatedPka).toFixed(1)}" r="3.4" fill="#EDEFF3" stroke="#121417" stroke-width="1.2" />
          <text x="${Math.max(42,m(e.halfEquivalenceVolMl)-36).toFixed(1)}" y="${Math.min(138,b(e.estimatedPka)+14).toFixed(1)}" fill="#EDEFF3" font-size="9" font-family="IBM Plex Mono, monospace">pKa≈${e.estimatedPka.toFixed(2)}</text>
        `:""}
        <text x="33" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">14</text>
        <text x="33" y="${b(7).toFixed(1)}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">7</text>
        <text x="33" y="144" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="38" y="164" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${c.toFixed(1)}</text>
        <text x="326" y="164" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${v.toFixed(1)} mL</text>
        <text x="182" y="164" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Titrant Volume (mL) · pH</text>
      </svg>
    </div>
  `}function Ue(e,a="mM"){const v=[...e.standards.map(K=>K.conc)],m=[...e.standards.map(K=>K.abs)];e.solvedUnknownConc!==null&&e.unknownAbs!==null&&(v.push(e.solvedUnknownConc),m.push(e.unknownAbs));const b=Math.max(...v,1e-6)*1.08,T=Math.max(...m,.1)*1.12,k=Math.min(0,...v),h=Math.min(0,...m),f=K=>42+(K-k)/Math.max(1e-9,b-k)*284,y=K=>14+(1-(K-h)/Math.max(1e-9,T-h))*130,E=k,U=e.slope*E+e.intercept,H=b,z=e.slope*H+e.intercept,P=K=>Math.abs(K)>=100||Math.abs(K)>0&&Math.abs(K)<.01?K.toExponential(1):Number(K.toPrecision(3)).toString();return`
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 340 172" width="100%" style="display:block;max-height:196px" role="img" aria-label="Beer-Lambert calibration curve">
        <line x1="42" y1="14" x2="42" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="42" y1="144" x2="326" y2="144" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${f(E).toFixed(1)}" y1="${y(U).toFixed(1)}" x2="${f(H).toFixed(1)}" y2="${y(z).toFixed(1)}" stroke="#34C38F" stroke-width="1.8" opacity="0.85" />
        ${e.standards.map(K=>`<circle cx="${f(K.conc).toFixed(1)}" cy="${y(K.abs).toFixed(1)}" r="3.4" fill="#34C38F" stroke="#121417" stroke-width="1" />`).join("")}
        ${e.solvedUnknownConc!==null&&e.unknownAbs!==null?`
          <line x1="42" y1="${y(e.unknownAbs).toFixed(1)}" x2="${f(e.solvedUnknownConc).toFixed(1)}" y2="${y(e.unknownAbs).toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${f(e.solvedUnknownConc).toFixed(1)}" y1="${y(e.unknownAbs).toFixed(1)}" x2="${f(e.solvedUnknownConc).toFixed(1)}" y2="144" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${f(e.solvedUnknownConc).toFixed(1)}" cy="${y(e.unknownAbs).toFixed(1)}" r="4.2" fill="#D99B38" stroke="#121417" stroke-width="1.4" />
        `:""}
        <text x="48" y="24" fill="#9DA4B0" font-size="9" font-family="IBM Plex Mono, monospace">R² = ${e.rSquared.toFixed(4)}</text>
        <text x="37" y="18" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${P(T)}</text>
        <text x="37" y="144" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${P(h)}</text>
        <text x="42" y="164" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${P(k)}</text>
        <text x="326" y="164" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${P(b)} ${a}</text>
        <text x="184" y="164" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Concentration (${a}) · Abs</text>
      </svg>
    </div>
  `}function r(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function w(e){const a=String(e??"").trim();if(!a)return null;const n=Number(a);return Number.isFinite(n)?n:null}function $(e,a=4){if(!Number.isFinite(e))return"—";if(e===0)return"0";const n=Math.abs(e);return n>=1e5||n<.001?e.toExponential(a-1):Number(e.toPrecision(a)).toString()}function _t(e){return`${e}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`}function Se(){const e="CuSO4·5H2O",a="Fe2O3 + CO -> Fe + CO2";let n=null;try{n=At(a)}catch{n=null}return{tab:"stoich",transferNote:null,formulaInput:e,formulaResult:J(e),formulaError:null,eqInput:a,balanced:n,eqError:null,reactantAmounts:[{amount:"15.0",unit:"g"},{amount:"10.0",unit:"g"}],targetProductIdx:0,actualYieldAmount:"9.2",actualYieldUnit:"g",stoichResult:null,stoichError:null,dil:{c1:"1.0",c1Unit:"M",v1:"",v1Unit:"mL",c2:"50",c2Unit:"mM",v2:"250",v2Unit:"mL"},dilResultText:null,dilExtra:[],dilError:null,mol:{formula:"NaCl",mass:"",massUnit:"g",molarMass:"58.44",volume:"500",volumeUnit:"mL",molarity:"0.1",molarityUnit:"M",solventKg:""},molResultText:null,molExtra:[],molError:null,buf:{pH:"",pKa:"4.76",baseConc:"100",baseUnit:"mM",acidConc:"100",acidUnit:"mM"},bufResultText:null,bufExtra:[],bufWarnings:[],bufError:null,ab:{mode:"weak_acid",concM:"0.10",pKa:"4.76",tempC:"25"},abResultText:null,abExtra:[],abWarning:null,abError:null,titr:{rawText:`0.0 mL  2.88
12.5 mL  4.76
20.0 mL  5.36
24.5 mL  6.50
25.5 mL  10.90
30.0 mL  12.00`},titrResultText:null,titrExtra:[],titrSvg:null,titrWarning:null,titrError:null,bl:{rawText:`0.00  0.000
0.10  0.148
0.20  0.295
0.40  0.588`,concUnit:"mM",wavelengthNm:"540",unknownAbs:"0.355"},blResultText:null,blExtra:[],blSvg:null,blWarning:null,blError:null,cmpQuery:"",cmpResults:[],cmpBusy:!1,cmpError:null,kinHalfLifeMin:null,gibbs:{dG:"",dGUnit:"kJ/mol",dH:"-92.4",dHUnit:"kJ/mol",T:"25",TUnit:"C",dS:"-198.7",dSUnit:"J/(mol·K)"},gibbsResultText:null,gibbsExtra:[],gibbsNote:null,gibbsError:null,eqK:{dG0:"-33.0",dG0Unit:"kJ/mol",T:"298.15",TUnit:"K",K:""},eqKResultText:null,eqKExtra:[],eqKError:null,kin:{order:1,a0:"0.50",at:"",k:"0.025",t:"40",timeUnit:"min"},kinResultText:null,kinExtra:[],kinSvg:null,kinError:null,arr:{k1:"0.012",T1:"25",T1Unit:"C",k2:"0.048",T2:"45",T2Unit:"C",EaKJ:""},arrResultText:null,arrExtra:[],arrError:null,newConstName:"",newConstKind:"reagent_mw",newConstFormula:"",newConstValue:""}}let F=null,p=null,st=null,G={pinnedCalcs:[],customConstants:{}},t=Se();function ot(){return(G.pinnedCalcs||[]).filter(e=>!e.deletedAt).sort((e,a)=>(a.updatedAt||0)-(e.updatedAt||0))}function Z(){return Object.values(G.customConstants||{}).filter(e=>e&&!e.deletedAt).sort((e,a)=>(a.updatedAt||0)-(e.updatedAt||0))}function Q(e){G=e(G),p==null||p.saveModuleState(G)}function R(e,a,n,l,s){var d,c;const o=Date.now(),i=((d=p==null?void 0:p.getActiveExperiment)==null?void 0:d.call(p))??null,u={id:_t("pchem"),calcType:e,title:a,inputs:n,units:l,resultSummary:s,note:"",experimentId:(i==null?void 0:i.id)??null,createdAt:o,updatedAt:o,deletedAt:null};Q(v=>({...v,pinnedCalcs:[u,...v.pinnedCalcs||[]].slice(0,120)})),(c=p==null?void 0:p.showToast)==null||c.call(p,`Pinned "${a}"`),x()}function L(e,a,n){var o;const l=[`### PChem · ${e}`,`- **Result:** ${a}`];if(n&&n.length>0)for(const[i,u]of n)l.push(`- ${i}: ${u}`);const s=l.join(`
`);p!=null&&p.appendToTodayLabNote?p.appendToTodayLabNote(s):(o=p==null?void 0:p.showToast)==null||o.call(p,"Lab note bridge unavailable")}function Ke(e){var l;const a=e.inputs||{},n=e.units||{};e.calcType==="formula"?(t.tab="stoich",t.formulaInput=String(a.formula??""),V()):e.calcType==="stoichiometry"?(t.tab="stoich",t.eqInput=String(a.equation??""),tt(),t.balanced&&(t.reactantAmounts=t.balanced.reactants.map((s,o)=>({amount:String(a[`r_${o}`]??""),unit:n[`r_${o}`]||"g"})),t.targetProductIdx=Number(a.targetProductIdx??0)||0,t.actualYieldAmount=String(a.actualYieldAmount??""),t.actualYieldUnit=n.actualYieldUnit||"g",Ot())):e.calcType==="dilution"?(t.tab="solutions",t.dil={c1:String(a.c1??""),c1Unit:n.c1Unit||"M",v1:String(a.v1??""),v1Unit:n.v1Unit||"mL",c2:String(a.c2??""),c2Unit:n.c2Unit||"mM",v2:String(a.v2??""),v2Unit:n.v2Unit||"mL"},ft()):e.calcType==="molarity"?(t.tab="solutions",t.mol={formula:String(a.formula??""),mass:String(a.mass??""),massUnit:n.massUnit||"g",molarMass:String(a.molarMass??""),volume:String(a.volume??""),volumeUnit:n.volumeUnit||"mL",molarity:String(a.molarity??""),molarityUnit:n.molarityUnit||"M",solventKg:String(a.solventKg??"")},vt()):e.calcType==="buffer"?(t.tab="solutions",t.buf={pH:String(a.pH??""),pKa:String(a.pKa??""),baseConc:String(a.baseConc??""),baseUnit:n.baseUnit||"mM",acidConc:String(a.acidConc??""),acidUnit:n.acidUnit||"mM"},ht()):e.calcType==="gibbs"?(t.tab="thermo",t.gibbs={dG:String(a.dG??""),dGUnit:n.dGUnit||"kJ/mol",dH:String(a.dH??""),dHUnit:n.dHUnit||"kJ/mol",T:String(a.T??""),TUnit:n.TUnit||"C",dS:String(a.dS??""),dSUnit:n.dSUnit||"J/(mol·K)"},Jt()):e.calcType==="equilibrium"?(t.tab="thermo",t.eqK={dG0:String(a.dG0??""),dG0Unit:n.dG0Unit||"kJ/mol",T:String(a.T??""),TUnit:n.TUnit||"K",K:String(a.K??"")},Bt()):e.calcType==="kinetics"?(t.tab="thermo",t.kin={order:Number(a.order??1)||1,a0:String(a.a0??""),at:String(a.at??""),k:String(a.k??""),t:String(a.t??""),timeUnit:n.timeUnit||"min"},Vt()):e.calcType==="acid_base"?(t.tab="solutions",t.ab={mode:["strong_acid","strong_base","weak_acid","weak_base"].includes(String(a.mode))?String(a.mode):"weak_acid",concM:String(a.concM??""),pKa:String(a.pKa??""),tempC:String(a.tempC??"25")},Gt()):e.calcType==="titration"?(t.tab="solutions",t.titr={rawText:String(a.rawText??"")},gt()):e.calcType==="beer_lambert"?(t.tab="solutions",t.bl={rawText:String(a.rawText??""),concUnit:String(n.concUnit??a.concUnit??"mM"),wavelengthNm:String(a.wavelengthNm??""),unknownAbs:String(a.unknownAbs??"")},$t()):e.calcType==="arrhenius"&&(t.tab="thermo",t.arr={k1:String(a.k1??""),T1:String(a.T1??""),T1Unit:n.T1Unit||"C",k2:String(a.k2??""),T2:String(a.T2??""),T2Unit:n.T2Unit||"C",EaKJ:String(a.EaKJ??"")},jt()),(l=p==null?void 0:p.showToast)==null||l.call(p,`Loaded "${e.title}"`),x()}function V(){try{t.formulaResult=J(t.formulaInput),t.formulaError=null}catch(e){t.formulaResult=null,t.formulaError=e instanceof Error?e.message:"Invalid formula"}}function tt(){try{t.balanced=At(t.eqInput),t.eqError=null,t.reactantAmounts=t.balanced.reactants.map((e,a)=>t.reactantAmounts[a]??{amount:"",unit:"g"}),t.targetProductIdx>=t.balanced.products.length&&(t.targetProductIdx=0),t.stoichResult=null,t.stoichError=null}catch(e){t.balanced=null,t.stoichResult=null,t.eqError=e instanceof Error?e.message:"Could not balance equation"}}function Ot(){if(t.balanced)try{const e=t.balanced.reactants.map((l,s)=>{const o=t.reactantAmounts[s],i=o?w(o.amount):null;return i!==null&&i>0?{amount:i,unit:o.unit}:null}),a=w(t.actualYieldAmount),n=a!==null?{amount:a,unit:t.actualYieldUnit}:null;t.stoichResult=re(t.balanced,e,t.targetProductIdx,n),t.stoichError=null}catch(e){t.stoichResult=null,t.stoichError=e instanceof Error?e.message:"Stoichiometry error"}}function ft(){try{const e=ue({c1:w(t.dil.c1),c1Unit:t.dil.c1Unit,v1:w(t.dil.v1),v1Unit:t.dil.v1Unit,c2:w(t.dil.c2),c2Unit:t.dil.c2Unit,v2:w(t.dil.v2),v2Unit:t.dil.v2Unit}),a={c1:`C₁ = ${$(e.c1)} ${t.dil.c1Unit}`,v1:`V₁ = ${$(e.v1)} ${t.dil.v1Unit}`,c2:`C₂ = ${$(e.c2)} ${t.dil.c2Unit}`,v2:`V₂ = ${$(e.v2)} ${t.dil.v2Unit}`};t.dilResultText=a[e.solvedField],t.dilExtra=[["Dilution Factor",`${$(e.dilutionFactor)}×`],["Solvent to Add",`${$(e.solventToAddL*1e3)} mL`]],t.dilError=null}catch(e){t.dilResultText=null,t.dilExtra=[],t.dilError=e instanceof Error?e.message:"Dilution error"}}function vt(){try{const e=me({mass:w(t.mol.mass),massUnit:t.mol.massUnit,molarMass:w(t.mol.molarMass),volume:w(t.mol.volume),volumeUnit:t.mol.volumeUnit,molarity:w(t.mol.molarity),molarityUnit:t.mol.molarityUnit,solventMassKg:w(t.mol.solventKg)}),a={mass:`Mass = ${$(e.mass)} ${t.mol.massUnit}`,molarMass:`MW = ${$(e.molarMass)} g/mol`,volume:`Volume = ${$(e.volume)} ${t.mol.volumeUnit}`,molarity:`Molarity = ${$(e.molarity)} ${t.mol.molarityUnit}`};t.molResultText=a[e.solvedField],t.molExtra=[["Moles",`${$(e.moles)} mol`],["ppm (mg/L)",`${$(e.ppmMgPerL)} ppm`],["ppb (µg/L)",`${$(e.ppbUgPerL)} ppb`],...e.molalityMolPerKg!==null?[["Molality",`${$(e.molalityMolPerKg)} mol/kg`]]:[]],t.molError=null}catch(e){t.molResultText=null,t.molExtra=[],t.molError=e instanceof Error?e.message:"Molarity error"}}function ht(){try{const e=pe({pH:w(t.buf.pH),pKa:w(t.buf.pKa),baseConc:w(t.buf.baseConc),baseUnit:t.buf.baseUnit,acidConc:w(t.buf.acidConc),acidUnit:t.buf.acidUnit}),a={pH:`pH = ${e.pH.toFixed(2)}`,pKa:`pKa = ${e.pKa.toFixed(2)}`,baseConc:`[A⁻] = ${$(e.baseConc)} ${t.buf.baseUnit}`,acidConc:`[HA] = ${$(e.acidConc)} ${t.buf.acidUnit}`};t.bufResultText=a[e.solvedField],t.bufExtra=[["[A⁻]/[HA] Ratio",$(e.ratio)],["Total Buffer",`${$(e.totalBufferM*1e3)} mM`]],t.bufWarnings=e.warnings,t.bufError=null}catch(e){t.bufResultText=null,t.bufExtra=[],t.bufWarnings=[],t.bufError=e instanceof Error?e.message:"Buffer error"}}function Gt(){try{const e=we({mode:t.ab.mode,concM:w(t.ab.concM)??0,pKa:w(t.ab.pKa),tempC:w(t.ab.tempC)});t.abResultText=`pH = ${e.pH.toFixed(2)}`,t.abExtra=[["pOH",e.pOH.toFixed(2)],["[H⁺]",`${$(e.hConcM)} M`],["[OH⁻]",`${$(e.ohConcM)} M`],["pKw (T)",e.pKw.toFixed(2)],["Ionized",`${e.percentIonized.toFixed(2)}%`]],t.abWarning=e.usedApproximationWarning,t.abError=null}catch(e){t.abResultText=null,t.abExtra=[],t.abWarning=null,t.abError=e instanceof Error?e.message:"Acid/base error"}}function gt(){try{const e=qt(t.titr.rawText).map(n=>({volumeMl:n.x,pH:n.y})),a=Te(e);t.titrResultText=`V_eq ≈ ${a.equivalenceVolMl.toFixed(2)} mL (pH ${a.equivalencePH.toFixed(2)})`,t.titrExtra=[["Points",String(a.points.length)],["Max ΔpH/ΔV",`${a.maxSlope.toFixed(2)} /mL`],["V½",`${a.halfEquivalenceVolMl.toFixed(2)} mL`],...a.estimatedPka!==null?[["Est. pKa (V½)",a.estimatedPka.toFixed(2)]]:[]],t.titrSvg=Ce(a),t.titrWarning=a.warning,t.titrError=null}catch(e){t.titrResultText=null,t.titrExtra=[],t.titrSvg=null,t.titrWarning=null,t.titrError=e instanceof Error?e.message:"Titration error"}}function $t(){try{const e=qt(t.bl.rawText).map(n=>({conc:n.x,abs:n.y})),a=Me(e,w(t.bl.unknownAbs));t.blResultText=a.solvedUnknownConc!==null?`Unknown = ${$(a.solvedUnknownConc)} ${t.bl.concUnit}`:`Slope (ε·b) = ${$(a.slope)} ${t.bl.concUnit}⁻¹`,t.blExtra=[["Slope (ε·b)",$(a.slope)],["Intercept",$(a.intercept)],["R²",a.rSquared.toFixed(5)],...t.bl.wavelengthNm.trim()?[["λ",`${t.bl.wavelengthNm.trim()} nm`]]:[]],t.blSvg=Ue(a,t.bl.concUnit||"mM"),t.blWarning=a.warning,t.blError=null}catch(e){t.blResultText=null,t.blExtra=[],t.blSvg=null,t.blWarning=null,t.blError=e instanceof Error?e.message:"Beer-Lambert error"}}function It(){return`
    ${t.cmpError?`<div class="pc-hint" style="color:var(--text-sec)">${r(t.cmpError)}</div>`:""}
    ${t.cmpResults.length>0?`
      <div style="display:grid;gap:8px;margin-top:8px">
        ${t.cmpResults.slice(0,6).map((e,a)=>{var n,l;return`
          <div class="pc-stat" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="min-width:0;flex:1 1 180px">
              <div class="pc-stat-val" style="font-size:13px;overflow-wrap:anywhere">${r(e.iupac_name)} (${r(e.formula)})</div>
              <div class="pc-stat-lbl" style="overflow-wrap:anywhere">CAS ${r(e.cas_number)} · MW ${e.molar_mass} g/mol${e.pka!==null?` · pKa ${e.pka}`:""}${((n=e.thermo)==null?void 0:n.dHf_kJ_mol)!==void 0?` · ΔHf° ${e.thermo.dHf_kJ_mol} kJ/mol`:""}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              <button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-mw" data-idx="${a}">Use MW</button>
              ${e.pka!==null?`<button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-pka" data-idx="${a}">Use pKa</button>`:""}
              ${((l=e.thermo)==null?void 0:l.dHf_kJ_mol)!==void 0?`<button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-dhf" data-idx="${a}">Use ΔHf°</button>`:""}
              <button type="button" class="pc-btn pc-btn--sm" data-action="save-cmp-preset" data-idx="${a}">+ Preset</button>
            </div>
          </div>
        `}).join("")}
      </div>
    `:""}
  `}function it(){const e=F==null?void 0:F.querySelector("#pc-cmp-results"),a=F==null?void 0:F.querySelector("#pc-cmp-btn");if(a&&(a.disabled=t.cmpBusy,a.textContent=t.cmpBusy?"Searching…":"Lookup"),!e){x();return}e.innerHTML=It(),e.querySelectorAll("[data-action]").forEach(n=>{n.addEventListener("click",()=>Dt(n.dataset.action||"",Number(n.dataset.idx)))})}function Dt(e,a){var l,s,o,i,u;const n=t.cmpResults[a];if(n){if(e==="apply-cmp-mw")t.formulaInput=n.formula,t.mol.formula=n.formula,t.mol.molarMass=String(n.molar_mass),V(),(l=p==null?void 0:p.showToast)==null||l.call(p,`Loaded ${n.formula} (${n.molar_mass} g/mol)`),x();else if(e==="apply-cmp-pka"&&n.pka!==null)t.buf.pKa=String(n.pka),t.ab.pKa=String(n.pka),t.tab="solutions",(s=p==null?void 0:p.showToast)==null||s.call(p,`Loaded ${n.iupac_name} pKa ${n.pka}`),x();else if(e==="apply-cmp-dhf"&&((o=n.thermo)==null?void 0:o.dHf_kJ_mol)!==void 0)t.gibbs.dH=String(n.thermo.dHf_kJ_mol),t.gibbs.dHUnit="kJ/mol",t.tab="thermo",(i=p==null?void 0:p.showToast)==null||i.call(p,`Loaded ΔHf° = ${n.thermo.dHf_kJ_mol} kJ/mol`),x();else if(e==="save-cmp-preset"){const d=Date.now(),c=`rc_${n.id}_mw`,v={...G.customConstants||{},[c]:{id:c,name:n.iupac_name,kind:"reagent_mw",formula:n.formula,value:Number(n.molar_mass),unit:"g/mol",updatedAt:d,deletedAt:null}};if(n.pka!==null&&Number.isFinite(n.pka)){const m=`rc_${n.id}_pka`;v[m]={id:m,name:`${n.iupac_name} pKa`,kind:"buffer_pka",formula:n.formula,value:Number(n.pka),unit:"pKa",updatedAt:d,deletedAt:null}}Q(m=>({...m,customConstants:v})),(u=p==null?void 0:p.showToast)==null||u.call(p,`Saved "${n.iupac_name}" to offline presets`)}}}async function Wt(){if(!(p!=null&&p.lookupCompounds)){t.cmpError="Compound cache unavailable.",it();return}const e=t.cmpQuery.trim();if(!e){t.cmpError="Enter a formula (H2SO4), CAS (64-17-5), or IUPAC prefix (eth).",it();return}t.cmpBusy=!0,t.cmpError=null,it();try{t.cmpResults=await p.lookupCompounds(e),t.cmpResults.length===0&&(t.cmpError=`No compounds matched "${e}" in D1 or offline cache.`)}catch(a){t.cmpResults=[],t.cmpError=a instanceof Error?a.message:"Compound lookup failed"}finally{t.cmpBusy=!1,it()}}function Jt(){try{const e=ve({dG:w(t.gibbs.dG),dGUnit:t.gibbs.dGUnit,dH:w(t.gibbs.dH),dHUnit:t.gibbs.dHUnit,T:w(t.gibbs.T),TUnit:t.gibbs.TUnit,dS:w(t.gibbs.dS),dSUnit:t.gibbs.dSUnit}),a={dG:`ΔG = ${$(e.dG)} ${t.gibbs.dGUnit}`,dH:`ΔH = ${$(e.dH)} ${t.gibbs.dHUnit}`,T:`T = ${$(e.T)} ${t.gibbs.TUnit}`,dS:`ΔS = ${$(e.dS)} ${t.gibbs.dSUnit}`};t.gibbsResultText=a[e.solvedField],t.gibbsExtra=[["Spontaneity",e.spontaneous?"Spontaneous (ΔG < 0)":"Non-spontaneous (ΔG ≥ 0)"],["T (Kelvin)",`${e.TK.toFixed(2)} K`],...e.crossoverTK!==null?[["Crossover T_eq",`${e.crossoverTK.toFixed(1)} K (${e.crossoverTC.toFixed(1)} °C)`]]:[]],t.gibbsNote=e.quadrantNote,t.gibbsError=null}catch(e){t.gibbsResultText=null,t.gibbsExtra=[],t.gibbsNote=null,t.gibbsError=e instanceof Error?e.message:"Gibbs error"}}function Bt(){try{const e=he({dG0:w(t.eqK.dG0),dG0Unit:t.eqK.dG0Unit,T:w(t.eqK.T),TUnit:t.eqK.TUnit,K:w(t.eqK.K)}),a={dG0:`ΔG° = ${$(e.dG0)} ${t.eqK.dG0Unit}`,T:`T = ${$(e.T)} ${t.eqK.TUnit}`,K:`K = ${$(e.K)}`};t.eqKResultText=a[e.solvedField],t.eqKExtra=[["log₁₀(K)",e.log10K.toFixed(3)],["Direction",e.favorability]],t.eqKError=null}catch(e){t.eqKResultText=null,t.eqKExtra=[],t.eqKError=e instanceof Error?e.message:"Equilibrium error"}}function Vt(){try{const e=$e({order:t.kin.order,a0:w(t.kin.a0),at:w(t.kin.at),k:w(t.kin.k),t:w(t.kin.t),timeUnit:t.kin.timeUnit}),a={a0:`[A]₀ = ${$(e.a0)} M`,at:`[A]_t = ${$(e.at)} M`,k:`k = ${$(e.k)} ${e.kUnitLabel}`,t:`t = ${$(e.t)} ${e.timeUnit}`};t.kinResultText=a[e.solvedField],t.kinExtra=[["Half-Life t½",`${$(e.halfLife)} ${e.timeUnit}`],["Remaining",`${e.percentRemaining.toFixed(1)}%`],["k Units",e.kUnitLabel]],t.kinSvg=Ee(e);const n=t.kin.timeUnit==="h"?60:t.kin.timeUnit==="s"?1/60:1;t.kinHalfLifeMin=Math.min(240,Math.max(1,Math.round(e.halfLife*n))),t.kinError=null}catch(e){t.kinResultText=null,t.kinExtra=[],t.kinSvg=null,t.kinHalfLifeMin=null,t.kinError=e instanceof Error?e.message:"Kinetics error"}}function jt(){try{const e=ye({k1:w(t.arr.k1),T1:w(t.arr.T1),T1Unit:t.arr.T1Unit,k2:w(t.arr.k2),T2:w(t.arr.T2),T2Unit:t.arr.T2Unit,EaKJ:w(t.arr.EaKJ)}),a={EaKJ:`Ea = ${$(e.EaKJ)} kJ/mol`,k2:`k₂ = ${$(e.k2)}`,k1:`k₁ = ${$(e.k1)}`};t.arrResultText=a[e.solvedField],t.arrExtra=[["Ea (J/mol)",`${$(e.EaJ)} J/mol`],["Rate Ratio k₂/k₁",`${$(e.rateRatio)}×`]],t.arrError=null}catch(e){t.arrResultText=null,t.arrExtra=[],t.arrError=e instanceof Error?e.message:"Arrhenius error"}}function S(e,a){return e.map(n=>`<option value="${r(n)}"${n===a?" selected":""}>${r(n)}</option>`).join("")}function He(){const e=Z().filter(n=>n.kind==="reagent_mw"),a=t.formulaResult;return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Compound Lookup (D1 + Offline Cache)</h3>
        <span class="pc-formula-tag">${typeof navigator<"u"&&!navigator.onLine?"Offline cache":"MW · pKa · ΔHf°"}</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="cmpQuery" aria-label="Search compound by formula, CAS, or name" value="${r(t.cmpQuery)}" placeholder="H2SO4, 64-17-5, or eth" />
        <button type="button" id="pc-cmp-btn" class="pc-btn pc-btn--primary" data-action="run-cmp-lookup" ${t.cmpBusy?"disabled":""}>${t.cmpBusy?"Searching…":"Lookup"}</button>
      </div>
      <div id="pc-cmp-results">${It()}</div>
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
        ${e.map(n=>`<button type="button" class="pc-chip" data-action="preset-formula" data-val="${r(n.formula||n.name)}">${r(n.name)}</button>`).join("")}
      </div>
      ${t.formulaError?`<div class="pc-error">${r(t.formulaError)}</div>`:""}
      ${a?`
        <div class="pc-result">
          <div class="pc-result-main">${a.molarMass.toFixed(3)} g/mol</div>
          <div class="pc-table-wrap">
            <table class="pc-table">
              <thead><tr><th>Element</th><th>Count</th><th>Mass (g/mol)</th><th>Mass %</th></tr></thead>
              <tbody>
                ${a.breakdown.map(n=>`<tr><td>${r(n.symbol)} (${r(n.name)})</td><td>${n.count}</td><td>${n.massContribution.toFixed(3)}</td><td>${n.massPercent.toFixed(2)}%</td></tr>`).join("")}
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
            ${t.balanced.reactants.map((n,l)=>{var s,o;return`
              <div class="pc-field">
                <label class="pc-label">${n.coefficient} ${r(n.formula)} (${n.parsed.molarMass.toFixed(2)} g/mol)</label>
                <div class="pc-input-group">
                  <input class="pc-input" data-reactant-amt="${l}" value="${r(((s=t.reactantAmounts[l])==null?void 0:s.amount)??"")}" placeholder="amount" />
                  <select class="pc-select" data-reactant-unit="${l}">${S(["g","mg","kg","mol","mmol"],((o=t.reactantAmounts[l])==null?void 0:o.unit)??"g")}</select>
                </div>
              </div>
            `}).join("")}
          </div>
          <div class="pc-grid-2">
            <div class="pc-field">
              <label class="pc-label">Target Product</label>
              <select class="pc-select" data-bind="targetProductIdx" style="width:100%">
                ${t.balanced.products.map((n,l)=>`<option value="${l}"${l===t.targetProductIdx?" selected":""}>${n.coefficient} ${r(n.formula)} (${n.parsed.molarMass.toFixed(2)} g/mol)</option>`).join("")}
              </select>
            </div>
            <div class="pc-field">
              <label class="pc-label">Actual Yield (optional for % yield)</label>
              <div class="pc-input-group">
                <input class="pc-input" data-bind="actualYieldAmount" value="${r(t.actualYieldAmount)}" placeholder="optional" />
                <select class="pc-select" data-bind="actualYieldUnit">${S(["g","mg","kg","mol","mmol"],t.actualYieldUnit)}</select>
              </div>
              ${(()=>{var l;const n=(((l=p==null?void 0:p.getLabReadings)==null?void 0:l.call(p))||[]).filter(s=>["g","mg","kg"].includes(s.unit));return n.length===0?"":`<select class="pc-select" data-action="pick-lab-yield" aria-label="Pick actual yield mass from Lab Readings" style="width:100%;margin-top:6px">
                  <option value="">Pick actual yield from Lab Readings…</option>
                  ${n.slice(0,10).map(s=>`<option value="${s.value}|${r(s.unit)}">${s.value} ${r(s.unit)} · ${r(s.sampleLabel||s.sessionTag)}</option>`).join("")}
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
              <div class="pc-stat"><div class="pc-stat-lbl">Theoretical Yield</div><div class="pc-stat-val">${$(t.stoichResult.targetProduct.theoreticalYieldGrams)} g (${$(t.stoichResult.targetProduct.theoreticalYieldMol)} mol)</div></div>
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
  `}function Fe(){const e=Z().filter(l=>l.kind==="buffer_pka"),a=Z().filter(l=>l.kind==="stock_molarity"),n=Z().filter(l=>l.kind==="reagent_mw");return`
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
            ${t.dilExtra.map(([l,s])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(s)}</div></div>`).join("")}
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
      ${n.length>0?`<div class="pc-chip-row">${n.map(l=>`<button type="button" class="pc-chip" data-action="preset-mw" data-name="${r(l.formula||l.name)}" data-val="${l.value}">${r(l.name)} (${l.value} g/mol)</button>`).join("")}</div>`:""}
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
            ${t.molExtra.map(([l,s])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(s)}</div></div>`).join("")}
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
          ${xe.map(l=>`<option value="${l.pKa}">${r(l.label)} · pKa ${l.pKa.toFixed(2)} (${r(l.acidFormula)}/${r(l.baseFormula)})</option>`).join("")}
          ${e.map(l=>`<option value="${l.value}">Custom: ${r(l.name)} · pKa ${l.value}</option>`).join("")}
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
      ${t.bufWarnings.map(l=>`<div class="pc-warn">${r(l)}</div>`).join("")}
      ${t.bufResultText?`
        <div class="pc-result">
          <div class="pc-result-main">${r(t.bufResultText)}</div>
          <div class="pc-result-grid">
            ${t.bufExtra.map(([l,s])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(s)}</div></div>`).join("")}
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
            <option value="strong_acid"${t.ab.mode==="strong_acid"?" selected":""}>Strong acid</option>
            <option value="strong_base"${t.ab.mode==="strong_base"?" selected":""}>Strong base</option>
            <option value="weak_acid"${t.ab.mode==="weak_acid"?" selected":""}>Weak acid (pKa)</option>
            <option value="weak_base"${t.ab.mode==="weak_base"?" selected":""}>Weak base (pKb)</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Concentration (M)</label>
          <input class="pc-input" data-bind="ab.concM" value="${r(t.ab.concM)}" placeholder="0.10" />
        </div>
        <div class="pc-field">
          <label class="pc-label">${t.ab.mode==="weak_base"?"pKb":"pKa"} (weak only)</label>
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
            ${t.abExtra.map(([l,s])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(s)}</div></div>`).join("")}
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
            ${t.titrExtra.map(([l,s])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(s)}</div></div>`).join("")}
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
        <div style="display:grid;grid-template-columns:minmax(0,1fr) 82px;gap:8px;align-items:start">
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
            ${t.blExtra.map(([l,s])=>`<div class="pc-stat"><div class="pc-stat-lbl">${r(l)}</div><div class="pc-stat-val">${r(s)}</div></div>`).join("")}
          </div>
          ${t.blSvg||""}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-bl">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-bl">Log to Notes</button>
          </div>
        </div>
      `:""}
    </section>
  `}function Le(){return`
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
            ${t.kinHalfLifeMin&&(p!=null&&p.startLabTimer)?`<button type="button" class="pc-btn pc-btn--sm" data-action="start-kin-timer">Start t½ Timer (${t.kinHalfLifeMin}m)</button>`:""}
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
  `}function Ae(){const e=ot(),a=Z();return`
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Pinned Lab Calculations</h3>
        <span class="pc-formula-tag">Synced · Schema v2</span>
      </div>
      <p class="pc-hint">Tap Open to reload any calculation live into its calculator with all inputs and units restored.</p>
      ${e.length===0?'<p class="pc-hint">No pinned calculations yet. Solve any formula, dilution, buffer, or kinetics calculation and tap Pin.</p>':e.map(n=>`
          <div class="pc-list-item">
            <div style="min-width:0;flex:1">
              <div style="font-weight:600;font-size:13px;color:var(--text)">${r(n.title)}</div>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald);margin-top:2px">${r(n.resultSummary)}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${r(n.calcType)} · ${new Date(n.updatedAt).toLocaleString()}</div>
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm pc-btn--primary" data-action="open-pin" data-id="${r(n.id)}">Open</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-pin" data-id="${r(n.id)}">Log</button>
              <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-pin" data-id="${r(n.id)}">Delete</button>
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
      ${a.map(n=>`
        <div class="pc-list-item">
          <div>
            <div style="font-weight:600;font-size:13px">${r(n.name)} ${n.formula?`<span style="color:var(--text-muted);font-family:var(--font-mono)">(${r(n.formula)})</span>`:""}</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald)">${n.value} ${r(n.unit)} · ${r(n.kind)}</div>
          </div>
          <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-const" data-id="${r(n.id)}">Remove</button>
        </div>
      `).join("")}
    </section>
  `}function Re(e,a){if(e==="cmpQuery")t.cmpQuery=a;else if(e==="formulaInput")t.formulaInput=a;else if(e==="eqInput")t.eqInput=a;else if(e==="targetProductIdx")t.targetProductIdx=Number(a)||0;else if(e==="actualYieldAmount")t.actualYieldAmount=a;else if(e==="actualYieldUnit")t.actualYieldUnit=a;else if(e==="newConstName")t.newConstName=a;else if(e==="newConstKind")t.newConstKind=a;else if(e==="newConstFormula")t.newConstFormula=a;else if(e==="newConstValue")t.newConstValue=a;else if(e.startsWith("dil."))t.dil[e.slice(4)]=a;else if(e.startsWith("mol."))t.mol[e.slice(4)]=a;else if(e.startsWith("buf."))t.buf[e.slice(4)]=a;else if(e.startsWith("ab.")){const n=e.slice(3);n==="mode"?t.ab.mode=a:t.ab[n]=a}else if(e.startsWith("titr."))t.titr[e.slice(5)]=a;else if(e.startsWith("bl."))t.bl[e.slice(3)]=a;else if(e.startsWith("gibbs."))t.gibbs[e.slice(6)]=a;else if(e.startsWith("eqK."))t.eqK[e.slice(4)]=a;else if(e.startsWith("kin.")){const n=e.slice(4);n==="order"?t.kin.order=Number(a):t.kin[n]=a}else e.startsWith("arr.")&&(t.arr[e.slice(4)]=a)}function x(){var l;if(!F)return;const e=ot().length,a=((l=p==null?void 0:p.getActiveExperiment)==null?void 0:l.call(p))??null;let n="";t.tab==="stoich"?n=He():t.tab==="solutions"?n=Fe():t.tab==="thermo"?n=Le():n=Ae(),F.innerHTML=`
    <div id="pchem-root">
      ${a?`<div class="pc-hint" style="display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:var(--bg-card);border:1px solid var(--border)"><span class="pc-badge">Active run</span><span style="color:var(--text);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r(a.title)}</span><span style="margin-left:auto;font-size:11px;color:var(--text-muted)">Pins auto-link</span></div>`:""}
      ${t.transferNote?`<div class="pc-transfer-banner"><span>From Lab Scanner: ${r(t.transferNote)}</span><button type="button" class="pc-btn pc-btn--sm" data-action="dismiss-transfer">Dismiss</button></div>`:""}
      <div class="pc-tabs" role="tablist" aria-label="Physical Chemistry tools">
        <button type="button" role="tab" aria-selected="${t.tab==="stoich"}" class="pc-tab ${t.tab==="stoich"?"active":""}" data-action="set-tab" data-tab="stoich">Stoich</button>
        <button type="button" role="tab" aria-selected="${t.tab==="solutions"}" class="pc-tab ${t.tab==="solutions"?"active":""}" data-action="set-tab" data-tab="solutions">Solutions</button>
        <button type="button" role="tab" aria-selected="${t.tab==="thermo"}" class="pc-tab ${t.tab==="thermo"?"active":""}" data-action="set-tab" data-tab="thermo">Thermo</button>
        <button type="button" role="tab" aria-selected="${t.tab==="pinned"}" class="pc-tab ${t.tab==="pinned"?"active":""}" data-action="set-tab" data-tab="pinned">Pinned ${e>0?`<span class="pc-badge">${e}</span>`:""}</button>
      </div>
      ${n}
    </div>
  `,Ne(F),ze(F)}function Ne(e){let a=0;e.querySelectorAll(".pc-field").forEach(n=>{var u;const l=n.querySelector("label.pc-label"),s=Array.from(n.querySelectorAll("input, select"));if(!s.length)return;const o=((u=l==null?void 0:l.textContent)==null?void 0:u.trim())||"Field",i=s[0];i.id||(i.id=`pc-ctl-${++a}`),i.name||(i.name=i.dataset.bind||i.id),l&&!l.htmlFor&&(l.htmlFor=i.id);for(let d=1;d<s.length;d++){const c=s[d];c.id||(c.id=`pc-ctl-${++a}`),c.name||(c.name=c.dataset.bind||c.id),c.getAttribute("aria-label")||c.setAttribute("aria-label",c.tagName==="SELECT"?`${o} unit`:o)}}),e.querySelectorAll("input, select").forEach(n=>{var s,o,i;if(n.id||(n.id=`pc-ctl-${++a}`),n.name||(n.name=n.dataset.bind||n.id),!!!e.querySelector(`label[for="${n.id}"]`)&&!n.getAttribute("aria-label")){const u=(i=(o=(s=n.closest(".pc-card"))==null?void 0:s.querySelector(".pc-card-title"))==null?void 0:o.textContent)==null?void 0:i.trim(),d=n instanceof HTMLInputElement&&n.placeholder||u||n.dataset.bind||"Input";n.setAttribute("aria-label",d)}})}function ze(e){var a,n;e.querySelectorAll("[data-bind]").forEach(l=>{const s=l.tagName==="SELECT"?"change":"input";if(l.addEventListener(s,()=>{Re(l.dataset.bind,l.value)}),l.tagName==="INPUT"){const o=l.dataset.bind;(o==="cmpQuery"||o==="formulaInput"||o==="eqInput")&&l.addEventListener("keydown",i=>{i.key==="Enter"&&(i.preventDefault(),o==="cmpQuery"?Wt():o==="formulaInput"?(V(),x()):o==="eqInput"&&(tt(),x()))})}}),(a=e.querySelector('[data-action="pick-lab-yield"]'))==null||a.addEventListener("change",l=>{const s=l.target.value;if(s){const[o,i]=s.split("|");t.actualYieldAmount=o,["g","mg","kg"].includes(i)&&(t.actualYieldUnit=i),x()}}),e.querySelectorAll("[data-reactant-amt]").forEach(l=>{l.addEventListener("input",()=>{const s=Number(l.dataset.reactantAmt);t.reactantAmounts[s]&&(t.reactantAmounts[s].amount=l.value)})}),e.querySelectorAll("[data-reactant-unit]").forEach(l=>{l.addEventListener("change",()=>{const s=Number(l.dataset.reactantUnit);t.reactantAmounts[s]&&(t.reactantAmounts[s].unit=l.value)})}),(n=e.querySelector('[data-action="pick-pka"]'))==null||n.addEventListener("change",l=>{const s=l.target.value;s&&(t.buf.pKa=s,x())}),e.querySelectorAll("[data-action]").forEach(l=>{l.tagName!=="SELECT"&&l.addEventListener("click",()=>{var o,i,u,d;const s=l.dataset.action;if(s==="set-tab")t.tab=l.dataset.tab||"stoich",x();else if(s==="dismiss-transfer")t.transferNote=null,x();else if(s==="preset-formula")t.formulaInput=l.dataset.val||"",V(),x();else if(s==="run-formula")V(),x();else if(s==="pin-formula"&&t.formulaResult)R("formula",`MW: ${t.formulaResult.input}`,{formula:t.formulaResult.input},{},`${t.formulaResult.molarMass.toFixed(3)} g/mol`);else if(s==="log-formula"&&t.formulaResult)L(`Molar Mass (${t.formulaResult.input})`,`${t.formulaResult.molarMass.toFixed(3)} g/mol`,t.formulaResult.breakdown.map(c=>[c.symbol,`${c.count} atoms · ${c.massPercent.toFixed(2)}%`]));else if(s==="use-mw-molarity"&&t.formulaResult)t.mol.formula=t.formulaResult.input,t.mol.molarMass=t.formulaResult.molarMass.toFixed(3),t.tab="solutions",x();else if(s==="preset-eq")t.eqInput=l.dataset.val||"",tt(),x();else if(s==="run-balance")tt(),x();else if(s==="run-stoich")Ot(),x();else if(s==="pin-stoich"&&t.balanced&&t.stoichResult){const c={equation:t.balanced.formatted,targetProductIdx:t.targetProductIdx,actualYieldAmount:t.actualYieldAmount},v={actualYieldUnit:t.actualYieldUnit};t.reactantAmounts.forEach((m,b)=>{c[`r_${b}`]=m.amount,v[`r_${b}`]=m.unit}),R("stoichiometry",`Yield: ${t.stoichResult.targetProduct.formula}`,c,v,`Limiting: ${t.stoichResult.limitingFormula} · Theo: ${$(t.stoichResult.targetProduct.theoreticalYieldGrams)} g`)}else if(s==="log-stoich"&&t.balanced&&t.stoichResult){const c=t.stoichResult.targetProduct;L(`Stoichiometry (${t.balanced.formatted})`,`Theoretical ${c.formula} = ${$(c.theoreticalYieldGrams)} g (${$(c.theoreticalYieldMol)} mol)`,[["Limiting Reagent",t.stoichResult.limitingFormula],...c.percentYield!==null?[["Percent Yield",`${c.percentYield.toFixed(1)}%`]]:[]])}else if(s==="preset-stock")t.dil.c1=l.dataset.val||"",t.dil.c1Unit=l.dataset.unit||"M",x();else if(s==="run-dil")ft(),x();else if(s==="pin-dil"&&t.dilResultText)R("dilution",`Dilution (${t.dil.c1||"?"}→${t.dil.c2||"?"})`,{c1:t.dil.c1,v1:t.dil.v1,c2:t.dil.c2,v2:t.dil.v2},{c1Unit:t.dil.c1Unit,v1Unit:t.dil.v1Unit,c2Unit:t.dil.c2Unit,v2Unit:t.dil.v2Unit},t.dilResultText);else if(s==="log-dil"&&t.dilResultText)L("Dilution (C₁V₁ = C₂V₂)",t.dilResultText,t.dilExtra);else if(s==="lookup-mol-mw"){try{const c=J(t.mol.formula);t.mol.molarMass=c.molarMass.toFixed(3),t.molError=null}catch(c){t.molError=c instanceof Error?c.message:"Invalid formula"}x()}else if(s==="preset-mw")t.mol.formula=l.dataset.name||"",t.mol.molarMass=l.dataset.val||"",x();else if(s==="run-mol")vt(),x();else if(s==="pin-mol"&&t.molResultText)R("molarity",`Molarity: ${t.mol.formula||"Solution"}`,{formula:t.mol.formula,mass:t.mol.mass,molarMass:t.mol.molarMass,volume:t.mol.volume,molarity:t.mol.molarity,solventKg:t.mol.solventKg},{massUnit:t.mol.massUnit,volumeUnit:t.mol.volumeUnit,molarityUnit:t.mol.molarityUnit},t.molResultText);else if(s==="log-mol"&&t.molResultText)L(`Molarity (${t.mol.formula||"Solution"})`,t.molResultText,t.molExtra);else if(s==="run-buf")ht(),x();else if(s==="pin-buf"&&t.bufResultText)R("buffer",`Buffer (pKa ${t.buf.pKa||"?"})`,{pH:t.buf.pH,pKa:t.buf.pKa,baseConc:t.buf.baseConc,acidConc:t.buf.acidConc},{baseUnit:t.buf.baseUnit,acidUnit:t.buf.acidUnit},t.bufResultText);else if(s==="log-buf"&&t.bufResultText)L("Buffer pH (Henderson-Hasselbalch)",t.bufResultText,t.bufExtra);else if(s==="run-gibbs")Jt(),x();else if(s==="pin-gibbs"&&t.gibbsResultText)R("gibbs",`Gibbs (${t.gibbsResultText})`,{dG:t.gibbs.dG,dH:t.gibbs.dH,T:t.gibbs.T,dS:t.gibbs.dS},{dGUnit:t.gibbs.dGUnit,dHUnit:t.gibbs.dHUnit,TUnit:t.gibbs.TUnit,dSUnit:t.gibbs.dSUnit},t.gibbsResultText);else if(s==="log-gibbs"&&t.gibbsResultText)L("Gibbs Free Energy",t.gibbsResultText,t.gibbsExtra);else if(s==="run-eqk")Bt(),x();else if(s==="pin-eqk"&&t.eqKResultText)R("equilibrium",`Equilibrium (${t.eqKResultText})`,{dG0:t.eqK.dG0,T:t.eqK.T,K:t.eqK.K},{dG0Unit:t.eqK.dG0Unit,TUnit:t.eqK.TUnit},t.eqKResultText);else if(s==="log-eqk"&&t.eqKResultText)L("Equilibrium Constant",t.eqKResultText,t.eqKExtra);else if(s==="run-kin")Vt(),x();else if(s==="pin-kin"&&t.kinResultText)R("kinetics",`Order ${t.kin.order} Kinetics`,{order:t.kin.order,a0:t.kin.a0,at:t.kin.at,k:t.kin.k,t:t.kin.t},{timeUnit:t.kin.timeUnit},t.kinResultText);else if(s==="log-kin"&&t.kinResultText)L(`Integrated Rate Law (Order ${t.kin.order})`,t.kinResultText,t.kinExtra);else if(s==="run-cmp-lookup")Wt();else if(s==="apply-cmp-mw"||s==="apply-cmp-pka"||s==="apply-cmp-dhf"||s==="save-cmp-preset")Dt(s,Number(l.dataset.idx));else if(s==="run-ab")Gt(),x();else if(s==="pin-ab"&&t.abResultText)R("acid_base",`Acid/Base (${t.ab.mode.replace("_"," ")})`,{...t.ab},{},t.abResultText);else if(s==="log-ab"&&t.abResultText)L(`Acid/Base pH (${t.ab.mode.replace("_"," ")})`,t.abResultText,t.abExtra);else if(s==="run-titr")gt(),x();else if(s==="pin-titr"&&t.titrResultText)R("titration","Titration Equivalence",{rawText:t.titr.rawText},{},t.titrResultText);else if(s==="log-titr"&&t.titrResultText)L("Titration Curve Analysis",t.titrResultText,t.titrExtra);else if(s==="run-bl")$t(),x();else if(s==="pin-bl"&&t.blResultText)R("beer_lambert",`Beer-Lambert (${t.bl.wavelengthNm||"spec"} nm)`,{...t.bl},{concUnit:t.bl.concUnit},t.blResultText);else if(s==="log-bl"&&t.blResultText)L("Beer-Lambert Calibration",t.blResultText,t.blExtra);else if(s==="start-kin-timer"&&t.kinHalfLifeMin)(o=p==null?void 0:p.startLabTimer)==null||o.call(p,{task:`Kinetics t½ (Order ${t.kin.order})`,durationMin:t.kinHalfLifeMin});else if(s==="run-arr")jt(),x();else if(s==="pin-arr"&&t.arrResultText)R("arrhenius",`Arrhenius (${t.arrResultText})`,{k1:t.arr.k1,T1:t.arr.T1,k2:t.arr.k2,T2:t.arr.T2,EaKJ:t.arr.EaKJ},{T1Unit:t.arr.T1Unit,T2Unit:t.arr.T2Unit},t.arrResultText);else if(s==="log-arr"&&t.arrResultText)L("Arrhenius Activation Energy",t.arrResultText,t.arrExtra);else if(s==="open-pin"){const c=ot().find(v=>v.id===l.dataset.id);c&&Ke(c)}else if(s==="log-pin"){const c=ot().find(v=>v.id===l.dataset.id);c&&L(c.title,c.resultSummary)}else if(s==="del-pin"){const c=l.dataset.id,v=Date.now();Q(m=>({...m,pinnedCalcs:(m.pinnedCalcs||[]).map(b=>b.id===c?{...b,deletedAt:v,updatedAt:v}:b)})),x()}else if(s==="add-const"){const c=t.newConstName.trim();let v=w(t.newConstValue);const m=t.newConstFormula.trim();if(!c){(i=p==null?void 0:p.showToast)==null||i.call(p,"Enter a reagent/constant name");return}if(v===null&&t.newConstKind==="reagent_mw"&&m)try{v=Number(J(m).molarMass.toFixed(3))}catch{v=null}if(v===null||v<=0){(u=p==null?void 0:p.showToast)==null||u.call(p,"Enter a valid positive value (or formula for MW)");return}const b=_t("rc"),T=t.newConstKind==="reagent_mw"?"g/mol":t.newConstKind==="stock_molarity"?"M":"pKa",k={id:b,name:c,kind:t.newConstKind,formula:m,value:v,unit:T,updatedAt:Date.now(),deletedAt:null};Q(h=>({...h,customConstants:{...h.customConstants||{},[b]:k}})),t.newConstName="",t.newConstFormula="",t.newConstValue="",(d=p==null?void 0:p.showToast)==null||d.call(p,`Saved preset "${c}"`),x()}else if(s==="del-const"){const c=l.dataset.id;if(!c)return;const v=Date.now();Q(m=>{var T;const b=(T=m.customConstants)==null?void 0:T[c];return b?{...m,customConstants:{...m.customConstants,[c]:{...b,deletedAt:v,updatedAt:v}}}:m}),x()}})})}function Yt(e,a){var n,l;yt(),F=e,p=a,G=((n=a.getModuleState)==null?void 0:n.call(a))||{pinnedCalcs:[],customConstants:{}},st=((l=a.subscribe)==null?void 0:l.call(a,s=>{G=s||{pinnedCalcs:[],customConstants:{}},t.tab==="pinned"&&x()}))??null,a.initialSubRoute&&["stoich","solutions","thermo","pinned"].includes(a.initialSubRoute)&&(t.tab=a.initialSubRoute),x()}function yt(){st&&(st(),st=null),F&&(F.innerHTML="",F=null),p=null}function Xt(e){["stoich","solutions","thermo","pinned"].includes(e)&&(t.tab=e,x())}function Zt(e){if(!e||typeof e!="object")return;const a=e;if(a.kind==="buffer"){t.tab="solutions",a.pH!==null&&a.pH!==void 0&&Number.isFinite(a.pH)&&(t.buf.pH=String(a.pH)),a.pKa!==null&&a.pKa!==void 0&&Number.isFinite(a.pKa)&&(t.buf.pKa=String(a.pKa)),a.concUnit&&(t.buf.acidUnit=a.concUnit,t.buf.baseUnit=a.concUnit),a.acidConc!==null&&a.acidConc!==void 0&&(t.buf.acidConc=String(a.acidConc)),a.baseConc!==null&&a.baseConc!==void 0&&(t.buf.baseConc=String(a.baseConc)),a.pH!==null&&a.pH!==void 0&&a.pKa!==null&&a.pKa!==void 0&&a.acidConc&&!a.baseConc?t.buf.baseConc="":a.pH!==null&&a.pH!==void 0&&a.pKa!==null&&a.pKa!==void 0&&a.acidConc&&a.baseConc&&(t.buf.pH=""),ht();const o=a.tempC!==null&&a.tempC!==void 0?` · ${a.tempC} °C`:"";t.transferNote=`Loaded buffer data (${a.label||"Lab note"}${o}) into Henderson-Hasselbalch solver.`,x();return}if(a.kind==="titration"&&Array.isArray(a.points)&&a.points.length>=2){t.tab="solutions",t.titr.rawText=a.points.map(o=>`${o.volumeMl} mL  ${o.pH}`).join(`
`),gt(),t.transferNote=`Loaded ${a.points.length} titration points (${a.label||"Lab note"}) into Titration Analyzer.`,x();return}if(a.kind==="beer_lambert"&&Array.isArray(a.standards)&&a.standards.length>=2){t.tab="solutions",t.bl.rawText=a.standards.map(o=>`${o.conc}  ${o.abs}`).join(`
`),a.concUnit&&["uM","mM","M"].includes(a.concUnit)&&(t.bl.concUnit=a.concUnit),a.wavelengthNm!==null&&a.wavelengthNm!==void 0&&(t.bl.wavelengthNm=String(a.wavelengthNm)),a.unknownAbs!==null&&a.unknownAbs!==void 0&&(t.bl.unknownAbs=String(a.unknownAbs)),$t(),t.transferNote=`Loaded ${a.standards.length} calibration standards into Beer-Lambert curve.`,x();return}if(a.kind==="molarity"){if(t.tab="solutions",a.mass!==null&&a.mass!==void 0&&(t.mol.mass=String(a.mass)),a.massUnit&&(t.mol.massUnit=a.massUnit),a.volume!==null&&a.volume!==void 0&&(t.mol.volume=String(a.volume)),a.volumeUnit&&(t.mol.volumeUnit=a.volumeUnit),a.formula){t.mol.formula=a.formula;try{t.mol.molarMass=J(a.formula).molarMass.toFixed(3)}catch{}}t.mol.molarity="",vt(),t.transferNote=`Loaded solution prep (${a.formula||a.label||"Lab note"}) into Molarity calculator.`,x();return}if(a.kind==="dilution"){t.tab="solutions",a.c1!==null&&a.c1!==void 0&&(t.dil.c1=String(a.c1)),a.c1Unit&&(t.dil.c1Unit=a.c1Unit),a.v1!==null&&a.v1!==void 0&&(t.dil.v1=String(a.v1)),a.v1Unit&&(t.dil.v1Unit=a.v1Unit),a.v2!==null&&a.v2!==void 0&&(t.dil.v2=String(a.v2)),a.v2Unit&&(t.dil.v2Unit=a.v2Unit),t.dil.c2=a.c2!==null&&a.c2!==void 0?String(a.c2):"",a.c2Unit&&(t.dil.c2Unit=a.c2Unit),ft(),t.transferNote=`Loaded dilution (${a.label||"Lab note"}) into C₁V₁ = C₂V₂ calculator.`,x();return}if(a.kind==="formula"){t.tab="stoich",t.formulaInput=a.formula,V(),t.transferNote=`Parsed formula ${a.formula} from Lab Note.`,x();return}if(a.kind==="equation"){t.tab="stoich",t.eqInput=a.equation,tt(),t.transferNote="Balanced equation from Lab Note.",x();return}if(!("value"in a)||!Number.isFinite(a.value))return;const n=String(a.unit||"").trim(),l=n.toLowerCase(),s=a.sampleLabel?`${a.sampleLabel}: `:"";if(n==="g"||n==="mg"||n==="kg"||n==="ug"||n==="µg")t.tab="solutions",t.mol.mass=String(a.value),t.mol.massUnit=n==="µg"?"ug":n,t.mol.molarity="",t.transferNote=`Loaded balance reading (${s}${a.value} ${n}) into Molarity mass.`;else if(l==="ph"){t.tab="solutions",t.buf.pH=String(a.value),t.buf.baseConc="",a.tempC!==null&&a.tempC!==void 0&&(t.ab.tempC=String(a.tempC));const o=a.tempC!==null&&a.tempC!==void 0&&Math.abs(a.tempC-25)>2?` (Temp ${a.tempC} °C — check Tris dpKa/dT ≈ −0.028/°C)`:"";t.transferNote=`Loaded pH meter reading (${s}pH ${a.value}${o}) into Buffer calculator.`}else n==="mL"||n==="uL"||n==="µL"||n==="L"?(t.tab="solutions",t.dil.v1=String(a.value),t.dil.v1Unit=n==="µL"?"uL":n,t.transferNote=`Loaded volume (${s}${a.value} ${n}) into Dilution V₁.`):n==="Abs"||n==="%T"?(t.tab="solutions",t.bl.unknownAbs=String(a.value),a.wavelengthNm!==null&&a.wavelengthNm!==void 0&&(t.bl.wavelengthNm=String(a.wavelengthNm)),t.transferNote=`Loaded spectrophotometer reading (${s}${a.value} ${n}) into Beer-Lambert unknown.`):n==="°C"||n==="C"||n==="K"?(t.tab="thermo",t.gibbs.T=String(a.value),t.gibbs.TUnit=n==="K"?"K":"C",t.gibbs.dG="",t.transferNote=`Loaded temperature (${s}${a.value} ${n}) into Gibbs calculator.`):t.transferNote=`Received lab reading: ${s}${a.value} ${n}`;x()}if(typeof window<"u"){const e=window;e.StoichModules=e.StoichModules||{},e.StoichModules.pchem={mount:Yt,unmount:yt,setSubRoute:Xt,receiveTransfer:Zt}}return A.mount=Yt,A.receiveTransfer=Zt,A.setSubRoute=Xt,A.unmount=yt,Object.defineProperty(A,Symbol.toStringTag,{value:"Module"}),A})({});
