import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

export type TelegramUser = { id: number; first_name?: string; username?: string; photo_url?: string };
export function verifyTelegramInitData(initData: string, botToken: string, maxAgeSeconds = 86400): TelegramUser | null {
  if (!initData || !botToken) return null;
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    const authDate = Number(params.get('auth_date'));
    if (!hash || !Number.isFinite(authDate) || Math.floor(Date.now() / 1000) - authDate > maxAgeSeconds || authDate > Math.floor(Date.now() / 1000) + 60) return null;
    params.delete('hash');
    const dataCheckString = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('\n');
    const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
    const calculated = createHmac('sha256', secret).update(dataCheckString).digest('hex');
    const a = Buffer.from(calculated, 'hex'), b = Buffer.from(hash, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const userRaw = params.get('user');
    if (!userRaw) return null;
    const user = JSON.parse(userRaw) as TelegramUser;
    return Number.isSafeInteger(user.id) ? user : null;
  } catch { return null; }
}
export function getInitData(req: Request): string {
  const header = req.header('authorization') || '';
  return header.startsWith('tma ') ? header.slice(4) : '';
}
