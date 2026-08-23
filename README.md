# Foundly — Lost & Found Matcher

Foundly is a small, finished lost-and-found application for a university community. People can submit lost or found reports, browse the shared inventory and review explainable potential matches ranked from 0–100. Realistic seed data makes the matching page useful immediately.

## Stack and structure

- **Web:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, React Hook Form, Zod and TanStack Query
- **API:** Node.js, Express, TypeScript, Zod boundary validation and centralized JSON errors
- **Database:** SQLite through Prisma for zero-infrastructure local review
- **Shared:** the small set of schemas and API types genuinely consumed by both applications
- **Runtime:** pnpm workspaces and multi-stage Docker builds

```text
apps/web          Focused App Router interface and local Shadcn-style primitives
apps/api          Routes/controllers, report service, persistence and matcher
packages/shared   Report schemas, enums and API contracts
```

The sibling reference applications were inspected first. This implementation adapts the frontend kit’s small component conventions and the backend’s thin-controller/feature-service organization, without copying their dashboard shell, authentication, theming, MySQL or enterprise infrastructure. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the short decision record.

## Run locally

Requirements: Node.js 22+ and Corepack. All commands run from this directory.

```bash
corepack enable
pnpm install
cp .env.example apps/api/.env
pnpm db:setup
pnpm dev
```

On PowerShell, use `Copy-Item .env.example apps/api/.env` instead of `cp`.

- Web: http://localhost:3000
- API: http://localhost:4000/api
- Health check: http://localhost:4000/health

The frontend defaults to `http://localhost:4000/api`. Set `NEXT_PUBLIC_API_URL` before the web build when the browser-facing API lives elsewhere. `DATABASE_URL` is relative to `apps/api/prisma/schema.prisma`; the example creates `apps/api/prisma/dev.db`.

Useful checks:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Run with Docker

```bash
docker compose up --build
```

The same URLs apply. The image builds a seeded SQLite template and copies it into the named `lost-found-data` volume only on first start; later restarts preserve that volume unchanged. This keeps migration/build tooling out of the production image. The browser uses the published API port, while service startup is ordered through the API health check. No localhost URL is used for container-to-container communication.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/reports` | Validate and create a report; reject likely duplicates |
| `GET` | `/api/reports?type=LOST&category=Electronics&search=phone&sort=latest` | List reports with optional type, category, text search, and latest/oldest sorting |
| `GET` | `/api/reports/:id` | Retrieve one report |
| `GET` | `/api/reports/:id/matches?minScore=40` | Rank matches for one report |
| `GET` | `/api/matches?minScore=40` | Rank all visible lost ↔ found pairs |

Errors consistently return an error code and message, plus field-level details for malformed input. Unknown fields and invalid enums/dates are rejected. A stable fingerprint catches same-type reports with the same category, normalized title, place and occurrence minute.

## Matching model

The matcher only compares `LOST` ↔ `FOUND` reports. Each pure signal returns a 0–1 similarity and contributes to a normalized 0–100 score:

| Signal | Weight | Decision |
| --- | ---: | --- |
| Category | 25% | Most reliable early discriminator; a mismatch also applies a 0.55 penalty |
| Item text | 30% | 70% title and 30% description; normalized tokens, stop words, overlap/containment and a few clear synonyms |
| Color | 15% | Exact tokens and small families such as black/dark, navy/blue and grey/gray |
| Location | 20% | Token containment lets “library” match “main library entrance” |
| Time | 10% | Same day is strongest; similarity decays through two days and one week |

Optional signals are included only when both reports provide them, so incomplete reports are not treated as contradictory. Available weights are renormalized. More than seven days also reduces the whole result, ensuring two visually identical items weeks apart do not remain artificially strong.

- **80–100:** Strong (`HIGH`)
- **60–79:** Possible (`MEDIUM`)
- **40–59:** Weak (`LOW`)
- **Below 40:** hidden by default as noise

Every displayed result includes human-readable reasons and per-signal values in the API response. The algorithm is intentionally deterministic: reviewers can reproduce, test and challenge every decision, and the product does not require an LLM or external service.

## Assumptions and scope

- Reports belong to one university community, so free-text campus places are meaningful without a map.
- User input may be incomplete; title, category and a short description are the only required details.
- A high score is a suggestion, not proof of ownership.
- Reports are public in this assessment, so the UI warns against including personal details.
- The database is small enough to score lost/found pairs in memory. Production scale would prefilter candidates and paginate results.

Authentication, chat, notifications, images, maps and moderation are intentionally excluded to keep the take-home focused. Practical next steps would include match confirmation/rejection, stronger duplicate detection, authentication and moderation, image or embedding similarity, geospatial place data, notifications for new matches and feedback-driven weight tuning.

## AI Usage

An AI coding assistant was used throughout development to inspect the reference projects, choose and scaffold the monorepo architecture, implement portions of the API and interface, review the deterministic scoring model, create tests, and identify edge cases. Generated work was treated as editable implementation material: it was compiled, tested, manually scored against seed cases and revised around weights, validation, error handling, Docker behavior and scope.
