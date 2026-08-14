const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('meetflow_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'API Request Failed');
  }
  return data;
};

export const api = {
  // Auth API
  register: (name, email, password) =>
    fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password })
    }).then(handleResponse),

  login: (email, password) =>
    fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password })
    }).then(handleResponse),

  googleLogin: (userData) =>
    fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    }).then(handleResponse),

  getCurrentUser: () =>
    fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      headers: getHeaders()
    }).then(handleResponse),

  updateProfile: (profileData) =>
    fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(profileData)
    }).then(handleResponse),

  // Meetings API
  createMeeting: (meetingData) =>
    fetch(`${API_BASE}/meetings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(meetingData)
    }).then(handleResponse),

  getMeetings: () =>
    fetch(`${API_BASE}/meetings`, {
      method: 'GET',
      headers: getHeaders()
    }).then(handleResponse),

  getMeetingByCode: (code) =>
    fetch(`${API_BASE}/meetings/code/${code}`, {
      method: 'GET',
      headers: getHeaders()
    }).then(handleResponse),

  joinMeeting: (meetingId, joinData) =>
    fetch(`${API_BASE}/meetings/${meetingId}/join`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(joinData)
    }).then(handleResponse),

  endMeeting: (meetingId) =>
    fetch(`${API_BASE}/meetings/${meetingId}/end`, {
      method: 'POST',
      headers: getHeaders()
    }).then(handleResponse),

  cancelMeeting: (meetingId) =>
    fetch(`${API_BASE}/meetings/${meetingId}`, {
      method: 'DELETE',
      headers: getHeaders()
    }).then(handleResponse),

  // Admin API
  getAdminStats: () =>
    fetch(`${API_BASE}/admin/stats`, {
      method: 'GET',
      headers: getHeaders()
    }).then(handleResponse),

  getAdminUsers: () =>
    fetch(`${API_BASE}/admin/users`, {
      method: 'GET',
      headers: getHeaders()
    }).then(handleResponse),

  suspendUser: (userId) =>
    fetch(`${API_BASE}/admin/users/${userId}/suspend`, {
      method: 'POST',
      headers: getHeaders()
    }).then(handleResponse),

  reactivateUser: (userId) =>
    fetch(`${API_BASE}/admin/users/${userId}/reactivate`, {
      method: 'POST',
      headers: getHeaders()
    }).then(handleResponse),

  getAdminLogs: () =>
    fetch(`${API_BASE}/admin/logs`, {
      method: 'GET',
      headers: getHeaders()
    }).then(handleResponse)
};
