const API_URL = import.meta.env.VITE_API_URL;

async function request(url, options = {}) {
  const response = await fetch(`${API_URL}${url}`, options);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Ошибка запроса");
  }
  
  return response.json();
}

export function login(loginValue) {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login: loginValue }),
  });
}

export function getCategories() {
  return request("/categories");
}

export function getProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.append("search", params.search);
  if (params.categoryId) query.append("categoryId", params.categoryId);
  if (params.sort) query.append("sort", params.sort);
  
  return request(`/products?${query.toString()}`);
}

export function getProductById(id) {
  return request(`/products/${id}`);
}

export function createOrder(productId, quantity, userId) {
  return request("/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify({ productId, quantity }),
  });
}

export function getOrders(userId) {
  return request("/orders", {
    headers: { "x-user-id": userId },
  });
}

export function updateOrderStatus(orderId, status, userId) {
  return request(`/orders/${orderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify({ status }),
  });
}

export function deleteOrder(orderId, userId) {
  return request(`/orders/${orderId}`, {
    method: "DELETE",
    headers: { "x-user-id": userId },
  });
}