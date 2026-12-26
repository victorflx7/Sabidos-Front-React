import React, { useState } from "react";
import { Mail, Copy, Check, Sparkles, Coffee, Heart, Code2, GraduationCap, Zap } from "lucide-react";

const TEAM_MEMBERS = [
  {
    id: 1,
    name: "Matos",
    role: "Arquiteto do Caos",
    bio: "Prometeu que ia só ajustar um pixel e refez a tela inteira de madrugada.",
    superpower: "Ctrl+Z emocional",
    avatar: "/MATOS.svg",
    accent: "from-[#FF5E62]/30 to-[#FBCB4E]/20",
    borderHover: "hover:border-[#FF5E62]/60",
    badge: "text-[#FF8E72] bg-[#FF5E62]/15",
    tilt: "hover:-rotate-1",
    quote: "“Só mais um ajuste rapidinho, confia.”",
  },
  {
    id: 2,
    name: "Luiz",
    role: "Senhor do Deploy",
    bio: "Na máquina dele sempre funciona — o problema claramente é o universo.",
    superpower: "Café infinito",
    avatar: "/LUIS.svg",
    accent: "from-[#9B5DE5]/30 to-[#38BDF8]/20",
    borderHover: "hover:border-[#9B5DE5]/60",
    badge: "text-[#C084FC] bg-[#9B5DE5]/15",
    tilt: "hover:rotate-1",
    quote: "“Juro que antes do commit tava rodando!”",
  },
  {
    id: 3,
    name: "Willian",
    role: "Guardião dos Cards",
    bio: "Criou 50 flashcards lindíssimos para a prova e revisou exatamente 2.",
    superpower: "Foco de 25 min",
    avatar: "/WILLIAN.svg",
    accent: "from-[#38BDF8]/30 to-[#9B5DE5]/20",
    borderHover: "hover:border-[#38BDF8]/60",
    badge: "text-[#38BDF8] bg-[#38BDF8]/15",
    tilt: "hover:-rotate-1",
    quote: "“O importante é que a borda ficou bonita.”",
  },
  {
    id: 4,
    name: "Vitamina",
    role: "Diretor de Boas Vibes",
    bio: "Garante que o Pomodoro toque, o site carregue e ninguém surte na revisão.",
    superpower: "Energia pura",
    avatar: "/VITAMINA.svg",
    accent: "from-[#FBCB4E]/30 to-[#FF5E62]/20",
    borderHover: "hover:border-[#FBCB4E]/60",
    badge: "text-[#FBCB4E] bg-[#FBCB4E]/15",
    tilt: "hover:rotate-1",
    quote: "“Pausa de 5 min e a gente resolve tudo.”",
  },
];

const FUN_STATS = [
  {
    value: "∞",
    label: "Xícaras de café",
    sub: "combustível oficial do projeto",
    icon: <Coffee className="h-4 w-4 text-[#FBCB4E]" />,
    bg: "bg-[#FBCB4E]/15",
  },
  {
    value: "100%",
    label: "Gratuito",
    sub: "sem pegadinha nem assinatura",
    icon: <Heart className="h-4 w-4 text-[#FF6B6B]" />,
    bg: "bg-[#FF5E62]/15",
  },
  {
    value: "4",
    label: "Mentes no código",
    sub: "e pelo menos 3 bugs resolvidos",
    icon: <Code2 className="h-4 w-4 text-[#C084FC]" />,
    bg: "bg-[#9B5DE5]/15",
  },
  {
    value: "25m",
    label: "Por vez",
    sub: "um Pomodoro de cada vez",
    icon: <Zap className="h-4 w-4 text-[#38BDF8]" />,
    bg: "bg-[#38BDF8]/15",
  },
];

const SobreNosPage = () => {
  const [copiado, setCopiado] = useState(false);

  const copiarEmail = async () => {
    try {
      await navigator.clipboard.writeText("sabidos.dev@gmail.com");
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-72px)] px-4 sm:px-6 lg:px-10 pb-12 pt-4 overflow-x-hidden">
      {/* Glows ambientes suaves */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-24 -left-24 h-[360px] w-[360px] rounded-full bg-[#9B5DE5]/12 blur-[130px] -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-10 -right-20 h-[380px] w-[380px] rounded-full bg-[#00B4D8]/12 blur-[130px] -z-10"
      />

      <div className="mx-auto max-w-6xl space-y-10">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-[#7763B3]/35 bg-[#292535]/85 p-8 sm:p-10 text-center shadow-xl backdrop-blur-xl">
          <img
            src="/IconesSVG/sabidosOutline.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden md:block absolute -left-8 -bottom-10 w-44 opacity-[0.06] rotate-12"
          />
          <img
            src="/IconesSVG/sabidosOutline.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden md:block absolute -right-8 -top-10 w-44 opacity-[0.06] -rotate-12"
          />

          <div className="relative z-10 flex flex-col items-center space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FBCB4E]/35 bg-[#FBCB4E]/15 px-3.5 py-1 text-xs font-semibold text-[#FBCB4E]">
              <Coffee className="h-3.5 w-3.5" />
              Feito à base de café, código e esperança
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Equipe{" "}
              <span className="bg-gradient-to-r from-[#FF6B6B] via-[#9B5DE5] to-[#00B4D8] bg-clip-text text-transparent">
                SabidoS²
              </span>
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-gray-300 leading-relaxed">
              O SabidoS² é uma plataforma gratuita criada por estudantes para
              estudantes — reunindo Pomodoro, flashcards, resumos e agenda em um
              só lugar para deixar sua rotina mais leve, organizada e divertida.
            </p>
          </div>
        </section>

        {/* CARDS DA EQUIPE — Estilizados e divertidos */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className={`group relative flex flex-col items-center text-center rounded-3xl border border-white/10 bg-[#292535]/90 p-6 shadow-xl transition-all duration-300 hover:-translate-y-2 ${member.tilt} ${member.borderHover}`}
            >
              {/* Avatar com foto original sem cortar */}
              <div
                className={`relative mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br ${member.accent} p-1 border border-white/15 shadow-lg transition-transform duration-300 group-hover:scale-105`}
              >
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#1A1A2E] overflow-hidden p-3">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <h2 className="text-xl font-bold text-white">{member.name}</h2>

              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-semibold ${member.badge}`}
              >
                <Sparkles className="h-3 w-3" />
                {member.role}
              </span>

              <p className="mt-3 text-xs leading-relaxed text-gray-300 flex-1">
                {member.bio}
              </p>

              <p className="mt-3 text-[11px] italic text-gray-400">
                {member.quote}
              </p>

              <div className="mt-4 w-full rounded-xl bg-[#1A1A2E] border border-white/[0.06] px-3 py-2 text-[11px]">
                <span className="text-gray-400">Superpoder: </span>
                <span className="font-semibold text-[#FBCB4E]">
                  {member.superpower}
                </span>
              </div>
            </article>
          ))}
        </section>

        {/* ESTATÍSTICAS (QUASE) OFICIAIS + Contato */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Números divertidos do projeto */}
          <div className="lg:col-span-7 rounded-3xl border border-[#7763B3]/30 bg-[#1A1A2E]/90 p-6 shadow-xl flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#FBCB4E]" />
                <h3 className="text-sm font-bold text-white">
                  Estatísticas (quase) oficiais
                </h3>
              </div>
              <span className="text-[11px] text-gray-400">
                Fonte: vozes da nossa cabeça
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 my-auto">
              {FUN_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/[0.08] bg-[#292535]/85 p-4 flex items-center gap-3.5"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}
                  >
                    {stat.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-2xl font-extrabold text-white leading-none">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-gray-200 truncate">
                      {stat.label}
                    </p>
                    <p className="text-[11px] text-gray-400 truncate">
                      {stat.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contato */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-[#7763B3]/35 bg-[#292535]/90 p-6 shadow-xl flex flex-col justify-between gap-5">
            <img
              src="/IconesSVG/sabidosOutline.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-8 -bottom-8 w-36 opacity-[0.07] -rotate-12"
            />

            <div className="relative z-10 space-y-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBCB4E]/15 text-[#FBCB4E]">
                <Mail className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-white">
                Fale com a gente
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Dúvida, sugestão, bug misterioso ou só um alô? Prometemos
                responder assim que o próximo ciclo de Pomodoro acabar.
              </p>
            </div>

            <div className="relative z-10 space-y-2.5">
              <a
                href="mailto:sabidos.dev@gmail.com"
                className="flex w-full h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8] text-sm font-semibold text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.99]"
              >
                <Mail className="h-4 w-4" />
                <span>sabidos.dev@gmail.com</span>
              </a>

              <button
                type="button"
                onClick={copiarEmail}
                className="flex w-full h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#1A1A2E]/85 text-xs font-semibold text-gray-200 hover:bg-[#1A1A2E] transition-colors cursor-pointer"
              >
                {copiado ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-400">E-mail copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copiar endereço de e-mail</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SobreNosPage;
