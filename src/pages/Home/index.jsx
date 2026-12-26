import React from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  MapPin,
  RefreshCw,
  PenLine,
  ArrowRight,
} from "lucide-react";
import BrandLogo from "../../components/BrandLogo/BrandLogo";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0A0819] text-white relative overflow-hidden flex flex-col font-sans">
      {/* Glows de fundo (sutil, igual ao mockup) */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-[#3B2868]/25 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/4 right-[-8%] h-[520px] w-[520px] rounded-full bg-[#9B5DE5]/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 h-[360px] w-[360px] rounded-full bg-[#FF5E62]/15 blur-[110px]" />

      {/* NAVBAR */}
      <header className="relative z-20 w-full bg-transparent">
        <div className="flex h-[72px] w-full items-center justify-between px-6 lg:px-10">
          {/* Logo + texto alinhados à esquerda */}
          <Link to="/" className="shrink-0">
            <BrandLogo size="lg" />
          </Link>

          {/* Ações à direita */}
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-full border border-white/20 bg-white/[0.03] px-5 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-all"
            >
              Entrar
            </Link>

            {/* Começar Grátis com fundo sólido visível + borda gradiente */}
            <Link
              to="/cadastro"
              className="hidden sm:inline-flex rounded-full p-[2px] bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B8F4] transition-all hover:brightness-110"
            >
              <span className="rounded-full bg-[#241D42] hover:bg-[#2F2656] px-5 py-2 text-sm font-semibold text-white transition-colors">
                Começar Grátis
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row items-center justify-center gap-20 lg:gap-28 px-6 py-14 lg:py-20">
        {/* COLUNA ESQUERDA */}
        <div className="w-full max-w-xl text-center space-y-7">
          <h1 className="relative inline-block text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.12] tracking-tight">
  {/* Detalhe de 3 linhas (burst) espaçadas e sincronizadas em um eixo radial */}
  <svg
    aria-hidden="true"
    viewBox="0 0 60 60"
    fill="none"
    className="pointer-events-none absolute -top-7 -left-8 sm:-top-9 sm:-left-10 h-11 w-11 sm:h-14 sm:w-14 translate-y-3 -translate-x-2"
  >
    {/* Cima (-90°) */}
    <path
      d="M50 28 L50 10"
      stroke="#FF6B6B"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Diagonal (-135°, levemente maior para equilibrar o arco) */}
    <path
      d="M34.4 34.4 L18.9 18.9"
      stroke="#FBCB4E"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Esquerda (-180°) */}
    <path
      d="M28 50 L10 50"
      stroke="#38BDF8"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </svg>

  Organize seus estudos
  <br />
  de forma{" "}
  <span className="bg-gradient-to-r from-[#FF6B6B] via-[#FF8E72] to-[#FFC857] bg-clip-text text-transparent">
    fácil.
  </span>
</h1>
          <p className="text-base sm:text-lg text-gray-300/90 leading-relaxed max-w-lg mx-auto text-center">
            Uma plataforma inteligente para gerenciar seu tempo, flashcards,
            resumos e aumentar seu rendimento com o <br />
            método Pomodoro.
          </p>

          {/* Botão CTA Principal */}
          <div className="flex flex-col items-center gap-5 pt-2">
            <div className="relative w-full max-w-md group">
              <div className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B8F4] opacity-45 blur-md group-hover:opacity-70 transition-opacity" />

              <div className="relative rounded-full p-[2px] bg-gradient-to-r from-[#FF5E62] via-[#A855F7] to-[#00B8F4]">
                <Link
                  to="/login"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8] py-4 px-8 text-lg font-bold text-white shadow-lg transition-transform duration-200 group-hover:scale-[1.01] active:scale-[0.99]"
                >
                  <span className="font-semibold">Começar</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>

            <p className="text-sm text-gray-400">
              Já possui uma conta?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#FBCB4E] hover:text-yellow-300 underline-offset-4 hover:underline transition-colors"
              >
                Entrar
              </Link>
            </p>
          </div>
        </div>

        {/* COLUNA DIREITA (Preview no meio-termo ideal) */}
        <div className="relative w-full max-w-lg lg:max-w-[505px] flex flex-col items-center">
          {/* Órbita decorativa SVG */}
          <svg
            className="pointer-events-none hidden sm:block absolute -top-10 -right-12 h-44 w-44 opacity-45"
            viewBox="0 0 200 200"
            fill="none"
          >
            <ellipse
              cx="100"
              cy="100"
              rx="85"
              ry="32"
              transform="rotate(-28 100 100)"
              stroke="url(#orbitGrad1)"
              strokeWidth="1.5"
            />
            <ellipse
              cx="100"
              cy="100"
              rx="75"
              ry="28"
              transform="rotate(35 100 100)"
              stroke="url(#orbitGrad2)"
              strokeWidth="1.5"
            />
            <defs>
              <linearGradient id="orbitGrad1" x1="0" y1="0" x2="200" y2="200">
                <stop stopColor="#FF5E62" />
                <stop offset="1" stopColor="#00B4D8" />
              </linearGradient>
              <linearGradient id="orbitGrad2" x1="200" y1="0" x2="0" y2="200">
                <stop stopColor="#C084FC" />
                <stop offset="1" stopColor="#FF5E62" />
              </linearGradient>
            </defs>
          </svg>

          <span className="pointer-events-none absolute -top-5 left-1/3 text-[#A855F7] text-2xl animate-pulse">
            ✦
          </span>
          <span className="pointer-events-none absolute bottom-16 -left-6 text-[#FBCB4E] text-2xl">
            ✦
          </span>

          {/* Container principal no meio-termo (#292535) */}
          <div className="relative w-full rounded-2xl border border-[#7763B3]/35 bg-[#292535]/90 p-4 sm:p-5 shadow-2xl backdrop-blur-xl space-y-3.5">
            {/* LINHA SUPERIOR: POMODORO + AGENDA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* MINI CARD POMODORO */}
              <div className="rounded-xl bg-[#1A1A2E] border border-[#7763B3]/30 p-3.5 flex flex-col items-center justify-center">
                <div className="w-full flex items-center justify-between text-xs font-semibold text-[#FBCB4E] mb-1.5">
                  <span>Pomodoro</span>
                  <span className="text-gray-400 font-normal">Ciclo 1/3</span>
                </div>

                <svg width="126" height="126" viewBox="0 0 130 130">
                  <g transform="translate(65, 65)">
                    <circle cx="0" cy="0" r="45" fill="#C52333" />
                    <circle
                      cx="0"
                      cy="0"
                      r="55"
                      fill="none"
                      stroke="#ECB5B9"
                      strokeWidth="7"
                      strokeDasharray="345.6"
                      strokeDashoffset="-86"
                      strokeLinecap="round"
                      transform="rotate(-90)"
                    />
                    <text
                      className="fill-white font-bold text-[18px]"
                      y="2"
                      textAnchor="middle"
                    >
                      25:00
                    </text>
                    <text
                      className="fill-white/75 font-medium text-[9px] tracking-[0.18em]"
                      y="19"
                      textAnchor="middle"
                    >
                      FOCO
                    </text>
                  </g>
                </svg>
              </div>

              {/* MINI CARD AGENDA */}
              <div className="rounded-xl bg-[#1A1A2E] border border-white/10 p-3.5 flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between pb-1 border-b border-[#FBCB4E]/60">
                  <span className="text-xs font-semibold text-[#FBCB4E]">
                    Meus Eventos
                  </span>
                  <span className="text-[10px] text-gray-400">2 evento(s)</span>
                </div>

                <div className="space-y-2">
                  <div className="rounded-lg bg-[#292535] border-l-4 border-[#FBCB4E] px-2.5 py-2">
                    <span className="block text-[10px] font-medium text-[#FBCB4E]">
                      26/12/2026, 14:30
                    </span>
                    <p className="text-xs font-bold text-white truncate">
                      Revisão de Cálculo
                    </p>
                    <div className="mt-1 space-y-1">
                      <p className="flex items-center gap-1.5 text-[10px] text-blue-200 bg-blue-500/20 px-2 py-0.5 rounded truncate">
                        <FileText className="h-3 w-3 shrink-0" />
                        <span className="truncate">Cap. 4 e exercícios</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-[10px] text-emerald-200 bg-green-500/20 px-2 py-0.5 rounded truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">Biblioteca</span>
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#292535] border-l-4 border-[#FBCB4E] px-2.5 py-2">
                    <span className="block text-[10px] font-medium text-[#FBCB4E]">
                      28/12/2026, 19:00
                    </span>
                    <p className="text-xs font-bold text-white truncate">
                      Simulado Geral
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* LINHA INFERIOR: FLASHCARDS */}
            <div className="rounded-xl bg-[#1A1A2E] border border-white/10 p-3.5">
              <div className="flex items-center justify-between pb-1 mb-2.5 border-b border-[#FBCB4E]/60">
                <span className="text-xs font-semibold text-[#FBCB4E]">
                  Meus Flashcards
                </span>
                <span className="text-[10px] text-gray-400">2 card(s)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#292535] border-l-4 border-[#FBCB4E] p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-1.5">
                    <p className="text-xs font-semibold text-[#FBCB4E] leading-snug">
                      Fórmula de Bhaskara
                    </p>
                    <span className="shrink-0 text-[10px] text-gray-300 bg-white/10 px-1.5 py-0.5 rounded">
                      25/12
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-300 line-clamp-2">
                    Qual a fórmula para encontrar as raízes de uma equação do 2º
                    grau?
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-400">
                    <RefreshCw className="h-3 w-3" />
                    Verso
                  </span>
                </div>

                <div className="rounded-xl bg-[#292535] border-l-4 border-[#FBCB4E] p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-1.5">
                    <p className="text-xs font-semibold text-[#FBCB4E] leading-snug">
                      Repetição espaçada
                    </p>
                    <span className="shrink-0 text-[10px] text-gray-300 bg-white/10 px-1.5 py-0.5 rounded">
                      26/12
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-300 line-clamp-2">
                    O que é repetição espaçada e por que ela melhora a retenção?
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-400">
                    <RefreshCw className="h-3 w-3" />
                    Verso
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Legenda abaixo do card */}
          <div className="mt-5 flex items-center gap-3 text-left max-w-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#FBCB4E]">
              <PenLine className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Vários métodos de estudo em um só lugar
              </p>
              <p className="text-xs text-gray-400">
                Pomodoro • Flashcards • Agenda • Resumos
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
