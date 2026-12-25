export const RELATIONSHIPS = ['family', 'friend', 'partner', 'colleague', 'other'];
export const RHYTHM_UNITS = ['hours', 'days', 'weeks'];

export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function describeRhythm(rhythm) {
  if (!rhythm) return 'No reminder';
  const { every, unit } = rhythm;
  return every === 1 ? `Every ${unit.slice(0, -1)}` : `Every ${every} ${unit}`;
}

// WhatsApp links need the full number as digits only.
export function whatsAppLink(phone) {
  return `https://wa.me/${phone.replace(/\D/g, '')}`;
}
