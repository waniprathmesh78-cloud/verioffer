# VeriOffer — Cryptographic Recruitment Offer Verification & Transparency Platform

> **OfferTrust Problem Statement Solution**  
> Cryptographic SHA-256 Recruitment Provenance, Zero-Knowledge Privacy Shields, Deterministic AI Forensic OCR, and Immutable Audit Trails for Campus & Lateral Hiring.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel%20Deployment-047857?style=for-the-badge&logo=vercel)](https://verioffer-seven.vercel.app/)
[![Tests Passing](https://img.shields.io/badge/Vitest-100%25%20Passing-16a34a?style=for-the-badge&logo=vitest)](https://github.com/waniprathmesh78-cloud/verioffer)
[![WCAG AA](https://img.shields.io/badge/Accessibility-WCAG%20AA%20Compliant-0d9488?style=for-the-badge)](https://www.w3.org/WAI/standards-guidelines/wcag/)

---

## 🚀 60-Second Evaluator Quickstart Walkthrough

VeriOffer runs **100% client-side with zero external backend dependencies**. Evaluators can test every role and security feature immediately using the persistent top-bar controls.

1. **Role Switching (Zero-Friction RBAC):**
   - Click **`Candidate`** in the top navigation: Inspect Ananya Verma’s profile (IIT Bombay), trust score (98/100), pre-seeded verified offers (Atlassian, Zepto), and the lifecycle selector (`Offered`, `Accepted`, `Declined`, `Withdrawn`, `Joined`).
   - Click **`HR / Company`**: View the verified PhonePe corporate anchor banner, issue an official SHA-256 signed offer, process the pending verification queue, or test the consent-gated competing offer search.
   - Click **`Placement Admin`**: Oversee institutional metrics, adjudicate fraud investigations with mandatory reasons, and rule on formal blacklist appeals.
2. **AI Offer Letter Scanner & Fraud Forensics:**
   - In Candidate view, go to **AI Offer Letter Scanner**.
   - Click **"Sample Fake"** preset: Instantly watch the engine detect `@gmail.com` spoofed sender domain, CTC arithmetic mismatch (30L Fixed + 15L Var != 75L Total), upfront ₹25,000 hardware deposit extortion, and assign a **95% HIGH RISK** score.
   - Click **"Sample Genuine"** preset: Engine validates matching `@phonepe.com` domain, exact math (20L + 6L = 26L), and scores **0% LOW RISK**.
   - Click **"Sample Duplicate"**: Engine flags matching Offer ID and SHA-256 hash against existing records.
3. **Consent-Gated Privacy & "What HR Sees" Simulation:**
   - On any candidate offer card, click the **Lock** icon to open **Privacy & Consent Shield**.
   - Toggle *"Allow External HR to verify competing offer existence"* and watch the live preview switch between **Restricted by Candidate Privacy** and **Verified Competing Offer Exists**.
   - Switch to **HR / Company** portal, search `rohan.kulkarni@...` (Consent OFF) to see the privacy lock and click **"Request Candidate Consent"**; then search `ananya.verma@...` (Consent ON) to see verified status unlocked.
4. **Zero-PII Public Verification & Tamper-Proof Audit Trail:**
   - Go to **Public Verify Lookup**: Enter `VO-2026-AT01`. Authenticate issuing organization (Atlassian), validity, and SHA-256 hash with **zero disclosure** of candidate name, roll number, or salary figures.
   - Go to **Digital Audit Trail**: Click **"Verify Chain Integrity"** to sequentially recompute SHA-256 parent hashes from Genesis Block #0. Click **"Simulate Tamper"** to inject malicious payload tampering, click verify to watch the engine pinpoint the compromised block, then click **"Restore Authentic Chain"**.
5. **Reset Demo Data Anytime:**
   - Click **"Reset Demo"** in the top-right header at any time to restore the pristine pre-seeded state.

---

## 🛠️ Tech Stack & Cryptographic Architecture

| Layer | Technology | Rationale & Architectural Design |
| :--- | :--- | :--- |
| **Framework** | React 18 + Vite | Lightning-fast HMR, sub-second production builds, minimal bundle footprint. |
| **Styling** | Tailwind CSS | Enterprise fintech aesthetic: warm stone-50 canvas, forest emerald (`#064e3b`, `#047857`), teal (`#0d9488`), and alert states. |
| **Icons** | Lucide React | Tree-shaken feather-style enterprise iconography with explicit `aria-label` attributes. |
| **Analytics** | Recharts | Responsive, composable SVG charts with custom tooltips and privacy badges. |
| **Cryptography** | Web Crypto API (`SHA-256`) | Real deterministic cryptographic hashing (`crypto.subtle.digest`) for document fingerprints and Merkle audit chain blocks. |
| **Testing** | Vitest + RTL + JSDOM | Comprehensive unit, context transition, and integration suites with crypto polyfills. |

```
                              ┌──────────────────────────────────┐
                              │  VeriOffer Cryptographic Engine   │
                              └─────────────────┬────────────────┘
                                                │
                 ┌──────────────────────────────┼──────────────────────────────┐
                 │                              │                              │
                 ▼                              ▼                              ▼
    ┌─────────────────────────┐    ┌─────────────────────────┐    ┌─────────────────────────┐
    │  Web Crypto API SHA-256 │    │  AI Forensic Risk Engine │    │  Zero-Knowledge Privacy │
    │  • Document Fingerprint │    │  • Domain Authenticity  │    │  • Zero-PII Public Proof│
    │  • Chained Block Ledger │    │  • CTC Math Integrity   │    │  • Consent-Gated Checks │
    │  • Tamper Detection     │    │  • Duplicate Detection  │    │  • Granular Visibility  │
    └─────────────────────────┘    └─────────────────────────┘    └─────────────────────────┘
```

---

## 📋 1-to-1 Requirement Coverage Table

Every requirement from the OfferTrust problem statement is mapped to its exact source file below:

| OfferTrust Requirement | Feature Description | Implementation Source Files |
| :--- | :--- | :--- |
| **RBAC & 1-Click Role Switcher** | Instant toggle between Candidate, HR, and Admin with pre-seeded personas. | [`src/components/common/Header.jsx`](file:///src/components/common/Header.jsx), [`src/components/common/AuthModal.jsx`](file:///src/components/common/AuthModal.jsx), [`src/context/AppContext.jsx`](file:///src/context/AppContext.jsx) |
| **Pre-Seeded Realistic State** | 7+ Indian campus offers (Atlassian, PhonePe, Flipkart, Zepto, Zomato, Cred), pending queue, duplicate alert, fraud report, appeals. | [`src/data/initialOffers.js`](file:///src/data/initialOffers.js), [`src/data/initialCompanies.js`](file:///src/data/initialCompanies.js), [`src/data/initialFraudData.js`](file:///src/data/initialFraudData.js) |
| **Dual AI + Deterministic Fallback** | 100% client-side zero-dependency deterministic engine + optional session-only AI key configuration. | [`src/utils/ocrAndFraudEngine.js`](file:///src/utils/ocrAndFraudEngine.js), [`src/utils/aiService.js`](file:///src/utils/aiService.js), [`src/components/common/AISettingsModal.jsx`](file:///src/components/common/AISettingsModal.jsx) |
| **AI Offer Scanner & Presets** | Instant presets (Genuine, Fake, Duplicate), entity OCR, 0-100% fraud score, domain checks, CTC math checks. | [`src/components/candidate/OfferScanner.jsx`](file:///src/components/candidate/OfferScanner.jsx), [`src/data/sampleOfferTexts.js`](file:///src/data/sampleOfferTexts.js) |
| **My Verified Offers & Comparison** | Table view, verification status, interactive lifecycle stages, side-by-side comparison calculator. | [`src/components/candidate/MyOffersManager.jsx`](file:///src/components/candidate/MyOffersManager.jsx), [`src/components/candidate/OfferComparisonModal.jsx`](file:///src/components/candidate/OfferComparisonModal.jsx) |
| **Granular Privacy & Consent** | Per-offer switches for competing offer existence and CTC breakdown + live "What HR Sees" preview. | [`src/components/candidate/PrivacyControlsModal.jsx`](file:///src/components/candidate/PrivacyControlsModal.jsx) |
| **HR Issue Official Offer** | Creates SHA-256 signed official offer with Unique Offer ID (`VO-2026-XXXX`), notifies candidate, logs block. | [`src/components/hr/IssueOfferModal.jsx`](file:///src/components/hr/IssueOfferModal.jsx), [`src/components/hr/OrganizationBanner.jsx`](file:///src/components/hr/OrganizationBanner.jsx) |
| **HR Pending Verification Queue** | Review candidate claims, inspect AI fraud flags, and "Verify & Sign" or "Reject & Flag Fraud" with mandatory reason. | [`src/components/hr/PendingVerificationQueue.jsx`](file:///src/components/hr/PendingVerificationQueue.jsx) |
| **Consent-Gated Competing Checker** | Search candidate email: locked privacy state if consent OFF with "Request Consent" trigger; unlocked if consent ON. | [`src/components/hr/CompetingOfferChecker.jsx`](file:///src/components/hr/CompetingOfferChecker.jsx) |
| **Zero-PII Public Verify Lookup** | Verify offer authenticity, issuing organization, and SHA-256 hash without exposing salary or candidate PII. | [`src/components/verification/PublicVerifyLookup.jsx`](file:///src/components/verification/PublicVerifyLookup.jsx) |
| **Chained SHA-256 Audit Trail** | Chained Merkle block ledger with interactive "Verify Chain Integrity" and "Simulate Tamper" tools. | [`src/components/verification/AuditTrailView.jsx`](file:///src/components/verification/AuditTrailView.jsx), [`src/utils/crypto.js`](file:///src/utils/crypto.js) |
| **Compensation Analytics Dashboard** | Recharts bar charts for Average CTC vs. Fixed Pay, salary ranges by role, and placement KPI metrics. | [`src/components/analytics/CTCVsFixedChart.jsx`](file:///src/components/analytics/CTCVsFixedChart.jsx), [`src/components/analytics/RoleSalaryRangesChart.jsx`](file:///src/components/analytics/RoleSalaryRangesChart.jsx), [`src/components/analytics/KPICards.jsx`](file:///src/components/analytics/KPICards.jsx) |
| **Whistleblower & Blacklist System** | Report fake offers modal, Admin investigation queue with mandatory reasons, blacklist registry, and appeals workflow. | [`src/components/blacklist/ReportFraudModal.jsx`](file:///src/components/blacklist/ReportFraudModal.jsx), [`src/components/blacklist/InvestigationQueue.jsx`](file:///src/components/blacklist/InvestigationQueue.jsx), [`src/components/blacklist/BlacklistTable.jsx`](file:///src/components/blacklist/BlacklistTable.jsx), [`src/components/blacklist/AppealModal.jsx`](file:///src/components/blacklist/AppealModal.jsx) |
| **Safety, Security & Accessibility** | React ErrorBoundary, input sanitization against XSS, WCAG AA semantic landmarks, ARIA labels, modal escape listeners. | [`src/components/common/ErrorBoundary.jsx`](file:///src/components/common/ErrorBoundary.jsx), [`src/utils/sanitize.js`](file:///src/utils/sanitize.js), [`src/components/common/Toast.jsx`](file:///src/components/common/Toast.jsx) |

---

## 🧪 Testing Instructions

Run the automated test suite with Vitest and React Testing Library:

```bash
# Run all tests once
npm test

# Run tests with code coverage report
npm run test:coverage
```

### Included Test Suites
1. **`src/__tests__/cryptoAndAI.test.js`**:
   - SHA-256 determinism across platforms and newline normalizations.
   - Unique Offer ID format generation (`VO-2026-XXXX`).
   - Zero-PII public verification proof generator (verifying complete exclusion of candidate name and salary).
   - Audit trail chain integrity and tamper detection.
   - Deterministic OCR entity extraction on Genuine, Fake, and Duplicate offer letters.
   - Fraud risk scoring (spoofed domains, CTC arithmetic mismatches, upfront fee scams).
   - Input sanitization (XSS script tags stripped).
   - Graceful fallback when AI key is missing or invalid.
2. **`src/__tests__/AppContext.test.jsx`**:
   - State initialization with 7+ pre-seeded offers.
   - Official offer issuance with cryptographic signing.
   - HR verification and rejection workflows.
   - Candidate privacy consent toggles.
   - Full fraud reporting -> investigation -> blacklist -> appeal approval/rejection lifecycle.
   - Reset demo data functionality.
3. **`src/__tests__/Portals.integration.test.jsx`**:
   - 1-Click Role Switcher navigation across Candidate, HR, and Admin portals without crashes.
   - AI scanner presets loading and real-time risk gauge calculation.
   - Zero-PII Public Verify lookup asserting zero candidate name or salary leaks.
   - Consent-gated competing offer workflow (testing both locked and unlocked candidate states).

---

## 📦 Production Build & Deployment

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

Vite is configured with `manualChunks` in [`vite.config.js`](file:///vite.config.js) to split `react`, `recharts`, and `lucide-react` into independent vendor chunks, guaranteeing **zero >500 kB chunk warnings**.

A [`vercel.json`](file:///vercel.json) SPA rewrite rule is included for zero-friction routing on Vercel:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 🔒 Security Guarantees

1. **Zero Hardcoded Secrets:** No API keys, passwords, or secrets are stored anywhere in the repository.
2. **Session-Only AI Configuration:** Any optional API key entered via the UI is held purely in browser memory during that active session.
3. **Input Sanitization:** All user-entered textual content is sanitized to strip executable script tags, iframe injections, and event handlers.
4. **Zero-Knowledge Architecture:** Public verification relies strictly on document hashes and issuer verification status without exposing candidate PII or compensation numbers.
