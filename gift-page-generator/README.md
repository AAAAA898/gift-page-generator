# GiftForge — Personalized Digital Gift Page Generator

A mobile-first monorepo for creating one-time paid, personalized digital gift pages.

## Stack

- **Frontend:** React + Vite → Cloudflare Pages
- **Backend:** Node.js + Express → Railway / Render
- **Development DB:** SQLite (`better-sqlite3`)
- **Future DB:** replace the database adapter with Postgres/Supabase/Neon
- **Payments:** Razorpay Checkout (test mode)
- **Themes:** Piano/Heart, Spider-Man, Anime, Minimal Elegant, Retro Bollywood

### Pricing in this starter

Designed as an impulse-friendly Indian price ladder:

- **₹49** — Piano/Heart, Minimal Elegant
- **₹79** — Spider-Man, Anime, Retro Bollywood

Music is included in the price; there is no separate music add-on. The customer can keep the theme's curated default or paste their own YouTube URL.

Change the prices in `backend/src/themes/index.js`.

## Project structure

```text
/
├── frontend/
│   ├── src/
│   │   ├── data/themes.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── themes/
│   │   │   ├── piano-heart.js
│   │   │   ├── spider-man.js
│   │   │   ├── anime.js
│   │   │   ├── minimal-elegant.js
│   │   │   └── retro-bollywood.js
│   │   ├── config.js
│   │   ├── db.js
│   │   ├── server.js
│   │   └── validation.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```


## Futuristic glass + motion system

The UI is now **dark, glassmorphic and motion-first**:

- Frosted glass surfaces with `backdrop-filter`, layered borders and depth shadows
- Animated gradient mesh + subtle particle/stars background
- Per-theme neon accent variables that recolor the interface
- Framer Motion page/step transitions, reveal animations and micro-interactions
- 3D tilt-like theme-card hover using Framer Motion transforms
- Animated live preview updates and staggered photo entrance
- Glass shimmer/pulsing orb while a paid gift is being generated
- Reduced-motion fallback via `prefers-reduced-motion`
- Generated gift pages include entrance cascade, photo hover/parallax-like movement and theme-specific motion

### Motion dependency

```bash
npm install -w frontend
```

The frontend uses `framer-motion` and keeps animation effects transform/opacity based where possible for smoother mobile performance.

## 1. Local setup

Requirements: Node.js 20+ recommended.

```bash
git clone <YOUR_REPOSITORY_URL>
cd gift-page-generator
npm install
```

Copy environment files:

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
```

Set the same Razorpay **test** Key ID in both env files:

```env
# frontend/.env
VITE_API_URL=http://localhost:4000
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
```

```env
# backend/.env
PORT=4000
FRONTEND_URL=http://localhost:5173
PUBLIC_BASE_URL=http://localhost:4000
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_test_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
DATABASE_URL=file:./data/gifts.db
```

Then:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:4000`

Admin: `http://localhost:4000/admin`

## 2. Razorpay test keys

Create/sign into your Razorpay account and switch the Dashboard to **Test Mode**.

Open **Account & Settings → API Keys → Generate Key** and copy the test Key ID and Key Secret.

Razorpay explicitly says the Key Secret is server-only; it must never be placed in browser JavaScript or committed to GitHub.

Official docs:
- Standard Checkout: https://razorpay.com/docs/developer-tools/integrations/standard-checkout/
- Node integration: https://razorpay.com/docs/payments/server-integration/nodejs/integration-steps/

This starter creates Orders on the server, verifies the payment signature using HMAC-SHA256, and only then enables `/api/generate`.

For production, also configure a Razorpay webhook and verify its `X-Razorpay-Signature` using the webhook secret. The env variable is included now so the project is ready for that next step.

## 3. Payment flow

```text
Frontend
   │
   ├── POST /api/create-order {theme}
   │             │
   │             └── Razorpay Orders API
   │
   ├── Razorpay Checkout
   │             │
   │             └── returns order_id + payment_id + signature
   │
   ├── POST /api/verify-payment
   │             │
   │             └── server HMAC-SHA256 verification
   │
   └── POST /api/generate {form, paymentId}
                 │
                 └── requires verified payment record
                       ↓
                   generate nanoid
                       ↓
                   render theme
                       ↓
                   save HTML + metadata
                       ↓
                   /gift/:id
```

The backend uses the order ID stored in its own database for signature verification rather than trusting a browser-supplied order ID.

## 4. GitHub

Before pushing, verify secrets are not tracked:

```bash
git status
git grep -n "rzp_test_" -- ':!*.env.example'
```

Initialize and push:

```bash
git init
git add .
git commit -m "Initial GiftForge app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gift-page-generator.git
git push -u origin main
```

Never commit `.env`. The root `.gitignore` excludes it.

## 5. Cloudflare Pages — frontend

Cloudflare Pages supports Vite/React deployments from a Git repository.

In Cloudflare:

1. Open **Workers & Pages**.
2. Create an application → Pages.
3. Import the GitHub repository.
4. Set the project/root directory to `frontend` if the dashboard asks for one.
5. Build command: `npm run build`
6. Output directory: `dist`
7. Add environment variables:
   - `VITE_API_URL=https://YOUR-RAILWAY-DOMAIN`
   - `VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx`
8. Deploy.

Cloudflare's React Pages documentation uses `npm run build` and `dist` for this deployment style.

Important: only the Razorpay **Key ID** belongs in the frontend. Never put `RAZORPAY_KEY_SECRET` there.

## 6. Railway — backend

Recommended production layout:

```text
GitHub repo
   ├── frontend → Cloudflare Pages
   └── backend  → Railway
```

In Railway:

1. Create a new project.
2. Deploy from the GitHub repository.
3. Configure the service root directory as `backend` if needed.
4. Railway detects the Node application.
5. Add these variables in the service's **Variables** tab:

```env
NODE_ENV=production
PORT=4000
FRONTEND_URL=https://YOUR-PAGES-DOMAIN.pages.dev
PUBLIC_BASE_URL=https://YOUR-RAILWAY-DOMAIN
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_test_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
DATABASE_URL=file:./data/gifts.db
```

6. Generate a public Railway domain.
7. Put that URL into `PUBLIC_BASE_URL` and `VITE_API_URL` on Cloudflare Pages.
8. Redeploy both services.

Railway's current Express deployment docs support GitHub deployment and service environment variables.

### SQLite vs Postgres

SQLite is intentionally used for development simplicity. The database layer is isolated in `backend/src/db.js`.

For a real multi-instance production deployment, move to Postgres. Railway can provision PostgreSQL and expose its connection string through `DATABASE_URL`. A clean next step is to replace the current adapter with a Postgres adapter using the same exported functions:

```text
createOrderRecord()
getOrder()
markOrderVerified()
getVerifiedPayment()
createGift()
getGift()
incrementGiftView()
listGifts()
```

That keeps the routes and templates unchanged.

## 7. Render alternative

The backend can also run on Render as a normal Node web service.

Use:

```text
Build command: npm install
Start command: npm start
```

Set the same backend environment variables as Railway and use the Render service URL as `PUBLIC_BASE_URL`.

For persistent production storage, use Postgres rather than local SQLite.

## 8. Security checklist before real launch

- [ ] Add authentication to `/admin` — **currently intentionally unauthenticated**
- [ ] Add a real Razorpay webhook endpoint and verify `X-Razorpay-Signature`
- [ ] Use Postgres for persistent multi-instance storage
- [ ] Add idempotency around payment/gift generation
- [ ] Confirm Razorpay payments are captured before fulfilment
- [ ] Add stricter per-IP/user limits to all public write endpoints
- [ ] Add request logging/monitoring without logging secrets
- [ ] Add abuse protection for image payloads and total request size
- [ ] Consider object storage (R2/S3) for photos instead of putting base64 inside HTML
- [ ] Add admin authentication/authorization
- [ ] Add a privacy/retention policy for uploaded photos
- [ ] Restrict CORS to the exact production frontend origin
- [ ] Add automated tests for signature verification, validation and payment idempotency

## 9. Notes on uploaded images

The browser resizes images and attempts to compress each to under 280KB before sending. The backend additionally rejects oversized image data URLs.

For a larger production system, move photos to Cloudflare R2/S3/Supabase Storage and store only URLs in the database.

## 10. Notes on generated HTML

The five theme files are self-contained functions. Each accepts:

```js
{
  recipientName,
  senderName,
  message,
  photos,
  songUrl
}
```

The server escapes text and validates URLs before calling the template, and the theme files escape their values again as defense in depth.

The generated HTML is stored in SQLite alongside the gift metadata so `/gift/:id` can serve it directly.

## 11. Admin

Open:

```text
https://YOUR-BACKEND-DOMAIN/admin
```

The page lists:

- gift ID
- theme
- recipient
- occasion
- creation date
- payment ID
- view count

**Important:** `/admin` has no authentication in this starter. Treat it as a development-only feature until auth is added.


## Music behavior

Each theme ships with a different default soundtrack:

- Piano/Heart → soft romantic piano
- Spider-Man → Spider-Man theme
- Anime → Sakura instrumental
- Minimal Elegant → soft piano
- Retro Bollywood → Retro Bollywood search/preset

The create form lets the customer switch presets or paste their own YouTube URL.

Generated pages use the official YouTube embedded player rather than an invisible/background player. This matters because YouTube's current policies prohibit using a background player to play audiovisual content and require the player to remain visible; YouTube also documents the IFrame embed/player API for this use case. citeturn0search0turn0search1turn0search2

Razorpay's standard domestic pricing is currently described as 2% + 18% GST on the platform fee (2.36% effective), so the ₹49/₹79 ladder keeps the checkout psychologically small while still leaving room for payment processing costs. Actual merchant pricing can vary by account/payment method. citeturn0search5turn0search6
