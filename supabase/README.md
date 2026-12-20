# Backend (Supabase)

`migrations/` holds the database, in order. Apply them to a project with the Supabase CLI
(`supabase db push`) or by running each file in the SQL editor.

## What's in it

| Table | Holds | Who sees it |
| --- | --- | --- |
| `profiles` | name, brokerage, notification choice, admin flag | the person; admins see all |
| `packages` | film types and prices (placeholders) | everyone, signed in or not |
| `orders` | one row per film order, with its stage and price | the client who placed it; admins |
| `order_events` | every stage change, for the dated tracker | with the order |
| `order_files` | photos, plan, logo, drafts and finals in storage | with the order |
| `change_requests` | "ask for a change", pinned to a second | with the order |
| `messages` | the chat for each order | with the order |
| `push_tokens` | Expo push tokens per device | the person |

Clients never edit an order row. They call `place_order`, `approve_draft` and `request_change`.
The ZTM team calls `admin_set_stage` and uploads to the `films` bucket. Storage paths start with
the order id: `uploads/<order id>/...` for client files, `films/<order id>/...` for drafts and finals.

## Setup on a new project

1. Run the migrations.
2. Authentication > Email: turn on email sign-in. In the "Magic Link" email template, show the
   code with `{{ .Token }}` so people get a 6-digit code instead of a link.
3. Make the ZTM team admins after they first sign in:
   `update public.profiles set is_admin = true where email = 'team@ztmstudios.com';`
4. Before launch, set up a custom email sender (Authentication > SMTP). The built-in one only
   sends a few emails an hour.

## Tests

`npm run test:db` runs the migrations and `tests/rls.test.sql` on a throwaway local Postgres,
with `tests/_local_shim.sql` standing in for Supabase's auth and storage schemas.
