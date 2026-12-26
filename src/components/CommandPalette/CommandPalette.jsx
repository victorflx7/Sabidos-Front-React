import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  LayoutDashboard,
  Timer,
  Layers,
  FileText,
  CalendarDays,
  User,
  Users,
  Sun,
  Moon,
  LogOut,
  CornerDownLeft,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContexts";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const { backendUser, logout } = useAuth();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("sabidos:open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("sabidos:open-command-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const actions = [
    ...(backendUser
      ? [
          {
            id: "dashboard",
            label: "Ir para Dashboard",
            group: "Navegação",
            icon: <LayoutDashboard className="h-4 w-4 text-[#FBCB4E]" />,
            run: () => navigate("/dashboard"),
          },
          {
            id: "agenda",
            label: "Ir para Agenda",
            group: "Navegação",
            icon: <CalendarDays className="h-4 w-4 text-[#38BDF8]" />,
            run: () => navigate("/Agenda"),
          },
          {
            id: "resumos",
            label: "Ir para Resumos",
            group: "Navegação",
            icon: <FileText className="h-4 w-4 text-[#FF8E72]" />,
            run: () => navigate("/Resumo"),
          },
          {
            id: "flashcards",
            label: "Ir para Flashcards",
            group: "Navegação",
            icon: <Layers className="h-4 w-4 text-[#C084FC]" />,
            run: () => navigate("/Flashcard"),
          },
          {
            id: "perfil",
            label: "Ir para Perfil",
            group: "Navegação",
            icon: <User className="h-4 w-4 text-[#FBCB4E]" />,
            run: () => navigate("/Perfil"),
          },
        ]
      : []),
    {
      id: "pomodoro",
      label: "Abrir Pomodoro",
      group: "Ferramentas",
      icon: <Timer className="h-4 w-4 text-[#FF6B6B]" />,
      run: () => navigate("/Pomodoro"),
    },
    {
      id: "sobrenos",
      label: "Sobre Nós",
      group: "Geral",
      icon: <Users className="h-4 w-4 text-[#C084FC]" />,
      run: () => navigate("/sobrenos"),
    },
    {
      id: "theme",
      label: isDarkMode ? "Ativar Modo Claro" : "Ativar Modo Escuro",
      group: "Preferências",
      icon: isDarkMode ? (
        <Sun className="h-4 w-4 text-[#FBCB4E]" />
      ) : (
        <Moon className="h-4 w-4 text-[#9B5DE5]" />
      ),
      run: () => toggleTheme(),
    },
    ...(backendUser
      ? [
          {
            id: "logout",
            label: "Sair da conta",
            group: "Conta",
            icon: <LogOut className="h-4 w-4 text-red-400" />,
            run: () => logout(),
          },
        ]
      : []),
  ];

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? actions.filter(
        (a) =>
          a.label.toLowerCase().includes(normalized) ||
          a.group.toLowerCase().includes(normalized)
      )
    : actions;

  const handleSelect = (action) => {
    setOpen(false);
    action.run();
  };

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 pt-[14vh]"
      onMouseDown={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#7763B3]/40 bg-[#1A162C]/95 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <Search className="h-4 w-4 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered.length > 0) {
                handleSelect(filtered[0]);
              }
            }}
            placeholder="Ir para uma tela ou executar ação..."
            className="w-full bg-transparent text-sm text-white placeholder:text-gray-500 outline-none"
          />
          <kbd className="rounded-md border border-white/15 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-gray-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto scrollbar-custom p-2">
          {filtered.length > 0 ? (
            filtered.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => handleSelect(action)}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-gray-200 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  {action.icon}
                  <span className="font-medium">{action.label}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-500">
                  {action.group}
                  <CornerDownLeft className="h-3 w-3" />
                </span>
              </button>
            ))
          ) : (
            <p className="py-6 text-center text-xs text-gray-400">
              Nenhuma ação encontrada para “{query}”.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
