export function maskEmail(email = '') {
  const [local, domain] = String(email).split('@');
  if (!domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function maskContact(contact = '') {
  const str = String(contact).trim();
  if (str.length <= 4) return '****';
  return `${str.slice(0, 2)}${'*'.repeat(Math.min(6, str.length - 4))}${str.slice(-2)}`;
}

export function formatPublicEntry(entry) {
  return {
    _id: entry._id,
    serialNumber: entry.serialNumber,
    name: entry.name,
    maskedEmail: entry.email ? maskEmail(entry.email) : '',
    maskedContact: entry.contact ? maskContact(entry.contact) : '',
    discordId: entry.discordId || '',
    registeredAt: entry.registeredAt,
  };
}

export function formatPublicSlot(slot) {
  if (!slot) return null;
  const entries = (slot.entries || []).map(formatPublicEntry);
  return {
    _id: slot._id,
    title: slot.title,
    reward: slot.reward,
    maxSlots: slot.maxSlots,
    filledCount: entries.length,
    remainingSlots: Math.max(0, slot.maxSlots - entries.length),
    status: slot.status,
    isActive: slot.isActive,
    winnersAnnounced: slot.winnersAnnounced,
    announcedAt: slot.announcedAt,
    startsAt: slot.startsAt || null,
    isLocked: Boolean(slot.isLocked),
    entries,
    createdAt: slot.createdAt,
  };
}
