import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

export type OrderStatus =
  | 'New Order'
  | 'Under Review'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'New Order',
  'Under Review',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const ORDER_PROGRESS_STEPS: OrderStatus[] = [
  'New Order',
  'Under Review',
  'Confirmed',
  'In Progress',
  'Completed',
];

/**
 * Normalizes legacy order statuses ('New', 'Contacted', 'Delivered') into the upgraded
 * workflow statuses without breaking existing Firestore records.
 */
export function normalizeOrderStatus(raw?: string | null): OrderStatus {
  const value = String(raw ?? '').trim();
  switch (value) {
    case 'New':
    case 'New Order':
      return 'New Order';
    case 'Contacted':
    case 'Under Review':
      return 'Under Review';
    case 'Confirmed':
      return 'Confirmed';
    case 'In Progress':
      return 'In Progress';
    case 'Delivered':
    case 'Completed':
      return 'Completed';
    case 'Cancelled':
      return 'Cancelled';
    default:
      return 'New Order';
  }
}

export function isOrderPending(status: OrderStatus): boolean {
  return status === 'New Order' || status === 'Under Review';
}

export function isOrderActive(status: OrderStatus): boolean {
  return status === 'Confirmed' || status === 'In Progress';
}

export function getStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'New Order':
      return 'bg-[#D4AF37]/20 text-[#8A6A12] border-[#D4AF37]/50';
    case 'Under Review':
      return 'bg-[#1F4D3A]/12 text-[#1F4D3A] border-[#1F4D3A]/35';
    case 'Confirmed':
      return 'bg-[#1F4D3A] text-[#F6F0E1] border-[#D4AF37]/60';
    case 'In Progress':
      return 'bg-[#102F25] text-[#82DD13] border-[#82DD13]/45';
    case 'Completed':
      return 'bg-[#166534]/15 text-[#14532D] border-[#22C55E]/40';
    case 'Cancelled':
      return 'bg-[#E11D48]/12 text-[#9F1239] border-[#E11D48]/35';
  }
}

export function getDarkStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'New Order':
      return 'bg-[#D4AF37]/20 text-[#E8CE78] border-[#D4AF37]/50';
    case 'Under Review':
      return 'bg-[#F6F0E1]/10 text-[#F6F0E1] border-[#F6F0E1]/25';
    case 'Confirmed':
      return 'bg-[#1F4D3A] text-[#E8CE78] border-[#D4AF37]/55';
    case 'In Progress':
      return 'bg-[#82DD13]/15 text-[#82DD13] border-[#82DD13]/45';
    case 'Completed':
      return 'bg-[#22C55E]/15 text-[#BBF7D0] border-[#22C55E]/40';
    case 'Cancelled':
      return 'bg-[#E11D48]/20 text-[#FECDD3] border-[#E11D48]/45';
  }
}

export function generateOrderId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `SDS-${y}${m}${d}-${suffix}`;
}

export function sanitizeHttpUrl(rawUrl?: string | null): string | null {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function cleanWhatsAppDigits(rawPhone: string): string {
  const digits = String(rawPhone ?? '').replace(/\D/g, '');
  if (digits.length === 10 && (digits.startsWith('98') || digits.startsWith('97'))) {
    return `977${digits}`;
  }
  return digits;
}

export interface WhatsAppOrderPayload {
  orderId: string;
  customerName: string;
  customerPhone: string;
  service: string;
  projectTitle?: string;
  description: string;
  budget?: string;
  referenceLink?: string;
  additionalRequirements?: string;
}

/**
 * Exact formatted WhatsApp message requested for new studio orders (manual send).
 */
export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const safeRef = sanitizeHttpUrl(payload.referenceLink);
  return [
    'SHUBHAM DIGITAL STUDIO — NEW ORDER',
    '',
    `Order ID: ${payload.orderId}`,
    `Customer Name: ${payload.customerName}`,
    `WhatsApp Number: ${payload.customerPhone}`,
    `Selected Service: ${payload.service}`,
    `Project Title: ${payload.projectTitle?.trim() || '—'}`,
    `Project Description: ${payload.description.trim()}`,
    `Budget: ${payload.budget?.trim() || 'To be discussed'}`,
    `Reference Link: ${safeRef || 'None provided'}`,
    `Additional Requirements: ${payload.additionalRequirements?.trim() || 'None'}`,
  ].join('\n');
}

export function buildWhatsAppUrl(number: string, message: string): string {
  const digits = cleanWhatsAppDigits(number);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export async function uploadOrderAttachment(
  orderId: string,
  kind: 'image' | 'video',
  file: File
): Promise<string> {
  const maxBytes = kind === 'image' ? 10 * 1024 * 1024 : 50 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      kind === 'image'
        ? 'Reference image must be under 10 MB.'
        : 'Reference video must be under 50 MB.'
    );
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const path = `orders/${orderId}/${kind}_${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, {
    contentType: file.type || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
  });
  return getDownloadURL(storageRef);
}

export interface StudioSettingsData {
  whatsappNumber: string;
  studioName: string;
  tagline: string;
  contactEmail: string;
  location: string;
  defaultLanguage: 'en' | 'ne' | 'ro';
  announcement: string;
  disabledCategories: string[];
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettingsData = {
  whatsappNumber: '9779844039386',
  studioName: 'SHUBHAM DIGITAL STUDIO',
  tagline: 'Premium AI Video, Design & Web Agency',
  contactEmail: 'shubhamrauniyar980@gmail.com',
  location: 'Sarlahi, Nepal',
  defaultLanguage: 'en',
  announcement: '',
  disabledCategories: [],
};
