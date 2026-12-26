import { Link, useLocation } from "react-router-dom";
import BrandLogo from "../BrandLogo/BrandLogo";
import IconProfile from "./IconProfile/IconProfile";
import SlideBar from "./SlideBar/SlideBar";
import SwitchModo from "./SwitchModo/SwitchModo";

const ROUTE_TITLES = {
  "/dashboard": "Dashboard",
  "/resumo": "Resumos",
  "/agenda": "Agenda",
  "/pomodoro": "Pomodoro",
  "/flashcard": "Flashcards",
  "/perfil": "Perfil",
  "/sobrenos": "Sobre Nós",
};

function Header() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  // Rotas onde o Header NÃO deve aparecer
  const hiddenRoutes = ["/", "/login", "/cadastro"];
  if (hiddenRoutes.includes(path)) {
    return null;
  }

  const pageTitle = ROUTE_TITLES[path] || "Dashboard";

  return (
    <header className="relative z-40 w-full h-[72px] bg-transparent">
      <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Esquerda: Menu lateral + BrandLogo */}
        <div className="flex items-center gap-3 shrink-0">
          <SlideBar />

          <Link to="/dashboard" className="shrink-0">
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Centro: Título da página atual */}
        <h1 className="hidden sm:block text-base sm:text-lg font-semibold tracking-tight text-white/90 select-none">
          {pageTitle}
        </h1>

        {/* Direita: Tema + Perfil */}
        <div className="flex items-center gap-3 shrink-0">
          <SwitchModo />
          <IconProfile />
        </div>
      </div>
    </header>
  );
}

export default Header;
