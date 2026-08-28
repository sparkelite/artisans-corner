# Artisan's Corner — Multi-Vendor Marketplace

**Live App:** https://artisans-corner-five.vercel.app
**Backend API:** https://artisans-corner-f4zx.onrender.com

A full-stack marketplace where standard users can become vendors, list handcrafted
products, and buyers can shop across multiple stores in one cart/checkout.

## Tech Stack
- **Frontend:** React (Vite), React Router, Context API + localStorage (cart & auth), Axios, Stripe.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose
- **Image storage:** Cloudinary
- **Payments:** Stripe (Payment Intents)

## Folder Structure
```
artisans-corner/
  backend/
    config/        # db.js, cloudinary.js
    models/        # User, Store, Product, Order, Review
    controllers/    # business logic
    routes/         # express routers
    middleware/      # auth (JWT), role check, multer upload, error handler
    server.js
  frontend/
    src/
      api/axios.js         # axios instance with JWT interceptor
      context/              # AuthContext, CartContext (localStorage)
      components/           # Navbar, ProtectedRoute, StarRating
      pages/                 # Home, ProductDetail, Cart, Checkout, Login,
                              # Register, BecomeSeller, SellerDashboard, Orders
      App.jsx
```

## Setup

### 1. Backend
```
cd backend
cp .env.example .env    # fill in MONGO_URI, JWT_SECRET, CLOUDINARY_*, STRIPE_SECRET_KEY
npm install
npm run dev              # http://localhost:5000
```

### 2. Frontend
```
cd frontend
cp .env.example .env    # fill in VITE_API_URL, VITE_STRIPE_PUBLISHABLE_KEY
npm install
npm run dev               # http://localhost:5173
```

### Required accounts (all have free tiers)
- MongoDB Atlas — https://www.mongodb.com/atlas
- Cloudinary — https://cloudinary.com
- Stripe — https://stripe.com (use test mode keys, e.g. card 4242 4242 4242 4242)

## Core Flows

**Become a Seller:** Any logged-in buyer can POST `/api/vendor/become-seller`
(button in the UI) to create a Store profile. This adds `"vendor"` to their
`roles` array — no separate signup needed.

**Product CRUD:** Vendors manage products at `/dashboard/seller`. Images are
uploaded via `multipart/form-data` straight to Cloudinary (`multer-storage-cloudinary`);
only the returned `secure_url` is stored in MongoDB.

**Cart:** Stored in React Context, mirrored to `localStorage` on every change,
so it survives page refreshes.

**Checkout:** 1) Shipping address form → 2) Stripe PaymentElement charges the
card → 3) On `succeeded`, frontend calls `POST /api/orders`, which **re-verifies
the PaymentIntent with Stripe**, recomputes prices from the DB, decrements
stock, and splits every line item into platform fee + vendor payout.

**Commission logic:** `PLATFORM_COMMISSION_PERCENT` in `.env` (default 5%).
For a $100 item: platform fee = $5, vendor payout = $95. Vendor payouts are
recorded on the `Store` document (`totalEarnings`, `totalSales`) rather than
transferred automatically — the assignment scope stops at simulated payouts.

**Reviews:** `POST /api/reviews` checks the buyer has a `paid` Order containing
that exact product before allowing a review (verified purchase only).

## Database Schema (relationships)
```
User ──1:1──> Store (owner)          [only if user became a vendor]
Store ──1:N──> Product
User(vendor) ──1:N──> Product
User(buyer) ──1:N──> Order
Order ──contains──> [ items: { product, vendor, store, price, qty,
                                platformFee, vendorPayout } ]
Product ──1:N──> Review
User(buyer) ──1:N──> Review   (only if they have a paid Order for that product)
```
See `schema-diagram.png` for the visual version.

## Demo Credentials
After deploying, register two accounts and paste their creds here, e.g.:
```
Demo Buyer:  dharsh06@gmail.com  / sparkelite123
Demo Vendor: priyacham04@gmail.com / priyacham  (already ran "Become a Seller")
```

## Security Notes
- No secrets are committed — `.env` is gitignored, `.env.example` shows required keys.
- Passwords hashed with bcrypt.
- JWT-based auth; `protect` + `requireRole` middleware guard vendor-only routes.
- Product ownership is checked server-side on every update/delete (a vendor
  cannot edit another vendor's product even if they guess the ID).
- Stripe PaymentIntent is verified server-side before an Order is ever created.
