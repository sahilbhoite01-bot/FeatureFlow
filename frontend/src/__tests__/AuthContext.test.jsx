import { render, screen, fireEvent } from "@testing-library/react";
import { AuthProvider, useAuth } from "../context/AuthContext";

function SessionView() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p>Loading session</p>;
  return (
    <div>
      <p>{user ? user.email : "Not signed in"}</p>
      {user && <button onClick={logout}>Sign out</button>}
    </div>
  );
}

function showSession() {
  render(<AuthProvider><SessionView /></AuthProvider>);
}

beforeEach(() => {
  localStorage.clear();
  global.fetch = vi.fn();
});

test("ignores and clears legacy tokens in browser storage", async () => {
  localStorage.setItem("token", "legacy-token");
  localStorage.setItem("user", JSON.stringify({ email: "legacy@example.test", role: "ADMIN" }));
  fetch.mockResolvedValue({ ok: false, status: 401 });

  showSession();

  expect(await screen.findByText("Not signed in")).toBeInTheDocument();
  expect(localStorage.getItem("token")).toBeNull();
  expect(localStorage.getItem("user")).toBeNull();
});

test("restores an account with a cookie request and keeps the access token out of storage", async () => {
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ token: "test-access", user: { email: "member@example.test", role: "USER" } }),
  });

  showSession();

  expect(await screen.findByText("member@example.test")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/auth/refresh"), expect.objectContaining({
    credentials: "include",
    headers: { "X-FeatureFlow-Session": "1" },
  }));
  expect(localStorage.getItem("token")).toBeNull();
});

test("signs out through the backend before clearing the account", async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ token: "test-access", user: { email: "member@example.test", role: "USER" } }),
  }).mockResolvedValueOnce({ ok: true, status: 204 });

  showSession();
  fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));

  expect(await screen.findByText("Not signed in")).toBeInTheDocument();
  expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("/api/auth/logout"), expect.objectContaining({
    credentials: "include",
  }));
});
