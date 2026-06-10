# Daneyah's Place - Booking Platform

A production-ready booking platform for **Daneyah's Place**, a dual-unit private resort featuring The Aqua Pavilion (for large groups) and The Skyview Cabin (for intimate escapes).

## Features

- **Dual-Unit Booking System**: Separate availability calendars for each unit
- **Dynamic Pricing Calculator**: Automatic tier selection based on guest count
- **GCash Payment Integration**: Secure payment processing via PayMongo API
- **Soft Lock System**: 15-minute date holds during payment
- **Webhook-Driven Confirmations**: Automatic booking confirmation on successful payment
- **Responsive Design**: Elegant UI with Emerald Green (#0a3d2e), Gold (#d4af37), and Cream (#f9f7f2) theme

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS with custom theme
- **Backend**: Next.js API Routes, Firebase Cloud Functions
- **Database**: Firebase Firestore
- **Payments**: GCash via PayMongo API
- **State Management**: Zustand

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase project
- PayMongo account (for GCash payments)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/daneyahs-place.git
   cd daneyahs-place
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your Firebase and PayMongo credentials:
   ```env
   # Firebase Client SDK
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # Firebase Admin SDK
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_CLIENT_EMAIL=your_service_account_email
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

   # GCash/PayMongo Configuration
   GCASH_PUBLIC_KEY=pk_test_xxx
   GCASH_SECRET_KEY=sk_test_xxx
   GCASH_WEBHOOK_SECRET=whsk_xxx

   # Application URL
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)

2. Enable Firestore Database

3. Deploy Firestore rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

4. Deploy Firestore indexes:
   ```bash
   firebase deploy --only firestore:indexes
   ```

5. Deploy Cloud Functions:
   ```bash
   cd functions
   npm install
   npm run deploy
   ```

### PayMongo/GCash Setup

1. Sign up for a PayMongo account at [paymongo.com](https://paymongo.com)

2. Get your API keys from the dashboard

3. Set up the webhook endpoint:
   - URL: `https://yourdomain.com/api/webhooks/gcash`
   - Events: `source.chargeable`, `source.cancelled`, `source.expired`

4. Copy the webhook secret to your environment variables

## Project Structure

```
daneyahs-place/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── booking/       # Booking endpoints
│   │   │   ├── webhooks/      # Payment webhooks
│   │   │   ├── availability/  # Calendar availability
│   │   │   └── receipt/       # PDF receipt generation
│   │   ├── booking/           # Booking pages
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── booking/           # Booking form components
│   │   ├── layout/            # Header, Footer
│   │   └── ui/                # Reusable UI components
│   ├── lib/
│   │   ├── firebase/          # Firebase configuration
│   │   ├── payment/           # Payment providers
│   │   ├── constants.ts       # Pricing & config
│   │   ├── booking.ts         # Booking logic
│   │   └── store.ts           # Zustand store
│   └── types/                 # TypeScript definitions
├── functions/                  # Firebase Cloud Functions
└── public/                    # Static assets
```

## Pricing Structure

### The Aqua Pavilion (3rd-4th Floor)
- **Capacity**: Up to 25 guests
- **Day Tour (8am-6pm)**: ₱11,800 - ₱15,800
- **Night Tour (8pm-6am)**: ₱12,800 - ₱16,800
- **Overnight (21 hrs)**: ₱21,800 - ₱27,800

### The Skyview Cabin (5th Floor)
- **Capacity**: Max 10 guests
- **Overnight (2pm-11am)**: ₱8,800 (1-6 pax)
- Extra guests: ₱750/adult

### Additional Fees
- Extra Adult: ₱750/person
- Extra Child (above 3 y/o): ₱500/child
- Pet Fee: ₱350/pet
- Beer Corkage: ₱150/case
- Hard Liquor Corkage: ₱100/bottle
- Security Deposit: ₱1,000 (refundable)

## Payment Flow

1. **Create Booking**: User fills form, booking saved with `PENDING` status
2. **Create GCash Source**: Payment source created via PayMongo API
3. **Soft Lock**: Date locked for 15 minutes during payment
4. **User Redirected**: To GCash checkout page
5. **Webhook Received**: `source.chargeable` event triggers payment capture
6. **Confirmation**: Booking status updated to `CONFIRMED`, date permanently blocked
7. **Notification**: Confirmation email sent to guest

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/booking/create` | POST | Create new booking |
| `/api/booking/[id]` | GET | Get booking details |
| `/api/availability` | GET | Check date availability |
| `/api/webhooks/gcash` | POST | Handle payment webhooks |
| `/api/receipt/[ref]` | GET | Generate PDF receipt |

## Development

### Running with Firebase Emulators

```bash
npm run firebase:emulators
```

### Building for Production

```bash
npm run build
```

### Deploying

1. Deploy to Vercel:
   ```bash
   vercel deploy --prod
   ```

2. Deploy Firebase Functions:
   ```bash
   npm run deploy:functions
   ```

## Security Considerations

- All API routes validate input data
- Webhook signatures are verified using HMAC-SHA256
- Environment variables store sensitive credentials
- Firestore rules restrict unauthorized access
- Security deposit handled separately from booking total

## License

Private - All rights reserved.

## Contact

For inquiries about this project, contact: book@daneyahsplace.com
