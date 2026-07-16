# 📦 Inventory Management API

![Node.js](https://img.shields.io/badge/Node.js-18.x-green)
![Express](https://img.shields.io/badge/Express-4.19-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)
![Redis](https://img.shields.io/badge/Redis-Caching-red)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)
![License](https://img.shields.io/badge/License-MIT-yellow)

A production-grade **REST API** for managing product inventory, suppliers, categories, and purchase/sale orders — built with **Node.js, Express, PostgreSQL (Prisma ORM), and Redis**. Designed around real inventory operations: stock never changes without an auditable `StockLog`, and order fulfillment moves stock atomically inside a database transaction.

## Why this isn't a CRUD toy

- **Stock integrity via transactions** — every stock change (manual adjustment or order fulfillment) runs inside a `prisma.$transaction`, preventing race conditions between concurrent orders.
- **Full audit trail** — a dedicated `StockLog` table records every unit added/removed and why, so inventory discrepancies are traceable.
- **Role-based access control** — `ADMIN`, `MANAGER`, `STAFF` roles gate who can create products, delete suppliers, or fulfill orders.
- **Cache-aside pattern with Redis** — product reads are cached with TTL; writes actively invalidate affected cache keys instead of waiting for expiry.
- **Two-tier rate limiting** — a strict limiter on `/auth/*` (brute-force protection) and a general limiter on the rest of the API, both backed by Redis so limits hold across multiple app instances.

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18, Express.js |
| Database | PostgreSQL, Prisma ORM |
| Caching / Rate limiting store | Redis (ioredis) |
| Auth | JWT (access + refresh tokens), bcrypt |
| Validation | Zod |
| File uploads | Multer + Cloudinary |
| Logging | Winston + Morgan |
| Docs | Swagger / OpenAPI |
| Containerization | Docker, docker-compose |
| Testing | Jest, Supertest |

## Architecture

```
Client → Helmet/CORS → Rate Limiter → Router → Validate (Zod) → Authenticate (JWT)
       → Authorize (RBAC) → Controller → Service (business logic + transactions)
       → Prisma → PostgreSQL          ↘ Redis (cache / rate-limit store)
       → Global Error Handler → JSON response
```

**MVC + Service layer:** Controllers stay thin (parse request → call service → shape response). All business logic — stock math, transaction boundaries, cache invalidation — lives in `services/`, so it's unit-testable independent of Express.

## Folder Structure

```
inventory-management-api/
├── prisma/
│   ├── schema.prisma       # User, Product, Category, Supplier, Order, OrderItem, StockLog
│   └── seed.js
├── src/
│   ├── config/              # db, redis, logger, cloudinary, swagger
│   ├── controllers/         # thin HTTP handlers
│   ├── services/            # business logic, transactions, caching
│   ├── middlewares/         # auth, validate, rateLimiter, upload, error
│   ├── routes/
│   ├── validations/         # Zod schemas
│   ├── utils/                # ApiError, ApiResponse, token helpers
│   ├── app.js
│   └── server.js
├── tests/
├── Dockerfile
├── docker-compose.yml
├── postman_collection.json
└── .env.example
```

## Getting Started

### Option A — Docker (recommended)
```bash
cp .env.example .env          # fill in JWT secrets + Cloudinary keys
docker-compose up --build
docker-compose exec app npx prisma migrate deploy
docker-compose exec app npm run seed
```
API available at `http://localhost:5000`, docs at `http://localhost:5000/api-docs`.

### Option B — Local
```bash
npm install
cp .env.example .env          # point DATABASE_URL/REDIS_URL at local instances
npx prisma migrate dev
npm run seed
npm run dev
```

Seeded admin login: `admin@inventory.com` / `Admin@123`

## API Overview

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register user |
| POST | `/api/v1/auth/login` | Public | Login, returns access + refresh token |
| POST | `/api/v1/auth/refresh` | Public | Rotate access token |
| GET | `/api/v1/products` | Auth | List products (pagination, search, low-stock filter) |
| POST | `/api/v1/products` | Admin/Manager | Create product (with optional image upload) |
| POST | `/api/v1/products/:id/stock` | Admin/Manager | Adjust stock with audit reason |
| POST | `/api/v1/orders` | Auth | Create purchase/sale order |
| PATCH | `/api/v1/orders/:id/status` | Admin/Manager | Approve/fulfill — moves stock transactionally |
| POST | `/api/v1/suppliers` | Admin/Manager | Add supplier |

Full request/response schemas: `/api-docs` (Swagger UI) or `postman_collection.json`.

## Testing
```bash
npm test
```

## Production Best Practices Implemented
- Multi-stage Docker build (smaller final image, no dev dependencies shipped)
- Non-root user in container
- Health check endpoint for orchestrators (`/health`)
- Graceful shutdown on SIGTERM/SIGINT (drains connections, disconnects Prisma)
- Structured JSON logs in production, human-readable logs in dev
- Centralized error handler that normalizes Prisma error codes (P2002, P2025, P2003)
- Input validation on every mutating route before it touches a controller

## Future Improvements
- Add Redis-backed idempotency keys for order creation
- Move to event-driven low-stock alerts (webhook/email when quantity ≤ reorderLevel)
- Add refresh-token rotation with a `RevokedToken` table
- CI pipeline (GitHub Actions) running lint + tests on every PR

## Likely Interview Questions on This Project
1. How do you prevent two concurrent sale orders from overselling the same stock?
2. Why is `StockLog` append-only instead of just trusting `Product.quantity`?
3. Walk through what happens, step by step, when an order status moves to `FULFILLED`.
4. Why cache at the product level instead of caching the whole list endpoint response for longer?
5. How would you scale this if traffic grew 50x — what breaks first?
6. Why separate access and refresh tokens instead of one long-lived JWT?
7. How does the rate limiter behave if you run 3 instances of this API behind a load balancer?

## License
MIT
