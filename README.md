# VisionReach

**[Open the live VisionReach app](https://vision-reach-web.vercel.app/)**. A VisionReach account is required to try the screening workflow. Use test images when exploring the app.

VisionReach is a research prototype for AI-assisted retinal screening. The Expo app lets users submit a retinal image for diabetic retinopathy or glaucoma prediction, review the result, download a PDF report, and revisit past scans.

## Project repositories

| Component | Role |
| --- | --- |
| Web and mobile app | This repository contains the React Native and Expo client. |
| [FastAPI backend](https://github.com/hewan2003/vision-reach-backend) | Runs inference through two model services, generates reports, and saves scan results. |
| [Next.js admin dashboard](https://github.com/hewan2003/vision-reach-admin) | Lets authorized administrators review scan results, images, and reports. |

## Run the app locally

1. Install Node.js 22 and run `npm ci` in this repository.
2. Follow the [backend setup](https://github.com/hewan2003/vision-reach-backend#configure-supabase-and-the-model-services) to configure a development Supabase project and start the API.
3. Create a `.env` file with the Supabase project URL, a publishable or legacy anon key, and the API URL.

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=
   EXPO_PUBLIC_SUPABASE_ANON_KEY=
   EXPO_PUBLIC_API_BASE_URL=http://localhost:8000
   ```

4. Run `npm run web` to open the browser app. For native development, run `npm start` and use an Expo client compatible with SDK 54. On a physical device, use an API address that the device can reach.
