/**
 * Workspace Service
 * Handles all HTTP communication with the workspace-service via API Gateway.
 */

const API_BASE = 'http://localhost:8080/workspaces';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('flowboard_token');
  const userId = JSON.parse(localStorage.getItem('flowboard_user'))?.userId;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(userId && { 'X-user-id': userId.toString() }),
    ...options.headers,
  };

  const url = endpoint ? `${API_BASE}${endpoint}` : API_BASE;
  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;
  
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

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
