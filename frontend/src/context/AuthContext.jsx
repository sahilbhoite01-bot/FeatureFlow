import { createContext, useContext, useEffect, useState } from "react";
import { authAPI, endBrowserSession, refreshBrowserSession, setBrowserSession, setWorkspaceRequest, subscribeToBrowserSession, workspaceAPI } from "../services/api";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    const unsubscribe = subscribeToBrowserSession(account => {
      setUser(account);
      if (!account) setWorkspace(null);
    });
    refreshBrowserSession().then(async session => {
      if (!mounted || !session) return;
      setUser(session.user);
      const saved = sessionStorage.getItem(`featureflow-workspace-${session.user.id}`);
      if (saved && session.user.role !== "COMPANY_ADMIN") {
        const list = await workspaceAPI.list();
        const confirmed = Array.isArray(list) && list.find(item => String(item.id) === saved);
        if (mounted && confirmed) {
          setWorkspace(confirmed);
          setWorkspaceRequest(confirmed.id);
        }
      }
    }).catch(() => {
      if (mounted) setWorkspace(null);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const login = (data) => {
    if (data.token) {
      setWorkspace(null);
      setWorkspaceRequest(undefined);
      setBrowserSession(data);
    }
    else if (data.user) setUser(data.user);
  };

  const selectWorkspace = (selection) => {
    setWorkspace(selection);
    setWorkspaceRequest(selection.id);
    sessionStorage.setItem(`featureflow-workspace-${user.id}`, String(selection.id));
  };

  const authenticate = async (credentials) => {
    try {
      const result = await authAPI.login(credentials);
      if (result.success) login(result);
      return result;
    } catch {
      return { success: false, error: "Could not contact the sign-in service. Please retry." };
    }
  };

  const registerUser = async (credentials) => {
    try {
      return await authAPI.register(credentials);
    } catch {
      return { success: false, error: "Could not contact the registration service. Please retry." };
    }
  };

  const logout = async () => {
    try {
      await endBrowserSession();
      return { success: true };
    } catch {
      return { success: false, error: "Sign-out failed. Please retry." };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAdmin: user?.role === "ADMIN",
      isSuperAdmin: user?.role === "SUPER_ADMIN",
      isCompanyAdmin: user?.role === "COMPANY_ADMIN" || Boolean(workspace),
      isCompanyAccount: user?.role === "COMPANY_ADMIN",
      isWorkspaceAdmin: user?.role === "COMPANY_ADMIN" || ["OWNER", "ADMIN"].includes(workspace?.role),
      workspace,
      selectWorkspace,
      loginUser: authenticate,
      loginAdmin: (email, password, expectedRole = "ADMIN") => authenticate({ email, password, expectedRole }),
      registerUser,
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
