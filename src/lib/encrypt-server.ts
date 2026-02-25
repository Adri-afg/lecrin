/**
 * Chiffrement côté serveur avec SECRET_KEY (env) — AES via CryptoJS.
 * Utilisé pour chiffrer les payloads avant stockage en base (at-rest).
 */

import CryptoJS from "crypto-js";

const SECRET_KEY = process.env.SECRET_KEY || "";

export function encryptServer(plainText: string): string {
  if (!SECRET_KEY) return plainText;
  return CryptoJS.AES.encrypt(plainText, SECRET_KEY).toString();
}

export function decryptServer(cipherText: string): string {
  if (!SECRET_KEY) return cipherText;
  const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8) || "";
}

export function hasSecretKey(): boolean {
  return Boolean(SECRET_KEY);
}
