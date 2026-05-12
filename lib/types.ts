export type WorkStep =
  | "Materiaali"
  | "Aloitus"
  | "Leikkaus"
  | "Särmäys"
  | "Pintakäsittely"
  | "PEM"
  | "Hionta"
  | "Merkintä"
  | "P+R";

export const WORK_STEPS: WorkStep[] = [
  "Materiaali",
  "Aloitus",
  "Leikkaus",
  "Särmäys",
  "Pintakäsittely",
  "PEM",
  "Hionta",
  "Merkintä",
  "P+R",
];

export interface StepValues {
  unitCost: number;
  time: number;
}

export interface MaterialSpec {
  material: string;
  thickness: number;
  length: number;
  width: number;
  density: number;
  pricePerKg: number;
  scrapPricePerKg: number;
  useManualPrice: boolean;
}

export const MATERIALS: {
  name: string;
  density: number;
  pricePerKg: number;
  scrapPerKg: number;
}[] = [
  { name: "S355-teräs", density: 7.85, pricePerKg: 0.8, scrapPerKg: 0.15 },
  { name: "RST-teräs", density: 7.85, pricePerKg: 2.6, scrapPerKg: 0.5 },
  { name: "HST-teräs", density: 7.85, pricePerKg: 3.3, scrapPerKg: 1.0 },

  // Päivitetty 5/2026
  { name: "HDG-teräs", density: 7.85, pricePerKg: 1.27, scrapPerKg: 0.15 },

  // Päivitetty 5/2026
  { name: "Alumiini", density: 2.7, pricePerKg: 5.72, scrapPerKg: 1.0 },

  // Päivitetty 5/2026
  // Cu scrap = kuparin hinta - 3,00 €/kg
  { name: "Kupari", density: 8.96, pricePerKg: 12.25, scrapPerKg: 9.25 },

  { name: "Lasikuitu", density: 1.8, pricePerKg: 12.0, scrapPerKg: 0.0 },
  { name: "Muu", density: 1.0, pricePerKg: 1.0, scrapPerKg: 0.0 },
];

export type SurfaceTreatmentType =
  | "Tinaus"
  | "Nikkelöinti"
  | "Hopeointi"
  | "Passivointi"
  | "Nikkeli + tinaus"
  | "Nikkelöinti + hopeointi"
  | "Maalaus"
  | "Muu";

export interface SurfaceSpec {
  useManualPrice: boolean;
  treatment: SurfaceTreatmentType;
  areaDm2: number;
  pricePerDm2: number;
  laborCostPerUnit: number;
}

export const SURFACE_TREATMENTS: {
  name: SurfaceTreatmentType;
  defaultPricePerDm2: number;
  defaultLaborCostPerUnit: number;
}[] = [
  { name: "Tinaus", defaultPricePerDm2: 0.25, defaultLaborCostPerUnit: 2.0 },
  { name: "Nikkelöinti", defaultPricePerDm2: 0.18, defaultLaborCostPerUnit: 2.0 },

  // Päivitetty 5/2026, Ag
  { name: "Hopeointi", defaultPricePerDm2: 2.92, defaultLaborCostPerUnit: 2.0 },

  { name: "Passivointi", defaultPricePerDm2: 0.2, defaultLaborCostPerUnit: 2.0 },
  { name: "Nikkeli + tinaus", defaultPricePerDm2: 0.2, defaultLaborCostPerUnit: 2.0 },

  // Käytetään hopeoinnin dm²-hintaa, mutta korkeampi työoletus
  { name: "Nikkelöinti + hopeointi", defaultPricePerDm2: 2.92, defaultLaborCostPerUnit: 4.0 },

  { name: "Maalaus", defaultPricePerDm2: 0.1, defaultLaborCostPerUnit: 2.0 },
  { name: "Muu", defaultPricePerDm2: 0.0, defaultLaborCostPerUnit: 0.0 },
];

export interface PemSpec {
  useManualPrice: boolean;
  quantityPerUnit: number;
  pricePerPem: number;
  secondsPerPem: number;
  hourlyRate: number;
}

export interface Part {
  id: string;
  name: string;
  qtyPerAssembly: number;
  batchSize: number;
  materialSpec: MaterialSpec;
  surfaceSpec: SurfaceSpec;
  pemSpec: PemSpec;
  steps: Record<WorkStep, StepValues>;
  note: string;
}

export interface QuoteState {
  projectName: string;
  customer: string;
  quoteNumber: string;
  quoteDate: string;
  moq: number;
  marginPercent: number;
  parts: Part[];
}