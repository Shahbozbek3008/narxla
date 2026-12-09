const NBSP = ' ';

export const formatNumber = (value: number) => Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

/**
 * One-decimal rating ("4,9" / "4.9"). Deliberately not Intl: Node's and the browser's ICU data
 * disagree on some locales (uz), which breaks hydration.
 */
export const formatRating = (value: number, decimalComma: boolean) => {
  const text = (Math.round(value * 10) / 10).toFixed(1);
  return decimalComma ? text.replace('.', ',') : text;
};

export const MASKED_PHONE = '+998 •• ••• •• ••';

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, '').slice(-9);
  return `+998 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
}

export const phoneHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

export const phoneDigits = (value: string) => value.replace(/\D/g, '').slice(0, 9);

export function maskPhoneInput(value: string) {
  const digits = phoneDigits(value);
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(' ');
}

export const formatDuration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const shortBudget = (budget: string | null) => budget?.replace(/\s*(so‘m|сум|uzs)$/i, '').trim() || null;

const AVATAR_COLORS = ['#2F5D4A', '#5A4A36', '#3A4A5E', '#4A3F2E', '#463A4E', '#2E4A4A', '#3A3F4A', '#5A3A3A'];

export function avatarColor(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]!;
}
