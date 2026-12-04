# Mehta's Mobiles

**An online store for a Vadodara phone shop that specialises in open-box smartphones, with an AI shopping assistant, Razorpay checkout and OTP-verified doorstep delivery.**

**[Live demo →](https://mehtas-mobiles-platform-v-1-0-0-five.vercel.app)**

<p>
  <img src="docs/screenshot-desktop.jpg" alt="Mehta's Mobiles home page on desktop" width="72%">
  <img src="docs/screenshot-mobile.jpg" alt="Mehta's Mobiles home page on mobile" width="22%">
</p>

## The problem

Open-box phones are cheaper than new ones, but buyers worry about condition and returns. The shop needed a store that explains the open-box model clearly, takes payments online, and proves that the customer accepted the device at the door.

## What it does

**For shoppers**
- Browse by category and brand, search, wishlist and cart
- Razorpay checkout
- Live order tracking, with the delivery agent's location on a map
- **OTP handover:** the customer inspects the phone and only then shares a one-time code with the agent, which confirms delivery
- **Mehta Assistant:** an AI chat (Gemini) that answers questions about products, open-box condition, delivery and returns, and stays on topic

**For delivery agents** (`/driver`)
- Available and active orders, navigation, live location sharing while out for delivery
- Delivery can only be completed by entering the customer's OTP
- An internal AI helper that explains delivery procedures

**For the shop owner** (`/admin`)
- Products, categories, brands, inventory and banners
- Orders, delivery agents, shipments and delivery SLAs
- Coupons, reviews, users and analytics

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| UI | Tailwind CSS, Radix UI, Framer Motion |
| State | Zustand |
| Auth & data | Firebase Authentication, Firebase Realtime Database |
| Payments | Razorpay |
| AI | Google Gemini via the Vercel AI SDK |
| Email | Nodemailer (order and OTP emails) |
| Hosting | Vercel |

## Project structure

```
src/
  app/
    (store pages)     products, cart, checkout, orders/[id]/track, wishlist, account
    admin/            owner dashboard: products, orders, inventory, delivery, coupons…
    driver/           delivery agent app
    api/assistant/    AI assistant endpoint
    api/razorpay/     create and verify payments
  components/         Navbar, ProductCard, MehtaAssistant, home sections, ui/
  contexts/           AuthContext (Firebase Auth)
  lib/                firebase.ts, store.ts (Zustand), types.ts
```

## Run locally

Requirements: Node.js 20+, a Firebase project (Auth + Realtime Database), a Razorpay test account and a Gemini API key.

```bash
npm install
cp .env.example .env.local   # fill in your own keys; never commit this file
npm run dev                  # http://localhost:3000
```

## Author

Built by **Rudraksh Patel**: [portfolio](https://rudraksh-portfolio-cinematic.vercel.app) · [GitHub](https://github.com/progammer24052025-png)
