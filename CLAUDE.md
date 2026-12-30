# CLAUDE.md

Guidance for Claude Code (and humans) working in this repository.

## Project

Job portal frontend for 8848 Digital — job seekers browse openings, apply, and
manage their profile/resume. Built with **Next.js 13 (pages router)**, React 18,
TypeScript, Redux Toolkit + redux-persist, React Query, react-bootstrap / MUI,
Formik + Yup. The backend is a Frappe app (`job_portal`).

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## Environment

All backend/site URLs come from environment variables — **do not hardcode URLs**.

1. `cp .env.example .env` (or `.env.local`) and adjust values.
2. Restart `npm run dev` after any change — `NEXT_PUBLIC_*` values are inlined at build time.

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Frappe backend base URL (no trailing slash) | `https://careersportal.8848digital.com` |
| `NEXT_PUBLIC_API_MANDATE_PARAMS` | SDK API method path appended to the base URL | `/api/method/job_portal.sdk.api` |
| `PORTAL_URL` | Server only: address of the portal. When set at build and run time, browsers call `/api/portal` of this site and the two values above are neither used nor shipped | *(empty: browsers call the portal directly)* |
| `PORTAL_PROXY_HOPS` | Server only: number of proxies in front of this server, to read the visitor's network address | `1` |
| `NEXT_PUBLIC_API_VERSION` | Default `?version=` sent to the SDK API | `v2` |
| `NEXT_PUBLIC_PRIVACY_URL` | Privacy page linked from the apply consent box; the link is hidden when empty | *(empty)* |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this frontend (reset-password email link, canonical addresses, `/sitemap.xml`) | *(email link: the address the page was opened with; no canonical address and no sitemap)* |

`.env` is git-ignored; only `.env.example` is committed. Anything with the
`NEXT_PUBLIC_` prefix ships to the browser, so never put secrets there.

## Code layout

- `pages/` — routes (`index`, `jobs`, `job-details/[jobID]`, `login`, `register`, `profile`, password flows).
- `components/` — page sections and feature masters (jobs listing, job details, profile, auth forms).
- `cards/` — reusable card components (job cards, profile info card, etc.).
- `hooks/` — data hooks wrapping the API services.
- `server/` — code that runs on this site's server only: calls to the portal and the fields taken from its answers.
- `services/api/` — axios calls grouped by feature (`auth_api`, `jobs-list`, `job-detail`, `profile_api`, `home-page`).
- `services/config/app-config.ts` — `CONSTANTS`, the single place env values are read.
- `services/config/api-config.ts` — shared axios headers / timeout.
- `store/` — Redux store, persisted slices (auth token lives in `auth_slice/login_slice`).
- `interfaces/`, `validation/`, `datasets/` (static/mock data), `styles/`, `public/`.

## Conventions

- Build API URLs as `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}?version=${CONSTANTS.VERSION}&method=<method>&entity=<entity>`.
  Frappe built-ins (`/api/method/logout`) use `CONSTANTS.API_BASE_URL` directly.
- Resume upload goes through the same SDK URL (entity `resume_upload`, method `upload`, multipart field `file`)
  and sends no key. Never put an API key or secret in this code: it ships to every browser.
- A new portal call must also be listed in `server/portal-calls.ts`, with its verb and fields, or `/api/portal` refuses it.
- `/jobs`, `/job-details/[jobID]` and `/sitemap.xml` are built on the server with the published openings
  (`server/portal-jobs.ts`). A field reaches these pages only when it is picked in `server/job-fields.ts`; the
  portal's HTML never does, only its text. When the portal does not answer, the page is sent without openings and
  the browser loads them. Structured data for jobs: `components/job-details/job-posting.tsx`.
- Name an opening with `components/job-details/job-names.ts`. In the applied and saved jobs `job_title` is the id of
  the opening and `opening_title` its title; compare openings by id, never by designation.
- Files uploaded to Frappe return relative paths — build their address with `fileUrl()` of `app-config.ts`.
  A private resume (`isPrivateFile()`) has no link: `OpenOwnResume` fetches it with the candidate's sign-in.
- Read env only via `CONSTANTS`; when adding a new variable, use literal
  `process.env.NEXT_PUBLIC_X` access in `app-config.ts`, and add it to `.env.example` and the table above.
- Import alias `@/*` maps to the repo root.
- Commit messages follow `feat: … :<user initials>` / `fix: … :<user initials>`.
  Use the initials of the person making the commit, and ask them if unknown.
