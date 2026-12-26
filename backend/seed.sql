-- Stoich D1 Seed Data (idempotent via INSERT OR IGNORE)
-- Timestamps are Unix epoch milliseconds.

-- 1. Eight common lab compounds (thermo values at 298.15 K, 1 bar: dHf & dGf in kJ/mol, S0 in J/(mol*K))
INSERT OR IGNORE INTO compounds (
  id, formula, iupac_name, cas_number, molar_mass, smiles, pka, bp_c, mp_c, density, thermo_json, updated_at
) VALUES
  (
    'cmp_h2o', 'H2O', 'Water', '7732-18-5', 18.015, 'O', 14.0, 100.0, 0.0, 0.997,
    '{"state":"l","dHf_kJ_mol":-285.83,"dGf_kJ_mol":-237.13,"S0_J_mol_K":69.95}',
    1766707200000
  ),
  (
    'cmp_hcl', 'HCl', 'Hydrogen chloride', '7647-01-0', 36.458, 'Cl', -6.3, -85.05, -114.22, 1.18,
    '{"state":"g","dHf_kJ_mol":-92.31,"dGf_kJ_mol":-95.30,"S0_J_mol_K":186.91}',
    1766707200000
  ),
  (
    'cmp_naoh', 'NaOH', 'Sodium hydroxide', '1310-73-2', 39.997, '[Na+].[OH-]', 13.8, 1388.0, 323.0, 2.13,
    '{"state":"s","dHf_kJ_mol":-425.61,"dGf_kJ_mol":-379.49,"S0_J_mol_K":64.46}',
    1766707200000
  ),
  (
    'cmp_h2so4', 'H2SO4', 'Sulfuric acid', '7664-93-9', 98.079, 'OS(=O)(=O)O', -3.0, 337.0, 10.31, 1.8302,
    '{"state":"l","dHf_kJ_mol":-813.99,"dGf_kJ_mol":-689.90,"S0_J_mol_K":156.90}',
    1766707200000
  ),
  (
    'cmp_etoh', 'C2H5OH', 'Ethanol', '64-17-5', 46.069, 'CCO', 15.9, 78.24, -114.14, 0.789,
    '{"state":"l","dHf_kJ_mol":-277.69,"dGf_kJ_mol":-174.78,"S0_J_mol_K":160.70}',
    1766707200000
  ),
  (
    'cmp_acoh', 'CH3COOH', 'Acetic acid', '64-19-7', 60.052, 'CC(=O)O', 4.76, 117.9, 16.6, 1.049,
    '{"state":"l","dHf_kJ_mol":-484.30,"dGf_kJ_mol":-389.90,"S0_J_mol_K":159.80}',
    1766707200000
  ),
  (
    'cmp_benzene', 'C6H6', 'Benzene', '71-43-2', 78.114, 'c1ccccc1', NULL, 80.1, 5.5, 0.876,
    '{"state":"l","dHf_kJ_mol":49.08,"dGf_kJ_mol":124.50,"S0_J_mol_K":173.40}',
    1766707200000
  ),
  (
    'cmp_kmno4', 'KMnO4', 'Potassium permanganate', '7722-64-7', 158.034, '[K+].[O-][Mn](=O)(=O)=O', NULL, NULL, 240.0, 2.703,
    '{"state":"s","dHf_kJ_mol":-837.20,"dGf_kJ_mol":-737.60,"S0_J_mol_K":171.71}',
    1766707200000
  );

-- 2. Five sample food items for NUTRO LK
INSERT OR IGNORE INTO food_items (
  id, name, category, serving_g, kcal, protein_g, carbs_g, fat_g, micronutrients_json, bioavailability_json, updated_at
) VALUES
  (
    'food_red_dhal', 'Red Lentils (Masoor Dhal, cooked)', 'legume', 100.0, 116.0, 9.0, 20.1, 0.4,
    '{"iron_mg":3.3,"calcium_mg":19.0,"vitamin_c_mg":1.5,"zinc_mg":1.3,"folate_ug":181.0}',
    '{"iron_form":"non-heme","enhancers":[],"inhibitors":["phytates","polyphenols"],"pairing_tip":"Pair with lime juice (vitamin C) to boost non-heme iron uptake."}',
    1766707200000
  ),
  (
    'food_lime_juice', 'Fresh Lime Juice', 'citrus', 30.0, 7.5, 0.1, 2.5, 0.0,
    '{"iron_mg":0.03,"calcium_mg":4.2,"vitamin_c_mg":9.0,"citrate_mg":1400.0}',
    '{"iron_form":"none","enhancers":["vitamin_c","citric_acid"],"inhibitors":[],"pairing_tip":"Add right before serving to reduce ferric iron to absorbable ferrous form."}',
    1766707200000
  ),
  (
    'food_mackerel', 'Canned Mackerel (drained)', 'fish', 100.0, 158.0, 23.2, 0.0, 6.3,
    '{"iron_mg":2.1,"calcium_mg":241.0,"vitamin_c_mg":0.0,"vitamin_b12_ug":6.9,"zinc_mg":1.1}',
    '{"iron_form":"heme","enhancers":["meat_fish_poultry_factor"],"inhibitors":[],"pairing_tip":"Heme iron and MFP factor also enhance non-heme iron from co-eaten legumes."}',
    1766707200000
  ),
  (
    'food_gotukola', 'Gotu Kola (Centella asiatica, raw)', 'leafy_green', 50.0, 18.0, 1.0, 3.0, 0.2,
    '{"iron_mg":2.6,"calcium_mg":85.0,"vitamin_c_mg":24.0,"beta_carotene_ug":1300.0}',
    '{"iron_form":"non-heme","enhancers":["vitamin_c"],"inhibitors":["oxalates"],"pairing_tip":"Serve raw as sambol with lime and scraped coconut for fat-soluble carotenoid uptake."}',
    1766707200000
  ),
  (
    'food_black_tea', 'Ceylon Black Tea (brewed)', 'beverage', 240.0, 2.0, 0.0, 0.7, 0.0,
    '{"iron_mg":0.05,"calcium_mg":0.0,"vitamin_c_mg":0.0,"caffeine_mg":47.0}',
    '{"iron_form":"none","enhancers":[],"inhibitors":["tannins","polyphenols"],"pairing_tip":"Separate from iron-rich meals by at least 60 minutes."}',
    1766707200000
  );

-- 3. Four sample module_entries (one per module) for user 'demo-user'
INSERT OR IGNORE INTO module_entries (
  id, user_id, module_id, entry_type, title, payload_json, updated_at, deleted_at
) VALUES
  (
    'ent_pchem_001',
    'demo-user',
    'pchem',
    'titration',
    'CH3COOH vs 0.100 M NaOH Potentiometric Titration',
    '{"experiment_type":"titration","conditions":{"temp_c":25.0,"pressure_atm":1.0},"data_points":[{"x":0.0,"y":2.88,"label":"initial"},{"x":12.5,"y":4.76,"label":"half-equivalence"},{"x":25.0,"y":8.72,"label":"equivalence"},{"x":30.0,"y":12.01,"label":"post-eq"}],"constants":{"pKa":4.76,"Ka":1.74e-5,"equivalence_ml":25.0},"notes":"Glass electrode calibrated at pH 4.01 and 7.00."}',
    1766710800000,
    NULL
  ),
  (
    'ent_orgo_001',
    'demo-user',
    'orgo',
    'yield_calc',
    'Fischer Esterification: Acetic Acid + Ethanol',
    '{"reaction_name":"Fischer Esterification (Ethyl Acetate)","reagents":[{"name":"Acetic acid","role":"reactant","equiv":1.0,"mmol":50.0},{"name":"Ethanol","role":"reactant","equiv":1.5,"mmol":75.0},{"name":"Sulfuric acid","role":"catalyst","equiv":0.05,"mmol":2.5}],"solvent":"neat (excess ethanol)","yield":{"theoretical_g":4.41,"actual_g":3.18,"percent":72.1},"tlc":{"mobile_phase":"30% EtOAc/hexanes","rf_values":[0.68],"notes":"Single UV-inactive spot stained with KMnO4."}}',
    1766714400000,
    NULL
  ),
  (
    'ent_nutro_001',
    'demo-user',
    'nutro',
    'meal_log',
    'Lunch — Masoor Dhal, Mackerel & Gotu Kola',
    '{"meal_slot":"lunch","items":[{"food_id":"food_red_dhal","grams":150},{"food_id":"food_mackerel","grams":100},{"food_id":"food_gotukola","grams":50},{"food_id":"food_lime_juice","grams":15}],"totals":{"kcal":353.8,"protein_g":37.8,"carbs_g":34.4,"fat_g":7.1,"iron_mg":9.67,"vitamin_c_mg":30.8,"calcium_mg":356.6},"bioavailability_notes":"Vitamin C from lime + gotu kola and heme factor from mackerel boost dhal non-heme iron; tea delayed 60 min."}',
    1766718000000,
    NULL
  ),
  (
    'ent_scan_001',
    'demo-user',
    'lab-scan',
    'scan_note',
    'Bench pH Meter Readout — Titration Run 2',
    '{"source_type":"notebook","tags":["titration","ph-meter","replicate-2"],"summary":"Captured 3 replicate equivalence readings from bench pH meter LCD (8.71, 8.73, 8.72)."}',
    1766721600000,
    NULL
  );

-- 4. One sample scan_assets row linked to ent_scan_001
INSERT OR IGNORE INTO scan_assets (
  id, entry_id, user_id, r2_key, mime_type, ocr_text, extracted_json, updated_at
) VALUES
  (
    'scan_001',
    'ent_scan_001',
    'demo-user',
    'demo-user/ent_scan_001/ph-run-2.jpg',
    'image/jpeg',
    'pH 8.71  25.0 C\npH 8.73  25.0 C\npH 8.72  25.0 C',
    '{"readings":[8.71,8.73,8.72],"unit":"pH","temp_c":25.0,"mean":8.72,"sd":0.01}',
    1766721600000
  );
