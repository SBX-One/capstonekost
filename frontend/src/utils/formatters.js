/**
 * @module utils/formatters
 * Date, currency, plan, duration, and WhatsApp formatting (Day.js lives only here).
 */
import dayjs from 'dayjs';

/** Default WhatsApp contact number (international format, no `+`).
 * @type {string} */
export const WHATSAPP_CONTACT_NUMBER = '6281234567890';

/**
 * Parse an API date string (zero-pads `YYYY-M-D`) into a Day.js object.
 * @param {string|Date|number|null} dateInput
 * @returns {import('dayjs').Dayjs} Invalid Day.js object for empty input; check `.isValid()`.
 */
export function parseApiDate(dateInput) {
    if (!dateInput) return dayjs('');
    if (typeof dateInput === 'string') {
        const trimmed = dateInput.trim();
        if (!trimmed) return dayjs('');
        const normalized = trimmed.replace(
            /^(\d{4})-(\d{1,2})-(\d{1,2})([T\s].*)?$/,
            (_, year, month, day, time = '') =>
                `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}${time}`
        );
        return dayjs(normalized);
    }
    return dayjs(dateInput);
}

/**
 * Format an amount as Indonesian Rupiah.
 * @param {number|string} amount
 * @returns {string} e.g. `Rp1.000.000`.
 */
export function formatRupiah(amount) {
    const numericAmount = Number(amount);
    const safeAmount = Number.isFinite(numericAmount) && numericAmount !== 0 ? numericAmount : 0;

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    })
        .format(safeAmount)
        .replace(/\u00a0|\s+/g, '');
}

/**
 * Trim a room type name and append ` Room` unless it already contains the word.
 * @param {string} name
 * @param {string} [fallback='Standard Room']
 * @returns {string}
 */
export function formatRoomTypeName(name, fallback = 'Standard Room') {
    const trimmed = typeof name === 'string' || typeof name === 'number' ? String(name).trim() : '';
    if (!trimmed) return fallback;
    return /\broom\b/i.test(trimmed) ? trimmed : `${trimmed} Room`;
}

/**
 * Format an amount as Rupiah without the `Rp` prefix.
 * @param {number|string} amount
 * @returns {string}
 */
export function formatRupiahDigits(amount) {
    return formatRupiah(amount).replace(/^Rp\s?/, '').trim();
}

/**
 * Format a date; `'-'` for falsy or invalid input.
 * @param {string|Date|number|null} dateInput
 * @param {string} [format='D MMM YYYY']
 * @returns {string}
 */
export function formatDate(dateInput, format = 'D MMM YYYY') {
    if (!dateInput) return '-';
    const parsed = parseApiDate(dateInput);
    return parsed.isValid() ? parsed.format(format) : '-';
}

/**
 * Format a date with time; `'-'` for falsy or invalid input.
 * @param {string|Date|number|null} dateInput
 * @param {string} [format='D MMM YYYY, HH:mm']
 * @returns {string}
 */
export function formatDateTime(dateInput, format = 'D MMM YYYY, HH:mm') {
    if (!dateInput) return '-';
    const parsed = parseApiDate(dateInput);
    return parsed.isValid() ? parsed.format(format) : '-';
}

/**
 * Format a start and end date as a range.
 * @param {string|Date|number|null} startDate
 * @param {string|Date|number|null} endDate
 * @param {string} [format='D MMM YYYY']
 * @returns {string}
 */
export function formatDateRange(startDate, endDate, format = 'D MMM YYYY') {
    if (!startDate || !endDate) return '-';
    const start = parseApiDate(startDate);
    const end = parseApiDate(endDate);

    if (!start.isValid() || !end.isValid()) return '-';
    return `${start.format(format)} – ${end.format(format)}`;
}

/**
 * Normalize a payment plan to `'Monthly Payment'` or `'Full Payment'`.
 * @param {string} plan
 * @returns {string} `'Not Selected'` for empty input; unrecognized plans are returned unchanged.
 */
export function formatPaymentPlan(plan) {
    if (!plan || typeof plan !== 'string') return 'Not Selected';

    const normalized = plan.trim().toLowerCase();
    if (normalized === 'monthly' || normalized === 'monthly payment') {
        return 'Monthly Payment';
    }
    if (normalized === 'full' || normalized === 'full payment') {
        return 'Full Payment';
    }

    return plan;
}

/**
 * Format a rental duration in months.
 * @param {number|string} months
 * @returns {string} e.g. `12` gives `'1 Year'`, `6` gives `'6 Months'`.
 */
export function formatDuration(months) {
    const count = Number(months);
    if (!Number.isFinite(count) || count <= 0) return '-';
    if (count === 12) return '1 Year';
    if (count % 12 === 0) return `${count / 12} Years`;
    return `${count} ${count === 1 ? 'Month' : 'Months'}`;
}

/**
 * Normalize an Indonesian phone number to international digits (`0…` becomes `62…`, `8…` becomes `628…`).
 *
 * @param {string|number|null} phoneInput
 * @returns {string} `''` if fewer than 8 digits.
 */
function formatWhatsAppNumber(phoneInput) {
    if (phoneInput === null || phoneInput === undefined) return '';
    const digitsOnly = String(phoneInput).replace(/\D/g, '');

    if (digitsOnly.length < 8) return '';
    if (digitsOnly.startsWith('0')) {
        return `62${digitsOnly.slice(1)}`;
    }
    if (digitsOnly.startsWith('8')) {
        return `62${digitsOnly}`;
    }

    return digitsOnly;
}

/**
 * Build a `https://wa.me/` URL from an Indonesian phone number (`0…`/`8…` become `62…`).
 * @param {string} phoneInput
 * @param {string} [message='']
 * @returns {string}
 */
export function buildWhatsAppUrl(phoneInput, message = '') {
    const normalizedPhone = formatWhatsAppNumber(phoneInput);
    if (!normalizedPhone) return '';

    const baseUrl = `https://wa.me/${normalizedPhone}`;
    const trimmedMessage = typeof message === 'string' ? message.trim() : '';

    return trimmedMessage ? `${baseUrl}?text=${encodeURIComponent(trimmedMessage)}` : baseUrl;
}