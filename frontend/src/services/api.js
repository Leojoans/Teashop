// D:\tea\frontend\src\services\api.js
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";
export const FILE_URL = import.meta.env.VITE_FILE_URL || "http://127.0.0.1:5000";

// role = "customer" | "admin" (each has its own saved token)
const getToken = (role) => {
  try {
    return JSON.parse(localStorage.getItem(`tea_${role}`))?.token || null;
  } catch {
    return null;
  }
};

export async function api(path, { method = "GET", body, auth } = {}) {
  const headers = {};
  const token = auth ? getToken(auth) : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}