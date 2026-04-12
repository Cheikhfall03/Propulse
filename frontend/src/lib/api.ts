const BASE_URL = 'http://localhost:8000/api';

function getHeaders() {
  const token = localStorage.getItem('token');
  const headers: any = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }
  return headers;
}

export async function login(credentials: any) {
  const response = await fetch(`${BASE_URL}/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.non_field_errors?.[0] || 'Login failed');
  }
  return response.json();
}

export async function signup(userData: any) {
  const response = await fetch(`${BASE_URL}/projects/signup/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Signup failed');
  }
  return response.json();
}

export function logout() {
  localStorage.removeItem('token');
}

export async function fetchCurrentProfile() {
  const response = await fetch(`${BASE_URL}/projects/me/`, {
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch current profile');
  }
  return response.json();
}

export async function fetchProfile(profileId: number) {
  const response = await fetch(`${BASE_URL}/projects/profile/${profileId}/`, {
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }
  return response.json();
}

export async function updateProfile(profileId: number, data: any) {
  const response = await fetch(`${BASE_URL}/projects/profile/${profileId}/`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to update profile');
  }
  return response.json();
}

export async function translateSkills(profileId: number) {
  const response = await fetch(`${BASE_URL}/projects/profile/${profileId}/translate/`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to translate skills');
  }
  return response.json();
}

export async function searchJobs() {
  const response = await fetch(`${BASE_URL}/agents/search-jobs/`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to trigger job search');
  }
  return response.json();
}

export async function chatWithInterviewer(history: any[]) {
  const response = await fetch(`${BASE_URL}/agents/interview-chat/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ history }),
  });
  if (!response.ok) {
    throw new Error('Failed to chat with interviewer');
  }
  return response.json();
}

export async function addMilestone(data: any) {
  const response = await fetch(`${BASE_URL}/projects/add-milestone/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to add milestone');
  }
  return response.json();
}

export async function updateOpportunityStatus(opportunityId: number, status: string) {
  const response = await fetch(`${BASE_URL}/projects/opportunity/${opportunityId}/status/`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    throw new Error('Failed to update opportunity status');
  }
  return response.json();
}

export async function exportCV() {
  const response = await fetch(`${BASE_URL}/projects/export-cv/`, {
    headers: {
      'Authorization': `Token ${localStorage.getItem('token')}`,
    },
  });
  if (!response.ok) {
    throw new Error('Failed to export CV');
  }
  return response.blob();
}
