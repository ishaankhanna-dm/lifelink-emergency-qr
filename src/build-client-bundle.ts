import fs from 'node:fs';
import path from 'node:path';
import { QRCodeEncoder } from './utils/qrcode.ts';

const ASSETS_DIR = path.join(process.cwd(), 'public', 'assets', 'showcase');

function getBase64Image(filename: string, mime: string): string {
  const filePath = path.join(ASSETS_DIR, filename);
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath);
    return `data:${mime};base64,${data.toString('base64')}`;
  }
  return '';
}

const imgPlacement = getBase64Image('sticker_placement_arrow.png', 'image/png');
const imgScanNoApp = getBase64Image('scanning_no_app_needed.jpg', 'image/jpeg');
const imgEmergencyDial = getBase64Image('emergency_contacts_screen.jpg', 'image/jpeg');
const imgWindshieldGirl = getBase64Image('windshield_girl_scanning.jpg', 'image/jpeg');
const imgRadarAmbulance = getBase64Image('nearby_ambulance_radar.jpg', 'image/jpeg');

// Generate QR Code SVG Data URL
const sampleQrSvg = QRCodeEncoder.generateDataURL('https://lifelink.in/emergency/LL-DEMO-MH02-SAFE', { size: 250, color: '#0F172A' });

const clientHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LIFE-LINK — Client Presentation & Interactive Prototype</title>
  <style>
    /* Reset & Clean Modern CSS */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #0B132B;
      color: #E0E1DD;
      line-height: 1.5;
      padding: 20px;
    }
    .plate-font {
      font-family: 'Arial Black', Impact, sans-serif;
      letter-spacing: 2px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    /* Header */
    .header {
      background: linear-gradient(135deg, #1C2541 0%, #0B132B 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 24px 30px;
      margin-bottom: 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand-logo {
      width: 46px;
      height: 46px;
      background: #DC2626;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 900;
      font-size: 24px;
      box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
    }
    .brand-title {
      font-size: 22px;
      font-weight: 800;
      color: white;
      letter-spacing: -0.5px;
    }
    .brand-title span { color: #EF4444; }
    .brand-sub {
      font-size: 12px;
      color: #94A3B8;
    }
    .client-badge {
      background: rgba(220, 38, 38, 0.15);
      border: 1px solid rgba(220, 38, 38, 0.4);
      color: #FCA5A5;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 6px 14px;
      border-radius: 20px;
    }

    /* Presentation Navigation Bar */
    .nav-tabs {
      display: flex;
      gap: 8px;
      background: #1C2541;
      padding: 6px;
      border-radius: 14px;
      overflow-x: auto;
      margin-bottom: 24px;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .nav-btn {
      background: transparent;
      border: none;
      color: #94A3B8;
      font-size: 13px;
      font-weight: 700;
      padding: 10px 18px;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    .nav-btn:hover {
      color: white;
      background: rgba(255, 255, 255, 0.05);
    }
    .nav-btn.active {
      background: #DC2626;
      color: white;
      box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
    }

    /* Content Views */
    .tab-content { display: none; }
    .tab-content.active { display: block; }

    /* Cards */
    .card {
      background: #1C2541;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 8px 20px rgba(0,0,0,0.25);
    }

    /* Grid Layouts */
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
    .grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }

    /* Phone Mockup Frame */
    .phone-wrapper {
      max-width: 410px;
      margin: 0 auto;
      background: #000;
      border: 10px solid #2B2D42;
      border-radius: 46px;
      overflow: hidden;
      box-shadow: 0 25px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.15);
      position: relative;
    }
    .phone-notch {
      width: 140px;
      height: 22px;
      background: #2B2D42;
      border-bottom-left-radius: 16px;
      border-bottom-right-radius: 16px;
      margin: 0 auto 10px auto;
    }
    .phone-screen {
      background: #090D16;
      color: #E2E8F0;
      padding: 16px;
      font-size: 13px;
      max-height: 750px;
      overflow-y: auto;
    }

    /* Emergency Component Styles */
    .emergency-topbar {
      background: linear-gradient(90deg, #DC2626 0%, #B91C1C 100%);
      color: white;
      border-radius: 14px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .dial-btn {
      background: white;
      color: #DC2626;
      font-weight: 800;
      font-size: 11px;
      padding: 6px 12px;
      border-radius: 8px;
      text-decoration: none;
      display: inline-block;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }
    .dial-btn-amber {
      background: #F59E0B;
      color: #000;
    }

    /* License Plate */
    .plate-card {
      background: #FCD34D;
      color: #111827;
      border: 2px solid #111827;
      border-radius: 14px;
      padding: 10px;
      text-align: center;
      margin: 12px 0;
    }
    .plate-number {
      font-size: 32px;
      font-weight: 900;
      letter-spacing: 3px;
      line-height: 1.1;
    }
    .plate-sub {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Blood Group Card */
    .blood-card {
      background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%);
      color: white;
      border-radius: 16px;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 14px 0;
      box-shadow: 0 8px 20px rgba(220, 38, 38, 0.35);
    }
    .blood-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #FECACA; }
    .blood-val { font-size: 36px; font-weight: 900; line-height: 1.1; }

    /* Action Buttons */
    .btn-red {
      background: #DC2626;
      color: white;
      font-weight: 700;
      border: none;
      padding: 10px 14px;
      border-radius: 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
      width: 100%;
      font-size: 12px;
    }
    .btn-emerald {
      background: #059669;
      color: white;
      font-weight: 700;
      border: none;
      padding: 10px 14px;
      border-radius: 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
      width: 100%;
      font-size: 12px;
    }

    /* Radar Box */
    .radar-box {
      height: 140px;
      background: #030712;
      border: 1px solid #1F2937;
      border-radius: 14px;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 12px;
      margin: 12px 0;
    }
    .beacon {
      width: 12px;
      height: 12px;
      background: #EF4444;
      border-radius: 50%;
      box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
      animation: pulse 1.5s infinite;
    }
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
      70% { box-shadow: 0 0 0 16px rgba(239, 68, 68, 0); }
      100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    /* Windshield Sticker Decal Layout */
    .sticker-decal {
      background: white;
      color: #111827;
      border: 4px solid #DC2626;
      border-radius: 20px;
      padding: 24px;
      max-width: 360px;
      margin: 0 auto;
      text-align: center;
      box-shadow: 0 15px 35px rgba(0,0,0,0.5);
    }
    .sticker-qr {
      background: white;
      padding: 10px;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      display: inline-block;
      margin: 12px 0;
    }
    .sticker-qr img {
      width: 180px;
      height: 180px;
      display: block;
    }

    /* Showcase Image Box */
    .showcase-img {
      width: 100%;
      height: 220px;
      object-fit: cover;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      margin-bottom: 12px;
    }

    /* Badges & Tables */
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 700;
    }
    .badge-green { background: rgba(16, 185, 129, 0.15); color: #34D399; border: 1px solid rgba(16, 185, 129, 0.3); }
    .badge-amber { background: rgba(245, 158, 11, 0.15); color: #FBBF24; border: 1px solid rgba(245, 158, 11, 0.3); }
    .badge-red { background: rgba(239, 68, 68, 0.15); color: #F87171; border: 1px solid rgba(239, 68, 68, 0.3); }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-top: 12px;
    }
    th, td {
      padding: 10px 14px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    th {
      color: #94A3B8;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>

  <div class="container">

    <!-- Top Client Header -->
    <header class="header">
      <div class="brand">
        <div class="brand-logo">+</div>
        <div>
          <div class="brand-title">LIFE<span>-LINK</span></div>
          <div class="brand-sub">Emergency Vehicle QR Safety Platform • Client Deliverable</div>
        </div>
      </div>
      <div class="client-badge">
        Client Presentation &amp; Interactive Demo
      </div>
    </header>

    <!-- Navigation Tabs -->
    <nav class="nav-tabs">
      <button class="nav-btn active" onclick="showTab('tab-pitch')">📋 Executive Overview &amp; Business Model</button>
      <button class="nav-btn" onclick="showTab('tab-phone')">📱 Interactive Emergency Screen (Zero Login)</button>
      <button class="nav-btn" onclick="showTab('tab-sticker')">🏷️ Windshield QR Decal Studio</button>
      <button class="nav-btn" onclick="showTab('tab-dashboard')">🚗 Vehicle Owner Dashboard</button>
      <button class="nav-btn" onclick="showTab('tab-admin')">🛡️ Superadmin Operations Center</button>
      <button class="nav-btn" onclick="showTab('tab-realworld')">📸 Real-World Vehicle Showcase</button>
    </nav>

    <!-- TAB 1: EXECUTIVE PITCH & ARCHITECTURE -->
    <section id="tab-pitch" class="tab-content active space-y-6">
      <div class="card" style="margin-bottom: 24px;">
        <h2 style="font-size: 24px; color: white; margin-bottom: 8px;">The Business Opportunity: Emergency Roadside Assistance in India</h2>
        <p style="color: #94A3B8; font-size: 14px; margin-bottom: 20px;">
          India has the highest road traffic accident fatality rate in the world. Unconscious or injured victims cannot communicate their blood group, life-threatening drug sensitivities, or emergency contacts. Bystanders want to help, but victim smartphones are locked or broken.
        </p>

        <div class="grid-3">
          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 18px;">
            <div style="font-size: 22px; margin-bottom: 8px;">⏱️</div>
            <h3 style="font-size: 16px; color: white; margin-bottom: 6px;">The "Golden Hour"</h3>
            <p style="font-size: 12px; color: #94A3B8;">
              Emergency medical intervention within the first 60 minutes reduces fatality by up to 50%. LIFE-LINK delivers critical data in under 5 seconds.
            </p>
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 18px;">
            <div style="font-size: 22px; margin-bottom: 8px;">🛡️</div>
            <h3 style="font-size: 16px; color: white; margin-bottom: 6px;">Two-Tier Privacy Protection</h3>
            <p style="font-size: 12px; color: #94A3B8;">
              Public emergency info (Blood group, allergies, family dialer) is accessible, while private owner data (address, email, docs) is <strong>permanently blocked</strong>.
            </p>
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 18px;">
            <div style="font-size: 22px; margin-bottom: 8px;">🚀</div>
            <h3 style="font-size: 16px; color: white; margin-bottom: 6px;">Zero App Friction</h3>
            <p style="font-size: 12px; color: #94A3B8;">
              Works natively on iPhone Camera, Android Google Lens, and WhatsApp. No helper registration, login, or app download required.
            </p>
          </div>
        </div>
      </div>

      <!-- Monetization & Plans -->
      <div class="card">
        <h2 style="font-size: 20px; color: white; margin-bottom: 16px;">SaaS Subscription Business Model</h2>
        <div class="grid-4">
          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 18px; text-align: center;">
            <div style="font-size: 14px; font-weight: 800; color: white;">FREE PLAN</div>
            <div style="font-size: 26px; font-weight: 900; color: white; margin: 8px 0;">₹0</div>
            <p style="font-size: 11px; color: #94A3B8; margin-bottom: 12px;">1 Vehicle • Basic Profile • 2 Emergency Contacts</p>
            <span class="badge badge-green">Free Forever</span>
          </div>

          <div style="background: rgba(220, 38, 38, 0.1); border: 2px solid #DC2626; border-radius: 14px; padding: 18px; text-align: center;">
            <div style="font-size: 14px; font-weight: 800; color: #FCA5A5;">PREMIUM PLAN</div>
            <div style="font-size: 26px; font-weight: 900; color: white; margin: 8px 0;">₹399<span style="font-size: 12px; color: #94A3B8;">/yr</span></div>
            <p style="font-size: 11px; color: #E2E8F0; margin-bottom: 12px;">Up to 3 Vehicles • 5 Contacts • Real-time Scan Logs</p>
            <span class="badge badge-red">Most Popular</span>
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 18px; text-align: center;">
            <div style="font-size: 14px; font-weight: 800; color: white;">FAMILY PLAN</div>
            <div style="font-size: 26px; font-weight: 900; color: white; margin: 8px 0;">₹799<span style="font-size: 12px; color: #94A3B8;">/yr</span></div>
            <p style="font-size: 11px; color: #94A3B8; margin-bottom: 12px;">Up to 6 Vehicles • Central Family Dashboard</p>
            <span class="badge badge-amber">Best for Families</span>
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 18px; text-align: center;">
            <div style="font-size: 14px; font-weight: 800; color: white;">COMMERCIAL FLEET</div>
            <div style="font-size: 26px; font-weight: 900; color: white; margin: 8px 0;">Custom</div>
            <p style="font-size: 11px; color: #94A3B8; margin-bottom: 12px;">Taxis • B2B Logistics • School Transportation</p>
            <span class="badge badge-green">High Margin B2B</span>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 2: INTERACTIVE SMARTPHONE EMERGENCY PORTAL -->
    <section id="tab-phone" class="tab-content space-y-6">
      <div class="card" style="margin-bottom: 20px; text-align: center;">
        <h2 style="font-size: 20px; color: white; margin-bottom: 6px;">The Hero Feature: Mobile Emergency Scan Portal</h2>
        <p style="font-size: 13px; color: #94A3B8;">
          This is exactly what a good Samaritan or police officer sees after scanning the windshield QR code with their phone.
        </p>
      </div>

      <div class="phone-wrapper">
        <div class="phone-notch"></div>
        <div class="phone-screen">

          <!-- Emergency Dial Topbar -->
          <div class="emergency-topbar">
            <div>
              <div style="font-size: 10px; font-weight: 900; letter-spacing: 0.5px;">EMERGENCY ASSISTANCE</div>
              <div style="font-size: 9px; opacity: 0.9;">Accident Scene Portal</div>
            </div>
            <div style="display: flex; gap: 6px;">
              <a href="tel:112" class="dial-btn">DIAL 112</a>
              <a href="tel:108" class="dial-btn dial-btn-amber">108</a>
            </div>
          </div>

          <!-- Vehicle Plate -->
          <div class="plate-card">
            <div style="display: flex; justify-content: space-between; font-size: 9px; font-weight: 700; color: #374151;">
              <span>IND</span>
              <span>BHARAT / INDIA VEHICLE REG</span>
              <span>🇮🇳</span>
            </div>
            <div class="plate-font plate-number">MH 02 CL 4022</div>
            <div class="plate-sub">HONDA CITY ZX i-VTEC • PEARL WHITE</div>
          </div>

          <!-- Medical Alert Card -->
          <div class="blood-card">
            <div>
              <div class="blood-title">Patient Blood Group</div>
              <div class="blood-val">O POSITIVE (O+)</div>
              <div style="font-size: 10px; color: #FECACA; margin-top: 4px;">✓ Verified Medical Record</div>
            </div>
            <div style="font-size: 32px;">🩸</div>
          </div>

          <!-- Severe Allergies -->
          <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 12px; padding: 12px; margin-bottom: 12px;">
            <div style="font-size: 11px; font-weight: 800; color: #FBBF24; margin-bottom: 6px;">⚠️ CRITICAL DRUG ALLERGIES:</div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              <span style="background: rgba(245, 158, 11, 0.25); color: #FEF3C7; font-size: 10px; font-weight: 700; padding: 4px 8px; border-radius: 6px;">
                Severe Penicillin Allergy
              </span>
              <span style="background: rgba(245, 158, 11, 0.25); color: #FEF3C7; font-size: 10px; font-weight: 700; padding: 4px 8px; border-radius: 6px;">
                Peanuts
              </span>
            </div>
          </div>

          <!-- Paramedic Note -->
          <div style="background: rgba(220, 38, 38, 0.1); border: 1px solid rgba(220, 38, 38, 0.3); border-radius: 12px; padding: 12px; font-size: 11px; margin-bottom: 14px;">
            <strong style="color: #FCA5A5;">Paramedic Note:</strong> Patient has mild asthma. Inhaler stored in driver armrest. Keep seated upright.
          </div>

          <!-- Emergency Contacts (1-Tap Call) -->
          <div style="background: #111827; border: 1px solid #1F2937; border-radius: 14px; padding: 14px; margin-bottom: 14px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #94A3B8;">Family Emergency Contacts</span>
              <span class="badge badge-green">Priority Call Tree</span>
            </div>

            <!-- Contact 1 -->
            <div style="background: #1F2937; border-radius: 10px; padding: 10px; margin-bottom: 8px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <div>
                  <div style="font-weight: 700; color: white;">Priya Sharma (Wife)</div>
                  <div style="font-size: 10px; color: #94A3B8;">+91 98201 12345</div>
                </div>
                <span class="badge badge-red">Priority 1</span>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                <a href="tel:+919820112345" class="btn-red">📞 CALL WIFE</a>
                <button onclick="alert('Triggered WhatsApp Emergency Distress dispatch to +91 98201 12345 with vehicle location coordinates.')" class="btn-emerald">💬 WHATSAPP</button>
              </div>
            </div>

            <!-- Contact 2 -->
            <div style="background: #1F2937; border-radius: 10px; padding: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <div>
                  <div style="font-weight: 700; color: white;">Rajesh Sharma (Brother)</div>
                  <div style="font-size: 10px; color: #94A3B8;">+91 98202 67890</div>
                </div>
                <span class="badge badge-amber">Priority 2</span>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                <a href="tel:+919820267890" class="btn-red">📞 CALL BROTHER</a>
                <button onclick="alert('Triggered WhatsApp Emergency Distress dispatch to brother.')" class="btn-emerald">💬 WHATSAPP</button>
              </div>
            </div>
          </div>

          <!-- Radar & Hospitals -->
          <div class="radar-box">
            <div class="beacon"></div>
            <div style="font-size: 11px; font-weight: 800; color: white; margin-top: 8px;">GPS ACCIDENT LOCATION LOCKED</div>
            <div style="font-size: 10px; color: #34D399; font-family: monospace;">19.0596° N, 72.8295° E (Bandra, Mumbai)</div>
          </div>

          <!-- Nearby Hospitals -->
          <div style="background: #111827; border: 1px solid #1F2937; border-radius: 14px; padding: 12px;">
            <div style="font-size: 11px; font-weight: 800; color: #94A3B8; text-transform: uppercase; margin-bottom: 8px;">Nearby 24/7 Trauma Centers</div>
            <div style="background: #1F2937; border-radius: 10px; padding: 10px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: 700; color: white; font-size: 11px;">Lilavati Hospital &amp; Research</div>
                <div style="font-size: 10px; color: #94A3B8;">Bandra West • 0.9 km (4m drive)</div>
              </div>
              <a href="tel:02226568000" class="dial-btn" style="padding: 4px 8px; font-size: 10px;">Call Casualty</a>
            </div>
            <div style="background: #1F2937; border-radius: 10px; padding: 10px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: 700; color: white; font-size: 11px;">Hinduja Hospital &amp; Trauma</div>
                <div style="font-size: 10px; color: #94A3B8;">Mahim • 2.8 km (8m drive)</div>
              </div>
              <a href="tel:02224452222" class="dial-btn" style="padding: 4px 8px; font-size: 10px;">Call Casualty</a>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- TAB 3: WINDSHIELD STICKER STUDIO -->
    <section id="tab-sticker" class="tab-content space-y-6">
      <div class="grid-2">
        <div class="card" style="display: flex; flex-direction: column; justify-content: center; text-align: center;">
          <h2 style="font-size: 22px; color: white; margin-bottom: 8px;">Windshield Decal Sticker Decal</h2>
          <p style="font-size: 13px; color: #94A3B8; margin-bottom: 20px;">
            Engineered for physical windshield placement. High-contrast border, reflective license plate badge, and prominent emergency scan instruction.
          </p>

          <!-- Sticker Decal -->
          <div class="sticker-decal">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111827; padding-bottom: 6px;">
              <div style="display: flex; align-items: center; gap: 6px; text-align: left;">
                <div style="width: 22px; height: 22px; background: #DC2626; border-radius: 4px; color: white; font-weight: 900; font-size: 12px; display: flex; align-items: center; justify-content: center;">+</div>
                <div>
                  <div style="font-size: 9px; font-weight: 900; color: #000; text-transform: uppercase;">LIFE-LINK SAFETY</div>
                  <div style="font-size: 7px; color: #64748B; font-weight: 700;">EMERGENCY VEHICLE CONTACT</div>
                </div>
              </div>
              <span style="background: #DC2626; color: white; font-size: 8px; font-weight: 900; padding: 2px 6px; border-radius: 4px;">
                SCAN IN ACCIDENT
              </span>
            </div>

            <div style="background: #FCD34D; border: 1px solid #000; border-radius: 8px; padding: 6px; margin: 10px 0;">
              <div style="font-size: 7px; font-weight: 800; color: #374151;">REPUBLIC OF INDIA / IND</div>
              <div class="plate-font" style="font-size: 24px; font-weight: 900; color: #000;">MH 02 CL 4022</div>
            </div>

            <div class="sticker-qr">
              <img src="${sampleQrSvg}" alt="Emergency QR Code">
            </div>

            <div style="font-size: 10px; font-weight: 900; color: #DC2626; text-transform: uppercase;">
              SCAN TO CONTACT FAMILY &amp; VIEW MEDICAL INFO
            </div>
            <div style="font-size: 8px; color: #64748B; margin-top: 2px;">
              NO APP NEEDED • Open phone camera and point at code
            </div>

            <div style="border-top: 1px solid #E2E8F0; padding-top: 6px; margin-top: 8px; display: flex; justify-content: space-between; font-size: 8px; font-weight: 700; color: #475569;">
              <div>Emergency: 112 | 108</div>
              <div>www.lifelink.in</div>
            </div>
          </div>

          <div style="margin-top: 20px;">
            <button onclick="window.print()" class="btn-red" style="max-width: 280px; margin: 0 auto;">
              🖨️ Print Decal (3.5" x 4.5")
            </button>
          </div>
        </div>

        <div class="card space-y-4">
          <h3 style="font-size: 18px; color: white;">Placement Specifications</h3>
          <ul style="font-size: 13px; color: #94A3B8; space-y: 10px; padding-left: 18px;">
            <li><strong>Position:</strong> Affix on the bottom-left corner of the front windshield (passenger side) or bottom-right corner.</li>
            <li><strong>Material:</strong> Weatherproof, scratch-resistant vinyl sticker with UV coating.</li>
            <li><strong>Durability:</strong> Designed to withstand heavy rain, high heat, and car washes.</li>
            <li><strong>Motorcycle Use:</strong> Front windscreen visor, fuel tank side, or rear of helmet.</li>
          </ul>

          <div style="margin-top: 24px; padding: 16px; background: rgba(255,255,255,0.03); border-radius: 12px;">
            <h4 style="font-size: 14px; color: white; margin-bottom: 6px;">Client Pitch Note:</h4>
            <p style="font-size: 12px; color: #94A3B8;">
              Unlike ordinary paper stickers, the LIFE-LINK decal uses tokenized QR codes. If a vehicle is sold or stickers are damaged, owners generate a new token in 1 click without re-registering.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 4: VEHICLE OWNER DASHBOARD -->
    <section id="tab-dashboard" class="tab-content space-y-6">
      <div class="card" style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 22px; color: white;">Vehicle Owner Portal: Vikramaditya Sharma</h2>
            <p style="font-size: 12px; color: #94A3B8;">Registered Mobile: +91 9876543210 • Plan: PREMIUM</p>
          </div>
          <span class="badge badge-green" style="font-size: 13px; padding: 8px 14px;">
            ✓ Safety Readiness: 95% Complete
          </span>
        </div>
      </div>

      <div class="grid-2">
        <!-- Vehicle 1 Card -->
        <div class="card">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
            <div>
              <span class="badge badge-green">● Active QR Sticker</span>
              <div class="plate-font" style="font-size: 26px; font-weight: 900; color: white; margin-top: 6px;">MH 02 CL 4022</div>
              <div style="font-size: 12px; color: #94A3B8;">Honda City ZX i-VTEC • Pearl White</div>
            </div>
            <span class="badge badge-red" style="font-size: 12px;">Blood: O+</span>
          </div>

          <div style="background: rgba(255,255,255,0.03); border-radius: 10px; padding: 10px; font-size: 11px; color: #94A3B8; margin-bottom: 14px;">
            <div>Allergies: <strong>Severe Penicillin Allergy, Peanuts</strong></div>
            <div>Contacts: <strong>2 Family Contacts (Priya Sharma, Rajesh Sharma)</strong></div>
            <div>Recent Scans: <strong>9 times recorded</strong></div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <button onclick="showTab('tab-phone')" class="btn-red">Preview Scan Screen</button>
            <button onclick="showTab('tab-sticker')" class="btn-emerald">Print Decal</button>
          </div>
        </div>

        <!-- Vehicle 2 Card -->
        <div class="card">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
            <div>
              <span class="badge badge-green">● Active QR Sticker</span>
              <div class="plate-font" style="font-size: 26px; font-weight: 900; color: white; margin-top: 6px;">DL 01 AB 1234</div>
              <div style="font-size: 12px; color: #94A3B8;">Mahindra XUV700 AX7 Luxury • Midnight Black</div>
            </div>
            <span class="badge badge-amber" style="font-size: 12px;">Blood: B+</span>
          </div>

          <div style="background: rgba(255,255,255,0.03); border-radius: 10px; padding: 10px; font-size: 11px; color: #94A3B8; margin-bottom: 14px;">
            <div>Allergies: <strong>Sulfa Drugs / Sulfonamides</strong></div>
            <div>Contacts: <strong>1 Contact (Sunita Sharma - Mother)</strong></div>
            <div>Recent Scans: <strong>3 times recorded</strong></div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <button onclick="alert('Viewing DL 01 AB 1234 profile.')" class="btn-red">Preview Scan Screen</button>
            <button onclick="showTab('tab-sticker')" class="btn-emerald">Print Decal</button>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 5: SUPERADMIN OPERATIONS -->
    <section id="tab-admin" class="tab-content space-y-6">
      <div class="card" style="margin-bottom: 20px;">
        <h2 style="font-size: 22px; color: white; margin-bottom: 4px;">National Operations Center &amp; Moderation</h2>
        <p style="font-size: 12px; color: #94A3B8;">Central administrator dashboard for user registries, scan volumes, and 1-click QR revocation.</p>
      </div>

      <div class="grid-4" style="margin-bottom: 24px;">
        <div class="card" style="text-align: center; padding: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: #94A3B8;">TOTAL REGISTERED USERS</div>
          <div style="font-size: 28px; font-weight: 900; color: white; margin: 6px 0;">1,248</div>
          <span class="badge badge-green">● OTP Verified</span>
        </div>

        <div class="card" style="text-align: center; padding: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: #94A3B8;">TOTAL VEHICLES</div>
          <div style="font-size: 28px; font-weight: 900; color: white; margin: 6px 0;">1,892</div>
          <span style="font-size: 11px; color: #94A3B8;">Cars, SUVs &amp; Bikes</span>
        </div>

        <div class="card" style="text-align: center; padding: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: #94A3B8;">ACTIVE QR STICKERS</div>
          <div style="font-size: 28px; font-weight: 900; color: #34D399; margin: 6px 0;">1,810</div>
          <span class="badge badge-green">On Windshields</span>
        </div>

        <div class="card" style="text-align: center; padding: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: #94A3B8;">TOTAL SCANS</div>
          <div style="font-size: 28px; font-weight: 900; color: #F87171; margin: 6px 0;">4,390</div>
          <span style="font-size: 11px; color: #94A3B8;">Roadside Events</span>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size: 16px; color: white; margin-bottom: 12px;">Active Emergency QR Registry</h3>
        <table>
          <thead>
            <tr>
              <th>Public Token</th>
              <th>Vehicle Plate</th>
              <th>Owner Phone</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="font-family: monospace; color: #F87171; font-weight: 700;">LL-DEMO-MH02-SAFE</td>
              <td class="plate-font" style="font-size: 14px; color: white;">MH 02 CL 4022</td>
              <td>+91 9876543210</td>
              <td><span class="badge badge-green">ACTIVE</span></td>
              <td><button onclick="alert('Simulated: Token LL-DEMO-MH02-SAFE has been revoked.')" style="background: rgba(239, 68, 68, 0.2); border: 1px solid #EF4444; color: #FCA5A5; font-size: 10px; padding: 4px 8px; border-radius: 6px; cursor: pointer;">Revoke QR</button></td>
            </tr>
            <tr>
              <td style="font-family: monospace; color: #F87171; font-weight: 700;">LL-DEMO-DL01-SAFE</td>
              <td class="plate-font" style="font-size: 14px; color: white;">DL 01 AB 1234</td>
              <td>+91 9876543210</td>
              <td><span class="badge badge-green">ACTIVE</span></td>
              <td><button onclick="alert('Simulated: Token LL-DEMO-DL01-SAFE has been revoked.')" style="background: rgba(239, 68, 68, 0.2); border: 1px solid #EF4444; color: #FCA5A5; font-size: 10px; padding: 4px 8px; border-radius: 6px; cursor: pointer;">Revoke QR</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- TAB 6: REAL WORLD VEHICLE SHOWCASE -->
    <section id="tab-realworld" class="tab-content space-y-6">
      <div class="card" style="margin-bottom: 20px;">
        <h2 style="font-size: 22px; color: white; margin-bottom: 6px;">Visual Prototype &amp; Real-World Testing</h2>
        <p style="font-size: 13px; color: #94A3B8;">Real photographic assets showing the user experience from windshield sticker application to smartphone scanning.</p>
      </div>

      <div class="grid-3">
        <div class="card">
          <img src="${imgPlacement}" class="showcase-img" alt="Windshield Placement">
          <h4 style="font-size: 15px; color: white; margin-bottom: 4px;">1. Windshield Placement</h4>
          <p style="font-size: 12px; color: #94A3B8;">Affixed to bottom corner of car windshield, visible outside even when doors are locked.</p>
        </div>

        <div class="card">
          <img src="${imgScanNoApp}" class="showcase-img" alt="Scanning No App Needed">
          <h4 style="font-size: 15px; color: white; margin-bottom: 4px;">2. Zero-App Smartphone Scan</h4>
          <p style="font-size: 12px; color: #94A3B8;">Good Samaritan points any smartphone camera at the sticker to immediately load victim profile.</p>
        </div>

        <div class="card">
          <img src="${imgWindshieldGirl}" class="showcase-img" alt="Bystander Roadside Scan">
          <h4 style="font-size: 15px; color: white; margin-bottom: 4px;">3. Instant Roadside Connection</h4>
          <p style="font-size: 12px; color: #94A3B8;">Loads within milliseconds even in low-bandwidth 3G/4G connectivity environments.</p>
        </div>

        <div class="card">
          <img src="${imgEmergencyDial}" class="showcase-img" alt="Emergency Hotline Dialing">
          <h4 style="font-size: 15px; color: white; margin-bottom: 4px;">4. 1-Tap National Emergency Dialing</h4>
          <p style="font-size: 12px; color: #94A3B8;">Direct calling buttons for 112 (National Emergency), 108 (Ambulance), and 100 (Police).</p>
        </div>

        <div class="card">
          <img src="${imgRadarAmbulance}" class="showcase-img" alt="Nearby Hospital and Ambulance Radar">
          <h4 style="font-size: 15px; color: white; margin-bottom: 4px;">5. Healthcare Locator Radar</h4>
          <p style="font-size: 12px; color: #94A3B8;">Locates closest 24/7 trauma departments with driving distance and turn-by-turn navigation.</p>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer style="text-align: center; font-size: 12px; color: #64748B; margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.08);">
      &copy; 2026 LIFE-LINK Emergency Vehicle Safety System • Prepared for Client Demonstration &amp; Deployment Review
    </footer>

  </div>

  <script>
    function showTab(tabId) {
      document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');

      const btns = document.querySelectorAll('.nav-btn');
      btns.forEach(btn => {
        if (btn.getAttribute('onclick')?.includes(tabId)) {
          btn.classList.add('active');
        }
      });
    }
  </script>
</body>
</html>`;

const outPath1 = path.join(process.cwd(), 'LIFE-LINK-Client-Presentation.html');
fs.writeFileSync(outPath1, clientHtml, 'utf-8');
console.log('Created standalone client deliverable at:', outPath1);

const ARTIFACT_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\7bd69353-edd7-45b1-8b7f-1a6544191318';
const outPath2 = path.join(ARTIFACT_DIR, 'LIFE-LINK-Client-Presentation.html');
fs.writeFileSync(outPath2, clientHtml, 'utf-8');
console.log('Created artifact deliverable at:', outPath2);
