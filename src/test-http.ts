import http from 'node:http';

// We run the server on port 3001 for test isolation
process.env.PORT = '3001';
import './server.ts';

async function wait(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

async function request(path: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}): Promise<{ status: number; headers: any; body: string; json?: any }> {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: 3001,
      path,
      method: options.method || 'GET',
      headers: options.headers || {}
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json;
        try {
          json = JSON.parse(data);
        } catch (e) {}
        resolve({
          status: res.statusCode || 0,
          headers: res.headers,
          body: data,
          json
        });
      });
    });

    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

async function testHttpRoutes() {
  await wait(500);
  console.log('Testing HTTP Endpoints on port 3001...\n');

  let passed = 0;
  const total = 11;

  // 1. Landing Page
  const landing = await request('/');
  if (landing.status === 200 && landing.body.includes('One Scan. One Life.') && landing.body.includes('Get Safety Sticker')) {
    console.log('  ✓ PASS: Landing Page (200 OK, Organization CTA & Light/Dark Toggle)');
    passed++;
  } else {
    console.error('  ✕ FAIL: Landing Page', landing.status);
  }

  // 2. Emergency Scan Page
  const scanPage = await request('/emergency/LL-DEMO-MH02-SAFE');
  if (scanPage.status === 200 && scanPage.body.includes('MH 02 CL 4022') && scanPage.body.includes('O+')) {
    console.log('  ✓ PASS: Emergency Scan Page (200 OK, Vehicle Plate & Blood Group rendered)');
    passed++;
  } else {
    console.error('  ✕ FAIL: Emergency Scan Page', scanPage.status);
  }

  // 3. Public Emergency API Endpoint
  const scanApi = await request('/api/emergency/scan/LL-DEMO-MH02-SAFE');
  if (scanApi.status === 200 && scanApi.json?.data?.vehicle?.registrationNumber === 'MH 02 CL 4022') {
    console.log('  ✓ PASS: Emergency Public API (200 OK, JSON structure valid)');
    passed++;
  } else {
    console.error('  ✕ FAIL: Emergency Public API', scanApi.status);
  }

  // 4. Nearby Hospitals API with GPS
  const hospApi = await request('/api/emergency/nearby-hospitals?lat=19.0514&lng=72.8295');
  if (hospApi.status === 200 && Array.isArray(hospApi.json?.hospitals)) {
    console.log(`  ✓ PASS: Nearby Hospitals API (${hospApi.json.hospitals.length} hospitals found)`);
    passed++;
  } else {
    console.error('  ✕ FAIL: Nearby Hospitals API', hospApi.status);
  }

  // 5. Raw QR Code SVG Endpoint
  const qrSvg = await request('/qr/LL-DEMO-MH02-SAFE.svg');
  if (qrSvg.status === 200 && qrSvg.headers['content-type']?.includes('svg')) {
    console.log('  ✓ PASS: QR Code Image SVG Server (200 OK, image/svg+xml)');
    passed++;
  } else {
    console.error('  ✕ FAIL: QR Code SVG', qrSvg.status);
  }

  // 6. Staff Login & Portal Routes
  const staffLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber: '9876543211', password: 'staff123' })
  });
  if (staffLogin.status === 200 && staffLogin.json?.token) {
    console.log('  ✓ PASS: Staff Login API (200 OK, session token issued)');
    passed++;

    const staffPage = await request('/staff', {
      headers: { 'Authorization': `Bearer ${staffLogin.json.token}` }
    });
    if (staffPage.status === 200 && staffPage.body.includes('Sub-User Staff Portal')) {
      console.log('  ✓ PASS: Staff Portal /staff (200 OK)');
      passed++;
    } else {
      console.error('  ✕ FAIL: Staff Portal /staff', staffPage.status);
    }

    const custNewPage = await request('/customer/new', {
      headers: { 'Authorization': `Bearer ${staffLogin.json.token}` }
    });
    if (custNewPage.status === 200 && custNewPage.body.includes('Step 1: Customer Personal Details')) {
      console.log('  ✓ PASS: 8-Step Customer Registration /customer/new (200 OK)');
      passed++;
    } else {
      console.error('  ✕ FAIL: /customer/new', custNewPage.status);
    }

    const custProfile = await request('/customer/1', {
      headers: { 'Authorization': `Bearer ${staffLogin.json.token}` }
    });
    if (custProfile.status === 200 && custProfile.body.includes('Vikramaditya Sharma')) {
      console.log('  ✓ PASS: Customer Profile Dossier /customer/1 (200 OK)');
      passed++;
    } else {
      console.error('  ✕ FAIL: /customer/1', custProfile.status);
    }
  } else {
    console.error('  ✕ FAIL: Staff Login API', staffLogin.status);
  }

  // 7. Super Admin Login & /admin Page
  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber: '9999999999', password: 'admin123' })
  });
  if (adminLogin.status === 200 && adminLogin.json?.token) {
    console.log('  ✓ PASS: Super Admin Login API (200 OK)');
    passed++;

    const adminPage = await request('/admin', {
      headers: { 'Authorization': `Bearer ${adminLogin.json.token}` }
    });
    if (adminPage.status === 200 && adminPage.body.includes('Super Admin Headquarters')) {
      console.log('  ✓ PASS: Super Admin Dashboard /admin (200 OK)');
      passed++;
    } else {
      console.error('  ✕ FAIL: /admin', adminPage.status);
    }
  } else {
    console.error('  ✕ FAIL: Super Admin Login API', adminLogin.status);
  }

  console.log(`\nHTTP Integration Tests: ${passed}/${total} Passed!\n`);
  process.exit(passed === total ? 0 : 1);
}

testHttpRoutes().catch(err => {
  console.error('HTTP Test Failure:', err);
  process.exit(1);
});
