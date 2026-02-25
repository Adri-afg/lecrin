/**
 * Chiffrement et dérivation de clés pour L'Écrin — sécurité maximale.
 * - Clé de chiffrement : uniquement en mémoire (jamais en localStorage).
 * - Dérivation : PBKDF2 avec sel aléatoire (310 000 itérations).
 * - Mots de passe : hash PBKDF2 avec sel par utilisateur.
 */

import CryptoJS from "crypto-js";

const SALT_STORAGE_KEY = "ecrin_kdf_salt";
const PBKDF2_ITERATIONS = 310_000;
const KEY_SIZE_WORDS = 256 / 32;
const SALT_BYTES = 128 / 8;

/** Clé de chiffrement en mémoire uniquement — effacée au logout / fermeture d’onglet */
let memoryKey: string | null = null;

function getOrCreateSalt(): string {
  if (typeof window === "undefined") return "";
  let salt = localStorage.getItem(SALT_STORAGE_KEY);
  if (!salt) {
    salt = CryptoJS.lib.WordArray.random(SALT_BYTES).toString(CryptoJS.enc.Hex);
    localStorage.setItem(SALT_STORAGE_KEY, salt);
  }
  return salt;
}

function saltToWordArray(hexSalt: string): CryptoJS.lib.WordArray {
  return CryptoJS.enc.Hex.parse(hexSalt);
}

const pbkdf2Options = {
  keySize: KEY_SIZE_WORDS,
  iterations: PBKDF2_ITERATIONS,
  hasher: CryptoJS.algo.SHA256,
};

/**
 * Initialise la clé de chiffrement en mémoire à partir du mot de passe (login).
 * La clé n’est jamais persistée ; fermer l’onglet la supprime.
 */
export function initEncryptionKey(masterPassword: string): void {
  if (typeof window === "undefined") return;
  const saltHex = getOrCreateSalt();
  const salt = saltToWordArray(saltHex);
  const key = CryptoJS.PBKDF2(masterPassword, salt, pbkdf2Options).toString();
  memoryKey = key;
}

/**
 * Efface la clé de chiffrement de la mémoire (logout / sécurité max).
 */
export function clearEncryptionKey(): void {
  memoryKey = null;
}

function getEncryptionKey(): string {
  return memoryKey ?? "";
}

/**
 * Chiffre une chaîne en AES-256 (utilise la clé en mémoire).
 */
export function encrypt(plainText: string): string {
  const key = getEncryptionKey();
  if (!key) return plainText;
  return CryptoJS.AES.encrypt(plainText, key).toString();
}

/**
 * Déchiffre une chaîne AES-256.
 */
export function decrypt(cipherText: string): string {
  const key = getEncryptionKey();
  if (!key) return cipherText;
  const bytes = CryptoJS.AES.decrypt(cipherText, key);
  return bytes.toString(CryptoJS.enc.Utf8) || "";
}

/**
 * Chiffre un objet (sérialisé en JSON).
 */
export function encryptObject<T>(obj: T): string {
  return encrypt(JSON.stringify(obj));
}

/**
 * Déchiffre et parse un objet.
 */
export function decryptObject<T>(cipherText: string): T | null {
  try {
    const raw = decrypt(cipherText);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/**
 * Génère un sel aléatoire (hex) pour le hash du mot de passe utilisateur.
 */
export function generatePasswordSalt(): string {
  return CryptoJS.lib.WordArray.random(SALT_BYTES).toString(CryptoJS.enc.Hex);
}

/**
 * Hash du mot de passe avec PBKDF2 (sel + 310k itérations) — pour stockage.
 */
export function hashPassword(password: string, saltHex: string): string {
  const salt = saltToWordArray(saltHex);
  return CryptoJS.PBKDF2(password, salt, pbkdf2Options).toString(CryptoJS.enc.Hex);
}

/**
 * Vérifie que le mot de passe correspond au hash stocké (PBKDF2 + sel).
 */
export function verifyPassword(password: string, saltHex: string, storedHash: string): boolean {
  return hashPassword(password, saltHex) === storedHash;
}

/**
 * Hash legacy (SHA256 seul) — uniquement pour migration d’anciens comptes.
 * @deprecated Ne pas utiliser pour de nouveaux comptes.
 */
export function legacyHashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
}

/**
 * Vérification legacy pour migration depuis l’ancien format (SHA256 sans sel).
 */
export function verifyPasswordLegacy(password: string, storedHash: string): boolean {
  return legacyHashPassword(password) === storedHash;
}

/** Dérive un identifiant de salle pour la sync (même mot de passe = même room). Côté client uniquement. */
export function getRoomId(masterPassword: string): string {
  return CryptoJS.SHA256(masterPassword + "ecrin_room_sync").toString(CryptoJS.enc.Hex).slice(0, 32);
}
