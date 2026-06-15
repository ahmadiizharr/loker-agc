import { cookies } from 'next/headers';
import crypto from 'crypto';
import { getSetting, setSetting } from './db';

const COOKIE = 'loker_admin';

function secret(): string {
  return process.env.BETTER_AUTH_SECRET || 'loker-fallback-secret-change-me-32chars';
}

function sign(value: string): string {
  return crypto.createHmac('sha256', secret()).update(value).digest('hex');
}

export function makeToken(): string {
  const ts = Date.now().toString();
  return `${ts}.${sign(ts)}`;
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const [ts, sig] = token.split('.');
  if (!ts || !sig) return false;
  if (sign(ts) !== sig) return false;
  // 30-day validity
  if (Date.now() - parseInt(ts, 10) > 30 * 864e5) return false;
  return true;
}

export function hashPassword(pw: string): string {
  return crypto.createHmac('sha256', secret()).update(pw).digest('hex');
}

export function ensureAdminPassword() {
  // Default admin password seeded once; admin can change in settings.
  if (!getSetting('admin_password_hash')) {
    const def = process.env.ADMIN_PASSWORD || 'admin123';
    setSetting('admin_password_hash', hashPassword(def));
  }
}

export function checkPassword(pw: string): boolean {
  ensureAdminPassword();
  return getSetting('admin_password_hash') === hashPassword(pw);
}

export function isAuthed(): boolean {
  const c = cookies().get(COOKIE)?.value;
  return verifyToken(c);
}

export function cookieName() {
  return COOKIE;
}
