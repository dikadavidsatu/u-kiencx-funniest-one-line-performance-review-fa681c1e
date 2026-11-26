/**
 * Funniest One-Line Performance Review
 * ------------------------------------
 * A tiny, deterministic program that prints exactly one line:
 * the performance review of an employee everyone has worked with.
 *
 * The joke, explained for the record:
 *   Corporate reviews love percentages, so this one gives two:
 *   110% effort in every meeting, 0% in the long stretches between
 *   them, where the actual work was supposed to happen. And the
 *   closing detail is the one that convicts him: he has been
 *   "circling back" — the emptiest phrase in office language — on
 *   the very same task since 2023. No deliverable, just orbit.
 *
 * Entry rules this program holds itself to:
 *   - exactly one line of output, terminated by a single newline
 *   - the line is at most MAX_LINE_LENGTH characters long
 *   - no clock, no randomness, no input: two runs always agree
 *   - plain printable ASCII, so the line survives any HR system,
 *     any appraisal form and any forwarded email chain
 */

// ---------------------------------------------------------------------------
// The entry itself
// ---------------------------------------------------------------------------

/**
 * The review, stored as three fragments so the structure of the
 * joke is visible in the source: the formal opening every review
 * starts with, the two percentages that contradict each other, and
 * the "circling back" punchline with its damning start date.
 */
const REVIEW_OPENING = "Performance review:";
const THE_NUMBERS = "gives 110% in every meeting, 0% between them,";
const THE_PUNCHLINE = "and has been 'circling back' on the same task since 2023.";

/** Hard ceiling for the printed line, in characters. */
const MAX_LINE_LENGTH = 140;

/** The year the task was first promised. It is still not done. */
const TASK_YEAR = 2023;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/**
 * Join fragments into a single review line.
 *
 * Fragments are trimmed and joined with exactly one space, so the
 * result can never grow stray double spaces or a leading/trailing
 * blank, no matter how the fragments above are edited later.
 */
function joinFragments(fragments: readonly string[]): string {
  return fragments
    .map((fragment) => fragment.trim())
    .filter((fragment) => fragment.length > 0)
    .join(" ");
}

/**
 * Count the characters of a line the way a human reader would:
 * every visible character once, whitespace included, newline not
 * present yet because the line has not been printed.
 */
function measureLine(line: string): number {
  return line.length;
}

/**
 * Assemble the performance review from its fragments.
 *
 * The assembly is pure string work on constants: no clock is read,
 * no random source is consulted and no environment variable is
 * inspected, so the output is identical on every run — which is
 * more consistency than the reviewed employee has ever shown.
 */
function buildReviewLine(): string {
  return joinFragments([REVIEW_OPENING, THE_NUMBERS, THE_PUNCHLINE]);
}

/**
 * Render the final line exactly as it will be printed, without the
 * trailing newline, so the gate can inspect precisely what the
 * reader (and the judge) will see.
 */
function renderEntryLine(): string {
  return buildReviewLine();
}

/**
 * True when the text is plain printable ASCII (space through tilde).
 * A performance review must survive being pasted into any appraisal
 * portal, ticketing system or all-staff email without mangling.
 */
function isPlainAscii(text: string): boolean {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code > 0x7e) {
      return false;
    }
  }
  return true;
}

/**
 * Describe the task's start year the way the review states it:
 * as a bare four-digit year, because "since 2023" needs no
 * embellishment — the calendar does the damage on its own.
 */
function describeTaskYear(year: number): string {
  return `since ${year}`;
}

// ---------------------------------------------------------------------------
// Gate validation
// ---------------------------------------------------------------------------

/** A single named rule the printed line must satisfy. */
interface GateRule {
  readonly name: string;
  readonly holds: (line: string) => boolean;
}

/**
 * The entry gate, spelled out as data so every rule can be checked
 * (and reported) on its own before anything reaches stdout.
 */
const GATE_RULES: readonly GateRule[] = [
  {
    name: "exactly one line (no embedded newline)",
    holds: (line) => !line.includes("\n") && !line.includes("\r"),
  },
  {
    name: `at most ${MAX_LINE_LENGTH} characters`,
    holds: (line) => measureLine(line) <= MAX_LINE_LENGTH,
  },
  {
    name: "not empty",
    holds: (line) => measureLine(line) > 0,
  },
  {
    name: "no leading or trailing whitespace",
    holds: (line) => line === line.trim(),
  },
  {
    name: "plain printable ASCII",
    holds: (line) => isPlainAscii(line),
  },
  {
    name: "opens like a real performance review",
    holds: (line) => line.startsWith(REVIEW_OPENING),
  },
  {
    name: "states when the task was promised",
    holds: (line) => line.includes(describeTaskYear(TASK_YEAR)),
  },
  {
    name: "ends with a full stop, like every verdict",
    holds: (line) => line.endsWith("."),
  },
];

/**
 * Check a candidate line against every gate rule.
 * Returns the names of the rules that failed; an empty list means
 * the line may be printed.
 */
function validateLine(line: string): string[] {
  const failures: string[] = [];
  for (const rule of GATE_RULES) {
    if (!rule.holds(line)) {
      failures.push(rule.name);
    }
  }
  return failures;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

/**
 * Validate first, print second.
 *
 * If the line ever failed its own gate (it cannot today, but a
 * future edit written during an actual performance-review season
 * might manage it), the program refuses to print it, says why on
 * stderr, and exits non-zero instead of handing in an entry that
 * breaks the rules it set for itself.
 */
function main(): void {
  const line = renderEntryLine();
  const failures = validateLine(line);

  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(`gate check failed: ${failure}`);
    }
    process.exit(1);
  }

  console.log(line);
}

main();
