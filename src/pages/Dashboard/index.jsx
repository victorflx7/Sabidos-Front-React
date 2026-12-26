// pages/Dashboard/index.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Timer,
  Layers,
  FileText,
  CalendarDays,
  Users,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContexts.jsx";
import { PomodoroApi } from "../../services/PomodoroApi";
import { EventoApi } from "../../services/EventoApi.js";
import { demoStorage } from "../../services/demoStorage";

const DAILY_GOAL_SECONDS = 2 * 3600; // 2h como meta visual de progresso

const HUB_ITEMS = [
  {
    to: "/Pomodoro",
    label: "Pomodoro",
    icon: <Timer className="h-6 w-6" />,
    iconColor: "text-[#FF6B6B]",
    tooltip: "Gerencie seu tempo com ciclos de foco",
    angle: -90,
    ring: "hover:border-[#FF5E62] hover:shadow-[0_0_24px_-4px_rgba(255,94,98,0.55)]",
  },
  {
    to: "/Flashcard",
    label: "Flashcards",
    icon: <Layers className="h-6 w-6" />,
    iconColor: "text-[#C084FC]",
    tooltip: "Crie e revise seus flashcards",
    angle: -18,
    ring: "hover:border-[#9B5DE5] hover:shadow-[0_0_24px_-4px_rgba(155,93,229,0.55)]",
  },
  {
    to: "/Agenda",
    label: "Agenda",
    icon: <CalendarDays className="h-6 w-6" />,
    iconColor: "text-[#38BDF8]",
    tooltip: "Planeje provas e compromissos",
    angle: 54,
    ring: "hover:border-[#38BDF8] hover:shadow-[0_0_24px_-4px_rgba(56,189,248,0.55)]",
  },
  {
    to: "/Resumo",
    label: "Resumos",
    icon: <FileText className="h-6 w-6" />,
    iconColor: "text-[#FBCB4E]",
    tooltip: "Organize suas anotações e resumos",
    angle: 126,
    ring: "hover:border-[#FBCB4E] hover:shadow-[0_0_24px_-4px_rgba(251,203,78,0.55)]",
  },
  {
    to: "/SobreNos",
    label: "Sobre Nós",
    icon: <Users className="h-6 w-6" />,
    iconColor: "text-[#E2D4FF]",
    tooltip: "Conheça a equipe por trás do SabidoS²",
    angle: 198,
    ring: "hover:border-[#C084FC] hover:shadow-[0_0_24px_-4px_rgba(192,132,252,0.55)]",
  },
];

export default function Dashboard() {
  const { backendUser, currentUser, isDemo } = useAuth();
  const effectiveUid =
    currentUser?.uid ||
    backendUser?.firebaseUid ||
    backendUser?.uid ||
    (isDemo ? "demo-user" : null);

  const [pomodoroStats, setPomodoroStats] = useState({
    totalStudyTime: 0,
    totalSessions: 0,
    loading: true,
  });
  const [dashboardStats, setDashboardStats] = useState({
    totalEventos: 0,
    totalResumos: 0,
    totalFlashcards: 0,
    loading: true,
  });
  const [hoverIndex, setHoverIndex] = useState(null);

  // Buscar dados do Pomodoro (Demo local ou API)
  useEffect(() => {
    const loadPomodoroStats = async () => {
      if (!effectiveUid) {
        setPomodoroStats((prev) => ({ ...prev, loading: false }));
        return;
      }

      if (isDemo) {
        const state = demoStorage.getState();
        const sessions = state.pomodoroSessions || [];
        const totalTime = sessions.reduce(
          (acc, s) => acc + (s.TempoTrabalho || s.Duration || 0),
          0
        );
        setPomodoroStats({
          totalStudyTime: totalTime,
          totalSessions: sessions.length,
          loading: false,
        });
        return;
      }

      try {
        const totalTime = await PomodoroApi.getTotalTime(effectiveUid);
        setPomodoroStats({
          totalStudyTime: totalTime || 0,
          totalSessions: 0,
          loading: false,
        });
      } catch (error) {
        console.error("Erro ao carregar stats do Pomodoro:", error);
        setPomodoroStats((prev) => ({
          ...prev,
          loading: false,
        }));
      }
    };

    loadPomodoroStats();
  }, [effectiveUid, isDemo]);

  // Buscar contagem de eventos, resumos e flashcards (Demo local ou API)
  useEffect(() => {
    const loadEventosCount = async () => {
      if (!effectiveUid) {
        setDashboardStats((prev) => ({ ...prev, loading: false }));
        return;
      }

      if (isDemo) {
        const state = demoStorage.getState();
        setDashboardStats({
          totalEventos: (state.eventos || []).length,
          totalResumos: (state.resumos || []).length,
          totalFlashcards: (state.flashcards || []).length,
          loading: false,
        });
        return;
      }

      try {
        const response = await EventoApi.getEventosCount(effectiveUid);
        let eventosCount = 0;

        if (response && typeof response === "object") {
          if (response.data !== undefined) {
            eventosCount = response.data;
          } else if (response.count !== undefined) {
            eventosCount = response.count;
          } else {
            const numericValues = Object.values(response).filter(
              (val) => typeof val === "number"
            );
            eventosCount = numericValues.length > 0 ? numericValues[0] : 0;
          }
        } else if (typeof response === "number") {
          eventosCount = response;
        }

        setDashboardStats((prev) => ({
          ...prev,
          totalEventos: eventosCount,
          loading: false,
        }));
      } catch (error) {
        console.error("Erro ao carregar contagem de eventos:", error);
        setDashboardStats((prev) => ({
          ...prev,
          loading: false,
        }));
      }
    };

    loadEventosCount();
  }, [effectiveUid, isDemo]);

  const userName = backendUser?.name?.split(" ")[0] || "Sabido";

  const formatStudyTime = (seconds) => {
    if (!seconds || seconds === 0) return "0min";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const progressRatio = Math.min(
    1,
    (pomodoroStats.totalStudyTime || 0) / DAILY_GOAL_SECONDS
  );
  const circleRadius = 46;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const circleOffset = circleCircumference * (1 - progressRatio);

  const activeHubItem = hoverIndex !== null ? HUB_ITEMS[hoverIndex] : null;

  const statusBadge =
    pomodoroStats.totalStudyTime >= DAILY_GOAL_SECONDS
      ? {
          text: "Imparável",
          color: "text-[#FBCB4E] bg-[#FBCB4E]/15 border-[#FBCB4E]/30",
        }
      : pomodoroStats.totalStudyTime > 0
      ? {
          text: "Em ritmo",
          color: "text-[#38BDF8] bg-[#38BDF8]/15 border-[#38BDF8]/30",
        }
      : {
          text: "Pronto",
          color: "text-[#C084FC] bg-[#9B5DE5]/15 border-[#9B5DE5]/30",
        };

  return (
    <div className="relative min-h-[calc(100vh-72px)] bg-transparent text-white px-4 sm:px-6 lg:px-10 pb-10 pt-2 overflow-x-hidden">
      {/* Glows ambientes suaves */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-20 -left-24 h-[380px] w-[380px] rounded-full bg-[#9B5DE5]/14 blur-[130px] -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 -right-24 h-[420px] w-[420px] rounded-full bg-[#00B4D8]/12 blur-[130px] -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 h-[280px] w-[280px] rounded-full bg-[#FF5E62]/8 blur-[120px] -z-10"
      />

      <div className="mx-auto w-full max-w-6xl space-y-5">
        {/* SAUDAÇÃO INTEGRADA */}
        <section className="flex items-center gap-4 px-1 pt-1 pb-1">
          <img
            src="/sabidoOlhosFechados.svg"
            alt="Sabido"
            className="w-16 sm:w-20 shrink-0 transition-transform duration-300 hover:-translate-y-0.5 hover:rotate-3"
          />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Opa,{" "}
                <span className="bg-gradient-to-r from-[#FF6B6B] via-[#FF8E72] to-[#FFC857] bg-clip-text text-transparent">
                  {userName}!
                </span>
              </h2>
              {isDemo && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FBCB4E]/40 bg-[#FBCB4E]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FBCB4E]">
                  <Sparkles className="h-3 w-3" />
                  Modo demo
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-gray-400">
              {pomodoroStats.totalStudyTime > 0
                ? `Você já acumulou ${formatStudyTime(
                    pomodoroStats.totalStudyTime
                  )} de foco. Bom ritmo!`
                : "Bons estudos! Escolha uma ferramenta abaixo para começar."}
            </p>
          </div>
        </section>

        {/* BENTO PRINCIPAL */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* ESQUERDA: Hub Orbital Interativo do SabidoS² */}
          <div className="lg:col-span-7 relative rounded-3xl border border-[#7763B3]/30 bg-[#1A1A2E]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-base font-bold text-white">
                  Central SabidoS²
                </h3>
                <p className="text-xs text-gray-400">
                  Clique em uma órbita para abrir a ferramenta
                </p>
              </div>
              <span className="hidden sm:inline-flex rounded-full border border-white/10 bg-[#292535] px-3 py-1 text-[11px] font-medium text-gray-300">
                5 módulos
              </span>
            </div>

            {/* Versão Orbital (sm+) */}
            <div className="hidden sm:flex relative items-center justify-center h-[330px] w-full my-auto">
              {/* Órbita tracejada decorativa */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[256px] h-[256px] rounded-full border border-dashed border-[#7763B3]/35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[184px] h-[184px] rounded-full border border-white/[0.06]"
              />

              {/* Centro com logo outline */}
              <div className="relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#3B2868] to-[#241944] border-2 border-[#7763B3]/80 shadow-[0_0_40px_-10px_rgba(155,93,229,0.5)] text-center px-3 transition-all duration-300">
                {activeHubItem ? (
                  <>
                    <span className={`mb-1.5 ${activeHubItem.iconColor}`}>
                      {activeHubItem.icon}
                    </span>
                    <span className="text-xs font-bold text-white leading-tight">
                      {activeHubItem.label}
                    </span>
                  </>
                ) : (
                  <img
                    src="/IconesSVG/sabidosOutline.svg"
                    alt="SabidoS²"
                    className="w-16 opacity-90"
                  />
                )}
              </div>

              {/* Botões orbitais */}
              {HUB_ITEMS.map((item, index) => {
                const radius = 128;
                const rad = (item.angle * Math.PI) / 180;
                const x = Math.round(radius * Math.cos(rad));
                const y = Math.round(radius * Math.sin(rad));

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onMouseEnter={() => setHoverIndex(index)}
                    onMouseLeave={() => setHoverIndex(null)}
                    aria-label={item.label}
                    className={`group absolute z-20 flex h-16 w-16 items-center justify-center rounded-full bg-[#292535] border-2 border-[#7763B3]/55 transition-all duration-200 hover:scale-110 hover:bg-[#3B2868] ${item.iconColor} ${item.ring}`}
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                    }}
                  >
                    <span className="transition-transform duration-200 group-hover:scale-110">
                      {item.icon}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Versão compacta em grade (mobile) */}
            <div className="grid sm:hidden grid-cols-2 gap-3 my-4">
              {HUB_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 rounded-2xl border border-[#7763B3]/35 bg-[#292535] p-3.5 transition-all active:scale-[0.98]"
                >
                  <span className={item.iconColor}>{item.icon}</span>
                  <span className="text-sm font-semibold text-white">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>

            {/* Barra de status/dica abaixo da órbita */}
            <div className="flex items-center justify-center rounded-xl border border-white/[0.07] bg-[#292535]/75 px-4 py-2.5 text-center min-h-[40px]">
              <p className="inline-flex items-center gap-1.5 text-xs text-gray-300">
                {activeHubItem ? (
                  <>
                    <span className="font-semibold text-[#FBCB4E]">
                      {activeHubItem.label}:
                    </span>
                    <span>{activeHubItem.tooltip}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#FBCB4E]" />
                    <span>Passe o mouse sobre um ícone para ver o que ele faz</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* DIREITA: Foco + Estatísticas */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Card Principal — Tempo de foco com anel circular */}
            <div className="relative overflow-hidden rounded-3xl border border-[#7763B3]/35 bg-gradient-to-br from-[#292535] via-[#221D36] to-[#1A1A2E] p-6 shadow-xl flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF5E62]/15 text-[#FF6B6B]">
                    <Timer className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold text-white">
                    Tempo de Foco
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.color}`}
                >
                  {statusBadge.text}
                </span>
              </div>

              <div className="flex items-center gap-5 my-auto">
                {/* Anel SVG de progresso */}
                <div className="relative shrink-0 h-28 w-28 flex items-center justify-center">
                  <svg
                    viewBox="0 0 112 112"
                    className="h-full w-full -rotate-90"
                  >
                    <defs>
                      <linearGradient
                        id="dashFocusGrad"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#FF5E62" />
                        <stop offset="50%" stopColor="#9B5DE5" />
                        <stop offset="100%" stopColor="#00B4D8" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="56"
                      cy="56"
                      r={circleRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="9"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r={circleRadius}
                      fill="none"
                      stroke="url(#dashFocusGrad)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={circleCircumference}
                      strokeDashoffset={circleOffset}
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <span className="absolute text-sm font-bold text-white">
                    {Math.round(progressRatio * 100)}%
                  </span>
                </div>

                {/* Número principal */}
                <div className="min-w-0">
                  <p className="text-4xl sm:text-[42px] font-extrabold tracking-tight text-white leading-none">
                    {pomodoroStats.loading
                      ? "..."
                      : formatStudyTime(pomodoroStats.totalStudyTime)}
                  </p>
                  <p className="mt-2 text-xs text-gray-400">
                    {pomodoroStats.totalStudyTime > 0
                      ? "Tempo total acumulado"
                      : "Meta diária sugerida: 2h"}
                  </p>
                  {pomodoroStats.totalSessions > 0 && (
                    <p className="mt-1 text-xs font-medium text-[#FBCB4E]">
                      {pomodoroStats.totalSessions}{" "}
                      {pomodoroStats.totalSessions === 1 ? "sessão" : "sessões"}{" "}
                      registrada{pomodoroStats.totalSessions === 1 ? "" : "s"}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs">
                <span className="text-gray-400">Progresso da meta de 2h</span>
                <Link
                  to="/Pomodoro"
                  className="inline-flex items-center gap-1 font-semibold text-[#FBCB4E] hover:text-yellow-300 transition-colors"
                >
                  <span>Abrir timer</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Cards Secundários — Notas, Cards e Eventos */}
            <div className="grid grid-cols-3 gap-3.5">
              {[
                {
                  to: "/Resumo",
                  label: "Notas",
                  value: dashboardStats.loading
                    ? "..."
                    : dashboardStats.totalResumos,
                  icon: <FileText className="h-5 w-5 text-[#FBCB4E]" />,
                  borderHover: "hover:border-[#FBCB4E]/60",
                  tint: "bg-[#FBCB4E]/15",
                },
                {
                  to: "/Flashcard",
                  label: "Cards",
                  value: dashboardStats.loading
                    ? "..."
                    : dashboardStats.totalFlashcards,
                  icon: <Layers className="h-5 w-5 text-[#C084FC]" />,
                  borderHover: "hover:border-[#9B5DE5]/60",
                  tint: "bg-[#9B5DE5]/20",
                },
                {
                  to: "/Agenda",
                  label: "Eventos",
                  value: dashboardStats.loading
                    ? "..."
                    : dashboardStats.totalEventos,
                  icon: <CalendarDays className="h-5 w-5 text-[#38BDF8]" />,
                  borderHover: "hover:border-[#38BDF8]/60",
                  tint: "bg-[#38BDF8]/15",
                },
              ].map((stat) => (
                <Link
                  key={stat.label}
                  to={stat.to}
                  className={`group rounded-2xl border border-white/10 bg-[#292535]/90 p-4 flex flex-col items-center text-center shadow-md transition-all duration-200 hover:-translate-y-1 ${stat.borderHover}`}
                >
                  <div
                    className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl ${stat.tint} transition-transform duration-200 group-hover:scale-110`}
                  >
                    {stat.icon}
                  </div>
                  <p className="text-2xl font-extrabold text-white leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-gray-400 group-hover:text-gray-200 transition-colors">
                    {stat.label}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ATALHOS RÁPIDOS — Rodapé de ferramentas */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              to: "/Pomodoro",
              title: "Pomodoro",
              desc: "Foque em blocos cronometrados",
              icon: <Timer className="h-5 w-5" />,
              accent: "text-[#FF6B6B]",
              bg: "bg-[#FF5E62]/15",
              borderHover: "hover:border-[#FF5E62]/50",
            },
            {
              to: "/Flashcard",
              title: "Flashcards",
              desc: "Revise com perguntas e respostas",
              icon: <Layers className="h-5 w-5" />,
              accent: "text-[#C084FC]",
              bg: "bg-[#9B5DE5]/15",
              borderHover: "hover:border-[#9B5DE5]/50",
            },
            {
              to: "/Resumo",
              title: "Resumos",
              desc: "Guarde suas anotações chave",
              icon: <FileText className="h-5 w-5" />,
              accent: "text-[#FBCB4E]",
              bg: "bg-[#FBCB4E]/15",
              borderHover: "hover:border-[#FBCB4E]/50",
            },
            {
              to: "/Agenda",
              title: "Agenda",
              desc: "Organize provas e entregas",
              icon: <CalendarDays className="h-5 w-5" />,
              accent: "text-[#38BDF8]",
              bg: "bg-[#38BDF8]/15",
              borderHover: "hover:border-[#38BDF8]/50",
            },
          ].map(({ to, title, desc, icon, accent, bg, borderHover }) => (
            <Link
              key={to}
              to={to}
              className={`group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#1A1A2E]/85 p-4 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#242038] ${borderHover}`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg} ${accent}`}
              >
                {icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">
                  {title}
                </p>
                <p className="text-xs text-gray-400 truncate">{desc}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-gray-500 transition-all group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>
          ))}
        </section>

        {/* Link discreto para Sobre Nós */}
        <div className="flex justify-center pt-1">
          <Link
            to="/SobreNos"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#FBCB4E] transition-colors"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Conheça a equipe do SabidoS²</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
