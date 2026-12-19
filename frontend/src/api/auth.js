import { apiRequest, setAuthToken } from './client';

export async function loginWithEmail({ email, password }) {
  const data = await apiRequest('/login', {
    method: 'POST',
    body: { email, password },
  });

  if (data?.token) {
    setAuthToken(data.token);
  }

  return data; // { token, user }
}

export async function getMe() {
  return apiRequest('/me');
}

export async function logout() {
  try {
    await apiRequest('/logout', { method: 'POST' });
  } finally {
    setAuthToken('');
  }
}