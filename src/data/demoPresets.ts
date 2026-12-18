import type { DemoPreset, DomainId } from "@/engine/types";

/**
 * Curated 1-click scenarios for the Guided Judge Strip.
 * Every scenario illustrates a realistic "right final answer, broken upstream mental model" trace.
 */
export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "preset-bio-saturation",
    domainId: "biology",
    shortLabel: "Right Answer, Broken Intuition: Active-Site Saturation",
    highlightBadge: "2 hops upstream",
    description:
      "Student got Vmax right on competitive inhibition, but assumes reaction speed scales linearly forever with [S].",
    studentReasoningText:
      "The reaction rate keeps climbing linearly because tripling the substrate always causes triple the enzyme-substrate collisions.",
    expectedRootNodeId: "active_site_saturation",
    expectedMisconceptionId: "bio_m_linear_scaling",
  },
  {
    id: "preset-bio-catalyst",
    domainId: "biology",
    shortLabel: "Catalyst Consumption Myth: Enzymes Get Used Up",
    highlightBadge: "3 hops upstream",
    description:
      "Student got Vmax right, but believes enzymes are stoichiometric reactants consumed as product forms.",
    studentReasoningText:
      "The reaction slows down and stops after adding more substrate because the enzyme molecules get used up and consumed as they make product.",
    expectedRootNodeId: "catalyst_conservation",
    expectedMisconceptionId: "bio_m_enzyme_consumed",
  },
  {
    id: "preset-cs-stack-scope",
    domainId: "cs",
    shortLabel: "Right Output (6), Shared-Variable Stack Myth",
    highlightBadge: "2 hops upstream",
    description:
      "Student computed factorial(3) = 6 correctly, but believes `n` is overwritten in place like a single-variable loop.",
    studentReasoningText:
      "The variable n is updated in place from 3 to 2 to 1 like a while loop, and once it hits 1 the function automatically remembers the previous numbers.",
    expectedRootNodeId: "per_frame_stack_scope",
    expectedMisconceptionId: "cs_m_loop_overwrite",
  },
  {
    id: "preset-cs-base-exit",
    domainId: "cs",
    shortLabel: "Base-Case Global Exit Blind Spot",
    highlightBadge: "1 hop upstream",
    description:
      "Student got factorial(3) = 6 right, but thinks `return 1` in the base case aborts all outer frames immediately.",
    studentReasoningText:
      "When n hits 1, the base case return 1 terminates the whole recursion immediately and jumps straight out with the final answer.",
    expectedRootNodeId: "base_case_winding",
    expectedMisconceptionId: "cs_m_base_exits_all",
  },
];

export function getPresetsForDomain(domainId: DomainId): DemoPreset[] {
  return DEMO_PRESETS.filter((preset) => preset.domainId === domainId);
}
