import React, { useState, useEffect } from "react";
import { User, Mail, LogOut, Camera, Upload, Sparkles, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContexts";
import { useToast } from "../../context/ToastContext";
import ConfirmLogoutModal from "../../components/ConfirmLogoutModal/ConfirmLogoutModal";
import { supabase } from "../../services/supabaseClient";
import { db } from "../../firebase/FirebaseConfig";
import { doc, updateDoc, getDoc } from "firebase/firestore";

const UserProfile = () => {
  const { currentUser, backendUser, logout, isDemo } = useAuth();
  const toast = useToast();
  const [image, setImage] = useState(null);
  const [fotoPerfilUrl, setFotoPerfilUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Hook sempre antes de qualquer return condicional
  useEffect(() => {
    if (!currentUser) return;

    const getFoto = async () => {
      try {
        const userRef = doc(db, "usuarios", currentUser.uid);
        const snapshot = await getDoc(userRef);

        if (snapshot.exists() && snapshot.data().fotoPerfilUrl) {
          setFotoPerfilUrl(snapshot.data().fotoPerfilUrl);
        }
      } catch (err) {
        console.error("Erro ao carregar foto:", err);
      }
    };

    getFoto();
  }, [currentUser]);

  if (!currentUser && !backendUser) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-72px)] text-gray-400">
        Carregando perfil...
      </div>
    );
  }

  const displayData = {
    name: backendUser?.name || currentUser?.displayName || "Estudante Sabido",
    bio: backendUser?.bio || "",
    photoURL: fotoPerfilUrl || currentUser?.photoURL || "",
    email: backendUser?.email || currentUser?.email || "Conta local",
    role: backendUser?.role || (isDemo ? "Demo" : "Estudante"),
  };

  const initials = displayData.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  const uploadImage = async () => {
    if (!image || !currentUser?.uid) {
      toast.info("Selecione uma imagem primeiro.");
      return;
    }

    setLoading(true);
    try {
      const fileExt = image.name.split(".").pop();
      const fileName = `${currentUser.uid}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("imagens")
        .upload(fileName, image);

      if (uploadError) {
        toast.error("Erro ao subir imagem: " + uploadError.message);
        return;
      }

      const { data } = supabase.storage.from("imagens").getPublicUrl(fileName);
      const publicUrl = data.publicUrl;
      setFotoPerfilUrl(publicUrl);

      const userRef = doc(db, "usuarios", currentUser.uid);
      await updateDoc(userRef, {
        fotoPerfilUrl: publicUrl,
      });

      setImage(null);
      toast.success("Foto de perfil atualizada!");
    } catch (err) {
      console.error("Erro ao atualizar foto:", err);
      toast.error("Não foi possível atualizar a foto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] px-4 sm:px-6 lg:px-10 py-8 flex items-start justify-center">
      <div className="w-full max-w-3xl rounded-3xl border border-[#7763B3]/35 bg-[#292535]/90 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)] backdrop-blur-xl overflow-hidden">
        {/* Capa */}
        <div className="relative h-40 sm:h-48 overflow-hidden bg-gradient-to-r from-[#3B2868] via-[#292535] to-[#1A1A2E]">
          <img
            src="/profileBg.jpeg"
            alt=""
            className="h-full w-full object-cover opacity-55"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#292535] via-transparent to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            {isDemo && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FBCB4E]/40 bg-[#FBCB4E]/15 px-3 py-1 text-xs font-semibold text-[#FBCB4E] backdrop-blur-sm">
                <Sparkles className="h-3 w-3" />
                Modo demo
              </span>
            )}
            <span className="rounded-full border border-white/15 bg-[#0A0819]/60 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm uppercase tracking-wider">
              {displayData.role}
            </span>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="px-6 sm:px-8 pb-8">
          <div className="relative -mt-14 mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              {/* Avatar com upload */}
              <div className="relative p-[2.5px] rounded-full bg-gradient-to-br from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8]">
                <label className="relative flex h-28 w-28 rounded-full overflow-hidden cursor-pointer group bg-[#1A162C]">
                  {displayData.photoURL ? (
                    <img
                      src={displayData.photoURL}
                      alt="Avatar"
                      className="w-full h-full object-cover group-hover:opacity-75 transition"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#1A162C] text-2xl font-bold text-white">
                      {initials || <User className="h-12 w-12 text-gray-400" />}
                    </div>
                  )}

                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="h-6 w-6 text-white" />
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              {image && (
                <button
                  type="button"
                  onClick={uploadImage}
                  disabled={loading}
                  className="mb-2 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5E62] via-[#9B5DE5] to-[#00B4D8] px-4 py-2 text-xs font-semibold text-white shadow-md hover:brightness-110 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>{loading ? "Enviando..." : "Salvar foto"}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="mb-2 inline-flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair da conta</span>
            </button>
          </div>

          {/* Dados do usuário */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-[#1A1A2E] p-4">
              <p className="text-xs font-medium text-[#FBCB4E] mb-1">
                Nome completo
              </p>
              <p className="text-lg font-bold text-white truncate">
                {displayData.name}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#1A1A2E] p-4">
              <p className="text-xs font-medium text-[#FBCB4E] mb-1">E-mail</p>
              <p className="flex items-center gap-2 text-sm font-medium text-gray-200 truncate">
                <Mail className="h-4 w-4 text-[#38BDF8] shrink-0" />
                <span className="truncate">{displayData.email}</span>
              </p>
            </div>

            <div className="md:col-span-2 rounded-2xl border border-white/10 bg-[#1A1A2E] p-4">
              <p className="text-xs font-medium text-[#FBCB4E] mb-1">
                Sobre mim
              </p>
              <p className="text-sm text-gray-300 leading-relaxed">
                {displayData.bio || (
                  <span className="italic text-gray-500">
                    Nenhuma descrição fornecida ainda.
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={async () => {
          setLogoutModalOpen(false);
          await logout();
        }}
      />
    </div>
  );
};

export default UserProfile;
