import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { GOOGLE_RETURN_KEY } from "../components/GoogleSignIn";
import { AuthProvider } from "../context/AuthContext";
import UnifiedLogin from "../pages/UnifiedLogin";

function showLogin(entry) {
  render(<MemoryRouter initialEntries={[entry]}>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<UnifiedLogin />} />
        <Route path="/workspaces" element={<h1>Workspace destination</h1>} />
      </Routes>
    </AuthProvider>
  </MemoryRouter>);
}

beforeEach(() => {
  sessionStorage.clear();
  global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401 });
});

test("offers Google on personal sign-in when the backend enables it", async () => {
  fetch.mockImplementation(async url => url.endsWith("/api/auth/google")
    ? { ok: true, json: async () => ({ enabled: true }) }
    : { ok: false, status: 401 });
  showLogin("/login");

  expect(await screen.findByRole("button", { name: "Continue with Google" })).toBeVisible();
});

test("restores the intended page after the backend session is available", async () => {
  sessionStorage.setItem(GOOGLE_RETURN_KEY, "/workspaces");
  fetch.mockResolvedValue({ ok: true, json: async () => ({ token: "test-access", user: { id: 1, role: "USER" } }) });
  showLogin("/login?google=success");

  expect(await screen.findByRole("heading", { name: "Workspace destination" })).toBeVisible();
  expect(sessionStorage.getItem(GOOGLE_RETURN_KEY)).toBeNull();
});
