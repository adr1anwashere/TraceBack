"use client";

import React from "react";
import Link from "next/link";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { TraceBackLogo } from "@/components/TraceBackLogo";
import type { ThemeMode } from "@/lib/theme";

export type DomainId = "biology" | "cs";
export type ActiveView = "lab" | "eval";

interface HeaderProps {
  domain: DomainId;
  onDomainChange: (domain: DomainId) => void;
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetSession: () => void;
}

export function Header({
  domain,
  onDomainChange,
  activeView,
  onViewChange,
  theme,
  onToggleTheme,
  onResetSession,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-20 border-b px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
      style={{
        backgroundColor: "var(--tb-surface)",
        borderColor: "var(--tb-border)",
      }}
    >
      {/* Left: Collegiate T. Brand Mark + Domain Switcher */}
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          aria-label="TraceBack Home"
        >
          <TraceBackLogo size={34} />
          <div className="flex items-baseline gap-1.5">
            <span
              className="tb-display font-bold text-lg leading-none"
              style={{ color: "var(--tb-text)" }}
            >
              TraceBack
            </span>
            <span
              className="hidden md:inline text-xs tb-mono"
              style={{ color: "var(--tb-text-muted)" }}
            >
              / diagnostic engine
            </span>
          </div>
        </Link>

        <div
          className="flex items-center rounded-md p-0.5 border text-xs"
          role="group"
          aria-label="Select subject domain"
          style={{
            backgroundColor: "var(--tb-subtle)",
            borderColor: "var(--tb-border)",
          }}
        >
          <button
            type="button"
            onClick={() => onDomainChange("biology")}
            aria-pressed={domain === "biology"}
            className="px-2.5 py-1 rounded font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: domain === "biology" ? "var(--tb-surface)" : "transparent",
              color: domain === "biology" ? "var(--tb-text)" : "var(--tb-text-sec)",
              boxShadow: domain === "biology" ? "var(--tb-shadow)" : "none",
            }}
          >
            Biology · Enzymes
          </button>
          <button
            type="button"
            onClick={() => onDomainChange("cs")}
            aria-pressed={domain === "cs"}
            className="px-2.5 py-1 rounded font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: domain === "cs" ? "var(--tb-surface)" : "transparent",
              color: domain === "cs" ? "var(--tb-text)" : "var(--tb-text-sec)",
              boxShadow: domain === "cs" ? "var(--tb-shadow)" : "none",
            }}
          >
            CS · Recursion
          </button>
        </div>
      </div>

      {/* Center: Primary View Tabs */}
      <nav aria-label="Primary sections" className="flex items-center gap-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => onViewChange("lab")}
          aria-current={activeView === "lab" ? "page" : undefined}
          className="px-3 py-1.5 rounded-md transition-colors cursor-pointer"
          style={{
            backgroundColor: activeView === "lab" ? "var(--tb-accent-soft)" : "transparent",
            color: activeView === "lab" ? "var(--tb-accent)" : "var(--tb-text-sec)",
          }}
        >
          Diagnostic Lab
        </button>
        <button
          type="button"
          onClick={() => onViewChange("eval")}
          aria-current={activeView === "eval" ? "page" : undefined}
          className="px-3 py-1.5 rounded-md transition-colors cursor-pointer"
          style={{
            backgroundColor: activeView === "eval" ? "var(--tb-accent-soft)" : "transparent",
            color: activeView === "eval" ? "var(--tb-accent)" : "var(--tb-text-sec)",
          }}
        >
          Evaluation &amp; Architecture
        </button>
      </nav>

      {/* Right: Reset & Light/Dark Toggle */}
      <div className="flex items-center gap-2 text-xs">
        <button
          type="button"
          onClick={onResetSession}
          className="px-2.5 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            color: "var(--tb-text-sec)",
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          className="px-2.5 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
      </div>
    </header>
  );
}
