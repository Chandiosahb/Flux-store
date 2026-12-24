# FLUX STORE — Vercel project

A responsive black-and-gold storefront with product categories, search, cart, COD checkout, order storage, owner email alerts, and a protected admin dashboard.

## Included
- `index.html` + `src/`: customer storefront
- `admin.html`: admin dashboard
- `api/`: Vercel serverless API routes
- `supabase/schema.sql`: database setup and starter products
- Cash on Delivery only. Online card/wallet payment is not configured.
- Delivery: Rs. 250 below Rs. 5,000; free at Rs. 5,000 or above.
- Open-parcel is recorded as a request, not a guarantee.

## Required setup before the live store can work

1. Create a Supabase project at https://supabase.com.
2. In Supabase, open SQL Editor, paste all of `supabase/schema.sql`, and run it.
3. In Supabase Authentication > Users, create an account for the authorized owner email `pubg3370330333@gmail.com`. Set a password privately in Supabase. Do not put the password in this project.
4. In Supabase Project Settings > API, copy the Project URL, anon/publishable key, and service_role key.
5. Create a Resend account at https://resend.com and create an API key. For reliable production delivery, verify a domain you control and use a sender address on that domain. The onboarding sender is suitable only for limited testing.
6. Upload this whole project folder to a GitHub repository, then import that repository into Vercel.
7. In Vercel > Project > Settings > Environment Variables, add all values from `.env.example`. Use the same Supabase URL in both URL variables. Keep `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` server-only; never add a `VITE_` prefix to them.
8. Redeploy after adding variables.
9. Open `/` for the store and `/admin.html` for admin sign-in.

## Security notes
- Admin API routes verify the Supabase access token and require the exact allowlisted email.
- Admin access is restricted in server code to `pubg3370330333@gmail.com`.
- Never share the Supabase service-role key, Resend key, or admin password.
- Public visitors can read active products and submit COD orders. They cannot call admin routes without an authenticated allowlisted account.
- This starter validates stock and price on the server. For a high-volume store, move order creation and stock deduction into a PostgreSQL transaction/RPC to prevent simultaneous orders overselling the same last item.
- Add a privacy policy, terms, shipping/returns policy, and verify courier arrangements before accepting real customer orders.
- No online payment gateway is included because no merchant account is configured.

## Local preview
Install Node.js, then run:
```bash
npm install
npm run dev
```
For Vercel deployment, import the complete folder/repository; do not upload only `index.html` or the backend files individually.
