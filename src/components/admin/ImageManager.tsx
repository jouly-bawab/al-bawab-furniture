import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BUILTIN_GALLERY_ASSETS } from '../../data/demoCatalog';
import {
  describeStorageError,
  StorageUploadFolder,
  uploadImageToStorage,
} from '../../lib/storeService';
import { sanitizeImageUrl } from '../../lib/validation';
import { FurnitureArtwork } from '../FurnitureArtwork';

function GalleryPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}) {
  const { locale } = useStore();
  const isAr = locale === 'ar';
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B140F]/70 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-[#FAF7F2] border border-[#D8CEBF] shadow-2xl">
        <div className="sticky top-0 z-10 bg-white border-b border-[#E5DCCD] px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#241B15]">
              {isAr ? 'مكتبة صور المنجرة الجاهزة' : 'Workshop Image Library'}
            </h3>
            <p className="text-[11px] text-[#7D6C5D]">
              {isAr
                ? 'اختر أي صورة عالية الجودة مضمّنة مباشرة في الموقع'
                : 'Select any bundled high-resolution workshop photo'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6A5B4E] hover:text-[#241B15] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {BUILTIN_GALLERY_ASSETS.map((asset) => (
            <button
              key={asset.url}
              type="button"
              onClick={() => {
                onSelect(asset.url);
                onClose();
              }}
              className="group text-start bg-white border border-[#E5DCCD] hover:border-[#9C7847] transition-colors overflow-hidden cursor-pointer"
            >
              <div className="aspect-square overflow-hidden bg-[#F4EEE4]">
                <img
                  src={asset.url}
                  alt={isAr ? asset.labelAr : asset.labelEn}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <p className="p-2 text-[11px] font-semibold text-[#3E2A1E] truncate">
                {isAr ? asset.labelAr : asset.labelEn}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SingleImageField({
  label,
  value,
  onChange,
  folder,
  artworkFallback = 'coffee-table',
  helperText,
  allowFileUpload = true,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: StorageUploadFolder;
  artworkFallback?: string;
  helperText?: string;
  allowFileUpload?: boolean;
}) {
  const { locale, showToast } = useStore();
  const isAr = locale === 'ar';
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [urlInput, setUrlInput] = useState(value || '');
  const [showLibrary, setShowLibrary] = useState(false);
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');

  const safeValue = sanitizeImageUrl(value);
  const trimmedInput = urlInput.trim();
  const candidateUrl = sanitizeImageUrl(trimmedInput);
  const previewUrl = candidateUrl || safeValue;

  // Keep input synced when value changes externally (e.g. Firestore load, Library pick, Reset Defaults, Remove)
  useEffect(() => {
    setUrlInput(value || '');
    setErrorMsg('');
  }, [value]);

  // Reset image load status whenever the preview target URL changes
  useEffect(() => {
    if (!previewUrl) {
      setPreviewStatus('idle');
    } else {
      setPreviewStatus('loading');
    }
  }, [previewUrl]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setErrorMsg('');
    try {
      const url = await uploadImageToStorage(file, folder);
      onChange(url);
      showToast(isAr ? 'تم رفع الصورة بنجاح' : 'Image uploaded successfully', 'success');
    } catch (err) {
      const msg = describeStorageError(err, isAr);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const validateAndDescribe = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (trimmed.toLowerCase().startsWith('http://')) {
      return isAr
        ? 'يرجى استخدام رابط آمن يبدأ بـ https:// بدلاً من http://'
        : 'Please use a secure image URL starting with https:// instead of http://';
    }
    if (trimmed.length > 1200) {
      return isAr
        ? 'رابط الصورة طويل جداً (الحد الأقصى 1200 حرف).'
        : 'Image URL is too long (maximum 1200 characters).';
    }
    if (!sanitizeImageUrl(trimmed)) {
      return isAr
        ? 'يرجى إدخال رابط صورة صالح يبدأ بـ https://'
        : 'Enter a valid image URL starting with https://';
    }
    return '';
  };

  const handleUrlChange = (nextRaw: string) => {
    setUrlInput(nextRaw);
    const trimmed = nextRaw.trim();
    if (!trimmed) {
      setErrorMsg('');
      return;
    }
    const validationErr = validateAndDescribe(trimmed);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }
    const cleaned = sanitizeImageUrl(trimmed);
    setErrorMsg('');
    if (cleaned !== safeValue) {
      onChange(cleaned);
    }
  };

  const applyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('');
      onChange('');
      return;
    }
    const validationErr = validateAndDescribe(trimmed);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }
    const cleaned = sanitizeImageUrl(trimmed);
    setErrorMsg('');
    onChange(cleaned);
    showToast(
      isAr
        ? 'تم تطبيق رابط الصورة — اضغط "حفظ ونشر" لحفظه في الموقع'
        : 'Image URL applied — click Save & Publish to update the live site',
      'success',
    );
  };

  const clearImage = () => {
    setUrlInput('');
    setErrorMsg('');
    setPreviewStatus('idle');
    onChange('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#3E2A1E]">{label}</label>
        {(safeValue || trimmedInput) && (
          <button
            type="button"
            onClick={clearImage}
            className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>{isAr ? 'إزالة الصورة' : 'Remove'}</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3.5 items-start bg-white border border-[#E5DCCD] p-3">
        {/* Live Preview Frame */}
        <div className="relative w-full sm:w-40 aspect-[4/3] bg-[#F4EEE4] border border-[#E5DCCD] overflow-hidden shrink-0">
          {previewUrl && previewStatus !== 'error' ? (
            <>
              <img
                src={previewUrl}
                alt={label}
                referrerPolicy="no-referrer"
                onLoad={() => setPreviewStatus('loaded')}
                onError={() => setPreviewStatus('error')}
                className="w-full h-full object-cover"
              />
              {previewStatus === 'loading' && (
                <div className="absolute inset-0 bg-[#F4EEE4]/75 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin text-[#9C7847]" />
                </div>
              )}
              {previewStatus === 'loaded' && (
                <span className="absolute bottom-1.5 start-1.5 px-1.5 py-0.5 bg-[#241B15]/80 text-[#FAF7F2] text-[10px] font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#C4A574]" />
                  <span>{isAr ? 'معاينة' : 'Preview'}</span>
                </span>
              )}
            </>
          ) : (
            <FurnitureArtwork
              artworkKey={artworkFallback}
              alt={label}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5 w-full">
          {/* Always-visible Direct Image URL Input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-[#5A4B3E] inline-flex items-center gap-1.5">
              <LinkIcon className="w-3 h-3 text-[#9C7847]" />
              <span>
                {isAr
                  ? 'رابط الصورة المباشر (HTTPS) — يُعرض في المعاينة فوراً'
                  : 'Direct Image URL (HTTPS) — previews instantly'}
              </span>
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                dir="ltr"
                value={urlInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyUrl();
                  }
                }}
                placeholder="https://example.com/photo.jpg"
                className="flex-1 h-9 px-3 border border-[#D8CEBF] bg-[#FAF7F2]/60 text-xs focus:outline-none focus:bg-white focus:border-[#9C7847]"
              />
              <button
                type="button"
                onClick={applyUrl}
                className="h-9 px-3.5 bg-[#9C7847] text-white text-[11px] font-semibold hover:bg-[#856438] transition-colors cursor-pointer shrink-0"
              >
                {isAr ? 'تطبيق الرابط' : 'Apply URL'}
              </button>
            </div>
          </div>

          {/* Secondary Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {allowFileUpload && (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="h-8 px-3 bg-[#3E2A1E] text-[#FAF7F2] text-[11px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#523929] cursor-pointer disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {safeValue
                      ? isAr
                        ? 'استبدال من الجهاز'
                        : 'Replace Upload'
                      : isAr
                        ? 'رفع من الجهاز'
                        : 'Upload Image'}
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowLibrary(true)}
              className="h-8 px-3 border border-[#C9BBAA] text-[#3E2A1E] text-[11px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#F4EEE4] cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{isAr ? 'اختر من مكتبة الصور' : 'Choose from Library'}</span>
            </button>

            {previewUrl && previewStatus === 'loaded' && !errorMsg && (
              <span className="text-[11px] text-[#3E6B48] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isAr
                    ? 'تم تحميل المعاينة — اضغط "حفظ ونشر" لحفظها'
                    : 'Preview loaded — click Save & Publish to persist'}
                </span>
              </span>
            )}
          </div>

          {helperText && <p className="text-[11px] text-[#7D6C5D] leading-relaxed">{helperText}</p>}

          {previewStatus === 'error' && previewUrl && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 leading-relaxed flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                {isAr
                  ? 'تعذر تحميل الصورة من هذا الرابط. تأكد أنه رابط صورة مباشر (مثل .jpg أو .png أو .webp) ومتاح للعرض العام.'
                  : 'Could not load image from this URL. Make sure it is a direct, publicly accessible image link (e.g., .jpg, .png, or .webp).'}
              </span>
            </p>
          )}

          {errorMsg && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 px-2.5 py-1.5 leading-relaxed flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </p>
          )}
        </div>
      </div>

      <GalleryPickerModal
        open={showLibrary}
        onClose={() => setShowLibrary(false)}
        onSelect={(url) => {
          setErrorMsg('');
          onChange(url);
        }}
      />
    </div>
  );
}

export function MultiImageManager({
  images,
  onChange,
  folder = 'products',
  artworkFallback = 'coffee-table',
  maxImages = 8,
}: {
  images: string[];
  onChange: (nextImages: string[]) => void;
  folder?: StorageUploadFolder;
  artworkFallback?: string;
  maxImages?: number;
}) {
  const { locale, showToast } = useStore();
  const isAr = locale === 'ar';
  const addFileRef = useRef<HTMLInputElement | null>(null);
  const replaceFileRef = useRef<HTMLInputElement | null>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);

  const canAddMore = images.length < maxImages;

  const handleUploadMultiple = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = maxImages - images.length;
    const toUpload = files.slice(0, remaining);
    if (toUpload.length === 0) {
      setErrorMsg(
        isAr ? `الحد الأقصى هو ${maxImages} صور للمنتج.` : `Maximum ${maxImages} images allowed.`,
      );
      return;
    }

    setUploading(true);
    setErrorMsg('');
    const uploadedUrls: string[] = [];
    try {
      for (const file of toUpload) {
        const url = await uploadImageToStorage(file, folder);
        uploadedUrls.push(url);
      }
      onChange([...images, ...uploadedUrls].slice(0, maxImages));
      showToast(
        isAr
          ? `تم رفع ${uploadedUrls.length} صورة بنجاح`
          : `Uploaded ${uploadedUrls.length} image(s)`,
        'success',
      );
    } catch (err) {
      const msg = describeStorageError(err, isAr);
      setErrorMsg(msg);
      showToast(msg, 'error');
      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls].slice(0, maxImages));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceSingle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const idx = replaceIndex;
    setReplaceIndex(null);
    if (!file || idx === null || idx < 0 || idx >= images.length) return;

    setUploading(true);
    setErrorMsg('');
    try {
      const url = await uploadImageToStorage(file, folder);
      const next = [...images];
      next[idx] = url;
      onChange(next);
      showToast(isAr ? 'تم استبدال الصورة' : 'Image replaced', 'success');
    } catch (err) {
      const msg = describeStorageError(err, isAr);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    if (!canAddMore) return;
    const cleaned = sanitizeImageUrl(urlInput);
    if (!cleaned) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال رابط صورة صالح يبدأ بـ https://'
          : 'Please enter a valid image URL starting with https://',
      );
      return;
    }
    setErrorMsg('');
    onChange([...images, cleaned]);
    setUrlInput('');
  };

  const makeMain = (idx: number) => {
    if (idx <= 0 || idx >= images.length) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChange(next);
  };

  const move = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const remove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3 bg-white border border-[#E5DCCD] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#241B15]">
            {isAr
              ? `صور المنتج (${images.length} / ${maxImages})`
              : `Product Images (${images.length} / ${maxImages})`}
          </p>
          <p className="text-[11px] text-[#7D6C5D]">
            {isAr
              ? 'الصورة الأولى هي الصورة الرئيسية. يمكنك السحب/الترتيب أو استبدال أي صورة.'
              : 'First image is the main cover photo. Set main, reorder, replace, or delete individual photos.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={addFileRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleUploadMultiple}
            className="hidden"
          />
          <input
            ref={replaceFileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleReplaceSingle}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading || !canAddMore}
            onClick={() => addFileRef.current?.click()}
            className="h-8 px-3 bg-[#3E2A1E] text-[#FAF7F2] text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-[#523929] cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{isAr ? 'رفع صور من الجهاز' : 'Upload Images'}</span>
          </button>
          <button
            type="button"
            disabled={!canAddMore}
            onClick={() => setShowLibrary(true)}
            className="h-8 px-3 border border-[#C9BBAA] text-[#3E2A1E] text-[11px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#F4EEE4] cursor-pointer disabled:opacity-50"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{isAr ? 'اختر من المكتبة' : 'From Library'}</span>
          </button>
        </div>
      </div>

      {/* Add URL row */}
      <div className="flex gap-2">
        <input
          type="url"
          dir="ltr"
          disabled={!canAddMore}
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder={isAr ? 'أو الصق رابط صورة مباشر https://...' : 'Or paste direct image URL https://...'}
          className="flex-1 h-9 px-3 border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#9C7847] disabled:bg-[#F4EEE4]"
        />
        <button
          type="button"
          disabled={!canAddMore}
          onClick={addUrl}
          className="h-9 px-3.5 border border-[#C9BBAA] bg-[#FAF7F2] text-xs font-semibold text-[#3E2A1E] hover:bg-[#EFE8DC] cursor-pointer disabled:opacity-50"
        >
          {isAr ? 'إضافة رابط' : 'Add URL'}
        </button>
      </div>

      {errorMsg && (
        <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 px-3 py-2 leading-relaxed">
          {errorMsg}
        </p>
      )}

      {images.length === 0 ? (
        <div className="flex items-center gap-4 p-4 border border-dashed border-[#D8CEBF] bg-[#FAF7F2]">
          <div className="w-16 h-16 shrink-0 border border-[#E5DCCD] overflow-hidden">
            <FurnitureArtwork artworkKey={artworkFallback} alt="fallback" className="w-full h-full object-cover" />
          </div>
          <p className="text-xs text-[#6A5B4E] leading-relaxed">
            {isAr
              ? 'لم يتم رفع صور بعد — سيظهر الرسم التوضيحي الافتراضي مؤقتاً حتى تضيف صوراً للمنتج.'
              : 'No images added yet — the vector artwork fallback will display until you upload or choose a photo.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((url, idx) => (
            <div
              key={`${url}_${idx}`}
              className={`border overflow-hidden bg-[#FAF7F2] flex flex-col ${
                idx === 0 ? 'border-[#9C7847] ring-1 ring-[#9C7847]' : 'border-[#E5DCCD]'
              }`}
            >
              <div className="relative aspect-square bg-[#F4EEE4] overflow-hidden">
                <FurnitureArtwork
                  artworkKey={artworkFallback}
                  imageUrl={url}
                  alt={`img-${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute top-1.5 start-1.5 px-2 py-0.5 bg-[#3E2A1E]/90 text-[#FAF7F2] text-[10px] font-bold">
                    {isAr ? 'رئيسية' : 'Main'}
                  </span>
                )}
                <span className="absolute top-1.5 end-1.5 px-1.5 py-0.5 bg-white/90 text-[#3E2A1E] text-[10px] font-bold tabular-nums">
                  {idx + 1}
                </span>
              </div>

              <div className="p-1.5 space-y-1 bg-white border-t border-[#E5DCCD]">
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    title={isAr ? 'تحريك قبل' : 'Move earlier'}
                    className="h-7 flex-1 border border-[#E5DCCD] hover:bg-[#F4EEE4] flex items-center justify-center text-[#3E2A1E] disabled:opacity-30 cursor-pointer"
                  >
                    {isAr ? <ArrowRight className="w-3 h-3" /> : <ArrowLeft className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => move(idx, 1)}
                    title={isAr ? 'تحريك بعد' : 'Move later'}
                    className="h-7 flex-1 border border-[#E5DCCD] hover:bg-[#F4EEE4] flex items-center justify-center text-[#3E2A1E] disabled:opacity-30 cursor-pointer"
                  >
                    {isAr ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceIndex(idx);
                      replaceFileRef.current?.click();
                    }}
                    title={isAr ? 'استبدال الصورة' : 'Replace image'}
                    className="h-7 flex-1 border border-[#E5DCCD] hover:bg-[#F4EEE4] flex items-center justify-center text-[#3E2A1E] cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    title={isAr ? 'حذف' : 'Delete'}
                    className="h-7 flex-1 border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => makeMain(idx)}
                    className="w-full h-6 border border-[#DACBB4] bg-[#FAF7F2] hover:bg-[#EFE6D8] text-[10px] font-bold text-[#3E2A1E] inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Star className="w-3 h-3 text-[#9C7847]" />
                    <span>{isAr ? 'تعيين كرئيسية' : 'Set as Main'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <GalleryPickerModal
        open={showLibrary}
        onClose={() => setShowLibrary(false)}
        onSelect={(url) => {
          if (!canAddMore) return;
          setErrorMsg('');
          onChange([...images, url].slice(0, maxImages));
        }}
      />
    </div>
  );
}
