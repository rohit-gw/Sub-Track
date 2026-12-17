# SubTrack — SaaS & Subscription Spend Manager

## 1. Project Name and Description
**SubTrack** is a full-stack MERN application designed to help individuals and small teams track recurring subscriptions, monitor normalized monthly and annual burn, set a monthly budget target, spot upcoming renewals before charges hit, and pause or cancel unused plans.

## 2. Features and Functionality
- **Spend Summary Dashboard & Budget Target:** Real-time calculation of normalized **Monthly Burn** (yearly plans divided by 12), **Annualized Spend**, active/paused/cancelled counts, renewals due within 7 and 30 days, and a persisted **Monthly Budget Target** with an over-budget warning banner.
- **Upcoming Renewals & Category Breakdown:** Highlights active subscriptions renewing in the next 7 days and visualizes monthly spend distribution across categories.
- **Full CRUD Management:** Create, edit, pause/reactivate, and delete subscriptions with client-side and server-side validation.
- **Search, Filter & Sort:** Filter by status (`active`, `paused`, `cancelled`) and category, search by name/provider/notes, and sort by nearest renewal, highest amount, or newest entry.
- **Structured Error Handling:** Consistent JSON API error responses for invalid payloads, malformed MongoDB IDs, and missing resources.

## 3. Technologies Used
- **Database:** MongoDB & Mongoose ODM
- **Backend:** Node.js, Express.js, CORS, dotenv
- **Frontend:** React.js (Vite), Fetch API, custom responsive CSS
- **Testing:** Node.js built-in test runner (`node:test`) & Supertest

## 4. Application Architecture
```text
subtrack/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/             # SummaryCards, UpcomingRenewals, Filters, Form, List
│   │   ├── constants/              # Shared categories, cycles, formatters
│   │   ├── services/api.js         # Centralized REST API client
│   │   ├── styles/app.css          # Responsive dashboard styling
│   │   └── App.jsx                 # Dashboard state & orchestration
│   └── vite.config.js              # Dev proxy (/api -> localhost:5000)
└── server/                         # Express + MongoDB backend
    ├── src/
    │   ├── config/db.js            # MongoDB connection setup
    │   ├── controllers/            # Route handlers & query logic
    │   ├── middleware/             # Input validation & centralized error handler
    │   ├── models/Subscription.js  # Mongoose schema & indexes
    │   ├── routes/                 # /api/subscriptions REST endpoints
    │   ├── utils/spendUtils.js     # Monthly/yearly normalization & summary math
    │   ├── app.js                  # Express app factory (testable without port binding)
    │   ├── server.js               # Server entry point
    │   └── seed.js                 # Sample data seeder
    └── tests/                      # Unit & API tests
```

### API Endpoints
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/subscriptions` | List subscriptions (`status`, `category`, `search`, `sort`) |
| `GET` | `/api/subscriptions/summary` | Spend totals, category breakdown, upcoming renewals |
| `GET` | `/api/subscriptions/:id` | Fetch single subscription |
| `POST` | `/api/subscriptions` | Create subscription (validated) |
| `PUT` | `/api/subscriptions/:id` | Update subscription (validated) |
| `PATCH` | `/api/subscriptions/:id/status` | Quick status change (`active` / `paused` / `cancelled`) |
| `DELETE` | `/api/subscriptions/:id` | Delete subscription |

## 5. Setup and Installation Instructions

### Prerequisites
- Node.js (v18+ recommended; tested on v24)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### Backend Setup
```bash
cd server
npm install
copy .env.example .env
```
Update `server/.env` if you are using a custom `MONGODB_URI`.

### Frontend Setup
```bash
cd client
npm install
```

## 6. Instructions to Run the Application

1. **Optional — Seed sample data:**
   ```bash
   cd server
   npm run seed
   ```
2. **Start the backend API** (runs on `http://localhost:5000`):
   ```bash
   cd server
   npm run dev
   ```
3. **Start the React frontend** (runs on `http://localhost:5173`):
   ```bash
   cd client
   npm run dev
   ```
4. **Run automated backend tests:**
   ```bash
   cd server
   npm test
   ```

## 7. Screenshots or Short Demonstration
- **Dashboard Summary, Budget Target, Upcoming Renewals & Category Breakdown:**

  ![SubTrack Dashboard Summary and Insights](image.png)

- **Search, Filters & Subscriptions Table:**

  ![SubTrack Filters and Subscriptions Table](image-1.png)

## 8. AI Development Experience (Code0)
During development in VS Code, the **Code0 (`frigga.code0`)** extension was used as an interactive pair-programming assistant across codebase comprehension, frontend feature implementation, validation review, and automated API testing:

- **How Code0 assisted during development:**
  - **Codebase understanding:** Used Code0 to trace and explain how `computeSummary` in `server/src/utils/spendUtils.js` normalizes monthly/yearly spend, filters active plans, and computes 7-day/30-day renewal windows, as well as how `client/src/components/SubscriptionForm.jsx` handles client-side validation and state resets.
  - **Feature implementation:** Used Code0 to design and wire a **Monthly Budget Target** feature across `client/src/App.jsx` (with `localStorage` persistence) and `client/src/components/SummaryCards.jsx` (displaying an over-budget warning banner when monthly burn exceeds the user's target).
  - **Validation & test expansion:** Used Code0 to review `server/src/middleware/validateSubscription.js` and add integration test cases for `PUT /api/subscriptions/:id` and `DELETE /api/subscriptions/:id` in `server/tests/api.test.js`, including debugging an `assert.match` regex assertion failure and Mongoose `.lean()` query stubbing.
- **What was independently verified:**
  - **Code & diff review:** Inspected all Code0 edits in `App.jsx`, `SummaryCards.jsx`, and `api.test.js` to confirm state initialization, `localStorage` error handling, and Mongoose `.lean()` query mocking matched the rest of the codebase.
  - **Automated test suite:** Ran `npm test` inside `subtrack/server` and verified all **12/12 tests** pass (4 `spendUtils` unit tests + 8 Express API & validation tests).
  - **Frontend build & UI verification:** Ran `npm run build` (`vite build`) in `subtrack/client` to verify zero bundle errors, and tested the live dashboard and budget warning UI in the browser (captured in Section 7 screenshots).

## 9. Specific Tasks Using Code0

1. **Task 1 — Application Understanding & Spend Normalization Verification**
   - **How Code0 helped:** Walked through `computeSummary`, `toMonthlyCost`, `toYearlyCost`, and `daysUntilRenewal` in `server/src/utils/spendUtils.js` alongside `client/src/components/SubscriptionForm.jsx`, clarifying how active-only aggregation, UTC calendar-day renewal windows, and currency rounding work.
   - **Independent verification:** Ran `npm test` in `subtrack/server` and checked all yearly-to-monthly rounding assertions (`1200 -> 100`, `1000 -> 83.33`, `4800 -> 400/mo`) and UTC day-count assertions.
   - **Outcome:** Confirmed `spendUtils.js` rounding and summary logic work as expected (**10/10** initial tests passing; no edits required).

2. **Task 2 — Monthly Budget Target Feature in React**
   - **How Code0 helped:** Implemented a persisted Monthly Budget Target setting in `client/src/App.jsx` (`localStorage` key `'subtrack:budgetTarget'`) and updated `client/src/components/SummaryCards.jsx` to show budget target status and an over-budget warning banner when monthly burn exceeds the target.
   - **Independent verification:** Reviewed the diffs in `App.jsx` and `SummaryCards.jsx`, ran `npm run build` (`vite build`) to verify the production bundle compiles with zero errors, and verified the live UI in the browser with seeded MongoDB data.
   - **Outcome:** Working Monthly Budget Target card and warning banner integrated cleanly into the dashboard.

3. **Task 3 — Validation Review & API Test Expansion (`PUT` and `DELETE`)**
   - **How Code0 helped:** Reviewed `server/src/middleware/validateSubscription.js`, `subscriptionRoutes.js`, and `subscriptionController.js`, then added `PUT /api/subscriptions/:id` and `DELETE /api/subscriptions/:id` tests to `server/tests/api.test.js`—catching and fixing payload validation requirements, Mongoose `.lean()` query stubbing, and an `assert.match` regular expression assertion.
   - **Independent verification:** Executed `npm test` inside `subtrack/server` after the final edit and confirmed every suite and assertion passed.
   - **Outcome:** Expanded backend test coverage to **12/12 passing tests** (4 `spendUtils` unit tests + 8 Express route/validation tests).

## Known Limitations
- **Single Currency (`INR`):** All subscription amounts are assumed to be in INR (`₹`) so monthly and annual totals can be aggregated without exchange-rate conversion.
- **Single-User Scope:** Authentication/multi-user accounts are intentionally omitted to keep the focus on core subscription management and clean MERN architecture.
- **Manual Renewal Dates:** `nextRenewalDate` is updated manually when editing a subscription rather than auto-advancing via a background cron job.
- **Client-Side Budget Target:** The Monthly Budget Target is stored in browser `localStorage` rather than a separate MongoDB user-settings collection.
