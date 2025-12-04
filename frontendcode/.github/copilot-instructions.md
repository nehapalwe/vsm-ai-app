# Copilot Instructions for VSM React Codebase

## Project Overview
- This is a Next.js app (TypeScript, App Router) for visualizing and managing Value Stream Maps (VSM).
- State management uses Zustand (`src/store/useStore.ts`), with persistence and async CRUD operations to a backend (default: Spring Boot at `http://localhost:8080`).
- Main domain types: `AppData` and `Stage` (`src/types/index.ts`).

## Key Architecture & Data Flow
- Pages are in `src/app/` (App Router). Dynamic app details: `src/app/apps/[id]/page.tsx`.
- UI components are in `src/components/` and `src/components/ui/` (e.g., `VSMNode`, `VSMConnector`, `StageForm`).
- All app/stage data is loaded and mutated via Zustand store methods, which call backend APIs in `src/lib/api.ts`.
- Stages are always filtered by `appId` and sorted by `order`.
- Backend responses may lack some fields (e.g., `appId` for stages); see mapping logic in `src/lib/api.ts`.

## Developer Workflows
- **Start dev server:** `npm run dev` (see README)
- **Backend API:** expects Spring Boot at `http://localhost:8080` (configurable via `NEXT_PUBLIC_API_BASE_URL`)
- **No built-in tests**; add tests in `src/` if needed.
- **Hot reload:** Edit any file in `src/` and Next.js will auto-update.

## Project-Specific Patterns
- Always use Zustand store for app/stage state; do not fetch directly in components.
- All CRUD actions (add/update/delete) for apps/stages go through store methods, which wrap API calls and update local state.
- Stages are displayed in order and can be locally reordered (see `reorderStages` in store).
- UI uses shadcn/ui primitives in `src/components/ui/`.
- Error and loading states are handled via store (`error`, `loading`).
- Use `useParams` from `next/navigation` for dynamic routing.

## Integration Points
- Backend API endpoints:
  - `GET /api/apps` — list apps
  - `POST /api/apps` — create app
  - `DELETE /api/apps/{id}` — delete app
  - `GET /api/apps/{id}/stages` — list stages for app
  - `POST /api/stages` — create stage
  - `PUT /api/stages/{id}` — update stage
  - `DELETE /api/stages/{id}` — delete stage
- All API calls are in `src/lib/api.ts` and mapped to frontend types.

## Example: Adding a Stage
- Use `addStage` from store, passing all required fields except `id` (assigned by backend).
- UI triggers editing via local state (`isEditing`, `editingStage`), then calls store method on submit.

## References
- Main entry: `src/app/page.tsx`
- App details: `src/app/apps/[id]/page.tsx`
- Store logic: `src/store/useStore.ts`
- API integration: `src/lib/api.ts`
- Types: `src/types/index.ts`
- UI primitives: `src/components/ui/`

---

If any section is unclear or missing, please provide feedback to improve these instructions.