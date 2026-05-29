# Ironlog Publishing Checklist

## What Changed

- `app.json` now has app identifiers, icon, splash screen, Android package, and iOS bundle identifier.
- `eas.json` now has build profiles for development, preview, and production.
- `src/config/apiConfig.js` can read `EXPO_PUBLIC_API_BASE_URL` from EAS build environment values.
- `package.json` has shortcut scripts for local and EAS builds.

## Important Concept

The app cannot be published with a laptop API URL such as:

```txt
http://YOUR_WIFI_IPV4:5000/api
```

A published app needs a hosted backend URL, ideally HTTPS:

```txt
https://your-production-api.com/api
```

## Local Testing

```powershell
cd Ironlog-app
npm run start:clear
```

## Android Preview Build

Use this before store publishing. It creates an APK you can install manually.

```powershell
cd Ironlog-app
npm run build:android:preview
```

## Android Production Build

Use this when the backend is hosted and `EXPO_PUBLIC_API_BASE_URL` points to production.

```powershell
cd Ironlog-app
npm run build:android:production
```

## iOS Production Build

Requires Apple Developer setup.

```powershell
cd Ironlog-app
npm run build:ios:production
```

## Before Store Submission

- Replace the placeholder production API URL in `eas.json`.
- Test login, create goal, edit goal, add progress, set target, logout.
- Replace placeholder icon/splash assets with final artwork if desired.
- Prepare privacy policy text/page.
- Prepare store screenshots.
- Make sure backend `.env` uses a strong `JWT_SECRET`.
