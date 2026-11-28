import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext(null);
const API_URL = "https://vayukart-backend.onrender.com/api/auth";

const getSavedUser = () => {
  try {
    const token = localStorage.getItem("vayukart-token");
    const savedUser = localStorage.getItem("vayukart-user");

    if (!token || !savedUser) return null;

    return JSON.parse(savedUser);
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("vayukart-token");

      if (!token) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const verifiedUser = response.data.user;

        if (!verifiedUser) {
          throw new Error("Invalid user session.");
        }

        setUser(verifiedUser);

        localStorage.setItem("vayukart-user", JSON.stringify(verifiedUser));
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("vayukart-token");
          localStorage.removeItem("vayukart-user");
          setUser(null);
        } else {
          console.error("Session verification failed:", error);
        }
      } finally {
        setAuthLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = (token, userData) => {
    localStorage.setItem("vayukart-token", token);
    localStorage.setItem("vayukart-user", JSON.stringify(userData));

    setUser(userData);

    window.dispatchEvent(new Event("vayukart-auth-changed"));
  };

  const logout = () => {
    localStorage.removeItem("vayukart-token");
    localStorage.removeItem("vayukart-user");

    setUser(null);

    window.dispatchEvent(new Event("vayukart-auth-changed"));
  };

  // Update profile on backend and refresh global user data
  const updateProfile = async (profileData) => {
    const token = localStorage.getItem("vayukart-token");

    if (!token) {
      throw new Error("Please login to update your profile.");
    }

    const response = await axios.patch(`${API_URL}/profile`, profileData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const updatedUser = response.data.user;

    if (!updatedUser) {
      throw new Error("Invalid profile update response.");
    }

    setUser(updatedUser);

    localStorage.setItem("vayukart-user", JSON.stringify(updatedUser));

    window.dispatchEvent(new Event("vayukart-auth-changed"));

    return updatedUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
