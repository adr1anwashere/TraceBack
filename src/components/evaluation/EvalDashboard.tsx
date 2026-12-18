"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  GitBranch,
  Terminal,
} from "lucide-react";
import evalResults from "@/data/evalResults.json";
import type { DomainId } from "@/engine/types";

type DomainFilter = "all" | DomainId;
type TableMode = "samples" | "misses";

export function EvalDashboard() {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("all");
  const [tableMode, setTableMode] = useState<TableMode>("samples");

  const { overall, byDomain, corpusSize, runMode, sampleTraces, missedTraces, missedCount } =
    evalResults;

  const filteredSamples = useMemo(() => {
    return sampleTraces.filter((row) =>
      domainFilter === "all" ? true : row.domainId === domainFilter
    );
  }, [sampleTraces, domainFilter]);

  const filteredMisses = useMemo(() => {
    return missedTraces.filter((row) =>
      domainFilter === "all" ? true : row.domainId === domainFilter
    );
  }, [missedTraces, domainFilter]);

  const rootGainPts = Number(
    (overall.traceback.rootCauseAccuracyPct - overall.baseline.rootCauseAccuracyPct).toFixed(1)
  );
  const probeReductionPct = Math.round(
    ((overall.baseline.meanProbesToDiagnosis - overall.traceback.meanProbesToDiagnosis) /
      Math.max(0.1, overall.baseline.meanProbesToDiagnosis)) *
      100
  );

  return (
    <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6 min-w-0">
      {/* Header Row */}
      <div
        className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b"
        style={{ borderColor: "var(--tb-border)" }}
      >
        <div className="space-y-1 max-w-[70ch]">
          <h1 className="tb-display text-2xl font-bold leading-tight">
            Evaluation Benchmark &amp; System Architecture
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
            Reproducible ablation across {corpusSize} labeled Biology and CS reasoning traces
            comparing TraceBack&apos;s Prerequisite-DAG bisection against a No-DAG surface baseline.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs tb-mono">
          <span
            className="px-2.5 py-1 rounded border inline-flex items-center gap-1.5"
            style={{
              backgroundColor: "var(--tb-subtle)",
              borderColor: "var(--tb-border)",
              color: "var(--tb-text-sec)",
            }}
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>npm run eval</span>
          </span>
          <span
            className="px-2.5 py-1 rounded border"
            style={{
              backgroundColor: "var(--tb-surface)",
              borderColor: "var(--tb-border)",
              color: "var(--tb-text-muted)",
            }}
          >
            mode: {runMode}
          </span>
        </div>
      </div>

      {/* 4 Headline Metric Readouts */}
      <section
        aria-label="Key evaluation metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div
          className="p-4 rounded-lg border space-y-1"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
            Root-Cause Localization
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="tb-mono text-2xl font-bold"
              style={{ color: "var(--tb-mastered)" }}
            >
              {overall.traceback.rootCauseAccuracyPct}%
            </span>
            <span className="tb-mono text-xs" style={{ color: "var(--tb-text-muted)" }}>
              vs {overall.baseline.rootCauseAccuracyPct}% baseline
            </span>
          </div>
          <div className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            +{rootGainPts} pts exact upstream node match
          </div>
        </div>

        <div
          className="p-4 rounded-lg border space-y-1"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
            Mean Probes to Isolate Root
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="tb-mono text-2xl font-bold"
              style={{ color: "var(--tb-accent)" }}
            >
              {overall.traceback.meanProbesToDiagnosis}
            </span>
            <span className="tb-mono text-xs" style={{ color: "var(--tb-text-muted)" }}>
              vs {overall.baseline.meanProbesToDiagnosis} linear
            </span>
          </div>
          <div className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            {probeReductionPct}% fewer probes via DAG bisection
          </div>
        </div>

        <div
          className="p-4 rounded-lg border space-y-1"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
            Right-Answer Trap Catch Rate
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="tb-mono text-2xl font-bold"
              style={{ color: "var(--tb-probing)" }}
            >
              {overall.traceback.rightAnswerCatchRatePct}%
            </span>
            <span className="tb-mono text-xs" style={{ color: "var(--tb-text-muted)" }}>
              vs {overall.baseline.rightAnswerCatchRatePct}% baseline
            </span>
          </div>
          <div className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            Across {overall.rightAnswerTrapTraces} right-answer trap traces
          </div>
        </div>

        <div
          className="p-4 rounded-lg border space-y-1"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
            Offline Mastery False-Positive
          </div>
          <div className="flex items-baseline gap-2">
            <span className="tb-mono text-2xl font-bold" style={{ color: "var(--tb-text)" }}>
              {overall.traceback.falsePositiveRatePct}%
            </span>
            <span className="tb-mono text-xs" style={{ color: "var(--tb-text-muted)" }}>
              ({Math.round((overall.traceback.falsePositiveRatePct / 100) * overall.masteryControlTraces)}/{overall.masteryControlTraces} controls)
            </span>
          </div>
          <div className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            Pure analogies flagged offline; handled by Gemini
          </div>
        </div>
      </section>

      {/* Analytical Split: Domain Recall Bars + Architecture Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Comparison Bars */}
        <section
          className="lg:col-span-6 p-4 sm:p-5 rounded-lg border space-y-4"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Domain Ablation: TraceBack vs. No-DAG Baseline</h2>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: "var(--tb-accent)" }}
                />
                TraceBack
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: "var(--tb-border-strong)" }}
                />
                No-DAG Baseline
              </span>
            </div>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              {
                label: "Biology · Upstream Root-Cause Accuracy (24 misconceptions)",
                tb: byDomain.biology.traceback.rootCauseAccuracyPct,
                base: byDomain.biology.baseline.rootCauseAccuracyPct,
                color: "var(--tb-accent)",
              },
              {
                label: "CS · Upstream Root-Cause Accuracy (24 misconceptions)",
                tb: byDomain.cs.traceback.rootCauseAccuracyPct,
                base: byDomain.cs.baseline.rootCauseAccuracyPct,
                color: "var(--tb-accent)",
              },
              {
                label: "Overall Exact Classification (60 traces incl. mastery controls)",
                tb: overall.traceback.overallAccuracyPct,
                base: overall.baseline.overallAccuracyPct,
                color: "var(--tb-mastered)",
              },
              {
                label: "Right-Answer / Broken-Reasoning Trap Detection",
                tb: overall.traceback.rightAnswerCatchRatePct,
                base: overall.baseline.rightAnswerCatchRatePct,
                color: "var(--tb-probing)",
              },
            ].map((metric) => (
              <div key={metric.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: "var(--tb-text)" }}>{metric.label}</span>
                  <span className="tb-mono shrink-0" style={{ color: "var(--tb-text-sec)" }}>
                    {metric.tb}% vs {metric.base}%
                  </span>
                </div>
                <div className="space-y-1">
                  <div
                    className="h-2.5 rounded-sm overflow-hidden"
                    style={{ backgroundColor: "var(--tb-subtle)" }}
                  >
                    <div
                      className="h-full"
                      style={{ width: `${metric.tb}%`, backgroundColor: metric.color }}
                    />
                  </div>
                  <div
                    className="h-2 rounded-sm overflow-hidden"
                    style={{ backgroundColor: "var(--tb-subtle)" }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${metric.base}%`,
                        backgroundColor: "var(--tb-border-strong)",
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Deterministic Core + Constrained AI Architecture */}
        <section
          className="lg:col-span-6 p-4 sm:p-5 rounded-lg border space-y-4"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div className="space-y-1">
            <h2 className="text-sm font-bold">Deterministic Core + Constrained AI Pipeline</h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
              All graph traversal, Bayesian belief updates, and interactive counterexample labs run
              in pure TypeScript (<code className="tb-mono">src/engine/</code>). Gemini Flash acts
              strictly as a Zod-validated reasoning classifier with automatic offline fallback.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div
              className="p-3 rounded border flex items-start gap-3"
              style={{
                backgroundColor: "var(--tb-canvas)",
                borderColor: "var(--tb-border)",
              }}
            >
              <Database
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: "var(--tb-accent)" }}
                aria-hidden="true"
              />
              <div>
                <div className="font-semibold">1. Curated Prerequisite Ontology DAG</div>
                <p className="mt-0.5 leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                  Explicit concept definitions, prerequisite edges, misconception taxonomies, and
                  paired visual micro-labs validated by Vitest cycle &amp; schema checks.
                </p>
              </div>
            </div>

            <div
              className="p-3 rounded border flex items-start gap-3"
              style={{
                backgroundColor: "var(--tb-canvas)",
                borderColor: "var(--tb-border)",
              }}
            >
              <GitBranch
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: "var(--tb-mastered)" }}
                aria-hidden="true"
              />
              <div>
                <div className="font-semibold">2. Bayesian Belief &amp; Entropy Bisection Engine</div>
                <p className="mt-0.5 leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                  Updates odds-form mastery posteriors and selects balanced mid-graph probes to
                  isolate upstream root causes in {overall.traceback.meanProbesToDiagnosis} mean probes.
                </p>
              </div>
            </div>

            <div
              className="p-3 rounded border flex items-start gap-3"
              style={{
                backgroundColor: "var(--tb-canvas)",
                borderColor: "var(--tb-border)",
              }}
            >
              <Cpu
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: "var(--tb-root)" }}
                aria-hidden="true"
              />
              <div>
                <div className="font-semibold">3. Constrained Gemini Flash Classifier (+ Fallback)</div>
                <p className="mt-0.5 leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                  Server-only <code className="tb-mono">POST /api/classify</code> enforces JSON
                  schema output, ontology ID membership, a 6s timeout, and seamless fallback.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Filterable Trace Explorer & Error Analysis Table */}
      <section
        className="rounded-lg border overflow-hidden"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
          boxShadow: "var(--tb-shadow)",
        }}
      >
        <div
          className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{
            backgroundColor: "var(--tb-subtle)",
            borderColor: "var(--tb-border)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold" style={{ color: "var(--tb-text)" }}>
              Benchmark Trace Explorer
            </h2>
            <div
              className="flex rounded p-0.5 border"
              role="group"
              aria-label="Trace table view"
              style={{ backgroundColor: "var(--tb-surface)", borderColor: "var(--tb-border)" }}
            >
              <button
                type="button"
                aria-pressed={tableMode === "samples"}
                onClick={() => setTableMode("samples")}
                className="px-2.5 py-1 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor: tableMode === "samples" ? "var(--tb-accent-soft)" : "transparent",
                  color: tableMode === "samples" ? "var(--tb-accent)" : "var(--tb-text-sec)",
                }}
              >
                Representative Traces ({sampleTraces.length})
              </button>
              <button
                type="button"
                aria-pressed={tableMode === "misses"}
                onClick={() => setTableMode("misses")}
                className="px-2.5 py-1 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor: tableMode === "misses" ? "var(--tb-root-bg)" : "transparent",
                  color: tableMode === "misses" ? "var(--tb-root)" : "var(--tb-text-sec)",
                }}
              >
                Error Analysis: Offline Misses ({missedCount})
              </button>
            </div>
          </div>

          <div
            className="flex rounded p-0.5 border"
            role="group"
            aria-label="Filter traces by domain"
            style={{ backgroundColor: "var(--tb-surface)", borderColor: "var(--tb-border)" }}
          >
            {(
              [
                { id: "all", label: "All Domains" },
                { id: "biology", label: "Biology" },
                { id: "cs", label: "CS" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={domainFilter === opt.id}
                onClick={() => setDomainFilter(opt.id)}
                className="px-2.5 py-1 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    domainFilter === opt.id ? "var(--tb-subtle)" : "transparent",
                  color: domainFilter === opt.id ? "var(--tb-text)" : "var(--tb-text-sec)",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {tableMode === "samples" ? (
            <table className="w-full text-left text-xs border-collapse min-w-[680px]">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    backgroundColor: "var(--tb-canvas)",
                    borderColor: "var(--tb-border)",
                    color: "var(--tb-text-sec)",
                  }}
                >
                  <th className="py-2.5 px-4 font-semibold">Trace ID</th>
                  <th className="py-2.5 px-4 font-semibold">Student Explanation</th>
                  <th className="py-2.5 px-4 font-semibold">Ground-Truth Root</th>
                  <th className="py-2.5 px-4 font-semibold">TraceBack</th>
                  <th className="py-2.5 px-4 font-semibold">No-DAG Baseline</th>
                </tr>
              </thead>
              <tbody>
                {filteredSamples.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b last:border-b-0"
                    style={{ borderColor: "var(--tb-border)" }}
                  >
                    <td className="py-3 px-4 tb-mono font-semibold whitespace-nowrap">
                      {row.id}
                    </td>
                    <td
                      className="py-3 px-4 max-w-[320px] leading-relaxed"
                      style={{ color: "var(--tb-text-sec)" }}
                    >
                      &ldquo;{row.studentText}&rdquo;
                    </td>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">
                      {row.groundTruthRootTitle}
                      {row.hopsUpstream > 0 && (
                        <span
                          className="block tb-mono font-normal"
                          style={{ color: "var(--tb-text-muted)" }}
                        >
                          {row.hopsUpstream} {row.hopsUpstream === 1 ? "hop" : "hops"} upstream
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className="px-2 py-0.5 rounded tb-mono font-medium inline-flex items-center gap-1"
                        style={{
                          backgroundColor: row.traceback.exactMatch
                            ? "var(--tb-mastered-bg)"
                            : "var(--tb-root-bg)",
                          color: row.traceback.exactMatch
                            ? "var(--tb-mastered)"
                            : "var(--tb-root)",
                        }}
                      >
                        {row.traceback.exactMatch ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {row.traceback.predictedRootTitle} ({row.traceback.probesUsed}p)
                        </span>
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className="px-2 py-0.5 rounded tb-mono font-medium inline-flex items-center gap-1"
                        style={{
                          backgroundColor: row.baseline.exactMatch
                            ? "var(--tb-mastered-bg)"
                            : "var(--tb-subtle)",
                          color: row.baseline.exactMatch
                            ? "var(--tb-mastered)"
                            : "var(--tb-text-sec)",
                        }}
                      >
                        <span>{row.baseline.predictedRootTitle}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs border-collapse min-w-[640px]">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    backgroundColor: "var(--tb-canvas)",
                    borderColor: "var(--tb-border)",
                    color: "var(--tb-text-sec)",
                  }}
                >
                  <th className="py-2.5 px-4 font-semibold">Trace ID</th>
                  <th className="py-2.5 px-4 font-semibold">Student Explanation</th>
                  <th className="py-2.5 px-4 font-semibold">Expected Root</th>
                  <th className="py-2.5 px-4 font-semibold">Offline TraceBack Output</th>
                </tr>
              </thead>
              <tbody>
                {filteredMisses.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b last:border-b-0"
                    style={{ borderColor: "var(--tb-border)" }}
                  >
                    <td className="py-3 px-4 tb-mono font-semibold whitespace-nowrap">
                      {row.id}
                    </td>
                    <td
                      className="py-3 px-4 max-w-[360px] leading-relaxed"
                      style={{ color: "var(--tb-text-sec)" }}
                    >
                      &ldquo;{row.studentText}&rdquo;
                    </td>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">
                      {row.groundTruthRootTitle}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className="px-2 py-0.5 rounded tb-mono font-medium inline-flex items-center gap-1"
                        style={{
                          backgroundColor: "var(--tb-root-bg)",
                          color: "var(--tb-root)",
                        }}
                      >
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        <span>{row.predictedRootTitle}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  );
}
