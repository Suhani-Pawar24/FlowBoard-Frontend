/**
 * Workspace Service
 * Handles all HTTP communication with the workspace-service via API Gateway.
 * NOTE: Uses the same token source as api.js to avoid "Missing Auth Header" issues.
 */
import { getStoredToken, getStoredUser } from './api';

const API_BASE = 'http://localhost:8080/workspaces';

async function request(endpoint, options = {}) {
  // Use centralised helpers so the token source is always consistent with api.js
  const token = getStoredToken();
  const userObj = getStoredUser();
  const userId = userObj?.userId ?? null;

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(userId && { 'X-user-id': String(userId) }),
    ...options.headers,
  };

  const url = endpoint ? `${API_BASE}${endpoint}` : API_BASE;
  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;
  
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (err) {
      if (text.trim().startsWith('<')) {
        throw new Error(`Server returned HTML/XML instead of JSON. Ensure the backend (api-gateway) is running correctly on port 8080.`);
      }
      throw new Error(`Failed to parse server response`);
    }
  }

  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }

  return data;
}

/**
 * Create a new workspace.
 * POST /workspaces
 */
export async function createWorkspace(workspaceData) {
  return request('', {
    method: 'POST',
    body: JSON.stringify(workspaceData),
  });
}

/**
 * Get a workspace by ID.
 * GET /workspaces/{id}
 */
export async function getWorkspace(id) {
  return request(`/${id}`);
}

/**
 * Get workspaces where user is owner.
 * GET /workspaces/owner/{userId}
 */
export async function getOwnedWorkspaces(userId) {
  return request(`/owner/${userId}`);
}

/**
 * Get all public workspaces.
 * GET /workspaces/public
 */
export async function getPublicWorkspaces() {
  return request(`/public`);
}

/**
 * Get workspaces where user is a member.
 * GET /workspaces/member/{userId}
 */
export async function getJoinedWorkspaces(userId) {
  return request(`/member/${userId}`);
}

/**
 * Update a workspace.
 * PUT /workspaces/{id}
 */
export async function updateWorkspace(id, workspaceData) {
  return request(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify(workspaceData),
  });
}

/**
 * Delete a workspace.
 * DELETE /workspaces/{id}
 */
export async function deleteWorkspace(id) {
  return request(`/${id}`, {
    method: 'DELETE',
  });
}

/**
 * Add a member to a workspace.
 * POST /workspaces/{id}/members?memberUserId=...&memberRole=...
 */
export async function addWorkspaceMember(workspaceId, userId, role = 'MEMBER') {
  return request(`/${workspaceId}/members?memberUserId=${userId}&memberRole=${role}`, {
    method: 'POST',
  });
}

/**
 * Get workspace members.
 * GET /workspaces/{id}/members
 */
export async function getWorkspaceMembers(workspaceId) {
  return request(`/${workspaceId}/members`);
}

/**
 * Remove a member.
 * DELETE /workspaces/{id}/members/{userId}
 */
export async function removeWorkspaceMember(workspaceId, userId) {
  return request(`/${workspaceId}/members/${userId}`, {
    method: 'DELETE',
  });
}

/**
 * Update member role.
 * PUT /workspaces/{id}/members/{userId}/role?newRole=...
 */
export async function updateMemberRole(workspaceId, userId, role) {
  return request(`/${workspaceId}/members/${userId}/role?newRole=${role}`, {
    method: 'PUT',
  });
}

/**
 * Get workspace analytics.
 * GET /workspaces/{id}/analytics
 */
export async function getWorkspaceAnalytics(id) {
  return request(`/${id}/analytics`);
}
