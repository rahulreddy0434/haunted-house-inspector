# Haunted House Inspector

Upload photos or a short video of a home problem. Get a plain-English idea of what it is, who to call, how urgent it is and a rough cost range. A tradesperson can then reply, offer times and book the job.

Built with Kiro for Kiroween 2026.

**Live site:** https://main.d1vac6up7roci1.amplifyapp.com
**Tradesperson side:** https://main.d1vac6up7roci1.amplifyapp.com/pro
**Demo video:** https://www.youtube.com/watch?v=0HGOerQMxzw

## Screenshots

| Home, step 1 | Result |
|---|---|
| ![Home page, step 1: safety check and photos](docs/screenshots/home-step1-1280.png) | ![Result page for a wall hole](docs/screenshots/result-1280.png) |

| Pro job page, booked | Emergency page |
|---|---|
| ![Tradesperson job page after a booking](docs/screenshots/pro-job-booked-1280.png) | ![Emergency page for a gas smell](docs/screenshots/emergency-1280.png) |

More screenshots, including Haunted mode and phone views, are in [docs/screenshots/](docs/screenshots/).

## What it does

**Homeowner.** The home page has three steps. Step 1 asks a safety question first, then takes up to 5 photos or one video of up to 30 seconds. For a video, the browser cuts out a few still frames and uploads only those. Step 2 asks where the problem is, how long it has been going on and a few quick extras. Step 3 shows the answers and says what happens to the upload. The result page shows the likely issue, who to call, an urgency label, the AI's confidence and a rough cost range in CA$. It also has a job brief to copy and a few questions a tradesperson may ask. The homeowner can then chat with the tradesperson, pick one of the times they offer and see the booking confirmed. There are no accounts. The job link is the only way to see a job.

**Tradesperson.** At `/pro`, a shared access code opens a list of the newest jobs from the last 30 days. The list has filters: All, New, Waiting for reply, Accepted, Booked and Emergency. The job page shows the brief, the photos, the homeowner's answers and the chat. The tradesperson can accept a job and offer 1 to 3 start times, decline it with an optional reason, or ask the homeowner a question in the chat. Emergency jobs show no actions.

**Safety.** Gas smells, electrical fire signs, water near electrics and carbon monoxide alarms get a fixed emergency message instead of a normal result. See the next section.

A Haunted mode switch changes the look of every page except the emergency pages. Costs are always labelled "rough range, not a quote". The app never presents the AI's answer as certain.

## How safety works

The rules are in [`.kiro/steering/safety.md`](.kiro/steering/safety.md). The code is in `src/lib/safety/`, as plain functions with no AWS calls.

- **The safety check runs before the AI.** In `POST /api/inspect`, the check on the homeowner's answers runs before the rate limiter and before Bedrock. If it fires, the AI is never called.
- **The safety chips come first.** Step 1 asks the safety question first, with four chips (gas smell, sparks or a burning smell, water near electrics, a CO alarm), before anything else. A ticked chip shows the emergency notice at once and is sent to the same server check.
- **The AI's reply is checked again.** After Bedrock answers, the code scans the AI's likely issue and job brief for the same triggers.
- **An emergency can't be downgraded.** In an emergency the code sets urgency to "emergency", shows the fixed message, clears the cost, brief and DIY steps, and replaces the AI's text with fixed text. A job that becomes an emergency stays one, whatever anyone does next. A reply or chat message from the homeowner can also turn a job into an emergency. A tradesperson's text never does.
- **No DIY steps for gas, electrical or heating work.** The code removes them by trade and by the text of the issue and brief.
- **The emergency page is never themed and never rate-limited.** It has no Haunted switch, no Haunted art and a fixed style. The emergency check runs ahead of the rate limiter, and a guard test (`src/app/api/noRateLimiter.test.ts`) checks that the chat, reply and booking routes don't use it.

The rules are keyword rules in English. A hazard that is visible only in a photo reaches them only if the AI describes it in words. Review the gaps we know about in [docs/safety-review.md](docs/safety-review.md). It holds two reviews by the `safety-reviewer` agent (18 and 19 findings), with a decision and a reason for each one.

## How it was built with Kiro

| Kiro feature | What it did here | Where to find it |
|---|---|---|
| 6 specs | Each feature went through requirements, design and tasks before code. The six: intake-and-triage, pro-dashboard-and-booking, haunted-mode, chat-and-help, guided-intake, screens-polish. Each spec has checkpoint tasks that stop and run the four checks. | [`.kiro/specs/`](.kiro/specs/) |
| 4 steering docs | Product, tech stack, project structure and safety rules. Sub-agents loaded them on every task. | [`.kiro/steering/`](.kiro/steering/) |
| 3 hooks | "Pre-commit check" runs type-check, lint, tests and a secret scan. "Tests on save" runs the tests related to a saved file. "Update build log" drafts the log entry. | [`.kiro/hooks/`](.kiro/hooks/) |
| 2 MCP servers | AWS documentation, to check the AWS setup against the official docs. Playwright, for browser checks on the live site, the demo data and every screenshot. | [`.kiro/settings/mcp.json`](.kiro/settings/mcp.json), [`docs/screenshots/`](docs/screenshots/) |
| Custom agent | `safety-reviewer` reads code and prompts against `safety.md` and can't edit files. It ran twice. | [`.kiro/agents/safety-reviewer.md`](.kiro/agents/safety-reviewer.md), [`docs/safety-review.md`](docs/safety-review.md) |
| Property-based tests | fast-check tests state rules that must hold for any input: an emergency job stays an emergency, a safety trigger always ends in an emergency, the time-slot rules, the cookie checks and more. 56 files are named `*.property.test.*`, and fast-check is used in 66 test files. | `src/**/*.property.test.ts` |
| Sub-agents | Spec task execution ran sub-agents on independent tasks, up to five at a time, with the four checks (lint, type-check, test, build) after each parent task. | [`BUILD_LOG.md`](BUILD_LOG.md) |
| Vibe chat | Vibe chat wrote the steering docs, did the scaffolding, fixed a spec and upgraded zod. | [`BUILD_LOG.md`](BUILD_LOG.md) |

Run `npm run test` for the current count. At the time of writing it is 2,227 tests in 205 files. The full day-by-day record, with problems and fixes, is in [BUILD_LOG.md](BUILD_LOG.md).

## Architecture

Next.js 15 (App Router, TypeScript, Tailwind CSS) on AWS Amplify Hosting, which deploys from the `main` branch. All AWS calls happen in Route Handlers on the server, in `us-east-2`.

```mermaid
flowchart LR
  B[Browser] -- "pre-signed PUT: photos or frames" --> S3[(S3, 30-day lifecycle)]
  B -- "POST /api/inspect" --> R[Route handler on Amplify]
  R --> C1[Safety check on answers]
  C1 --> RL[Rate limiter, 15 a day]
  RL --> BR[Bedrock Nova Lite]
  BR --> C2[Safety check on AI text]
  C2 --> DB[(DynamoDB, one table)]
  R -. "reads images" .-> S3
  RL -. "counters" .-> DB
  R -- "help form" --> SES[SES email]
```

- **Amazon Bedrock:** Amazon Nova Lite through a cross-region inference profile (`us.amazon.nova-lite-v1:0`). The model ID comes from `BEDROCK_MODEL_ID`. The call has a 20-second timeout, and the reply is validated with Zod.
- **Amazon S3:** a private bucket. Uploads and downloads use pre-signed URLs made on the server. A lifecycle rule deletes objects after 30 days.
- **Amazon DynamoDB:** one table with the keys `PK` and `SK`. It holds jobs, chat messages, help messages, rate-limit counters and login lockout counters. The `ttl` attribute deletes records after 30 days. The `GSI1` index lists jobs for the Pro dashboard. Only job items carry the index keys.
- **Amazon SES:** sends the "Need help?" form to the owner's inbox.
- **Rate limiter:** 15 inspections a day per visitor, kept in DynamoDB. The visitor is a signed cookie, with the IP address as a fallback.
- **Pro access:** a shared access code and a signed cookie. Five wrong codes in 15 minutes lock out that network.

## How to test it

1. Open https://main.d1vac6up7roci1.amplifyapp.com
2. Tap **No photo handy? Try it with a sample photo**. Each tap loads the next of four samples (wall hole, bathroom tap, garage door, siding). The browser remembers where you are in the list. The sample fills in the answers for you. Press Next twice, then **Inspect my home**.
3. To see the emergency flow, tick **I smell gas** on step 1. The emergency notice shows at once. Then add a sample photo and send: you get the emergency page, with no cost, brief or DIY steps.
4. In the chat, Enter sends a message and Shift+Enter adds a new line.
5. For the Pro side, open `/pro`. The access code is in the Devpost submission. It is never in this repo.
6. The app deletes jobs after 30 days by design. If the Pro list is empty, run a sample first. The new job appears in the list.

## Run it yourself

You need Node.js 20 or newer (Amplify builds with Node 22) and an AWS account.

1. `npm ci`
2. Copy `.env.example` to `.env.local` and fill in the values. The names are:

   | Variable | Purpose |
   |---|---|
   | `APP_AWS_REGION` | AWS region for every service (we use `us-east-2`) |
   | `BEDROCK_MODEL_ID` | Bedrock model or inference profile ID |
   | `S3_BUCKET_NAME` | Upload bucket |
   | `DYNAMODB_TABLE_NAME` | Jobs table |
   | `PRO_ACCESS_CODE` | Shared code for `/pro` (12 or more random characters) |
   | `SESSION_SECRET` | Signs the visitor and Pro cookies (32 or more random characters) |
   | `NEXT_PUBLIC_APP_URL` | Public base URL of the app |
   | `CONTACT_FROM_EMAIL` | Verified SES sender for help emails |
   | `CONTACT_TO_EMAIL` | Address that receives help emails |

   Without `PRO_ACCESS_CODE` and `SESSION_SECRET`, `/pro` is disabled. Without `SESSION_SECRET`, rate limiting uses the IP address only.
3. For local runs, use an AWS CLI profile. Never put access keys in the code, the repo or an environment variable. On Amplify, the app's IAM compute role supplies the credentials.
4. `npm run dev`, then open http://localhost:3000.
5. Before a commit, run `npm run lint`, `npm run type-check`, `npm run test` and `npm run build`. Amplify runs the same four on every deploy (`amplify.yml`).

**AWS resources**

- **S3 bucket:** private. Add a lifecycle rule that expires all objects after 30 days. The browser uploads straight to the bucket with a pre-signed URL, so the bucket's CORS settings must allow `PUT` from your app's origin.
- **DynamoDB table:** partition key `PK` and sort key `SK`, both strings. Turn on TTL for the attribute `ttl`. Add a global secondary index named `GSI1` with `GSI1PK` (hash) and `GSI1SK` (range), both strings, and an `INCLUDE` projection.
- **SES:** verify the `CONTACT_FROM_EMAIL` identity in the same region. While the account is in the SES sandbox, verify `CONTACT_TO_EMAIL` as well.

**IAM permissions for the app's role** (least privilege, no account IDs here)

- `bedrock:InvokeModel` on the Nova Lite inference profile and the model it routes to.
- `s3:PutObject` and `s3:GetObject` on the objects in the one upload bucket.
- `dynamodb:GetItem`, `dynamodb:PutItem` and `dynamodb:UpdateItem` on the one table. Chat writes use `TransactWriteItems`, which these cover.
- `dynamodb:Query` on the table and on its `GSI1` index.
- `ses:SendEmail` on the one verified sender identity.

**Proxy hops.** The client IP is read from `x-forwarded-for`, counted from the right, using the code constant `TRUSTED_PROXY_HOPS` in `src/lib/net/getTrustedClientIp.ts` (currently 2). It is not an environment variable. Measure it again if you add a custom domain or another proxy.

## Design

The screen mockups the build followed are in [docs/design/](docs/design/). Later decisions that differ from them are listed in [`.kiro/specs/screens-polish`](.kiro/specs/screens-polish).

## Credits and licence

- Scaffolded with `create-next-app`.
- The Inter and Creepster fonts are used under the SIL Open Font License. The licence files are in `src/assets/fonts/`.
- The four sample photos in `public/samples/` are the author's own.
- Released under the [MIT licence](LICENSE).
- A Weekly Reset product: https://www.weeklyresetwr.com

## What's next

- Tradesperson accounts with licence checks.
- A phone app (homeowners asked for one)
- "Mark job done", followed by reviews.
- A pilot in the Greater Toronto Area (GTA).
