# VisionReach — Mobile App

React Native (Expo SDK 54) app for AI-powered retinal screening.

## How to run

**Step 1 — Install Node 20**

If you have nvm:

```bash
nvm install 20
nvm use 20
```

Verify: `node --version` should print `v20.x.x`

**Step 2 — Install dependencies**

```bash
npm install
```

**Step 2b — Fill in Supabase env vars**

The app now requires real Supabase credentials to even start (login/signup and scan history are backed by Supabase, not mock data). Edit `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API in your Supabase dashboard) — leaving them blank will crash the app on launch. See `backend/README.md` for the one-time Supabase project setup (tables, RLS, storage bucket).

**Step 3 — Choose how to open the app**

You have three options:

- **Browser (easiest, no install needed):** press `w` in the terminal after starting the dev server
- **Phone:** install Expo Go and scan the QR code
  - Android: [Play Store → Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent)
  - iOS: [App Store → Expo Go](https://apps.apple.com/app/expo-go/id982107779)
- **Emulator/Simulator:** press `a` (Android Studio) or `i` (Xcode) in the terminal

**Step 4 — Start the dev server**

```bash
npx expo start --clear
```

**Step 5 — Open the app**

Use whichever option you chose in Step 3. The terminal will show a QR code and the keyboard shortcuts (`w`, `i`, `a`) once the server is ready.

---

## Troubleshooting

**Red screen — `HeadlessJsTaskError`**
Stale Metro cache. Stop the server and run:

```bash
npx expo start --clear
```

**`ReadableStream is not defined`**
You're on Node 16. Switch to Node 20 (Step 1 above).

**`spawn adb ENOENT` / Android SDK not found**
Android Studio is not installed. Use Expo Go on your phone or iOS Simulator instead.

**Dependency version warnings**

```bash
npx expo install --fix
```

---

## Project structure

```
App.tsx              # Root: Supabase session restore, bottom nav, tab routing
src/
  supabase.ts        # Supabase client (Auth + Storage + DB reads)
  api.ts             # Calls the FastAPI backend for predictions, attaches the auth token
  theme.ts           # Colors, gradients, severity badge styles
  types.ts           # Shared TypeScript types
  hooks/
    usePredictions.ts # Live scan history from the `predictions` table
  components/        # LogoMark, BrandGradientBtn, InputField, animations
  screens/           # Login, Signup, Home, Scan, History, Profile, AnalysisFlow
```

## Related projects

- `backend/` — FastAPI inference + Supabase persistence (own git repo, deployed separately). See `backend/README.md`.
- `admin/` — standalone Next.js admin panel for reviewing all predictions and downloading uploaded images (own git repo, own README).
