import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useStore } from '../../context/StoreContext';

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { locale } = useStore();
  const isAr = locale === 'ar';

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B140F]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div className="w-full max-w-md bg-[#FAF7F2] border border-[#D8CEBF] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DCCD] bg-white">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-8 h-8 flex items-center justify-center border ${
                variant === 'danger'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-[#F4EEE4] border-[#DACBB4] text-[#3E2A1E]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-[#241B15]">{title}</h3>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="p-1 text-[#6A5B4E] hover:text-[#241B15] cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 text-sm text-[#4D3F33] leading-relaxed">{message}</div>

        <div className="px-5 py-3.5 bg-white border-t border-[#E5DCCD] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="h-9 px-4 border border-[#C9BBAA] text-xs font-semibold text-[#3E2A1E] hover:bg-[#F4EEE4] cursor-pointer disabled:opacity-50"
          >
            {cancelLabel || (isAr ? 'إلغاء' : 'Cancel')}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`h-9 px-4 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
              variant === 'danger'
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'bg-[#3E2A1E] text-[#FAF7F2] hover:bg-[#523929]'
            }`}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel || (isAr ? 'تأكيد' : 'Confirm')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
