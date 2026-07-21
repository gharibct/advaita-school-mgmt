# Vedanta Learning (Prototype)

A frontend-only prototype for a Vedanta learning application, built for **Vedanta Study Centre**. This is a UX/navigation prototype — there is no real backend, database, or authentication. All data is mocked and served through MSW (Mock Service Worker) directly in the browser.

See [`README_Vedanta_Learning_App_Prototype.md`](./README_Vedanta_Learning_App_Prototype.md) for the full product specification this prototype implements.

## Tech Stack

- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS + shadcn/ui
- TanStack Query (server-state simulation)
- Zustand (lightweight client state: auth session, UI preferences)
- React Hook Form + Zod (validation)
- MSW (mock REST API, in-browser)
- Storybook (component documentation)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will land on `/login`.

### Mock accounts

| Role    | Email                 | Password   |
| ------- | ---------------------- | ---------- |
| Student | student@example.com    | password   |
| Guru    | guru@example.com       | password   |
| Admin   | admin@example.com      | password   |

All other generated students and Gurus (see `src/mocks/data/users.ts`) also use the password `password`.

## Other scripts

```bash
npm run build            # production build
npm run start             # run the production build
npm run lint               # eslint
npm run storybook          # component explorer at http://localhost:6006
npm run build-storybook   # static Storybook build
```

## Project Structure

```text
src/
  app/            # Next.js routes (login, student/*, guru/*, admin/*)
  components/
    ui/           # shadcn/ui primitives
    shared/       # cross-role reusable components (StatusBadge, EmptyState, AppShell, ...)
    student/      # student-only components (CourseCard, MobileBottomNav, ...)
    guru/         # guru-only components
    admin/        # admin-only components (entity forms)
  features/       # per-domain TanStack Query hooks (auth, schools, courses, questions, ...)
  hooks/          # generic reusable hooks
  lib/            # api client, formatting, progress calculations, cn()
  mocks/
    data/         # seeded mock data generators (5 schools, 35+ students, 460+ classes, ...)
    handlers/     # MSW request handlers (the "mock backend")
  schemas/        # Zod validation schemas
  stores/         # Zustand stores (auth, UI preferences)
  types/          # shared TypeScript types / data model
```

## Notes on the mock backend

- All `/api/*` requests are intercepted in the browser by MSW (`src/mocks/browser.ts`); nothing leaves the browser and no real server is used.
- The mock "database" lives in memory (`src/mocks/data`) and resets whenever the page is fully reloaded.
- Role-based access is enforced inside the MSW handlers (e.g. a Guru only ever sees their assigned school's data; a Student only ever sees their batch).
- YouTube video IDs in the mock data are synthetic placeholders (per the product spec) and are not expected to resolve to real videos — they demonstrate the embed pattern (`youtube-nocookie.com`), not real content.

## Responsive targets

- Student flows are optimized for mobile (tested down to 360px width) with a bottom tab bar and no sidebar.
- Guru and Admin flows use a responsive sidebar + top bar layout, optimized for 1024px+ but usable on a mobile viewport via a slide-out menu.
