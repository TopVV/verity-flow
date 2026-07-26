# VerityFlow

An AI-assisted review workbench for teams that process customer feedback, support requests, and other text-heavy operational content.

Verity Flow turns unstructured customer content into a validated, structured analysis, then keeps a human reviewer in control of the final decision.

> Portfolio project demonstrating a production-style AI SaaS workflow with Next.js, TypeScript, structured model output, streaming UI, and human-in-the-loop review.

**[View the live demo](https://verity-flow-phi.vercel.app/queue)**

## Portfolio preview

The final portfolio set is generated from the seeded demo data.

![Three-pane workspace](docs/screenshots/portfolio-screenshots.cy.ts/01-workspace.png)

![Evidence signals](docs/screenshots/portfolio-screenshots.cy.ts/02-why-this-result.png)

![Command palette](docs/screenshots/portfolio-screenshots.cy.ts/03-command-palette.png)

![Contextual assistant](docs/screenshots/portfolio-screenshots.cy.ts/04-contextual-assistant.png)

![Analysis failure state](docs/screenshots/portfolio-screenshots.cy.ts/05-analysis-failed.png)

![Analytics](docs/screenshots/portfolio-screenshots.cy.ts/06-analytics.png)

## Product workflow

```text
Incoming content
  → structured AI analysis
  → human review and editing
  → approve, reject, or re-run
  → completed workflow and analytics
```

## Highlights

- Compact review queue with search, status views, command palette, keyboard navigation, and confidence signals.
- Three-region review workspace pairing the active queue, original content, and structured AI output.
- Structured AI outputs validated at the server boundary with Zod, plus editable human review forms validated with React Hook Form and Zod.
- Source-derived evidence signals make the category, risk, and sentiment result inspectable without exposing hidden model reasoning.
- Approve, reject, and re-run workflows with explicit processing and completed states.
- Contextual AI assistant grounded in the currently open review item.
- Streaming responses with stop, retry, and bounded conversation history.
- Operational analytics with reconciled KPI definitions and workflow breakdowns.
- Deterministic Demo AI mode, so the full experience works without an API key.
- Cypress coverage for the primary workflow, keyboard productivity, and high-value product states.

## Tech stack

- Next.js 16 App Router
- React 19 and TypeScript
- Mantine, Mantine Hooks, Modals, Notifications, and Spotlight
- Tabler Icons
- TanStack Query
- React Hook Form and Zod
- OpenAI Responses API
- Cypress

## Engineering architecture

The project uses pragmatic feature boundaries without introducing a framework-heavy clean-architecture layer.

```text
src/
├── app/                 # Routes, layouts, and server API endpoints
├── components/          # Shared layout and UI primitives
├── data/                # Mock repository and realistic seed data
├── domain/              # Domain types and validation schemas
├── features/            # Queue, detail, review, assistant, and analytics
├── lib/ai/              # Server-only AI contracts, prompts, and providers
└── theme/               # Mantine theme and workbench design tokens
```

Key boundaries:

- `app/` composes pages and owns server endpoints.
- `features/` owns product use cases and feature-specific UI.
- `domain/` contains framework-independent types and schemas.
- `data/` provides replaceable mock persistence.
- `lib/ai/` is server-only and never exposes credentials to the browser.

## AI implementation

### Structured analysis and explainability

`POST /api/ai/analyze` uses the OpenAI Responses API with a Zod-backed structured output schema. Model output is validated before it enters application state. The analysis includes direct source excerpts as evidence signals for reviewer explainability.

The default model is configurable through `OPENAI_MODEL`. Without `OPENAI_API_KEY`, the endpoint switches to a deterministic server-side demo provider with the same response contract.

### Contextual streaming assistant

`POST /api/ai/assist` receives only the current review item, its structured analysis, the reviewer’s question, and a bounded message history. It streams plain UTF-8 response chunks to the client and supports request cancellation through `AbortController`.

The assistant is intentionally contextual rather than a general-purpose chat interface.

## Human-in-the-loop workflow

The reviewer keeps control: they inspect the original content and structured recommendation, edit it where needed, then approve or reject it. Re-runs, low-confidence warnings, analysis errors, and post-decision continuation are deliberate workflow states rather than background automation.

## Demo limitations

- Product persistence uses an in-memory mock repository and resets with the server process.
- Demo AI mode is deterministic; it demonstrates the same typed contracts and streaming UX without requiring an API key.
- This is a portfolio showcase, not a claim of production usage, real customers, or proprietary AI models.

## Important product states

The UI includes deliberate states for:

- initial loading and background refresh;
- empty queue and no search results;
- API and mutation errors;
- AI processing and streaming;
- low-confidence analysis;
- successful review completion;
- disabled actions after approval or rejection.

## Local development

Requirements:

- Node.js 20+
- npm

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If the port is occupied, Next.js selects the next available port.

An API key is optional. Demo AI mode is used automatically when `OPENAI_API_KEY` is empty.

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.6-luna
```

Never expose the API key through a `NEXT_PUBLIC_` variable.

## Quality checks

```bash
npm run lint
npm run build
npm run test:e2e
```

The E2E command starts an isolated Next.js server on port `3100`, runs Cypress in headless Electron, and shuts the server down after the suite.

Generate the final six-image portfolio set with:

```bash
npm run screenshots
```

Covered flows:

- queue search and no-results recovery;
- edit and approve structured analysis;
- contextual streaming assistant;
- analytics metric reconciliation.

## Key decisions

1. **Real AI, mocked product persistence.** The portfolio signal comes from typed AI integration and complex UI behavior, not database plumbing.
2. **Human approval remains explicit.** AI proposes a structured result; the reviewer edits or decides.
3. **One schema-backed contract.** Structured output is validated at the server boundary before reaching the client.
4. **Demo mode shares the production contract.** Reviewers can evaluate every interaction without configuring credentials.
5. **No speculative platform scope.** Authentication, billing, RAG, vector search, permissions, and background agents are intentionally excluded.

## Status

- Application: portfolio-ready MVP
- Persistence: mocked in-memory demo data
- AI: OpenAI when configured, deterministic demo mode by default

## License

This repository is intended as a portfolio showcase. Add a license before reusing it as a production project.
