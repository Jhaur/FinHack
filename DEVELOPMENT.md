# TrustCart — Ecommerce Platform Development Log

## Project Overview

TrustCart is a clean, minimal ecommerce platform prototype focused on trust, transparency, and honest shopping. Built based on the business model document that identifies key pain points in Malaysian online shopping: cluttered UIs, fake reviews, pricing confusion, and poor quality control.

**Design Philosophy:** Option C (Simple & Honest Shopping) + Option A (Premium & Trusted Marketplace)
- Clean, distraction-free UI
- Transparent pricing with price history
- Verified-only reviews
- Curated seller marketplace with quality scores
- No fake discounts, no spam, no gamification

## Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend | React 19 + Vite | Fast dev, modern tooling, great DX |
| Styling | Tailwind CSS 4 | Utility-first, responsive out of the box |
| Routing | React Router v7 | Standard SPA routing |
| Icons | Lucide React | Clean, consistent icon set |
| Backend | TBD | Placeholder structure created |
| Database | TBD | Placeholder structure created |

## Workspace Structure

```
/
├── frontend/               # React + Vite application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── Layout.jsx        # Main layout with responsive nav
│   │   │   └── ProductCard.jsx   # Product card component
│   │   ├── pages/          # Page-level components
│   │   │   ├── Dashboard.jsx     # Overview with stats, categories, featured products
│   │   │   ├── SellerList.jsx    # All verified sellers
│   │   │   ├── SellerDetail.jsx  # Individual seller profile + their products
│   │   │   ├── ProductList.jsx   # All products with category filter & sort
│   │   │   ├── ProductDetail.jsx # Full product page with reviews & price history
│   │   │   ├── Cart.jsx          # Shopping cart with quantity management
│   │   │   └── Checkout.jsx      # Checkout form with mock payment
│   │   ├── data/
│   │   │   └── mockData.js       # All mock data (sellers, products, reviews, stats)
│   │   └── share/          # Shared scripts across frontend logic
│   │       ├── utils.js          # Utility functions (formatting, filtering, colors)
│   │       └── CartContext.jsx   # Cart state management (React Context)
│   └── ...
├── backend/                # Backend (placeholder)
│   └── share/              # Shared backend scripts (placeholder)
├── database/               # Database schemas & migrations (placeholder)
├── .kiro/steering/         # Kiro steering files
│   └── workspace-structure.md
├── Business model.docx     # Original requirements document
└── DEVELOPMENT.md          # This file
```

## Pages & Features Implemented

### 1. Dashboard (`/`)
- Welcome section
- Stats overview: total products, sellers, orders, revenue
- Category quick-links (6 categories)
- Featured products grid (4 items)
- Recent orders table with status badges
- Top categories bar chart

### 2. Seller List (`/sellers`)
- Grid of all verified sellers
- Shows: name, tier badge (premium/standard), rating, quality score, sales count
- Verified badge indicator
- Click-through to seller detail

### 3. Seller Detail (`/sellers/:id`)
- Full seller profile with avatar, description, categories
- Quality score display
- All products by this seller

### 4. Product List (`/products`)
- Full product grid with category filter pills
- Sort by: price (low/high), rating, reviews
- URL-based category filtering (supports `?category=Electronics`)
- Responsive 2/3/4 column grid

### 5. Product Detail (`/products/:id`)
- Large product image placeholder
- Price with discount display
- **Price history transparency** (shows historical prices)
- Feature tags
- Delivery estimate & free return badge
- Seller card with quality score link
- Quantity selector + Add to Cart
- Verified purchase reviews section

### 6. Cart (`/cart`)
- Cart items with quantity adjustment
- Remove items
- Order summary with subtotal, free shipping, 6% SST tax
- Sticky summary on desktop
- Empty cart state

### 7. Checkout (`/checkout`)
- Shipping information form (Malaysian addresses)
- Mock payment form (clearly labeled as demo)
- Order summary
- Success confirmation page with order ID

## Key Design Decisions

1. **Malaysian context**: RM currency, Malaysian states in checkout, SST tax (6%)
2. **Price transparency**: Every product shows price history — no fake discounts
3. **Verified reviews only**: All reviews marked as "Verified Purchase"
4. **Seller quality scores**: Numerical quality score (0-100) for each seller
5. **Tiered sellers**: Premium vs Standard seller badges
6. **Responsive design**: Works on laptop (main) and mobile (sub) via Tailwind responsive classes
7. **Gradient placeholders**: Colorful gradient backgrounds with initials instead of missing images
8. **No gamification**: No coins, daily check-ins, or spammy engagement — aligned with business model

## Running the Prototype

```bash
cd frontend
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Next Steps (Pending Confirmation)

- [ ] Backend API implementation (Node.js/Express or similar)
- [ ] Database schema design (PostgreSQL/MongoDB)
- [ ] Real image assets
- [ ] User authentication (login/register)
- [ ] Seller dashboard (product management)
- [ ] Search functionality with AI-powered intent
- [ ] Real payment gateway integration
- [ ] Order tracking system
- [ ] Review submission system
- [ ] Admin panel
