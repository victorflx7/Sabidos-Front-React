// src/services/Api.js
import { demoStorage, isDemoActive } from "./demoStorage";

const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5169/api";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export const validateLogin = async (firebaseUid, email) => {
  if (isDemoActive()) {
    const demoUser = demoStorage.getState().user;
    return {
      success: true,
      user: { ...demoUser, email: email || demoUser.email, firebaseUid },
    };
  }

  const res = await fetch(`${API_BASE_URL}/user/validate-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ FirebaseUid: firebaseUid, Email: email }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Erro na validação: ${res.status} - ${errorText}`);
  }

  return res.json();
};

export const syncUserToBackend = async (user, name = null) => {
  if (isDemoActive()) {
    const demoUser = demoStorage.getState().user;
    return {
      success: true,
      user: {
        ...demoUser,
        name: name || user?.displayName || demoUser.name,
        email: user?.email || demoUser.email,
      },
    };
  }

  const syncDto = {
    FirebaseUid: user.uid,
    Email: user.email,
    Name: name || user.displayName,
  };

  const res = await fetch(`${API_BASE_URL}/user/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(syncDto),
  });

  if (!res.ok) {
    throw new Error(`Erro na sincronização: ${res.status}`);
  }

  return res.json();
};

export async function fetchResumos(realFetcher) {
  if (isDemoActive()) return demoStorage.getState().resumos;
  return realFetcher();
}

export async function fetchFlashcards(realFetcher) {
  if (isDemoActive()) return demoStorage.getState().flashcards;
  return realFetcher();
}

export async function fetchEventos(realFetcher) {
  if (isDemoActive()) return demoStorage.getState().eventos;
  return realFetcher();
}