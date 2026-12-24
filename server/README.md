# FoodExpress Backend

Node.js + Express + MongoDB (Mongoose) API for the FoodExpress frontend.

## Setup

```bash
cd server
npm install
cp .env.example .env   # Windows: copy .env.example .env
# edit .env (MongoDB URI, JWT secret, CLIENT_URL, owner credentials)
npm run seed           # creates owner, categories, 13 menu items, demo orders
npm run dev            # starts API with nodemon on http://localhost:5000
```

## Environment variables

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry, e.g. `7d` |
| `CLIENT_URL` | Vite client URL for CORS (default `http://localhost:5173`) |
| `NODE_ENV` | `development` or `production` |
| `OWNER_NAME` / `OWNER_EMAIL` / `OWNER_PASSWORD` / `OWNER_PHONE` | Owner credentials used by `npm run seed` |

## Response format

```json
{ "success": true, "message": "Menu items fetched", "data": [], "meta": {} }
```

Errors:

```json
{ "success": false, "message": "Validation failed", "details": [] }
```

## Endpoints (prefix `/api`)

### Health

- `GET /api/health`

### Auth

- `POST /auth/register` — customer registration
- `POST /auth/login` — login; returns `{ user, token }` and sets httpOnly cookie
- `POST /auth/logout` — logout (protected)
- `GET /auth/me` — current user (protected)
- `PUT /auth/profile` — update name/phone/address (protected)

### Menu

- `GET /menu` — `search`, `category`, `sort`, `page`, `limit`, `available`
- `GET /menu/:id`
- `POST /menu` — owner/admin; JSON body with `image` URL or multipart `image` file
- `PUT /menu/:id` — owner/admin
- `DELETE /menu/:id` — owner/admin

### Categories

- `GET /categories`
- `POST /categories` — owner/admin
- `PUT /categories/:id` — owner/admin
- `DELETE /categories/:id` — owner/admin (fails if items still use it)

### Cart

Guest requests send an `X-Guest-Cart-Id` header (8–64 alphanumeric/`_`/`-` chars). Authenticated carts are stored per user and merged from the guest cart on login. Prices and totals are always recalculated from `MenuItem` on the server.

- `GET /cart` — current user's or guest's cart (totals, item count, line totals)
- `POST /cart/items` — `{ menuItemId, quantity }` (quantity 1–99); adds or increments an item
- `PUT /cart/items/:menuItemId` — `{ quantity }` (1–99); sets quantity
- `DELETE /cart/items/:menuItemId` — removes one item
- `DELETE /cart` — clears the cart
- `POST /cart/merge` — protected; merges `{ guestId }` into the logged-in user's cart

### Orders

- `POST /orders` — place order; server validates items/prices and recalculates totals
- `GET /orders/my` — current user’s orders
- `GET /orders/my/:id` — current user’s single order
- `GET /orders/track/:orderNumber` — public tracking by `FE-####`
- `GET /orders` — owner/admin; `search`, `status`, `page`, `limit`
- `PATCH /orders/:id/status` — owner/admin; status: Pending, Preparing, On the way, Delivered, Cancelled

### Customers

- `GET /customers` — owner/admin; `search`, `page`, `limit`

### Contact

- `POST /contact` — public message
- `GET /contact` — owner/admin; `page`, `limit`

### Dashboard

- `GET /dashboard/stats` — owner/admin; totals, sales over time, top items, recent orders
- `GET /dashboard/carts` — owner/admin; active carts with `search`, `page`, `limit`
- `GET /dashboard/carts/:id` — owner/admin; single cart details

## Frontend

Set `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run both:

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd frontend && npm run dev
```

Seeded owner credentials are printed by `npm run seed` and come from `.env` (`OWNER_EMAIL` / `OWNER_PASSWORD`).
