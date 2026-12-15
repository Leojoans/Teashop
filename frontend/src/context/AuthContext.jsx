// D:\tea\frontend\src\context\AuthContext.jsx
import { createContext, useContext, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

const read = (role) => {
  try {
    return JSON.parse(localStorage.getItem(`tea_${role}`));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [customerSession, setCustomerSession] = useState(() => read("customer"));
  const [adminSession, setAdminSession] = useState(() => read("admin"));

  const save = (role, data, setter) => {
    localStorage.setItem(`tea_${role}`, JSON.stringify(data));
    setter(data);
  };

  const loginCustomer = async (email, password) => {
    const d = await api("/auth/login", { method: "POST", body: { email, password } });
    save("customer", { token: d.token, user: d.user }, setCustomerSession);
  };

  const registerCustomer = async (form) => {
    const d = await api("/auth/register", { method: "POST", body: form });
    save("customer", { token: d.token, user: d.user }, setCustomerSession);
  };

  const loginAdmin = async (email, password) => {
    const d = await api("/auth/admin-login", { method: "POST", body: { email, password } });
    save("admin", { token: d.token, user: d.user }, setAdminSession);
  };

  const updateCustomerUser = (user) =>
    save("customer", { token: customerSession.token, user }, setCustomerSession);

  const logoutCustomer = () => {
    localStorage.removeItem("tea_customer");
    setCustomerSession(null);
  };

  const logoutAdmin = () => {
    localStorage.removeItem("tea_admin");
    setAdminSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        customer: customerSession?.user || null,
        admin: adminSession?.user || null,
        loginCustomer,
        registerCustomer,
        loginAdmin,
        updateCustomerUser,
        logoutCustomer,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);