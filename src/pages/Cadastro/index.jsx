// pages/Cadastro/index.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileText,
  MapPin,
} from "lucide-react";
import { db } from "../../firebase/FirebaseConfig";
import { syncUserToBackend } from "../../services/Api";
import { useAuth } from "../../context/AuthContexts";
import BrandLogo from "../../components/BrandLogo/BrandLogo";

const SLIDES = [
  {
    id: "pomodoro",
    label: "Pomodoro",
    descricao: "Ciclos de foco com pausas curtas e longas.",
  },
  {
    id: "flashcards",
    label: "Flashcards",
    descricao: "Perguntas e respostas para revisão ativa.",
  },
  {
    id: "agenda",
    label: "Agenda",
    descricao: "Provas, entregas e horários sempre visíveis.",
  },
  {
    id: "resumos",
    label: "Resumos",
    descricao: "Anotações organizadas por matéria e data.",
  },
];

const Cadastro = () => {
  const [dadosUsuario, setDadosUsuario] = useState({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  // Carrossel do painel esquerdo
  const [slideAtivo, setSlideAtivo] = useState(0);
  const [carrosselPausado, setCarrosselPausado] = useState(false);

  const navigate = useNavigate();
  const { backendUser } = useAuth();

  // Redirecionamento automático quando autenticado
  useEffect(() => {
    if (backendUser) {
      console.log("✅ Usuário autenticado, redirecionando para dashboard...");
      navigate("/dashboard");
    }
  }, [backendUser, navigate]);

  // Auto-play suave do carrossel (pausa ao passar o mouse)
  useEffect(() => {
    if (carrosselPausado) return;
    const timer = setInterval(() => {
      setSlideAtivo((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [carrosselPausado]);

  const irParaSlideAnterior = () => {
    setSlideAtivo((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const irParaProximoSlide = () => {
    setSlideAtivo((prev) => (prev + 1) % SLIDES.length);
  };

  const validarFormulario = () => {
    if (!dadosUsuario.nome.trim()) throw new Error("Informe seu nome");
    if (!dadosUsuario.email.includes("@")) throw new Error("E-mail inválido");
    if (dadosUsuario.senha.length < 6)
      throw new Error("A senha deve ter pelo menos 6 caracteres");
    if (dadosUsuario.senha !== dadosUsuario.confirmarSenha)
      throw new Error("As senhas não coincidem");
  };

  // Cadastro manual (E-mail/Senha)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setLoading(true);

    try {
      validarFormulario();
      const auth = getAuth();

      // Cria usuário no Firebase
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        dadosUsuario.email.trim(),
        dadosUsuario.senha
      );
      const user = userCredential.user;

      // Cria documento no Firestore
      await setDoc(doc(db, "usuarios", user.uid), {
        nome: dadosUsuario.nome.trim(),
        email: dadosUsuario.email.trim(),
        uid: user.uid,
        criadoEm: new Date(),
        ultimoAcesso: new Date(),
        perfil: "estudante",
        ativo: true,
      });

      // Sincroniza com o backend
      await syncUserToBackend(user, dadosUsuario.nome.trim());

      setSucesso("Cadastro realizado com sucesso! Redirecionando...");
    } catch (err) {
      console.error("❌ Erro no cadastro:", err);
      if (err.code === "auth/email-already-in-use") {
        setErro("Este e-mail já está em uso.");
      } else if (err.code === "auth/weak-password") {
        setErro("A senha deve ter pelo menos 6 caracteres.");
      } else if (err.code === "auth/invalid-email") {
        setErro("E-mail inválido.");
      } else {
        setErro(err.message || "Erro ao cadastrar usuário.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Cadastro com Google (cadastra + login)
  const handleGoogleSignup = async () => {
    setErro("");
    setSucesso("");
    setLoadingGoogle(true);

    try {
      const provider = new GoogleAuthProvider();
      const auth = getAuth();

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Cria/Atualiza no Firestore
      await setDoc(
        doc(db, "usuarios", user.uid),
        {
          nome: user.displayName,
          email: user.email,
          uid: user.uid,
          criadoEm: new Date(),
          ultimoAcesso: new Date(),
          perfil: "estudante",
          ativo: true,
        },
        { merge: true }
      );

      // Sincroniza com o backend
      await syncUserToBackend(user);

      setSucesso("Cadastro com Google realizado com sucesso!");
    } catch (err) {
      console.error("❌ Erro no cadastro com Google:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setErro("Cadastro cancelado.");
      } else if (err.code === "auth/popup-blocked") {
        setErro("Popup bloqueado. Permita popups para este site.");
      } else {
        setErro("Erro ao cadastrar com Google. Tente novamente.");
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleInputChange = (campo, valor) => {
    setDadosUsuario((prev) => ({ ...prev, [campo]: valor }));
    if (erro) setErro("");
  };

  const isBusy = loading || loadingGoogle;

  return (
    <div className="h-[100dvh] w-full bg-[#0A0819] text-white relative overflow-x-hidden max-sm:overflow-y-auto overflow-hidden flex flex-col font-sans">
      {/* Fundo sutil em grade de pontos com fade radial */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(119, 99, 179, 0.28) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse 75% 70% at 50% 50%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 70% at 50% 50%, #000 35%, transparent 100%)",
        }}
      />

      {/* Luzes ambientes suaves na paleta da Home */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-[-6%] h-[420px] w-[420px] rounded-full bg-[#9B5DE5]/18 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-[-6%] h-[440px] w-[440px] rounded-full bg-[#00B4D8]/14 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 left-1/3 h-[280px] w-[280px] rounded-full bg-[#FF5E62]/10 blur-[120px]"
      />

      {/* Barra superior com as mesmas proporções da Home */}
      <header className="relative z-20 w-full shrink-0 bg-transparent">
        <div className="flex h-[72px] w-full items-center justify-between px-6 lg:px-10">
          <Link to="/" className="shrink-0">
            <BrandLogo size="lg" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-5 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar</span>
          </Link>
        </div>
      </header>

      {/* Palco principal centralizado e sem scroll */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 sm:px-6 pb-4">
        <div className="relative flex w-full max-w-[920px] rounded-3xl overflow-hidden border border-white/10 bg-[#1A162C]/85 shadow-[0_28px_90px_-24px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
          {/* Painel Esquerdo — Identidade real do site + logo outline + carrossel */}
          <aside
            className="hidden md:flex md:w-[46%] relative flex-col justify-between p-8 bg-[#120E24] border-r border-white/[0.07] overflow-hidden"
            onMouseEnter={() => setCarrosselPausado(true)}
            onMouseLeave={() => setCarrosselPausado(false)}
          >
            {/* Gradiente sutil interno */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(155,93,229,0.22),transparent_52%),radial-gradient(circle_at_90%_85%,rgba(0,180,216,0.16),transparent_52%),radial-gradient(circle_at_80%_20%,rgba(255,94,98,0.10),transparent_48%)]"
            />

            {/* Marca d'água da logo outline branca transparente */}
            <img
              src="/IconesSVG/sabidosOutline.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -top-10 -right-14 w-64 opacity-[0.07] -rotate-12"
            />

            {/* Topo: logo outline branca limpa + controles do carrossel */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/IconesSVG/sabidosOutline.svg"
                  alt="Sabidos²"
                  className="h-8 w-auto opacity-90"
                />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                  {SLIDES[slideAtivo].label}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={irParaSlideAnterior}
                  aria-label="Slide anterior"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={irParaProximoSlide}
                  aria-label="Próximo slide"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Centro: Carrossel com prévias reais de dentro do site */}
            <div className="relative z-10 my-5">
              <div className="overflow-hidden rounded-2xl">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${slideAtivo * 100}%)` }}
                >
                  {/* Slide 1: Pomodoro real */}
                  <div className="w-full shrink-0 pr-0.5">
                    <div className="h-[198px] rounded-2xl border border-[#7763B3]/35 bg-[#1A1A2E]/95 p-4 flex flex-col justify-between shadow-lg">
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#FBCB4E]/50">
                        <span className="text-xs font-semibold text-[#FBCB4E]">
                          Pomodoro
                        </span>
                        <span className="text-[11px] text-gray-400">
                          Ciclo 1/3
                        </span>
                      </div>

                      <div className="flex items-center justify-center gap-5 my-auto">
                        <svg width="112" height="112" viewBox="0 0 130 130">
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

                        <div className="space-y-2 text-left">
                          <div className="rounded-lg bg-[#292535] border border-white/10 px-2.5 py-1.5">
                            <p className="text-[10px] text-gray-400">Foco</p>
                            <p className="text-xs font-semibold text-white">
                              25 min
                            </p>
                          </div>
                          <div className="rounded-lg bg-[#292535] border border-white/10 px-2.5 py-1.5">
                            <p className="text-[10px] text-gray-400">Pausa</p>
                            <p className="text-xs font-semibold text-[#FBCB4E]">
                              5 min
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Slide 2: Flashcards reais */}
                  <div className="w-full shrink-0 px-0.5">
                    <div className="h-[198px] rounded-2xl border border-[#7763B3]/35 bg-[#1A1A2E]/95 p-4 flex flex-col justify-between shadow-lg">
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#FBCB4E]/50">
                        <span className="text-xs font-semibold text-[#FBCB4E]">
                          Meus Flashcards
                        </span>
                        <span className="text-[11px] text-gray-400">
                          2 card(s)
                        </span>
                      </div>

                      <div className="space-y-2 my-auto">
                        <div className="rounded-xl bg-[#292535] border-l-4 border-[#FBCB4E] p-3 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#FBCB4E]">
                              Fórmula de Bhaskara
                            </p>
                            <span className="shrink-0 text-[10px] text-gray-300 bg-white/10 px-1.5 py-0.5 rounded">
                              25/12
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-300 leading-snug">
                            Qual a fórmula para encontrar as raízes de uma
                            equação do 2º grau?
                          </p>
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-400">
                            <RefreshCw className="h-3 w-3" />
                            Ver verso
                          </span>
                        </div>

                        <div className="rounded-xl bg-[#292535]/70 border-l-4 border-[#9B5DE5] px-3 py-2 flex items-center justify-between">
                          <span className="text-[11px] font-medium text-gray-200 truncate">
                            Repetição espaçada
                          </span>
                          <span className="text-[10px] text-gray-400">
                            26/12
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Slide 3: Agenda real */}
                  <div className="w-full shrink-0 px-0.5">
                    <div className="h-[198px] rounded-2xl border border-[#7763B3]/35 bg-[#1A1A2E]/95 p-4 flex flex-col justify-between shadow-lg">
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#FBCB4E]/50">
                        <span className="text-xs font-semibold text-[#FBCB4E]">
                          Meus Eventos
                        </span>
                        <span className="text-[11px] text-gray-400">
                          2 evento(s)
                        </span>
                      </div>

                      <div className="space-y-2 my-auto">
                        <div className="rounded-lg bg-[#292535] border-l-4 border-[#FBCB4E] px-3 py-2">
                          <span className="block text-[10px] font-medium text-[#FBCB4E]">
                            26/12/2026, 14:30
                          </span>
                          <p className="text-xs font-bold text-white truncate">
                            Revisão de Cálculo
                          </p>
                          <div className="mt-1.5 flex gap-1.5">
                            <span className="inline-flex items-center gap-1 text-[10px] text-blue-200 bg-blue-500/20 px-2 py-0.5 rounded truncate">
                              <FileText className="h-3 w-3 shrink-0" />
                              <span className="truncate">Cap. 4 e exercícios</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-200 bg-green-500/20 px-2 py-0.5 rounded truncate">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">Biblioteca</span>
                            </span>
                          </div>
                        </div>

                        <div className="rounded-lg bg-[#292535] border-l-4 border-[#38BDF8] px-3 py-2">
                          <span className="block text-[10px] font-medium text-[#38BDF8]">
                            28/12/2026, 19:00
                          </span>
                          <p className="text-xs font-bold text-white truncate">
                            Simulado Geral
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Slide 4: Resumos */}
                  <div className="w-full shrink-0 pl-0.5">
                    <div className="h-[198px] rounded-2xl border border-[#7763B3]/35 bg-[#1A1A2E]/95 p-4 flex flex-col justify-between shadow-lg">
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#FBCB4E]/50">
                        <span className="text-xs font-semibold text-[#FBCB4E]">
                          Meus Resumos
                        </span>
                        <span className="text-[11px] text-gray-400">
                          Atualizado
                        </span>
                      </div>

                      <div className="my-auto rounded-xl bg-[#292535] border-l-4 border-[#FF6B6B] p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-white">
                            Leis de Newton
                          </p>
                          <span className="text-[10px] text-gray-300 bg-white/10 px-1.5 py-0.5 rounded">
                            Física
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed">
                          1ª Lei: Inércia • 2ª Lei: F = m·a • 3ª Lei: Ação e
                          reação atuando em corpos distintos.
                        </p>
                        <div className="flex gap-1.5 pt-0.5">
                          <span className="h-1.5 w-10 rounded-full bg-[#FF6B6B]/70" />
                          <span className="h-1.5 w-6 rounded-full bg-[#9B5DE5]/70" />
                          <span className="h-1.5 w-12 rounded-full bg-[#38BDF8]/70" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Indicadores do carrossel */}
              <div className="mt-3 flex items-center justify-between">
                <p className="text-[11px] text-gray-400 truncate pr-2">
                  {SLIDES[slideAtivo].descricao}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setSlideAtivo(idx)}
                      aria-label={`Ir para ${slide.label}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === slideAtivo
                          ? "w-5 bg-[#FBCB4E]"
                          : "w-1.5 bg-white/25 hover:bg-white/45"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Base — Frase mantida */}
            <div className="relative z-10 space-y-1.5">
              <h1 className="text-[28px] lg:text-[32px] font-bold leading-[1.14] tracking-tight text-white">
                Menos distração.
                <br />
                Mais{" "}
                <span className="bg-gradient-to-r from-[#FF6B6B] via-[#FF8E72] to-[#FFC857] bg-clip-text text-transparent">
                  constância.
                </span>
              </h1>
              <p className="text-xs leading-relaxed text-gray-400">
                Pomodoro, flashcards, resumos e agenda reunidos em um só fluxo.
              </p>
            </div>
          </aside>

          {/* Painel Direito — Formulário de Cadastro */}
          <section className="relative flex-1 p-6 sm:p-8 flex flex-col justify-center bg-[#211D31]/75">
            {/* Abas Login / Cadastro */}
            <nav
              aria-label="Alternar entre login e cadastro"
              className="grid grid-cols-2 rounded-xl bg-[#1A1A2E] border border-white/10 p-1 mb-5"
            >
              <Link
                to="/login"
                className="flex items-center justify-center rounded-lg py-1.5 text-sm font-medium text-gray-300 hover:text-[#FBCB4E] transition-colors"
              >
                Login
              </Link>
              <span className="flex items-center justify-center rounded-lg bg-[#FBCB4E] py-1.5 text-sm font-semibold text-[#0A0819] shadow-sm">
                Cadastro
              </span>
            </nav>

            {/* Cabeçalho */}
            <div className="mb-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Criar sua conta
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-gray-400">
                Comece grátis e organize sua rotina de estudos.
              </p>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="cadastro-nome"
                  className="block text-xs font-medium text-gray-300 mb-1"
                >
                  Nome completo
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    id="cadastro-nome"
                    type="text"
                    autoComplete="name"
                    placeholder="Seu nome"
                    value={dadosUsuario.nome}
                    onChange={(e) => handleInputChange("nome", e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#1A1A2E] border border-white/10 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 outline-none transition-all focus:border-[#9B5DE5] focus:ring-2 focus:ring-[#9B5DE5]/30"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cadastro-email"
                  className="block text-xs font-medium text-gray-300 mb-1"
                >
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    id="cadastro-email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@exemplo.com"
                    value={dadosUsuario.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#1A1A2E] border border-white/10 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 outline-none transition-all focus:border-[#9B5DE5] focus:ring-2 focus:ring-[#9B5DE5]/30"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="cadastro-senha"
                    className="block text-xs font-medium text-gray-300 mb-1"
                  >
                    Senha
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      id="cadastro-senha"
                      type={mostrarSenha ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Mín. 6 caracteres"
                      value={dadosUsuario.senha}
                      onChange={(e) =>
                        handleInputChange("senha", e.target.value)
                      }
                      className="w-full h-10 rounded-xl bg-[#1A1A2E] border border-white/10 pl-9 pr-9 text-sm text-white placeholder:text-gray-500 outline-none transition-all focus:border-[#9B5DE5] focus:ring-2 focus:ring-[#9B5DE5]/30"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((prev) => !prev)}
                      aria-label={mostrarSenha ? "Ocultar senha" : "Ver senha"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {mostrarSenha ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cadastro-confirmar-senha"
                    className="block text-xs font-medium text-gray-300 mb-1"
                  >
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      id="cadastro-confirmar-senha"
                      type={mostrarConfirmarSenha ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Repita a senha"
                      value={dadosUsuario.confirmarSenha}
                      onChange={(e) =>
                        handleInputChange("confirmarSenha", e.target.value)
                      }
                      className="w-full h-10 rounded-xl bg-[#1A1A2E] border border-white/10 pl-9 pr-9 text-sm text-white placeholder:text-gray-500 outline-none transition-all focus:border-[#9B5DE5] focus:ring-2 focus:ring-[#9B5DE5]/30"
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setMostrarConfirmarSenha((prev) => !prev)
                      }
                      aria-label={
                        mostrarConfirmarSenha ? "Ocultar senha" : "Ver senha"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {mostrarConfirmarSenha ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Feedback de erro */}
              {erro && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                  <span>{erro}</span>
                </div>
              )}

              {/* Feedback de sucesso */}
              {sucesso && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{sucesso}</span>
                </div>
              )}

              {/* Botão CTA principal */}
              <div className="relative pt-1 group">
                <div className="pointer-events-none absolute inset-x-0 top-1 bottom-0 rounded-xl bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B8F4] opacity-35 blur-md group-hover:opacity-60 transition-opacity" />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="relative flex w-full h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8] font-semibold text-sm text-white shadow-lg transition-transform duration-200 hover:brightness-110 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Cadastrando...</span>
                    </>
                  ) : (
                    <>
                      <span>Criar Conta</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Separador */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-grow border-t border-white/10" />
              <span className="text-[11px] text-gray-400 uppercase tracking-wider">
                ou
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            {/* Cadastro com Google */}
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={isBusy}
              className="flex w-full h-10 items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-[#1A1A2E]/85 text-sm font-medium text-white transition-all hover:bg-[#1A1A2E] hover:border-white/30 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loadingGoogle ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <img
                  src="https://www.svgrepo.com/show/355037/google.svg"
                  alt="Google"
                  className="w-4 h-4"
                />
              )}
              <span>
                {loadingGoogle ? "Conectando..." : "Cadastrar com Google"}
              </span>
            </button>

            {/* Termos */}
            <p className="mt-3 text-center text-[11px] text-gray-400 leading-snug">
              Ao criar uma conta, você concorda com nossos{" "}
              <span className="text-[#FBCB4E] cursor-pointer hover:underline">
                Termos de serviço
              </span>{" "}
              e{" "}
              <span className="text-[#FBCB4E] cursor-pointer hover:underline">
                Política de privacidade
              </span>
              .
            </p>

            {/* Rodapé */}
            <p className="mt-3 text-center text-xs text-gray-400">
              Já tem uma conta?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#FBCB4E] hover:text-yellow-300 underline underline-offset-4 transition-colors"
              >
                Fazer login
              </Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Cadastro;
