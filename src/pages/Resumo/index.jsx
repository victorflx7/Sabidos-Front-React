import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Lightbulb, FileText, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContexts";
import { useToast } from "../../context/ToastContext";
import { demoStorage } from "../../services/demoStorage";
import { db } from "../../firebase/FirebaseConfig";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const ResumoPage = () => {
  const [carregando, setCarregando] = useState(true);
  const { currentUser, backendUser, isDemo } = useAuth();
  const toast = useToast();
  const [busca, setBusca] = useState("");
  const auth = getAuth();
  const user = auth.currentUser;
  const userId =
    user?.uid ||
    currentUser?.uid ||
    backendUser?.firebaseUid ||
    backendUser?.uid ||
    (isDemo ? "demo-user" : null);

  const [resumos, setResumos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [resumoTitulo, setResumoTitulo] = useState("");
  const [resumoDescricao, setResumoDescricao] = useState("");
  const [editingResumo, setEditingResumo] = useState(null);
  const [selectedResumo, setSelectedResumo] = useState(null);

  const [isListening, setIsListening] = useState(false);
  const [tamanhoFonte, setTamanhoFonte] = useState("base");
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!userId) {
      setCarregando(false);
      return;
    }
    loadUserResumos();
  }, [userId, isDemo]);

  const loadUserResumos = async () => {
    if (!userId) return;

    try {
      setLoading(true);

      if (isDemo) {
        const state = demoStorage.getState();
        const mapped = (state.resumos || []).map((r) => ({
          id: r.id,
          titulo: r.titulo || "Sem título",
          descricao: r.descricao || r.conteudo || "",
          data: r.data || r.atualizadoEm || formatarData(new Date()),
          createdAt: r.createdAt || new Date().toISOString(),
        }));
        setResumos(mapped);
        setLoading(false);
        setCarregando(false);
        return;
      }

      const q = query(collection(db, "resumos"), where("userId", "==", userId));

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const loadedResumos = [];
        querySnapshot.forEach((docSnap) => {
          loadedResumos.push({
            id: docSnap.id,
            ...docSnap.data(),
          });
        });
        loadedResumos.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setResumos(loadedResumos);
        setLoading(false);
        setCarregando(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error("Erro ao carregar resumos:", err);
      setError("Falha ao carregar resumos");
      setLoading(false);
      setCarregando(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!userId) {
      setError("Usuário não autenticado");
      return;
    }

    if (!resumoTitulo || !resumoDescricao) {
      setError("Todos os campos são obrigatórios");
      return;
    }

    try {
      setError("");

      if (isDemo) {
        demoStorage.addResumo({
          userId,
          titulo: resumoTitulo,
          descricao: resumoDescricao,
          conteudo: resumoDescricao,
          data: formatarData(new Date()),
          createdAt: new Date().toISOString(),
        });
        await loadUserResumos();
        setModalVisible(false);
        resetForm();
        return;
      }

      await addDoc(collection(db, "resumos"), {
        userId: userId,
        titulo: resumoTitulo,
        descricao: resumoDescricao,
        data: formatarData(new Date()),
        createdAt: new Date().toISOString(),
      });

      setModalVisible(false);
      resetForm();
    } catch (err) {
      console.error("Erro ao salvar resumo:", err);
      setError("Ocorreu um erro ao salvar o resumo!");
    }
  };

  const handleEditClick = (resumo) => {
    setEditingResumo(resumo);
    setResumoTitulo(resumo.titulo);
    setResumoDescricao(resumo.descricao);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setError("Usuário não autenticado");
      return;
    }

    if (!editingResumo) return;

    try {
      if (isDemo) {
        demoStorage.updateResumo(editingResumo.id, {
          titulo: resumoTitulo,
          descricao: resumoDescricao,
          conteudo: resumoDescricao,
          data: formatarData(new Date()),
          atualizadoEm: new Date().toISOString(),
        });
        await loadUserResumos();
        setEditModalVisible(false);
        setEditingResumo(null);
        resetForm();
        return;
      }

      await updateDoc(doc(db, "resumos", editingResumo.id), {
        titulo: resumoTitulo,
        descricao: resumoDescricao,
        data: formatarData(new Date()),
        atualizadoEm: new Date().toISOString(),
      });

      setEditModalVisible(false);
      setEditingResumo(null);
      resetForm();
    } catch (err) {
      console.error("Erro ao editar resumo:", err);
      setError("Ocorreu um erro ao editar o resumo!");
    }
  };

  const handleDeleteResumo = async (resumoId) => {
    if (!userId) {
      setError("Usuário não autenticado");
      return;
    }

    if (!window.confirm("Tem certeza que deseja excluir este resumo?")) {
      return;
    }

    try {
      if (isDemo) {
        demoStorage.deleteResumo(resumoId);
        await loadUserResumos();
        if (selectedResumo?.id === resumoId) {
          setSelectedResumo(null);
          setViewModalVisible(false);
        }
        return;
      }

      await deleteDoc(doc(db, "resumos", resumoId));
      if (selectedResumo?.id === resumoId) {
        setSelectedResumo(null);
        setViewModalVisible(false);
      }
    } catch (err) {
      console.error("Erro ao excluir resumo:", err);
      setError("Ocorreu um erro ao excluir o resumo!");
    }
  };

  const handleViewResumo = (resumo) => {
    setSelectedResumo(resumo);
    setViewModalVisible(true);
  };

  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setEditingResumo(null);
    resetForm();
  };

  const resetForm = () => {
    setResumoTitulo("");
    setResumoDescricao("");
  };

  const formatarData = (date) => {
    const dia = date.getDate().toString().padStart(2, "0");
    const mes = (date.getMonth() + 1).toString().padStart(2, "0");
    return `${dia}/${mes}`;
  };

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Este navegador não suporta a Web Speech API");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          setResumoDescricao((prev) => prev + " " + transcript);
        } else {
          interimTranscript += transcript;
        }
      }
      const liveTextDiv = document.getElementById("live-text");
      if (liveTextDiv) liveTextDiv.innerText = interimTranscript;
    };

    recognitionRef.current = recognition;
  }, []);

  const handleMicClick = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      const liveTextDiv = document.getElementById("live-text");
      if (liveTextDiv) liveTextDiv.innerText = "";
      recognitionRef.current.start();
    }
    setIsListening(!isListening);
  };

  const copiarTexto = async () => {
    if (selectedResumo) {
      const textoCompleto = `${selectedResumo.titulo}\n\n${selectedResumo.descricao}`;
      try {
        await navigator.clipboard.writeText(textoCompleto);
        toast.success("Resumo copiado para a área de transferência!");
      } catch (err) {
        console.error("Erro ao copiar texto: ", err);
        toast.error("Não foi possível copiar o resumo.");
      }
    }
  };

  const alternarTamanhoFonte = () => {
    if (tamanhoFonte === "sm") setTamanhoFonte("base");
    else if (tamanhoFonte === "base") setTamanhoFonte("lg");
    else setTamanhoFonte("sm");
  };

  const getClasseTamanhoFonte = () => {
    switch (tamanhoFonte) {
      case "sm":
        return "text-sm";
      case "base":
        return "text-base";
      case "lg":
        return "text-lg";
      default:
        return "text-base";
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] lg:h-[calc(100vh-72px)] lg:overflow-hidden bg-[#0A0819] text-white p-3 sm:p-4 lg:p-5">
      <div className="max-w-7xl mx-auto h-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 h-full min-h-0">
          <section className="lg:col-span-2 bg-[#292535] rounded-3xl p-5 shadow-2xl border border-[#7763B3]/25 flex flex-col min-h-0 overflow-hidden">
            <h2 className="text-xl font-bold text-[#FBCA4E] mb-3 pb-2 border-b border-gray-600 shrink-0">
              {editingResumo ? "Editar Resumo" : "Novo Resumo"}
            </h2>
            <form
              onSubmit={editingResumo ? handleSaveEdit : handleSave}
              className="flex-1 flex flex-col min-h-0"
            >
              <div className="space-y-3 flex-1 flex flex-col min-h-0">
                <div className="shrink-0">
                  <input
                    type="text"
                    className="w-full bg-[#1D1B2A] border-2 border-gray-600 rounded-xl px-4 py-2.5 text-white text-base placeholder-gray-400 focus:outline-none focus:border-[#FBCA4E] focus:ring-2 focus:ring-[#FBCA4E] focus:ring-opacity-30 transition-all"
                    placeholder="Título do resumo"
                    value={resumoTitulo}
                    onChange={(e) => setResumoTitulo(e.target.value)}
                    maxLength={100}
                  />
                  <div className="flex justify-end mt-0.5">
                    <small className="text-pink-200 text-xs">
                      {resumoTitulo.length}/100
                    </small>
                  </div>
                </div>

                <div className="flex-1 min-h-0 flex">
                  <textarea
                    className="w-full flex-1 bg-[#1D1B2A] border-2 border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-[#FBCA4E] focus:ring-2 focus:ring-[#FBCA4E] focus:ring-opacity-30 transition-all resize-none min-h-[180px] text-sm leading-relaxed scrollbar-custom"
                    placeholder="Digite o conteúdo do resumo aqui..."
                    value={resumoDescricao}
                    onChange={(e) => setResumoDescricao(e.target.value)}
                  />
                </div>

                {isListening && (
                  <div className="p-3 bg-[#423E51] rounded-lg shrink-0">
                    <strong className="text-white text-xs font-semibold">
                      Texto ao vivo:
                    </strong>
                    <div
                      id="live-text"
                      className="mt-1 bg-gray-600 text-gray-200 p-2 rounded min-h-[40px] text-xs"
                    ></div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-end items-center mt-4 pt-3 border-t border-gray-600 shrink-0">
                <button
                  type="button"
                  onClick={handleMicClick}
                  className={`w-full sm:w-36 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                    isListening
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-green-500 hover:bg-green-600"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>Parar</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Gravar</span>
                    </>
                  )}
                </button>

                <div className="flex gap-2.5 w-full sm:w-auto">
                  {editingResumo && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="flex-1 sm:flex-none bg-gray-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#423E51] transition-colors"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!resumoTitulo || !resumoDescricao}
                    className="flex-1 sm:flex-none bg-[#FBCA4E] text-[#1D1B2A] px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#DE9530] transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                  >
                    {editingResumo ? "Atualizar" : "Salvar"} Resumo
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-3 px-4 py-2.5 bg-[#1a1a2e] rounded-xl border-l-4 border-[#3085AA] shrink-0 hidden sm:flex items-center justify-between gap-4">
              <h4 className="text-[#3085AA] text-xs font-semibold shrink-0 inline-flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                Dicas:
              </h4>
              <p className="text-xs text-gray-400 truncate">
                Use títulos claros • Organize em tópicos • Destaque pontos chave • Use a voz para agilizar
              </p>
            </div>
          </section>

          <aside className="lg:col-span-1 bg-[#292535] rounded-3xl p-5 shadow-2xl border border-[#7763B3]/25 flex flex-col min-h-0 overflow-hidden">
            <div className="flex justify-between items-center mb-3 pb-2 border-b-2 border-[#FBCA4E] shrink-0">
              <h3 className="text-lg font-semibold text-[#FBCA4E] m-0">
                Seus Resumos
              </h3>
              <span className="text-xs text-gray-400 bg-[#1a1a2e] px-2.5 py-1 rounded-full">
                {resumos.length} {resumos.length === 1 ? "resumo" : "resumos"}
              </span>
            </div>

            <div className="relative mb-3 shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar resumo..."
                className="w-full h-9 rounded-xl border border-white/10 bg-[#1a1a2e] pl-9 pr-3 text-xs text-white placeholder:text-gray-500 outline-none focus:border-[#FBCA4E]"
              />
            </div>

            {error && (
              <div className="mb-3 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-300 text-sm shrink-0">
                {error}
              </div>
            )}

            <div className="flex-1 overflow-y-auto scrollbar-custom pr-1">
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#FBCA4E] mb-4"></div>
                  <p className="text-gray-400 text-sm">
                    Carregando seus resumos...
                  </p>
                </div>
              ) : resumos.length === 0 ? (
                <div className="text-center py-10 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#FBCB4E]/15 border border-[#FBCB4E]/30 flex items-center justify-center mb-4 text-[#FBCB4E]">
                    <FileText className="w-8 h-8" />
                  </div>
                  <p className="text-gray-300 text-base font-medium mb-1">
                    Nenhum resumo encontrado
                  </p>
                  <p className="text-gray-500 text-xs">
                    Comece criando seu primeiro resumo.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {resumos
                    .filter((r) => {
                      const q = busca.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        r.titulo?.toLowerCase().includes(q) ||
                        r.descricao?.toLowerCase().includes(q)
                      );
                    })
                    .map((resumo) => (
                    <article
                      key={resumo.id}
                      className="bg-[#423E51] rounded-lg p-4 shadow-lg border-l-4 border-pink-300 hover:border-pink-400 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
                      onClick={() => handleViewResumo(resumo)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-[#FBCA4E] font-semibold text-lg flex-1 mr-3">
                          {resumo.titulo}
                        </h3>
                        <span className="bg-blue-800 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
                          {resumo.data}
                        </span>
                      </div>
                      <div className="mb-4">
                        <p className="text-gray-200 text-sm line-clamp-3">
                          {resumo.descricao}
                        </p>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditClick(resumo);
                          }}
                          className="w-8 h-8 bg-[#F29437] text-[#1D1B2A] rounded-full flex items-center justify-center hover:bg-[#D97818] transition-colors"
                          aria-label="Editar resumo"
                        >
                          <img
                            src="IconesSVG/lapis.svg"
                            alt="Editar resumo"
                            className="w-4 h-4"
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteResumo(resumo.id);
                          }}
                          className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-[#A81F1F] transition-colors"
                          aria-label="Excluir resumo"
                        >
                          <img
                            src="IconesSVG/lixeira.svg"
                            alt="Deletar resumo"
                            className="w-4 h-4"
                          />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {viewModalVisible && selectedResumo && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-[#292535] rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden border border-[#423E51]">
            <div className="flex justify-between items-center p-6 border-b border-gray-600">
              <h3 className="text-xl font-bold text-[#FBCA4E]">
                {selectedResumo.titulo}
              </h3>
              <div className="flex items-center space-x-2">
                <span className="bg-blue-800 text-white text-xs px-2 py-1 rounded-full">
                  {selectedResumo.data}
                </span>
                <button
                  onClick={() => setViewModalVisible(false)}
                  className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-[#A81F1F] transition-colors"
                  aria-label="Fechar"
                >
                  <img
                    src="IconesSVG/X.svg"
                    alt="Fechar visualização do resumo"
                    className="w-5"
                  />
                </button>
              </div>
            </div>

            <div className="p-6 h-[400px]">
              <div
                className={`bg-[#1D1B2A] rounded-xl p-6 whitespace-pre-wrap break-words leading-relaxed ${getClasseTamanhoFonte()} overflow-y-auto h-full`}
              >
                {selectedResumo.descricao}
              </div>
            </div>

            <div className="flex justify-between items-center p-6 border-t border-gray-600">
              <button
                onClick={alternarTamanhoFonte}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <img
                  src="IconesSVG/TamanhoTexto.svg"
                  alt="Alterar tamanho do Texto"
                  className="w-5"
                />
                <span>Tamanho</span>
              </button>

              <div className="flex space-x-3">
                <button
                  onClick={copiarTexto}
                  className="bg-[#FBCA4E] text-[#1D1B2A] px-6 py-3 rounded-lg font-semibold hover:bg-[#DE9530] transition-colors flex items-center space-x-2"
                >
                  <img
                    src="IconesSVG/copiar.svg"
                    alt="Copiar"
                    className="w-4 h-4"
                  />
                  <span>Copiar</span>
                </button>

                <button
                  onClick={() => {
                    handleEditClick(selectedResumo);
                    setViewModalVisible(false);
                  }}
                  className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors flex items-center space-x-2"
                >
                  <img
                    src="IconesSVG/lapis.svg"
                    alt="Editar"
                    className="w-4 h-4"
                  />
                  <span>Editar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumoPage;