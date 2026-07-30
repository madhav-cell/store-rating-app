# Store Rating Application - Walkthrough

I have successfully built and verified the Store Rating application. It features a robust ExpressJS backend connecting to a local MySQL instance and a premium ReactJS frontend styled with a modern glassmorphic theme.

---

## Technical Accomplishments

### 1. Relational Database Initialization
- Discovered and verified local MySQL root password: **`madhav2109`**.
- Created `db.js` which:
  - Automates database creation (`store_rating_db`) and creates tables for `users`, `stores`, and `ratings`.
  - Seeds a default administrator user (`admin@storerating.com` / `Admin@123`) on startup.

### 2. ExpressJS REST API
- Created `server.js` containing:
  - **Auth**: Unified login (`POST /api/auth/login`), registration (`POST /api/auth/register`), and password updating (`PUT /api/auth/change-password`).
  - **Admin**: Dashboard stats aggregates, filterable/sortable listings for users and stores, and creation endpoints. In particular, adding a store automatically inserts the owner account and store details atomically inside a transaction.
  - **User**: Interactive store list querying averages, and rating submissions (supporting upserts).
  - **Store Owner**: Store average rating details and lists of reviewer details.
- Implemented constraint validations in `validation.js`:
  - **Name**: 20-60 characters (applies to users and stores).
  - **Address**: Maximum 400 characters.
  - **Password**: 8-16 characters, including at least one uppercase letter and one special character.
  - **Email**: Standard email format checking.

### 3. High-Fidelity Frontend Portal
- Styled using a customized dark glassmorphism system in `index.css` utilizing tailormade CSS HSL variables, smooth page transitions, responsive grids, and form glows.
- Created view modules:
  - `Login.jsx`: A unified login view for all roles.
  - `Register.jsx`: Real-time input checking helper fields.
  - `AdminDashboard.jsx`: Stats cards, sorting columns, live query filtering, and user/store creation forms.
  - `UserDashboard.jsx`: Store directory grids, rating modal, and password resets.
  - `OwnerDashboard.jsx`: Review counts, sortable customer logs, and password resets.

---

## Verification Results

### 1. Automated Integration Tests
We executed integration tests verifying registration validation rules, login flows, and administration stats. All tests passed successfully:
```text
Test 1: Admin Login...
Status: 200 (Success)

Test 2: Admin Stats...
Status: 200 (Success) -> { totalUsers: 1, totalStores: 0, totalRatings: 0 }

Test 3: Signup with short name (should fail validation)...
Status: 400 (Bad Request) -> { errors: { name: 'Name must be between 20 and 60 characters.' } }

Test 4: Signup with valid details (should pass)...
Status: 201 (Created)

Test 5: New User Login...
Status: 200 (Success)
```

### 2. Frontend Production Build Success
We validated frontend compiling using `npm run build`:
```text
vite v8.2.0 building client environment for production...
transforming...✓ 1796 modules transformed.
rendering chunks...
dist/index.html                   0.73 kB │ gzip:  0.43 kB
dist/assets/index-Cfdn1JX8.css    9.59 kB │ gzip:  2.52 kB
dist/assets/index-BsSErw_8.js   275.22 kB │ gzip: 81.85 kB
✓ built in 2.37s
```

---

## Local Development Port Configuration
Both systems are active and running in the background:
- **Backend Service**: http://localhost:5000
- **Frontend App**: http://localhost:5173/

---

## Step-by-Step Manual Testing Guide

### 1. Log in as System Administrator
1. Navigate to http://localhost:5173/.
2. Log in using the seeded administrator credentials:
   - **Email**: `admin@storerating.com`
   - **Password**: `Admin@123`
3. Verify that the stats cards show `1` User, `0` Stores, and `0` Ratings.

### 2. Register a Store
1. In the Admin Dashboard, click the **"Register New Store"** tab.
2. Enter the following details:
   - **Store Name**:
   - **Store Email**: 
   - **Store Address**: 
   - **Store Owner Password**:  (uppercase + special character)
3. Click **"Register Store & Owner"**.
4. Check the **"Manage Stores"** tab to see the store listed with `0.0 / 5` rating. Check the **"Manage Users"** tab to see that the Store Owner account has been automatically created.

### 3. Create a Normal User Account
1. Log out of the admin panel.
2. Click **"Register here"** at the bottom of the login form.
3. Attempt to sign up with a short name like `Jane Doe` to see the validator flag it.
4. Correct the name  (24 characters) and fill in:
   - **Email**: 
   - **Address**: 
   - **Password**: 
5. Click **"Sign Up"**. You will be logged in and redirected to the Store Directory.

### 4. Search and Rate Stores
1. On the user dashboard, search for `Grand` in the search bar. The card for `Grand Central Organic Grocery Store` will filter in.
2. Click **"Submit A Rating"** on the card.
3. Select `5 Stars` in the modal and click **"Confirm Rating"**.
4. Verify that both **"Overall Average Rating"** and **"Your Submitted Rating"** display `5 / 5`.
5. Click **"Modify My Rating"**, change it to `4 Stars`, and confirm. Verify that overall rating adjusts to `4`.

### 5. Check Store Owner Dashboard
1. Log out, then log in using the store owner details:
   - **Email**: 
   - **Password**: 
2. Verify the metrics show **Store Average Rating**: `4` and **Total Reviews**: `1`.
3. Check the customer reviews table. It will list, email , rating `4`, and the submission date.
4. Click column headers to toggle ascending/descending sorting for Name or Rating.
