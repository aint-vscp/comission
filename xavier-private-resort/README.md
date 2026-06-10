# Xian Private Resort - Booking Platform

A high-end, Bali-inspired booking platform for Xian Private Resort in Angono, Rizal. Built with Next.js 14, Tailwind CSS, and Firebase.

## Features

### Frontend
- **Bali-Inspired Luxury Design** - Gold/Earth tones with elegant animations
- **Responsive Layout** - Optimized for all devices
- **Real-time Availability** - Check booking slots instantly
- **Step-by-Step Booking Flow** - Intuitive multi-step form
- **Dynamic Pricing** - Automatic weekday/weekend rate switching

### Backend (Zero Trust Payment System)
- **SMS Listener Pattern** - Automatic payment verification via bank SMS
- **Strategy Pattern Architecture** - Future-proof payment processor abstraction
- **Firebase Cloud Functions** - Serverless backend logic
- **Google Calendar Sync** - Automatic calendar blocking on confirmation
- **Email Notifications** - Beautiful HTML confirmation emails

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Storage, Cloud Functions)
- **Styling**: Custom Bali-inspired theme with Framer Motion animations
- **Payments**: Zero Trust SMS Verification (GCash/BDO)

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Configuration

### Environment Variables

Create `.env.local` with (see `.env.local.example`):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=xxx
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=xxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=xxx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=xxx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=xxx
NEXT_PUBLIC_FIREBASE_APP_ID=xxx
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
SMS_API_KEY=your_secure_random_key
```

### Deploy Cloud Functions

```bash
cd functions
npm install
npm run deploy
```

## Zero Trust Payment System

1. User creates booking → `LOCKED_PENDING` status (15-min hold)
2. User sends GCash/BDO payment
3. Android SMS Forwarder sends bank SMS to our endpoint
4. SMS Parser extracts Amount & Reference Number
5. User enters Ref Number → System verifies against logged transactions
6. If verified → Booking `CONFIRMED`, triggers Calendar & Email

## Pricing Structure

| Package | Time | 1-2 Pax | 3-5 Pax | 6-15 Pax |
|---------|------|---------|---------|----------|
| Day Tour | 10AM-5PM | ₱4,900 | ₱5,900 | ₱6,900 |
| Night Tour | 8PM-7AM | ₱5,900 | ₱6,900 | ₱7,900 |
| Overnight | 22 Hours | ₱9,900 | ₱11,900 | ₱13,900 |

**Weekend Surcharge:** +₱1,000 (Day/Night), +₱2,000 (Overnight)

---

Built with Next.js for Xian Private Resort

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
