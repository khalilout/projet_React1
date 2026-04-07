const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'api_token';

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  if (!token) localStorage.removeItem(TOKEN_KEY);
  else localStorage.setItem(TOKEN_KEY, token);
}

async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true } = options;

  const finalHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let payloadBody = body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
    payloadBody = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: finalHeaders,
    body: payloadBody,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const message =
      data?.message ||
      (data?.errors ? Object.values(data.errors).flat().join(', ') : null) ||
      `HTTP ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const mockApi = {
  async me() {
    const data = await apiRequest('/me', { method: 'GET' });
    return data.user;
  },

  async login(username, password) {
    const data = await apiRequest('/login', {
      method: 'POST',
      auth: false,
      body: { username, password },
    });

    setToken(data.api_token);
    return data.user;
  },

  async register(username, fullName, password) {
    const data = await apiRequest('/register', {
      method: 'POST',
      auth: false,
      body: {
        nom_complet: fullName,
        username,
        password,
        password_confirmation: password,
      },
    });

    setToken(data.api_token);
    return data.user;
  },

  async logout() {
    try {
      await apiRequest('/logout', { method: 'POST' });
    } finally {
      setToken(null);
      localStorage.removeItem('currentUser');
    }
  },

  async searchUsers(query) {
    const data = await apiRequest(`/search-user?username=${encodeURIComponent(query)}`);
    return data.users;
  },

  async getUserById(userId) {
    const data = await apiRequest(`/user/${userId}`);
    return data.user;
  },

  async getFriends(userId) {
    const data = await apiRequest(`/user/${userId}/friends`);
    return data.friends;
  },

  async getPendingRequests() {
    const data = await apiRequest('/friend/requests');
    return data.requests;
  },

  async sendFriendRequest(_userId, friendId) {
    await apiRequest(`/friend/send/${friendId}`, { method: 'POST' });
    return { success: true };
  },

  async acceptFriendRequest(_userId, requesterId) {
    await apiRequest(`/friend/accept-user/${requesterId}`, { method: 'POST' });
    return { success: true };
  },

  async removeFriend(_userId, friendId) {
    await apiRequest(`/friend/remove/${friendId}`, { method: 'POST' });
    return { success: true };
  },

  async blockUser(_userId, friendId) {
    await apiRequest(`/friend/block/${friendId}`, { method: 'POST' });
    return { success: true };
  },

  async unblockUser(_userId, friendId) {
    await apiRequest(`/friend/unblock/${friendId}`, { method: 'POST' });
    return { success: true };
  },

  async getBlockedUsers() {
    const data = await apiRequest('/friends/blocked');
    return data.blocked;
  },

  async getArticles() {
    const data = await apiRequest('/article');
    return data.articles;
  },

  async getArticlesByAuthor(userId) {
    const data = await apiRequest(`/user/${userId}/articles`);
    return data.articles;
  },

  async getArticleById(articleId) {
    const data = await apiRequest(`/article/${articleId}`);
    return data.article;
  },

  async createArticle(payload) {
    const data = await apiRequest('/article', {
      method: 'POST',
      body: {
        title: payload.title,
        content: payload.content,
        isPublic: payload.isPublic,
        allowComments: payload.allowComments,
      },
    });
    return data.article;
  },

  async updateArticle(articleId, payload) {
    const data = await apiRequest(`/article/${articleId}`, {
      method: 'PUT',
      body: {
        title: payload.title,
        content: payload.content,
        isPublic: payload.isPublic,
        allowComments: payload.allowComments,
      },
    });
    return data.article;
  },

  async deleteArticle(articleId) {
    await apiRequest(`/article/${articleId}`, { method: 'DELETE' });
    return { success: true };
  },

  async toggleLike(articleId) {
    const data = await apiRequest(`/article/${articleId}/toggle-like`, { method: 'POST' });
    return data;
  },

  async getCommentsByArticleId(articleId) {
    const data = await apiRequest(`/article/${articleId}/comments`);
    return data.comments;
  },

  async addComment(articleId, content) {
    const data = await apiRequest(`/article/${articleId}/comment`, {
      method: 'POST',
      body: { content },
    });
    return data.comment;
  },
};
