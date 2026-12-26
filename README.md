# منجرة البواب | Al-Bawab Furniture

A complete bilingual (**Arabic RTL default** + **English LTR**) e-commerce platform and custom woodworking management dashboard for **Al-Bawab Furniture (منجرة البواب)** in **Al-Husn, Irbid, Jordan** (Est. **2003** · Phone: **0795680293**), built with React, TypeScript, Tailwind CSS v4, Express, Firebase Firestore, and Firebase Authentication.

---

## Features / المزايا الرئيسية

- **Bilingual RTL/LTR Storefront**: Arabic default (`dir="rtl"`) with Cairo & Amiri typography, English toggle (`dir="ltr"`), and prices in **Jordanian Dinar (د.أ / JOD)**.
- **Two Clearly Separated Services**:
  - **Custom Furniture (`تفصيل حسب الطلب`)**: Kitchens, bedrooms, living rooms, dining rooms, wooden doors, wardrobes & closets, wooden libraries, and any bespoke woodworking — quoted individually via Custom Request or Appointment forms (not fixed-price checkout).
  - **Ready-to-Buy Wooden Products (`منتجات خشبية جاهزة`)**: 7 dedicated categories (small tables, wooden chandeliers, shelves & accessories, wall decor, tools & essentials, wooden gifts, outdoor products) with predefined options, JOD prices, cart, wishlist, and Cash-on-Delivery checkout.
- **Full Customer Experience**: Home, Shop (search, category filter, price slider, sorting), Product Details, Persistent Cart Drawer, Cash-on-Delivery Checkout, Order Confirmation, **Order Tracking**, **Custom Furniture Requests**, **Appointments** (including requested service), About, Contact, FAQ, Privacy Policy, Terms & Conditions.
- **Private Admin Dashboard (`/admin` or `/#/admin`)**: Hidden from all public navigation, menus, homepage, and footer. Protected by **Google Sign-In** and strict Firestore Security Rules:
  - Live Firestore KPI overview
  - Non-destructive **Seed Ready-to-Buy Catalog** (7 categories + 14 clearly flagged demo items using `{ merge: true }`)
  - Product & Category CRUD
  - Order Management (search, frozen `orderItems` snapshots, atomic status updates syncing tracking)
  - Appointments & Custom Requests Management (requested service highlight, quotes, rescheduling, internal notes)
  - Customer Records & Store Settings + Admin User Management
- **Source Code ZIP Export**: Download the complete clean source archive directly from `/api/export-zip`.

---

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure Firebase:
   - Ensure `firebase-applet-config.json` contains your Firebase Web App credentials (`projectId`, `appId`, `apiKey`, `authDomain`, `firestoreDatabaseId`, `storageBucket`).
   - Enable **Google Sign-In** under Firebase Authentication.
   - Deploy `firestore.rules` to your Firestore database (see `DATABASE_SETUP.md`).
3. Start the full-stack server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## Creating the First Admin Account Securely

No passwords are ever hardcoded or stored in frontend code.

1. Open `/firestore.rules` and verify the `isBootstrappedAdmin()` email matches the verified Google account of the store owner (currently `joulybawab6@gmail.com`).
2. Navigate directly to the private Admin URL: `/admin` (or `/#/admin`). No link to this dashboard appears on any public customer page.
3. Click **تسجيل الدخول عبر Google / Sign in with Google** and sign in with the verified owner Google account.
4. Once signed in, open **Overview** and use **Seed Ready-to-Buy Catalog** to populate the 7 ready-to-buy categories and 14 demo wooden items using non-destructive `{ merge: true }` writes.
5. To grant admin access to additional staff, copy their Firebase Auth **UID** (displayed on the Access Denied screen when they sign in) and add them inside **Admin → Settings → Authorized Administrators (`adminUsers`)**.

---

## Note on Demo Inventory

All initial sample products are explicitly flagged with `isDemo: true` and display the **منتج تجريبي / Demo Item** marker so they can be easily edited, hidden, or replaced with real inventory from the Admin Dashboard. Orders, appointments, custom requests, customers, and KPIs use **100% real Firestore data** with zero mock fallbacks.
