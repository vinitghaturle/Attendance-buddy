# Attendance Buddy for GHRCE

> **Unofficial Open-Source Student Tool** — Not affiliated with or endorsed by G. H. Raisoni College of Engineering (GHRCE) or CyberVidya.

A purely client-side attendance viewer, 75% safe-bunk / recovery calculator, and timetable planner for GHRCE students using CyberVidya, available as both a **Manifest V3 Chrome/Edge Extension** (full-tab interface) and an **Android Capacitor App**.

---

## Privacy & Security Architecture

- **Zero Password Handling:** Never asks for or stores your roll number, username, or password. You log in and solve the CAPTCHA natively on `https://ghrce.cybervidya.net`.
- **Zero Central Backend:** No intermediate servers, telemetry, or remote databases. All requests run directly from your browser or device to `https://ghrce.cybervidya.net`.
- **No Background Polling:** Attendance is fetched strictly on explicit user action (opening the dashboard or clicking **Refresh**) and cached locally.
- **Strict Host Isolation:** Extension `host_permissions` and `content_scripts.matches` are restricted strictly to `https://*.cybervidya.net/*`.

---

## Features

- **Subject & Component Breakdown:** Displays Theory and Practical attendance alongside overall percentage meters.
- **75% Bunk & Recovery Calculator:** Shows how many classes you can safely miss or must attend to reach your target criteria (with customizable per-subject targets).
- **Interactive Simulation & Projections:** Toggle upcoming classes (`absent -> present -> none`), plan holidays, check today's lectures, and export your timetable (`.ics`).
- **Dark / Light Mode:** Built with React 19, TypeScript, Vite, and Tailwind CSS.

---

## 1. Chrome / Edge Extension (Desktop)

1. Install dependencies and build the unpacked extension:
   ```sh
   npm install
   npm run build
   ```
2. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the generated `dist/` folder.
4. Click the **Attendance Buddy for GHRCE** toolbar icon to open the full-tab app, then click **Connect CyberVidya** to log in on `https://ghrce.cybervidya.net`.

---

## 2. Android App (Capacitor)

1. Build the web bundle and sync the Android project:
   ```sh
   npm run build
   npx cap sync android
   ```
2. Build the debug APK (requires JDK 21 and Android SDK):
   ```sh
   cd android
   ./gradlew assembleDebug    # Windows: .\gradlew.bat assembleDebug
   ```
3. Install `android/app/build/outputs/apk/debug/app-debug.apk` on your connected phone:
   ```sh
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

---

## Development & Tests

```sh
npm test        # Run attendance math unit tests
npm run lint    # Check formatting & linting with Biome
npm run build   # Type-check and bundle web + extension
```

---

## Author & Socials

- **Source Code:** [Attendance-buddy on GitHub](https://github.com/vinitghaturle/Attendance-buddy)
- **GitHub:** [vinitghaturle](https://github.com/vinitghaturle)
- **LinkedIn:** [Vinit Ghaturle](https://www.linkedin.com/in/vinit-ghaturle-g6)
- **Instagram:** [@vinitghaturle](https://www.instagram.com/vinitghaturle)
