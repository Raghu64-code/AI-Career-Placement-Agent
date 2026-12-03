/**
 * CareerPilot Frontend API Service Layer
 * Wraps browser Fetch API with automatic token attachment, HttpOnly cookie support,
 * and unified error extraction.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "careerpilot_auth_token";

// In-memory token storage (prevents XSS token exposure in localStorage)
let inMemoryToken = null;

// Helper to get in-memory token
export const getStoredToken = () => inMemoryToken;

// Helper to set in-memory token and purge any legacy persistent tokens
export const setStoredToken = (token) => {
  inMemoryToken = token || null;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage restriction
  }
};

// Helper to purge tokens
export const removeStoredToken = () => {
  inMemoryToken = null;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage restriction
  }
};

/**
 * Universal request wrapper with 15s timeout protection,
 * client request ID correlation, and structured error categorization.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = inMemoryToken;

  // Correlation Request ID passed to backend logs
  const requestId = `cp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const headers = {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest", // Anti-CSRF protection header
    "X-Request-Id": requestId,
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // 15-second abort controller prevents indefinite frontend lockups on slow/blocked networks
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || 15000;
  const timeoutId = setTimeout(() => {
    controller.abort(new Error(`TIMEOUT_${timeoutMs}MS`));
  }, timeoutMs);

  const config = {
    ...options,
    headers,
    credentials: "include", // Transmit HttpOnly authentication cookie
    signal: options.signal || controller.signal,
  };

  try {
    const response = await fetch(url, config);
    let data;

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    if (!response.ok) {
      // Create user-friendly error object
      const error = new Error(
        data?.message || `Request failed with HTTP status ${response.status}`
      );
      error.status = response.status;
      error.data = data;
      if (response.status === 503 || data?.isDbUnavailable) {
        error.isDbUnavailable = true;
      }
      throw error;
    }

    return data;
  } catch (err) {
    // Timeout detection (explicit 15s timeout)
    if (err.name === "AbortError" || (err.message && err.message.includes("TIMEOUT_"))) {
      const timeoutError = new Error(
        `Request timed out after ${Math.round(timeoutMs / 1000)} seconds. The server or database may be experiencing high latency or firewall restrictions. Please check your connection and retry.`
      );
      timeoutError.isTimeout = true;
      timeoutError.status = 408;
      throw timeoutError;
    }

    // Network disconnection / server offline
    if (err.name === "TypeError" && err.message.includes("fetch")) {
      const offlineError = new Error(
        "Unable to connect to CareerPilot backend server. Please verify backend is running on port 5000."
      );
      offlineError.isOffline = true;
      throw offlineError;
    }

    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

// ----------------------------------------------------------------------
// Authentication API
// ----------------------------------------------------------------------
export const authApi = {
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  verifyEmail: (payload) =>
    request("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  resendVerification: (payload) =>
    request("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request("/auth/logout", {
      method: "POST",
    }),

  getMe: () =>
    request("/auth/me", {
      method: "GET",
    }),

  forgotPassword: (payload) =>
    request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  resetPassword: (payload) =>
    request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// ----------------------------------------------------------------------
// Profile API
// ----------------------------------------------------------------------
export const profileApi = {
  get: () => request("/profile", { method: "GET" }),
  update: (data) =>
    request("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ----------------------------------------------------------------------
// Skills API
// ----------------------------------------------------------------------
export const skillsApi = {
  get: () => request("/skills", { method: "GET" }),
  sync: (skills) =>
    request("/skills", {
      method: "PUT",
      body: JSON.stringify({ skills }),
    }),
  add: (skill) =>
    request("/skills", {
      method: "POST",
      body: JSON.stringify(skill),
    }),
  updateProficiency: (skillId, proficiency) =>
    request(`/skills/${skillId}`, {
      method: "PATCH",
      body: JSON.stringify({ proficiency }),
    }),
  delete: (skillId) =>
    request(`/skills/${skillId}`, {
      method: "DELETE",
    }),
};

// ----------------------------------------------------------------------
// Roadmap API
// ----------------------------------------------------------------------
export const roadmapApi = {
  get: () => request("/roadmap", { method: "GET" }),
  sync: (data) =>
    request("/roadmap", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  toggleStandard: (taskId) =>
    request("/roadmap/toggle", {
      method: "POST",
      body: JSON.stringify({ taskId }),
    }),
  addCustom: (task) =>
    request("/roadmap/custom", {
      method: "POST",
      body: JSON.stringify(task),
    }),
  toggleCustom: (id) =>
    request(`/roadmap/custom/${id}/toggle`, {
      method: "PATCH",
    }),
  deleteCustom: (id) =>
    request(`/roadmap/custom/${id}`, {
      method: "DELETE",
    }),
};

// ----------------------------------------------------------------------
// Resume API
// ----------------------------------------------------------------------
export const resumeApi = {
  get: () => request("/resume", { method: "GET" }),
  update: (data) =>
    request("/resume", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ----------------------------------------------------------------------
// Admin API
// ----------------------------------------------------------------------
export const adminApi = {
  getOverview: () => request("/admin/overview", { method: "GET" }),
  getStudents: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append("search", params.search);
    if (params.page) searchParams.append("page", params.page);
    if (params.limit) searchParams.append("limit", params.limit);
    if (params.status) searchParams.append("status", params.status);
    const queryString = searchParams.toString();
    return request(`/admin/students${queryString ? `?${queryString}` : ""}`, {
      method: "GET",
    });
  },
  toggleStudentStatus: (id) =>
    request(`/admin/students/${id}/status`, {
      method: "PATCH",
    }),
  getStudentDetails: (id) =>
    request(`/admin/students/${id}/details`, {
      method: "GET",
    }),
};
