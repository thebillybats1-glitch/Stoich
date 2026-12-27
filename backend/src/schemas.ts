import { z } from "zod";

export const ModuleIdSchema = z.enum(["pchem", "orgo", "nutro", "lab-scan"]);
export type ModuleId = z.infer<typeof ModuleIdSchema>;

const FiniteNumber = z.number().finite();
const NonNegativeNumber = FiniteNumber.min(0);
const ShortText = z.string().trim().min(1).max(200);

// 1. Physical Chemistry (pchem) payload
export const PchemPayloadSchema = z
  .object({
    experiment_type: z.enum(["titration", "calorimetry", "kinetics"]),
    conditions: z
      .object({
        temp_c: FiniteNumber.min(-273.15).max(5000),
        pressure_atm: FiniteNumber.positive().max(10000).optional(),
      })
      .strict(),
    data_points: z
      .array(
        z
          .object({
            x: FiniteNumber,
            y: FiniteNumber,
            label: z.string().trim().max(80).optional(),
          })
          .strict()
      )
      .max(500),
    constants: z.record(z.string().min(1).max(64), FiniteNumber),
    notes: z.string().max(2000).optional(),
  })
  .strict();

// 1b. Stoich app PChem synced state payloads
export const PchemPinnedCalcPayloadSchema = z
  .object({
    calc_id: z.string().trim().min(1).max(64),
    calcType: z.string().trim().min(1).max(40),
    title: z.string().max(100),
    inputs: z.record(z.string().max(64), z.unknown()),
    units: z.record(z.string().max(64), z.unknown()),
    resultSummary: z.string().max(400),
    note: z.string().max(1000),
    experimentId: z.string().trim().max(64).nullable().optional(),
    createdAt: z.number().int().min(0),
  })
  .strict();

export const PchemCustomConstantPayloadSchema = z
  .object({
    constant_id: z.string().trim().min(1).max(64),
    name: z.string().max(80),
    kind: z.string().max(32),
    formula: z.string().max(80),
    value: FiniteNumber,
    unit: z.string().max(24),
  })
  .strict();

// 2. Organic Chemistry (orgo) payload
export const OrgoPayloadSchema = z
  .object({
    reaction_name: ShortText,
    reagents: z
      .array(
        z
          .object({
            name: ShortText,
            role: z.enum(["reactant", "reagent", "catalyst", "base", "acid"]).optional(),
            equiv: NonNegativeNumber,
            mmol: NonNegativeNumber,
          })
          .strict()
      )
      .min(1)
      .max(50),
    solvent: z.string().trim().max(120).optional(),
    yield: z
      .object({
        theoretical_g: NonNegativeNumber.optional(),
        actual_g: NonNegativeNumber.optional(),
        percent: FiniteNumber.min(0).max(200).optional(),
      })
      .strict()
      .optional(),
    tlc: z
      .object({
        mobile_phase: z.string().trim().max(120).optional(),
        rf_values: z.array(FiniteNumber.min(0).max(1)).max(20).optional(),
        notes: z.string().max(1000).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

// 2b. Stoich app Orgo synced state payloads
export const OrgoDeckProgressPayloadSchema = z
  .object({
    card_id: z.string().trim().min(1).max(80),
    attempts: z.number().int().min(0),
    firstTryPasses: z.number().int().min(0),
    completions: z.number().int().min(0),
    bestTimeMs: z.number().int().positive().nullable(),
  })
  .strict();

export const OrgoSm2SchedulePayloadSchema = z
  .object({
    card_id: z.string().trim().min(1).max(80),
    easeFactor: FiniteNumber.min(1.3).max(10),
    intervalDays: z.number().int().min(0),
    repetitions: z.number().int().min(0),
    dueDate: z.string().max(32),
    lastReviewedAt: z.number().int().min(0),
  })
  .strict();

// 3. NUTRO LK (nutro) payload
export const NutroPayloadSchema = z
  .object({
    meal_slot: z.enum(["breakfast", "lunch", "dinner", "snack", "pre_workout", "post_workout"]),
    items: z
      .array(
        z
          .object({
            food_id: z.string().trim().min(1).max(100),
            grams: NonNegativeNumber.max(10000),
          })
          .strict()
      )
      .min(1)
      .max(50),
    totals: z
      .object({
        kcal: NonNegativeNumber,
        protein_g: NonNegativeNumber,
        carbs_g: NonNegativeNumber,
        fat_g: NonNegativeNumber,
        iron_mg: NonNegativeNumber.optional(),
        calcium_mg: NonNegativeNumber.optional(),
        vitamin_c_mg: NonNegativeNumber.optional(),
        zinc_mg: NonNegativeNumber.optional(),
      })
      .strict(),
    bioavailability_notes: z.string().max(1500).optional(),
  })
  .strict();

// 3b. Stoich app NUTRO LK synced state payloads
const NutroSettingsFieldsSchema = z
  .object({
    profileId: z.enum(["lk_male_avg", "lk_female_avg"]),
    dietMode: z.enum(["non_veg", "egg_veg", "strict_veg"]),
    includeDairyInStrictVeg: z.boolean(),
    soakedPulses: z.boolean(),
    teaCoffeeWithMeals: z.boolean(),
    greensPrep: z.enum(["raw_sambola", "cooked_mallung"]),
    plateMode: z.enum(["realistic", "strict_cheapest"]),
    retailer: z.enum(["best_mix", "cargills", "keells", "arpico"]),
    horizonDays: z.union([z.literal(1), z.literal(7)]).optional(),
  })
  .strict();

export const NutroSettingsPayloadSchema = NutroSettingsFieldsSchema;

export const NutroTargetsPayloadSchema = z
  .object({
    kcalMin: NonNegativeNumber.nullable(),
    kcalMax: NonNegativeNumber.nullable(),
    digestibleProteinG: NonNegativeNumber.nullable(),
    maxSodiumMg: NonNegativeNumber.nullable(),
  })
  .strict();

export const NutroConstraintsPayloadSchema = z
  .object({
    excludedFoodIds: z.array(z.string().trim().min(1).max(64)).max(200),
    foodMaxGrams: z.record(z.string().min(1).max(64), NonNegativeNumber.max(5000)),
  })
  .strict();

export const NutroPriceOverridePayloadSchema = z
  .object({
    food_id: z.string().trim().min(1).max(64),
    purchase_unit_price_lkr: NonNegativeNumber.max(100000),
    lkr_per_100g_edible: NonNegativeNumber.max(100000),
    updated_at: z.string().trim().min(1).max(64),
  })
  .strict();

export const NutroSavedPlanPayloadSchema = z
  .object({
    plan_id: z.string().trim().min(1).max(64),
    name: z.string().max(80),
    createdAt: z.number().int().min(0),
    settingsSnapshot: NutroSettingsFieldsSchema,
    horizonDays: z.union([z.literal(1), z.literal(7)]),
    totalCostLkr: NonNegativeNumber,
    items: z
      .array(
        z
          .object({
            foodId: z.string().trim().min(1).max(64),
            grams: NonNegativeNumber.max(10000),
            costLkr: NonNegativeNumber,
          })
          .strict()
      )
      .max(120),
    summaryTotals: z
      .object({
        kcal: NonNegativeNumber,
        digestibleProteinG: NonNegativeNumber,
        absorbedIronMg: NonNegativeNumber,
        absorbedCalciumMg: NonNegativeNumber,
      })
      .strict(),
  })
  .strict();

// 4. Lab Scanner (lab-scan) payload
export const LabScanPayloadSchema = z
  .object({
    source_type: z.enum(["whiteboard", "notebook", "spectrum", "label"]),
    tags: z.array(z.string().trim().min(1).max(40)).max(25),
    summary: z.string().trim().min(1).max(4000),
  })
  .strict();

// 4b. Stoich app Lab Scanner synced state payload
export const LabReadingPayloadSchema = z
  .object({
    reading_id: z.string().trim().min(1).max(64),
    value: FiniteNumber,
    unit: z.string().max(16),
    instrumentType: z.string().max(32),
    sampleLabel: z.string().max(80),
    sessionTag: z.string().max(80),
    wavelengthNm: FiniteNumber.nullable(),
    tempC: FiniteNumber.nullable(),
    source: z.enum(["ocr", "manual"]),
    note: z.string().max(500),
    experimentId: z.string().trim().max(64).nullable().optional(),
    timestamp: z.number().int().min(0),
  })
  .strict();

// Base metadata shared by every synced module_entries row
const EntryBaseSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .regex(/^[A-Za-z0-9._:-]+$/, "Entry id may only contain letters, numbers, '.', '_', ':', '-'"),
  entry_type: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(200),
  updated_at: z.number().int().positive(),
  deleted_at: z.number().int().positive().nullable().optional(),
});

function refineEntryPayload(
  entry: { module_id: ModuleId; entry_type: string; payload: unknown },
  ctx: z.RefinementCtx
): void {
  const schemaMap: Record<string, z.ZodType> = {
    "pchem:pinned_calc": PchemPinnedCalcPayloadSchema,
    "pchem:custom_constant": PchemCustomConstantPayloadSchema,
    "orgo:deck_progress": OrgoDeckProgressPayloadSchema,
    "orgo:sm2_schedule": OrgoSm2SchedulePayloadSchema,
    "nutro:saved_plan": NutroSavedPlanPayloadSchema,
    "nutro:price_override": NutroPriceOverridePayloadSchema,
    "nutro:nutro_settings": NutroSettingsPayloadSchema,
    "nutro:nutro_targets": NutroTargetsPayloadSchema,
    "nutro:nutro_constraints": NutroConstraintsPayloadSchema,
    "lab-scan:lab_reading": LabReadingPayloadSchema,
  };
  const fallbackMap: Record<ModuleId, z.ZodType> = {
    pchem: PchemPayloadSchema,
    orgo: OrgoPayloadSchema,
    nutro: NutroPayloadSchema,
    "lab-scan": LabScanPayloadSchema,
  };

  const targetSchema = schemaMap[`${entry.module_id}:${entry.entry_type}`] ?? fallbackMap[entry.module_id];
  const check = targetSchema.safeParse(entry.payload);
  if (!check.success) {
    for (const issue of check.error.issues) {
      ctx.addIssue({
        code: "custom",
        path: ["payload", ...issue.path],
        message: issue.message,
      });
    }
  }
}

// Strict Zod schema keyed by module_id + entry_type (supports both lab-log seeds and lossless Stoich app state)
export const SyncEntrySchema = EntryBaseSchema.extend({
  module_id: ModuleIdSchema,
  payload: z.record(z.string(), z.unknown()),
})
  .strict()
  .superRefine(refineEntryPayload);

export type SyncEntry = z.infer<typeof SyncEntrySchema>;

export const SyncBatchSchema = z
  .object({
    entries: z.array(SyncEntrySchema).min(1).max(50),
  })
  .strict();

export type SyncBatch = z.infer<typeof SyncBatchSchema>;

/* -------------------- Full-App Shell Sync (shell_entries) -------------------- */
export const ShellEntityTypeSchema = z.enum([
  "setting",
  "habit",
  "todo",
  "routine",
  "reminder",
  "journal",
  "experiment",
]);
export type ShellEntityType = z.infer<typeof ShellEntityTypeSchema>;

export const ShellEntrySchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(1)
      .max(128)
      .regex(/^[A-Za-z0-9._:-]+$/),
    entity_type: ShellEntityTypeSchema,
    title: z.string().trim().min(1).max(200),
    payload: z.record(z.string(), z.unknown()),
    updated_at: z.number().int().positive(),
    deleted_at: z.number().int().positive().nullable().optional(),
  })
  .strict();

export type ShellEntry = z.infer<typeof ShellEntrySchema>;

export const ShellSyncBatchSchema = z
  .object({
    entries: z.array(ShellEntrySchema).min(1).max(50),
  })
  .strict();

export type ShellSyncBatch = z.infer<typeof ShellSyncBatchSchema>;

/* -------------------- R2 Photo Vault (scan_photos) -------------------- */
export const ScanTargetTypeSchema = z.enum(["reading", "note", "experiment", "other"]);
export type ScanTargetType = z.infer<typeof ScanTargetTypeSchema>;

export const ScanMimeTypeSchema = z.enum(["image/jpeg", "image/webp", "image/png"]);
export type ScanMimeType = z.infer<typeof ScanMimeTypeSchema>;

export const ScanUploadMetaSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[A-Za-z0-9._:-]+$/, "Scan id may only contain letters, numbers, '.', '_', ':', '-'")
      .optional(),
    target_type: ScanTargetTypeSchema,
    target_id: z
      .string()
      .trim()
      .min(1)
      .max(128)
      .regex(/^[A-Za-z0-9._:-]+$/, "target_id may only contain letters, numbers, '.', '_', ':', '-'"),
    width: z.number().int().min(1).max(8192).nullable().optional(),
    height: z.number().int().min(1).max(8192).nullable().optional(),
    ocr_text: z.string().max(4000).nullable().optional(),
    caption: z.string().max(240).nullable().optional(),
    updated_at: z.number().int().positive().optional(),
  })
  .strict();

export type ScanUploadMeta = z.infer<typeof ScanUploadMetaSchema>;
