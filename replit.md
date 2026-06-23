# Sri Krishna Grand

A full-stack restaurant website and food ordering platform for Sri Krishna Grand, Gadwal, Telangana. Premium dark theme with gold (#D4AF37) accents.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/sri-krishna-grand run dev` — run the frontend (port 22649)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — for HMAC auth tokens

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + TanStack Query + Framer Motion + Tailwind CSS v4
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Charts: Recharts (admin dashboard)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/db/src/schema/` — Drizzle ORM schema (source of truth for DB)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks + Zod schemas
- `artifacts/sri-krishna-grand/src/pages/` — all frontend pages
- `artifacts/sri-krishna-grand/src/components/` — shared components (Navbar, Footer, WhatsAppButton, SEO, UI)
- `artifacts/sri-krishna-grand/src/lib/` — context providers (CartContext, AuthContext)
- `artifacts/api-server/src/routes/` — all Express route handlers

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed React Query hooks + Zod schemas for both client and server
- Custom HMAC-SHA256 auth tokens (no JWT library needed), secret key from `SESSION_SECRET` env
- Cart stored in `localStorage` key `skg_cart`; auth token/user in `skg_auth_token` / `skg_auth_user`
- All API routes prefixed `/api`; `menu/featured` and `menu/today-specials` must be registered BEFORE `menu/:id` in the router to avoid wildcard capture
- WhatsApp integration for orders: wa.me/919876543210 with pre-filled cart message

## Product

**8 Pages:** Home (hero + featured + testimonials + offers section), Menu (full catalog with category tabs, search, veg/non-veg filter, cart add), Offers (coupon cards with one-click copy, loyalty rewards section), Reserve a Table (full form with time slots + guest picker, shows confirmation screen), Gallery (masonry grid with lightbox, category filter, placeholder Unsplash images), About (heritage story, mission/vision, chef profile, quality commitments), Contact (info cards + Google Maps embed + contact form), Cart (full checkout with delivery/pickup toggle, coupon validation, payment method selection, WhatsApp order option)

**Additional pages:** Order tracking (live status with progress stepper, 15s auto-refresh), Account (profile editor, order history, loyalty points), Admin dashboard (stats cards, revenue chart, orders/reservations/menu/customers management tables)

**DB:** users, categories (7), menu_items (25), orders, order_items, reservations, offers (5), gallery_images, testimonials (6), newsletter_subscribers, contact_messages

**Seeded data:** 7 categories, 25 menu items (Biryani, South Indian, North Indian, Chinese, Starters, Desserts, Beverages), 6 testimonials, 5 offer codes (BIRYANI20, FAMILY150, WEEKEND15, STUDENT10, WELCOME100), admin user

## Admin Access

- URL: `/admin`
- Email: `admin@srikrishnagrand.com`
- Password: `admin123`
- Login first at `/login`, then navigate to `/admin`

## User preferences

- Premium dark theme with gold (#D4AF37) accent throughout
- Restaurant: Sri Krishna Grand, Gadwal, Telangana, India
- WhatsApp: +91-9876543210
- All prices in Rs. (Indian Rupees)

## Gotchas

- Always register specific menu routes (`/featured`, `/today-specials`) BEFORE the wildcard `/:id` route or requests will 404
- Admin user must be seeded via POST /api/auth/register then have role updated in DB to 'admin'
- Orval-generated query hooks require `queryKey` when passing custom query options — use `getXxxQueryKey(id)` helpers
- `pnpm run dev` does not exist at the workspace root — use per-artifact scripts or restart_workflow

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
