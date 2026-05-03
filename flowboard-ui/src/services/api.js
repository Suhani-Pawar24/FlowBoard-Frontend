/**
 * FlowBoard API Service
 * Handles all HTTP communication with the backend auth/user service via API Gateway.
 */

const API_BASE = 'http://localhost:8080';

/**
 * Generic fetch wrapper with auth headers and error handling.
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('flowboard_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle empty responses (204, etc.)
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}

/* ═════════════════════════════════════════
   AUTH ENDPOINTS — POST /auth/*
   ═════════════════════════════════════════ */

/**
 * Register a new user.
 * POST /auth/register
 * Body: { fullName, email, password, username? }
 */
export async function registerUser({ fullName, email, password, username }) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password, username }),
  });
}

/**
 * Login with email/password.
 * POST /auth/login
 * Returns: { message, data: { token, userId, email, role } }
 */
export async function loginUser({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Logout — server-side is no-op for stateless JWT; we just clear locally.
 * POST /auth/logout?email=...
 */
export async function logoutUser(email) {
  try {
    await request(`/auth/logout?email=${encodeURIComponent(email)}`, {
      method: 'POST',
    });
  } catch {
    // Logout is best-effort; clear local state regardless
  }
  localStorage.removeItem('flowboard_token');
  localStorage.removeItem('flowboard_user');
}

/**
 * Validate a JWT token.
 * GET /auth/validate?token=...
 */
export async function validateToken(token) {
  return request(`/auth/validate?token=${encodeURIComponent(token)}`);
}

/**
 * Refresh a JWT token.
 * POST /auth/refresh
 */
export async function refreshToken(token) {
  return request('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

/**
 * Change password by email (for profile settings).
 * POST /auth/change-password
 */
export async function changePassword({ email, currentPassword, newPassword }) {
  return request('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ email, currentPassword, newPassword }),
  });
}

/* ═════════════════════════════════════════
   USER PROFILE ENDPOINTS — /user/*
   ═════════════════════════════════════════ */

/**
 * Get current user profile.
 * GET /user/profile
 */
export async function getUserProfile() {
  return request('/user/profile');
}

/**
 * Update user profile — sends UpdateProfileDTO (no password field required).
 * PUT /user/profile/{id}
 * Body: { fullName, username, avatarUrl }
 */
export async function updateUserProfile(userId, { fullName, username, avatarUrl }) {
  return request(`/user/profile/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ fullName, username, avatarUrl }),
  });
}

/**
 * Search users by name.
 * GET /user/search?name=...
 */
export async function searchUsers(name) {
  return request(`/user/search?name=${encodeURIComponent(name)}`);
}

export async function getUserById(userId) {
  return request(`/user/${userId}`);
}

/**
 * Deactivate user account.
 * DELETE /user/deactivate/{id}
 */
export async function deactivateAccount(userId) {
  return request(`/user/deactivate/${userId}`, {
    method: 'DELETE',
  });
}

/* ═════════════════════════════════════════
   LOCAL AUTH HELPERS
   ═════════════════════════════════════════ */

/**
 * Save auth data to local storage after successful login.
 */
export function saveAuth(loginResponse) {
  const { token, userId, email, role } = loginResponse;
  localStorage.setItem('flowboard_token', token);
  localStorage.setItem(
    'flowboard_user',
    JSON.stringify({ userId, email, role })
  );
}

/**
 * Get the currently stored user.
 */
export function getStoredUser() {
  const raw = localStorage.getItem('flowboard_user');
  return raw ? JSON.parse(raw) : null;
}

/**
 * Get stored JWT token.
 */
export function getStoredToken() {
  return localStorage.getItem('flowboard_token');
}

/**
 * Check if user is currently authenticated (token exists).
 */
export function isAuthenticated() {
  return !!getStoredToken();
}

/**
 * Clear all auth data.
 */
export function clearAuth() {
  localStorage.removeItem('flowboard_token');
  localStorage.removeItem('flowboard_user');
}

const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' })
};

export default api;
