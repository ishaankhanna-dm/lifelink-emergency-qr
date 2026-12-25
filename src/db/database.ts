import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { Security } from '../utils/crypto.ts';

function resolveDbPath(): string {
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), 'lifelink.db');
  }
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
    return path.join(process.cwd(), 'lifelink.db');
  } catch {
    return path.join(os.tmpdir(), 'lifelink.db');
  }
}

const DB_PATH = resolveDbPath();

export class Database {
  private static instance: DatabaseSync | null = null;

  public static get(): DatabaseSync {
    if (!this.instance) {
      this.instance = new DatabaseSync(DB_PATH);
      this.initSchema();
      this.seedInitialData();
    }
    return this.instance;
  }

  private static initSchema() {
    const db = this.instance!;

    db.exec(`
      PRAGMA foreign_keys = ON;

      -- 1. users (Super Admin & Sub-Users / Staff)
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        mobile_number TEXT UNIQUE NOT NULL,
        email TEXT,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'staff', -- 'admin', 'staff'
        permissions TEXT DEFAULT '["add_customer","view_customer","edit_customer","upload_docs","generate_qr","print_sticker","mark_installed","view_scans"]',
        is_active INTEGER DEFAULT 1,
        created_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- 2. customers (Vehicle Owners managed by LIFE-LINK organization)
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id TEXT UNIQUE NOT NULL, -- e.g. LL-CUST-1001
        full_name TEXT NOT NULL,
        photo_url TEXT,
        father_guardian_name TEXT,
        dob TEXT,
        age INTEGER,
        gender TEXT DEFAULT 'Male',
        mobile_number TEXT NOT NULL,
        alt_mobile_number TEXT,
        whatsapp_number TEXT,
        email TEXT,
        residential_address TEXT,
        city TEXT DEFAULT 'Mumbai',
        state TEXT DEFAULT 'Maharashtra',
        pincode TEXT,
        additional_info TEXT,
        created_by_user_id INTEGER,
        updated_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by_user_id) REFERENCES users(id)
      );

      -- 3. customer_documents (DL, RC, Identity Docs)
      CREATE TABLE IF NOT EXISTS customer_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        doc_type TEXT NOT NULL, -- 'driving_licence', 'vehicle_rc', 'aadhar', 'insurance', 'other'
        doc_number TEXT,
        file_front_url TEXT,
        file_back_url TEXT,
        issue_date TEXT,
        expiry_date TEXT,
        verification_status TEXT DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
        verification_remarks TEXT,
        uploaded_by_user_id INTEGER,
        verified_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id)
      );

      -- 4. vehicles (Multiple vehicles per customer)
      CREATE TABLE IF NOT EXISTS vehicles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id TEXT UNIQUE NOT NULL, -- e.g. LL-VEH-1001
        customer_id INTEGER NOT NULL,
        registration_number TEXT UNIQUE NOT NULL,
        vehicle_type TEXT NOT NULL, -- 'Car', 'Bike', 'Scooter', 'SUV', 'Truck', 'Bus', 'Commercial', 'Other'
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        colour TEXT NOT NULL,
        manufacturing_year INTEGER,
        fuel_type TEXT DEFAULT 'Petrol',
        chassis_number TEXT,
        photo_url TEXT,
        vehicle_notes TEXT,
        is_active INTEGER DEFAULT 1,
        created_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by_user_id) REFERENCES users(id)
      );

      -- 5. emergency_profiles
      CREATE TABLE IF NOT EXISTS emergency_profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER UNIQUE NOT NULL,
        blood_group TEXT NOT NULL, -- 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
        blood_group_status TEXT DEFAULT 'self_reported', -- 'verified', 'self_reported', 'doc_verified'
        allergies TEXT,
        conditions TEXT,
        medications TEXT,
        special_instructions TEXT,
        medical_notes TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
      );

      -- 6. emergency_contacts
      CREATE TABLE IF NOT EXISTS emergency_contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER NOT NULL,
        full_name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        mobile_number TEXT NOT NULL,
        alternate_number TEXT,
        whatsapp_number TEXT,
        priority_order INTEGER DEFAULT 1,
        is_verified INTEGER DEFAULT 1,
        is_visible_to_helpers INTEGER DEFAULT 1,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
      );

      -- 7. privacy_settings
      CREATE TABLE IF NOT EXISTS privacy_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER UNIQUE NOT NULL,
        show_owner_name INTEGER DEFAULT 1,
        show_photo INTEGER DEFAULT 0, -- strictly controlled by consent
        show_vehicle_details INTEGER DEFAULT 1,
        show_blood_group INTEGER DEFAULT 1,
        show_allergies INTEGER DEFAULT 1,
        show_medications INTEGER DEFAULT 1,
        show_medical_conditions INTEGER DEFAULT 1,
        show_contacts INTEGER DEFAULT 1,
        notify_owner_on_scan INTEGER DEFAULT 1,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
      );

      -- 8. qr_codes
      CREATE TABLE IF NOT EXISTS qr_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER NOT NULL,
        public_token TEXT UNIQUE NOT NULL,
        status TEXT DEFAULT 'active', -- 'active', 'deactivated', 'revoked'
        generated_by_user_id INTEGER,
        revoked_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        revoked_at DATETIME,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
        FOREIGN KEY (generated_by_user_id) REFERENCES users(id)
      );

      -- 9. sticker_installations (Physical installation workflow)
      CREATE TABLE IF NOT EXISTS sticker_installations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER NOT NULL,
        qr_code_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending_print', -- 'pending_print', 'printed', 'pending_install', 'installed'
        printed_by_user_id INTEGER,
        printed_at DATETIME,
        installed_by_user_id INTEGER,
        installed_at DATETIME,
        installation_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
        FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id) ON DELETE CASCADE,
        FOREIGN KEY (printed_by_user_id) REFERENCES users(id),
        FOREIGN KEY (installed_by_user_id) REFERENCES users(id)
      );

      -- 10. service_records (Plans & payments)
      CREATE TABLE IF NOT EXISTS service_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        plan_name TEXT DEFAULT 'PREMIUM', -- 'BASIC', 'PREMIUM', 'FAMILY', 'FLEET'
        service_amount REAL NOT NULL,
        discount REAL DEFAULT 0,
        payment_status TEXT DEFAULT 'paid', -- 'pending', 'paid', 'partial', 'refunded'
        payment_method TEXT DEFAULT 'UPI / Card', -- 'Cash', 'UPI / Card', 'Bank Transfer'
        transaction_ref TEXT,
        start_date TEXT DEFAULT (date('now')),
        expiry_date TEXT DEFAULT (date('now', '+1 year')),
        remarks TEXT,
        recorded_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (recorded_by_user_id) REFERENCES users(id)
      );

      -- 11. customer_enquiries (From public homepage)
      CREATE TABLE IF NOT EXISTS customer_enquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        mobile_number TEXT NOT NULL,
        city TEXT,
        vehicle_type TEXT,
        message TEXT,
        status TEXT DEFAULT 'new', -- 'new', 'contacted', 'converted'
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- 12. qr_scan_logs
      CREATE TABLE IF NOT EXISTS qr_scan_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        qr_code_id INTEGER,
        vehicle_id INTEGER NOT NULL,
        scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        ip_hash TEXT,
        user_agent TEXT,
        approximate_lat REAL,
        approximate_lng REAL,
        location_city TEXT,
        helper_action TEXT DEFAULT 'viewed',
        status TEXT DEFAULT 'normal',
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
      );

      -- 13. activity_logs (Complete audit trail)
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT,
        details TEXT,
        ip_address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      -- 14. hospitals
      CREATE TABLE IF NOT EXISTS hospitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT DEFAULT 'Trauma & Multi-speciality',
        address TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT DEFAULT 'Maharashtra',
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        phone_number TEXT NOT NULL,
        emergency_phone TEXT NOT NULL,
        has_24x7_emergency INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- 15. ambulance_services
      CREATE TABLE IF NOT EXISTS ambulance_services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        service_type TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT DEFAULT 'All India',
        phone_number TEXT NOT NULL,
        is_verified INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- 16. abuse_reports
      CREATE TABLE IF NOT EXISTS abuse_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        qr_code_id INTEGER,
        vehicle_id INTEGER,
        reporter_info TEXT,
        reason TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- 17. auth_sessions
      CREATE TABLE IF NOT EXISTS auth_sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        role TEXT DEFAULT 'staff',
        expires_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_qr_public_token ON qr_codes(public_token);
      CREATE INDEX IF NOT EXISTS idx_vehicle_reg ON vehicles(registration_number);
      CREATE INDEX IF NOT EXISTS idx_cust_id ON customers(customer_id);
    `);

    // Migration safety for existing SQLite databases
    try {
      const userCols = (db.prepare('PRAGMA table_info(users)').all() as any[]).map(c => c.name);
      if (!userCols.includes('permissions')) {
        db.exec(`ALTER TABLE users ADD COLUMN permissions TEXT DEFAULT '["all"]'`);
      }
      if (!userCols.includes('is_active')) {
        db.exec(`ALTER TABLE users ADD COLUMN is_active INTEGER DEFAULT 1`);
      }
      if (!userCols.includes('created_by_user_id')) {
        db.exec(`ALTER TABLE users ADD COLUMN created_by_user_id INTEGER`);
      }
    } catch (e) {}

    try {
      const vehCols = (db.prepare('PRAGMA table_info(vehicles)').all() as any[]).map(c => c.name);
      if (!vehCols.includes('customer_id')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN customer_id INTEGER`);
      }
      if (!vehCols.includes('vehicle_id')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN vehicle_id TEXT`);
      }
      if (!vehCols.includes('manufacturing_year')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN manufacturing_year INTEGER`);
      }
      if (!vehCols.includes('fuel_type')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN fuel_type TEXT DEFAULT 'Petrol'`);
      }
      if (!vehCols.includes('chassis_number')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN chassis_number TEXT`);
      }
      if (!vehCols.includes('created_by_user_id')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN created_by_user_id INTEGER`);
      }
      if (!vehCols.includes('photo_url')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN photo_url TEXT`);
      }
      if (!vehCols.includes('vehicle_notes')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN vehicle_notes TEXT`);
      }
      if (!vehCols.includes('is_active')) {
        db.exec(`ALTER TABLE vehicles ADD COLUMN is_active INTEGER DEFAULT 1`);
      }
    } catch (e) {}

    try {
      const epCols = (db.prepare('PRAGMA table_info(emergency_profiles)').all() as any[]).map(c => c.name);
      if (!epCols.includes('special_instructions')) {
        db.exec(`ALTER TABLE emergency_profiles ADD COLUMN special_instructions TEXT`);
      }
      if (!epCols.includes('medical_notes')) {
        db.exec(`ALTER TABLE emergency_profiles ADD COLUMN medical_notes TEXT`);
      }
    } catch (e) {}

    try {
      const privCols = (db.prepare('PRAGMA table_info(privacy_settings)').all() as any[]).map(c => c.name);
      if (!privCols.includes('show_photo')) {
        db.exec(`ALTER TABLE privacy_settings ADD COLUMN show_photo INTEGER DEFAULT 0`);
      }
    } catch (e) {}

    try {
      const qrCols = (db.prepare('PRAGMA table_info(qr_codes)').all() as any[]).map(c => c.name);
      if (!qrCols.includes('generated_by_user_id')) {
        db.exec(`ALTER TABLE qr_codes ADD COLUMN generated_by_user_id INTEGER`);
      }
      if (!qrCols.includes('revoked_by_user_id')) {
        db.exec(`ALTER TABLE qr_codes ADD COLUMN revoked_by_user_id INTEGER`);
      }
    } catch (e) {}

    try {
      const ecCols = (db.prepare('PRAGMA table_info(emergency_contacts)').all() as any[]).map(c => c.name);
      if (!ecCols.includes('whatsapp_number')) {
        db.exec(`ALTER TABLE emergency_contacts ADD COLUMN whatsapp_number TEXT`);
      }
      if (!ecCols.includes('is_verified')) {
        db.exec(`ALTER TABLE emergency_contacts ADD COLUMN is_verified INTEGER DEFAULT 1`);
      }
      if (!ecCols.includes('is_visible_to_helpers')) {
        db.exec(`ALTER TABLE emergency_contacts ADD COLUMN is_visible_to_helpers INTEGER DEFAULT 1`);
      }
      if (!ecCols.includes('notes')) {
        db.exec(`ALTER TABLE emergency_contacts ADD COLUMN notes TEXT`);
      }
    } catch (e) {}

    // Enforce business rule: No customer/owner login accounts in users table
    try {
      const vehCols2 = (db.prepare('PRAGMA table_info(vehicles)').all() as any[]).map(c => c.name);
      if (vehCols2.includes('user_id')) {
        db.exec(`UPDATE vehicles SET user_id = NULL WHERE user_id IN (SELECT id FROM users WHERE role IN ('owner', 'customer'))`);
      }
      db.exec(`DELETE FROM user_profiles WHERE user_id IN (SELECT id FROM users WHERE role IN ('owner', 'customer'))`);
      db.exec(`DELETE FROM subscriptions WHERE user_id IN (SELECT id FROM users WHERE role IN ('owner', 'customer'))`);
      db.exec(`DELETE FROM payment_records WHERE user_id IN (SELECT id FROM users WHERE role IN ('owner', 'customer'))`);
    } catch (e) {}
    try {
      db.exec(`PRAGMA foreign_keys = OFF;`);
      db.exec(`DELETE FROM auth_sessions WHERE role IN ('owner', 'customer');`);
      db.exec(`DELETE FROM users WHERE role IN ('owner', 'customer');`);
      db.exec(`PRAGMA foreign_keys = ON;`);
    } catch (e) {}
  }

  private static seedInitialData() {
    const db = this.instance!;

    // Check if Super Admin exists
    const adminCheck = db.prepare("SELECT count(*) as count FROM users WHERE role = 'admin' OR mobile_number='9999999999'").get() as { count: number };
    let adminId = 1;

    if (adminCheck.count === 0) {
      // 1. Create Super Admin
      const adminPass = Security.hashPassword('admin123');
      const adminRes = db.prepare(`
        INSERT INTO users (full_name, mobile_number, email, password_hash, role, permissions, is_active)
        VALUES ('National Operations Superadmin', '9999999999', 'admin@lifelink.in', ?, 'admin', '["all"]', 1)
      `).run(adminPass);
      adminId = Number(adminRes.lastInsertRowid);
    } else {
      const a = db.prepare("SELECT id FROM users WHERE role = 'admin' OR mobile_number='9999999999' ORDER BY CASE WHEN mobile_number='9999999999' THEN 0 ELSE 1 END LIMIT 1").get() as any;
      adminId = a.id;
    }

    // 2. Create Sample Sub-Users (Staff Members)
    const staffPass = Security.hashPassword('staff123');
    let staff1 = db.prepare("SELECT id FROM users WHERE mobile_number = '9876543211' LIMIT 1").get() as any;
    let staff1Id: number;
    if (!staff1) {
      const s1 = db.prepare(`
        INSERT INTO users (full_name, mobile_number, email, password_hash, role, permissions, is_active, created_by_user_id)
        VALUES ('Amit Verma (Senior Registration Officer)', '9876543211', 'amit.verma@lifelink.in', ?, 'staff', 
        '["add_customer","view_customer","edit_customer","upload_docs","generate_qr","print_sticker","mark_installed","view_scans","export_reports"]', 1, ?)
      `).run(staffPass, adminId);
      staff1Id = Number(s1.lastInsertRowid);
    } else {
      staff1Id = staff1.id;
    }

    let staff2 = db.prepare("SELECT id FROM users WHERE mobile_number = '9876543212' LIMIT 1").get() as any;
    let staff2Id: number;
    if (!staff2) {
      const s2 = db.prepare(`
        INSERT INTO users (full_name, mobile_number, email, password_hash, role, permissions, is_active, created_by_user_id)
        VALUES ('Rajesh Kumar (Field Installation Specialist)', '9876543212', 'rajesh.kumar@lifelink.in', ?, 'staff', 
        '["view_customer","upload_docs","print_sticker","mark_installed","view_scans"]', 1, ?)
      `).run(staffPass, adminId);
      staff2Id = Number(s2.lastInsertRowid);
    } else {
      staff2Id = staff2.id;
    }

    // 3. Seed or Reconcile Sample Customer (Vikramaditya Sharma)
    let demoCust = db.prepare("SELECT id FROM customers WHERE customer_id = 'LL-CUST-1001'").get() as any;
    let customerId: number;
    if (!demoCust) {
      const custRes = db.prepare(`
        INSERT INTO customers (
          customer_id, full_name, photo_url, father_guardian_name, dob, age, gender,
          mobile_number, alt_mobile_number, whatsapp_number, email,
          residential_address, city, state, pincode, additional_info, created_by_user_id
        ) VALUES (
          'LL-CUST-1001', 'Vikramaditya Sharma', '', 'Late Rameshwar Sharma', '1992-05-14', 34, 'Male',
          '9876543210', '+91 22 2845 6789', '9876543210', 'vikram.sharma@example.com',
          'B-402, Sea Green Heights, Juhu Tara Road', 'Mumbai', 'Maharashtra', '400049',
          'Corporate Executive. Blood group certified.', ?
        )
      `).run(staff1Id);
      customerId = Number(custRes.lastInsertRowid);
    } else {
      customerId = demoCust.id;
    }

    // Link any legacy vehicles without customer_id to Vikramaditya Sharma
    const unlinkedVehs = db.prepare('SELECT id, registration_number FROM vehicles WHERE customer_id IS NULL').all() as any[];
    for (let i = 0; i < unlinkedVehs.length; i++) {
      const uv = unlinkedVehs[i];
      const vCode = uv.registration_number === 'MH 02 CL 4022' ? 'LL-VEH-1001' : uv.registration_number === 'DL 01 AB 1234' ? 'LL-VEH-1002' : `LL-VEH-${1001 + i}`;
      db.prepare('UPDATE vehicles SET customer_id = ?, vehicle_id = COALESCE(vehicle_id, ?), created_by_user_id = COALESCE(created_by_user_id, ?) WHERE id = ?')
        .run(customerId, vCode, staff1Id, uv.id);
    }

    // Ensure Customer Documents (DL & RC) exist for LL-CUST-1001
    const docCount = (db.prepare('SELECT count(*) as c FROM customer_documents WHERE customer_id = ?').get(customerId) as any).c;
    if (docCount === 0) {
      db.prepare(`
        INSERT INTO customer_documents (
          customer_id, doc_type, doc_number, file_front_url, file_back_url, issue_date, expiry_date, verification_status, verification_remarks, uploaded_by_user_id
        ) VALUES (
          ?, 'driving_licence', 'MH02 20120045678', 'doc_dl_front_1001.jpg', 'doc_dl_back_1001.jpg', '2012-04-10', '2032-04-09', 'verified', 'Physical DL inspected & verified at center', ?
        )
      `).run(customerId, staff1Id);

      db.prepare(`
        INSERT INTO customer_documents (
          customer_id, doc_type, doc_number, file_front_url, verification_status, verification_remarks, uploaded_by_user_id
        ) VALUES (
          ?, 'vehicle_rc', 'MH-02-CL-4022', 'doc_rc_mh02.pdf', 'verified', 'Original smart card RC verified', ?
        )
      `).run(customerId, staff1Id);
    }

    // Ensure Vehicle 1: Honda City
    let v1 = db.prepare("SELECT id FROM vehicles WHERE registration_number = 'MH 02 CL 4022'").get() as any;
    if (!v1) {
      const v1Res = db.prepare(`
        INSERT INTO vehicles (
          vehicle_id, customer_id, registration_number, vehicle_type, brand, model, colour, manufacturing_year, fuel_type, is_active, created_by_user_id
        ) VALUES (
          'LL-VEH-1001', ?, 'MH 02 CL 4022', 'Car', 'Honda', 'City ZX i-VTEC', 'Pearl White', 2021, 'Petrol', 1, ?
        )
      `).run(customerId, staff1Id);
      const v1Id = Number(v1Res.lastInsertRowid);

      db.prepare(`
        INSERT INTO emergency_profiles (vehicle_id, blood_group, blood_group_status, allergies, conditions, medications, special_instructions)
        VALUES (?, 'O+', 'verified', 'Severe Penicillin Allergy, Peanuts', 'Mild Asthma (Uses Inhaler)', 'Salbutamol Inhaler (Stored in driver armrest)', 'Keep patient seated upright if breathing difficulty occurs. Severe Penicillin allergy.')
      `).run(v1Id);

      db.prepare(`
        INSERT INTO privacy_settings (vehicle_id, show_owner_name, show_photo, show_vehicle_details, show_blood_group, show_allergies, show_medications, show_medical_conditions, show_contacts)
        VALUES (?, 1, 0, 1, 1, 1, 1, 1, 1)
      `).run(v1Id);

      db.prepare(`
        INSERT INTO emergency_contacts (vehicle_id, full_name, relationship, mobile_number, priority_order, is_verified, is_visible_to_helpers)
        VALUES (?, 'Priya Sharma', 'Spouse / Wife', '+91 98201 12345', 1, 1, 1)
      `).run(v1Id);

      db.prepare(`
        INSERT INTO emergency_contacts (vehicle_id, full_name, relationship, mobile_number, priority_order, is_verified, is_visible_to_helpers)
        VALUES (?, 'Rajesh Sharma', 'Brother', '+91 98202 67890', 2, 1, 1)
      `).run(v1Id);

      const qr1Res = db.prepare(`
        INSERT INTO qr_codes (vehicle_id, public_token, status, generated_by_user_id)
        VALUES (?, 'LL-DEMO-MH02-SAFE', 'active', ?)
      `).run(v1Id, staff1Id);
      v1 = { id: v1Id };
    }

    // Ensure Vehicle 2: Mahindra XUV700
    let v2 = db.prepare("SELECT id FROM vehicles WHERE registration_number = 'DL 01 AB 1234'").get() as any;
    if (!v2) {
      const v2Res = db.prepare(`
        INSERT INTO vehicles (
          vehicle_id, customer_id, registration_number, vehicle_type, brand, model, colour, manufacturing_year, fuel_type, is_active, created_by_user_id
        ) VALUES (
          'LL-VEH-1002', ?, 'DL 01 AB 1234', 'SUV', 'Mahindra', 'XUV700 AX7 Luxury', 'Midnight Black', 2023, 'Diesel', 1, ?
        )
      `).run(customerId, staff1Id);
      const v2Id = Number(v2Res.lastInsertRowid);

      db.prepare(`
        INSERT INTO emergency_profiles (vehicle_id, blood_group, blood_group_status, allergies, conditions, medications, special_instructions)
        VALUES (?, 'B+', 'self_reported', 'Sulfa Drugs / Sulfonamides', 'Hypertension (Blood Pressure)', 'Amlodipine 5mg once daily', 'Allergic to sulfa drugs.')
      `).run(v2Id);

      db.prepare(`
        INSERT INTO privacy_settings (vehicle_id, show_owner_name, show_photo, show_vehicle_details, show_blood_group, show_allergies, show_medications, show_medical_conditions, show_contacts)
        VALUES (?, 1, 0, 1, 1, 1, 1, 1, 1)
      `).run(v2Id);

      db.prepare(`
        INSERT INTO emergency_contacts (vehicle_id, full_name, relationship, mobile_number, priority_order, is_verified, is_visible_to_helpers)
        VALUES (?, 'Sunita Sharma', 'Mother', '+91 98111 55667', 1, 1, 1)
      `).run(v2Id);

      db.prepare(`
        INSERT INTO qr_codes (vehicle_id, public_token, status, generated_by_user_id)
        VALUES (?, 'LL-DEMO-DL01-SAFE', 'active', ?)
      `).run(v2Id, staff1Id);
      v2 = { id: v2Id };
    }

    // Ensure sticker installations exist for all active QR codes
    const missingInstalls = db.prepare(`
      SELECT q.id as qr_id, q.vehicle_id
      FROM qr_codes q
      LEFT JOIN sticker_installations si ON si.vehicle_id = q.vehicle_id
      WHERE si.id IS NULL
    `).all() as any[];
    for (const mi of missingInstalls) {
      db.prepare(`
        INSERT INTO sticker_installations (
          vehicle_id, qr_code_id, status, printed_by_user_id, printed_at, installed_by_user_id, installed_at, installation_notes
        ) VALUES (
          ?, ?, 'installed', ?, datetime('now', '-3 days'), ?, datetime('now', '-2 days'), 'Installed on front windshield corner. Inspected & scannable.'
        )
      `).run(mi.vehicle_id, mi.qr_id, staff1Id, staff2Id);
    }

    // Ensure Service Record for Customer 1
    const srCount = (db.prepare('SELECT count(*) as c FROM service_records WHERE customer_id = ?').get(customerId) as any).c;
    if (srCount === 0) {
      db.prepare(`
        INSERT INTO service_records (
          customer_id, plan_name, service_amount, discount, payment_status, payment_method, transaction_ref, recorded_by_user_id
        ) VALUES (
          ?, 'PREMIUM (2 Vehicles)', 799.00, 0, 'paid', 'UPI / Card', 'UPI/202611/847291', ?
        )
      `).run(customerId, staff1Id);
    }

    // Ensure sample activity logs
    const actCount = (db.prepare('SELECT count(*) as c FROM activity_logs').get() as any).c;
    if (actCount === 0) {
      db.prepare(`
        INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
        VALUES (?, 'CUSTOMER_REGISTERED', 'customer', 'LL-CUST-1001', 'Customer Vikramaditya Sharma registered by Amit Verma')
      `).run(staff1Id);

      db.prepare(`
        INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
        VALUES (?, 'STICKER_INSTALLED', 'sticker', 'LL-VEH-1001', 'Physical sticker installed on Honda City (MH 02 CL 4022) by Rajesh Kumar')
      `).run(staff2Id);
    }

    // 4. Seed Hospitals
    const hospCount = db.prepare("SELECT count(*) as count FROM hospitals").get() as { count: number };
    if (hospCount.count === 0) {
      const hospitals = [
        { name: 'Lilavati Hospital & Research Centre', type: 'Level 1 Trauma & Cardiac Care', address: 'A-791, Bandra Reclamation, Bandra West', city: 'Mumbai', lat: 19.0514, lng: 72.8295, phone: '+91 22 2675 1000', emergency: '022 2656 8000' },
        { name: 'Hinduja Hospital & Medical Research', type: 'Super-Speciality & Emergency', address: 'Veer Savarkar Marg, Mahim', city: 'Mumbai', lat: 19.0330, lng: 72.8397, phone: '+91 22 2445 1515', emergency: '022 2445 2222' },
        { name: 'Kokilaben Dhirubhai Ambani Hospital', type: 'Advanced Trauma & Stroke Centre', address: 'Rao Saheb Achutrao Patwardhan Marg, Andheri West', city: 'Mumbai', lat: 19.1311, lng: 72.8252, phone: '+91 22 4269 6969', emergency: '022 4269 9999' },
        { name: 'KEM Hospital (Govt Municipal Trauma)', type: 'Apex Level 1 Govt Trauma Care', address: 'Acharya Donde Marg, Parel', city: 'Mumbai', lat: 19.0026, lng: 72.8427, phone: '+91 22 2410 7000', emergency: '108 / 022 2413 6051' },
        { name: 'AIIMS New Delhi (Apex Trauma Centre)', type: 'National Apex Level-1 Trauma Centre', address: 'Ring Road, Raj Nagar, Ansari Nagar East', city: 'New Delhi', lat: 28.5672, lng: 77.2100, phone: '+91 11 2658 8500', emergency: '011 2673 1155' },
        { name: 'Safdarjung Hospital Emergency', type: 'Govt Multi-Disciplinary Trauma', address: 'Ring Road, Opposite AIIMS', city: 'New Delhi', lat: 28.5700, lng: 77.2064, phone: '+91 11 2616 5060', emergency: '011 2616 8336' },
        { name: 'Apollo Hospitals Greams Road', type: '24/7 Emergency & Critical Care', address: '21 Greams Lane, Thousand Lights', city: 'Chennai', lat: 13.0604, lng: 80.2505, phone: '+91 44 2829 0200', emergency: '1066' },
        { name: 'Manipal Hospital HAL Airport Road', type: 'Comprehensive Trauma & ICU', address: '98 HAL Old Airport Rd, Kodihalli', city: 'Bengaluru', lat: 12.9592, lng: 77.6534, phone: '+91 80 2502 4444', emergency: '080 2502 3333' }
      ];

      const insertHosp = db.prepare(`
        INSERT INTO hospitals (name, type, address, city, lat, lng, phone_number, emergency_phone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const h of hospitals) {
        insertHosp.run(h.name, h.type, h.address, h.city, h.lat, h.lng, h.phone, h.emergency);
      }
    }

    // 5. Seed Ambulance Services
    const ambCount = db.prepare("SELECT count(*) as count FROM ambulance_services").get() as { count: number };
    if (ambCount.count === 0) {
      const ambulances = [
        { name: 'National Emergency Response (Govt 108/112)', type: 'Govt 108 Emergency', city: 'All India', phone: '108' },
        { name: 'Ziqitza Healthcare 24x7 Ambulance', type: 'Advanced Cardiac ICU', city: 'National / Mumbai / Delhi', phone: '+91 99300 00108' },
        { name: 'StanPlus RED Ambulance Service', type: 'Rapid Response Trauma & ICU', city: 'Hyderabad / Bengaluru / Delhi', phone: '1800 121 911' },
        { name: 'Apollo Emergency Ambulance Fleet', type: 'Advanced Life Support (ALS)', city: 'Chennai / Hyderabad / Bengaluru', phone: '1066' },
        { name: 'Life Supporters Emergency Medical Fleet', type: 'Rapid Response Trauma', city: 'Mumbai MMR', phone: '+91 97699 99108' }
      ];

      const insertAmb = db.prepare(`
        INSERT INTO ambulance_services (name, service_type, city, phone_number)
        VALUES (?, ?, ?, ?)
      `);
      for (const a of ambulances) {
        insertAmb.run(a.name, a.type, a.city, a.phone);
      }
    }
  }
}
