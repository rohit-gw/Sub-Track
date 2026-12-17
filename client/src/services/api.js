const BASE_URL = '/api/subscriptions';

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`);
  }
  return payload.data;
}

export function fetchSubscriptions(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') {
    params.set('status', filters.status);
  }
  if (filters.category && filters.category !== 'all') {
    params.set('category', filters.category);
  }
  if (filters.search?.trim()) {
    params.set('search', filters.search.trim());
  }
  if (filters.sort) {
    params.set('sort', filters.sort);
  }

  const query = params.toString();
  return request(query ? `${BASE_URL}?${query}` : BASE_URL);
}

export function fetchSummary() {
  return request(`${BASE_URL}/summary`);
}

export function createSubscription(data) {
  return request(BASE_URL, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateSubscription(id, data) {
  return request(`${BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function updateSubscriptionStatus(id, status) {
  return request(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteSubscription(id) {
  return request(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
}
