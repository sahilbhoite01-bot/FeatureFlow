import { createContext, useContext, useState } from "react";
import { registerUserService, loginUserService } from "../services/authService";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // ---------------- LOGIN ----------------
  const loginUser = async ({ email, password }) => {
    try {
      const data = await loginUserService({ email, password });

      if (data.success) {
        localStorage.setItem("token", data.token);
        setUser({ email });
        return { success: true, token: data.token };
      }

      return { success: false, error: data.error };

    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ---------------- REGISTER ----------------
  const registerUser = async ({ name, email, password }) => {
    try {
      const data = await registerUserService({ name, email, password });

      if (data.success) {
        return { success: true, message: data.message };
      }

      return { success: false, error: data.error };

    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ---------------- LOGOUT ----------------
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginUser, registerUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
