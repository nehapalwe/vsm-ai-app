# Copilot Instructions for VSM Application

## Project Overview
Value Stream Mapping (VSM) application with Spring Boot backend and Next.js frontend for visualizing and managing process stages with AI-powered generation capabilities.

**Architecture**: Monorepo with separate `backend/` (Spring Boot + MySQL) and `frontend/` (Next.js 16 + TypeScript + Zustand) folders.

## Key Domain Model
- **App**: Top-level container (id, name, description, createdAt)
- **State**: Phase within an app (CURRENT/FUTURE type, ordered)
- **Stage**: Process step within a state (contains metrics: waitTime, stageTime, people, process, technology, observation, rejectPercent, occurrences)
- Database uses UUID strings for IDs, JPA entities in `backend/src/main/java/com/vsm/vsm/entity/`

## Critical Data Flow Patterns

### Backend API Structure
All controllers in `backend/src/main/java/com/vsm/vsm/controller/`:
- `AppController`: `/api/apps` - CRUD for apps
- `StateController`: `/api/apps/{appId}/states` and `/api/states` - CRUD for states  
- `StageController`: `/api/apps/{appId}/stages` and `/api/stages` - CRUD for stages
- `AiStageController`: `/api/ai/generate-stages` - AI stage generation via OpenAI

**Important**: Stage entity uses `orderIndex` field (Java) which maps to `order` field (TypeScript). Frontend always sends `order`, backend stores as `orderIndex`.

### Frontend State Management
- **Single source of truth**: Zustand store in `src/store/useStore.ts` with persistence
- All API calls go through `src/lib/api.ts` which handles field mapping (orderIndex ↔ order, appId extraction from nested objects)
- Components NEVER call APIs directly - always use store methods
- Store methods pattern: set loading → API call → update local state → clear loading

### Field Mapping Quirks
Backend responses may lack `appId` on stages/states. Frontend `api.ts` has fallback logic:
```typescript
// Extracts appId from multiple possible locations
const appId = fallbackAppId ?? apiStage.appId ?? apiStage.app_id ?? apiStage.app?.id ?? "";
```
When creating/updating, frontend passes `appId` explicitly in request body.

## Developer Workflows

### Backend Setup (Windows PowerShell)
```powershell
cd backend
# Start MySQL on port 3308 (see application.properties)
# Database: vsm_db, user: root, password: Admin@123
.\mvnw.cmd spring-boot:run
# API runs on http://localhost:8080
```

### Frontend Setup
```powershell
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### Database Configuration
`backend/src/main/resources/application.properties`:
- MySQL port: 3308 (non-standard)
- Database: vsm_db
- JPA: `ddl-auto=update` (auto-creates tables)
- OpenAI key configured inline (see `openai.api.key`)

### CORS Setup
`backend/src/main/java/com/vsm/vsm/config/CorsConfig.java` allows:
- `http://localhost:3000` (Next.js)
- `http://localhost:5173` (Vite fallback)

## AI Integration Pattern

### Backend OpenAI Service
`backend/src/main/java/com/vsm/vsm/service/OpenAIService.java`:
- Uses WebClient (reactive) to call OpenAI Chat Completions API
- System prompt instructs GPT to return JSON array of stage objects
- Extracts JSON from response (handles markdown code blocks)
- Maps to Stage entities with UUID generation and defaults
- Model: `gpt-4o-mini` (configurable)

### Frontend AI Flow
1. User opens `AiStageModal` component
2. Enters project description + optional desired stage count
3. Calls `generateStagesByAi()` in `src/lib/aiApi.ts` → backend `/api/ai/generate-stages`
4. Backend returns array of `Stage` objects (AI-generated fields)
5. Frontend shows `StagePreviewModal` to review/edit before bulk insert
6. On confirm, iterates through stages and calls `store.addStage()` for each

## Project-Specific Conventions

### Entity Relationships
- `@ManyToOne` with `@JsonIgnore` on entity side to prevent circular serialization
- DTOs in `backend/src/main/java/com/vsm/vsm/dto/` for request bodies
- Controllers manually map DTO → Entity and set relationships

### Stage Ordering
- Frontend: Drag-and-drop reordering via `@dnd-kit/sortable` in `src/app/apps/[id]/page.tsx`
- Reorder updates `order` field immediately in frontend state (optimistic)
- Backend: Uses `@OrderBy("orderIndex ASC")` in JPA queries
- No dedicated reorder endpoint - update via `PUT /api/stages/{id}`

### Validation
- Backend: Bean Validation annotations in DTOs (`@NotBlank`, `@NotNull`)
- Frontend: Manual validation in components before API calls (e.g., checking non-empty strings)

### Error Handling
- Backend: Returns appropriate HTTP status codes (404, 400, 500)
- Frontend: Catches errors in store methods, sets `store.error` string, displays in UI
- API helper `handleResponse()` in `src/lib/api.ts` extracts error messages from JSON responses

## Key Files Reference

### Backend Entry Points
- `backend/src/main/java/com/vsm/vsm/VsmApplication.java` - Main Spring Boot app
- `backend/pom.xml` - Dependencies (Spring Boot 3.3.5, Java 17, MySQL, WebFlux)

### Frontend Entry Points  
- `frontend/src/app/page.tsx` - Home page (app list)
- `frontend/src/app/apps/[id]/page.tsx` - App detail with stage visualization (672 lines, includes drag-and-drop)
- `frontend/src/store/useStore.ts` - Global state (196 lines)
- `frontend/src/lib/api.ts` - All backend API calls with field mapping

### UI Components
- `frontend/src/components/VSMNode.tsx` - Individual stage card
- `frontend/src/components/VSMConnector.tsx` - Lines connecting stages
- `frontend/src/components/StageForm.tsx` - Create/edit stage form
- `frontend/src/components/AiStageModal.tsx` - AI generation dialog
- `frontend/src/components/ui/` - Reusable UI primitives (Button, Card, Dialog, Input, etc.)

## Testing & Debugging
- **No automated tests present** - test files in `backend/src/test/` and no frontend tests
- Backend logging: `spring.jpa.show-sql=true` logs SQL queries
- Frontend: Use React DevTools and Zustand DevTools for state inspection
- API debugging: Check Network tab for `/api/*` calls, verify field name mappings

## Deployment Notes
- `frontend/render.yaml` - Render.com configuration (Next.js static export)
- Production requires environment variable `NEXT_PUBLIC_API_BASE_URL` pointing to deployed backend
- Backend requires MySQL database with schema auto-created by JPA
- OpenAI API key must be set in backend `application.properties` or as env var `OPENAI_API_KEY`

---

**For AI agents**: When modifying entities, update both JPA entity, DTO, repository queries, controller mappings, frontend types, and API mapping functions. Stage ordering requires careful handling of `orderIndex` vs `order` field names.
