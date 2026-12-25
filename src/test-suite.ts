import { Database } from './db/database.ts';
import { Security, OTPStore, RateLimiter } from './utils/crypto.ts';
import { EmergencyService } from './services/emergency.ts';
import { GeoService } from './services/geo.ts';
import { QRCodeEncoder } from './utils/qrcode.ts';

async function runTestSuite() {
  console.log('====================================================');
  console.log('  RUNNING COMPREHENSIVE LIFE-LINK SYSTEM TEST SUITE  ');
  console.log('  Organization-Managed Vehicle Safety Platform       ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail: string = '') {
    if (condition) {
      console.log(`  ✓ PASS: ${testName} ${detail ? `(${detail})` : ''}`);
      passed++;
    } else {
      console.error(`  ✕ FAIL: ${testName} ${detail ? `(${detail})` : ''}`);
      failed++;
    }
  }

  const db = Database.get();

  // Test 1: Database Tables & Organization Schema
  console.log('\n--- 1. DATABASE SCHEMA & ORGANIZATION TABLES ---');
  const requiredTables = [
    'users', 'customers', 'customer_documents', 'vehicles',
    'emergency_profiles', 'emergency_contacts', 'privacy_settings',
    'qr_codes', 'sticker_installations', 'service_records',
    'customer_enquiries', 'qr_scan_logs', 'activity_logs',
    'hospitals', 'ambulance_services', 'abuse_reports', 'auth_sessions'
  ];

  for (const tbl of requiredTables) {
    const res = db.prepare(`SELECT count(*) as c FROM sqlite_master WHERE type='table' AND name=?`).get(tbl) as any;
    assert(res.c === 1, `Table Exists: ${tbl}`);
  }

  // Test 2: Role Separation & Preloaded Accounts
  console.log('\n--- 2. ROLE SEPARATION (SUPER ADMIN & SUB-USERS / STAFF) ---');
  const adminUser = db.prepare("SELECT * FROM users WHERE mobile_number = '9999999999'").get() as any;
  assert(!!adminUser, 'Super Admin Preloaded (9999999999)');
  assert(adminUser?.role === 'admin', 'Super Admin Role Verified');
  assert(Security.verifyPassword('admin123', adminUser.password_hash), 'Super Admin Password Verified');

  const staffUser = db.prepare("SELECT * FROM users WHERE mobile_number = '9876543211'").get() as any;
  assert(!!staffUser, 'Staff Sub-User Preloaded (9876543211)');
  assert(staffUser?.role === 'staff', 'Staff Sub-User Role Verified');
  assert(Security.verifyPassword('staff123', staffUser.password_hash), 'Staff Sub-User Password Verified');

  // Verify Customers DO NOT have login accounts in users table
  const custInUsers = db.prepare("SELECT count(*) as c FROM users WHERE role = 'customer' OR role = 'owner'").get() as any;
  assert(custInUsers.c === 0, 'No Customer Self-Login Accounts in users table (Organization-Managed)');

  // Test 3: Customer Records & DL/RC Documents
  console.log('\n--- 3. CUSTOMER DOSSIER & DOCUMENT VERIFICATION ---');
  const demoCust = db.prepare("SELECT * FROM customers WHERE customer_id = 'LL-CUST-1001'").get() as any;
  assert(!!demoCust, 'Demo Customer Found (Vikramaditya Sharma)');
  assert(demoCust.city === 'Mumbai', 'Customer City Recorded');

  const dlDoc = db.prepare("SELECT * FROM customer_documents WHERE customer_id = ? AND doc_type = 'driving_licence'").get(demoCust.id) as any;
  assert(!!dlDoc, 'Driving Licence Document Archived');
  assert(dlDoc?.verification_status === 'verified', 'Driving Licence Marked Verified by Staff');

  // Test 4: Multi-Vehicle Support & Sticker Installation Pipeline
  console.log('\n--- 4. MULTI-VEHICLE & STICKER INSTALLATION PIPELINE ---');
  const vehicles = db.prepare('SELECT * FROM vehicles WHERE customer_id = ?').all(demoCust.id) as any[];
  assert(vehicles.length >= 2, 'Multi-Vehicle Registered for Customer', `${vehicles.length} vehicles (Honda City & Tata Nexon EV)`);

  const v1 = vehicles[0];
  const installRecord = db.prepare('SELECT * FROM sticker_installations WHERE vehicle_id = ?').get(v1.id) as any;
  assert(!!installRecord, 'Sticker Installation Task Created for Vehicle');
  assert(['pending_print', 'printed', 'installed'].includes(installRecord.status), 'Valid Sticker Pipeline Status', installRecord.status);

  // Test 5: Emergency Public Scan (Zero Login & Strict Privacy Redaction)
  console.log('\n--- 5. EMERGENCY SCAN & PRIVACY REDACTION (ZERO LOGIN) ---');
  const scanResult = EmergencyService.getPublicEmergencyData('LL-DEMO-MH02-SAFE', {
    ip: '103.21.244.2',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4)',
    action: 'viewed'
  });

  assert(scanResult.status === 'valid', 'Public QR Token Resolution', 'LL-DEMO-MH02-SAFE');
  assert(scanResult.data?.vehicle.registrationNumber === 'MH 02 CL 4022', 'Vehicle Plate Resolved', 'MH 02 CL 4022');
  assert(scanResult.data?.medical.bloodGroup === 'O+', 'Verified Blood Group Extracted', 'O+ (verified)');
  assert(scanResult.data?.medical.allergies.some(a => a.includes('Penicillin')) || false, 'Penicillin Allergy Warning Extracted');
  assert(scanResult.data?.contacts.length! >= 2, 'Family Emergency Contacts Accessible', `${scanResult.data?.contacts.length} contacts`);

  // Crucial DPDP Privacy Check: Redaction Verification
  const dataString = JSON.stringify(scanResult);
  assert(!dataString.includes('password_hash'), 'Privacy: No password hashes exposed');
  assert(!dataString.includes('residential_address'), 'Privacy: Home address strictly redacted');
  assert(!dataString.includes('Sea Green Heights'), 'Privacy: Street address strictly redacted');
  assert(!dataString.includes('MH02 20120045678'), 'Privacy: Driving Licence number strictly redacted');
  assert(!dataString.includes('vikram.sharma@example.com'), 'Privacy: Customer email strictly redacted');

  // Test 6: Geolocation & Distance Calculation
  console.log('\n--- 6. GEOLOCATION & NEARBY HEALTHCARE SEARCH ---');
  const nearbyHospitals = GeoService.getNearbyHospitals(19.0596, 72.8295, 3);
  assert(nearbyHospitals.length === 3, 'Nearby Hospitals Located', `${nearbyHospitals.length} hospitals`);
  assert(nearbyHospitals[0].distanceKm < 5, 'Distance Calculation Accurate', `${nearbyHospitals[0].name}: ${nearbyHospitals[0].distanceKm} km`);

  const ambulances = GeoService.getAmbulanceServices();
  assert(ambulances.length >= 4, 'Verified Ambulance Fleets Loaded', `${ambulances.length} providers`);
  assert(ambulances[0].phoneNumber === '108', 'Govt 108 Ambulance Hotline Listed');

  // Test 7: Pure TypeScript QR Code Generator
  console.log('\n--- 7. PURE TYPESCRIPT QR CODE GENERATOR ---');
  const qrSvg = QRCodeEncoder.generateSVG('http://localhost:3000/emergency/LL-DEMO-MH02-SAFE', { size: 256 });
  assert(qrSvg.includes('<svg') && qrSvg.includes('</svg>'), 'QR Code SVG Generated Validly', `${qrSvg.length} bytes`);
  assert(qrSvg.includes('viewBox="0 0 256 256"'), 'QR Code Dimensions Applied');

  // Test 8: QR Revocation & Invalidation
  console.log('\n--- 8. QR CODE REVOCATION & ABUSE PROTECTION ---');
  db.prepare("UPDATE qr_codes SET status = 'revoked' WHERE public_token = 'LL-DEMO-DL01-SAFE'").run();
  const revokedScan = EmergencyService.getPublicEmergencyData('LL-DEMO-DL01-SAFE', { action: 'viewed' });
  assert(revokedScan.status === 'revoked', 'Revoked QR Code Immediately Blocks Emergency Profile');
  // Restore for testing
  db.prepare("UPDATE qr_codes SET status = 'active' WHERE public_token = 'LL-DEMO-DL01-SAFE'").run();

  // Test 9: Public Customer Enquiry Capture
  console.log('\n--- 9. PUBLIC CUSTOMER ENQUIRY CAPTURE ---');
  const enqRes = db.prepare(`
    INSERT INTO customer_enquiries (full_name, mobile_number, city, vehicle_type, message, status)
    VALUES ('Ananya Iyer', '9820011223', 'Mumbai', 'SUV', 'Interested in Premium safety sticker for my Harrier', 'new')
  `).run();
  assert(Number(enqRes.lastInsertRowid) > 0, 'Customer Enquiry Captured');
  const enq = db.prepare("SELECT * FROM customer_enquiries WHERE mobile_number = '9820011223'").get() as any;
  assert(enq.status === 'new', 'Enquiry Status Recorded as new');

  // Summary
  console.log('\n====================================================');
  console.log(`  TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test Suite encountered unhandled fatal exception:', err);
  process.exit(1);
});
