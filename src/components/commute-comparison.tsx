"use client";

import { useStore } from "@nanostores/react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { FuelIcon, IndianRupeeIcon, LeafIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useHydrated } from "@/hooks/use-hydrated";
import { FREQUENCY_LABELS, calculateCommuteComparison, type EcoModeId } from "@/lib/emissions";
import {
  $commuteConfig,
  $commuteSummary,
  DEFAULT_COMMUTE_CONFIG,
  setFocusMode,
} from "@/stores/commute";

const DEFAULT_SUMMARY = calculateCommuteComparison(DEFAULT_COMMUTE_CONFIG);

const chartConfig = {
  costInr: {
    label: "Cost (₹)",
    color: "var(--chart-2)",
  },
  co2Kg: {
    label: "CO₂ (kg)",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function CommuteComparison() {
  const hydrated = useHydrated();
  const storeConfig = useStore($commuteConfig);
  const storeSummary = useStore($commuteSummary);

  const config = hydrated ? storeConfig : DEFAULT_COMMUTE_CONFIG;
  const summary = hydrated ? storeSummary : DEFAULT_SUMMARY;

  const focused = summary.focused;
  const chartData = [summary.baseline, ...summary.modes].map((item) => ({
    label: item.label,
    costInr: item.costInr,
    co2Kg: item.co2Kg,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-medium text-muted-foreground">
            Savings Highlight ({FREQUENCY_LABELS[config.frequency]})
          </h2>
          <p className="text-xs text-muted-foreground">
            Comparing <span className="font-medium text-foreground">{focused.label}</span> against
            solo <span className="font-medium text-foreground">{summary.baseline.label}</span> over{" "}
            {summary.effectiveDistanceKm} km
          </p>
        </div>

        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={2}
          aria-label="Select eco mode highlight"
          value={[focused.id]}
          onValueChange={(vals) => {
            const next = vals[0];
            if (
              next === "walk-cycle" ||
              next === "metro" ||
              (next === "carpool" && config.baselineMode === "car")
            ) {
              setFocusMode(next as EcoModeId);
            }
          }}
        >
          <ToggleGroupItem value="walk-cycle">Walk / Cycle</ToggleGroupItem>
          <ToggleGroupItem value="metro">Metro</ToggleGroupItem>
          {config.baselineMode === "car" ? (
            <ToggleGroupItem value="carpool">Carpool</ToggleGroupItem>
          ) : null}
        </ToggleGroup>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardDescription>Fuel &amp; Energy Saved</CardDescription>
              <FuelIcon className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {focused.fuelSavedLitres} L
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {focused.energySavedKwh} kWh clean energy equivalent
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardDescription>CO₂ Avoided</CardDescription>
              <LeafIcon className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {focused.co2AvoidedKg} kg
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            vs {summary.baseline.co2Kg} kg baseline emissions
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardDescription>Money Saved</CardDescription>
              <IndianRupeeIcon className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {formatInr(focused.moneySavedInr)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {focused.label} cost: {formatInr(focused.costInr)} vs{" "}
            {formatInr(summary.baseline.costInr)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <CardTitle>Mode-by-Mode Comparison</CardTitle>
              <CardDescription>
                Cost, fuel/energy, and CO₂ footprint across campus travel options.
              </CardDescription>
            </div>
            <Badge variant="secondary">
              <SparklesIcon data-icon="inline-start" />
              Top CO₂ cut: {summary.bestEco.label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="chart">
            <TabsList>
              <TabsTrigger value="chart">Comparison Chart</TabsTrigger>
              <TabsTrigger value="table">Detailed Table</TabsTrigger>
            </TabsList>

            <TabsContent value="chart" className="pt-4">
              <ChartContainer config={chartConfig} className="min-h-64 w-full">
                <BarChart
                  accessibilityLayer
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis
                    yAxisId="cost"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `₹${value}`}
                    width={56}
                  />
                  <YAxis
                    yAxisId="co2"
                    orientation="right"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value} kg`}
                    width={52}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    yAxisId="cost"
                    dataKey="costInr"
                    fill="var(--color-costInr)"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    yAxisId="co2"
                    dataKey="co2Kg"
                    fill="var(--color-co2Kg)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </TabsContent>

            <TabsContent value="table" className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mode</TableHead>
                    <TableHead className="text-right">Cost</TableHead>
                    <TableHead className="text-right">Fuel / Energy</TableHead>
                    <TableHead className="text-right">CO₂</TableHead>
                    <TableHead className="text-right">Money Saved</TableHead>
                    <TableHead className="text-right">CO₂ Avoided</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span>{summary.baseline.label}</span>
                        <Badge variant="outline">Baseline</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatInr(summary.baseline.costInr)}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {summary.baseline.fuelLitres} L
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {summary.baseline.co2Kg} kg
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">—</TableCell>
                    <TableCell className="text-right text-muted-foreground">—</TableCell>
                  </TableRow>

                  {summary.modes.map((mode) => {
                    const isFocused = mode.id === focused.id;
                    const canFocus = !(config.baselineMode === "bike" && mode.id === "carpool");
                    return (
                      <TableRow
                        key={mode.id}
                        className={canFocus ? "cursor-pointer" : undefined}
                        onClick={() => {
                          if (canFocus) setFocusMode(mode.id as EcoModeId);
                        }}
                      >
                        <TableCell className="font-medium">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span>{mode.label}</span>
                              {isFocused && <Badge>Focused</Badge>}
                              {!mode.isPractical && <Badge variant="outline">Long distance</Badge>}
                            </div>
                            <span className="text-xs font-normal text-muted-foreground">
                              {mode.note}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums">
                          {formatInr(mode.costInr)}
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums">
                          {mode.fuelLitres > 0 ? `${mode.fuelLitres} L` : `${mode.energyKwh} kWh`}
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums">
                          {mode.co2Kg} kg
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums">
                          {mode.moneySavedInr >= 0
                            ? `+${formatInr(mode.moneySavedInr)}`
                            : `-${formatInr(Math.abs(mode.moneySavedInr))}`}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums">
                          {mode.co2AvoidedKg} kg
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
