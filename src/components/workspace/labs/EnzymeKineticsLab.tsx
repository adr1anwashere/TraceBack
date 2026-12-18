"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import type { ConceptNode } from "@/engine/types";

type InhibitorMode = "none" | "competitive" | "noncompetitive";

interface EnzymeKineticsLabProps {
  rootNode: ConceptNode;
  labInteracted: boolean;
  onMarkInteracted: () => void;
  onProceedToTransfer: () => void;
}

const TOTAL_ENZYMES = 10;

export function EnzymeKineticsLab({
  rootNode,
  labInteracted,
  onMarkInteracted,
  onProceedToTransfer,
}: EnzymeKineticsLabProps) {
  const isCatalystFocus = rootNode.id === "catalyst_conservation";
  const initialInhibitor: InhibitorMode =
    rootNode.id === "allosteric_modulation"
      ? "noncompetitive"
      : rootNode.id === "reversible_binding" || rootNode.id === "competitive_inhibition"
        ? "competitive"
        : "none";

  const [substrate, setSubstrate] = useState<number>(62);
  const [inhibitor, setInhibitor] = useState<InhibitorMode>(initialInhibitor);
  const [turnoverCycles, setTurnoverCycles] = useState<number>(1);

  const vmax = inhibitor === "noncompetitive" ? 58 : 100;
  const km = inhibitor === "competitive" ? 42 : 16;

  const actualVelocity = (vmax * substrate) / (km + substrate);
  const faultyLinearVelocity = Math.min(130, substrate * 2.15);

  // Active-site occupancy breakdown across 10 enzyme molecules
  const disabledSites = inhibitor === "noncompetitive" ? 4 : 0;
  const activePool = TOTAL_ENZYMES - disabledSites;
  const occupiedSites = Math.min(
    activePool,
    Math.round((substrate / (km + substrate)) * activePool)
  );
  const freeSites = Math.max(0, activePool - occupiedSites);
  const occupancyPct = Math.round((occupiedSites / activePool) * 100);
  const cumulativeProduct = Math.round(turnoverCycles * actualVelocity * 0.5);

  const { actualPoints, buggyPoints, curX, curYActual, curYBuggy, vmaxY } = useMemo(() => {
    const act: string[] = [];
    const bug: string[] = [];
    const maxY = 120;
    const plotLeft = 42;
    const plotWidth = 318;
    const plotBottom = 134;
    const plotHeight = 110;

    for (let s = 0; s <= 100; s += 4) {
      const px = plotLeft + (s / 100) * plotWidth;
      const vAct = (vmax * s) / (km + s);
      const pyAct = plotBottom - (vAct / maxY) * plotHeight;
      act.push(`${px.toFixed(1)},${pyAct.toFixed(1)}`);

      const vBug = Math.min(maxY, s * 2.15);
      const pyBug = plotBottom - (vBug / maxY) * plotHeight;
      bug.push(`${px.toFixed(1)},${pyBug.toFixed(1)}`);
    }

    const xNow = plotLeft + (substrate / 100) * plotWidth;
    const yActNow = plotBottom - (actualVelocity / maxY) * plotHeight;
    const yBugNow = plotBottom - (Math.min(maxY, faultyLinearVelocity) / maxY) * plotHeight;
    const yVmax = plotBottom - (vmax / maxY) * plotHeight;

    return {
      actualPoints: act.join(" "),
      buggyPoints: bug.join(" "),
      curX: xNow,
      curYActual: yActNow,
      curYBuggy: yBugNow,
      vmaxY: yVmax,
    };
  }, [vmax, km, substrate, actualVelocity, faultyLinearVelocity]);

  const handleSubstrateChange = (value: number) => {
    setSubstrate(value);
    onMarkInteracted();
  };

  const handleInhibitorChange = (mode: InhibitorMode) => {
    setInhibitor(mode);
    onMarkInteracted();
  };

  const handleRunCycle = () => {
    setTurnoverCycles((c) => c + 1);
    onMarkInteracted();
  };

  const divergence = Math.max(0, faultyLinearVelocity - actualVelocity);

  return (
    <section
      className="rounded-lg border overflow-hidden"
      style={{
        backgroundColor: "var(--tb-surface)",
        borderColor: "var(--tb-border)",
        boxShadow: "var(--tb-shadow)",
      }}
    >
      {/* Top Bar */}
      <div
        className="px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{
          backgroundColor: "var(--tb-subtle)",
          borderColor: "var(--tb-border)",
        }}
      >
        <span
          className="font-semibold inline-flex items-center gap-1.5"
          style={{ color: "var(--tb-accent)" }}
        >
          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Visual Repair Lab · {rootNode.title}</span>
        </span>
        <span className="tb-mono font-semibold" style={{ color: "var(--tb-text-sec)" }}>
          Active Enzymes: {activePool}/{TOTAL_ENZYMES} · Free Sites: {freeSites}
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="space-y-1 max-w-[68ch]">
          <h2 className="tb-display text-lg font-bold leading-snug">
            {isCatalystFocus
              ? "Run catalytic cycles to test whether enzymes get consumed"
              : "Compare your mental rule against real Michaelis-Menten kinetics"}
          </h2>
          <p className="text-xs leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
            Drag substrate concentration <code className="tb-mono">[S]</code> and switch inhibitor
            modes to watch where a linear scaling assumption diverges from finite active-site capacity.
          </p>
        </div>

        {/* Interactive Parameter Controls */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded border text-xs"
          style={{
            backgroundColor: "var(--tb-canvas)",
            borderColor: "var(--tb-border)",
          }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="bio-substrate-slider" className="font-semibold">
                Substrate Concentration [S]
              </label>
              <span className="tb-mono font-semibold" style={{ color: "var(--tb-accent)" }}>
                {substrate} mM
              </span>
            </div>
            <input
              id="bio-substrate-slider"
              type="range"
              min={2}
              max={100}
              step={2}
              value={substrate}
              onChange={(e) => handleSubstrateChange(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: "var(--tb-accent)" }}
            />
            <div
              className="flex justify-between tb-mono"
              style={{ color: "var(--tb-text-muted)" }}
            >
              <span>2 mM (low)</span>
              <span>Km = {km} mM</span>
              <span>100 mM (saturating)</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="font-semibold block">Inhibitor Mode</span>
            <div className="grid grid-cols-3 gap-1" role="group" aria-label="Inhibitor mode">
              {(
                [
                  { id: "none", label: "None" },
                  { id: "competitive", label: "Competitive" },
                  { id: "noncompetitive", label: "Non-Comp" },
                ] as const
              ).map((item) => {
                const active = inhibitor === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleInhibitorChange(item.id)}
                    className="py-1.5 px-2 rounded border font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--tb-surface)" : "transparent",
                      borderColor: active ? "var(--tb-accent)" : "var(--tb-border)",
                      color: active ? "var(--tb-accent)" : "var(--tb-text-sec)",
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <p style={{ color: "var(--tb-text-muted)" }}>
              {inhibitor === "none"
                ? "Uninhibited enzyme pool (Vmax = 100)."
                : inhibitor === "competitive"
                  ? "Raises apparent Km; high [S] still reaches Vmax = 100."
                  : "Allosteric block disables 4/10 enzymes; caps Vmax at 58."}
            </p>
          </div>
        </div>

        {/* Live Michaelis-Menten Curve SVG */}
        <div
          className="rounded border p-3 overflow-x-auto"
          style={{
            backgroundColor: "var(--tb-canvas)",
            borderColor: "var(--tb-border)",
          }}
        >
          <svg
            viewBox="0 0 380 162"
            className="w-full min-w-[300px] h-auto"
            role="img"
            aria-label={`Enzyme kinetics curve at substrate ${substrate} mM showing actual velocity ${actualVelocity.toFixed(1)} versus linear prediction ${faultyLinearVelocity.toFixed(1)}`}
          >
            {/* Axes */}
            <line
              x1="42"
              y1="20"
              x2="42"
              y2="134"
              stroke="var(--tb-border-strong)"
              strokeWidth="1.5"
            />
            <line
              x1="42"
              y1="134"
              x2="364"
              y2="134"
              stroke="var(--tb-border-strong)"
              strokeWidth="1.5"
            />

            {/* Vmax Horizontal Asymptote */}
            <line
              x1="42"
              y1={vmaxY.toFixed(1)}
              x2="360"
              y2={vmaxY.toFixed(1)}
              stroke="var(--tb-text-muted)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text
              x="292"
              y={(vmaxY - 5).toFixed(1)}
              fill="var(--tb-text-muted)"
              fontSize="12"
            >
              Vmax ({vmax})
            </text>

            {/* Student's Faulty Linear Prediction */}
            <polyline
              fill="none"
              stroke="var(--tb-root)"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              points={buggyPoints}
            />

            {/* Actual Michaelis-Menten Curve */}
            <polyline
              fill="none"
              stroke="var(--tb-mastered)"
              strokeWidth="2.8"
              points={actualPoints}
            />

            {/* Vertical Cognitive Conflict Divergence Line */}
            {divergence > 6 && (
              <line
                x1={curX.toFixed(1)}
                y1={curYBuggy.toFixed(1)}
                x2={curX.toFixed(1)}
                y2={curYActual.toFixed(1)}
                stroke="var(--tb-probing)"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
            )}

            {/* Current Markers */}
            <circle cx={curX.toFixed(1)} cy={curYBuggy.toFixed(1)} r="4.5" fill="var(--tb-root)" />
            <circle
              cx={curX.toFixed(1)}
              cy={curYActual.toFixed(1)}
              r="4.5"
              fill="var(--tb-mastered)"
            />

            {/* Labels (>= 12px) */}
            <text x="152" y="154" fill="var(--tb-text-sec)" fontSize="12">
              [Substrate] (mM)
            </text>
            <text x="6" y="16" fill="var(--tb-text-sec)" fontSize="12">
              Rate
            </text>
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs" style={{ borderColor: "var(--tb-border)" }}>
            <span className="inline-flex items-center gap-1.5" style={{ color: "var(--tb-mastered)" }}>
              <span className="w-3 h-0.5 inline-block" style={{ backgroundColor: "var(--tb-mastered)" }} />
              Actual Rate: <strong className="tb-mono">{actualVelocity.toFixed(1)}</strong> ({occupancyPct}% active sites bound)
            </span>
            <span className="inline-flex items-center gap-1.5" style={{ color: "var(--tb-root)" }}>
              <span className="w-3 h-0.5 inline-block border-t-2 border-dashed" style={{ borderColor: "var(--tb-root)" }} />
              Linear Myth: <strong className="tb-mono">{faultyLinearVelocity.toFixed(1)}</strong>
            </span>
          </div>
        </div>

        {/* 10-Enzyme Active-Site Occupancy Grid + Catalyst Turnover Check */}
        <div
          className="pt-3.5 border-t space-y-2.5 text-xs"
          style={{ borderColor: "var(--tb-border)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
              Enzyme Active-Site Chamber (10 molecules)
            </span>
            <div className="flex items-center gap-2">
              <span className="tb-mono" style={{ color: "var(--tb-text-sec)" }}>
                Product formed:{" "}
                <strong key={turnoverCycles} className="inline-block tb-mastery-ripple">
                  {cumulativeProduct}
                </strong>{" "}
                · Intact enzymes:{" "}
                <strong style={{ color: "var(--tb-mastered)" }}>
                  {TOTAL_ENZYMES}/{TOTAL_ENZYMES}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleRunCycle}
                className="px-2 py-1 rounded border font-medium inline-flex items-center gap-1 cursor-pointer tb-interactive-row"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Run Turnover Cycle</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5" aria-label="Enzyme occupancy slots">
            {Array.from({ length: TOTAL_ENZYMES }).map((_, idx) => {
              const isDisabled = idx >= activePool;
              const isBound = !isDisabled && idx < occupiedSites;
              const bg = isDisabled
                ? "var(--tb-root-bg)"
                : isBound
                  ? "var(--tb-mastered-bg)"
                  : "var(--tb-subtle)";
              const border = isDisabled
                ? "var(--tb-root)"
                : isBound
                  ? "var(--tb-mastered)"
                  : "var(--tb-border-strong)";
              const fg = isDisabled
                ? "var(--tb-root)"
                : isBound
                  ? "var(--tb-mastered)"
                  : "var(--tb-text-muted)";

              return (
                <div
                  key={idx}
                  className="py-1.5 px-1 rounded border text-center tb-mono font-semibold transition-all duration-200"
                  style={{
                    backgroundColor: bg,
                    borderColor: border,
                    color: fg,
                    transform: isBound ? "scale(1)" : "scale(0.96)",
                  }}
                  title={
                    isDisabled
                      ? "Allosterically inhibited enzyme"
                      : isBound
                        ? "Bound to substrate (ES complex)"
                        : "Free active site"
                  }
                >
                  {isDisabled ? "INHB" : isBound ? "ES" : "FREE"}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cognitive Conflict Callout */}
        <div
          className="p-3 rounded border text-xs leading-relaxed flex items-start gap-2.5"
          style={{
            backgroundColor: "var(--tb-probing-bg)",
            borderColor: "var(--tb-border)",
            color: "var(--tb-text)",
          }}
        >
          <AlertTriangle
            className="w-4 h-4 shrink-0 mt-0.5"
            style={{ color: "var(--tb-probing)" }}
            aria-hidden="true"
          />
          <div>
            {isCatalystFocus ? (
              <span>
                <strong>After {turnoverCycles} turnover {turnoverCycles === 1 ? "cycle" : "cycles"}:</strong>{" "}
                {cumulativeProduct} product molecules formed while all{" "}
                <strong className="tb-mono">{TOTAL_ENZYMES}/{TOTAL_ENZYMES}</strong> enzyme molecules
                remained chemically intact — proving enzymes are catalysts reused cyclically, not consumed reactants.
              </span>
            ) : substrate >= 36 ? (
              <span>
                <strong>Cognitive conflict at [S] = {substrate} mM:</strong> Your linear rule predicts
                velocity <strong className="tb-mono">{faultyLinearVelocity.toFixed(1)}</strong>, yet actual
                velocity plateaued at <strong className="tb-mono">{actualVelocity.toFixed(1)}</strong> because{" "}
                <strong className="tb-mono">{occupiedSites}/{activePool}</strong> active sites are already
                occupied ({freeSites} free). Extra substrate must wait in line.
              </span>
            ) : (
              <span>
                <strong>Try pushing [S] above 50 mM:</strong> At low substrate ({substrate} mM), linear
                scaling almost matches reality — drag the slider right to watch the linear myth break
                away once active sites saturate.
              </span>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
          {labInteracted ? (
            <span
              className="text-xs font-medium inline-flex items-center gap-1.5"
              style={{ color: "var(--tb-mastered)" }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Counterexample explored — ready for transfer check</span>
            </span>
          ) : (
            <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
              Adjust the slider or run a cycle above to observe the breakdown.
            </span>
          )}
          <button
            type="button"
            onClick={onProceedToTransfer}
            className="px-4 py-2 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tb-btn-primary"
          >
            <span>I See Why — Test My Fix</span>
            <ArrowRight className="w-4 h-4 tb-arrow-nudge" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
