"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  FlaskConical,
  GitBranch,
  Layers,
  Moon,
  Sun,
} from "lucide-react";
import { TraceBackLogo } from "@/components/TraceBackLogo";
import { LiveTraceHeroWidget } from "@/components/landing/LiveTraceHeroWidget";
import evalResults from "@/data/evalResults.json";
import {
  applyTheme,
  getInitialTheme,
  getServerTheme,
  subscribeTheme,
  type ThemeMode,
} from "@/lib/theme";

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Stress-test the right answer",
    body: "Even when a student gets the final homework answer correct, TraceBack asks one crisp counterfactual twist that memorized steps cannot fake.",
  },
  {
    num: "02",
    title: "Bisect the prerequisite DAG",
    body: "A constrained Gemini Flash classifier feeds a pure-TypeScript Bayesian engine that walks backward upstream to isolate the root misconception in ~2.6 probes.",
  },
  {
    num: "03",
    title: "Break the myth visually",
    body: "Instead of a wall of tutoring text, TraceBack opens an interactive simulation that runs the student's own faulty rule until it visibly contradicts reality.",
  },
  {
    num: "04",
    title: "Verify transfer & ripple up",
    body: "A novel transfer question confirms the repair generalized—turning the root prerequisite green and propagating mastery back to the surface topic.",
  },
];

export default function LandingPage() {
  const theme = useSyncExternalStore(subscribeTheme, getInitialTheme, getServerTheme);
  const { overall, byDomain, corpusSize } = evalResults;

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    applyTheme(next);
  };

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{ backgroundColor: "var(--tb-canvas)", color: "var(--tb-text)" }}
    >
      {/* Top Editorial Navigation (solid surface) */}
      <header
        className="sticky top-0 z-20 border-b px-4 sm:px-6 py-3"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="TraceBack Home">
            <TraceBackLogo size={34} />
            <div className="flex items-baseline gap-1.5">
              <span className="tb-display font-bold text-lg leading-none">TraceBack</span>
              <span
                className="hidden sm:inline text-xs"
                style={{ color: "var(--tb-text-muted)" }}
              >
                / ConstructEd 2026
              </span>
            </div>
          </Link>

          <nav aria-label="Landing navigation" className="flex items-center gap-2 sm:gap-3 text-xs">
            <Link
              href="/lab"
              className="px-2.5 py-1.5 rounded font-medium transition-colors"
              style={{ color: "var(--tb-text-sec)" }}
            >
              Diagnostic Lab
            </Link>
            <Link
              href="/lab?view=eval"
              className="px-2.5 py-1.5 rounded font-medium transition-colors"
              style={{ color: "var(--tb-text-sec)" }}
            >
              Evaluation
            </Link>
            <a
              href="https://github.com/adr1anwashere/TraceBack"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded font-medium"
              style={{ color: "var(--tb-text-sec)" }}
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              className="px-2.5 py-1.5 rounded border font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: "var(--tb-subtle)",
                borderColor: "var(--tb-border-strong)",
                color: "var(--tb-text)",
              }}
            >
              {theme === "light" ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              )}
            </button>
            <Link
              href="/lab"
              className="px-3.5 py-1.5 rounded font-semibold inline-flex items-center gap-1.5 tb-btn-primary"
            >
              <span>Launch Lab</span>
              <ArrowRight className="w-3.5 h-3.5 tb-arrow-nudge" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Fading 32px Graph-Paper Grid Behind Hero Only */}
        <section
          className="tb-hero-grid border-b px-4 sm:px-6 py-10 sm:py-14 overflow-hidden"
          style={{ borderColor: "var(--tb-border)" }}
        >
          <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy & Single-Row Action Bar */}
            <div className="lg:col-span-7 space-y-6 tb-stage-enter min-w-0">
              <h1
                className="tb-display text-4xl sm:text-5xl font-semibold leading-[1.08]"
                style={{ color: "var(--tb-text)" }}
              >
                Right answers hide broken mental models.
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-[58ch]"
                style={{ color: "var(--tb-text-sec)" }}
              >
                When students get stuck on a hard STEM topic, re-explaining the surface lesson rarely
                works—the real break sits 1 to 3 prerequisites upstream.{" "}
                <strong style={{ color: "var(--tb-text)" }}>TraceBack</strong> runs Bayesian
                backward bisection across a live Prerequisite Knowledge Graph to pinpoint the exact
                root misconception and repair it visually.
              </p>

              {/* Single solid primary CTA + matched pair of secondary trace buttons on the same row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/lab"
                  className="px-4 py-2.5 rounded text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap tb-btn-primary"
                >
                  <span>Open Diagnostic Lab</span>
                  <ArrowRight className="w-4 h-4 tb-arrow-nudge" aria-hidden="true" />
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/lab?domain=biology&preset=preset-bio-saturation"
                    className="px-3.5 py-2.5 rounded border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap tb-interactive-row"
                    style={{ backgroundColor: "var(--tb-surface)" }}
                  >
                    <span>Try Biology Trace</span>
                    <ArrowRight className="w-3.5 h-3.5 tb-arrow-nudge" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/lab?domain=cs&preset=preset-cs-stack-scope"
                    className="px-3.5 py-2.5 rounded border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap tb-interactive-row"
                    style={{ backgroundColor: "var(--tb-surface)" }}
                  >
                    <span>Try CS Trace</span>
                    <ArrowRight className="w-3.5 h-3.5 tb-arrow-nudge" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Compact Ground-Truth Strip */}
              <div
                className="pt-4 border-t grid grid-cols-3 gap-4 max-w-xl"
                style={{ borderColor: "var(--tb-border)" }}
              >
                <div>
                  <div
                    className="tb-mono text-xl sm:text-2xl font-bold"
                    style={{ color: "var(--tb-mastered)" }}
                  >
                    {overall.traceback.rootCauseAccuracyPct}%
                  </div>
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: "var(--tb-text-sec)" }}>
                    Upstream root accuracy (vs {overall.baseline.rootCauseAccuracyPct}% baseline)
                  </div>
                </div>
                <div>
                  <div
                    className="tb-mono text-xl sm:text-2xl font-bold"
                    style={{ color: "var(--tb-accent)" }}
                  >
                    {overall.traceback.meanProbesToDiagnosis}
                  </div>
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: "var(--tb-text-sec)" }}>
                    Mean probes to isolate root cause
                  </div>
                </div>
                <div>
                  <div className="tb-mono text-xl sm:text-2xl font-bold">0</div>
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: "var(--tb-text-sec)" }}>
                    Login walls — instant live prototype
                  </div>
                </div>
              </div>
            </div>

            {/* Right Focal Animated Instrument */}
            <div className="lg:col-span-5 min-w-0">
              <LiveTraceHeroWidget />
            </div>
          </div>
        </section>

        {/* SECTION 2 — 4-STAGE ARCHITECTURAL RAIL (Clean solid surface, no grid) */}
        <section
          className="border-b px-4 sm:px-6 py-12"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
          }}
        >
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="tb-display text-2xl font-semibold">
                Git bisect for conceptual understanding
              </h2>
              <span className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
                Deterministic DAG Engine + Constrained Gemini Classifier
              </span>
            </div>

            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border rounded-lg overflow-hidden"
              style={{ borderColor: "var(--tb-border)" }}
            >
              {WORKFLOW_STEPS.map((step, idx) => (
                <div
                  key={step.num}
                  className={`p-5 space-y-2.5 ${
                    idx < WORKFLOW_STEPS.length - 1
                      ? "border-b lg:border-b-0 lg:border-r"
                      : ""
                  }`}
                  style={{
                    backgroundColor: "var(--tb-canvas)",
                    borderColor: "var(--tb-border)",
                  }}
                >
                  <div className="tb-mono text-xs font-bold" style={{ color: "var(--tb-accent)" }}>
                    {step.num}
                  </div>
                  <h3 className="font-bold text-sm" style={{ color: "var(--tb-text)" }}>
                    {step.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3 — CURATED DOMAINS & EMPIRICAL BENCHMARK (Clean solid canvas, no grid) */}
        <section className="px-4 sm:px-6 py-12">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Domain Launchers */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="tb-display text-2xl font-semibold">
                Two branching STEM ontologies, two bespoke visual labs
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link href="/lab?domain=biology" className="tb-lift-card block">
                  <div
                    className="tb-lift-inner h-full p-5 rounded-lg border flex flex-col justify-between gap-4"
                    style={{
                      backgroundColor: "var(--tb-surface)",
                      borderColor: "var(--tb-border)",
                      boxShadow: "var(--tb-shadow)",
                    }}
                  >
                    <div className="space-y-2">
                      <div
                        className="inline-flex items-center gap-1.5 text-xs font-semibold"
                        style={{ color: "var(--tb-accent)" }}
                      >
                        <FlaskConical className="w-4 h-4" aria-hidden="true" />
                        <span>Biology · 6 Nodes · 11 Traps</span>
                      </div>
                      <h3 className="tb-display text-lg font-semibold">
                        Enzyme Kinetics &amp; Inhibition
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: "var(--tb-text-sec)" }}
                      >
                        Trace linear-rate and catalyst-consumption myths upstream to Active-Site
                        Saturation, then break the faulty curve in the interactive Michaelis-Menten
                        lab.
                      </p>
                    </div>
                    <span
                      className="text-xs font-semibold inline-flex items-center gap-1"
                      style={{ color: "var(--tb-accent)" }}
                    >
                      <span>Launch Biology Lab</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>

                <Link href="/lab?domain=cs" className="tb-lift-card block">
                  <div
                    className="tb-lift-inner h-full p-5 rounded-lg border flex flex-col justify-between gap-4"
                    style={{
                      backgroundColor: "var(--tb-surface)",
                      borderColor: "var(--tb-border)",
                      boxShadow: "var(--tb-shadow)",
                    }}
                  >
                    <div className="space-y-2">
                      <div
                        className="inline-flex items-center gap-1.5 text-xs font-semibold"
                        style={{ color: "var(--tb-accent)" }}
                      >
                        <Layers className="w-4 h-4" aria-hidden="true" />
                        <span>Computer Science · 6 Nodes · 11 Traps</span>
                      </div>
                      <h3 className="tb-display text-lg font-semibold">
                        Recursion &amp; Call Stacks
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: "var(--tb-text-sec)" }}
                      >
                        Trace shared-variable loop myths and base-case blind spots upstream to
                        Per-Frame Stack Scope, then step through live activation frames.
                      </p>
                    </div>
                    <span
                      className="text-xs font-semibold inline-flex items-center gap-1"
                      style={{ color: "var(--tb-accent)" }}
                    >
                      <span>Launch CS Lab</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Reproducible Evaluation Proof Card */}
            <div
              className="lg:col-span-5 p-5 rounded-lg border flex flex-col justify-between gap-5"
              style={{
                backgroundColor: "var(--tb-surface)",
                borderColor: "var(--tb-border)",
                boxShadow: "var(--tb-shadow)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="inline-flex items-center gap-1.5 font-semibold"
                    style={{ color: "var(--tb-mastered)" }}
                  >
                    <BarChart3 className="w-4 h-4" aria-hidden="true" />
                    <span>Reproducible Benchmark (N = {corpusSize})</span>
                  </span>
                  <span className="tb-mono" style={{ color: "var(--tb-text-sec)" }}>
                    npm run eval
                  </span>
                </div>

                <h3 className="tb-display text-lg font-semibold leading-snug">
                  Outperforms surface-only grading by +68.7 percentage points
                </h3>

                <div className="space-y-3 text-xs pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Biology Root Recall</span>
                      <span className="tb-mono">
                        {byDomain.biology.traceback.rootCauseAccuracyPct}% vs{" "}
                        {byDomain.biology.baseline.rootCauseAccuracyPct}%
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-sm overflow-hidden"
                      style={{ backgroundColor: "var(--tb-subtle)" }}
                    >
                      <div
                        className="h-full"
                        style={{
                          width: `${byDomain.biology.traceback.rootCauseAccuracyPct}%`,
                          backgroundColor: "var(--tb-accent)",
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>CS Root Recall</span>
                      <span className="tb-mono">
                        {byDomain.cs.traceback.rootCauseAccuracyPct}% vs{" "}
                        {byDomain.cs.baseline.rootCauseAccuracyPct}%
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-sm overflow-hidden"
                      style={{ backgroundColor: "var(--tb-subtle)" }}
                    >
                      <div
                        className="h-full"
                        style={{
                          width: `${byDomain.cs.traceback.rootCauseAccuracyPct}%`,
                          backgroundColor: "var(--tb-accent)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/lab?view=eval"
                className="px-4 py-2.5 rounded border text-xs font-semibold inline-flex items-center justify-between gap-2 tb-interactive-row"
              >
                <span className="inline-flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect Full Evaluation &amp; Error Analysis</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 tb-arrow-nudge" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Compact Architectural Footer */}
      <footer
        className="border-t px-4 sm:px-6 py-4 text-xs"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
          color: "var(--tb-text-sec)",
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TraceBackLogo size={22} />
            <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
              TraceBack
            </span>
            <span>· Build beyond the right answer · ConstructEd 2026</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Zero-login · Offline Fallback Ready</span>
            <a
              href="https://github.com/adr1anwashere/TraceBack"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline"
              style={{ color: "var(--tb-text)" }}
            >
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
