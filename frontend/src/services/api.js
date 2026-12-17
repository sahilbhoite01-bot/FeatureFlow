const API_BASE = (import.meta.env.VITE_API_URL || import.meta.env.LEGACY_API_URL || "/").replace(/\/$/, "");
let accessToken;
let activeWorkspaceId;
let pendingRefresh;
const sessionListeners = new Set();

export function setWorkspaceRequest(id) {
  activeWorkspaceId = id;
}

export function setBrowserSession(session) {
  accessToken = session?.token;
  if (!session) activeWorkspaceId = undefined;
  sessionListeners.forEach(listener => listener(session?.user ?? null));
}

export function subscribeToBrowserSession(listener) {
  sessionListeners.add(listener);
  return () => sessionListeners.delete(listener);
}

export function refreshBrowserSession() {
  if (!pendingRefresh) {
    const rotate = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/auth/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { "X-FeatureFlow-Session": "1" },
        });
        if (response.ok) {
          const session = await response.json();
          setBrowserSession(session);
          return session;
        }
        if (response.status === 401) setBrowserSession(null);
      } catch {
        return null;
      }
      return null;
    };
    const rotation = navigator.locks?.request ? navigator.locks.request("featureflow-session", rotate) : rotate();
    pendingRefresh = rotation.finally(() => { pendingRefresh = undefined; });
  }
  return pendingRefresh;
}

export async function endBrowserSession() {
  if (pendingRefresh) await pendingRefresh;
  const logout = async () => {
    const response = await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: { ...authHeaders(), "X-FeatureFlow-Session": "1" },
    });
    if (!response.ok) throw new Error("Sign-out failed. Please retry.");
    setBrowserSession(null);
  };
  return navigator.locks?.request ? navigator.locks.request("featureflow-session", logout) : logout();
}

async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);
  const sentToken = options.headers?.Authorization;
  if (response.status !== 401 || !sentToken) return response;
  if (sentToken === `Bearer ${accessToken}`) await refreshBrowserSession();
  if (!accessToken || sentToken === `Bearer ${accessToken}`) return response;
  return fetch(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${accessToken}` } });
}

export function openNotificationStream(onRefresh) {
  const controller = new AbortController();
  let reconnect;
  let backoff = 1000;
  let lastId;

  const connect = async () => {
    if (controller.signal.aborted || !accessToken) return;
    try {
      const response = await apiFetch(`${API_BASE}/api/notifications/stream`, {
        headers: { ...authHeaders(), Accept: "text/event-stream", ...(lastId ? { "Last-Event-ID": lastId } : {}) },
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error("Stream unavailable");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";
      while (!controller.signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        pending += decoder.decode(value, { stream: true });
        if (pending.length > 65_536) throw new Error("Stream message too large");
        const messages = pending.split(/\r?\n\r?\n/);
        pending = messages.pop();
        for (const message of messages) {
          const lines = message.split(/\r?\n/);
          const type = lines.find(line => line.startsWith("event:"))?.slice(6).trim();
          const id = lines.find(line => line.startsWith("id:"))?.slice(3).trim();
          if (type === "ready") {
            backoff = 1000;
            onRefresh();
          } else if (type === "notification" && id && id !== lastId) {
            lastId = id;
            onRefresh();
          }
        }
      }
    } catch {
      // Reconcile from the inbox on the next successful connection.
    }
    if (!controller.signal.aborted && accessToken) {
      reconnect = setTimeout(connect, backoff);
      backoff = Math.min(backoff * 2, 30_000);
    }
  };

  connect();
  return () => {
    controller.abort();
    clearTimeout(reconnect);
  };
}

const authHeaders = () => {
  const headers = { "Content-Type": "application/json" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (accessToken && activeWorkspaceId) headers["X-FeatureFlow-Workspace"] = String(activeWorkspaceId);
  return headers;
};

const handleResponse = async (res) => {
  if (!res.ok) {
    try {
      const err = await res.json();
      return { error: err.error || err.message || `HTTP ${res.status}` };
    } catch {
      return { error: `HTTP ${res.status}` };
    }
  }
  if (res.status === 204) return { success: true };
  return res.json();
};

export const featuresAPI = {
  publishRelease: (id, notes) => requestJson(`/api/features/${id}/release`, "POST", { notes }),
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await apiFetch(`${API_BASE}/api/features${query ? `?${query}` : ""}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getById: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  create: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/features`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  update: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  delete: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  vote: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}/vote`, {
      method: "POST",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  getComments: async (featureId) => {
    const res = await apiFetch(`${API_BASE}/api/features/${featureId}/comments`, { headers: authHeaders() });
    return handleResponse(res);
  },
  addComment: async (featureId, content) => {
    const res = await apiFetch(`${API_BASE}/api/features/${featureId}/comments`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ content }),
    });
    return handleResponse(res);
  },
  updateComment: async (commentId, content) => {
    const res = await apiFetch(`${API_BASE}/api/features/comments/${commentId}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ content }),
    });
    return handleResponse(res);
  },
  deleteComment: async (commentId) => {
    const res = await apiFetch(`${API_BASE}/api/features/comments/${commentId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  getSubscribed: async () => {
    const res = await apiFetch(`${API_BASE}/api/features/subscribed`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getSubscribedIds: async () => {
    const res = await apiFetch(`${API_BASE}/api/features/subscribed/ids`, { headers: authHeaders() });
    return handleResponse(res);
  },
  updateStatus: async (id, status) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}/status?status=${status}`, {
      method: "PUT",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  getVoters: async (featureIds) => {
    const qs = featureIds.map(id => `featureIds=${id}`).join("&");
    const res = await apiFetch(`${API_BASE}/api/features/voters?${qs}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  unsubscribe: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}/subscribe`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  subscribe: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/features/${id}/subscribe`, {
      method: "POST",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  getChangelog: async (companyId) => {
    const qs = companyId ? `?companyId=${companyId}` : "";
    const res = await apiFetch(`${API_BASE}/api/features/changelog${qs}`, { headers: authHeaders() });
    return handleResponse(res);
  },
};

export async function getRoadmapItems(companyId) {
  const items = [];
  const size = 100;
  for (let page = 0; ; page += 1) {
    const result = await featuresAPI.getAll({ ...(companyId ? { companyId } : {}), page, size });
    if (!Array.isArray(result)) throw new Error(result?.error || "Could not load roadmap items.");
    items.push(...result);
    if (result.length < size) return items;
  }
}

export const bookmarksAPI = {
  getAll: async () => {
    const res = await apiFetch(`${API_BASE}/api/bookmarks`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getIds: async () => {
    const res = await apiFetch(`${API_BASE}/api/bookmarks/ids`, { headers: authHeaders() });
    return handleResponse(res);
  },
  toggle: async (featureId) => {
    const res = await apiFetch(`${API_BASE}/api/bookmarks/${featureId}`, {
      method: "POST",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
};

export const publicUserAPI = {
  getProfile: async (userId) => {
    const res = await apiFetch(`${API_BASE}/api/users/public/${userId}`, { headers: authHeaders() });
    return handleResponse(res);
  },
};

export const feedbackAPI = {
  promote: (id, data) => requestJson(`/api/feedback/${id}/promote`, "POST", data),
  getAll: async (companyId) => {
    const qs = companyId ? `?companyId=${companyId}` : "";
    const res = await apiFetch(`${API_BASE}/api/feedback${qs}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getById: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/feedback/${id}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  vote: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/feedback/${id}/vote`, {
      method: "POST",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  updateStatus: async (id, status) => {
    const res = await apiFetch(`${API_BASE}/api/feedback/${id}/status`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },
  batchUpdateStatus: async (ids, status) => {
    const res = await apiFetch(`${API_BASE}/api/feedback/batch`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ ids, status }),
    });
    return handleResponse(res);
  },
  getTrends: async (companyId, period = "weekly") => {
    const res = await apiFetch(`${API_BASE}/api/feedback/trends?companyId=${companyId}&period=${period}`, { headers: authHeaders() });
    return handleResponse(res);
  },
};

export const userAPI = {
  getBrief: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/users/${id}/brief`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getLeaderboard: async () => {
    const res = await apiFetch(`${API_BASE}/api/users/leaderboard`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getSubmissions: async () => {
    const res = await apiFetch(`${API_BASE}/api/users/submissions`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getActivity: async () => {
    const res = await apiFetch(`${API_BASE}/api/users/activity`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getNotificationPrefs: async () => {
    const res = await apiFetch(`${API_BASE}/api/users/notifications/prefs`, { headers: authHeaders() });
    return handleResponse(res);
  },
  updateProfile: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/users/profile`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  changePassword: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/users/password`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  updateNotificationPrefs: async (prefs) => {
    const res = await apiFetch(`${API_BASE}/api/users/notifications/prefs`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(prefs),
    });
    return handleResponse(res);
  },
  deleteAccount: async () => {
    const res = await apiFetch(`${API_BASE}/api/users/account`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
};

export const notificationsAPI = {
  getAll: async () => {
    const res = await apiFetch(`${API_BASE}/api/notifications`, { headers: authHeaders() });
    return handleResponse(res);
  },
  markAsRead: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/notifications/${id}/read`, {
      method: "PUT",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  getUnreadCount: async () => {
    const res = await apiFetch(`${API_BASE}/api/notifications/unread-count`, { headers: authHeaders() });
    return handleResponse(res);
  },
  markAllAsRead: async () => {
    const res = await apiFetch(`${API_BASE}/api/notifications/read-all`, {
      method: "PUT",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
};

export const reviewsAPI = {
  getReviews: async (companyId) => {
    const res = await apiFetch(`${API_BASE}/api/reviews?companyId=${companyId}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  addReview: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/reviews`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
};

const managementAPI = (scope) => ({
  getStats: async () => {
    const res = await apiFetch(`${API_BASE}/api/${scope}/stats`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getRecentActivity: async () => {
    const res = await apiFetch(`${API_BASE}/api/${scope}/recent-activity`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getCompanies: async (page, size) => {
    const params = new URLSearchParams();
    if (page !== undefined) params.set("page", page);
    if (size !== undefined) params.set("size", size);
    const qs = params.toString();
    const res = await apiFetch(`${API_BASE}/api/${scope}/companies${qs ? `?${qs}` : ""}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getUsers: async (page, size) => {
    const params = new URLSearchParams();
    if (page !== undefined) params.set("page", page);
    if (size !== undefined) params.set("size", size);
    const qs = params.toString();
    const res = await apiFetch(`${API_BASE}/api/${scope}/users${qs ? `?${qs}` : ""}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getFeatures: async (page, size) => {
    const params = new URLSearchParams();
    if (page !== undefined) params.set("page", page);
    if (size !== undefined) params.set("size", size);
    const qs = params.toString();
    const res = await apiFetch(`${API_BASE}/api/${scope}/features${qs ? `?${qs}` : ""}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  deleteCompany: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/${scope}/companies/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  deleteUser: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/${scope}/users/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  deleteFeature: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/${scope}/features/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
  createCompany: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/${scope}/companies`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
});

export const adminAPI = managementAPI('admin');
export const superAdminAPI = managementAPI('super-admin');

export const companyAPI = {
  register: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/companies/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  getMe: async () => {
    const res = await apiFetch(`${API_BASE}/api/companies/me`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getById: async (id) => {
    const res = await apiFetch(`${API_BASE}/api/companies/${id}`, { headers: authHeaders() });
    return handleResponse(res);
  },
  getBySlug: async (slug) => {
    const res = await apiFetch(`${API_BASE}/api/companies/slug/${encodeURIComponent(slug)}`);
    return handleResponse(res);
  },
  update: async (id, data) => {
    const res = await apiFetch(`${API_BASE}/api/companies/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
};

export const authAPI = {
  googleStartUrl: `${API_BASE}/api/auth/google/start`,
  googleAvailability: async (signal) => {
    const result = await fetch(`${API_BASE}/api/auth/google`, { signal });
    return result.ok && (await result.json()).enabled === true;
  },
  verifyEmail: (token) => requestJson("/api/auth/verify-email", "POST", { token }),
  resendVerification: (email) => requestJson("/api/auth/resend-verification", "POST", { email }),
  register: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  login: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  loginCompany: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/companies/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  forgotPassword: async (email) => {
    const res = await apiFetch(`${API_BASE}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },
  resetPassword: async (token, newPassword) => {
    const res = await apiFetch(`${API_BASE}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
    return handleResponse(res);
  },
};

async function requestJson(path, method = "GET", data) {
  const response = await apiFetch(`${API_BASE}${path}`, {
    method,
    headers: authHeaders(),
    body: data ? JSON.stringify(data) : undefined,
  });
  return handleResponse(response);
}

export const chatbotAPI = {
  chat: async (message, history) => {
    const response = await fetch(`${API_BASE}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, ...(history?.length ? { history } : {}) }),
    });
    const answer = await handleResponse(response);
    if (typeof answer?.reply !== "string") throw new Error(answer?.error || "Chat is unavailable.");
    return answer;
  },
};

export const workspaceAPI = {
  list: () => requestJson("/api/workspaces"),
  create: (data) => requestJson("/api/workspaces", "POST", data),
  members: (id) => requestJson(`/api/workspaces/${id}/members`),
  invite: (id, data) => requestJson(`/api/workspaces/${id}/invitations`, "POST", data),
  accept: (token) => requestJson("/api/workspaces/invitations/accept", "POST", { token }),
  changeRole: (id, memberId, role) => requestJson(`/api/workspaces/${id}/members/${memberId}`, "PUT", { role }),
  removeMember: (id, memberId) => requestJson(`/api/workspaces/${id}/members/${memberId}`, "DELETE"),
};

export const contactAPI = {
  submit: async (data) => {
    const res = await apiFetch(`${API_BASE}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
};

export const companiesAPI = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await apiFetch(`${API_BASE}/api/companies${query ? `?${query}` : ""}`, { headers: authHeaders() });
    return handleResponse(res);
  },
};
