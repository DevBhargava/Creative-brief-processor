# Creative Brief Processor

An internal tool that turns a messy creative request into a structured production
brief — asset type, audience, core message, deadline, priority, what's missing,
and what to do next.

```
"We need three LinkedIn ads for our cybersecurity campaign targeting CISOs.
Focus on the risks of legacy VPNs. We need the first draft by Friday."
```

becomes a docket with every field broken out, a calculated priority, and a row
saved to a shared Google Sheet — all without a page reload.

## How it works

```
┌────────────┐   POST (webhook)   ┌───────────────────────┐
│  Frontend   │ ─────────────────▶ │   n8n workflow         │
│  (React+TS) │                    │                        │
│             │ ◀───────────────── │  1. Parse & score      │
└────────────┘   JSON response     │     (mocked "AI" step) │
                                    │  2. Check Google Sheet │
                                    │     for a duplicate    │
                                    │  3. Append a new row   │
                                    │     if it's not one    │
                                    │  4. Respond with the   │
                                    │     structured brief   │
                                    └───────────┬────────────┘
                                                │
                                                ▼
                                       ┌─────────────────┐
                                       │  Google Sheet    │
                                       │  (free database) │
                                       └─────────────────┘
```

The frontend never talks to Google Sheets directly — it only calls one n8n
webhook. n8n owns the "structuring," the duplicate check, and the sheet write.
That keeps the frontend simple and lets you swap the mocked structuring step
for a real AI model later without changing the app.

## Features

- **Web interface** — paste a raw request, submit, watch the docket populate.
- **n8n webhook integration** — the frontend's only backend call.
- **Mocked structuring** — a rule-based (keyword + regex) parser stands in for
  a real AI call, so the whole pipeline works with zero API keys or cost.
- **Google Sheets as the database** — every processed request becomes a row.
- **Live status updates** — a request goes `Processing → Saved / Duplicate /
  Failed` in place, via React state. No refresh, no polling.
- **Duplicate detection** — requests are hashed (normalized text) and checked
  against existing rows before a new one is appended.
- **Typed priority calculation** — a pure TypeScript function scores urgency
  (days to deadline) against volume (number of deliverables). The n8n
  workflow runs the same logic in JavaScript so both layers agree.
- **Error handling** — network failures, non-2xx responses, and malformed
  responses all surface as a clear, specific message in the UI instead of a
  silent failure.

## Project structure

```
creative-brief-processor/
├── frontend/                        React + TypeScript + Vite app
│   ├── src/
│   │   ├── App.tsx                  Page layout, submit handler, live docket log
│   │   ├── types.ts                 Shared request/response types
│   │   ├── utils/
│   │   │   ├── priority.ts          ★ calculatePriority() — the required TS function
│   │   │   ├── normalize.ts         Text normalization + hashing (duplicate keys)
│   │   │   └── api.ts               Webhook client + error handling
│   │   └── components/
│   │       ├── BriefForm.tsx        Intake form ("ticket stub")
│   │       ├── BriefCard.tsx        Structured brief display ("docket")
│   │       └── StatusStamp.tsx      Priority / status badge
│   └── .env.example                 VITE_N8N_WEBHOOK_URL
└── n8n/
    └── creative-brief-workflow.json Exported, importable n8n workflow
```

## The priority function

`frontend/src/utils/priority.ts` exports:

```ts
calculatePriority({ deadline, numberOfAssets, referenceDate? }): "High" | "Medium" | "Low"
```

Rules:
- Due today or tomorrow → always **High**, regardless of volume.
- Otherwise, urgency (days remaining) and volume (number of assets) are each
  scored 1–3 and summed:
  - Urgency: ≤3 days → 3, ≤7 days → 2, else → 1
  - Volume: ≥10 assets → 3, ≥4 assets → 2, else → 1
  - Total ≥5 → **High**, ≥3 → **Medium**, else → **Low**
- No usable deadline → priority falls back to volume alone (≥6 assets →
  Medium, else Low).

`referenceDate` defaults to `new Date()` but can be passed in explicitly,
which is what makes the function easy to unit test without mocking the clock.

## The n8n workflow

Import `n8n/creative-brief-workflow.json` into n8n (**Workflows → Import from
File**). It contains:

| Node | Purpose |
|---|---|
| `Webhook - Receive Brief Request` | Entry point. Expects `POST` with `{ requestText, requestHash, submittedAt }`. |
| `Parse & Score (Mock AI)` | Rule-based extraction of asset type, audience, message, deadline, and priority. |
| `Read Existing Requests` | Reads existing rows from the Google Sheet. |
| `Merge Duplicate Check` | Compares the new request's hash against existing rows. |
| `Is Duplicate?` | Branches on the result. |
| `Append Row to Sheet` | Writes a new row (only on the "not a duplicate" branch). |
| `Respond - Saved` / `Respond - Duplicate` | Returns the structured brief as JSON either way. |

Expected Google Sheet header row (first tab, e.g. named `Requests`):

```
Timestamp | RequestId | RequestText | RequestHash | AssetType | NumberOfAssets |
TargetAudience | CoreMessage | Deadline | Priority | MissingInformation |
RecommendedNextStep | Status
```

### Webhook contract

**Request** — `POST /webhook/creative-brief`
```json
{
  "requestText": "We need three LinkedIn ads...",
  "requestHash": "230dd3c4",
  "submittedAt": "2026-07-15T09:00:00.000Z"
}
```

**Response**
```json
{
  "ok": true,
  "duplicate": false,
  "savedToSheet": true,
  "requestId": "req_abc123",
  "requestText": "We need three LinkedIn ads...",
  "receivedAt": "2026-07-15T09:00:00.512Z",
  "brief": {
    "assetType": "LinkedIn Ad",
    "numberOfAssets": 3,
    "targetAudience": "CISOs",
    "coreMessage": "the risks of legacy VPNs",
    "deadline": "2026-07-17",
    "priority": "Medium",
    "missingInformation": [],
    "recommendedNextStep": "Add to the production queue at standard priority."
  }
}
```

## Running locally

```bash
cd frontend
npm install
cp .env.example .env      # then fill in VITE_N8N_WEBHOOK_URL
npm run dev
```

The dev server runs at `http://localhost:5173`. You'll need the n8n workflow
imported and active (see the setup checklist sticky note on the workflow
canvas) for requests to actually process.

## Extending this

- **Real AI structuring**: replace the `Parse & Score (Mock AI)` Code node
  with an AI Agent / HTTP Request node calling a real model, as long as the
  output keeps the same field names.
- **More asset types / smarter parsing**: the keyword lists and regex
  patterns live entirely in that same Code node.
- **Auth**: the webhook is currently open. For anything beyond an internal
  demo, add header-based auth in the Webhook node's options and check it in
  the Code node.
