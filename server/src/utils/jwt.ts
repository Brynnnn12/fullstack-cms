import jwt, { type SignOptions } from "jsonwebtoken";

// 1. Definisi Payload yang Jelas
// Kita extends dari default JwtPayload punya library biar kompatibel
export interface UserPayload {
  userId: number;
  email: string;
  roles?: string[];
}

// Gabungan UserPayload + Standar JWT (iat, exp)
export type JwtDecoded = UserPayload & jwt.JwtPayload;

/**
 * Generate Token Baru
 */
export function generateToken(
  payload: UserPayload, // Pakai tipe spesifik, jangan 'object'
  secret: string,
  expiresIn: string | number = "1h" // Bisa string "1h" atau number (detik)
): string {
  return jwt.sign(payload, secret, { expiresIn } as any);
}

/**
 * Verifikasi Token
 */
export function verifyToken(token: string, secret: string): JwtDecoded {
  try {
    // jwt.verify akan throw error jika expired/invalid.
    // Kita biarkan errornya melempar ke atas (middleware) biar ditangkap di sana.
    return jwt.verify(token, secret) as JwtDecoded;
  } catch (error) {
    // Opsional: Jika ingin return null, pastikan caller menanganinya.
    // Tapi best practice-nya adalah throw error agar kita tau errornya kenapa (Expired vs Invalid).
    throw error;
  }
}
