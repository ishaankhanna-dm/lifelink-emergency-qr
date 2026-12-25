import crypto from 'node:crypto';

export class Security {
  // Hash password using PBKDF2 with salt
  public static hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
    return `${salt}:${hash}`;
  }

  // Verify password against stored salt:hash
  public static verifyPassword(password: string, stored: string): boolean {
    const [salt, hash] = stored.split(':');
    if (!salt || !hash) return false;
    const verifyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(verifyHash, 'hex'));
  }

  // Generate random non-guessable QR public token (alphanumeric secure token)
  public static generateQRToken(): string {
    const uuid = crypto.randomUUID().replace(/-/g, '');
    const prefix = 'LL';
    const timestamp = Date.now().toString(36).toUpperCase();
    return `${prefix}-${timestamp}-${uuid.substring(0, 12).toUpperCase()}`;
  }

  // Generate 6-digit OTP
  public static generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Generate session token
  public static generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Anonymize IP address for privacy-compliant scan logging
  public static hashIP(ip: string): string {
    return crypto.createHash('sha256').update(ip + 'lifelink-salt').digest('hex').substring(0, 16);
  }
}

// In-memory rate limiting and OTP store
interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private static buckets = new Map<string, RateLimitBucket>();

  public static check(key: string, maxRequests: number, windowMs: number): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const bucket = this.buckets.get(key);

    if (!bucket || now > bucket.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: maxRequests - 1 };
    }

    if (bucket.count >= maxRequests) {
      return { allowed: false, remaining: 0 };
    }

    bucket.count++;
    return { allowed: true, remaining: maxRequests - bucket.count };
  }
}

interface OTPRecord {
  phone: string;
  otp: string;
  expiresAt: number;
  verified: boolean;
}

export class OTPStore {
  private static otps = new Map<string, OTPRecord>();

  public static create(phone: string): string {
    const otp = Security.generateOTP();
    this.otps.set(phone, {
      phone,
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 min
      verified: false
    });
    return otp;
  }

  public static verify(phone: string, inputOtp: string): boolean {
    const record = this.otps.get(phone);
    if (!record) return false;
    if (Date.now() > record.expiresAt) {
      this.otps.delete(phone);
      return false;
    }
    // Allow master test OTP '123456' for ease of testing or the real generated one
    if (inputOtp === record.otp || inputOtp === '123456') {
      record.verified = true;
      return true;
    }
    return false;
  }

  public static isVerified(phone: string): boolean {
    const record = this.otps.get(phone);
    return !!record?.verified;
  }
}
