import { Database } from '../db/database.ts';

export interface NearbyHospitalResult {
  id: number;
  name: string;
  type: string;
  address: string;
  city: string;
  distanceKm: number;
  etdMinutes: number;
  phoneNumber: string;
  emergencyPhone: string;
  has24x7: boolean;
  directionsUrl: string;
  lat: number;
  lng: number;
}

export interface AmbulanceResult {
  id: number;
  name: string;
  serviceType: string;
  city: string;
  phoneNumber: string;
  isVerified: boolean;
  callUrl: string;
}

export class GeoService {
  // Haversine formula to compute great-circle distance between two points in km
  public static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // Get nearby hospitals sorted by distance from helper coordinates
  public static getNearbyHospitals(userLat?: number, userLng?: number, maxResults: number = 6): NearbyHospitalResult[] {
    const db = Database.get();
    const allHospitals = db.prepare(`
      SELECT id, name, type, address, city, lat, lng, phone_number, emergency_phone, has_24x7_emergency
      FROM hospitals
    `).all() as any[];

    // Default reference coordinate (Mumbai hub) if GPS not provided or permission denied
    const refLat = userLat !== undefined && !isNaN(userLat) ? userLat : 19.0760;
    const refLng = userLng !== undefined && !isNaN(userLng) ? userLng : 72.8777;

    const list: NearbyHospitalResult[] = allHospitals.map(h => {
      const dist = this.calculateDistance(refLat, refLng, h.lat, h.lng);
      // Average city emergency speed 30-40 km/h approx -> 2 min/km + 3 min buffer
      const etd = Math.max(3, Math.round(dist * 2.2 + 2));
      const encodedDest = encodeURIComponent(`${h.lat},${h.lng}`);
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedDest}`;

      return {
        id: h.id,
        name: h.name,
        type: h.type,
        address: h.address,
        city: h.city,
        distanceKm: dist,
        etdMinutes: etd,
        phoneNumber: h.phone_number,
        emergencyPhone: h.emergency_phone,
        has24x7: h.has_24x7_emergency === 1,
        directionsUrl,
        lat: h.lat,
        lng: h.lng
      };
    });

    list.sort((a, b) => a.distanceKm - b.distanceKm);
    return list.slice(0, maxResults);
  }

  // Get ambulance services
  public static getAmbulanceServices(): AmbulanceResult[] {
    const db = Database.get();
    const rows = db.prepare(`
      SELECT id, name, service_type, city, phone_number, is_verified
      FROM ambulance_services
      ORDER BY id ASC
    `).all() as any[];

    return rows.map(r => ({
      id: r.id,
      name: r.name,
      serviceType: r.service_type,
      city: r.city,
      phoneNumber: r.phone_number,
      isVerified: r.is_verified === 1,
      callUrl: `tel:${r.phone_number.replace(/[^0-9+]/g, '')}`
    }));
  }

  // Generate WhatsApp emergency message payload with location link
  public static createWhatsAppEmergencyLink(
    contactPhone: string,
    vehicleReg: string,
    bloodGroup: string,
    lat?: number,
    lng?: number
  ): string {
    const cleanPhone = contactPhone.replace(/[^0-9]/g, '');
    let msg = `*EMERGENCY ACCIDENT ALERT - LIFE-LINK*\n`;
    msg += `I am at the scene assisting a vehicle associated with your family.\n\n`;
    msg += `*Vehicle Registration:* ${vehicleReg}\n`;
    if (bloodGroup && bloodGroup !== 'Confidential / Protected') {
      msg += `*Blood Group:* ${bloodGroup}\n`;
    }
    if (lat && lng) {
      msg += `*Live Location:* https://maps.google.com/?q=${lat},${lng}\n`;
    }
    msg += `\nPlease call back immediately or contact emergency services (112 / 108).`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  }
}
