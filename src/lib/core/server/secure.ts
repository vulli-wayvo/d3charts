'use server';
import crypto from 'node:crypto';
import { getConfig } from './config';

const DELIMITER = '\0';
const ALGORITHM = 'aes-256-gcm';

function deriveKeyFromPassword(password: string, salt: Buffer): Buffer {
  return crypto.scryptSync(password, salt, 32);
}

function getSecret(): string {
  return getConfig('secret').secret ?? 'h1S1sXZIfLVPw6YWTpDQsDmBF9MruXmoKKI0zN5dkLUrmHogXybQPteXpsTfHJSw';
}

export async function encrypt(text: string): Promise<string> {
  const salt = crypto.randomBytes(16); // Generate a random salt
  const key = deriveKeyFromPassword(getSecret(), salt);
  const iv = crypto.randomBytes(12); // IV length is 12 bytes for GCM mode
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const authTag = cipher.getAuthTag().toString('base64');
  return [salt.toString('base64'), iv.toString('base64'), encrypted, authTag].join(DELIMITER);
}

export async function decrypt(encryptedText: string): Promise<string> {
  const [s, i, encrypted, a] = encryptedText.split(DELIMITER);

  if (!s || !i || !encrypted || !a) {
    throw new Error('Invalid input to decrypt');
  }

  const salt = Buffer.from(s, 'base64');
  const iv = Buffer.from(i, 'base64');
  const authTag = Buffer.from(a, 'base64');
  const key = deriveKeyFromPassword(getSecret(), salt);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
