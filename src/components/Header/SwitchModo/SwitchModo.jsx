import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../../context/ThemeContext";

function SwitchModo() {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={!isDarkMode}
      aria-label={isDarkMode ? "Ativar modo claro" : "Ativar modo escuro"}
      title={isDarkMode ? "Mudar para modo claro" : "Mudar para modo escuro"}
      className={`relative inline-flex h-9 w-[66px] shrink-0 items-center rounded-full border p-1 transition-all duration-300 cursor-pointer ${
        isDarkMode
          ? "border-[#7763B3]/45 bg-[#1A162C] hover:border-[#9B5DE5]"
          : "border-[#D8D0EC] bg-white shadow-sm hover:border-[#9B5DE5]/60"
      }`}
    >
      {/* Ícones de fundo */}
      <span className="flex w-full items-center justify-between px-1 pointer-events-none">
        <Moon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isDarkMode ? "text-[#C084FC] opacity-90" : "text-gray-400 opacity-50"
          }`}
        />
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            !isDarkMode ? "text-[#F59E0B] opacity-95" : "text-gray-500 opacity-45"
          }`}
        />
      </span>

      {/* Bolinha deslizante */}
      <span
        className={`absolute left-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-all duration-300 ease-out ${
          isDarkMode
            ? "translate-x-0 bg-gradient-to-br from-[#3B2868] to-[#7763B3] text-[#FBCB4E]"
            : "translate-x-[30px] bg-gradient-to-br from-[#FF8E72] to-[#FFC857] text-white"
        }`}
      >
        {isDarkMode ? (
          <Moon className="h-3.5 w-3.5" />
        ) : (
          <Sun className="h-3.5 w-3.5" />
        )}
      </span>
    </button>
  );
}

export default SwitchModo;
