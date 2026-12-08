import { computed } from "nanostores";
import { persistentJSON } from "@nanostores/persistent";
import {
  DEFAULT_FUEL_PRICE_INR,
  DEFAULT_MILEAGE_BY_MODE,
  calculateCommuteComparison,
  type BaselineMode,
  type CommuteConfig,
  type EcoModeId,
  type Frequency,
  type TripType,
} from "@/lib/emissions";

export const DEFAULT_COMMUTE_CONFIG: CommuteConfig = {
  distanceKm: 10,
  tripType: "round-trip",
  frequency: "weekly",
  baselineMode: "car",
  fuelPriceInr: DEFAULT_FUEL_PRICE_INR,
  mileageKmPerL: DEFAULT_MILEAGE_BY_MODE.car,
  focusMode: "metro",
};

export const $commuteConfig = persistentJSON<CommuteConfig>(
  "ecocommute:config",
  DEFAULT_COMMUTE_CONFIG,
);

export const $commuteSummary = computed($commuteConfig, (config) =>
  calculateCommuteComparison(config),
);

export function setDistanceKm(distanceKm: number) {
  const clamped = Math.max(0.5, Math.min(100, Number.isFinite(distanceKm) ? distanceKm : 0.5));
  $commuteConfig.set({ ...$commuteConfig.get(), distanceKm: clamped });
}

export function setTripType(tripType: TripType) {
  $commuteConfig.set({ ...$commuteConfig.get(), tripType });
}

export function setFrequency(frequency: Frequency) {
  $commuteConfig.set({ ...$commuteConfig.get(), frequency });
}

export function setBaselineMode(baselineMode: BaselineMode) {
  const current = $commuteConfig.get();
  if (current.baselineMode === baselineMode) return;
  $commuteConfig.set({
    ...current,
    baselineMode,
    mileageKmPerL: DEFAULT_MILEAGE_BY_MODE[baselineMode],
    focusMode:
      baselineMode === "bike" && current.focusMode === "carpool" ? "metro" : current.focusMode,
  });
}

export function setFuelPriceInr(fuelPriceInr: number) {
  const valid = Math.max(1, Number.isFinite(fuelPriceInr) ? fuelPriceInr : DEFAULT_FUEL_PRICE_INR);
  $commuteConfig.set({ ...$commuteConfig.get(), fuelPriceInr: valid });
}

export function setMileageKmPerL(mileageKmPerL: number) {
  const valid = Math.max(1, Number.isFinite(mileageKmPerL) ? mileageKmPerL : 1);
  $commuteConfig.set({ ...$commuteConfig.get(), mileageKmPerL: valid });
}

export function setFocusMode(focusMode: EcoModeId) {
  const current = $commuteConfig.get();
  if (current.baselineMode === "bike" && focusMode === "carpool") {
    $commuteConfig.set({ ...current, focusMode: "metro" });
    return;
  }
  $commuteConfig.set({ ...current, focusMode });
}

export function resetCommuteConfig() {
  $commuteConfig.set(DEFAULT_COMMUTE_CONFIG);
}
