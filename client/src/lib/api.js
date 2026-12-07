const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const { headers, ...restOptions } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    error.code = data.code;
    throw error;
  }
  return data;
}

export const api = {
  getChannel: (refresh = false) =>
    request(`/api/channel${refresh ? '?refresh=true' : ''}`),

  getActiveSlot: () => request('/api/slots/active'),

  redeemCode: (payload) =>
    request('/api/slots/redeem', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyAdmin: (secret) =>
    request('/api/admin/verify', {
      method: 'POST',
      headers: { 'x-admin-secret': secret },
    }),

  getAdminSlots: (secret) =>
    request('/api/admin/slots', {
      headers: { 'x-admin-secret': secret },
    }),

  createSlot: (secret, payload) =>
    request('/api/admin/slots', {
      method: 'POST',
      headers: { 'x-admin-secret': secret },
      body: JSON.stringify(payload),
    }),

  updateSlot: (secret, slotId, payload) =>
    request(`/api/admin/slots/${slotId}`, {
      method: 'PUT',
      headers: { 'x-admin-secret': secret },
      body: JSON.stringify(payload),
    }),

  announceWinners: (secret, slotId) =>
    request(`/api/admin/slots/${slotId}/announce`, {
      method: 'POST',
      headers: { 'x-admin-secret': secret },
    }),

  updateSlotStatus: (secret, slotId, status) =>
    request(`/api/admin/slots/${slotId}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-secret': secret },
      body: JSON.stringify({ status }),
    }),

  updateSlotLock: (secret, slotId, isLocked) =>
    request(`/api/admin/slots/${slotId}/lock`, {
      method: 'PATCH',
      headers: { 'x-admin-secret': secret },
      body: JSON.stringify({ isLocked }),
    }),

  updateSlotActive: (secret, slotId, isActive) =>
    request(`/api/admin/slots/${slotId}/active`, {
      method: 'PATCH',
      headers: { 'x-admin-secret': secret },
      body: JSON.stringify({ isActive }),
    }),

  deleteSlot: (secret, slotId) =>
    request(`/api/admin/slots/${slotId}`, {
      method: 'DELETE',
      headers: { 'x-admin-secret': secret },
    }),

  deleteEntry: (secret, slotId, entryId) =>
    request(`/api/admin/slots/${slotId}/entries/${entryId}`, {
      method: 'DELETE',
      headers: { 'x-admin-secret': secret },
    }),
};
