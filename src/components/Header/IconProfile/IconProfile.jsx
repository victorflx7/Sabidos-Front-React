import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Settings, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "../../../context/AuthContexts.jsx";
import ConfirmLogoutModal from "../../ConfirmLogoutModal/ConfirmLogoutModal";

function IconProfile() {
  const { logout, backendUser, currentUser, isDemo } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConfirmLogout = async () => {
    setLogoutModalOpen(false);
    await logout();
  };

  const displayName =
    backendUser?.name || currentUser?.displayName || "Estudante Sabido";
  const displayEmail =
    backendUser?.email || currentUser?.email || "Conta local";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <>
      <div ref={menuRef} className="relative">
        {/* Botão de perfil com anel gradiente sutil */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Abrir menu do perfil"
          aria-expanded={isOpen}
          className="group relative flex h-10 w-10 items-center justify-center rounded-full p-[1.5px] bg-gradient-to-br from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[#1A162C] text-xs font-bold text-white tracking-wide">
            {initials || (
              <img
                src="/IconesSVG/sabidosOutline.svg"
                alt="Perfil"
                className="w-5 h-5"
              />
            )}
          </span>
        </button>

        {/* Pop-up moderno do perfil */}
        <div
          className={`absolute top-full right-0 mt-2.5 w-64 rounded-2xl border border-[#7763B3]/35 bg-[#1A162C]/95 p-3 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl z-50 transition-all duration-200 origin-top-right ${
            isOpen
              ? "opacity-100 scale-100 translate-y-0 visible"
              : "opacity-0 scale-95 -translate-y-1 invisible pointer-events-none"
          }`}
        >
          {/* Info do usuário */}
          <div className="flex items-center gap-3 rounded-xl bg-[#292535]/70 border border-white/[0.06] p-3 mb-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3B2868] to-[#241944] border border-[#7763B3]/50 text-sm font-bold text-white">
              {initials || (
                <img
                  src="/IconesSVG/sabidosOutline.svg"
                  alt="Perfil"
                  className="w-6 h-6"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {displayName}
              </p>
              <p className="text-xs text-gray-400 truncate">{displayEmail}</p>
              {isDemo && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#FBCB4E]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FBCB4E]">
                  <Sparkles className="h-2.5 w-2.5" />
                  Modo demo
                </span>
              )}
            </div>
          </div>

          {/* Ações */}
          <div className="flex flex-col gap-1">
            <Link
              to="/Perfil"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-200 hover:bg-white/[0.07] hover:text-white transition-colors"
            >
              <Settings className="h-4 w-4 text-[#FBCB4E]" />
              <span>Gerenciar conta</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setLogoutModalOpen(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-300 hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair da conta</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}

export default IconProfile;
