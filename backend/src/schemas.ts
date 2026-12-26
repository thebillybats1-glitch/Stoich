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

// 4. Lab Scanner (lab-scan) payload
export const LabScanPayloadSchema = z
  .object({
    source_type: z.enum(["whiteboard", "notebook", "spectrum", "label"]),
    tags: z.array(z.string().trim().min(1).max(40)).max(25),
    summary: z.string().trim().min(1).max(4000),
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

// Strict Zod discriminated union keyed by module_id
export const SyncEntrySchema = z.discriminatedUnion("module_id", [
  EntryBaseSchema.extend({
    module_id: z.literal("pchem"),
    payload: PchemPayloadSchema,
  }).strict(),
  EntryBaseSchema.extend({
    module_id: z.literal("orgo"),
    payload: OrgoPayloadSchema,
  }).strict(),
  EntryBaseSchema.extend({
    module_id: z.literal("nutro"),
    payload: NutroPayloadSchema,
  }).strict(),
  EntryBaseSchema.extend({
    module_id: z.literal("lab-scan"),
    payload: LabScanPayloadSchema,
  }).strict(),
]);

export type SyncEntry = z.infer<typeof SyncEntrySchema>;

export const SyncBatchSchema = z
  .object({
    entries: z.array(SyncEntrySchema).min(1).max(50),
  })
  .strict();

export type SyncBatch = z.infer<typeof SyncBatchSchema>;
