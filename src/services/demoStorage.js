// src/services/demoStorage.js
const STORAGE_KEY = "sabidos_demo_state_v1";
export const DEMO_FLAG_KEY = "sabidos_demo_active";

export const isDemoActive = () => {
  if (typeof window === "undefined") return false;
  return (
    import.meta.env.VITE_DEMO_MODE === "true" ||
    window.localStorage.getItem(DEMO_FLAG_KEY) === "true"
  );
};

export const setDemoActive = (active) => {
  if (typeof window === "undefined") return;
  if (active) {
    window.localStorage.setItem(DEMO_FLAG_KEY, "true");
  } else {
    window.localStorage.removeItem(DEMO_FLAG_KEY);
  }
};

const DEFAULT_DEMO_DATA = {
  user: {
    id: "demo-user",
    uid: "demo-user",
    firebaseUid: "demo-user",
    name: "Usuário Demo",
    email: "teste@gmail.com",
    isDemo: true,
  },
  resumos: [
    {
      id: "res-1",
      titulo: "Estrutura de Dados — Árvores Binárias",
      materia: "Computação",
      conteudo: "Percursos pré-ordem, em-ordem e pós-ordem; balanceamento AVL.",
      atualizadoEm: "Hoje",
    },
  ],
  flashcards: [
    {
      id: "fc-1",
      frente: "O que é repetição espaçada?",
      verso: "Técnica que aumenta o intervalo de revisão conforme o domínio.",
    },
  ],
  eventos: [
    {
      id: "ev-1",
      horario: "14:00",
      titulo: "Revisão de Cálculo II",
      tag: "Estudo",
    },
    {
      id: "ev-2",
      horario: "20:00",
      titulo: "Simulado semanal",
      tag: "Prova",
    },
  ],
  pomodoroSessions: [],
};

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_DEMO_DATA));
}

function readState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = cloneDefault();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return { ...cloneDefault(), ...JSON.parse(raw) };
  } catch {
    return cloneDefault();
  }
}

function writeState(state) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export const demoStorage = {
  getState: readState,
  reset() {
    const fresh = cloneDefault();
    writeState(fresh);
    return fresh;
  },
  addResumo(resumo) {
    const state = readState();
    const novo = {
      ...resumo,
      id: resumo.id || `res-${Date.now()}`,
      atualizadoEm: "Agora",
    };
    state.resumos.unshift(novo);
    writeState(state);
    return novo;
  },
  updateResumo(id, patch) {
    const state = readState();
    state.resumos = state.resumos.map((item) =>
      item.id === id ? { ...item, ...patch, atualizadoEm: "Agora" } : item
    );
    writeState(state);
    return state.resumos;
  },
  deleteResumo(id) {
    const state = readState();
    state.resumos = state.resumos.filter((item) => item.id !== id);
    writeState(state);
    return state.resumos;
  },
  addFlashcard(card) {
    const state = readState();
    const novo = { ...card, id: card.id || `fc-${Date.now()}` };
    state.flashcards.unshift(novo);
    writeState(state);
    return novo;
  },
  deleteFlashcard(id) {
    const state = readState();
    state.flashcards = state.flashcards.filter((item) => item.id !== id);
    writeState(state);
    return state.flashcards;
  },
  addEvento(evento) {
    const state = readState();
    const novo = { ...evento, id: evento.id || `ev-${Date.now()}` };
    state.eventos.push(novo);
    writeState(state);
    return novo;
  },
  deleteEvento(id) {
    const state = readState();
    state.eventos = state.eventos.filter((item) => item.id !== id);
    writeState(state);
    return state.eventos;
  },
  addPomodoroSession(session) {
    const state = readState();
    const novo = {
      ...session,
      id: session.id || `pom-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    state.pomodoroSessions.unshift(novo);
    writeState(state);
    return novo;
  },
};