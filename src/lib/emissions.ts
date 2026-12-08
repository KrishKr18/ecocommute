export type BaselineMode = "bike" | "car";
export type TripType = "one-way" | "round-trip";
export type Frequency = "single" | "daily" | "weekly" | "monthly";
export type EcoModeId = "walk-cycle" | "metro" | "carpool";
export type CommuteModeId = EcoModeId | "baseline";

export interface CommuteConfig {
  distanceKm: number;
  tripType: TripType;
  frequency: Frequency;
  baselineMode: BaselineMode;
  fuelPriceInr: number;
  mileageKmPerL: number;
  focusMode: EcoModeId;
}

export interface ModeComparison {
  id: CommuteModeId;
  label: string;
  costInr: number;
  fuelLitres: number;
  energyKwh: number;
  co2Kg: number;
  moneySavedInr: number;
  fuelSavedLitres: number;
  energySavedKwh: number;
  co2AvoidedKg: number;
  isPractical: boolean;
  note: string;
}

export interface CommuteSummary {
  effectiveDistanceKm: number;
  tripsCount: number;
  baseline: ModeComparison;
  modes: ModeComparison[];
  focused: ModeComparison;
  bestEco: ModeComparison;
  bestSavings: ModeComparison;
}

export const DEFAULT_FUEL_PRICE_INR = 110;

export const DEFAULT_MILEAGE_BY_MODE: Record<BaselineMode, number> = {
  bike: 45,
  car: 15,
};

export const FREQUENCY_MULTIPLIERS: Record<Frequency, number> = {
  single: 1,
  daily: 1,
  weekly: 5,
  monthly: 22,
};

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  single: "Single Trip",
  daily: "Daily (1 day)",
  weekly: "Weekly (5 days)",
  monthly: "Monthly (22 days)",
};

const PETROL_CO2_KG_PER_L = 2.31;
const PETROL_KWH_PER_L = 9.5;
const METRO_CO2_KG_PER_PKM = 0.032;
const METRO_KWH_PER_PKM = 0.05;
const CARPOOL_RIDERS = 3;

function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

const METRO_FARE_SLABS: ReadonlyArray<{
  maxKm: number;
  fareInr: number;
}> = [
  { maxKm: 2, fareInr: 8 },
  { maxKm: 5, fareInr: 15 },
  { maxKm: 12, fareInr: 22 },
  { maxKm: 21, fareInr: 30 },
  { maxKm: 32, fareInr: 38 },
  { maxKm: Infinity, fareInr: 45 },
];

function estimateMetroSingleFareInr(oneWayKm: number): number {
  if (oneWayKm <= 0) return 0;
  const slab =
    METRO_FARE_SLABS.find((entry) => oneWayKm <= entry.maxKm) ??
    METRO_FARE_SLABS[METRO_FARE_SLABS.length - 1];
  return slab.fareInr;
}

export function calculateCommuteComparison(config: CommuteConfig): CommuteSummary {
  const distance = Math.max(0, Number.isFinite(config.distanceKm) ? config.distanceKm : 0);
  const fuelPrice = Math.max(
    0,
    Number.isFinite(config.fuelPriceInr) ? config.fuelPriceInr : DEFAULT_FUEL_PRICE_INR,
  );
  const mileage = Math.max(
    1,
    Number.isFinite(config.mileageKmPerL)
      ? config.mileageKmPerL
      : DEFAULT_MILEAGE_BY_MODE[config.baselineMode],
  );

  const directionMultiplier = config.tripType === "round-trip" ? 2 : 1;
  const daysMultiplier = FREQUENCY_MULTIPLIERS[config.frequency];
  const tripsCount = directionMultiplier * daysMultiplier;
  const effectiveDistanceKm = roundTo(distance * tripsCount, 1);

  const baselineFuel = effectiveDistanceKm / mileage;
  const baselineCost = baselineFuel * fuelPrice;
  const baselineCo2 = baselineFuel * PETROL_CO2_KG_PER_L;
  const baselineEnergy = baselineFuel * PETROL_KWH_PER_L;

  const baseline: ModeComparison = {
    id: "baseline",
    label: config.baselineMode === "bike" ? "Petrol Bike" : "Petrol Car",
    costInr: roundTo(baselineCost, 0),
    fuelLitres: roundTo(baselineFuel, 2),
    energyKwh: roundTo(baselineEnergy, 1),
    co2Kg: roundTo(baselineCo2, 2),
    moneySavedInr: 0,
    fuelSavedLitres: 0,
    energySavedKwh: 0,
    co2AvoidedKg: 0,
    isPractical: true,
    note: `${mileage} km/L @ ₹${fuelPrice}/L`,
  };

  const makeDelta = (
    id: EcoModeId,
    label: string,
    cost: number,
    fuel: number,
    energy: number,
    co2: number,
    isPractical: boolean,
    note: string,
  ): ModeComparison => ({
    id,
    label,
    costInr: roundTo(cost, 0),
    fuelLitres: roundTo(fuel, 2),
    energyKwh: roundTo(energy, 1),
    co2Kg: roundTo(co2, 2),
    moneySavedInr: roundTo(baselineCost - cost, 0),
    fuelSavedLitres: roundTo(baselineFuel - fuel, 2),
    energySavedKwh: roundTo(baselineEnergy - energy, 1),
    co2AvoidedKg: roundTo(baselineCo2 - co2, 2),
    isPractical,
    note,
  });

  const activeCommute = makeDelta(
    "walk-cycle",
    "Walk / Cycle",
    0,
    0,
    0,
    0,
    distance <= 12,
    distance <= 4
      ? "Zero cost & emissions (walk or ride)"
      : distance <= 12
        ? "Zero fuel & emissions (best by cycle)"
        : "Long distance (>12 km)",
  );

  const singleMetroFare = estimateMetroSingleFareInr(distance);
  const metroCost = singleMetroFare * tripsCount;
  const metroCo2 = effectiveDistanceKm * METRO_CO2_KG_PER_PKM;
  const metroEnergy = effectiveDistanceKm * METRO_KWH_PER_PKM;
  const metro = makeDelta(
    "metro",
    "Metro",
    metroCost,
    0,
    metroEnergy,
    metroCo2,
    distance >= 2,
    `Smart card / off-peak est. (₹${singleMetroFare}/ride)`,
  );

  const carBaselineMileage = config.baselineMode === "car" ? mileage : DEFAULT_MILEAGE_BY_MODE.car;
  const carpoolFuel = effectiveDistanceKm / (carBaselineMileage * CARPOOL_RIDERS);
  const carpoolCost = carpoolFuel * fuelPrice;
  const carpoolCo2 = carpoolFuel * PETROL_CO2_KG_PER_L;
  const carpoolEnergy = carpoolFuel * PETROL_KWH_PER_L;
  const carpool = makeDelta(
    "carpool",
    "Carpool (3x)",
    carpoolCost,
    carpoolFuel,
    carpoolEnergy,
    carpoolCo2,
    distance >= 3,
    "Shared 3-rider car split",
  );

  const modes = [activeCommute, metro, carpool];
  const rawFocus = config.focusMode as string;
  const normalizedFocus: EcoModeId =
    rawFocus === "walk" || rawFocus === "cycle"
      ? "walk-cycle"
      : rawFocus === "carpool" && config.baselineMode === "bike"
        ? "metro"
        : rawFocus === "walk-cycle" || rawFocus === "metro" || rawFocus === "carpool"
          ? rawFocus
          : "metro";
  const focused = modes.find((m) => m.id === normalizedFocus) ?? metro;
  const bestEco = [...modes].sort((a, b) => b.co2AvoidedKg - a.co2AvoidedKg)[0];
  const bestSavings = [...modes].sort((a, b) => b.moneySavedInr - a.moneySavedInr)[0];

  return {
    effectiveDistanceKm,
    tripsCount,
    baseline,
    modes,
    focused,
    bestEco,
    bestSavings,
  };
}
