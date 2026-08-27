# Sales Order Management System

A full-stack Sales Order Management dashboard built with **React + Tailwind CSS** (frontend) and **Node.js + Express + MongoDB/Mongoose** (backend). Supports search, multi-field filtering, sorting, and server-side pagination on a potentially very large orders collection.

---

## 1. Project Overview

This project lets a sales team:
- Browse all sales orders in a searchable, filterable, sortable, paginated table.
- View full order details (customer, sales agent, products, prices, total).
- Create new orders by selecting a customer, sales agent, and one or more products.
- Update an order's status (Pending → Processing → Completed / Cancelled) with confirmation.
- View dashboard summary stats (total orders, revenue, customers, products, etc).

All heavy lifting (search, filter, sort, pagination, aggregation reports) is done **in MongoDB**, not in React — so the UI stays fast even with millions of order records.

---

## 2. Features

- Server-side search (customer name / email / phone / order ID)
- Combinable filters: status, city, sales agent, min/max amount, date range
- Server-side sorting (customer name, total amount, order date, status — asc/desc)
- Server-side pagination with page/limit/total metadata
- Order details modal with line items, snapshot pricing, and status update (with confirmation)
- Create Order form with dynamic product rows, live total calculation, and validation
- JWT authentication with bcrypt password hashing, protected API routes
- Dashboard with order/revenue/customer/product counts and status breakdown
- MongoDB aggregation reports: Top 10 Customers, Inactive Customers (30+ days), Sales Agent Performance
- Clean error/loading/empty states, responsive mobile-friendly UI
- Seed script with realistic sample data

---

## 3. Tech Stack

**Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios
**Backend:** Node.js, Express.js, JWT, bcryptjs
**Database:** MongoDB, Mongoose

---

## 4. Folder Structure

```
sales-order-management/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Customer.js
│   │   ├── Product.js
│   │   └── Order.js                # items embedded as OrderItem subdocuments
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── orderController.js
│   │   ├── customerController.js
│   │   ├── productController.js
│   │   └── dashboardController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── customerRoutes.js
│   │   ├── productRoutes.js
│   │   └── dashboardRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect + role authorize
│   │   └── errorMiddleware.js      # 404 + centralized error handler
│   ├── services/
│   │   └── orderService.js         # aggregation pipelines (list + 3 reports)
│   ├── utils/
│   │   ├── ApiError.js
│   │   └── asyncHandler.js
│   ├── seed/
│   │   └── seed.js
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/             # Navbar, Sidebar, OrderTable, SearchBar,
    │   │                            # FilterPanel, SortDropdown, Pagination,
    │   │                            # OrderDetails, OrderForm, StatusBadge,
    │   │                            # LoadingSpinner, EmptyState, ErrorMessage,
    │   │                            # ProtectedRoute
    │   ├── pages/                  # Login, Dashboard, Orders, CreateOrder
    │   ├── layouts/                # DashboardLayout
    │   ├── services/               # api.js (axios), orderService, resourceService
    │   ├── hooks/                  # useDebounce, useOrders
    │   ├── utils/                  # format.js (currency/date)
    │   ├── context/                # AuthContext
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    ├── package.json
    └── .env.example
```

---

## 5. Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### Backend

```bash
cd backend
npm install
cp .env.example .env      # then edit .env with your own values
npm run seed               # populates sample data (~60 orders)
npm run dev                 # starts on http://localhost:5000
```

To seed a larger dataset (~2000 orders) for testing pagination at scale:
```bash
npm run seed -- --large
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_BASE_URL=http://localhost:5000/api
npm run dev                 # starts on http://localhost:5173
```

Login with the seeded admin account:
```
Email:    admin@example.com
Password: password123
```

---

## 6. Environment Variables

**backend/.env**
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/sales_order_management
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**frontend/.env**
```
VITE_API_BASE_URL=http://localhost:5000/api
```

Never commit real `.env` files — only `.env.example` is checked in.

---

## 7. Database Structure

| Model    | Key Fields |
|----------|------------|
| User     | name, email, password (hashed), role (`admin` \| `manager` \| `sales_agent`) |
| Customer | name, email, phone, city, assignedTo → User |
| Product  | name, category, price, stock |
| Order    | customer → Customer, createdBy → User, status, items[], totalAmount, createdAt |
| OrderItem (embedded in Order.items) | product → Product, productName (snapshot), quantity, price (snapshot) |

**Why OrderItem is embedded, not a separate collection:** an order and its line items are always read/written together, so embedding avoids an extra `$lookup` on every list/detail query. The `price` (and `productName`) is copied onto the item at the moment the order is created, so an order's historical total is **never affected** by a later change to `Product.price`. This directly satisfies requirement #6 ("old orders keep their original price even if the product's current price changes").

---

## 8. API Documentation

All routes except `/api/auth/login` and `/api/auth/register` require:
```
Authorization: Bearer <jwt_token>
```

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/register` | Create a new user |
| GET  | `/api/auth/me` | Get current logged-in user |
| GET  | `/api/orders` | List orders — search, filters, sort, pagination |
| GET  | `/api/orders/:id` | Get single order with full details |
| POST | `/api/orders` | Create a new order |
| PUT  | `/api/orders/:id/status` | Update an order's status |
| GET  | `/api/orders/reports/top-customers` | Top 10 customers by spend |
| GET  | `/api/orders/reports/inactive-customers` | Customers with no orders in 30+ days (or ever) |
| GET  | `/api/orders/reports/agent-performance` | Per-agent customers/orders/revenue |
| GET  | `/api/customers` | List customers (search + light pagination) |
| GET  | `/api/products` | List products (search + light pagination) |
| GET  | `/api/dashboard/summary` | Dashboard card stats |
| GET  | `/api/dashboard/agents` | List of sales agents (for dropdowns) |

### Sample Requests

**Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

**Search + filter + sort + paginate orders**
```
GET /api/orders?page=1&limit=10&search=John&status=Completed&city=Nagpur&sortBy=totalAmount&order=desc
```

**Create an order**
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
        "customer": "<customerId>",
        "createdBy": "<agentId>",
        "status": "Pending",
        "items": [{ "product": "<productId>", "quantity": 2 }]
      }'
```

**Update order status**
```bash
curl -X PUT http://localhost:5000/api/orders/<orderId>/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"Completed"}'
```

### Response Shape (list endpoints)
```json
{
  "success": true,
  "data": [ /* array of orders */ ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalRecords": 240,
    "totalPages": 24
  }
}
```

---

## 9. MongoDB Aggregation Tasks (SQL → MongoDB)

- **Task A — Top 10 Customers:** `$match` (exclude cancelled) → `$group` + `$sum` on `totalAmount` per customer → `$sort` desc → `$limit 10` → `$lookup` customer → `$project`.
- **Task B — Inactive Customers (30+ days / never ordered):** `$lookup` customer→orders → `$filter` orders where `createdAt >= now-30d` → keep customers whose filtered `recentOrders` array is empty (covers both "no recent order" and "never ordered").
- **Task C — Sales Agent Performance:** `$group` orders by `createdBy` → `$sum` revenue, `$sum` order count, `$addToSet` customer ids → `$lookup` user → `$project` totalCustomers/totalOrders/totalRevenue → `$sort` revenue desc.

All three are implemented in `backend/services/orderService.js` and exposed via the `/api/orders/reports/*` routes.

---

## 10. Performance Considerations (1,000,000+ orders)

- **Indexes:** `customer`, `createdBy`, `status`, `createdAt`, `totalAmount`, and a compound `{status, createdAt}` index on `Order`; text/city indexes on `Customer`; text index on `Product`. Run `db.orders.explain("executionStats").find(...)` to verify indexes are actually used (`IXSCAN`, not `COLLSCAN`).
- **Server-side everything:** search, filtering, and sorting run inside a single MongoDB aggregation pipeline (`$match` → `$sort` → `$facet`) so React never receives more than one page of rows.
- **`$facet` for count + data in one round trip** avoids two separate queries (one for the page, one for the total count).
- **Field projection:** the `$project` stage in the list query only returns the fields the table actually displays — not entire documents with nested arrays.
- **Why large `$skip` gets slow:** offset-based pagination (`skip(N).limit(L)`) still has to walk and discard the first `N` documents from the index before returning results — at page 50,000 with `limit=20`, MongoDB scans ~1,000,000 documents just to throw them away. This gets linearly worse the deeper you paginate.
- **Cursor / keyset pagination fix:** instead of `page number`, pass the **last seen sort key** (e.g. `createdAt` + `_id` of the last row) and query `{ createdAt: { $lt: lastSeenDate } }` with the same sort + `limit`. Because the sort field is indexed, MongoDB can jump straight to that point in the index (`IXSCAN` start bound) instead of scanning from the beginning — turning an O(N) skip into an O(log N) index seek. This project ships with offset pagination for simplicity (and because the UI shows page numbers), but a production system with millions of orders should switch the "Next" action to cursor-based pagination.

---

## 11. Seed Data

`backend/seed/seed.js` creates:
- 6 users (1 admin, 1 manager, 4 sales agents) — all with password `password123`
- 40 customers (300 with `--large`) across 8 cities
- 30 products across 5 categories
- 60 orders (2000 with `--large`) with randomized dates over the last 120 days, randomized statuses, and 1–4 line items each (price snapshotted from the product at seed time)

Run with `npm run seed` (or `npm run seed -- --large`).

---

## 12. Assumptions

- `OrderItem` is modeled as an embedded subdocument on `Order.items` rather than a separate top-level collection (see section 7 for rationale).
- Authentication is intentionally simple (email/password + JWT) since the assignment scope is order management, not a full user-management system.
- `POST /api/auth/register` is left open (not admin-only) to make local testing/seeding easier — in a real production system this route should be restricted to admins.
- Currency is displayed in INR (₹) for demonstration; this is purely a display-layer formatting choice (`utils/format.js`) and doesn't affect stored numeric values.

## 13. Known Limitations

- Pagination is offset-based (page numbers), not cursor-based — fine for demo/interview purposes, but should be swapped for keyset pagination at real production scale (see section 10).
- No file/image uploads for products.
- No automated test suite (unit/integration tests) is included — this was out of scope for the assignment but would be a natural next step.
- Role-based route restriction (`authorize` middleware) exists but most routes currently just require `protect` (any logged-in user) rather than a specific role, to keep the demo usable end-to-end without needing to juggle multiple accounts.

---

## 14. Final Testing Checklist

- [ ] `npm run seed` runs without errors and prints login credentials
- [ ] Backend starts (`npm run dev`) and `GET /api/health` returns `200`
- [ ] Login with seeded admin account returns a JWT
- [ ] `GET /api/orders` (with token) returns paginated data + correct `pagination` object
- [ ] Search by customer name / email / phone / order id all return correct results
- [ ] Each filter (status, city, agent, min/max amount, date range) works alone and combined with others
- [ ] Sorting by customer name / amount / date / status works both ascending and descending
- [ ] Changing page number returns the correct slice of data
- [ ] Order details modal shows correct customer, agent, items, and snapshot prices
- [ ] Updating an order's status requires confirmation and reflects immediately in the table
- [ ] Create Order form validates required fields and blocks submission until valid
- [ ] Creating an order calculates item + order totals correctly and snapshots product price
- [ ] Dashboard cards and status breakdown match actual data in MongoDB
- [ ] Invalid order ID, not-found order, invalid status, and missing fields all return meaningful 4xx errors
- [ ] Requests without a valid JWT are rejected with 401 on protected routes
- [ ] UI is usable on a mobile-width viewport (sidebar collapses, table scrolls horizontally)

---

## 15. Deploying to GitHub, Vercel & Render

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step guide: pushing to GitHub, setting up a free MongoDB Atlas cluster, deploying the backend to Render, and deploying the frontend to Vercel.
