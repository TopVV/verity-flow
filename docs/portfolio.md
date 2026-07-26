# Portfolio package

## Upwork portfolio title

**AI Review Workbench — Next.js AI SaaS Application**

Alternative title for proposals with a stronger technical focus:

**AI-Powered Review Workflow | React, Next.js, OpenAI**

## Upwork description

Verity Flow is a production-style AI review workbench for teams processing customer feedback and support content.

The application converts unstructured text into a validated, structured AI analysis containing a summary, category, sentiment, risk level, detected issues, suggested action, and confidence score. A human reviewer can inspect the original content beside the AI result, edit individual fields, approve or reject the recommendation, or re-run the analysis.

I implemented the product with Next.js App Router, React, TypeScript, Mantine, TanStack Query, React Hook Form, Zod, and the OpenAI Responses API. The contextual assistant streams answers grounded in the currently open item rather than behaving like a generic chatbot. API keys remain server-side, and a deterministic Demo AI provider keeps the complete workflow available without external credentials.

The project demonstrates complex React UI, typed API contracts, structured AI output, streaming interfaces, human-in-the-loop workflows, responsive B2B design, and automated end-to-end testing.

## Technologies and skills

- React
- Next.js
- TypeScript
- Mantine UI, Hooks, Modals, Notifications, and Spotlight
- TanStack Query
- React Hook Form
- Zod
- OpenAI API
- Structured AI output
- Streaming UI
- REST API integration
- Human-in-the-loop workflows
- Responsive web application development
- Cypress end-to-end testing
- Front-end architecture

## Short case study

### Problem

Operational teams often receive high volumes of unstructured customer content. AI can classify and summarize it quickly, but teams still need transparency, consistent structure, and a human decision before acting.

### Product

I designed and built Verity Flow, an AI-assisted review workbench that transforms incoming content into a structured analysis and guides it through a clear approve, edit, reject, or re-run workflow.

### Architecture

The application uses feature-based React architecture with separate domain, data, UI, and server-side AI boundaries. OpenAI requests run only on the server. Zod validates structured model output, while TanStack Query coordinates loading, caching, mutations, and queue synchronization.

### Key decisions

- Kept product persistence mocked to focus the showcase on high-value React and AI engineering.
- Used structured output instead of parsing uncontrolled model text.
- Designed the assistant around the open review item rather than creating a generic chat page.
- Added a deterministic server-side fallback so the deployed demo works without an API key.
- Included low-confidence, processing, empty, error, success, and disabled-action states.

### Result

The result is a polished B2B SaaS workflow that demonstrates complex front-end engineering, real AI integration, streaming UX, typed contracts, responsive design, and automated workflow coverage in a concise portfolio project.

## 90-second demo script

1. **Queue — 15 seconds**  
   Show the dense analysis queue. Search for an account, filter the work, and point out status, risk, assignee, and confidence signals.

2. **Detail workspace — 25 seconds**  
   Open a high-risk item. Explain the split view: original customer content on the left and validated structured AI output on the right.

3. **Human review — 15 seconds**  
   Edit the suggested action or summary, save the result, and explain that the human-reviewed version becomes the source of truth.

4. **Contextual assistant — 20 seconds**  
   Ask “Why was this marked high risk?” and show the response streaming inside the current item context.

5. **Complete workflow — 10 seconds**  
   Approve the analysis and show the completed state with disabled actions.

6. **Analytics — 5 seconds**  
   Open Analytics and show processed volume, approval rate, flagged items, confidence, and category mix.

## Screenshot shot list

Capture at 1440 × 1000 or a similar desktop viewport:

1. Analysis queue with varied statuses and confidence levels.
2. Queue filtered to high-risk or needs-review items.
3. Split-view analysis detail for a high-risk item.
4. Edit-analysis dialog with structured fields.
5. Contextual assistant with a completed streamed response.
6. Approved workflow completion state.
7. Analytics overview with KPI cards and both distribution charts.

Use real UI data from the seeded dataset. Avoid screenshots of placeholders, loading skeletons, browser chrome, development overlays, or empty analytics.
