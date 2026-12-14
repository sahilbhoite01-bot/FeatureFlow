import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

function showRoute(path, role, guard = {}) {
  global.fetch = vi.fn().mockResolvedValue(role ? {
    ok: true,
    json: async () => ({ token: "test-access", user: { email: "member@example.test", role } }),
  } : { ok: false, status: 401 });
  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          <Route path={path} element={<ProtectedRoute {...guard}><p>Protected content</p></ProtectedRoute>} />
          <Route path="/user-login" element={<p>User sign-in</p>} />
          <Route path="/admin-login" element={<p>Operator sign-in</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

test("redirects a signed-out contributor to user sign-in", async () => {
  showRoute("/submit", null);
  expect(await screen.findByText("User sign-in")).toBeInTheDocument();
});

test("shows contributor content after the session is restored", async () => {
  showRoute("/submit", "USER");
  expect(await screen.findByText("Protected content")).toBeInTheDocument();
});

test("redirects a contributor from an admin-only route", async () => {
  showRoute("/admin", "USER", { adminOnly: true });
  expect(await screen.findByText("Operator sign-in")).toBeInTheDocument();
});

test("shows the admin route for the matching authority", async () => {
  showRoute("/admin", "ADMIN", { adminOnly: true });
  expect(await screen.findByText("Protected content")).toBeInTheDocument();
});
