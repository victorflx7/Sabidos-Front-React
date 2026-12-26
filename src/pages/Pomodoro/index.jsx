import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  Square,
  Minus,
  Plus,
  Flame,
  Coffee,
  Moon,
  Check,
  Code2,
  FlaskConical,
  Zap,
  RotateCcw,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContexts";
import { useToast } from "../../context/ToastContext";
import { PomodoroApi } from "../../services/PomodoroApi";
import { demoStorage } from "../../services/demoStorage";

const ProgressoCircular = () => {
  const { currentUser, backendUser, isDemo } = useAuth();
  const toast = useToast();
  const [modoImersivo, setModoImersivo] = useState(false);
  const effectiveUid =
    currentUser?.uid ||
    backendUser?.firebaseUid ||
    backendUser?.uid ||
    (isDemo ? "demo-user" : null);

  const [tempo, setTempo] = useState(0);
  const [tempoMaximo, setTempoMaximo] = useState(0);
  const [ativo, setAtivo] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [entrada, setEntrada] = useState(25);
  const [modoDescanso, setModoDescanso] = useState(false);

  const [ciclos, setCiclos] = useState(3);
  const [cicloAtual, setCicloAtual] = useState(0);
  const [tempoDescansoCurto, setTempoDescansoCurto] = useState(5);
  const [tempoDescansoLongo, setTempoDescansoLongo] = useState(15);

  const [temposTrabalho, setTemposTrabalho] = useState([]);
  const [temposDescanso, setTemposDescanso] = useState([]);

  const [modoDesenvolvedor, setModoDesenvolvedor] = useState(false);

  const audioFoco = useRef(null);
  const audioDescanso = useRef(null);
  const audioLongo = useRef(null);
  const audioFim = useRef(null);

  useEffect(() => {
    let intervalo = null;

    if (ativo && !pausado && tempo > 0) {
      intervalo = setInterval(() => {
        setTempo((t) => t - 1);
      }, 1000);
    } else if (tempo === 0 && ativo && !pausado) {
      if (!modoDescanso) {
        const novosTemposTrabalho = [...temposTrabalho, tempoMaximo];
        setTemposTrabalho(novosTemposTrabalho);
        iniciarDescanso();
      } else {
        const novosTemposDescanso = [...temposDescanso, tempoMaximo];
        setTemposDescanso(novosTemposDescanso);

        if (cicloAtual < ciclos - 1) {
          iniciarFoco();
          setCicloAtual(cicloAtual + 1);
        } else {
          const eDescansoLongo = tempoMaximo === (tempoDescansoLongo || 0) * 60;

          if (!eDescansoLongo) {
            iniciarDescansoLongo();
          } else {
            audioFim.current?.play();
            salvarDadosPomodoro();
            resetar();
          }
        }
      }
    }

    return () => clearInterval(intervalo);
  }, [
    ativo,
    pausado,
    tempo,
    cicloAtual,
    ciclos,
    modoDescanso,
    tempoMaximo,
    temposTrabalho,
    temposDescanso,
    tempoDescansoLongo,
  ]);

  const criarSessaoTeste = async () => {
    if (!effectiveUid) {
      console.error("Usuário não autenticado");
      return;
    }

    try {
      const tempoTrabalhoTeste = (entrada || 25) * 60;
      const tempoDescansoTeste = (tempoDescansoCurto || 5) * 60;
      const tempoDescansoLongoTeste = (tempoDescansoLongo || 15) * 60;

      const duracaoTotal =
        tempoTrabalhoTeste * ciclos +
        tempoDescansoTeste * Math.max(0, ciclos - 1) +
        tempoDescansoLongoTeste;

      const pomodoroData = {
        Ciclos: ciclos,
        Duration: duracaoTotal,
        TempoTrabalho: tempoTrabalhoTeste,
        TempoDescanso: tempoDescansoTeste,
      };

      if (isDemo) {
        demoStorage.addPomodoroSession(pomodoroData);
        setTemposTrabalho(Array(ciclos).fill(tempoTrabalhoTeste));
        setTemposDescanso(
          Array(Math.max(0, ciclos - 1)).fill(tempoDescansoTeste)
        );
        toast.success(
          `Sessão de teste salva localmente (${ciclos} ciclos • ${Math.round(
            duracaoTotal / 60
          )} min)`
        );
        return;
      }

      const result = await PomodoroApi.createPomodoro(
        pomodoroData,
        effectiveUid
      );

      if (result.success) {
        setTemposTrabalho(Array(ciclos).fill(tempoTrabalhoTeste));
        setTemposDescanso(
          Array(Math.max(0, ciclos - 1)).fill(tempoDescansoTeste)
        );
        toast.success(
          `Sessão de teste criada (${ciclos} ciclos • ${Math.round(
            duracaoTotal / 60
          )} min)`
        );
      } else {
        toast.error("Erro ao criar sessão de teste.");
      }
    } catch (error) {
      console.error("Erro ao criar sessão de teste:", error);
      toast.error("Erro ao criar sessão de teste.");
    }
  };

  const testeRapido = async () => {
    if (!effectiveUid) {
      console.error("Usuário não autenticado");
      return;
    }

    try {
      const pomodoroData = {
        Ciclos: 1,
        Duration: 1500,
        TempoTrabalho: 1500,
        TempoDescanso: 300,
      };

      if (isDemo) {
        demoStorage.addPomodoroSession(pomodoroData);
        setTemposTrabalho([1500]);
        setTemposDescanso([]);
        toast.success("Teste rápido salvo localmente (25 min).");
        return;
      }

      const result = await PomodoroApi.createPomodoro(
        pomodoroData,
        effectiveUid
      );

      if (result.success) {
        setTemposTrabalho([1500]);
        setTemposDescanso([]);
        toast.success("Teste rápido criado (1 ciclo de 25 min).");
      }
    } catch (error) {
      console.error("Erro no teste rápido:", error);
    }
  };

  const iniciarNovaSessao = () => {
    setTemposTrabalho([]);
    setTemposDescanso([]);
    iniciarFoco();
  };

  const iniciarFoco = () => {
    audioFoco.current?.play();
    const segundos = (entrada || 0) * 60;
    setTempo(segundos);
    setTempoMaximo(segundos);
    setModoDescanso(false);
    setAtivo(true);
    setPausado(false);
  };

  const iniciarDescanso = () => {
    audioDescanso.current?.play();
    const segundos = (tempoDescansoCurto || 0) * 60;
    setTempo(segundos);
    setTempoMaximo(segundos);
    setModoDescanso(true);
  };

  const iniciarDescansoLongo = () => {
    audioLongo.current?.play();
    const segundos = (tempoDescansoLongo || 0) * 60;
    setTempo(segundos);
    setTempoMaximo(segundos);
    setModoDescanso(true);
  };

  const resetar = () => {
    setAtivo(false);
    setTempo(0);
    setTempoMaximo(0);
    setModoDescanso(false);
    setCicloAtual(0);
    setPausado(false);
  };

  const formatarTempo = (segundos) => {
    const min = Math.floor(segundos / 60);
    const sec = segundos % 60;
    return `${min.toString().padStart(2, "0")}:${sec
      .toString()
      .padStart(2, "0")}`;
  };

  const formatarTempoParaExibicao = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    if (horas > 0) return `${horas}h ${minutos}m`;
    return `${minutos}m`;
  };

  const salvarDadosPomodoro = async () => {
    if (!effectiveUid) return;

    try {
      const tempoTotalTrabalho = temposTrabalho.reduce(
        (acc, curr) => acc + curr,
        0
      );
      const tempoTotalDescanso = temposDescanso.reduce(
        (acc, curr) => acc + curr,
        0
      );
      const duration = tempoTotalTrabalho + tempoTotalDescanso;

      if (tempoTotalTrabalho === 0) return;

      const pomodoroData = {
        Ciclos: ciclos,
        Duration: duration,
        TempoTrabalho: (entrada || 0) * 60,
        TempoDescanso: (tempoDescansoCurto || 0) * 60,
      };

      if (isDemo) {
        demoStorage.addPomodoroSession(pomodoroData);
        toast.success(
          `Sessão salva (${temposTrabalho.length}/${ciclos} ciclos • ${formatarTempoParaExibicao(
            duration
          )})`
        );
        return;
      }

      const result = await PomodoroApi.createPomodoro(
        pomodoroData,
        effectiveUid
      );

      if (result && result.id) {
        toast.success(
          `Sessão concluída e salva (${formatarTempoParaExibicao(duration)})!`
        );
      }
    } catch (error) {
      console.error("Erro ao salvar sessão:", error);
    }
  };

  const isDescansoLongo = modoDescanso && cicloAtual === ciclos - 1;
  const tempoExibido = ativo ? tempo : entrada * 60;
  const progresso = tempoMaximo > 0 ? tempo / tempoMaximo : 1;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progresso);

  const tempoTrabalhoSessaoAtual = temposTrabalho.reduce(
    (acc, curr) => acc + curr,
    0
  );
  const tempoDescansoSessaoAtual = temposDescanso.reduce(
    (acc, curr) => acc + curr,
    0
  );

  const modeLabel = modoDescanso
    ? isDescansoLongo
      ? "Descanso longo"
      : "Pausa curta"
    : "Modo foco";

  const modeBadgeClass = modoDescanso
    ? "border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#38BDF8]"
    : "border-[#FF5E62]/40 bg-[#FF5E62]/15 text-[#FF8E72]";

  const renderizarCiclos = () => {
    const items = [];

    for (let i = 0; i < ciclos; i++) {
      const isTrabalhoCompleto =
        i < cicloAtual || (i === cicloAtual && modoDescanso);
      const isTrabalhoAtivo = ativo && !modoDescanso && i === cicloAtual;

      items.push(
        <div
          key={`trabalho-${i}`}
          title={`Foco ${i + 1}`}
          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-300 ${
            isTrabalhoCompleto
              ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-400"
              : isTrabalhoAtivo
              ? "border-[#FF5E62] bg-[#FF5E62]/20 text-[#FF6B6B] scale-110 shadow-[0_0_16px_-2px_rgba(255,94,98,0.5)]"
              : "border-white/10 bg-[#1A1A2E] text-gray-500"
          }`}
        >
          {isTrabalhoCompleto ? (
            <Check className="h-4 w-4" />
          ) : (
            <Flame className="h-4 w-4" />
          )}
        </div>
      );

      if (i < ciclos - 1) {
        const isDescansoCompleto = i < cicloAtual;
        const isDescansoAtivo = ativo && modoDescanso && i === cicloAtual;

        items.push(
          <div
            key={`descanso-${i}`}
            title={`Pausa curta ${i + 1}`}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-300 ${
              isDescansoCompleto
                ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-400"
                : isDescansoAtivo
                ? "border-[#38BDF8] bg-[#38BDF8]/20 text-[#38BDF8] scale-110 shadow-[0_0_16px_-2px_rgba(56,189,248,0.5)]"
                : "border-white/10 bg-[#1A1A2E] text-gray-500"
            }`}
          >
            {isDescansoCompleto ? (
              <Check className="h-4 w-4" />
            ) : (
              <Coffee className="h-4 w-4" />
            )}
          </div>
        );
      } else {
        const isLongoAtivo =
          ativo && modoDescanso && cicloAtual === ciclos - 1;

        items.push(
          <div
            key="descanso-longo"
            title="Descanso longo"
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-300 ${
              isLongoAtivo
                ? "border-[#9B5DE5] bg-[#9B5DE5]/25 text-[#C084FC] scale-110 shadow-[0_0_16px_-2px_rgba(155,93,229,0.5)]"
                : "border-white/10 bg-[#1A1A2E] text-gray-500"
            }`}
          >
            <Moon className="h-4 w-4" />
          </div>
        );
      }
    }

    return items;
  };

  const configItems = [
    {
      label: "Foco (min)",
      value: entrada,
      suffix: "m",
      onDec: () => setEntrada((e) => Math.max(1, e - 1)),
      onInc: () => setEntrada((e) => Math.min(60, e + 1)),
    },
    {
      label: "Ciclos",
      value: ciclos,
      suffix: "x",
      onDec: () => setCiclos((c) => Math.max(1, c - 1)),
      onInc: () => setCiclos((c) => Math.min(10, c + 1)),
    },
    {
      label: "Pausa curta",
      value: tempoDescansoCurto,
      suffix: "m",
      onDec: () => setTempoDescansoCurto((c) => Math.max(1, c - 1)),
      onInc: () => setTempoDescansoCurto((c) => Math.min(15, c + 1)),
    },
    {
      label: "Pausa longa",
      value: tempoDescansoLongo,
      suffix: "m",
      onDec: () => setTempoDescansoLongo((c) => Math.max(1, c - 1)),
      onInc: () => setTempoDescansoLongo((c) => Math.min(30, c + 1)),
    },
  ];

  return (
    <div
      className={
        modoImersivo
          ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0819] px-6 transition-all duration-300"
          : "min-h-[calc(100vh-72px)] lg:h-[calc(100vh-72px)] w-full flex items-center justify-center px-4 sm:px-6 lg:px-10 py-4 lg:overflow-hidden"
      }
    >
      <audio ref={audioFoco} src="/sounds/pomodoro/foco.mp3" preload="auto" />
      <audio
        ref={audioDescanso}
        src="/sounds/pomodoro/descanso-curto.mp3"
        preload="auto"
      />
      <audio
        ref={audioLongo}
        src="/sounds/pomodoro/descanso-longo.mp3"
        preload="auto"
      />
      <audio ref={audioFim} src="/sounds/pomodoro/fim.mp3" preload="auto" />

      {modoImersivo && (
        <button
          type="button"
          onClick={() => setModoImersivo(false)}
          aria-label="Sair do modo imersivo"
          className="fixed top-6 right-6 z-50 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1A162C]/85 px-4 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
        >
          <Minimize2 className="h-4 w-4" />
          <span>Sair do foco</span>
        </button>
      )}

      <div
        className={
          modoImersivo
            ? "w-full max-w-xl flex flex-col items-center"
            : "w-full max-w-5xl rounded-3xl border border-[#7763B3]/35 bg-[#292535]/90 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)] backdrop-blur-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        }
      >
        {/* ESQUERDA: Timer central elegante e compacto */}
        <section
          className={`${
            modoImersivo ? "w-full py-6" : "lg:col-span-7 p-6 sm:p-8"
          } relative flex flex-col items-center justify-between gap-6 overflow-hidden`}
        >
          {/* Glow sutil que muda conforme foco/descanso */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full blur-[110px] transition-colors duration-700 ${
              modoDescanso ? "bg-[#38BDF8]/20" : "bg-[#FF5E62]/15"
            } ${modoImersivo && ativo && !pausado ? "animate-pulse" : ""}`}
          />

          {/* Topo: Badge de modo + ciclo + modo imersivo */}
          <div className="relative z-10 w-full flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${modeBadgeClass}`}
            >
              {modoDescanso ? (
                isDescansoLongo ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Coffee className="h-3.5 w-3.5" />
                )
              ) : (
                <Flame className="h-3.5 w-3.5" />
              )}
              {modeLabel}
            </span>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-gray-400">
                Ciclo <strong className="text-white">{cicloAtual + 1}</strong> de{" "}
                <strong className="text-white">{ciclos}</strong>
              </span>
              {!modoImersivo && (
                <button
                  type="button"
                  onClick={() => setModoImersivo(true)}
                  title="Modo imersivo"
                  aria-label="Ativar modo imersivo"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#1A1A2E] text-gray-400 hover:border-[#7763B3]/50 hover:text-white transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Anel do Timer */}
          <div className="relative z-10 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="w-56 h-56 sm:w-60 sm:h-60">
              <defs>
                <linearGradient
                  id="pomoFocusGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#FF5E62" />
                  <stop offset="50%" stopColor="#9B5DE5" />
                  <stop offset="100%" stopColor="#FBCB4E" />
                </linearGradient>
                <linearGradient
                  id="pomoBreakGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>

              <circle
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="12"
              />
              <circle
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={
                  modoDescanso
                    ? "url(#pomoBreakGrad)"
                    : "url(#pomoFocusGrad)"
                }
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 110 110)"
                className="transition-all duration-500 ease-linear"
              />
            </svg>

            <div className="absolute flex flex-col items-center text-center select-none">
              <span className="text-5xl font-bold tracking-tight text-white tabular-nums">
                {formatarTempo(tempoExibido)}
              </span>
              <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                {ativo ? (pausado ? "Pausado" : modeLabel) : "Pronto"}
              </span>
            </div>
          </div>

          {/* Controles */}
          <div className="relative z-10 flex items-center gap-3">
            {!ativo ? (
              <button
                type="button"
                onClick={iniciarNovaSessao}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8] px-7 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Iniciar sessão</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setPausado(!pausado)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#9B5DE5] px-6 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
                >
                  {pausado ? (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      <span>Retomar</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4 fill-current" />
                      <span>Pausar</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetar}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/25 cursor-pointer"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>Parar</span>
                </button>
              </>
            )}
          </div>

          {/* Sequência de ciclos */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
            {renderizarCiclos()}
          </div>
        </section>

        {/* DIREITA: Configurações + Resumo da Sessão */}
        {!modoImersivo && (
        <aside className="lg:col-span-5 bg-[#1A1A2E]/75 border-t lg:border-t-0 lg:border-l border-white/[0.07] p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-sm font-bold text-white mb-3">
              Configurações
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {configItems.map((cfg) => (
                <div
                  key={cfg.label}
                  className="rounded-2xl border border-white/10 bg-[#292535]/90 p-3 flex flex-col items-center gap-2"
                >
                  <span className="text-[11px] font-medium text-gray-400">
                    {cfg.label}
                  </span>
                  <div className="flex w-full items-center justify-between gap-1">
                    <button
                      type="button"
                      disabled={ativo}
                      onClick={cfg.onDec}
                      aria-label={`Diminuir ${cfg.label}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#1A1A2E] text-gray-300 hover:border-[#9B5DE5] hover:text-white transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-base font-bold text-white tabular-nums">
                      {cfg.value}
                      {cfg.suffix}
                    </span>
                    <button
                      type="button"
                      disabled={ativo}
                      onClick={cfg.onInc}
                      aria-label={`Aumentar ${cfg.label}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#1A1A2E] text-gray-300 hover:border-[#9B5DE5] hover:text-white transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Estatísticas da sessão atual */}
          <div>
            <h2 className="text-sm font-bold text-white mb-3">
              Sessão atual
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-[#292535]/90 p-4 text-center">
                <p className="text-[11px] font-medium text-gray-400">
                  Tempo focado
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#FBCB4E]">
                  {formatarTempoParaExibicao(tempoTrabalhoSessaoAtual)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#292535]/90 p-4 text-center">
                <p className="text-[11px] font-medium text-gray-400">
                  Tempo pausado
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#38BDF8]">
                  {formatarTempoParaExibicao(tempoDescansoSessaoAtual)}
                </p>
              </div>
            </div>
          </div>

          {/* Modo desenvolvedor discreto */}
          <div className="pt-2 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={() => setModoDesenvolvedor((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#292535]/70 px-3.5 py-2 text-xs font-medium text-gray-300 hover:border-[#7763B3]/50 hover:text-white transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Code2 className="h-3.5 w-3.5 text-[#C084FC]" />
                Modo Desenvolvedor
              </span>
              <span className="text-[10px] text-gray-400">
                {modoDesenvolvedor ? "Ocultar" : "Abrir"}
              </span>
            </button>

            {modoDesenvolvedor && (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={criarSessaoTeste}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600/90 px-3 py-2 text-[11px] font-semibold text-white hover:bg-emerald-600 transition-colors cursor-pointer"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Sessão teste
                </button>
                <button
                  type="button"
                  onClick={testeRapido}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600/90 px-3 py-2 text-[11px] font-semibold text-white hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Teste 25m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTemposTrabalho([]);
                    setTemposDescanso([]);
                    toast.info("Estatísticas da sessão resetadas.");
                  }}
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FBCB4E]/40 bg-[#FBCB4E]/15 px-3 py-1.5 text-[11px] font-semibold text-[#FBCB4E] hover:bg-[#FBCB4E]/25 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Resetar estatísticas da sessão
                </button>
              </div>
            )}
          </div>
        </aside>
        )}
      </div>
    </div>
  );
};

export default ProgressoCircular;
