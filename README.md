# GreenBasket – Smart Grocery Marketplace & Delivery System (Client)

GreenBasket is a premium grocery marketplace web application built for **Assignment 10 (Category 07)**.  
This repository contains the **frontend (client)** built with Next.js App Router, TypeScript, Tailwind CSS, and a real backend API integration.

## Live URL
- Frontend Live Site: `https://your-greenbasket-client.vercel.app` (replace after deployment)
- Backend API Base URL: `https://your-backend-domain.com/api/v1`

## Project Purpose
GreenBasket helps users shop fresh groceries online with a smooth, modern experience.  
It supports role-based dashboards for:
- **Admin** (manage managers, stores, categories, products, orders, transactions)
- **Store Manager** (manage assigned store products and orders)
- **Customer** (browse/shop, cart, checkout, orders, profile, AI grocery assistant)

## Key Features
- Responsive premium UI (mobile, tablet, desktop)
- Animated hero slider and modern landing page sections
- Dynamic products and categories (API-ready)
- Shop page with search, filters, sorting, and pagination
- Protected product details with intended-route redirect to login
- Better Auth client integration (email/password + Google login)
- Registration with role selection (**Customer / Store Manager only**)
- Password validation and forgot/reset password pages
- Cart management and checkout flow
- SSLCommerz payment initiation through backend API
- Role-based dashboards (Admin / Store Manager / Customer)
- Dashboard analytics charts (Recharts) using backend data
- Gemini AI Grocery Assistant chat UI connected to backend endpoint
- Loading states, error handling, empty states, and custom 404 page

## Technologies Used
- Next.js 16 (App Router)
- TypeScript (strict mode)
- Tailwind CSS v4
- Framer Motion
- Lucide React
- TanStack Query (React Query)
- React Hook Form
- Zod
- Sonner (toast notifications)
- Recharts
- Better Auth (client)

## NPM Packages
Main packages used in this project:
- `next`
- `react`, `react-dom`
- `typescript`
- `tailwindcss`
- `framer-motion`
- `lucide-react`
- `@tanstack/react-query`
- `react-hook-form`
- `@hookform/resolvers`
- `zod`
- `sonner`
- `recharts`
- `better-auth`
- `clsx`
- `tailwind-merge`
- `class-variance-authority`

## Environment Variables
Create a `.env.local` file in the `client` folder (do not commit it).

```bash
NEXT_PUBLIC_APP_NAME=GreenBasket
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_AUTH_BASE_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

A template is provided in `.env.example`.

## Setup & Run Locally
1. Clone the repository
   ```bash
   git clone https://github.com/mdshafayet546-boop/GreenBasket-client.git
   cd GreenBasket-client
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Configure environment variables
   ```bash
   cp .env.example .env.local
   ```
   Then update `.env.local` with your backend URLs.

4. Run the development server
   ```bash
   npm run dev
   ```

5. Open the app
   - `http://localhost:3000`

## Build for Production
```bash
npm run build
npm run start
```

## Important Notes
- This frontend expects a real backend for authentication, orders, dashboard stats, payments, and AI responses.
- No secret keys should be stored in the frontend.
- Admin registration is not publicly available in the UI.

## GitHub Repository
- Client Repo: https://github.com/mdshafayet546-boop/GreenBasket-client.git
