# **GHRCE CyberVidya Attendance Tracker — Project Specification & AI Agent Context**

Technical implementation specification and operational guidelines for building an unofficial client-side attendance viewer and predictive 75% bunk calculation engine for G. H. Raisoni College of Engineering (GHRCE).

# **1\. Project Overview & Goal**

* **Objective:** Construct an unofficial, purely client-side attendance viewer and predictive 75% bunk calculator for G. H. Raisoni College of Engineering (GHRCE) students utilizing the CyberVidya ERP portal.  
* **Core UX Principle:** Provide an integrated, distraction-free application experience across desktop and mobile form factors:  
  * **Desktop:** Full-tab Manifest V3 Chrome/Edge extension interface avoiding cramped popup layouts.  
  * **Android:** Hybrid mobile wrapper using Capacitor to bundle the identical React and Vite application.  
  * **Zero Infrastructure Overhead:** Operate exclusively on user hardware with zero external backend services, databases, or credential storage.  
* **Reference Base Repository:** Fork and refactor `https://github.com/AmanDevelops/attendance-kiet` (MIT Licensed: React 19, TypeScript, Vite, Tailwind CSS, Axios, and native extension bridge).

# **2\. How CyberVidya Attendance Extraction Works**

* **Portal Architecture:** CyberVidya is implemented as a Single Page Application (SPA). Following user authentication, client-side views issue internal REST requests for student profile and attendance records by supplying a session token (or JWT) via the `Authorization: Bearer <token>` header or dedicated storage keys.  
* **Authentication Constraint (GHRCE):** The GHRCE instance enforces an interactive visual CAPTCHA during login.  
* **Session Piggybacking Strategy:**  
  * The tool never captures, decrypts, or re-transmits raw student credentials.  
  * Students authenticate manually on the official college CyberVidya login page, solving the CAPTCHA natively.  
  * Post-login session tokens stored in browser `localStorage` or `sessionStorage` are extracted by the local extension content script or Capacitor native InAppBrowser bridge.

# **3\. Risk, Security & Policy Guardrails (Strict Rules for AI Agents)**

AI coding agents generating or modifying code for this project must strictly comply with the following architectural constraints:

| ID | Rule Principle | Specification Requirement |
| :---- | :---- | :---- |
| **SEC-01** | **Zero Password Handling** | Never implement input forms collecting usernames, roll numbers, or raw passwords. Authentication happens exclusively on the official domain. |
| **SEC-02** | **Zero Central Backend** | No intermediate servers, telemetry collection, or remote databases. Network calls must originate entirely from the client machine or device IP. |
| **SEC-03** | **No Automated Scraping** | Prohibit OCR solvers, automated CAPTCHA parsing, and aggressive background polling intervals (`setInterval`). Attendance updates strictly on user action. |
| **SEC-04** | **Host Isolation** | Restrict extension `host_permissions` strictly to `https://*.cybervidya.net/*`. Never route tokens through external endpoints or unverified window events. |
| **SEC-05** | **Brand Disclaimer** | Do not replicate official trademarks or imply college endorsement. Label clearly as an open-source student tool and preserve MIT licensing headers. |

# **4\. Target Architecture (Shared Core \+ Platform Adapters)**

The project leverages a monorepo-style unified structure using a single React \+ Vite \+ TypeScript codebase with 90% logic parity across platforms:t  
ghrce-cybervidya-tracker/  
├── extension/                 \# Manifest V3 Desktop Browser Layer  
│   ├── manifest.json  
│   ├── background.ts          \# Action listener opening full-tab interface  
│   └── content.ts             \# Storage listener scraping post-login tokens  
├── android/                   \# Capacitor Native Mobile Project  
│   └── app/  
├── src/  
│   ├── core/                  \# Platform-Agnostic Engine  
│   │   ├── api/               \# CyberVidya client and header interceptors  
│   │   ├── calculation/       \# Bunk threshold and projection algorithms  
│   │   └── storage/           \# Abstraction over chrome.storage / Preferences  
│   ├── ui/                    \# View Layer  
│   │   ├── components/        \# Subject cards, progress meters, modals  
│   │   ├── dashboard/         \# Primary attendance overview & today checkup  
│   │   └── simulation/        \# Interactive bunk & recovery controls  
│   ├── App.tsx  
│   └── main.tsx  
├── capacitor.config.ts  
└── vite.config.ts

````

### Core Business Logic (`src/core/`)

* **Attendance API Client:** Handles REST communication with the GHRCE CyberVidya endpoint. Dynamically attaches retrieved Bearer tokens to outbound requests.
* **Projection Engine:**
  * **Current Margin:** Calculates total classes attended vs. total classes held to establish the current percentage ($P = \frac{A}{T} \times 100$).
  * **Safe Bunk Allowance:** Calculates allowable absences while maintaining $P \ge 75\%$: $\lfloor \frac{A - 0.75 \cdot T}{0.75} \rfloor$.
  * **Recovery Requirement:** Calculates consecutive classes required to restore a deficit ($P < 75\%$) to threshold: $\lceil \frac{0.75 \cdot T - A}{0.25} \rceil$.
  * **Interactive Simulation:** Enables stateful overriding of pending blocks (`absent` $\rightarrow$ `present` $\rightarrow$ `unmarked`) to evaluate immediate percentage impacts.
* **Cross-Platform Storage Engine:** Unifies cache interactions across runtime platforms:

```typescript
export interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}
````

## **Desktop Extension Adapter (`extension/`)**

* **Full-Tab Execution:** `background.ts` overrides default popup mechanics via `chrome.action.onClicked`, instantiating the UI as an independent browser tab via `chrome.tabs.create({ url: chrome.runtime.getURL("index.html") })` (or using the Chrome Side Panel API).  
* **Token Interception:** `content.ts` executes exclusively on matching subdomains (`https://*.cybervidya.net/*`), pulling authenticated tokens from storage upon successful login and writing them directly into `chrome.storage.local`.

## **Mobile Capacitor Adapter (`android/`)**

* **Native Packaging:** Encapsulates the static Vite build output (`dist/`) directly inside an Android application via `@capacitor/android`.  
* **CORS Elimination:** Uses `@capacitor/core` (`CapacitorHttp`) to execute API requests at the native network layer, eliminating browser cross-origin policy blocks.  
* **Authentication Bridge:** Employs `@capacitor/inappbrowser` pointing to the college login portal. A post-navigation script detects successful redirection, captures the session keys, writes them to `@capacitor/preferences`, and dismisses the browser view.

# **5\. Reuse & Adaptation Plan from `AmanDevelops/attendance-kiet`**

## **Components Retained from Upstream**

* **Visual System:** Existing Tailwind CSS configurations, responsive flex/grid layouts, and Lucide React icon selections.  
* **Data Visualizations:** Visual gauge structures based on `@ramonak/react-progress-bar`.  
* **Projection Modules:** Interactive simulation logic for class skipping and recovery calculations.  
* **Extension Base:** Base Manifest V3 structure and build scripts.

## **Required Adaptations for GHRCE Implementation**

* **Endpoint Redirection:** Update environment configuration files (`.env.production`), routing declarations, and manifest patterns to use the GHRCE CyberVidya base URL rather than KIET subdomains.  
* **Authentication Pipeline Refactor:** Remove the upstream automated credential dispatch and `crypto-js` encryption flow. AI agents must replace this logic entirely with the passive token-extraction bridge.  
* **Data Mapping:** Align TypeScript data models with the GHRCE response payload schema:

```
// Inspect GHRCE response payloads to adapt this model schema
export interface GHRCEAttendanceRecord {
  subjectCode: string;
  subjectName: string;
  totalConducted: number;
  totalAttended: number;
  theoryAttendance?: { conducted: number; attended: number };
  labAttendance?: { conducted: number; attended: number };
  percentage: number;
}
```

# **6\. Phased Execution & Zero-Cost Validation Roadmap**

```
Phase 1: Discovery  ───►  Phase 2: MVP  ───►  Phase 3: Validation  ───►  Phase 4: Mobile  ───►  Phase 5: Store
(Network Auditing)       (Ext Build)          (Edge Add-ons)             (Android APK)          (Play/Chrome)
```

* **Phase 1 — Endpoint Discovery & Mapping:**  
  * Open GHRCE CyberVidya portal in Chrome DevTools (`F12`).  
  * Execute standard login and complete the CAPTCHA manually.  
  * Audit `Application -> Local Storage / Session Storage` to isolate the session token key.  
  * Audit `Network` tab to document the exact attendance endpoint URL, query parameters, request headers, and returned JSON payload.  
* **Phase 2 — Chrome/Edge Extension MVP:**  
  * Fork base repository and purge KIET-specific credential handling.  
  * Wire storage listener inside `extension/content.ts` for GHRCE domains.  
  * Implement full-tab redirection launcher in `extension/background.ts`.  
  * Validate end-to-end extraction and attendance visualization locally via `chrome://extensions` (Developer Mode).  
* **Phase 3 — Zero-Cost Campus Validation:**  
  * Generate unpackaged `.zip` releases on GitHub.  
  * Submit extension package to the Microsoft Edge Add-ons store (requires no developer enrollment fee).  
  * Onboard an initial test cohort across GHRCE student groups to track UI responsiveness, token persistence, and stability.  
* **Phase 4 — Android APK Distribution:**  
  * Initialize Capacitor project structure: `npx cap init` and `npx cap add android`.  
  * Configure `CapacitorHttp` to manage attendance fetch requests natively.  
  * Implement InAppBrowser flow for mobile CAPTCHA resolution and token retrieval.  
  * Compile unsigned/debug builds and publish signed release APKs via GitHub Releases and the Indus Appstore (\$0 developer fee).  
* **Phase 5 — Official Store Rollout:**  
  * Upon verifying retention across at least 100 active campus users:  
  * Complete Google Play Console (\$25 one-time registration) onboarding, fulfilling the mandatory 14-day closed testing protocol with established APK users.  
  * Publish extension to the Chrome Web Store (\$5 one-time developer fee).

# **7\. Verified GHRCE API Contract & Sample Schema (Phase 1 Completed)**

## **Verified HTTP Endpoint & Headers**

* **Endpoint:** `GET https://ghrce.cybervidya.net/api/attendance/course/component/student`  
* **Required Request Headers:**  
  * `Authorization`: `GlobalEducation <authenticationtoken>` (Note: GHRCE uses the `GlobalEducation` prefix read from `localStorage.getItem("auth_prefix")`, NOT standard `Bearer`).  
  * `UID`: `<id>` (e.g., `"13982"`, read from `localStorage.getItem("id")`).  
  * `Accept`: `application/json, text/plain, */*`  
  * `Referer`: `https://ghrce.cybervidya.net/attendance/my-attendance`  
* **LocalStorage Parsing Logic:** CyberVidya stores string values JSON-stringified with surrounding quotes (e.g., `"\"GlobalEducation \""`). Safe extraction requires stripping surrounding quotes, typically using `JSON.parse()` wrapped in error handling.

## **Verified TypeScript Interfaces (`src/core/types/attendance.ts`)**

```ts
export interface GHRCEAttendanceResponse {
  data: {
    fullName: string;
    firstName: string;
    middleName: string;
    lastName: string;
    registrationNumber: string;
    rollNumber: string;
    sectionName: string;
    branchShortName: string;
    degreeName: string;
    semesterName: string;
    admissionBatchName: string;
    academicSessionName: string;
    degreeBranchSemesterName: string;
    totalComponent: number;
    attendanceCourseComponentInfoList: GHRCECourseItem[];
  };
  timeStamp: string;
  message: string;
  version: string;
  reload: boolean;
}

export interface GHRCECourseItem {
  courseName: string;
  courseId: number;
  courseCode: string;
  attendanceCourseComponentNameInfoList: GHRCEComponentDetail[];
}

export interface GHRCEComponentDetail {
  componentName: "THEORY" | "PRACTICAL" | string;
  courseVariant: string;
  numberOfPeriods: number;
  numberOfPresent: number;
  presentPercentage: number;
  presentPercentageWith: string;
  courseComponentId: number;
  courseRegisterDate: string;
  courseAttendanceDate: string | null;
  strCourseRegisterDate: string | null;
  attendanceAdjusted: number | null;
  numberOfExtraAttendance: number;
}
```

## **Important Data Modeling Note for AI Agents**

Notice in the verified response that Theory and Practical for the same subject (e.g., `UNAIL446` and `UNAIP446` for "APPLICATION OF NATURAL LANGUAGE PROCESSING") appear as separate entries in `attendanceCourseComponentInfoList`, each containing a 1-element `attendanceCourseComponentNameInfoList` array. Agents should either display each component card separately (matching CyberVidya's 10-component breakdown) or optionally group by `courseName` while keeping `courseComponentId` distinct.

## **Sanitized Sample Response Payload**

```json
{
  "data": {
    "fullName": "STUDENT NAME",
    "firstName": "STUDENT",
    "middleName": "",
    "lastName": "NAME",
    "registrationNumber": "2021AXXXXXXX",
    "rollNumber": "42",
    "sectionName": "A",
    "branchShortName": "AI",
    "degreeName": "B.Tech.",
    "semesterName": "VIII Semester",
    "admissionBatchName": "2021-2022",
    "academicSessionName": "2024-2025 EVEN",
    "degreeBranchSemesterName": "B.Tech. AI VIII Semester",
    "totalComponent": 10,
    "attendanceCourseComponentInfoList": [
      {
        "courseName": "APPLICATION OF NATURAL LANGUAGE PROCESSING",
        "courseId": 10842,
        "courseCode": "UNAIL446",
        "attendanceCourseComponentNameInfoList": [
          {
            "componentName": "THEORY",
            "courseVariant": "Regular",
            "numberOfPeriods": 28,
            "numberOfPresent": 24,
            "presentPercentage": 85.71,
            "presentPercentageWith": "85.71%",
            "courseComponentId": 54219,
            "courseRegisterDate": "2025-01-06",
            "courseAttendanceDate": null,
            "strCourseRegisterDate": null,
            "attendanceAdjusted": null,
            "numberOfExtraAttendance": 0
          }
        ]
      }
    ]
  },
  "timeStamp": "2025-02-15 14:32:00",
  "message": "Records retrieved successfully",
  "version": "1.0",
  "reload": false
}
```

# **7\. Verified GHRCE API & Storage Contract (DevTools Capture)**

## **Verified Request Contract**

* **Endpoint:** `GET https://ghrce.cybervidya.net/api/attendance/course/component/student`  
* **Required Headers:**  
  * **Authorization:** `GlobalEducation <authenticationtoken>` (constructed from `localStorage.getItem("auth_prefix")` \+ `localStorage.getItem("authenticationtoken")`, stripping JSON quotes)  
  * **UID:** `<id>` (e.g., `"13982"`, read from `localStorage.getItem("id")`)  
  * **Accept:** `application/json, text/plain, */*`  
  * **Referer:** `https://ghrce.cybervidya.net/attendance/my-attendance`

## **TypeScript Response Interfaces**

```ts
export interface GHRCEComponentDetail {
  componentName: string;
  courseVariant: string;
  numberOfPeriods: number;
  numberOfPresent: number;
  presentPercentage: number;
  presentPercentageWith: number;
  courseComponentId: number | string;
  courseRegisterDate: string;
  numberOfExtraAttendance: number;
}

export interface GHRCECourseComponent {
  courseName: string;
  courseCode: string;
  componentDetails: GHRCEComponentDetail[];
  totalConducted?: number;
  totalAttended?: number;
  percentage?: number;
}

export interface GHRCEStudentAttendanceData {
  fullName: string;
  registrationNumber: string;
  rollNumber: string;
  sectionName: string;
  branchShortName: string;
  semesterName: string;
  academicSessionName: string;
  attendanceCourseComponentInfoList: GHRCECourseComponent[];
}

export interface GHRCEAttendanceResponse {
  success: boolean;
  message?: string;
  data: GHRCEStudentAttendanceData;
}
```

**Note:** Student profile metadata (`fullName`, `registrationNumber`, `rollNumber`, `sectionName`, `branchShortName`, `semesterName`, `academicSessionName`) is returned directly inside `data` alongside `attendanceCourseComponentInfoList`, so no separate profile API call is needed for the main dashboard.