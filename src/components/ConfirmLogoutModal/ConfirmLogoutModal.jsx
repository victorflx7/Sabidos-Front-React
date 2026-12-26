import { LogOut, X } from "lucide-react";

export default function ConfirmLogoutModal({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 px-4 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]"
      onMouseDown={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-modal-title"
        className="relative w-full max-w-sm rounded-3xl border border-[#7763B3]/35 bg-[#1A162C] p-6 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] text-center"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Fechar"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/15 text-red-400">
          <LogOut className="h-6 w-6" />
        </div>

        <h3
          id="logout-modal-title"
          className="text-lg font-bold text-white"
        >
          Sair da conta?
        </h3>
        <p className="mt-1.5 text-sm text-gray-400">
          Você precisará entrar novamente para acessar seus estudos salvos.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-xl border border-white/15 bg-[#292535] text-sm font-semibold text-gray-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 rounded-xl bg-red-500 text-sm font-semibold text-white shadow-md hover:bg-red-600 transition-colors cursor-pointer"
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  );
}
