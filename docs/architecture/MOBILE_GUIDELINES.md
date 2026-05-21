# MOBILE_GUIDELINES.md

> Scope: CapacitorJS setup, touch layout, safe areas, APK build rules.
> **FUTURE PHASE — load only when starting Android development.**
> Current platform: Web via Vercel. Android is deferred until all 8 levels are validated on web.

## Phase Gate

Do not implement anything in this document until:
- All 8 levels are complete and tested on Vercel
- Web build passes 60 FPS on a mid-range mobile browser
- Project milestone "Vercel deploy" is marked complete in `AGENTS.md`

---

## CapacitorJS Setup

```bash
npm install @capacitor/core @capacitor/cli
npx cap init "Legend of Hiroshi" "com.hiroshi.legend"
npx cap add android
```

**`capacitor.config.ts`:**
```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hiroshi.legend',
  appName: 'Legend of Hiroshi',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  android: { allowMixedContent: true },
};

export default config;
```

---

## Sync Workflow

```bash
npm run build          # generate /dist
npx cap sync           # copy /dist into android/app/src/main/assets/public
# Open Android Studio → Build → Generate Signed APK
```

---

## Screen and Safe Area

| Target | Resolution | Aspect ratio |
|--------|-----------|--------------|
| Primary | 1280×720 (landscape) | 16:9 |
| Minimum | 960×540 | 16:9 |

- Game canvas MUST lock to **landscape orientation**.
- HUD buttons must respect safe areas (notch, rounded corners) — use `env(safe-area-inset-*)` on DOM overlays.
- Touch targets minimum 44×44 dp — already enforced in `INPUT_SYSTEM.md`.

---

## Android-Specific Rules

| Rule | Detail |
|------|--------|
| Lock orientation | `landscape` in `AndroidManifest.xml` |
| Target SDK | API 34 (Android 14) |
| Min SDK | API 26 (Android 8.0) |
| Hardware acceleration | Required — set in `AndroidManifest.xml` |
| Internet permission | Required for Supabase sync |
| No Play Store in v1 | APK distributed via direct link / Google Drive |

---

## Performance Delta (Web vs Android)

Android WebView adds ~5 ms overhead per frame vs Chrome browser. Mitigation:

- Reduce max particles by 20% when running as APK (detect via `Capacitor.isNativePlatform()`).
- Disable bloom shader on devices with `navigator.hardwareConcurrency <= 4`.

---

## Build Checklist (when phase starts)

- [ ] All Vite build warnings resolved
- [ ] `dist/` folder under 30 MB
- [ ] No absolute paths — all assets use relative `assets/` paths
- [ ] `capacitor.config.ts` reviewed
- [ ] `npx cap sync` runs without errors
- [ ] APK installs and renders at ≥ 50 FPS on test device
- [ ] Supabase auth works over HTTPS on Android WebView
