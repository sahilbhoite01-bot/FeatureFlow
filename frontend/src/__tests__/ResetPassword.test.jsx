import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ResetPassword from "../pages/ResetPassword";

test("submits matching passwords against the backend then confirms completion", async () => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true }),
  });
  render(
    <MemoryRouter initialEntries={["/reset-password?token=example-token"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ResetPassword />
    </MemoryRouter>
  );

  fireEvent.change(screen.getByLabelText(/^new password/i), { target: { value: "example password" } });
  fireEvent.change(screen.getByLabelText(/confirm new password/i), { target: { value: "example password" } });
  fireEvent.click(screen.getByRole("button", { name: "Update password" }));

  expect(await screen.findByText("Your password was updated.")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/auth/reset-password"), expect.objectContaining({
    method: "POST",
    body: JSON.stringify({ token: "example-token", newPassword: "example password" }),
  }));
});
