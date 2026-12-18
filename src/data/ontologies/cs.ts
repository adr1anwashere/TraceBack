import type { DomainOntology } from "@/engine/types";

/**
 * Curated Prerequisite Knowledge Graph — Computer Science: Recursion & Call Stacks.
 * Grounded in CS education research on recursion mental models (Kahney's loop model,
 * shared-variable overwrite bugs, base-case immediate-exit myths, and call-stack framing).
 */
export const CS_ONTOLOGY: DomainOntology = {
  id: "cs",
  name: "CS · Recursion & Call Stacks",
  shortName: "CS · Recursion",
  tagline: "Trace recursive evaluation bugs back to per-frame stack scope, unwinding, and invocation mechanics.",
  targetNodeId: "recursive_tracing",
  surfaceProblem: {
    badge: "Recursive Evaluation · factorial(3)",
    originalPrompt:
      "Given `function factorial(n) { if (n <= 1) return 1; return n * factorial(n - 1); }`, what does `factorial(3)` return?",
    studentRightAnswer: "6 (because 3 * 2 * 1 = 6).",
    counterfactualTwist:
      "When `factorial(3)` calls `factorial(2)`, what happens to the variable `n` holding 3 — and how does the program still know to multiply by 3 after `factorial(1)` finishes?",
    sampleReasoningChips: [
      {
        id: "cs-chip-shared",
        label: "Shared variable overwrite trap",
        text: "The variable n gets updated in place from 3 to 2 to 1 like a loop, and once it hits 1 it automatically multiplies all the previous values.",
        expectedKind: "misconception",
      },
      {
        id: "cs-chip-base-exit",
        label: "Base case exits everything trap",
        text: "When n reaches 1, the base case return 1 immediately terminates the whole recursion and sends the final answer straight out.",
        expectedKind: "misconception",
      },
      {
        id: "cs-chip-mastery",
        label: "Solid stack-frame model",
        text: "Each recursive call pushes its own separate stack frame with an isolated local copy of n, pausing until the inner call returns its value to multiply.",
        expectedKind: "mastery",
      },
    ],
  },
  nodes: [
    {
      id: "recursive_tracing",
      domainId: "cs",
      title: "Recursive Tracing",
      shortSubtitle: "Winding down to base case & unwinding return values",
      formalDefinition:
        "Accurate recursive execution requires tracking both the descent (pushing suspended calls) and the unwinding phase (combining returned values with each frame's local state).",
      tier: 0,
      position: { x: 240, y: 0 },
      masteryKeywords: [
        "stack frame",
        "separate",
        "isolated",
        "local copy",
        "unwind",
        "pause",
        "own copy of n",
        "activation record",
      ],
      misconceptions: [
        {
          id: "cs_m_loop_overwrite",
          title: "Loop / Shared-Variable Overwrite Myth",
          faultyMentalRule:
            "Treats recursion like a `while` loop that mutates a single shared variable `n` in place instead of creating separate call-stack frames.",
          diagnosticKeywords: [
            "in place",
            "overwritten",
            "updated from 3 to 2",
            "like a loop",
            "while loop",
            "same variable",
            "single variable",
            "counts down",
            "remembers automatically",
          ],
          antiKeywords: ["stack frame", "separate copy", "isolated", "own copy"],
          counterfactualHint:
            "If `n` were a single overwritten variable, every suspended call would see `n = 1` when unwinding and compute `1 * 1 * 1 = 1`.",
          impliedUpstreamNodeId: "per_frame_stack_scope",
        },
        {
          id: "cs_m_base_exits_all",
          title: "Base Case Terminates Everything Myth",
          faultyMentalRule:
            "Believes hitting `return 1` in the base case immediately aborts all outer calls and returns directly to the top-level caller.",
          diagnosticKeywords: [
            "terminates the whole",
            "exits everything",
            "straight out",
            "skips the rest",
            "returns final answer immediately",
            "aborts",
            "jumps straight back",
          ],
          counterfactualHint:
            "`return 1` only returns from `factorial(1)` to its immediate caller `factorial(2)` — outer frames still have pending multiplications to finish.",
          impliedUpstreamNodeId: "base_case_winding",
        },
        {
          id: "cs_m_return_ignored",
          title: "Lost Return Value Myth",
          faultyMentalRule:
            "Assumes calling `factorial(n - 1)` automatically accumulates a result without explicitly capturing or returning its return value.",
          diagnosticKeywords: [
            "no need to return",
            "automatically accumulates",
            "prints the answer",
            "just calls itself",
          ],
          counterfactualHint:
            "A recursive call produces a value at the call site; if the caller doesn't combine and `return` it, the work is discarded.",
          impliedUpstreamNodeId: "return_value_passing",
        },
      ],
      upstreamProbe: {
        prompt:
          "Look at `function f(n) { if (n <= 1) return 1; f(n - 1); return n; }`. What does `f(3)` return?",
        options: [
          {
            id: "rt-opt-1",
            label: "3 — because the inner call's return value was ignored and Frame #1 still holds its own n = 3.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Sharp! You tracked both isolated frame scope and unused return values cleanly.",
          },
          {
            id: "rt-opt-2",
            label: "1 — because f(1) overwrote n to 1 and exited the whole recursion.",
            indicatesMastery: false,
            misconceptionId: "cs_m_loop_overwrite",
            feedback: "That reflects the shared-variable / loop mental model of recursion.",
          },
          {
            id: "rt-opt-3",
            label: "6 — because recursive calls automatically multiply together.",
            indicatesMastery: false,
            misconceptionId: "cs_m_return_ignored",
            feedback: "Nothing is multiplied unless the returned value is explicitly captured and returned.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "In `function countdown(n) { if (n === 0) return; countdown(n - 1); console.log(n); }`, what does `countdown(3)` print?",
        options: [
          {
            id: "rt-tr-1",
            label: "1, 2, 3 — printing happens during unwinding, and each stack frame preserved its own local n.",
            isCorrect: true,
            explanation: "Because `console.log(n)` runs after the recursive call returns, frames print in LIFO order: 1, then 2, then 3.",
          },
          {
            id: "rt-tr-2",
            label: "3, 2, 1 — or nothing after n reaches 0 because return stops everything.",
            isCorrect: false,
            explanation: "The base-case `return` only exits `countdown(0)`, allowing `countdown(1)`, `(2)`, and `(3)` to resume and print.",
          },
        ],
      },
      microLabId: "call_stack",
    },
    {
      id: "base_case_winding",
      domainId: "cs",
      title: "Base Case & Unwinding",
      shortSubtitle: "Stops descent and hands control back one frame at a time",
      formalDefinition:
        "The base case returns a concrete value to its immediate caller, halting recursive descent and initiating frame-by-frame stack unwinding.",
      tier: 1,
      position: { x: 60, y: 155 },
      masteryKeywords: ["immediate caller", "unwind", "one frame", "resumes", "stops descent", "pending work"],
      misconceptions: [
        {
          id: "cs_m_base_abort",
          title: "Base Case Global Exit Myth",
          faultyMentalRule:
            "Assumes `return` in the base case exits the entire call chain at once, skipping any lines written after the recursive call.",
          diagnosticKeywords: ["exits entire", "skips lines after", "stops the whole program", "global exit", "terminates all"],
          counterfactualHint:
            "Every `return` statement pops exactly ONE stack frame—resuming the caller right where it paused.",
          impliedUpstreamNodeId: "function_invocation",
        },
        {
          id: "cs_m_no_unwinding",
          title: "Missing Unwinding Phase Myth",
          faultyMentalRule:
            "Thinks all computation finishes on the way down to the base case, ignoring deferred operations waiting on the stack.",
          diagnosticKeywords: ["computed on the way down", "already multiplied", "nothing left after base"],
          counterfactualHint:
            "In `n * factorial(n - 1)`, the multiplication cannot happen until the recursive call finishes and returns.",
          impliedUpstreamNodeId: "per_frame_stack_scope",
        },
      ],
      upstreamProbe: {
        prompt:
          "When `factorial(1)` executes `return 1`, where does execution jump next?",
        options: [
          {
            id: "bc-opt-1",
            label: "Back into `factorial(2)` right at the paused expression `2 * [returned 1]`.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Exactly — `return` pops only the top frame and resumes its immediate caller.",
          },
          {
            id: "bc-opt-2",
            label: "Straight out to the main program, skipping `factorial(2)` and `factorial(3)`.",
            indicatesMastery: false,
            misconceptionId: "cs_m_base_abort",
            feedback: "A `return` only exits its own frame, never the whole stack.",
          },
          {
            id: "bc-opt-3",
            label: "Nowhere else — the multiplication already happened before `factorial(1)` was called.",
            indicatesMastery: false,
            misconceptionId: "cs_m_no_unwinding",
            feedback: "Multiplication waits for the operand from `factorial(n - 1)` during the unwinding phase.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "If you place `console.log('done', n)` on the line right after a recursive call (before `return`), how many times does it run for `n = 3` (base case `n === 0`)?",
        options: [
          {
            id: "bc-tr-1",
            label: "3 times — once for each non-base frame as the stack unwinds (n = 1, 2, 3).",
            isCorrect: true,
            explanation: "Each suspended frame resumes after its callee returns and executes the remaining lines.",
          },
          {
            id: "bc-tr-2",
            label: "0 times — the base case return exits before any frame can reach that line.",
            isCorrect: false,
            explanation: "The base case only exits frame n = 0; frames 1, 2, and 3 still execute their remaining statements.",
          },
        ],
      },
      microLabId: "call_stack",
    },
    {
      id: "return_value_passing",
      domainId: "cs",
      title: "Return Value Passing",
      shortSubtitle: "Returned value replaces the suspended call expression",
      formalDefinition:
        "When a callee executes `return expr`, the evaluated value substitutes for the call expression inside the paused caller frame.",
      tier: 1,
      position: { x: 420, y: 155 },
      masteryKeywords: ["substitutes", "replaces call", "passed back", "captured", "caller receives"],
      misconceptions: [
        {
          id: "cs_m_print_equals_return",
          title: "Print vs. Return Confusion",
          faultyMentalRule:
            "Assumes logging/printing a value inside a recursive call hands it back to the caller.",
          diagnosticKeywords: ["console.log returns", "print gives value", "prints to caller"],
          counterfactualHint:
            "`console.log` writes text to the screen and returns `undefined`; callers only receive values sent via `return`.",
        },
        {
          id: "cs_m_magic_accumulator",
          title: "Implicit Return Propagation Myth",
          faultyMentalRule:
            "Assumes writing `factorial(n - 1)` without `return` still sends the result back up the call stack.",
          diagnosticKeywords: ["implicit return", "propagates automatically", "don't need return"],
          counterfactualHint:
            "Without `return` in front of the recursive expression, JavaScript functions return `undefined` to their caller.",
        },
      ],
      upstreamProbe: {
        prompt:
          "In `return n * factorial(n - 1)`, what happens if a student forgets the `return` keyword on that line?",
        options: [
          {
            id: "rv-opt-1",
            label: "The caller receives `undefined`, turning `n * undefined` into `NaN`.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Exactly — each caller relies on its callee explicitly returning a numeric result.",
          },
          {
            id: "rv-opt-2",
            label: "It still returns 6 because `factorial(1)` returned 1 and values pass upward automatically.",
            indicatesMastery: false,
            misconceptionId: "cs_m_magic_accumulator",
            feedback: "Return values only travel one frame up per `return` statement; omitting it drops the value.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "In `sum(n) = n === 0 ? 0 : n + sum(n - 1)`, what exact value replaces `sum(1)` inside `sum(2)`?",
        options: [
          {
            id: "rv-tr-1",
            label: "1 — allowing `sum(2)` to evaluate `2 + 1` and return `3`.",
            isCorrect: true,
            explanation: "Each call expression evaluates to whatever its immediate callee returned.",
          },
          {
            id: "rv-tr-2",
            label: "0 — because the base case returned 0.",
            isCorrect: false,
            explanation: "`sum(0)` returned 0 to `sum(1)`, which added `1 + 0` and returned `1` to `sum(2)`.",
          },
        ],
      },
      microLabId: "call_stack",
    },
    {
      id: "per_frame_stack_scope",
      domainId: "cs",
      title: "Per-Frame Stack Scope",
      shortSubtitle: "Each invocation allocates isolated local variables",
      formalDefinition:
        "Every function call pushes a brand-new activation record (stack frame) onto the call stack, giving that call its own private parameter and local variable bindings.",
      tier: 2,
      position: { x: 60, y: 310 },
      masteryKeywords: ["activation record", "isolated", "separate frame", "private copy", "own local", "each call"],
      misconceptions: [
        {
          id: "cs_m_shared_n",
          title: "Single Shared Parameter `n` Myth",
          faultyMentalRule:
            "Believes all active recursive calls read and write the exact same memory slot for parameter `n`.",
          diagnosticKeywords: [
            "same n",
            "shared variable",
            "overwritten",
            "global n",
            "replaces 3 with 2",
            "still multiply by 3",
            "in place",
          ],
          counterfactualHint:
            "Open the Call-Stack micro-lab to compare isolated frames (`3 * 2 * 1 = 6`) against a single shared variable (`1 * 1 * 1 = 1`).",
        },
        {
          id: "cs_m_syntax_error_rebind",
          title: "Duplicate Variable Name Error Myth",
          faultyMentalRule:
            "Thinks calling the same function recursively causes a variable naming collision or syntax error because `n` is declared again.",
          diagnosticKeywords: ["syntax error", "already declared", "collision", "duplicate variable"],
          counterfactualHint:
            "Each stack frame is a separate scope box in memory, so three frames can safely hold three different `n` values simultaneously.",
        },
      ],
      upstreamProbe: {
        prompt:
          "If `n` really were a single shared variable overwritten from `3 → 2 → 1` during `factorial(3)`, what would `n * result` compute as the calls unwound?",
        options: [
          {
            id: "pf-opt-1",
            label: "It would multiply by 1 every time (1 * 1 * 1 = 1) — proving each frame MUST store its own private copy of `n`!",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Aha! That contradiction proves why isolated stack frames are essential.",
          },
          {
            id: "pf-opt-2",
            label: "It would still multiply by 3 because the first call originally wrote n = 3.",
            indicatesMastery: false,
            misconceptionId: "cs_m_shared_n",
            feedback: "Root cause isolated: if a variable is overwritten in place, the old value 3 is gone forever unless isolated in a stack frame.",
          },
          {
            id: "pf-opt-3",
            label: "It would throw a syntax error because `n` cannot exist twice.",
            indicatesMastery: false,
            misconceptionId: "cs_m_syntax_error_rebind",
            feedback: "Each function invocation allocates its own scope frame, so multiple `n` bindings coexist cleanly.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "Inside `countdown(3)` (which logs `n` AFTER calling `countdown(n - 1)`), why does the output read `1, 2, 3` instead of `1, 1, 1`?",
        options: [
          {
            id: "pf-tr-1",
            label: "Because each suspended stack frame preserved its own isolated local copy of `n` (1, 2, and 3).",
            isCorrect: true,
            explanation: "Per-frame lexical scope ensures inner calls never overwrite a caller's local parameters.",
          },
          {
            id: "pf-tr-2",
            label: "Because returning from a function automatically adds +1 back to `n`.",
            isCorrect: false,
            explanation: "Nothing increments `n`; each frame simply reads its untouched local parameter.",
          },
        ],
      },
      microLabId: "call_stack",
    },
    {
      id: "stack_overflow_bounds",
      domainId: "cs",
      title: "Stack Depth & Progress",
      shortSubtitle: "Calls must converge toward base case within finite memory",
      formalDefinition:
        "Because each active call consumes a real stack frame in finite memory, recursive arguments must strictly progress toward a reachable base case or trigger a Stack Overflow.",
      tier: 2,
      position: { x: 420, y: 310 },
      masteryKeywords: ["stack overflow", "finite memory", "converge", "progress", "reachable base case"],
      misconceptions: [
        {
          id: "cs_m_zero_memory_recursion",
          title: "Zero-Memory Infinite Loop Myth",
          faultyMentalRule:
            "Assumes missing a base case just runs forever silently like `while(true)` without consuming memory.",
          diagnosticKeywords: ["runs forever", "no memory", "just an infinite loop", "never crashes"],
          counterfactualHint:
            "Unlike a `while` loop, every unreturned recursive call allocates a new stack frame until call-stack memory runs out.",
        },
      ],
      upstreamProbe: {
        prompt:
          "What happens if you call `factorial(-1)` when the base case is written `if (n === 1) return 1;` instead of `if (n <= 1)`?",
        options: [
          {
            id: "so-opt-1",
            label: "Stack Overflow — calls descend (-1, -2, -3...) allocating frames until call-stack memory is exhausted.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Exactly — each unreturned frame consumes real stack space.",
          },
          {
            id: "so-opt-2",
            label: "It runs silently forever using constant memory, identical to `while (true) {}`.",
            indicatesMastery: false,
            misconceptionId: "cs_m_zero_memory_recursion",
            feedback: "Every active recursive call pushes a frame onto the stack, causing a Stack Overflow crash.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "Why does `factorial(100000)` crash with `Maximum call stack size exceeded` in JavaScript whereas a `for` loop up to 100,000 succeeds?",
        options: [
          {
            id: "so-tr-1",
            label: "The recursive version holds 100,000 suspended stack frames in memory simultaneously; the loop reuses one frame.",
            isCorrect: true,
            explanation: "Stack depth grows linearly O(n) with pending recursive calls.",
          },
          {
            id: "so-tr-2",
            label: "JavaScript forbids calling the same function more than 100 times in total.",
            isCorrect: false,
            explanation: "You can call a function millions of times sequentially; the limit is simultaneous nested stack depth.",
          },
        ],
      },
      microLabId: "call_stack",
    },
    {
      id: "function_invocation",
      domainId: "cs",
      title: "Function Invocation",
      shortSubtitle: "Caller suspends at call site until callee returns",
      formalDefinition:
        "Invoking any function transfers control to the callee while suspending the caller at that exact instruction; once the callee returns, the caller resumes from the exact suspension point.",
      tier: 3,
      position: { x: 240, y: 465 },
      masteryKeywords: ["pauses", "suspends", "resumes", "transfers control", "waits for callee"],
      misconceptions: [
        {
          id: "cs_m_concurrent_caller",
          title: "Parallel Execution Myth",
          faultyMentalRule:
            "Assumes the calling function keeps executing lines below a function call at the same time as the called function.",
          diagnosticKeywords: ["at the same time", "parallel", "keeps running", "concurrently", "doesn't wait"],
          counterfactualHint:
            "Standard synchronous function calls are strictly sequential: the caller freezes until the callee returns.",
        },
      ],
      upstreamProbe: {
        prompt:
          "When function `A()` calls `B()` on line 2, when does line 3 of `A()` execute?",
        options: [
          {
            id: "fi-opt-1",
            label: "Only after `B()` finishes and returns control back to `A()`.",
            indicatesMastery: true,
            misconceptionId: null,
            feedback: "Correct — synchronous call suspension is the bedrock of how call stacks work.",
          },
          {
            id: "fi-opt-2",
            label: "Immediately in parallel while `B()` is still running.",
            indicatesMastery: false,
            misconceptionId: "cs_m_concurrent_caller",
            feedback: "Root cause isolated: synchronous callers pause completely until the callee returns.",
          },
        ],
      },
      transferChallenge: {
        prompt:
          "If `outer()` calls `inner()` inside `const x = 10 + inner();`, what is `outer()` doing while `inner()` executes?",
        options: [
          {
            id: "fi-tr-1",
            label: "Waiting paused on the call stack until `inner()` returns a number to add to 10.",
            isCorrect: true,
            explanation: "The addition `10 + ...` stays suspended in `outer()`'s stack frame until `inner()` finishes.",
          },
          {
            id: "fi-tr-2",
            label: "Running the lines after `const x = ...` while `inner()` computes in the background.",
            isCorrect: false,
            explanation: "Synchronous calls block the caller until the return value arrives.",
          },
        ],
      },
      microLabId: "call_stack",
    },
  ],
  edges: [
    {
      id: "e-cs-rt-bc",
      source: "recursive_tracing",
      target: "base_case_winding",
      relationship: "requires",
    },
    {
      id: "e-cs-rt-rv",
      source: "recursive_tracing",
      target: "return_value_passing",
      relationship: "requires",
    },
    {
      id: "e-cs-bc-pf",
      source: "base_case_winding",
      target: "per_frame_stack_scope",
      relationship: "requires",
    },
    {
      id: "e-cs-rv-pf",
      source: "return_value_passing",
      target: "per_frame_stack_scope",
      relationship: "requires",
    },
    {
      id: "e-cs-bc-so",
      source: "base_case_winding",
      target: "stack_overflow_bounds",
      relationship: "requires",
    },
    {
      id: "e-cs-pf-fi",
      source: "per_frame_stack_scope",
      target: "function_invocation",
      relationship: "requires",
    },
    {
      id: "e-cs-so-fi",
      source: "stack_overflow_bounds",
      target: "function_invocation",
      relationship: "requires",
    },
  ],
};
