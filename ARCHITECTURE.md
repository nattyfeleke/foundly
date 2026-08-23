# Architecture decision

The two sibling projects were inspected before implementation. The frontend reference is a broad Next.js 15, React 19, Tailwind 4 and Shadcn dashboard kit. This project reuses its small component conventions (`cn`, variant-based buttons and focused form primitives) and its current framework choices, but not its dashboard shell, theme customizer, analytics, authentication pages or large dependency surface.

The backend reference uses Express, Prisma and feature folders with thin controllers, validation middleware, services and centralized errors. Those conventions are a good fit and are retained in a smaller form. Its MySQL setup, authentication, permissions, Swagger and multi-domain infrastructure would add assessment noise, so they are intentionally excluded.

The result is an independent pnpm monorepo:

- `apps/web`: Next.js App Router UI, React Hook Form, TanStack Query and a small set of locally owned Shadcn-style components.
- `apps/api`: Express REST API, Prisma with SQLite, report service and an isolated pure matching engine.
- `packages/shared`: only the report Zod schemas, enums and API-facing TypeScript types used by both applications.

SQLite keeps review setup to one command. Matching remains deterministic and local so every score can be explained and tested without an external service.
