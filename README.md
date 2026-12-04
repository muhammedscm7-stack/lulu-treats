# LULU TREATS

Dessert ordering shop for Serrekunda. Customers browse the menu, keep a cart, check out, and track orders. The owner manages treats, orders, coupons, reviews and shop details.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

On this computer, orders, accounts and uploaded photos are saved in `data/store.json` and `public/uploads`. That is enough to use the shop locally.

Development owner login (shown on the login page while developing):

- Email: `admin@lulutreats.gm`
- Password: `LuluAdmin2026`

Change that password in Shop details before anyone else can open the site. Update the phone, WhatsApp, address, hours and social links there too. The starter values are placeholders.

Starter coupons: `SWEET10`, `LULU50`, `WELCOME15`.

## Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
5. Restart the app.

The first visit copies the menu, coupons, reviews and owner account into Supabase. Product photos upload to the `product-images` bucket. The service role key is only used on the server. Row level security is enabled so the public anon key cannot read orders or passwords.

Passwords are hashed. Sessions are httpOnly cookies. Admin pages and every owner action check that the signed-in person is the owner.
