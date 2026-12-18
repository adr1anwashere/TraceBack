import React from "react";
import { DiagnosticLabClient } from "@/components/DiagnosticLabClient";
import type { ActiveView } from "@/components/Header";
import type { DomainId } from "@/engine/types";

interface LabPageProps {
  searchParams: Promise<{
    domain?: string;
    view?: string;
    preset?: string;
  }>;
}

export default async function LabPage({ searchParams }: LabPageProps) {
  const params = await searchParams;
  const initialDomain: DomainId = params.domain === "cs" ? "cs" : "biology";
  const initialView: ActiveView = params.view === "eval" ? "eval" : "lab";
  const initialPresetId = typeof params.preset === "string" ? params.preset : undefined;

  return (
    <DiagnosticLabClient
      initialDomain={initialDomain}
      initialView={initialView}
      initialPresetId={initialPresetId}
    />
  );
}
