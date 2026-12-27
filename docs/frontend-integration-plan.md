# Frontend Multi-Tenant & Live API Integration Plan

- **Branch:** `arif` (`ai-voice-assistant-client`)
- **Backend Dependency:** `feat/assistant-setup` (`ai-voice-assistant-server`)
- **Status:** Planning Locked — Waiting for Implementation Approval

---

## 0. Engineering, Security & Performance Standards (Mandatory)

1. **True `HttpOnly` Cookie Session via Next.js BFF Route Handlers (No `localStorage`, No JS-Readable Token):**
   - Browser JavaScript never touches the JWT (`velotexa_session` cookie is set `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`, `Max-Age=604800`).
   - Next.js Route Handlers:
     - `POST /api/session/login` -> calls NestJS `POST /api/auth/login`, sets `HttpOnly` cookie, returns safe `{ user, assistant }` only.
     - `POST /api/session/register` -> calls NestJS `POST /api/auth/register`, sets `HttpOnly` cookie, returns safe `{ user, assistant }` only.
     - `POST /api/session/logout` -> clears `HttpOnly` cookie immediately.
     - `ALL /api/backend/[...path]` -> server-side BFF proxy that reads `velotexa_session` from cookies, attaches `Authorization: Bearer <token>`, forwards to NestJS, and eliminates browser CORS preflight overhead.
2. **Role-Aware Next.js 16 Middleware (`src/proxy.ts`):**
   - Protects `/dashboard/:path*` and `/admin/:path*` before page render:
     - Missing cookie -> `307` redirect to `/login?next=<path>` (zero UI flash).
     - `CUSTOMER` role trying to access `/admin/*` -> `307` redirect to `/dashboard`.
     - Authenticated user visiting `/login` or `/register` -> `307` redirect to `/dashboard`.
     - Public routes (`/`, `/a/[slug]`, `/widget/[publicKey]`, `/api/*`) pass through with zero overhead.
3. **Reusable Global Toast System (`ToastProvider` + `useToast`):**
   - Lightweight, zero-dependency notification stack (`success`, `error`, `warning`, `info`) with auto-dismiss, manual dismiss, and `aria-live="polite"` accessibility.
   - Zero gradients, matching the solid dashboard design language.
   - All API failures (invalid credentials, `409` duplicate slug, `400` prompt limit exceeded, SMTP errors, network offline, `401` session expired) surface a crisp, actionable error toast.
4. **Centralized API Client & Proper Error Handling (`src/lib/saas-api.ts`):**
   - Typed `ApiError` class (`statusCode`, `message`, `isAuthError`, `isNetworkError`).
   - All authenticated dashboard calls go through `/api/backend/*`; all public visitor calls go to NestJS public endpoints.
   - Graceful `401` interception (clears session, fires `"Session expired"` toast, redirects to `/login`) + `src/app/dashboard/error.tsx` boundary + `src/app/dashboard/loading.tsx` skeleton.
   - Public paused (`isActive === false`) or missing (`404`) assistants render a dedicated status card instead of a broken voice UI.
5. **Best Next.js 16 Performance & Clean Code:**
   - **Code-split inactive dashboard tabs:** Lazy-load `AssistantSetupTab`, `InboxTab`, and `EmbedApiTab` via `next/dynamic` so initial `/dashboard` JS stays lean.
   - **No request waterfalls:** Fetch dashboard resources (`assistant`, `conversations`, `meetings`) in parallel with `Promise.all`.
   - **`AbortController` cleanup** on every client `useEffect` fetch to prevent race conditions and stale state updates.
   - **Minimal re-renders:** Memoized components (`React.memo`), stable callbacks (`useCallback`), derived state (`useMemo`).
   - **Clean SEO metadata:** Update `src/app/layout.tsx` metadata description to remove outdated `Cal.com` copy.
   - **Next.js 16 `cacheComponents: true` compliance:** No `new Date()` in prerendered Client Components; clean `Suspense` boundaries for dynamic route params.
   - **Zero `any` types** and zero gradients/subtitles in SaaS dashboard views.

---

## 1. Current Status (Already Completed)

- [x] `/login` wired to `POST /api/auth/login` (will migrate to `POST /api/session/login` `HttpOnly` cookie).
- [x] `/register` wired to `POST /api/auth/register` (will migrate to `POST /api/session/register` `HttpOnly` cookie).
- [x] `/dashboard` -> **Assistant Setup** wired to `GET /api/assistant`, `PATCH /api/assistant`, and `POST /api/assistant/test-email` (will route via `/api/backend/*`).
- [x] `/dashboard` -> **Embed & API** dynamically displays live `config.slug` and `config.publicKey`.

---

## 2. Target Frontend Flow

```text
[Next.js 16 Edge Proxy — src/proxy.ts]
  • /dashboard/* or /admin/* without `velotexa_session` cookie  --> 307 Redirect to /login?next=...
  • /admin/* with role !== ADMIN                                --> 307 Redirect to /dashboard
  • /login or /register with valid `velotexa_session` cookie    --> 307 Redirect to /dashboard
  • /, /a/[slug], /widget/[publicKey], /api/*                   --> Pass through immediately

[HttpOnly Cookie Auth & BFF Proxy]
  • POST /api/session/login|register --> Calls NestJS Auth -> Sets HttpOnly `velotexa_session` cookie
  • ALL  /api/backend/[...path]      --> Reads HttpOnly cookie -> Injects Bearer JWT -> Calls NestJS
  • POST /api/session/logout         --> Clears HttpOnly cookie -> Redirects to /login
  • Any 401 response                 --> Clears cookie -> Error toast -> Redirects to /login

[Public Visitor: /a/[slug] or /widget/[publicKey]]
  1. Route loads      --> GET /api/public/assistant/:identifier (with AbortController)
                      --> Loading spinner | 404 Not Found card | Paused Assistant card
                      --> Active: passes { assistantKey, brandName, bookingEnabled, timezone } to <ReceptionistApp />
  2. Voice Call       --> WS /ws/voice?assistantKey=<slug|key>&conversationId=<id>
  3. Text Chat        --> POST /api/chat { assistantKey, conversationId, message }
  4. Inline Booking   --> GET /api/meetings/slots?date=...&assistantKey=...
                      --> POST /api/meetings { assistantKey, ... }

[Company Owner: /dashboard]
  5. Dashboard mount  --> Promise.all([fetchMyAssistant(), fetchDashboardConversations(), fetchDashboardMeetings()])
                      --> Displays real PostgreSQL data + error toast on failure + Sign Out in sidebar
  6. Assistant Setup  --> Hosted link prefix `voice.velotexa.com/a/[slug]` + Copy/Open buttons
                      --> Live `compiledPromptLength / 12,000 chars` capacity bar in Knowledge Base
                      --> `Saved (Encrypted)` badge on Custom SMTP password when `hasSmtpPassword === true`
                      --> Save & Test Email trigger clean success/error toasts
```

---

## 3. File-by-File Change Map

### Step 1 — `HttpOnly` Cookie BFF Routes, Role-Aware Middleware, Toast & Boundaries
- `src/lib/session-constants.ts` *(new)* — shared `SESSION_COOKIE_NAME`, cookie options, and lightweight JWT payload role decoder (no secret needed for UI routing; NestJS verifies cryptographic signature on every API call).
- `src/app/api/session/login/route.ts`, `register/route.ts`, `logout/route.ts` *(new)* — sets/clears `HttpOnly` cookie cleanly.
- `src/app/api/backend/[...path]/route.ts` *(new)* — authenticated BFF proxy forwarding `GET/POST/PATCH/DELETE` with `Authorization: Bearer <cookie>`.
- `src/proxy.ts` *(new)* — Next.js 16 route protection + `/admin` role guard.
- `src/components/ui/ToastProvider.tsx` *(new)* — global toast context mounted in `src/app/layout.tsx` (also fix `Cal.com` metadata in `layout.tsx`).
- `src/app/dashboard/error.tsx` & `src/app/dashboard/loading.tsx` *(new)* — error boundary & streaming skeleton.

### Step 2 — Upgrade API Client (`src/lib/saas-api.ts`), Types & Auth Pages
- Remove `localStorage` token usage completely; route authenticated requests through `/api/backend/*` and auth actions through `/api/session/*`.
- Add typed `ApiError` class (`statusCode`, `message`, `isAuthError`, `isNetworkError`) + `AbortSignal` support.
- Add `fetchPublicAssistant`, `fetchDashboardConversations`, `fetchDashboardMeetings`, and `logoutRequest`.
- Add `hasSmtpPassword?: boolean`, `compiledPromptLength?: number`, and `PublicAssistantMeta` in `src/types/saas.ts`.
- Update `/login` and `/register` to use `HttpOnly` session routes, honor `?next=` redirect, and fire error/success toasts.

### Step 3 — Multi-Tenant Public Receptionist (`/a/[slug]` & `/widget/[publicKey]`)
- `src/components/saas/TenantReceptionistLoader.tsx` *(new)* — fetches `fetchPublicAssistant(identifier)` with `AbortController`, handles Loading / 404 / Paused / Active states cleanly.
- `src/app/a/[slug]/page.tsx` & `src/app/widget/[publicKey]/page.tsx` — pass dynamic `slug` / `publicKey` param to `TenantReceptionistLoader`.
- `src/components/ReceptionistApp.tsx` (plus `useVoiceAssistant`, `ChatDrawer`, `InlineBookingCard`) — accept optional `assistantKey` & `brandName`, forward `assistantKey` to WS/Chat/Meetings APIs, and namespace visitor `localStorage` conversation ID per `assistantKey`.

### Step 4 — Live Customer Dashboard, Code-Splitting & Assistant Setup Polish
- `src/components/saas/CustomerDashboard.tsx` —
  - Lazy-load `AssistantSetupTab`, `InboxTab`, and `EmbedApiTab` via `next/dynamic`.
  - Parallel `Promise.all` fetch with `AbortController` + automatic `401` logout/toast/redirect.
  - Wire live `conversations` & `meetings` into `OverviewTab` and `InboxTab`, plus **Sign Out** button in sidebar footer.
- `src/components/saas/customer/AssistantSetupTab.tsx` —
  - Hosted link prefix `voice.velotexa.com/a/` with Copy & Open buttons.
  - Live `compiledPromptLength / 12,000 chars` capacity indicator in **Knowledge Base**.
  - `Saved (Encrypted)` badge on Custom SMTP password when `config.hasSmtpPassword === true`.
  - Success/error toasts on Save Changes and Send Test Email.

---

## 4. Implementation & Verification Checklist

- [x] **Step 1:** `HttpOnly` cookie BFF routes (`/api/session/*`, `/api/backend/[...path]`), role-aware `src/proxy.ts`, global `ToastProvider`, `layout.tsx` metadata fix, and `dashboard/error.tsx` + `loading.tsx`.
- [x] **Step 2:** Upgrade `src/types/saas.ts`, `src/lib/saas-api.ts` (`ApiError`, BFF cookie auth, `AbortSignal`, public + dashboard endpoints), and `/login` & `/register`.
- [x] **Step 3:** Build `TenantReceptionistLoader.tsx` and wire `/a/[slug]`, `/widget/[publicKey]`, and `ReceptionistApp` (Voice WS, Chat, Inline Booking).
- [x] **Step 4:** Code-split dashboard tabs (`next/dynamic`), wire parallel live data + Sign Out in `CustomerDashboard`, and apply Assistant Setup polish + toasts.
- [x] **Verification:** Run `npm run lint` and `npm run build` in `ai-voice-assistant-client` with zero errors or warnings.
