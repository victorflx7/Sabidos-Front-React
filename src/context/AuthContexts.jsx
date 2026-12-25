// context/AuthContexts.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase/FirebaseConfig";
import { validateLogin, syncUserToBackend } from "../services/Api";
import { demoStorage, isDemoActive, setDemoActive } from "../services/demoStorage";

const AuthContext = createContext({
  currentUser: null,
  backendUser: null,
  isDemo: false,
  loading: true,
  loginError: null,
  logout: () => {},
  revalidate: () => {},
  enterDemoMode: () => {},
  exitDemoMode: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [backendUser, setBackendUser] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState(null);

  const applyDemoSession = () => {
    const demoUser = demoStorage.getState().user;
    setDemoActive(true);
    setBackendUser(demoUser);
    setIsDemo(true);
    setLoginError(null);
    localStorage.setItem("userAuthenticated", "true");
    localStorage.setItem("userData", JSON.stringify(demoUser));
  };

  const enterDemoMode = () => {
    applyDemoSession();
    setLoading(false);
  };

  const exitDemoMode = () => {
    setDemoActive(false);
    setIsDemo(false);
    setBackendUser(null);
    localStorage.removeItem("userAuthenticated");
    localStorage.removeItem("userData");
  };

  const handleAuthFailure = async (message) => {
    setLoginError(message);
    setBackendUser(null);
    localStorage.removeItem("userAuthenticated");
    localStorage.removeItem("userData");
    await signOut(auth);
  };

  const syncUserAndHandleFailure = async (user) => {
    try {
      const syncResult = await syncUserToBackend(user);
      if (syncResult && syncResult.user) {
        setBackendUser(syncResult.user);
        localStorage.setItem("userAuthenticated", "true");
        localStorage.setItem("userData", JSON.stringify(syncResult.user));
      } else {
        throw new Error("Sincronização falhou sem retornar dados do usuário.");
      }
    } catch (syncError) {
      handleAuthFailure(syncError.message);
    }
  };

  const validateUserInBackend = async (user) => {
    try {
      setLoginError(null);
      const result = await validateLogin(user.uid, user.email);
      if (result.success) {
        setBackendUser(result.user);
        localStorage.setItem("userAuthenticated", "true");
        localStorage.setItem("userData", JSON.stringify(result.user));
      } else {
        await syncUserAndHandleFailure(user);
      }
    } catch (error) {
      handleAuthFailure(error.message);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setLoginError(null);

      if (isDemoActive()) {
        applyDemoSession();
        setLoading(false);
        return;
      }

      if (user) {
        await validateUserInBackend(user);
      } else {
        setBackendUser(null);
        setIsDemo(false);
        localStorage.removeItem("userAuthenticated");
        localStorage.removeItem("userData");
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    backendUser,
    isDemo,
    loading,
    loginError,
    enterDemoMode,
    exitDemoMode,
    logout: async () => {
      try {
        exitDemoMode();
        await signOut(auth);
      } catch (error) {
        console.error("Erro durante o logout:", error);
      }
    },
    revalidate: async () => {
      if (isDemoActive()) return;
      if (currentUser) {
        await validateUserInBackend(currentUser);
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};