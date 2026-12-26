# VornexChain Android App (user-facing)

A lightweight, signed Android WebView app that wraps the live user-facing site at
`https://www.vornexchain.pro`. It is distributed as a direct APK download from the
website footer (no Play Store required).

## Features

- Loads the live VornexChain site with persistent login cookies (session survives app restarts)
- Splash screen with the VornexChain mark, top loading bar and a native offline/retry screen
- Blocks `/admin` routes — the app is strictly for the user side of the platform
- External links (WhatsApp, Telegram, Zangi, `mailto:`, `tel:`) open in their native apps
- File chooser support so KYC document uploads work from the phone gallery/camera
- In-app downloads via Android `DownloadManager` (with session cookies), saved to `Downloads`
- Back-button navigation inside the WebView, double-back to exit
- Android 7.0+ (API 24) to Android 14 (API 34 target)

## Project layout

```
android/
  app/src/main/AndroidManifest.xml
  app/src/main/java/pro/vornexchain/app/MainActivity.java
  app/src/main/res/...            icons, splash/error layout, strings, theme
  keystore/vornexchain-release.jks  release signing key (keep this safe for future updates)
  build.sh                        builds + signs the APK
  build/                          build output (gitignored)
```

The signed APK is copied to `public/downloads/vornexchain-android.apk` and served by the
website with `Content-Type: application/vnd.android.package-archive` and a
`Content-Disposition: attachment` header (configured in `next.config.ts`).

## Rebuilding the APK

Requirements: JDK 17+, Android SDK with `platforms;android-34` and `build-tools;34.0.0`.

```bash
cd android
ANDROID_HOME=/opt/android-sdk ./build.sh
```

Bump `VERSION_CODE` / `VERSION_NAME` when releasing an update:

```bash
VERSION_CODE=2 VERSION_NAME=1.0.1 ./build.sh
```

> **Important:** keep `keystore/vornexchain-release.jks` and its password
> (`vornexchain2026`, overridable via `KEY_PASS`). Android only installs an update over an
> existing install when both APKs are signed with the same key.

## Installing on a device

1. Tap **Download for Android** below the website footer (or open
   `https://www.vornexchain.pro/downloads/vornexchain-android.apk`).
2. Open the downloaded APK from the browser notification or the **Files → Downloads** app.
3. If prompted, allow **Install unknown apps** for the browser/Files app, then tap **Install**.
4. Open **VornexChain** from the home screen or app drawer.
