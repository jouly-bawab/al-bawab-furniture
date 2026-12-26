import { z } from 'zod';
import { Locale } from '../types/store';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const SLUG_PATTERN = /^[a-z0-9-]+$/;
export const SKU_PATTERN = /^[A-Z0-9-]+$/;
export const PHONE_PATTERN = /^[0-9+\-\s]+$/;
export const ORDER_NUMBER_PATTERN = /^ABW-[0-9]{4}-[A-Z0-9]{4,8}$/;
export const APT_CODE_PATTERN = /^APT-[0-9]{4}-[A-Z0-9]{4,8}$/;
export const CST_CODE_PATTERN = /^CST-[0-9]{4}-[A-Z0-9]{4,8}$/;

export const JORDAN_CITIES = [
  { id: 'amman', ar: 'عمّان', en: 'Amman' },
  { id: 'irbid', ar: 'إربد', en: 'Irbid' },
  { id: 'zarqa', ar: 'الزرقاء', en: 'Zarqa' },
  { id: 'aqaba', ar: 'العقبة', en: 'Aqaba' },
  { id: 'salt', ar: 'السلط', en: 'Al-Salt' },
  { id: 'madaba', ar: 'مأدبا', en: 'Madaba' },
  { id: 'jerash', ar: 'جرش', en: 'Jerash' },
  { id: 'ajloun', ar: 'عجلون', en: 'Ajloun' },
  { id: 'karak', ar: 'الكرك', en: 'Al-Karak' },
  { id: 'mafraq', ar: 'المفرق', en: 'Mafraq' },
  { id: 'tafilah', ar: 'الطفيلة', en: 'Al-Tafilah' },
  { id: 'maan', ar: 'معان', en: "Ma'an" },
] as const;

export function normalizeJordanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00962')) return '0' + digits.slice(5);
  if (digits.startsWith('962')) return '0' + digits.slice(3);
  return digits;
}

export function generateSafeId(prefix: string): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let rand = '';
  const arr = new Uint8Array(12);
  crypto.getRandomValues(arr);
  for (let i = 0; i < arr.length; i++) {
    rand += chars[arr[i] % chars.length];
  }
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function generateReferenceCode(prefix: 'ABW' | 'APT' | 'CST'): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  let code = '';
  for (let i = 0; i < arr.length; i++) {
    code += chars[arr[i] % chars.length];
  }
  return `${prefix}-${year}-${code}`;
}

export async function computeTrackingId(orderNumber: string, phone: string): Promise<string> {
  const normalizedOrder = orderNumber.trim().toUpperCase();
  const normalizedPhone = normalizeJordanPhone(phone);
  const data = new TextEncoder().encode(`${normalizedOrder}::${normalizedPhone}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function sanitizeImageUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed.length > 1200) return '';
  if (trimmed.startsWith('/src/assets/images/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return trimmed;
    return '';
  } catch {
    return '';
  }
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed.length > 400) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return trimmed;
    return '';
  } catch {
    return '';
  }
}

export function formatJOD(amount: number, locale: Locale = 'ar'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return locale === 'ar' ? `${formatted} د.أ` : `${formatted} JOD`;
}

export function formatDateTime(value: unknown, locale: Locale = 'ar'): string {
  if (!value) return '—';
  let date: Date | null = null;
  if (typeof value === 'string') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  } else if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    date = (value as { toDate: () => Date }).toDate();
  } else if (value instanceof Date) {
    date = value;
  }
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(9).max(20).regex(PHONE_PATTERN),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(400),
  notes: z.string().trim().max(600),
});

export const appointmentSchema = z.object({
  visitType: z.enum(['WORKSHOP_VISIT', 'HOME_MEASUREMENT']),
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(9).max(20).regex(PHONE_PATTERN),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().max(400),
  preferredDate: z.string().trim().max(40),
  preferredTime: z.string().trim().max(40),
  notes: z.string().trim().max(800),
});

export const customRequestSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(9).max(20).regex(PHONE_PATTERN),
  city: z.string().trim().min(2).max(80),
  furnitureType: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  dimensions: z.string().trim().max(200),
  budgetRange: z.string().trim().max(120),
  referenceImageUrl: z.string().trim().max(600),
});
