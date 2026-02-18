const BASE_URL = "http://localhost:8080/api/auth";

const apiPost = async (endpoint, payload) => {
  const res = await fetch(`${BASE_URL}/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  // 🔥 Just return backend response
  return data;
};

export const registerUserService = (payload) =>
  apiPost("register", payload);

export const loginUserService = (payload) =>
  apiPost("login", payload);
