import type { DomainOntology } from "@/engine/types";

/**
 * Curated Prerequisite Knowledge Graph — Biology: Enzyme Kinetics & Inhibition.
 * Grounded in undergraduate biochemistry & life-sciences misconception research
 * (linear scaling without active-site saturation, catalyst consumption myths,
 * and reversible vs. permanent inhibition confusion).
 */
export const BIOLOGY_ONTOLOGY: DomainOntology = {
  id: "biology",
  name: "Biology · Enzyme Kinetics & Inhibition",
  shortName: "Biology · Enzymes",
  tagline: "Trace kinetic curve & inhibition errors back to active-site saturation and catalysis fundamentals.",
  targetNodeId: "competitive_inhibition",
  surfaceProblem: {
    badge: "Competitive Inhibition · Vmax Check",
    originalPrompt:
      "When a competitive inhibitor is added to an enzyme reaction and you then flood the beaker with excess substrate, does the maximum reaction velocity (Vmax) stay the same?",
    studentRightAnswer: "Yes — flooding excess substrate restores Vmax to its original value.",
    counterfactualTwist:
      "Now imagine there is NO inhibitor at all, and the enzyme solution is already running near Vmax. If we triple the substrate concentration [S], what happens to the reaction rate — and why?",
    sampleReasoningChips: [
      {
        id: "bio-chip-linear",
        label: "Linear scaling trap",
        text: "The reaction rate keeps climbing linearly because tripling the substrate always causes triple the enzyme-substrate collisions.",
        expectedKind: "misconception",
      },
      {
        id: "bio-chip-consumed",
        label: "Enzymes used up trap",
        text: "The reaction will speed up at first but then stop because most of the enzyme molecules get used up as they turn substrate into product.",
        expectedKind: "misconception",
      },
      {
        id: "bio-chip-mastery",
        label: "Solid saturation model",
        text: "The rate barely changes and plateaus at Vmax because almost every enzyme active site is already occupied, so extra substrate has to wait its turn.",
        expectedKind: "mastery",
      },
    ],
  },
  nodes: [
    {
      id: "competitive_inhibition",
      domainId: "biology",
      title: "Competitive Inhibition",
      shortSubtitle: "Excess [S] outcompetes inhibitor to restore Vmax",
      formalDefinition:
        "A competitive inhibitor binds reversibly to the enzyme's active site, raising apparent Km while leaving Vmax unchanged at saturating substrate concentrations.",
      tier: 0,
      position: { x: 240, y: 0 },
      masteryKeywords: [
        "active site",
        "outcompete",
        "saturat",
        "plateau",
        "occupied",
        "wait",
        "vmax unchanged",
        "ceiling",
      ],
      misconceptions: [
        {
          id: "bio_m_linear_scaling",
          title: "Linear Rate / No Ceiling Myth",
          faultyMentalRule:
            "Assumes reaction velocity scales linearly with substrate concentration forever because more molecules always create more collisions.",
          diagnosticKeywords: [
            "linear",
            "keep climbing",
            "keeps climbing",
            "triple",
            "three times",
            "more collisions",
            "keep increasing",
            "always faster",
            "proportional",
            "no limit",
          ],
          antiKeywords: ["plateau", "saturated", "occupied", "ceiling", "level off"],
          counterfactualHint:
            "More substrate increases collision frequency, yet a finite number of enzyme active sites cannot process infinite substrate at once.",
          impliedUpstreamNodeId: "active_site_saturation",
        },
        {
          id: "bio_m_permanent_block",
          title: "Permanent Inhibitor Destruction Myth",
          faultyMentalRule:
            "Assumes inhibitors permanently destroy or denature the enzyme so adding substrate can never restore activity.",
          diagnosticKeywords: [
            "permanent",
            "destroy",
            "denature",
            "ruin",
            "irreversible",
            "never recover",
            "kill the enzyme",
          ],
          counterfactualHint:
            "Competitive inhibitors bind via weak non-covalent interactions and continually bind and unbind.",
          impliedUpstreamNodeId: "reversible_binding",
        },
        {
          id: "bio_m_enzyme_consumed",
          title: "Catalyst Consumption Myth",
          faultyMentalRule:
            "Believes enzyme molecules are used up or converted into product as the reaction progresses.",
          diagnosticKeywords: [
            "used up",
            "consumed",
            "runs out of enzyme",
            "run out of enzyme",
            "turned into product",
            "depleted",
            "spent",
          ],
          counterfactualHint:
            "Enzymes are catalysts: after releasing product, the enzyme molecule emerges unchanged and immediately binds a new substrate.",
          impliedUpstreamNodeId: "catalyst_conservation",
        },
      ],
      upstreamProbe: {
        prompt:
          "If you double the concentration of a competitive inhibitor while keeping substrate very low, what shifts on the kinetics curve?",
        options: [
          {
            id: "ci-opt-1",
            label: "Apparent Km increases (more [S] needed for half-Vmax), while Vmax stays reachable at very high [S].",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Exactly — reversible active-site competition is overcome once substrate outnumbers the inhibitor.",
          },
          {
            id: "ci-opt-2",
            label: "Vmax permanently drops because the inhibited enzymes are destroyed.",
            indicatesMastery: false,
            misconceptionId: "bio_m_permanent_block",
            feedback: "That treats competitive inhibition as irreversible destruction rather than reversible competition.",
          },
          {
            id: "ci-opt-3",
            label: "Reaction speed keeps growing endlessly with [S] regardless of inhibitor.",
            indicatesMastery: false,
            misconceptionId: "bio_m_linear_scaling",
            feedback: "Even without any inhibitor, enzyme velocity hits a hard ceiling once active sites saturate.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "A clinician gives ethanol (high substrate affinity) to treat methanol poisoning at alcohol dehydrogenase. Why does flooding ethanol protect the patient?",
        options: [
          {
            id: "ci-tr-1",
            label: "High ethanol concentration outcompetes methanol for the enzyme's active sites, preventing toxic metabolism.",
            isCorrect: true,
            explanation: "Competitive active-site occupancy depends on the relative concentration of competing molecules.",
          },
          {
            id: "ci-tr-2",
            label: "Ethanol permanently destroys alcohol dehydrogenase so methanol can never bind again.",
            isCorrect: false,
            explanation: "Both ethanol and methanol bind reversibly; the enzyme itself is not destroyed.",
          },
        ],
      },
      microLabId: "enzyme_kinetics",
    },
    {
      id: "michaelis_menten_curve",
      domainId: "biology",
      title: "Michaelis-Menten Curve",
      shortSubtitle: "Hyperbolic rate plateau defining Vmax and Km",
      formalDefinition:
        "Reaction velocity V0 = (Vmax · [S]) / (Km + [S]) rises steeply at low [S] (first-order) and asymptotically flattens toward Vmax at high [S] (zero-order).",
      tier: 1,
      position: { x: 60, y: 155 },
      masteryKeywords: ["hyperbolic", "asymptote", "plateau", "zero order", "vmax", "half vmax", "saturate"],
      misconceptions: [
        {
          id: "bio_m_mm_linear",
          title: "Unbounded Linear Curve Expectation",
          faultyMentalRule:
            "Expects V0 vs. [S] to remain a straight upward diagonal line even at high substrate concentrations.",
          diagnosticKeywords: [
            "straight line",
            "linear",
            "keeps rising",
            "proportional",
            "never stops",
            "double substrate double rate",
            "triple",
          ],
          antiKeywords: ["hyperbola", "curve flattens", "plateau", "asymptote"],
          counterfactualHint:
            "The slope flattens toward zero once substrate concentration exceeds Km by an order of magnitude.",
          impliedUpstreamNodeId: "active_site_saturation",
        },
        {
          id: "bio_m_km_is_rate",
          title: "Km Confused With Velocity",
          faultyMentalRule:
            "Treats Km as half the maximum reaction speed rather than the substrate concentration [S] needed to reach half Vmax.",
          diagnosticKeywords: ["km is half", "km is the speed", "km is velocity", "km is rate"],
          counterfactualHint:
            "Km lives on the horizontal [S] axis (mM), measuring how much substrate is needed to occupy half of the active sites.",
        },
      ],
      upstreamProbe: {
        prompt:
          "On a Michaelis-Menten plot (Velocity on y-axis, [S] on x-axis), why does the curve bend horizontally at high [S] instead of climbing at a 45° angle?",
        options: [
          {
            id: "mm-opt-1",
            label: "Because velocity becomes limited by the finite pool of enzyme active sites (zero-order plateau).",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Spot on — the hyperbolic plateau directly reflects active-site saturation.",
          },
          {
            id: "mm-opt-2",
            label: "It doesn't actually flatten — doubling [S] at high concentration still doubles velocity.",
            indicatesMastery: false,
            misconceptionId: "bio_m_mm_linear",
            feedback: "This points upstream to a missing mental model of Active-Site Saturation.",
          },
          {
            id: "mm-opt-3",
            label: "Because Km equals the maximum reaction speed and caps the y-axis.",
            indicatesMastery: false,
            misconceptionId: "bio_m_km_is_rate",
            feedback: "Km is a substrate concentration on the x-axis (at 1/2 Vmax), not a velocity ceiling.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "Enzyme A has Km = 2 mM and Enzyme B has Km = 40 mM (same Vmax). At a low substrate concentration of [S] = 2 mM, which enzyme runs closer to its Vmax?",
        options: [
          {
            id: "mm-tr-1",
            label: "Enzyme A — at [S] = 2 mM it is already at 50% of Vmax, whereas Enzyme B is far below half-max.",
            isCorrect: true,
            explanation: "Lower Km means higher apparent affinity, reaching half-maximal velocity at much lower [S].",
          },
          {
            id: "mm-tr-2",
            label: "Enzyme B — because a larger Km value means a faster maximum rate.",
            isCorrect: false,
            explanation: "Km is the substrate concentration for half-Vmax, not the speed itself.",
          },
        ],
      },
      microLabId: "enzyme_kinetics",
    },
    {
      id: "reversible_binding",
      domainId: "biology",
      title: "Reversible Binding",
      shortSubtitle: "Dynamic E + S ⇌ ES equilibrium at active site",
      formalDefinition:
        "Substrates and competitive inhibitors associate and dissociate continuously via non-covalent bonds, so occupancy depends on relative concentrations and affinity.",
      tier: 1,
      position: { x: 420, y: 155 },
      masteryKeywords: ["reversible", "equilibrium", "unbind", "dissociate", "non-covalent", "dynamic"],
      misconceptions: [
        {
          id: "bio_m_binding_permanent",
          title: "Permanent Lock-In Myth",
          faultyMentalRule:
            "Assumes once an inhibitor enters an active site it stays glued there permanently.",
          diagnosticKeywords: ["stuck forever", "permanent", "never leaves", "covalent", "glued", "irreversible"],
          counterfactualHint:
            "Reversible inhibitors constantly pop on and off; excess substrate simply wins the race whenever the pocket opens.",
        },
        {
          id: "bio_m_binding_allosteric_mix",
          title: "Site-Location Confusion",
          faultyMentalRule:
            "Fails to distinguish binding directly inside the active site vs. binding a separate allosteric regulatory site.",
          diagnosticKeywords: ["changes shape", "different site", "allosteric", "cannot outcompete"],
          counterfactualHint:
            "Competitive inhibitors share the exact active-site pocket with substrate; non-competitive inhibitors bind elsewhere.",
          impliedUpstreamNodeId: "allosteric_modulation",
        },
      ],
      upstreamProbe: {
        prompt:
          "If a competitive inhibitor is already sitting in an enzyme's active site, how can adding 1,000× more substrate restore the reaction rate?",
        options: [
          {
            id: "rb-opt-1",
            label: "The inhibitor continuously unbinds, and abundant substrate statistically wins the empty pocket next.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Exactly — dynamic binding equilibrium lets high [S] shift occupancy back to ES complexes.",
          },
          {
            id: "rb-opt-2",
            label: "It can't — once the inhibitor binds the pocket, that enzyme is permanently disabled.",
            indicatesMastery: false,
            misconceptionId: "bio_m_binding_permanent",
            feedback: "Competitive inhibition is reversible; molecules bind and dissociate thousands of times per second.",
          },
          {
            id: "rb-opt-3",
            label: "The inhibitor is actually at an allosteric site changing the enzyme's shape.",
            indicatesMastery: false,
            misconceptionId: "bio_m_binding_allosteric_mix",
            feedback: "That describes non-competitive/allosteric modulation rather than competitive active-site binding.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "Why does dialysis (washing away free small molecules in solution) restore full activity to a competitively inhibited enzyme sample?",
        options: [
          {
            id: "rb-tr-1",
            label: "As inhibitor dissociates into solution and washes away, the active sites return to full availability.",
            isCorrect: true,
            explanation: "Because binding is reversible, removing free inhibitor shifts equilibrium away from EI complexes.",
          },
          {
            id: "rb-tr-2",
            label: "Dialysis synthesizes brand-new enzyme proteins to replace the broken ones.",
            isCorrect: false,
            explanation: "Dialysis only removes small unbound solutes; the original enzymes simply release the reversible inhibitor.",
          },
        ],
      },
      microLabId: "enzyme_kinetics",
    },
    {
      id: "active_site_saturation",
      domainId: "biology",
      title: "Active-Site Saturation",
      shortSubtitle: "Finite enzyme pockets cap maximum throughput",
      formalDefinition:
        "Each enzyme molecule catalyzes one substrate turnover at a time. When virtually all enzyme active sites are bound in ES complexes, adding more substrate cannot increase velocity.",
      tier: 2,
      position: { x: 60, y: 310 },
      masteryKeywords: ["finite", "occupied", "busy", "wait", "all active sites", "full capacity", "queue", "saturated"],
      misconceptions: [
        {
          id: "bio_m_sat_multi_bind",
          title: "Simultaneous Multi-Substrate Processing Myth",
          faultyMentalRule:
            "Assumes a single active site can process multiple extra substrates simultaneously whenever [S] increases.",
          diagnosticKeywords: [
            "two reactions at once",
            "multiple substrates at once",
            "simultaneous",
            "more collisions",
            "faster turnover",
            "linear",
            "always faster",
          ],
          counterfactualHint:
            "One active site holds one substrate per catalytic cycle—extra substrate molecules must queue in solution.",
        },
        {
          id: "bio_m_sat_crowding_destroys",
          title: "Substrate Crowding Destroys Enzyme Myth",
          faultyMentalRule:
            "Believes excess substrate breaks or kills the enzyme rather than simply waiting for a free active site.",
          diagnosticKeywords: ["destroys the enzyme", "breaks the enzyme", "clogs permanently", "stops reaction"],
          counterfactualHint:
            "At saturation, enzymes are working at their absolute maximum pace (Vmax), not broken or halted.",
        },
      ],
      upstreamProbe: {
        prompt:
          "Suppose a test tube contains exactly 10 enzyme molecules and 10,000 substrate molecules. At the instant all 10 active sites are occupied, what happens to the 11th substrate molecule?",
        options: [
          {
            id: "sat-opt-1",
            label: "It waits in solution until one of the 10 enzymes releases product and frees its active site.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Exactly right — that waiting queue is the physical reason Vmax plateaus.",
          },
          {
            id: "sat-opt-2",
            label: "It binds to an already-busy enzyme so two catalytic cycles run simultaneously at higher speed.",
            indicatesMastery: false,
            misconceptionId: "bio_m_sat_multi_bind",
            feedback: "Root cause confirmed: treating active sites as having unlimited concurrent capacity creates the linear-rate myth.",
          },
          {
            id: "sat-opt-3",
            label: "It destroys the enzyme molecule, causing the reaction rate to collapse to zero.",
            indicatesMastery: false,
            misconceptionId: "bio_m_sat_crowding_destroys",
            feedback: "Saturation means enzymes are running at peak throughput (Vmax), not damaged.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "A factory has 5 identical assembly machines (enzymes) running non-stop at top speed. Tripling the pile of raw parts (substrate) waiting at the door will:",
        options: [
          {
            id: "sat-tr-1",
            label: "Leave maximum hourly output unchanged because all 5 machines are already saturated.",
            isCorrect: true,
            explanation: "Just like saturated enzymes at Vmax, only adding more machines (more [E]) raises peak throughput.",
          },
          {
            id: "sat-tr-2",
            label: "Triple hourly output immediately because three times as many parts are available.",
            isCorrect: false,
            explanation: "Extra parts must wait until a machine finishes its current cycle.",
          },
        ],
      },
      microLabId: "enzyme_kinetics",
    },
    {
      id: "allosteric_modulation",
      domainId: "biology",
      title: "Allosteric Modulation",
      shortSubtitle: "Non-competitive binding lowers effective Vmax",
      formalDefinition:
        "A pure non-competitive inhibitor binds an allosteric site distinct from the active site, reducing the fraction of catalytically functional enzymes and lowering Vmax even at saturating [S].",
      tier: 2,
      position: { x: 420, y: 310 },
      masteryKeywords: ["allosteric", "different site", "lowers vmax", "cannot outcompete", "conformational"],
      misconceptions: [
        {
          id: "bio_m_allo_overcome",
          title: "Excess Substrate Overcomes All Inhibitors Myth",
          faultyMentalRule:
            "Assumes flooding substrate restores Vmax for every inhibitor type, including non-competitive inhibitors.",
          diagnosticKeywords: ["flood substrate", "excess substrate fixes", "same vmax", "outcompete non-competitive"],
          counterfactualHint:
            "Because a non-competitive inhibitor binds a separate site, substrate cannot push it out—effectively removing enzymes from the active pool.",
        },
      ],
      upstreamProbe: {
        prompt:
          "Why can't flooding 100× substrate restore Vmax when a pure non-competitive inhibitor is present?",
        options: [
          {
            id: "allo-opt-1",
            label: "The inhibitor binds a separate allosteric site, so substrate cannot outcompete it and fewer active enzymes remain.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Right — fewer functional machines means a permanently lower Vmax ceiling while inhibitor is bound.",
          },
          {
            id: "allo-opt-2",
            label: "Actually, flooding enough substrate always restores Vmax for any inhibitor.",
            indicatesMastery: false,
            misconceptionId: "bio_m_allo_overcome",
            feedback: "Only competitive inhibitors compete for the same pocket; allosteric inhibitors lower effective enzyme count.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "If a non-competitive inhibitor disables 40% of enzyme molecules via an allosteric pocket, how does the kinetics curve change?",
        options: [
          {
            id: "allo-tr-1",
            label: "Vmax drops to 60% of normal while Km remains unchanged.",
            isCorrect: true,
            explanation: "The remaining 60% of enzymes keep their normal affinity (Km), but total peak capacity (Vmax) drops proportionally.",
          },
          {
            id: "allo-tr-2",
            label: "Vmax stays at 100% once substrate concentration is high enough.",
            isCorrect: false,
            explanation: "Substrate does not compete for the allosteric site, so Vmax cannot recover to 100%.",
          },
        ],
      },
      microLabId: "enzyme_kinetics",
    },
    {
      id: "catalyst_conservation",
      domainId: "biology",
      title: "Catalyst Conservation",
      shortSubtitle: "Enzymes are reused cyclically, never consumed",
      formalDefinition:
        "Enzymes accelerate reactions by lowering activation energy and are regenerated intact after each turnover, allowing a tiny enzyme concentration to process huge substrate pools.",
      tier: 3,
      position: { x: 240, y: 465 },
      masteryKeywords: ["reused", "unchanged", "not consumed", "regenerated", "catalyst", "activation energy"],
      misconceptions: [
        {
          id: "bio_m_cat_consumed",
          title: "Enzymes Are Reactants Used Up Myth",
          faultyMentalRule:
            "Treats enzymes like stoichiometric reactants that are permanently consumed one-for-one with substrate.",
          diagnosticKeywords: ["used up", "consumed", "one-to-one", "reactant", "destroyed after", "depleted"],
          counterfactualHint:
            "One catalase molecule converts millions of hydrogen peroxide molecules per second without being consumed.",
        },
      ],
      upstreamProbe: {
        prompt:
          "After a single enzyme molecule converts one substrate molecule into product and releases it, what happens to that enzyme molecule?",
        options: [
          {
            id: "cat-opt-1",
            label: "It remains chemically unchanged and immediately binds another substrate molecule.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Correct — catalytic reuse is why tiny enzyme amounts sustain Vmax over time.",
          },
          {
            id: "cat-opt-2",
            label: "It is consumed into the product, so the tube gradually loses enzymes.",
            indicatesMastery: false,
            misconceptionId: "bio_m_cat_consumed",
            feedback: "Root cause isolated: enzymes are catalysts (reused), not reactants (consumed).",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "A solution starts with 1 nanomole of enzyme and 1,000 nanomoles of substrate. After all substrate is converted to product, how much enzyme remains?",
        options: [
          {
            id: "cat-tr-1",
            label: "1 nanomole — the enzyme molecules are regenerated unchanged after every turnover.",
            isCorrect: true,
            explanation: "Catalysts are neither consumed nor permanently altered by the overall reaction.",
          },
          {
            id: "cat-tr-2",
            label: "0 nanomoles — all 1 nanomole was used up forming the first nanomole of product.",
            isCorrect: false,
            explanation: "If enzymes were consumed 1:1, they would be reactants rather than catalysts.",
          },
        ],
      },
      microLabId: "enzyme_kinetics",
    },
  ],
  edges: [
    {
      id: "e-bio-ci-mm",
      source: "competitive_inhibition",
      target: "michaelis_menten_curve",
      relationship: "requires",
    },
    {
      id: "e-bio-ci-rb",
      source: "competitive_inhibition",
      target: "reversible_binding",
      relationship: "requires",
    },
    {
      id: "e-bio-mm-sat",
      source: "michaelis_menten_curve",
      target: "active_site_saturation",
      relationship: "requires",
    },
    {
      id: "e-bio-rb-sat",
      source: "reversible_binding",
      target: "active_site_saturation",
      relationship: "requires",
    },
    {
      id: "e-bio-rb-allo",
      source: "reversible_binding",
      target: "allosteric_modulation",
      relationship: "contrasts_with",
    },
    {
      id: "e-bio-sat-cat",
      source: "active_site_saturation",
      target: "catalyst_conservation",
      relationship: "requires",
    },
    {
      id: "e-bio-allo-cat",
      source: "allosteric_modulation",
      target: "catalyst_conservation",
      relationship: "requires",
    },
  ],
};
