import { EventEmitter } from 'node:events';
import { handleApiRoute } from './routes/api.ts';
import { renderLandingPage } from './views/landing.ts';
import { renderEmergencyScanPage } from './views/emergency.ts';
import { renderAdminPage } from './views/admin.ts';
import { renderStaffPage } from './views/staff.ts';
import { renderCustomerRegisterPage } from './views/customer_register.ts';
import { renderLoginPage, renderRegisterPage } from './views/auth.ts';
import { renderLayout } from './views/layout.ts';
import { EmergencyService } from './services/emergency.ts';
import { Database } from './db/database.ts';

class MockRequest extends EventEmitter {
  method: string;
  url: string;
  headers: Record<string, string>;
  socket = { remoteAddress: '127.0.0.1' };

  constructor(method: string, url: string, headers: Record<string, string> = {}, body?: string) {
    super();
    this.method = method;
    this.url = url;
    this.headers = headers;
    if (body) {
      process.nextTick(() => {
        this.emit('data', Buffer.from(body));
        this.emit('end');
      });
    } else {
      process.nextTick(() => this.emit('end'));
    }
  }
}

class MockResponse extends EventEmitter {
  statusCode: number = 200;
  headers: Record<string, string> = {};
  body: string = '';

  writeHead(status: number, headers: Record<string, string> = {}) {
    this.statusCode = status;
    Object.assign(this.headers, headers);
  }

  setHeader(name: string, value: string) {
    this.headers[name.toLowerCase()] = value;
  }

  end(data?: string) {
    if (data) this.body += data;
    this.emit('finish');
  }

  get json() {
    try {
      return JSON.parse(this.body);
    } catch {
      return null;
    }
  }
}

async function testAll() {
  console.log('======================================================');
  console.log('   RUNNING DIRECT FULL-STACK COMPONENT & ROUTE TESTS  ');
  console.log('======================================================\n');

  let passed = 0;

  // 1. Landing Page Render Test (Light Theme + Theme Toggle + Organization CTA)
  const landingHtml = renderLayout('Home', renderLandingPage(), '/');
  if (landingHtml.includes('One Scan. One Life.') && landingHtml.includes('MH 02 CL 4022') && landingHtml.includes('toggleTheme()') && landingHtml.includes('openEnquiryModal()')) {
    console.log('  ✓ PASS: Landing Page rendered with Light Theme, Dark Toggle & Get Safety Sticker CTA');
    passed++;
  } else {
    console.error('  ✕ FAIL: Landing Page render');
  }

  // 2. Emergency Scan Page (Zero Login, Light/Dark Toggle)
  const scanData = EmergencyService.getPublicEmergencyData('LL-DEMO-MH02-SAFE', {
    ip: '127.0.0.1',
    userAgent: 'Test Mobile Camera'
  });
  const emergencyHtml = renderLayout('Emergency', renderEmergencyScanPage(scanData, 'LL-DEMO-MH02-SAFE'), '/emergency/LL-DEMO-MH02-SAFE');
  if (emergencyHtml.includes('MH 02 CL 4022') && emergencyHtml.includes('O+') && emergencyHtml.includes('Priya Sharma') && emergencyHtml.includes('DIAL 112')) {
    console.log('  ✓ PASS: Emergency Scan Page rendered with Vehicle Reg, Blood Group, Family Contacts & 112 Hotline');
    passed++;
  } else {
    console.error('  ✕ FAIL: Emergency Scan Page render');
  }

  // 3. Login & Notice Pages (Staff & Admin Only)
  const loginHtml = renderLayout('Login', renderLoginPage(), '/login');
  const regHtml = renderLayout('Register', renderRegisterPage(), '/register');
  if (loginHtml.includes('Staff &amp; Admin Sign In') && loginHtml.includes('9876543211') && regHtml.includes('Organization-Managed Platform')) {
    console.log('  ✓ PASS: Login (Staff/Admin) and Organization-Managed Notice Pages rendered');
    passed++;
  } else {
    console.error('  ✕ FAIL: Auth Pages render');
  }

  // 4. Customer 8-Step Registration & Staff Portal Views
  const custRegHtml = renderLayout('Register Customer', renderCustomerRegisterPage({ role: 'staff', name: 'Amit Verma' }), '/customer/new');
  const staffHtml = renderLayout('Staff Portal', renderStaffPage({ full_name: 'Amit Verma', mobile_number: '9876543211' }), '/staff');
  const adminHtml = renderLayout('Admin', renderAdminPage(), '/admin');
  if (custRegHtml.includes('Step 1: Customer Personal Details') && custRegHtml.includes('Step 8: Final Review') && staffHtml.includes('Sub-User Staff Portal') && adminHtml.includes('Super Admin Headquarters')) {
    console.log('  ✓ PASS: 8-Step Customer Registration, Staff Portal, and Super Admin Dashboard rendered');
    passed++;
  } else {
    console.error('  ✕ FAIL: Staff/Admin/Registration Views');
  }

  // 5. API Route: Public Emergency Scan JSON
  const req1 = new MockRequest('GET', '/api/emergency/scan/LL-DEMO-MH02-SAFE') as any;
  const res1 = new MockResponse() as any;
  await handleApiRoute(req1, res1, new URL('http://localhost/api/emergency/scan/LL-DEMO-MH02-SAFE'));
  if (res1.statusCode === 200 && res1.json?.data?.vehicle?.registrationNumber === 'MH 02 CL 4022') {
    console.log('  ✓ PASS: API /api/emergency/scan/:token returns validated emergency profile');
    passed++;
  } else {
    console.error('  ✕ FAIL: API /api/emergency/scan/:token', res1.statusCode, res1.body);
  }

  // 6. API Route: Nearby Hospitals by GPS
  const req2 = new MockRequest('GET', '/api/emergency/nearby-hospitals?lat=19.0514&lng=72.8295') as any;
  const res2 = new MockResponse() as any;
  await handleApiRoute(req2, res2, new URL('http://localhost/api/emergency/nearby-hospitals?lat=19.0514&lng=72.8295'));
  if (res2.statusCode === 200 && res2.json?.hospitals?.length > 0) {
    console.log(`  ✓ PASS: API /api/emergency/nearby-hospitals returned ${res2.json.hospitals.length} nearby healthcare centers`);
    passed++;
  } else {
    console.error('  ✕ FAIL: API nearby hospitals', res2.statusCode);
  }

  // 7. API Route: Staff Login (9876543211 / staff123)
  const req3 = new MockRequest('POST', '/api/auth/login', {}, JSON.stringify({ mobileNumber: '9876543211', password: 'staff123' })) as any;
  const res3 = new MockResponse() as any;
  await handleApiRoute(req3, res3, new URL('http://localhost/api/auth/login'));
  let staffToken = '';
  if (res3.statusCode === 200 && res3.json?.token && res3.json?.user?.role === 'staff') {
    staffToken = res3.json.token;
    console.log('  ✓ PASS: API /api/auth/login authenticated Staff Officer and generated session token');
    passed++;
  } else {
    console.error('  ✕ FAIL: API /api/auth/login (staff)', res3.statusCode, res3.body);
  }

  // 8. API Route: Staff Overview
  if (staffToken) {
    const req4 = new MockRequest('GET', '/api/staff/overview', { authorization: `Bearer ${staffToken}` }) as any;
    const res4 = new MockResponse() as any;
    await handleApiRoute(req4, res4, new URL('http://localhost/api/staff/overview'));
    if (res4.statusCode === 200 && res4.json?.stats?.totalCustomers >= 1 && res4.json?.stats?.totalVehicles >= 2) {
      console.log(`  ✓ PASS: API /api/staff/overview returned metrics (${res4.json.stats.totalCustomers} customers, ${res4.json.stats.totalVehicles} vehicles)`);
      passed++;
    } else {
      console.error('  ✕ FAIL: API /api/staff/overview', res4.statusCode, res4.body);
    }
  }

  // 9. API Route: Share Accident GPS Coordinates
  const req5 = new MockRequest('POST', '/api/emergency/share-location', {}, JSON.stringify({
    publicToken: 'LL-DEMO-MH02-SAFE',
    lat: 19.0760,
    lng: 72.8777,
    contactPhone: '+919820112345'
  })) as any;
  const res5 = new MockResponse() as any;
  await handleApiRoute(req5, res5, new URL('http://localhost/api/emergency/share-location'));
  if (res5.statusCode === 200 && res5.json?.googleMapsLink && res5.json?.whatsAppLink) {
    console.log('  ✓ PASS: API /api/emergency/share-location generated Google Maps & WhatsApp distress link');
    passed++;
  } else {
    console.error('  ✕ FAIL: API /api/emergency/share-location', res5.statusCode, res5.body);
  }

  // 10. Super Admin Master Data API
  const reqAdminLogin = new MockRequest('POST', '/api/auth/login', {}, JSON.stringify({ mobileNumber: '9999999999', password: 'admin123' })) as any;
  const resAdminLogin = new MockResponse() as any;
  await handleApiRoute(reqAdminLogin, resAdminLogin, new URL('http://localhost/api/auth/login'));
  const adminToken = resAdminLogin.json?.token || '';

  const req6 = new MockRequest('GET', '/api/admin/master-data', { authorization: `Bearer ${adminToken}` }) as any;
  const res6 = new MockResponse() as any;
  await handleApiRoute(req6, res6, new URL('http://localhost/api/admin/master-data'));
  if (res6.statusCode === 200 && res6.json?.stats?.totalCustomers >= 1 && res6.json?.staff?.length >= 2) {
    console.log(`  ✓ PASS: Admin API /api/admin/master-data returned master metrics (${res6.json.stats.totalCustomers} customers, ${res6.json.staff.length} staff members)`);
    passed++;
  } else {
    console.error('  ✕ FAIL: Admin API /api/admin/master-data', res6.statusCode, res6.body);
  }

  console.log('\n======================================================');
  console.log(`   DIRECT TEST SUITE: ${passed}/10 PASSED!             `);
  console.log('======================================================\n');
  if (passed < 10) process.exit(1);
}

testAll().catch(err => {
  console.error(err);
  process.exit(1);
});
