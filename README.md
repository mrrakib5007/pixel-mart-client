# PixelMart - Digital Product Marketplace (Client)

## Project Overview & Purpose
**PixelMart** is a multi-vendor digital product marketplace where independent creators (Sellers) publish and sell digital products - including website templates, UI kits, source code packages, graphics, illustrations, e-books, and software tools - while customers (Buyers) discover, purchase, review, and instantly download verified assets.

This repository contains the **Next.js (App Router) frontend** for PixelMart.

## Live URLs
- **Live Website (Client):** https://pixelmart-pro.vercel.app
- **Backend API (Server):** https://server-pixelmart-pro.vercel.app

## Key Features
- **Public Marketplace & Discovery:**
  - Responsive homepage with Hero search, Shop by Category (10 categories with live counts), 6 Featured Products, Trending Products, Featured Creators, Customer Reviews, How It Works, and Become a Seller CTA with Framer Motion animations.
  - Explore Products (`/products`) with URL-synced backend search, multi-filters (category, min/max price, rating, file type), sorting, and backend pagination.
  - Product Details (`/products/[id]`) with gallery, file metadata, order summary, and verified-purchaser reviews.
  - Creator Storefronts (`/creators/[id]`), About (`/about`), Contact Support (`/contact`), Privacy Policy (`/privacy-policy`), Terms & Conditions (`/terms`), and custom App Router `not-found`, `loading`, and `error` boundaries.
- **Authentication & Route Protection:**
  - Better Auth client (`better-auth/react`) with Email/Password registration & login, Google OAuth, ImgBB profile photo upload, and role-aware `ProtectedRoute` guards that preserve authenticated sessions on page reloads.
- **AI Product Recommendation:**
  - Interactive AI assistant on `/products` powered by the Express Gemini API (`POST /api/ai/recommend`) with graceful loading and error states.
- **Cart, Wishlist, Coupons & Stripe Checkout:**
  - Standalone Wishlist (`/wishlist`) and Checkout (`/checkout`) pages for Buyers, coupon validation with live suggestions, and Stripe Checkout flow (`/payment/success` with instant product download, `/payment/failed`, `/payment/cancelled`).
- **Role-Based Dashboards:**
  - **Buyer (`/dashboard/buyer`):** Overview analytics, My Purchases & instant downloads, My Reviews (create/edit/delete for purchased products only), and Profile.
  - **Seller (`/dashboard/seller`):** Overview & monthly charts, My Products (add, edit, archive, delete), Sales history, Earnings (90% creator share / 10% platform commission), Customer Reviews, and Store Profile.
  - **Admin (`/dashboard/admin`):** Platform Overview & MongoDB aggregation charts, User Management (role change, block/unblock), Seller Applications approval, Product moderation, Order & Payment auditing, Review moderation, Coupon & Discount management (`/dashboard/admin/coupons`), and Support Messages Inbox (`/dashboard/admin/messages`).

## NPM Packages Used
### Dependencies
- `next` (`16.5.3`) - React App Router framework
- `react` (`19.3.1`) & `react-dom` (`19.3.1`) - UI library
- `better-auth` (`1.7.31`) - Authentication client with `inferAdditionalFields`
- `lucide-react` (`1.94.0`) - Icon library
- `motion` (`15.0.3`) - Framer Motion animations
- `react-hot-toast` (`2.6.1`) - Toast notifications

### DevDependencies
- `tailwindcss` (`4.3.3`) & `@tailwindcss/turbopack` (`4.3.3`) - Utility-first CSS
- `daisyui` (`5.8.3`) - UI component theme layer
- `typescript` (`^5`), `@types/node`, `@types/react`, `@types/react-dom`
- `eslint` (`^10`), `eslint-config-next` (`16.5.3`), `babel-plugin-react-compiler` (`1.0.0`)

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `client/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
