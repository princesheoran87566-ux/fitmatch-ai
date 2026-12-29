# FitMatch AI — System Architecture

> **Tagline:** "Find Your Perfect Fit."

## 1. Architectural Style
FitMatch AI follows **Clean Architecture** combined with **SOLID** principles inside a modular monorepo:
- **Presentation Layer (`frontend/`)**: Next.js 15 App Router, React 19, TypeScript, TailwindCSS v3, Framer Motion. Zero Bootstrap. Glassmorphic dark design system (`#0D0F14` canvas, `#1A1D24` secondary surfaces, `#FF6A00` primary accent, `#FFFFFF` ink/highlights).
- **Application / API Layer (`backend/src/modules/*`)**: Express 5 REST API organized by domain module (`auth`, `profile`, `bodyScan`, `catalog`, `recommend`, `wardrobe`, `scan`, `chat`, `compare`, `notifications`, `billing`, `admin`). Each module isolates:
  - `*.schema.ts` — Zod request validation contracts
  - `*.service.ts` — Pure business logic & orchestration (dependency-invertible)
  - `*.controller.ts` — HTTP transport mapping
  - `*.routes.ts` — Route registration, auth & rate-limit guards
- **Domain / AI Layer (`backend/src/modules/recommend/engine.ts`, `backend/src/utils/bodyAnalysis.ts`, `backend/src/modules/bodyScan/aiExtractor.ts`)**: Pure, deterministic TypeScript sizing math augmented by optional OpenAI, TensorFlow/MediaPipe pose pipelines, and Cloudinary image storage.
- **Infrastructure Layer (`backend/src/config/`, `backend/src/services/`)**: Prisma ORM (PostgreSQL), Redis caching/rate-limit/OTP store (with graceful in-memory fallback when Redis is absent in local/test runs), Cloudinary, Stripe, Nodemailer, Web Push.

## 2. High-Level Request & Data Flow

```mermaid
flowchart TD
    U[User Browser / Mobile Web] --> FE[Next.js Frontend]
    FE -->|REST + JWT + CSRF Cookie| API[Express API Gateway]
    API --> SEC[Helmet + CORS + Rate Limit + CSRF]
    SEC --> MOD[Domain Modules]
    MOD --> PG[(PostgreSQL via Prisma)]
    MOD --> RD[(Redis: Sessions / OTP / Cache)]
    MOD --> AI[AI Sizing Engine + Body Analysis]
    AI --> OAI[OpenAI / MediaPipe / TF.js]
    MOD --> CLD[Cloudinary Media Storage]
    MOD --> STR[Stripe Billing & Webhooks]
    MOD --> NOTIF[Email / Web Push / In-App]
```

## 3. Core Sizing Algorithm (`FitMatch Engine v2`)
Given a user's `BodyProfile`, `WardrobeItem` feedback history, preferred fit, and target `Product` + `SizeChart`:
1. **Effective Garment Dimension**: Adjusts each size-chart dimension (shoulder, chest, waist, hip, length, sleeve, inseam, foot length) by brand fit bias, stretch elasticity (`stretchPct`), fabric shrinkage factor (`shrinkFactor`), and category ease allowance (e.g., T-shirt vs Compression vs Oversized Hoodie).
2. **Weighted Distance Scoring**: Computes asymmetric penalties per body axis — being *too tight* penalizes heavier than *slightly relaxed* unless the user favors Slim/Compression fit.
3. **Wardrobe Calibration**: If the user saved garments (e.g., `H&M T-shirt L = Perfect` or `Nike Hoodie L = Too Tight`), the engine computes a per-user offset delta (in cm) and applies it across matching categories and brand sizing blocks.
4. **Return History Adjustment**: Historical `RETURNED` events with `TOO_SMALL` / `TOO_LARGE` reasons nudge the confidence score and risk band (`LOW`, `MEDIUM`, `HIGH`).
5. **Output**:
   - `recommendedSize`, `alternativeSizes`
   - `fitScore` (0–100) and `confidence` (0–100%)
   - `smartFit`: `VERY_TIGHT | TIGHT | PERFECT | LOOSE | OVERSIZED | VERY_LOOSE`
   - `stretchPrediction` & `shrinkPrediction`
   - `returnRisk`: `LOW | MEDIUM | HIGH`
   - Per-part human-readable `reasons[]` (`Shoulders fit perfectly`, `Chest slightly relaxed`, `Sleeves ideal`)

## 4. Security Architecture
- **Authentication**: Short-lived JWT access tokens (15m) + rotating refresh tokens stored hashed in PostgreSQL (`RefreshToken` table).
- **Passwords**: `bcryptjs` (cost 12).
- **OTP & Password Reset**: 6-digit cryptographically random OTP stored hashed with TTL in Redis/PostgreSQL, single-use, brute-force attempt limited.
- **Google OAuth**: Verified ID token flow (`/api/auth/google`) supporting standard Google Identity Services payloads.
- **CSRF Protection**: Double-submit cookie pattern (`X-CSRF-Token` header matching `fitmatch_csrf` cookie) on state-changing routes with safe exemption for signed webhook endpoints.
- **Hardening**: `helmet` CSP/HSTS headers, strict CORS allowlist, `express-rate-limit` tiered limiters (global, auth, AI/scan), Zod schema validation on every endpoint, centralized error sanitizer (no stack traces leaked in production).

## 5. Scalability & Deployment
- **Stateless API Containers**: Horizontal scaling behind Railway / Kubernetes load balancers with Redis-backed OTP/rate-limit/cache.
- **Frontend Edge Delivery**: Deployed to Vercel with static landing optimization and streaming dynamic routes.
- **Database**: PostgreSQL 16 with indexed composite keys on `(brandId, categoryId)`, `(productId, sizeLabel)`, `(userId, createdAt)`.
- **CI/CD**: GitHub Actions pipeline executing typecheck, Prisma schema validation, unit tests, and production builds for both workspaces.

## 6. Folder Structure
```text
fitmatch-ai/
├── .env.example
├── .github/workflows/ci.yml
├── docker-compose.yml
├── railway.json
├── docs/ARCHITECTURE.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── billing/
│   │   │   ├── bodyScan/
│   │   │   ├── catalog/
│   │   │   ├── chat/
│   │   │   ├── compare/
│   │   │   ├── notifications/
│   │   │   ├── profile/
│   │   │   ├── recommend/
│   │   │   ├── scan/
│   │   │   └── wardrobe/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/engine.test.ts
└── frontend/
    ├── Dockerfile
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── tailwind.config.ts
    ├── vercel.json
    └── src/
        ├── app/
        ├── components/
        └── lib/
```
