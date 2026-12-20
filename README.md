# ZTM Studios app

The ZTM Studios client app: realtors order a film, follow it, approve the draft and download the final. The ZTM team runs orders from the same app.

- Expo (React Native, TypeScript) with Expo Router, one codebase for iOS, Android and web
- Supabase for sign-in, the database, file storage and live updates
- Expo push notifications, Stripe invoices by email

## Run it

```bash
npm install
npm start        # Expo dev server
npm test         # flow tests
npm run typecheck
```

## Where things live

- `src/app/` routes only (Expo Router)
- `src/screens/` screen bodies
- `src/components/` shared UI
- `src/theme.ts` every colour, radius and type size. Change a brand colour here.
- `supabase/` database migrations and edge functions

The approved design is the clickable prototype from the handoff. Screens match its spacing, wording and flows.
