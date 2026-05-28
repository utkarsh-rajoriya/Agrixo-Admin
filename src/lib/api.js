const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getToken() {
  return localStorage.getItem('adminToken');
}

async function request(method, path, body) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request('POST', '/v1/admin/login', { email, password }),

  stats: () => request('GET', '/v1/admin/stats'),

  // No server-side pagination — backend returns all matching
  sellerApplications: (status) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    const qs = params.toString();
    return request('GET', `/v1/admin/seller-applications${qs ? `?${qs}` : ''}`);
  },
  sellerApplication: (id) => request('GET', `/v1/admin/seller-applications/${id}`),
  approveSellerApplication: (id, adminNotes) =>
    request('POST', `/v1/admin/seller-applications/${id}/approve`, adminNotes ? { adminNotes } : undefined),
  rejectSellerApplication: (id, adminNotes) =>
    request('POST', `/v1/admin/seller-applications/${id}/reject`, adminNotes ? { adminNotes } : undefined),

  // No server-side pagination — backend returns all matching
  deliveryApplications: (status) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    const qs = params.toString();
    return request('GET', `/v1/admin/delivery-applications${qs ? `?${qs}` : ''}`);
  },
  deliveryApplication: (id) => request('GET', `/v1/admin/delivery-applications/${id}`),
  approveDeliveryApplication: (id, adminNotes) =>
    request('POST', `/v1/admin/delivery-applications/${id}/approve`, adminNotes ? { adminNotes } : undefined),
  rejectDeliveryApplication: (id, adminNotes) =>
    request('POST', `/v1/admin/delivery-applications/${id}/reject`, adminNotes ? { adminNotes } : undefined),

  // Server-side pagination — backend returns total, page, pageSize
  users: (page = 1, pageSize = 20) =>
    request('GET', `/v1/admin/users?page=${page}&pageSize=${pageSize}`),

  // Server-side pagination — backend returns total, page, pageSize, submissions
  kycList: (status, page = 1, pageSize = 20) => {
    const params = new URLSearchParams({ page, pageSize });
    if (status) params.set('status', status);
    return request('GET', `/v1/admin/kyc?${params}`);
  },
  kycDetail: (id) => request('GET', `/v1/admin/kyc/${id}`),
  // action: "APPROVE" | "REJECT", notes: optional string
  kycReview: (id, action, notes) =>
    request('PATCH', `/v1/admin/kyc/${id}`, { action, notes: notes || undefined }),
};
