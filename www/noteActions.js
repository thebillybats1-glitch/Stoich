(() => {
  "use strict";

  const KNOWN_BUFFERS = [
    { match: /\b(?:h3po4|phosphate\s*1)\b/i, name: "Phosphate (pKa1)", pKa: 2.15 },
    { match: /\bcitrate\b/i, name: "Citrate (pKa2)", pKa: 4.76 },
    { match: /\b(?:formate|hcooh|formic)\b/i, name: "Formate", pKa: 3.75 },
    { match: /\b(?:acetate|acetic|ch3cooh|naoac|hoac)\b/i, name: "Acetate", pKa: 4.76 },
    { match: /\bmes\b/i, name: "MES", pKa: 6.15 },
    { match: /\b(?:bicarbonate|h2co3|hco3)\b/i, name: "Bicarbonate (pKa1)", pKa: 6.35 },
    { match: /\b(?:pbs|h2po4|hpo4|phosphate)\b/i, name: "Phosphate (pKa2)", pKa: 7.2 },
    { match: /\bmops\b/i, name: "MOPS", pKa: 7.2 },
    { match: /\bhepes\b/i, name: "HEPES", pKa: 7.55 },
    { match: /\btris\b/i, name: "Tris", pKa: 8.07 },
    { match: /\bborate\b/i, name: "Borate", pKa: 9.24 },
    { match: /\b(?:ammonium|nh4)\b/i, name: "Ammonium", pKa: 9.25 },
    { match: /\bcarbonate\b/i, name: "Carbonate (pKa2)", pKa: 10.33 }
  ];

  const ORGO_RULES = [
    { match: /\b(?:sn2|williamson|nacn|backside)\b/i, deckId: "sn2", label: "SN2 Deck" },
    { match: /\b(?:sn1|solvolysis|carbocation)\b/i, deckId: "sn1", label: "SN1 Deck" },
    { match: /\b(?:e2|t-?buok|zaitsev|hofmann)\b/i, deckId: "e2", label: "E2 Deck" },
    { match: /\b(?:e1|dehydration)\b/i, deckId: "e1", label: "E1 Deck" },
    { match: /\b(?:markovnikov|roor|peroxide|hbr|br2)\b/i, deckId: "addition", label: "Alkene Add" },
    { match: /\b(?:eas|friedel|nitration|bromination|benzene)\b/i, deckId: "eas", label: "EAS Deck" }
  ];

  function normConc(raw) {
    const low = String(raw || "").toLowerCase();
    if (low === "um" || low === "µm") return "uM";
    if (low === "mm") return "mM";
    return "M";
  }

  function normVol(raw) {
    const low = String(raw || "").toLowerCase();
    if (low === "ul" || low === "µl") return "uL";
    if (low === "ml") return "mL";
    return "L";
  }

  function normMass(raw) {
    const low = String(raw || "").toLowerCase();
    if (low === "ug" || low === "µg") return "ug";
    if (low === "mg") return "mg";
    if (low === "kg") return "kg";
    return "g";
  }

  function detectNoteActions(rawText) {
    const text = String(rawText || "").slice(0, 8000).replace(/\r/g, "\n").trim();
    if (!text) return [];
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean).slice(0, 200);
    const chips = [];

    const tempM = text.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i);
    const tempC = tempM ? Number(tempM[1]) : null;
    const wlM = text.match(/(\d{3,4}(?:\.\d+)?)\s*nm\b/i);
    const wavelengthNm = wlM && Number(wlM[1]) >= 180 && Number(wlM[1]) <= 1200 ? Number(wlM[1]) : null;

    // 1. Titration series
    const titrPts = [];
    for (const line of lines) {
      const m = line.match(/^(\d+(?:\.\d+)?)[ \t]*mL(?:[ \t]*[:;,=\-–—→][ \t]*|[ \t]+)(?:pH[ \t]*[:=]?[ \t]*)?(\d+(?:\.\d+)?)(?:[ \t]*pH)?\b/i);
      if (m) {
        const vol = Number(m[1]);
        const ph = Number(m[2]);
        if (Number.isFinite(vol) && vol >= 0 && Number.isFinite(ph) && ph >= 0 && ph <= 14) {
          titrPts.push({ volumeMl: vol, pH: ph });
        }
      }
    }
    if (titrPts.length >= 2) {
      chips.push({
        id: "titration",
        label: `Plot Titration (${titrPts.length} pts) →`,
        target: "pchem",
        subRoute: "solutions",
        payload: { kind: "titration", points: titrPts, tempC, label: "Lab note" }
      });
    }

    // 2. Beer-Lambert series
    const blStds = [];
    let blUnit = "mM";
    let unknownAbs = null;
    for (const line of lines) {
      const unk = line.match(/\b(?:unk|unknown|sample)\b[^\d+\-\n]{0,32}([+-]?\d+(?:\.\d+)?)[ \t]*(?:Abs|AU|OD)\b/i);
      if (unk && Number.isFinite(Number(unk[1]))) {
        unknownAbs = Number(unk[1]);
        continue;
      }
      const m = line.match(/(\d+(?:\.\d+)?)[ \t]*(uM|µM|mM|M)(?:[ \t]*[:;,=\-–—→][ \t]*|[ \t]+)(?:Abs[ \t]*[:=]?[ \t]*)?([+-]?\d+(?:\.\d+)?)[ \t]*(?:Abs|AU|OD)\b/i);
      if (m) {
        blUnit = normConc(m[2]);
        blStds.push({ conc: Number(m[1]), abs: Number(m[3]) });
      }
    }
    if (blStds.length >= 2) {
      chips.push({
        id: "beer_lambert",
        label: `Beer-Lambert (${blStds.length} stds) →`,
        target: "pchem",
        subRoute: "solutions",
        payload: { kind: "beer_lambert", wavelengthNm, standards: blStds, concUnit: blUnit, unknownAbs, label: "Lab note" }
      });
    }

    // 3. pH / Buffer
    const phM = text.match(/\bpH\s*[:=]?\s*(\d+(?:\.\d+)?)\b/i) || text.match(/(\d+(?:\.\d+)?)\s*pH\b/i);
    const pkaM = text.match(/\bpKa\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/i);
    const bufHit = KNOWN_BUFFERS.find(b => b.match.test(text)) || null;
    const concHits = Array.from(text.matchAll(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b/g));
    if (phM || pkaM || bufHit) {
      const pH = phM && Number(phM[1]) >= 0 && Number(phM[1]) <= 14 ? Number(phM[1]) : null;
      const pKa = pkaM ? Number(pkaM[1]) : (bufHit ? bufHit.pKa : null);
      if (pH !== null || pKa !== null) {
        chips.push({
          id: "buffer",
          label: `${bufHit ? bufHit.name : "Buffer"} ${pH !== null ? `pH ${pH}` : `pKa ${pKa}`} →`,
          target: "pchem",
          subRoute: "solutions",
          payload: {
            kind: "buffer",
            pH,
            pKa,
            acidConc: concHits[0] ? Number(concHits[0][1]) : null,
            baseConc: concHits[1] ? Number(concHits[1][1]) : null,
            concUnit: concHits[0] ? normConc(concHits[0][2]) : "M",
            tempC,
            label: bufHit ? bufHit.name : "Lab note"
          }
        });
      }
    }

    // 4. Molarity prep
    const molM = text.match(/(\d+(?:\.\d+)?)[ \t]*(ug|µg|mg|kg|g)(?:[ \t]+of)?(?:[ \t]+([A-Z][A-Za-z0-9()[\]·.]{0,39}))?[ \t]+(?:in|to)[ \t]+(\d+(?:\.\d+)?)[ \t]*(uL|µL|mL|L)\b/);
    if (molM) {
      chips.push({
        id: "molarity",
        label: `Molarity (${molM[1]} ${normMass(molM[2])}${molM[3] ? " " + molM[3] : ""}) →`,
        target: "pchem",
        subRoute: "solutions",
        payload: {
          kind: "molarity",
          mass: Number(molM[1]),
          massUnit: normMass(molM[2]),
          volume: Number(molM[4]),
          volumeUnit: normVol(molM[5]),
          formula: molM[3] || "",
          label: "Lab note"
        }
      });
    }

    // 5. Dilution
    const dilM = text.match(/(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b[^.\n]{0,36}?(?:->|→|to|in)\s*(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/i);
    if (dilM) {
      chips.push({
        id: "dilution",
        label: `Dilution ${dilM[1]}${normVol(dilM[2])}→${dilM[5]}${normVol(dilM[6])} →`,
        target: "pchem",
        subRoute: "solutions",
        payload: {
          kind: "dilution",
          v1: Number(dilM[1]),
          v1Unit: normVol(dilM[2]),
          c1: Number(dilM[3]),
          c1Unit: normConc(dilM[4]),
          v2: Number(dilM[5]),
          v2Unit: normVol(dilM[6]),
          c2: null,
          c2Unit: normConc(dilM[4]),
          label: "Lab note"
        }
      });
    }

    // 6. Chemical equation
    for (const line of lines) {
      if (/(?:->|→)/.test(line) && /[A-Z][a-z]?\d*/.test(line) && line.includes("+") && !/\b(?:mL|Abs)\b/i.test(line)) {
        const eq = line.replace(/^eq(?:uation)?\s*[:=]\s*/i, "").replace(/→/g, "->").trim();
        chips.push({
          id: "equation",
          label: `Balance Eq →`,
          target: "pchem",
          subRoute: "stoich",
          payload: { kind: "equation", equation: eq }
        });
        break;
      }
    }

    // 7. Formula MW (first hit)
    const fmRegex = /\b((?:[A-Z][a-z]?\d*){2,}(?:[·.]\d*H2O)?|[A-Z][a-z]?\((?:[A-Z][a-z]?\d*)+\)\d+)\b/g;
    for (const m of text.matchAll(fmRegex)) {
      const f = m[1];
      if (/^(?:PH|OD|AU|AT|IN|TO|IF|ON|OK|NO|ID|SD|MW|UV|IR|GC|LC|MS|NMR|TLC|PCR|PBS|MES|MOPS|Tris|HEPES|EDTA|DMSO|EtOAc|EtOH|MeOH|SN|EA|RSD|TODO|TASK)$/i.test(f)) continue;
      chips.push({
        id: `formula_${f}`,
        label: `MW: ${f} →`,
        target: "pchem",
        subRoute: "stoich",
        payload: { kind: "formula", formula: f }
      });
      break;
    }

    // 8. Timer duration
    const timM = text.match(/(?:(?:stir|heat|reflux|incubate|cool|wait|dry|centrifuge|shake|hold|mix)\s+(?:for\s+)?)?(\d{1,3})\s*(min(?:ute)?s?|hrs?|hours?)\b/i);
    if (timM) {
      const qty = Number(timM[1]);
      const mins = Math.min(240, Math.max(1, /^h/i.test(timM[2]) ? qty * 60 : qty));
      chips.push({
        id: `timer_${mins}`,
        label: `Start ${mins}m timer`,
        target: "timer",
        payload: { task: timM[0].trim().slice(0, 64), durationMin: mins }
      });
    }

    // 9. Orgo hint
    const orgoHit = ORGO_RULES.find(r => r.match.test(text));
    if (orgoHit) {
      chips.push({
        id: `orgo_${orgoHit.deckId}`,
        label: `Orgo: ${orgoHit.label} →`,
        target: "orgo",
        payload: { deckId: orgoHit.deckId }
      });
    }

    return chips.slice(0, 6);
  }

  window.StoichNoteActions = { detectNoteActions };
})();
