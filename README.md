# LIFE-LINK — Emergency Vehicle QR Safety Platform

> **"One Scan. One Life. One Connection."**  
> A mobile-first, high-reliability emergency assistance platform that connects vehicles with their owners' life-saving medical information and family contacts through a unique windshield QR code sticker. Built specifically for India's roadside emergency response ecosystem.

---

## 🚨 The Core Problem & Solution

In India, when a road accident occurs, bystanders, first responders, and police officers face critical delays:
1. **Unknown Identity & Medical Info:** Responders don't know the victim's blood group, fatal drug allergies (e.g. Penicillin), or chronic medical conditions.
2. **Unable to Contact Family:** Victims' smartphones are often locked, crushed, or thrown away from the vehicle during impact.
3. **Emergency Accessibility vs Privacy Dilemma:** Random bystanders scanning a vehicle decal should **never** access the owner's complete personal profile, home address, or private documents.

**LIFE-LINK solves this with a strict Two-Tier Architecture:**
- **Tier 1 (Public Emergency Access — Zero Login):** Blood group, verified vs self-reported badge, fatal drug allergies, ongoing medications, 1-tap phone calls to family contacts, WhatsApp emergency distress dispatch, accident GPS location sharing, and direct turn-by-turn navigation to the nearest 24/7 trauma hospitals and 108/112 helplines.
- **Tier 2 (Strictly Protected Private Information):** Home address, email, password hashes, payment logs, and private vehicle documents are **permanently isolated** and never rendered on public emergency screens.

---

## 📱 User Journeys

### 1. Vehicle Owner Journey
1. **Register & Verify:** Create an account with mobile OTP verification.
2. **Add Vehicles:** Register cars, SUVs, motorcycles, or commercial fleets with Indian registration plates (e.g. `MH 02 CL 4022`).
3. **Emergency Profile:** Configure blood group (`O+`, `B+`, `A+`, `AB+`, etc.), verified/self-reported status, critical allergies, medications, and special paramedic instructions.
4. **Emergency Contacts:** Add up to 5 family contacts with priority calling order.
5. **Privacy Controls:** Granular toggles to customize what is displayed on the public scan screen.
6. **QR Sticker Studio:** Download high-resolution PNG/SVG or print weatherproof 3.5" x 4.5" windshield decal stickers.
7. **Audit & Safety Controls:** Real-time scan history alerts, 1-click temporary pause, and instant token regeneration/revocation.

### 2. Emergency Helper Journey (Accident Scene)
1. **Scan Windshield Sticker:** Bystander points any standard smartphone camera (iPhone, Android, Google Lens, WhatsApp). **No app installation or account required.**
2. **Instant Emergency Screen:** Loads within milliseconds even on 3G/4G networks.
3. **Critical Medical Alert:** Immediately view blood group in high-contrast alert styling with allergy cautions.
4. **1-Tap Family Call & WhatsApp:** Dial family members with a single tap or send an auto-generated WhatsApp message containing the vehicle plate and emergency distress text.
5. **Share Accident Location:** Tap *"Share Accident Location"* to capture helper's GPS coordinates, plot the scene on Google Maps, and broadcast the live pin to family.
6. **Nearby Hospitals & 108 Ambulance:** Automatically lists the closest hospitals, distance in kilometers, estimated drive time, direct casualty phone number, and directions.
7. **National 112 / 108 / 100 Hotlines:** Immediate tap-to-call for India's official emergency services.

### 3. Administrator Journey
1. **Platform Metrics:** Real-time counter of registered users, vehicles, active QR stickers, and accident scans.
2. **QR Code Master Registry:** Inspect all issued QR tokens with 1-click revocation for stolen, sold, or disputed vehicles.
3. **Abuse Moderation:** Review flags submitted from roadside scan screens.
4. **Directory Management:** Manage 24x7 trauma centers, hospitals, and ambulance fleets.

---

## 🛠️ Technology Stack & Architecture

- **Runtime & Engine:** Node.js v24 (High-performance ESM with native TypeScript type stripping)
- **Database:** SQLite (`node:sqlite` DatabaseSync) with 16 normalized relational tables, foreign key constraints, and indexes
- **QR Engine:** Pure TypeScript self-contained QR matrix encoder (Reed-Solomon Error Correction Level M) — generates crisp SVGs and Canvas decals without external dependencies
- **Styling:** Tailwind CSS, responsive mobile-first UI, Indian license plate typography (`Teko`), Lucide icons, and high-contrast emergency palette
- **Security & Privacy:**
  - Salted PBKDF2 (SHA-512, 10,000 rounds) password hashing
  - Cryptographically random non-guessable QR tokens (`LL-XXXX-XXXX`) — no sequential database IDs in URLs
  - In-memory rate limiting against automated scrapers
  - Anonymized IP hash logging for helper scans
  - Browser Geolocation API with explicit helper permission

---

## 🗄️ Database Schema (16 Tables)

1. `users` — Owner and admin accounts with phone verification status
2. `user_profiles` — Profile metadata, age, language preferences
3. `vehicles` — Registration plate, type, brand, model, colour, active status
4. `emergency_profiles` — Blood group, status (verified/self_reported), allergies, conditions, medications, special instructions
5. `emergency_contacts` — Up to 5 prioritized contacts, relationship, mobile, visibility flag
6. `qr_codes` — Public token, status (`active`, `deactivated`, `revoked`), timestamps
7. `qr_scan_logs` — Scan timestamps, hashed IP, user-agent, GPS coordinates, helper action
8. `privacy_settings` — Granular visibility toggles per vehicle
9. `subscriptions` — FREE, PREMIUM, FAMILY, FLEET tiers and vehicle limits
10. `payment_records` — Gateway transaction logs (Razorpay integration interface)
11. `hospitals` — Trauma centers, 24x7 casualty phone, GPS lat/lng, address
12. `ambulance_services` — 108 Govt, ALS cardiac fleets, verified status
13. `admin_users` — Administrator permissions
14. `audit_logs` — System change logs
15. `abuse_reports` — Misuse/dispute flags from bystanders
16. `auth_sessions` — Persistent session tokens with expiry

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v20+ or built-in `agy-node`)

### Starting the Application
```bash
# Double-click start.bat or run via command line:
agy-node src/server.ts
```

The server starts at `http://localhost:3000`:
- **Public Landing Page:** `http://localhost:3000/`
- **Public Emergency Scan Demo:** `http://localhost:3000/emergency/LL-DEMO-MH02-SAFE`
- **Owner Dashboard:** `http://localhost:3000/dashboard`
- **Admin Panel:** `http://localhost:3000/admin`

---

## 🔑 Preloaded Demo Credentials

The platform comes preloaded with realistic test data for immediate testing:

| Role | Mobile Number | Password | Details |
| :--- | :--- | :--- | :--- |
| **Vehicle Owner** | `9876543210` | `password123` | Vikram Sharma • Honda City (`MH 02 CL 4022`) & Mahindra XUV700 (`DL 01 AB 1234`) |
| **Administrator** | `9999999999` | `admin123` | National Operations Superadmin |
| **Emergency Helper** | *None Needed* | *None Needed* | Open `http://localhost:3000/emergency/LL-DEMO-MH02-SAFE` directly! |

---

## 🧪 Automated Test Suite

Run the comprehensive test suite verifying all 16 database tables, crypto, OTP verification, privacy boundaries, QR matrix generation, distance calculation, and emergency routing:

```bash
# Run unit & domain test suite (38 assertions)
agy-node src/test-suite.ts

# Run direct route & component test suite (9 assertions)
agy-node src/test-direct.ts
```

---

## 🏷️ Windshield Sticker Printing Specifications

- **Recommended Size:** 3.5 inches x 4.5 inches (9 cm x 11.5 cm)
- **Material:** Weatherproof, UV-resistant vinyl adhesive decal
- **Placement:** Front windshield bottom-left (passenger side) or bottom-right corner, visible clearly through glass
- **Motorcycles:** Front visor, fuel tank side, or helmet rear

---

## ⚖️ Emergency Disclaimer

*LIFE-LINK is an emergency information coordination platform. It does not replace official national emergency response services (112 / 108 / 100 / 101). In any life-threatening situation, first responders must immediately contact official dispatch services.*
