import { z } from "zod";
import { getOntology } from "@/data/ontologies";
import { initDomainBeliefs, initPreviewBeliefs } from "@/engine/beliefEngine";
import {
  DomainSessionStateSchema,
  type DomainId,
  type DomainSessionState,
  type TraceLogEntry,
} from "@/engine/types";

export const SESSION_STORAGE_KEY = "traceback_session_v2";
const SESSION_EVENT = "tb-session-change";

const PersistedSessionsSchema = z.object({
  biology: DomainSessionStateSchema,
  cs: DomainSessionStateSchema,
});

export type AllDomainSessions = Record<DomainId, DomainSessionState>;

export function formatClockTimestamp(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function createLogEntry(
  source: TraceLogEntry["source"],
  message: string,
  tone: TraceLogEntry["tone"] = "neutral"
): TraceLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: formatClockTimestamp(),
    source,
    message,
    tone,
  };
}

export function createInitialDomainSession(
  domainId: DomainId,
  options?: { freshPriors?: boolean }
): DomainSessionState {
  const ontology = getOntology(domainId);
  const preview = options?.freshPriors ? null : initPreviewBeliefs(ontology);

  return {
    domainId,
    stage: "STRESS_TEST",
    studentReasoning: "",
    activeNodeId: ontology.targetNodeId,
    rootCauseNodeId: null,
    rootMisconceptionId: null,
    tracedPath: preview ? preview.previewTracePath : [ontology.targetNodeId],
    beliefs: preview ? preview.beliefs : initDomainBeliefs(ontology),
    lastClassification: null,
    labInteracted: false,
    transferPassed: false,
    traceLog: [
      createLogEntry(
        "ENG",
        preview
          ? `Pre-seeded ${ontology.id} diagnostic map (${ontology.nodes.length} nodes) — submit reasoning to run live bisection`
          : `Loaded ${ontology.id} ontology (${ontology.nodes.length} nodes, ${ontology.edges.length} prerequisite edges)`,
        "neutral"
      ),
    ],
  };
}

export function createInitialAllSessions(): AllDomainSessions {
  return {
    biology: createInitialDomainSession("biology"),
    cs: createInitialDomainSession("cs"),
  };
}

const SERVER_SNAPSHOT: AllDomainSessions = createInitialAllSessions();

let cachedRaw: string | null | undefined = undefined;
let cachedSessions: AllDomainSessions = SERVER_SNAPSHOT;

export function getServerSessionsSnapshot(): AllDomainSessions {
  return SERVER_SNAPSHOT;
}

export function getSessionsSnapshot(): AllDomainSessions {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSessions;
    cachedRaw = raw;
    if (!raw) {
      cachedSessions = SERVER_SNAPSHOT;
      return cachedSessions;
    }
    const parsedJson: unknown = JSON.parse(raw);
    const validated = PersistedSessionsSchema.safeParse(parsedJson);
    cachedSessions = validated.success ? validated.data : SERVER_SNAPSHOT;
    return cachedSessions;
  } catch {
    return cachedSessions;
  }
}

export function subscribeSessions(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(SESSION_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(SESSION_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function saveAllSessions(sessions: AllDomainSessions): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(sessions);
    cachedRaw = serialized;
    cachedSessions = sessions;
    window.localStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    cachedSessions = sessions;
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}
