import { Part, QuoteState, WORK_STEPS, WorkStep } from "./types";

const SETUP_STEPS: WorkStep[] = ["Aloitus"];

export const DEFAULT_SURFACE_SPEC = {
  useManualPrice: false,
  treatment: "Tinaus" as const,
  areaDm2: 1,
  pricePerDm2: 0.25,
  laborCostPerUnit: 2,
};

export const DEFAULT_PEM_SPEC = {
  useManualPrice: false,
  quantityPerUnit: 0,
  pricePerPem: 0.2,
  secondsPerPem: 10,
  hourlyRate: 50,
};

export function ensurePartDefaults(part: Part): Part {
  return {
    ...part,
    batchSize: part.batchSize || 20,
    qtyPerAssembly: part.qtyPerAssembly || 1,
    note: part.note ?? "",
    surfaceSpec: part.surfaceSpec ?? DEFAULT_SURFACE_SPEC,
    pemSpec: part.pemSpec ?? DEFAULT_PEM_SPEC,
    steps: {
      ...Object.fromEntries(
        WORK_STEPS.map((s) => [s, { unitCost: 0, time: 0 }])
      ),
      ...part.steps,
    } as Record<WorkStep, { unitCost: number; time: number }>,
  };
}

export function calcMaterialWeightKg(spec: {
  thickness: number;
  length: number;
  width: number;
  density: number;
}): number {
  const volumeCm3 =
    (spec.thickness / 10) * (spec.length / 10) * (spec.width / 10);

  return (volumeCm3 * spec.density) / 1000;
}

export function calcMaterialCost(partRaw: Part): number {
  const part = ensurePartDefaults(partRaw);

  if (part.materialSpec.useManualPrice) {
    return part.steps["Materiaali"].unitCost * part.steps["Materiaali"].time;
  }

  const spec = part.materialSpec;
  const weightKg = calcMaterialWeightKg(spec);

  const wasteKg = weightKg * 0.016;
  const grossKg = weightKg + wasteKg;

  const materialCost = grossKg * spec.pricePerKg;
  const scrapCredit = wasteKg * spec.scrapPricePerKg;

  return materialCost - scrapCredit;
}

export function calcSurfaceCost(partRaw: Part): number {
  const part = ensurePartDefaults(partRaw);

  if (part.surfaceSpec.useManualPrice) {
    return (
      part.steps["Pintakäsittely"].unitCost *
      part.steps["Pintakäsittely"].time
    );
  }

  const spec = part.surfaceSpec;

  return spec.areaDm2 * spec.pricePerDm2 + spec.laborCostPerUnit;
}

export function calcPemCost(partRaw: Part): number {
  const part = ensurePartDefaults(partRaw);

  if (part.pemSpec.useManualPrice) {
    return part.steps["PEM"].unitCost * part.steps["PEM"].time;
  }

  const spec = part.pemSpec;

  const pemMaterial = spec.quantityPerUnit * spec.pricePerPem;
  const workSeconds = spec.quantityPerUnit * spec.secondsPerPem;
  const workCost = (workSeconds / 3600) * spec.hourlyRate;

  return pemMaterial + workCost;
}

export function isSetupStep(step: WorkStep): boolean {
  return SETUP_STEPS.includes(step);
}

/**
 * Solun peruskustannus:
 * - Materiaali = €/kpl
 * - Pintakäsittely = €/kpl
 * - PEM = €/kpl
 * - Aloitus = €/erä
 * - Muut työvaiheet = €/h × aika = €/kpl
 */
export function stepCost(partRaw: Part, step: WorkStep): number {
  const part = ensurePartDefaults(partRaw);

  if (step === "Materiaali") {
    return calcMaterialCost(part);
  }

  if (step === "Pintakäsittely") {
    return calcSurfaceCost(part);
  }

  if (step === "PEM") {
    return calcPemCost(part);
  }

  const v = part.steps[step];
  return v.unitCost * v.time;
}

export function stepTotalForPart(partRaw: Part, step: WorkStep): number {
  const part = ensurePartDefaults(partRaw);
  const cost = stepCost(part, step);

  if (isSetupStep(step)) {
    return cost;
  }

  return cost * part.batchSize;
}

export function stepUnitCost(partRaw: Part, step: WorkStep): number {
  const part = ensurePartDefaults(partRaw);

  if (part.batchSize <= 0) return 0;

  return stepTotalForPart(part, step) / part.batchSize;
}

export function partTotalForMoq(partRaw: Part): number {
  const part = ensurePartDefaults(partRaw);

  return WORK_STEPS.reduce(
    (sum, step) => sum + stepTotalForPart(part, step),
    0
  );
}

export function partTotalPerUnit(partRaw: Part): number {
  const part = ensurePartDefaults(partRaw);

  if (part.batchSize <= 0) return 0;

  return partTotalForMoq(part) / part.batchSize;
}

export function projectTotal(state: QuoteState): number {
  return state.parts.reduce((sum, part) => sum + partTotalForMoq(part), 0);
}

export function totalQuantity(state: QuoteState): number {
  return state.parts.reduce(
    (sum, part) => sum + ensurePartDefaults(part).batchSize,
    0
  );
}

export function averageUnitCost(state: QuoteState): number {
  const qty = totalQuantity(state);
  if (qty <= 0) return 0;

  return projectTotal(state) / qty;
}

export function projectTotalWithMargin(state: QuoteState): number {
  const cost = projectTotal(state);

  if (state.marginPercent >= 100) return cost;

  return cost / (1 - state.marginPercent / 100);
}

export function marginEur(state: QuoteState): number {
  return projectTotalWithMargin(state) - projectTotal(state);
}

export function averageUnitPriceWithMargin(state: QuoteState): number {
  const qty = totalQuantity(state);
  if (qty <= 0) return 0;

  return projectTotalWithMargin(state) / qty;
}