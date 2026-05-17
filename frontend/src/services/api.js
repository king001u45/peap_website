import axios from "axios";
import useAuthStore from "../store/authStore";
import { getApiBaseUrl, isNgrokHost } from "../config/api";

const BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ngrok free tier: skip interstitial on API calls from the browser
if (typeof window !== "undefined" && isNgrokHost()) {
  api.defaults.headers.common["ngrok-skip-browser-warning"] = "1";
}

// ── Request interceptor: attach access token ────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access");
    if (token) config.headers["Authorization"] = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor: auto-refresh on 401 ───────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem("refresh");
        if (!refresh) throw new Error("No refresh token");
        const res = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
          refresh,
        });
        localStorage.setItem("access", res.data.access);
        original.headers["Authorization"] = `Bearer ${res.data.access}`;
        return api(original);
      } catch {
        useAuthStore.getState().logout(); // clears tokens + auth-storage
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register/", data),
  login: (data) => api.post("/auth/login/", data),
  googleAuth: (id_token) => api.post("/auth/google/", { id_token }),
  login2fa: (data) => api.post("/auth/login/2fa/", data),
  logout: (refresh) => api.post("/auth/logout/", { refresh }),
  tokenRefresh: (refresh) => api.post("/auth/token/refresh/", { refresh }),

  getProfile: () => api.get("/auth/profile/"),
  updateProfile: (data) => api.patch("/auth/profile/", data),
  changePassword: (data) => api.post("/auth/profile/change-password/", data),

  passwordReset: (email) => api.post("/auth/password-reset/", { email }),
  passwordResetConfirm: (uid, token, data) =>
    api.post(`/auth/password-reset/confirm/${uid}/${token}/`, data),

  setup2fa: () => api.get("/auth/2fa/setup/"),
  verify2fa: (token) => api.post("/auth/2fa/verify/", { token }),
  disable2fa: (token) => api.post("/auth/2fa/disable/", { token }),

  listUsers: (params) => api.get("/auth/users/", { params }),
  listTechnicians: () => api.get("/auth/technicians/"),
  createTechnician: (data) => api.post("/auth/technicians/create/", data),
};

export const aiAPI = {
  chat: (payload) => api.post("/ai/chat/", payload),
};

// ── Repairs ──────────────────────────────────────────────────────────────────
export const repairsAPI = {
  list: (params) => api.get("/repairs/", { params }),
  myRepairs: () => api.get("/repairs/my/"),
  create: (data) => api.post("/repairs/", data),
  getById: (id) => api.get(`/repairs/${id}/`),
  update: (id, data) => api.patch(`/repairs/${id}/`, data),
  delete: (id) => api.delete(`/repairs/${id}/`),
  updateStatus: (id, data) => api.post(`/repairs/${id}/status/`, data),
  updateCost: (id, data) => api.patch(`/repairs/${id}/cost/`, data),
  uploadFile: (id, file, fileType, description = "") => {
    const form = new FormData();
    form.append("file", file);
    form.append("file_type", fileType);
    if (description) form.append("description", description);
    // Do not set Content-Type — browser must add multipart boundary
    return api.post(`/repairs/${id}/files/`, form);
  },
};

// ── Assignments ───────────────────────────────────────────────────────────────
export const assignmentsAPI = {
  assign: (repairId, technicianId) =>
    api.post(`/assignments/repairs/${repairId}/assign/`, {
      technician_id: technicianId,
    }),
  autoAssign: (repairId) =>
    api.post(`/assignments/repairs/${repairId}/auto-assign/`),
};

// ── Billing ───────────────────────────────────────────────────────────────────
export const billingAPI = {
  listInvoices: (params) => api.get("/billing/invoices/", { params }),
  createInvoice: (data) => api.post("/billing/invoices/", data),
  getInvoice: (id) => api.get(`/billing/invoices/${id}/`),
  addPayment: (invoiceId, data) =>
    api.post(`/billing/invoices/${invoiceId}/payments/`, data),
  downloadPdf: (invoiceId) =>
    api.get(`/billing/invoices/${invoiceId}/pdf/`, { responseType: "blob" }),
};

// ── Warranties ────────────────────────────────────────────────────────────────
export const warrantiesAPI = {
  list: () => api.get("/warranties/"),
  create: (data) => api.post("/warranties/", data),
  getById: (id) => api.get(`/warranties/${id}/`),
  update: (id, data) => api.put(`/warranties/${id}/`, data),
  delete: (id) => api.delete(`/warranties/${id}/`),
};

// ── Disputes ──────────────────────────────────────────────────────────────────
export const disputesAPI = {
  list: () => api.get("/disputes/"),
  create: (data) => api.post("/disputes/", data), // { repair, reason }
  getById: (id) => api.get(`/disputes/${id}/`),
  resolve: (id, resolutionNote) =>
    api.post(`/disputes/${id}/resolve/`, { resolution_note: resolutionNote }),
  addMessage: (id, message) =>
    api.post(`/disputes/${id}/messages/`, { message }),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: (params) => api.get("/notifications/", { params }),
  markRead: (id) => api.post(`/notifications/${id}/read/`),
  markAllRead: () => api.post("/notifications/read-all/"),
};

// ── Activity ──────────────────────────────────────────────────────────────────
export const activityAPI = {
  list: (params) => api.get("/activity/", { params }),
};

// ── Analytics ─────────────────────────────────────────────────────────────────
export const analyticsAPI = {
  overview: () => api.get("/analytics/overview/"),
  repairsOverTime: (days = 30) =>
    api.get("/analytics/repairs-over-time/", { params: { days } }),
  technicianPerformance: () => api.get("/analytics/technician-performance/"),
  deviceBreakdown: () => api.get("/analytics/device-breakdown/"),
  disputeRate: () => api.get("/analytics/dispute-rate/"),
  traffic: (days = 30) => api.get("/analytics/traffic/", { params: { days } }),
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsAPI = {
  list: (params) => api.get("/reviews/", { params }),
  create: (data) => api.post("/reviews/", data), // { repair, rating, comment }
  getById: (id) => api.get(`/reviews/${id}/`),
};

export default api;

export const servicesAPI = {
  getAll: (params) => api.get("/services/", { params }),
  getById: (id) => api.get(`/services/${id}/`),
  create: (data) => api.post("/services/", data),
  update: (id, d) => api.put(`/services/${id}/`, d),
  delete: (id) => api.delete(`/services/${id}/`),
};
