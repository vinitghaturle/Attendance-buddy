<div align="center">
  <img src="public/logo.svg" alt="Attendance Buddy for GHRCE Logo" width="96" height="96" />
  <h1>Attendance Buddy for GHRCE</h1>
  <p>
    <strong>A zero-backend, privacy-first attendance tracker &amp; 75% bunk calculator for GHRCE CyberVidya</strong>
  </p>

  <p>
    <a href="https://github.com/vinitghaturle/Attendance-buddy/releases/latest">
      <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fattendance-buddy-stats.minecraft44694469.workers.dev%2Fstats&query=%24.totalInstalls&suffix=%2B&label=Downloads&style=for-the-badge&color=0F766E&labelColor=17153B" alt="Total Downloads" />
    </a>
    <a href="https://github.com/vinitghaturle/Attendance-buddy">
      <img src="https://img.shields.io/badge/Source%20Code-GitHub-17153B?style=for-the-badge&logo=github&logoColor=white" alt="Source Code on GitHub" />
    </a>
    <a href="https://github.com/vinitghaturle">
      <img src="https://img.shields.io/badge/Author-vinitghaturle-43E0A8?style=for-the-badge&logo=github&logoColor=17153B" alt="GitHub Profile" />
    </a>
    <a href="https://www.linkedin.com/in/vinit-ghaturle-g6">
      <img src="https://img.shields.io/badge/LinkedIn-Vinit%20Ghaturle-6EC7FF?style=for-the-badge&logo=linkedin&logoColor=17153B" alt="LinkedIn" />
    </a>
    <a href="https://www.instagram.com/vinitghaturle">
      <img src="https://img.shields.io/badge/Instagram-%40vinitghaturle-FFC93C?style=for-the-badge&logo=instagram&logoColor=17153B" alt="Instagram" />
    </a>
  </p>

  <p>
    <a href="https://github.com/vinitghaturle/Attendance-buddy/releases/download/v1.0.0/ghrce-attendance-android-v1.0.0.apk">
      <img src="https://img.shields.io/badge/Download%20Android%20APK-v1.0.0%20(.apk)-FF5B3A?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" height="48" />
    </a>
    &nbsp;&nbsp;
    <a href="https://github.com/vinitghaturle/Attendance-buddy/releases/download/v1.0.0/ghrce-attendance-extension-v1.0.0.zip">
      <img src="https://img.shields.io/badge/Download%20Extension-Chrome%20%2F%20Edge%20(.zip)-43E0A8?style=for-the-badge&logo=googlechrome&logoColor=17153B" alt="Download Chrome / Edge Extension" height="48" />
    </a>
  </p>

  <p>
    <a href="https://vinitghaturle.github.io/Attendance-buddy/"><strong>Visit Landing Page &rarr;</strong></a>
    &nbsp;&middot;&nbsp;
    <a href="https://github.com/vinitghaturle/Attendance-buddy/releases/latest">All Release Assets</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Chrome%20%7C%20Edge%20%7C%20Android-FF5B3A?style=flat-square" alt="Platforms" />
    <img src="https://img.shields.io/badge/Stack-React%2019%20%C2%B7%20TypeScript%20%C2%B7%20Capacitor-C9BBFF?style=flat-square" alt="Tech Stack" />
  </p>
</div>

> **Disclaimer:** Unofficial student utility — not affiliated with, endorsed by, or maintained by **G. H. Raisoni College of Engineering (GHRCE)** or **CyberVidya**.

---

## How to Use

### Android App (`.apk`)
1. Tap **Download Android APK** above to save `ghrce-attendance-android-v1.0.0.apk`.
2. Open the downloaded `.apk` and allow **Install unknown apps** if Android prompts you.
3. Launch **Attendance Buddy**, accept the terms, and tap **Connect CyberVidya**.
4. Sign in with your CyberVidya credentials and solve the CAPTCHA on the official portal — your attendance and 75% bunk/recovery math load automatically.

### Chrome / Edge Extension (`.zip`)
1. Click **Download Extension** above to download `ghrce-attendance-extension-v1.0.0.zip` and extract it to a folder you won't delete.
2. Open `chrome://extensions` (or `edge://extensions`) in your browser and turn **Developer mode** ON.
3. Click **Load unpacked** and select the extracted folder.
4. Click the **Attendance Buddy** icon in your toolbar, tap **Connect CyberVidya**, sign in, and view your attendance.

---

## Privacy & Security Architecture

| Principle | How It Works |
| :--- | :--- |
| **Zero Password Handling** | Never asks for or stores your roll number or password. You sign in and solve the CAPTCHA natively on the official GHRCE CyberVidya portal. |
| **Zero Central Backend** | No intermediate servers, telemetry, or remote databases. All requests go directly from your device to CyberVidya. |
| **Single-Fetch & Token Wipe** | Attendance is fetched **once** per sign-in, cached locally on your device, and your auth token is immediately wiped from storage. |
| **Strict Host Isolation** | Extension permissions are scoped strictly to `https://*.cybervidya.net/*` (plus `https://raw.githubusercontent.com/*` for version/status checks). |

---

## Key Features

- **Subject & Component Breakdown:** View Theory and Practical attendance side-by-side with target cutoff indicators.
- **75% Safe-Bunk & Recovery Math:** Instantly see how many classes you can safely skip or must attend next to stay above your target.
- **Custom Criteria Per Subject:** Adjust the global target (`60%` / `75%` or custom slider) and override targets per course.
- **Daywise Attendance & Checkup:** Inspect lecture-by-lecture records and today's attendance status.
- **Dark & Light Mode:** Neo-brutalist sketchbook UI with full dark/light theme support.

---

## 1. Chrome / Edge Extension (Desktop)

1. Install dependencies and build the extension bundle:
   ```sh
   npm install
   npm run build
   ```
2. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the generated `dist/` folder.
4. Click the **Attendance Buddy** icon in your toolbar, connect CyberVidya, sign in, and load your attendance.

---

## 2. Android App (Capacitor)

1. Build the web bundle and sync Android assets:
   ```sh
   npm run build
   npx cap sync android
   ```
2. Build the debug APK *(requires JDK 21 & Android SDK)*:
   ```sh
   cd android
   ./gradlew assembleDebug    # Windows: .\gradlew.bat assembleDebug
   ```
3. Install `android/app/build/outputs/apk/debug/app-debug.apk` on your device:
   ```sh
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

---

## Development & Verification

```sh
npm test        # Run attendance math unit tests
npm run lint    # Check formatting & linting with Biome
npm run build   # Type-check and bundle web + extension
```
