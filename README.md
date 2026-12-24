# Yogeshwari Poli Bhaji Kendra — Database-driven website

React + Vite + Supabase project. Netlify hosts the frontend; Supabase provides database, admin authentication and image storage.

## Included
- Customer website with live product list and published daily menus.
- Website ordering and WhatsApp enquiry links.
- One administrator login (Supabase Auth).
- Admin dashboard: orders, order status, payment verification, products/prices, daily lunch/dinner menu, business settings, logo/hero/UPI QR image uploads.
- Direct UPI QR / UPI ID details. UPI is **manually verified** by admin; no gateway integration is included.
- Netlify SPA configuration.

## 1. Create Supabase project
1. Create a project at https://supabase.com/.
2. Open SQL Editor and run all of `supabase/schema.sql`.
3. In Authentication → Users, create one admin user with your email and a strong password.
4. In SQL Editor, assign the single admin role to that user (replace the email):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'YOUR_ADMIN_EMAIL';
   ```
   This role must be in app_metadata (`raw_app_meta_data`), not user_metadata, because database policies trust only app_metadata. Sign out and sign in again after changing the role.
5. In Project Settings → API, copy Project URL and anon/public key.

If saving a daily menu reports `permission denied for table daily_menus`, run this in the Supabase SQL Editor. These SQL grants make the API operations available to the roles; the existing row-level security policies still restrict menu changes to admins:
   ```sql
   grant select on public.daily_menus to anon, authenticated;
   grant insert, update, delete on public.daily_menus to authenticated;
   ```
   Also confirm the signed-in admin user has `app_metadata.role = admin` as described above, then sign out and back in so the session receives the updated role.

## 2. Configure locally
1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```
4. Customer site: local Vite URL. Admin: append `/admin`.

## 3. Configure business UPI
1. Sign in at `/admin`.
2. Open Website & UPI settings.
3. Enter the exact UPI ID and account display name used by the business.
4. Upload the official UPI QR image (PNG/JPG/WebP).
5. Save settings.
6. Place a small test order and verify the UPI QR/ID and amount instructions before announcing online payments.

**Payment safety:** This version does not automatically verify UPI payments. Customers can select UPI, but admin must verify receipt in the bank/UPI app and then mark the order's payment status as `paid`. A screenshot or UTR entered by a customer is not proof of payment. Do not fulfil based only on a screenshot.

## 4. Deploy to Netlify
1. Push this folder to a private Git repository, or deploy the built `dist` folder.
2. Netlify build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables in Netlify → Site configuration → Environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Trigger a new deploy.

## 5. First-time content setup
- Update UPI ID and QR in Admin → Website & UPI settings.
- Update today's lunch and dinner in Admin → Today's menus.
- Update product prices in Admin → Products & prices. Product rows with price `0` show "Ask price" until a price is configured.
- Test order creation and admin order visibility.
- Change the admin password to a unique strong password.

## Important security / production notes
- Never put a Supabase `service_role` key in this frontend project or Netlify public environment variables.
- The anon key is designed for browser use; Row Level Security is essential and is enabled in the supplied SQL.
- Admin access is based on Supabase Auth `app_metadata.role = admin`. Do not grant this role to customers.
- Customer checkout calls the database `place_customer_order` SECURITY DEFINER function. It recalculates line prices from the products table and creates the order and its items atomically; the browser cannot choose the final order total.
- Add CAPTCHA / rate limiting before public launch to reduce spam orders.
- The customer site uses Asia/Kolkata to determine today's menu date.
- Product images can be uploaded later by extending the product form; business logo, hero image and UPI QR image upload are available in settings.

## Current configured business defaults
- Phone / WhatsApp: 7507963476
- Address: Manohar Gole Banglow, Gala No. 2 & 3, Kulgaon, MIDC Road, Badlapur, Thane - 421503, Maharashtra
- Full Tiffin: ₹120
- Mini Tiffin: ₹60
- Lunch: 12:30 PM – 1:30 PM
- Dinner: 8:30 PM – 9:30 PM
