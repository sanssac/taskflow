const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
  } catch {
    throw new Error('Unable to connect to the server. Check your connection and try again.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export async function fetchTasks({ status = '', priority = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);

  const query = params.toString();
  const data = await request(`/tasks${query ? `?${query}` : ''}`);
  return data.tasks;
}

export async function createTask(taskData) {
  const data = await request('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
  return data.task;
}

export async function updateTask(id, updates) {
  const data = await request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return data.task;
}

export async function deleteTask(id) {
  await request(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
