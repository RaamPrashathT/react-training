import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
});

export async function fetchMessages({ before, limit = 50 } = {}) {
  const response = await api.get('/messages', {
    params: {
      before,
      limit
    }
  });

  return response.data;
}
