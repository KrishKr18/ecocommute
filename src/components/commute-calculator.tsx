"use client";

import { useStore } from "@nanostores/react";
import { BikeIcon, CarIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useHydrated } from "@/hooks/use-hydrated";
import {
  DEFAULT_FUEL_PRICE_INR,
  DEFAULT_MILEAGE_BY_MODE,
  FREQUENCY_LABELS,
  type BaselineMode,
  type Frequency,
  type TripType,
} from "@/lib/emissions";
import {
  $commuteConfig,
  $commuteSummary,
  DEFAULT_COMMUTE_CONFIG,
  resetCommuteConfig,
  setBaselineMode,
  setDistanceKm,
  setFrequency,
  setFuelPriceInr,
  setMileageKmPerL,
  setTripType,
} from "@/stores/commute";

export function CommuteCalculator() {
  const hydrated = useHydrated();
  const storeConfig = useStore($commuteConfig);
  const storeSummary = useStore($commuteSummary);

  const config = hydrated ? storeConfig : DEFAULT_COMMUTE_CONFIG;
  const effectiveDistanceKm = hydrated
    ? storeSummary.effectiveDistanceKm
    : DEFAULT_COMMUTE_CONFIG.distanceKm * 2 * 5;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <CardTitle>Commute Setup</CardTitle>
            <CardDescription>
              Configure your baseline petrol vehicle, distance, and trip schedule.
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetCommuteConfig}
            aria-label="Reset defaults"
          >
            <RotateCcwIcon data-icon="inline-start" />
            Reset
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <FieldGroup>
          <Field>
            <FieldTitle>Baseline Petrol Vehicle</FieldTitle>
            <Tabs
              value={config.baselineMode}
              onValueChange={(value) => {
                if (value === "bike" || value === "car") {
                  setBaselineMode(value as BaselineMode);
                }
              }}
            >
              <TabsList className="w-full">
                <TabsTrigger value="bike">
                  <BikeIcon />
                  Petrol Bike ({DEFAULT_MILEAGE_BY_MODE.bike} km/L)
                </TabsTrigger>
                <TabsTrigger value="car">
                  <CarIcon />
                  Petrol Car ({DEFAULT_MILEAGE_BY_MODE.car} km/L)
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <FieldDescription>
              Switching resets mileage to the default average; customize below anytime.
            </FieldDescription>
          </Field>

          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="distance-km">One-Way Distance</FieldLabel>
              <span className="font-mono text-sm font-medium tabular-nums">
                {config.distanceKm} km
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <Slider
                value={config.distanceKm}
                min={0.5}
                max={60}
                step={0.5}
                onValueChange={(val) => {
                  const next = Array.isArray(val) ? val[0] : val;
                  if (typeof next === "number") setDistanceKm(next);
                }}
              />
              <InputGroup>
                <InputGroupInput
                  id="distance-km"
                  type="number"
                  min={0.5}
                  max={100}
                  step={0.5}
                  value={config.distanceKm}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    if (!Number.isNaN(parsed)) setDistanceKm(parsed);
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>km</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </div>
            <FieldDescription>
              Map &amp; geo-distance selection planned for Phase 2.
            </FieldDescription>
          </Field>

          <Field>
            <FieldTitle id="trip-direction-label">Direction</FieldTitle>
            <ToggleGroup
              aria-labelledby="trip-direction-label"
              variant="outline"
              spacing={2}
              value={[config.tripType]}
              onValueChange={(vals) => {
                const next = vals[0];
                if (next === "one-way" || next === "round-trip") {
                  setTripType(next as TripType);
                }
              }}
            >
              <ToggleGroupItem value="one-way">One-Way</ToggleGroupItem>
              <ToggleGroupItem value="round-trip">Round-Trip (2x)</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field>
            <FieldTitle id="frequency-label">Trip Frequency</FieldTitle>
            <ToggleGroup
              aria-labelledby="frequency-label"
              variant="outline"
              spacing={2}
              className="flex-wrap"
              value={[config.frequency]}
              onValueChange={(vals) => {
                const next = vals[0];
                if (
                  next === "single" ||
                  next === "daily" ||
                  next === "weekly" ||
                  next === "monthly"
                ) {
                  setFrequency(next as Frequency);
                }
              }}
            >
              <ToggleGroupItem value="single">Single</ToggleGroupItem>
              <ToggleGroupItem value="daily">Daily</ToggleGroupItem>
              <ToggleGroupItem value="weekly">Weekly</ToggleGroupItem>
              <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
            </ToggleGroup>
            <FieldDescription>
              {FREQUENCY_LABELS[config.frequency]} —{" "}
              <span className="font-medium text-foreground">{effectiveDistanceKm} km</span> total
              travel compared.
            </FieldDescription>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="fuel-price">Petrol Price</FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <InputGroupText>₹</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id="fuel-price"
                  type="number"
                  min={1}
                  max={500}
                  step={1}
                  value={config.fuelPriceInr}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    if (!Number.isNaN(parsed)) setFuelPriceInr(parsed);
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>/L</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>Default: ₹{DEFAULT_FUEL_PRICE_INR}/L</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="vehicle-mileage">Vehicle Mileage</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="vehicle-mileage"
                  type="number"
                  min={1}
                  max={150}
                  step={1}
                  value={config.mileageKmPerL}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    if (!Number.isNaN(parsed)) setMileageKmPerL(parsed);
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>km/L</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                Default {config.baselineMode}: {DEFAULT_MILEAGE_BY_MODE[config.baselineMode]} km/L
              </FieldDescription>
            </Field>
          </div>
        </FieldGroup>
      </CardContent>

      <CardFooter className="border-t pt-4 text-xs text-muted-foreground">
        Assumptions: 2.31 kg CO₂/L petrol, 9.5 kWh/L energy eq., metro 0.032 kg CO₂/pkm, 3-rider
        carpool split.
      </CardFooter>
    </Card>
  );
}
