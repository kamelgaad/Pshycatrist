# UnsaidMind

45-minute sessions with a psychiatrist, by chat or video. To rename it, change the name in `src/lib/brand.ts`.

## Run it

Needs Node 24 or later. Nothing else: with no `DATABASE_URL`, Postgres runs inside the app.

```sh
npm install
cp .env.example .env.local   # fill in the five secrets
npm run dev                  # http://localhost:3000
```

It starts with invented psychiatrists. Open http://localhost:3000/dev/screens to see every screen in one click, or sign in as `client@demo.test`, `dr-meera-demo@demo.test` or `admin@demo.test`; the password is `DEMO_PASSWORD` in `.env.local`. To see a session room, book as the client, choose "Pay and start the session now", then open the same address as the psychiatrist in a private window. Set `DEV_COUNTRY=US` to see another country's price.

| Command | What it checks |
| --- | --- |
| `npm test` | Slots, prices, encryption, and booking and refund rules on a real Postgres |
| `npm run test:e2e` | Two people booking, paying, chatting and on video, in Edge (`E2E_BROWSER=chrome` for Chrome) |
| `npm run typecheck`, `npm run lint` | Code |

## How it fits together

- **Website and API** (`src/`): Next.js on Render, behind Cloudflare.
- **Realtime** (`realtime/server.ts`): a small WebSocket service for presence and call setup. It stores nothing. Copies share messages through Redis.
- **Files in chat**: photos and PDFs up to 5 MB, encrypted in the database and opened only by the two people in the session. Photos are redrawn in the browser first, which removes the location. Files are not virus scanned.
- **Video**: straight between the two browsers, encrypted. Cloudflare TURN relays it when a firewall blocks that.
- **Database**: Postgres on Supabase, used only as a database: its public API is locked out of every table. A database rule makes double booking impossible.
- **Payments** (`src/lib/payments/`): Dodo or Razorpay, chosen by `PAYMENT_PROVIDER`.
- **Prices** (`src/lib/pricing.ts`): one per country, with the average and source each came from.

## Preview

`render.preview.yaml` puts one small service online before bookings open. With `PREVIEW=1`, bookings are closed, unless `BOOKINGS_OPEN=1`, Dodo is in live mode and `DODO_TAX_CATEGORY` is set. Then anyone can book, and the site runs its own timed job every 5 minutes. `npm start` also runs live chat and video inside the website, so keep it to one copy; more copies need the separate realtime service. Google sign-in works once its two keys are set, email and password accounts once `RESEND_API_KEY`, `EMAIL_FROM`, `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are, Google Analytics once `GA_MEASUREMENT_ID` is, and search engines may list the public pages.

## Go live

1. **Payments.** Dodo's published policy excludes medical services and marketplaces. Get written approval from compliance@dodopayments.com, or use Razorpay, before taking money. The site makes its own fixed-price products in Dodo. Before live mode, ask Dodo which tax category to use and put it in `DODO_TAX_CATEGORY`. While `PREVIEW=1` and Dodo is in test mode, addresses in `ADMIN_EMAILS` can book and pay with test cards.
2. **Supabase.** Create a project in Singapore. Under Connect, copy the **Session pooler** address, put in the password, add `?sslmode=verify-full` to the end, and give it to Render as `DATABASE_URL`. The free plan has no backups and pauses when idle, so move to Pro before real clients.
3. **Render.** Set `SUPPORT_EMAIL`, `DODO_TAX_CATEGORY` and the TURN keys on the existing service, then point its blueprint at `render.yaml`. That adds two paid services and leaves the site in preview. Do every other step, then set `PREVIEW` to `0`. For Razorpay, also add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`.
4. **Cloudflare.**
   - Point `www` at `unsaidmind` and `live` at `unsaidmind-realtime`, both proxied, SSL mode Full (strict).
   - Add a request header transform rule on `www` that sets `x-origin-secret` to `ORIGIN_SECRET`. Without it the site answers 403 once `PREVIEW` is off.
   - Turn on IP Geolocation: prices depend on it.
   - Create a Realtime TURN key.
5. **Webhooks.** Point the payment company at `https://www.yourdomain/api/webhooks/dodo` (or `/razorpay`).
6. **Google sign-in.** In Google Cloud, make an OAuth web client whose redirect address is `https://www.yourdomain/api/auth/callback/google`, and set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
7. **Google Analytics.** Set `GA_MEASUREMENT_ID`. It loads only on public pages, only after a visitor agrees.

Keep `DATA_ENCRYPTION_KEY` somewhere safe outside Render. Without it, stored chats can't be read.

## Not built yet

Two-factor sign-in for psychiatrists and admins, payouts to psychiatrists, days off, prescriptions, and an account deletion button. The privacy and terms pages need a lawyer in each country you open.

## "What's on your mind?" pages

The text is in `src/lib/topics.ts`. A page is a draft until a psychiatrist has checked it and it has `reviewed: true`. The site says "Checked by a psychiatrist" and names nobody, so keep their written approval on file. After changing the text, have it checked again. The live site and the sitemap leave drafts out.
Google Analytics is never loaded on these pages (`src/lib/counted.ts`).

## Blog

Each post is a file in `src/lib/posts/`. `{source-id}` after a sentence links to a study in `sources.ts`. A post is a draft until it has the same `reviewed` field as above.
Drafts show locally and stay off the live site, the sitemap and `/llms.txt`. Google Analytics isn't loaded on posts; use Google Search Console to see which ones people find.
The sheet for the psychiatrists is `review/UnsaidMind blog review sheet.docx`.
