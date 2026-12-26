import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  LayoutDashboard,
  CalendarDays,
  FileText,
  Timer,
  Layers,
  Users,
} from "lucide-react";

const MENU_ITEMS = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    accent: "text-[#FBCB4E]",
    activeBg: "bg-[#FBCB4E]/12 border-[#FBCB4E]/35 text-white",
  },
  {
    to: "/Agenda",
    label: "Agenda",
    icon: <CalendarDays className="h-4 w-4" />,
    accent: "text-[#38BDF8]",
    activeBg: "bg-[#38BDF8]/12 border-[#38BDF8]/35 text-white",
  },
  {
    to: "/Resumo",
    label: "Resumos",
    icon: <FileText className="h-4 w-4" />,
    accent: "text-[#FF8E72]",
    activeBg: "bg-[#FF5E62]/12 border-[#FF5E62]/35 text-white",
  },
  {
    to: "/Pomodoro",
    label: "Pomodoro",
    icon: <Timer className="h-4 w-4" />,
    accent: "text-[#FF6B6B]",
    activeBg: "bg-[#FF5E62]/12 border-[#FF5E62]/35 text-white",
  },
  {
    to: "/Flashcard",
    label: "Flashcards",
    icon: <Layers className="h-4 w-4" />,
    accent: "text-[#C084FC]",
    activeBg: "bg-[#9B5DE5]/15 border-[#9B5DE5]/40 text-white",
  },
];

function SlideBar() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const currentPath = location.pathname.toLowerCase();

  // Fechar o dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block">
      {/* Botão de abrir/fechar menu */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={isOpen}
        className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer ${
          isOpen
            ? "border-[#7763B3]/60 bg-[#3B2868]/80 text-white"
            : "border-white/10 bg-[#1A162C]/80 text-gray-300 hover:border-[#7763B3]/40 hover:bg-[#292535] hover:text-white"
        }`}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Menu lateral dropdown moderno */}
      <nav
        aria-label="Menu principal"
        className={`absolute left-0 top-full mt-2.5 w-60 rounded-2xl border border-[#7763B3]/35 bg-[#1A162C]/95 p-3 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl z-50 transition-all duration-200 origin-top-left ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 visible"
            : "opacity-0 scale-95 -translate-y-1 invisible pointer-events-none"
        }`}
      >
        {/* Cabeçalho interno com logo outline */}
        <div className="flex items-center gap-2.5 px-2.5 pb-3 mb-2 border-b border-white/[0.08]">
          <img
            src="/IconesSVG/sabidosOutline.svg"
            alt="SabidoS²"
            className="h-6 w-auto opacity-90"
          />
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
            Navegação
          </span>
        </div>

        {/* Links principais */}
        <div className="flex flex-col gap-1">
          {MENU_ITEMS.map((item) => {
            const isActive = currentPath === item.to.toLowerCase();
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? item.activeBg
                    : "border-transparent text-gray-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className={item.accent}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Rodapé */}
        <div className="mt-2 pt-2 border-t border-white/[0.08]">
          <Link
            to="/sobrenos"
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
              currentPath === "/sobrenos"
                ? "bg-[#9B5DE5]/15 border-[#9B5DE5]/40 text-white"
                : "border-transparent text-gray-300 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            <Users className="h-4 w-4 text-[#C084FC]" />
            <span>Sobre nós</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}

export default SlideBar;
