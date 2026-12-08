"use client";

import { LeafIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BuddyNoticeBoard } from "@/components/buddy-notice-board";
import { CommuteCalculator } from "@/components/commute-calculator";
import { CommuteComparison } from "@/components/commute-comparison";
import { ModeToggle } from "@/components/mode-toggle";

export function EcoCommuteDashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card/50">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <LeafIcon className="size-5" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-lg font-semibold tracking-tight">EcoCommute</h1>
                <Badge variant="secondary">Campus Prototype</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Campus Green Mobility &amp; Clean Energy Tracker
              </p>
            </div>
          </div>

          <ModeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CommuteCalculator />
          </div>
          <div className="lg:col-span-7">
            <CommuteComparison />
          </div>
        </section>

        <Separator />

        <section>
          <BuddyNoticeBoard />
        </section>
      </main>
    </div>
  );
}
