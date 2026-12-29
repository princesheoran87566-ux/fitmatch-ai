# FitMatch AI

> **"Find Your Perfect Fit."**

AI-powered clothing size recommendation platform that helps shoppers discover their exact size across every clothing brand (H&M, Nike, Uniqlo, Zara, Adidas, Levi's, Ralph Lauren, Puma, Patagonia, Lululemon) across 17 categories.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, TailwindCSS, Framer Motion, Lucide Icons
- **Design System**: Dark Glassmorphism (`#0D0F14` background, `#1A1D24` secondary, `#FF6A00` primary, `#FFFFFF` accent)
- **Backend**: Node.js, Express, TypeScript, REST API, Zod validation, JWT access/refresh rotation, CSRF, Helmet, Rate Limiting
- **Database & Cache**: PostgreSQL 16 + Prisma ORM, Redis 7 (with transparent in-memory fallback)
- **AI & Media**: FitMatch Multi-Factor Sizing Engine, 3-View MediaPipe/TF.js Body Scan Extractor, OpenAI Stylist Chatbot, Cloudinary Storage
- **Payments & Alerts**: Stripe Billing & Webhooks, Nodemailer Email, Web Push, In-App Notifications
- **Deployment**: Docker / Docker Compose, Vercel (`frontend/vercel.json`), Railway (`railway.json`), GitHub Actions (`.github/workflows/ci.yml`)

## Quick Start (Local)
```bash
# 1. Start PostgreSQL + Redis + Backend + Frontend via Docker
docker compose up --build

# Or run separately in dev mode:
# Backend
cd backend && npm install && npx prisma generate && npm run prisma:seed && npm run dev

# Frontend
cd frontend && npm install && npm run dev
```

## Demo Accounts (Seeded)
- **User**: `alex@fitmatch.ai` / `DemoFit@2026!`
- **Admin**: `admin@fitmatch.ai` / `AdminFit@2026!`

## Verification Commands
```bash
# Backend
cd backend && npx prisma validate && npm run typecheck && npm test && npm run build

# Frontend
cd frontend && npm run typecheck && npm run build
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full architecture and algorithm documentation.
