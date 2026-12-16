/**
 * Normalisasi nomor WhatsApp Indonesia:
 * "0812-3456-7890" -> "6281234567890"
 * "+62 812..."      -> "62812..."
 * "62812..."        -> tetap.
 */
function normalizeWhatsappNumber(input) {
  if (typeof input !== 'string') return '';
  const digits = input.replace(/\D+/g, '');

  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('8')) return '62' + digits;
  return digits;
}

function isValidWhatsappNumber(normalized) {
  return /^62\d{8,13}$/.test(normalized);
}

module.exports = { normalizeWhatsappNumber, isValidWhatsappNumber };
