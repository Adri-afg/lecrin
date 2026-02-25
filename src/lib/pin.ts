/**
 * Verrouillage optionnel par code PIN (stockage local, hash SHA256).
 */

import CryptoJS from "crypto-js";

const KEY_ENABLED = "ecrin_pin_enabled";
const KEY_SALT = "ecrin_pin_salt";
const KEY_HASH = "ecrin_pin_hash";

function getSalt(): string {
  if (typeof window === "undefined") return "";
  let s = localStorage.getItem(KEY_SALT);
  if (!s) {
    s = CryptoJS.lib.WordArray.random(16).toString(CryptoJS.enc.Hex);
    localStorage.setItem(KEY_SALT, s);
  }
  return s;
}

export function isPinEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY_ENABLED) === "1";
}

export function setPinEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  if (enabled) localStorage.setItem(KEY_ENABLED, "1");
  else {
    localStorage.removeItem(KEY_ENABLED);
    localStorage.removeItem(KEY_HASH);
    localStorage.removeItem(KEY_SALT);
  }
}

export function setPin(pin: string): void {
  if (typeof window === "undefined") return;
  const salt = getSalt();
  const hash = CryptoJS.SHA256(pin + salt).toString(CryptoJS.enc.Hex);
  localStorage.setItem(KEY_HASH, hash);
  localStorage.setItem(KEY_ENABLED, "1");
}

export function verifyPin(pin: string): boolean {
  if (typeof window === "undefined") return false;
  const hash = localStorage.getItem(KEY_HASH);
  const salt = localStorage.getItem(KEY_SALT);
  if (!hash || !salt) return false;
  const computed = CryptoJS.SHA256(pin + salt).toString(CryptoJS.enc.Hex);
  return computed === hash;
}

const SESSION_UNLOCKED = "ecrin_unlocked";

export function setUnlockedSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_UNLOCKED, "1");
}

export function isUnlockedSession(): boolean {
  if (typeof window === "undefined") return true;
  return sessionStorage.getItem(SESSION_UNLOCKED) === "1";
}

export function clearUnlockedSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_UNLOCKED);
}
