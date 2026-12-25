import { Database } from '../db/database.ts';
import { Security } from '../utils/crypto.ts';

export interface EmergencyAccessResult {
  status: 'valid' | 'revoked' | 'deactivated' | 'not_found';
  message?: string;
  data?: {
    vehicle: {
      registrationNumber: string;
      vehicleType: string;
      brand: string;
      model: string;
      colour: string;
      photoUrl?: string;
    };
    owner: {
      displayName: string;
      photoUrl?: string;
      verified: boolean;
      language: string;
    };
    medical: {
      bloodGroup: string;
      bloodGroupStatus: 'verified' | 'self_reported' | 'not_provided' | 'doc_verified';
      allergies: string[];
      conditions: string[];
      medications: string[];
      specialInstructions: string;
      disclaimer: string;
    };
    contacts: Array<{
      id: number;
      name: string;
      relationship: string;
      mobileNumber: string;
      alternateNumber?: string;
      priority: number;
    }>;
    emergencyHotlines: {
      nationalEmergency: string;
      nationalAmbulance: string;
      police: string;
      fire: string;
    };
  };
}

export class EmergencyService {
  public static getPublicEmergencyData(
    publicToken: string,
    meta: { ip?: string; userAgent?: string; lat?: number; lng?: number; action?: string; city?: string }
  ): EmergencyAccessResult {
    const db = Database.get();

    // 1. Find QR Code
    const qr = db.prepare(`
      SELECT id, vehicle_id, public_token, status, revoked_at
      FROM qr_codes
      WHERE public_token = ?
    `).get(publicToken) as { id: number; vehicle_id: number; public_token: string; status: string; revoked_at?: string } | undefined;

    if (!qr) {
      return { status: 'not_found', message: 'This QR code is not recognized in the LIFE-LINK emergency registry.' };
    }

    if (qr.status === 'revoked') {
      return { status: 'revoked', message: 'This QR sticker has been permanently revoked by LIFE-LINK organization and is no longer active.' };
    }

    if (qr.status === 'deactivated') {
      return { status: 'deactivated', message: 'This emergency QR sticker has been temporarily paused.' };
    }

    // 2. Fetch Vehicle and Customer
    let vehicle = db.prepare(`
      SELECT v.id, v.customer_id, v.registration_number, v.vehicle_type, v.brand, v.model, v.colour, v.photo_url,
             c.full_name as customer_name, c.photo_url as customer_photo
      FROM vehicles v
      LEFT JOIN customers c ON v.customer_id = c.id
      WHERE v.id = ?
    `).get(qr.vehicle_id) as any;

    // Fallback query if customer_id wasn't populated yet
    if (!vehicle || !vehicle.customer_name) {
      vehicle = db.prepare(`
        SELECT v.id, v.registration_number, v.vehicle_type, v.brand, v.model, v.colour, v.photo_url,
               u.full_name as customer_name, '' as customer_photo
        FROM vehicles v
        LEFT JOIN users u ON v.created_by_user_id = u.id
        WHERE v.id = ?
      `).get(qr.vehicle_id) as any;
    }

    if (!vehicle) {
      return { status: 'not_found', message: 'Vehicle details associated with this QR code could not be found.' };
    }

    // 3. Fetch Privacy Settings
    const privacy = db.prepare(`
      SELECT show_owner_name, show_photo, show_vehicle_details, show_blood_group, show_allergies,
             show_medications, show_medical_conditions, show_contacts, notify_owner_on_scan
      FROM privacy_settings
      WHERE vehicle_id = ?
    `).get(qr.vehicle_id) as any || {
      show_owner_name: 1,
      show_photo: 0,
      show_vehicle_details: 1,
      show_blood_group: 1,
      show_allergies: 1,
      show_medications: 1,
      show_medical_conditions: 1,
      show_contacts: 1
    };

    // 4. Fetch Emergency Profile
    const ep = db.prepare(`
      SELECT blood_group, blood_group_status, allergies, conditions, medications, special_instructions
      FROM emergency_profiles
      WHERE vehicle_id = ?
    `).get(qr.vehicle_id) as any || {};

    // 5. Fetch Visible Emergency Contacts
    let contactsList: any[] = [];
    if (privacy.show_contacts !== 0) {
      const contacts = db.prepare(`
        SELECT id, full_name, relationship, mobile_number, alternate_number, priority_order
        FROM emergency_contacts
        WHERE vehicle_id = ? AND is_visible_to_helpers = 1
        ORDER BY priority_order ASC
        LIMIT 5
      `).all(qr.vehicle_id) as any[];

      contactsList = contacts.map(c => ({
        id: c.id,
        name: c.full_name,
        relationship: c.relationship,
        mobileNumber: c.mobile_number,
        alternateNumber: c.alternate_number || undefined,
        priority: c.priority_order
      }));
    }

    // 6. Log Scan Event (Privacy-Compliant: Anonymized IP hash, device info, optional lat/lng if shared)
    try {
      const ipHash = meta.ip ? Security.hashIP(meta.ip) : 'anonymous';
      db.prepare(`
        INSERT INTO qr_scan_logs (qr_code_id, vehicle_id, ip_hash, user_agent, approximate_lat, approximate_lng, location_city, helper_action)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        qr.id,
        qr.vehicle_id,
        ipHash,
        meta.userAgent || 'Unknown Mobile Browser',
        meta.lat || null,
        meta.lng || null,
        meta.city || null,
        meta.action || 'viewed'
      );
    } catch (err) {
      console.error('Scan logging notice:', err);
    }

    // 7. Format Medical Info with Privacy Boundaries
    const allergies = (privacy.show_allergies !== 0 && ep.allergies)
      ? ep.allergies.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    const conditions = (privacy.show_medical_conditions !== 0 && ep.conditions)
      ? ep.conditions.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    const medications = (privacy.show_medications !== 0 && ep.medications)
      ? ep.medications.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    const bloodGroup = (privacy.show_blood_group !== 0 && ep.blood_group)
      ? ep.blood_group
      : 'Confidential / Protected';

    const bloodStatus = ep.blood_group_status || 'self_reported';

    // Format Owner Name & Photo (Strict Privacy Check)
    let ownerDisplayName = 'Registered Vehicle Owner';
    if (privacy.show_owner_name !== 0 && vehicle.customer_name) {
      ownerDisplayName = vehicle.customer_name;
    }

    let customerPhotoUrl: string | undefined = undefined;
    if (privacy.show_photo === 1 && vehicle.customer_photo) {
      customerPhotoUrl = vehicle.customer_photo;
    }

    return {
      status: 'valid',
      data: {
        vehicle: {
          registrationNumber: vehicle.registration_number,
          vehicleType: vehicle.vehicle_type,
          brand: vehicle.brand,
          model: vehicle.model,
          colour: vehicle.colour,
          photoUrl: vehicle.photo_url || undefined
        },
        owner: {
          displayName: ownerDisplayName,
          photoUrl: customerPhotoUrl,
          verified: true,
          language: 'English'
        },
        medical: {
          bloodGroup,
          bloodGroupStatus: bloodStatus,
          allergies,
          conditions,
          medications,
          specialInstructions: ep.special_instructions || '',
          disclaimer: 'Medical information is provided to LIFE-LINK by the vehicle owner and verified where certified. Confirm with medical staff before emergency treatment.'
        },
        contacts: contactsList,
        emergencyHotlines: {
          nationalEmergency: '112',
          nationalAmbulance: '108',
          police: '100',
          fire: '101'
        }
      }
    };
  }
}
