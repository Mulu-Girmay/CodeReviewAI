# Evaluation Harness

The review pipeline can only be improved deliberately if its quality can be measured. The
evaluation harness runs the real review service over a labeled dataset of snippets and scores
the findings against the expected issues.

## Dataset

Location: `backend/eval/dataset/*.json` (one file per language: JavaScript, TypeScript, Python,
Java, C#, Go).

Each file contains an array of snippets:

```json
{
  "id": "js-sql-injection",
  "language": "JAVASCRIPT",
  "code": "const rows = await db.query(`SELECT ...`);\n",
  "expected": [
    {
      "category": "SECURITY",
      "lineStart": 2,
      "lineEnd": 2,
      "note": "Untrusted input interpolated into raw SQL."
    }
  ]
}
```

- `language` uses the real `ProgrammingLanguage` enum and `category` the real
  `FindingCategory` enum (`BUG`, `SECURITY`, `PERFORMANCE`, `CODE_QUALITY`).
- `expected` lists the issues a good reviewer must find. Snippets with an empty `expected`
  array are clean controls used to measure false positives.
- Line numbers are 1-based and must fall inside the snippet; this is enforced by dataset
  validation, both in the script and in unit tests.

The dataset currently holds 39 snippets (27 with real, original bugs such as SQL injection,
missing `await`, off-by-one indexing, hard-coded secrets, weak hashing, resource leaks,
quadratic loops, and swallowed exceptions) and 12 clean snippets, covering all six supported
languages.

## Running

From `backend/`:

```bash
npm run eval                              # mock provider, RAG off, no API key needed
npm run eval -- --provider mock           # explicit provider
npm run eval -- --provider gemini         # requires GEMINI_API_KEY
npm run eval -- --provider openai         # requires OPENAI_API_KEY
npm run eval -- --provider gemini --rag on --delay 2000
npm run eval -- --provider mock --limit 5 # only the first five snippets
npm run eval -- --out eval/results/run.json
```

Flags:

| Flag         | Values                         | Meaning                                                              |
| ------------ | ------------------------------ | -------------------------------------------------------------------- |
| `--provider` | `mock` \| `gemini` \| `openai` | Which AI adapter the review service uses. `mock` needs no API key.   |
| `--rag`      | `on` \| `off`                  | `off` injects a retrieval function that returns no guidelines.       |
| `--limit`    | positive integer               | Evaluate only the first N snippets.                                  |
| `--delay`    | milliseconds                   | Pause between calls (default 1000) to respect free-tier rate limits. |
| `--out`      | file path                      | Where to write the JSON result (default `backend/eval/results/`).    |

Snippets run sequentially through `reviewAIService.analyzeReview` — the same code path used
for production reviews, minus queue, worker, and database writes. Failed provider calls are
recorded and scored as "no findings reported" so different runs stay comparable.

## Scoring

A reported finding matches an expected issue when both are true:

1. The categories are identical.
2. The finding's line range overlaps the expected line range expanded by one line in both
   directions (line anchoring may differ slightly between reviewers).

Precision is matched findings divided by all reported findings; recall is matched expected
issues divided by all expected issues. Clean snippets contribute false positives that lower
precision. A one-to-one greedy matching prevents a single expected issue from counting for
several findings.

The script prints a per-language table plus overall precision, recall, and clean-snippet
false positives, and writes a full JSON report (per-snippet scores, token usage, failures,
options) under `backend/eval/results/`, which is git-ignored.

## Comparing configurations

Run the harness twice with one changed variable to compare:

```bash
npm run eval -- --provider gemini --rag off
npm run eval -- --provider gemini --rag on
npm run eval -- --provider openai --rag on
```

The JSON reports keep the options used, so results directories can be diffed to decide
whether RAG, a provider change, or a prompt change actually improved precision and recall.

## Tests

- `backend/tests/eval/eval-scoring.test.ts` covers the matching rule (including the ±1 line
  tolerance, category mismatch, and null locations) and the precision/recall aggregation.
- `backend/tests/eval/eval-dataset.test.ts` loads the real dataset and asserts it parses, has
  unique ids, fits all expected line ranges inside the code, covers every language, and has
  enough snippets and clean controls.
