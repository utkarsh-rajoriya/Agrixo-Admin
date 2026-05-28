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

  sellerApplications: (status, page = 1, pageSize = 20) => {
    const params = new URLSearchParams({ page, pageSize });
    if (status) params.set('status', status);
    return request('GET', `/v1/admin/seller-applications?${params}`);
  },
  sellerApplication: (id) => request('GET', `/v1/admin/seller-applications/${id}`),
  approveSellerApplication: (id) =>
    request('POST', `/v1/admin/seller-applications/${id}/approve`),
  rejectSellerApplication: (id, reason) =>
    request('POST', `/v1/admin/seller-applications/${id}/reject`, { reason }),

  deliveryApplications: (status, page = 1, pageSize = 20) => {
    const params = new URLSearchParams({ page, pageSize });
    if (status) params.set('status', status);
    return request('GET', `/v1/admin/delivery-applications?${params}`);
  },
  deliveryApplication: (id) => request('GET', `/v1/admin/delivery-applications/${id}`),
  approveDeliveryApplication: (id) =>
    request('POST', `/v1/admin/delivery-applications/${id}/approve`),
  rejectDeliveryApplication: (id, reason) =>
    request('POST', `/v1/admin/delivery-applications/${id}/reject`, { reason }),

  users: (page = 1, pageSize = 20) =>
    request('GET', `/v1/admin/users?page=${page}&pageSize=${pageSize}`),

  kycList: (status, page = 1, pageSize = 20) => {
    const params = new URLSearchParams({ page, pageSize });
    if (status) params.set('status', status);
    return request('GET', `/v1/admin/kyc?${params}`);
  },
  kycDetail: (id) => request('GET', `/v1/admin/kyc/${id}`),
  kycReview: (id, action, notes) =>
    request('PATCH', `/v1/admin/kyc/${id}`, { action, notes }),
};
