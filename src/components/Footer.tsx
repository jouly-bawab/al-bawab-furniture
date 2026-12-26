import { Download, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OFFICIAL_ESTABLISHED_YEAR } from '../data/demoCatalog';
import { getText } from '../lib/i18n';
import { sanitizeExternalUrl } from '../lib/validation';

export function Footer() {
  const { locale, navigate, settings, categories } = useStore();
  const isAr = locale === 'ar';
  const t = getText(locale);
  const estYear = settings.establishedYear || OFFICIAL_ESTABLISHED_YEAR;

  const facebook = sanitizeExternalUrl(settings.facebookUrl || '');
  const instagram = sanitizeExternalUrl(settings.instagramUrl || '');
  const tiktok = sanitizeExternalUrl(settings.tiktokUrl || '');
  const hasSocials = Boolean(facebook || instagram || tiktok);

  const footerNote = isAr
    ? settings.footerNoteAr ||
      `تأسست منجرة البواب عام ${estYear}.`
    : settings.footerNoteEn ||
      `Established in ${estYear}.`;

  return (
    <footer className="bg-[#261912] text-[#E8DFD1] mt-20 border-t border-[#3E2A1E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <h2 className="font-display-editorial text-3xl font-bold text-[#FAF7F2]">
              {isAr ? settings.storeNameAr : settings.storeNameEn}
            </h2>
            <p className="text-xs font-medium text-[#C4A574]">
              {isAr
                ? `تأسست منجرة البواب عام ${estYear}. · ${settings.addressAr}`
                : `Established in ${estYear}. · ${settings.addressEn}`}
            </p>
            <p className="text-sm text-[#CBBCA5] leading-relaxed">{footerNote}</p>

            {hasSocials && (
              <div className="flex flex-wrap gap-2 pt-1">
                {facebook && (
                  <a
                    href={facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#E8DFD1] border border-[#5C402E] px-2.5 py-1 hover:border-[#C4A574] transition-colors"
                  >
                    <span>Facebook</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {instagram && (
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#E8DFD1] border border-[#5C402E] px-2.5 py-1 hover:border-[#C4A574] transition-colors"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {tiktok && (
                  <a
                    href={tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#E8DFD1] border border-[#5C402E] px-2.5 py-1 hover:border-[#C4A574] transition-colors"
                  >
                    <span>TikTok</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            <div className="pt-2">
              <a
                href="/api/export-zip"
                download="al-bawab-furniture-source.zip"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#C4A574] hover:text-[#FAF7F2] transition-colors border border-[#5C402E] px-3.5 py-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.actions.downloadZip}</span>
              </a>
            </div>
          </div>

          {/* Ready-to-Buy Categories */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#FAF7F2] tracking-wide">
              {t.footer.sectionsTitle}
            </h3>
            <ul className="space-y-2 text-sm text-[#CBBCA5]">
              {categories.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                    className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                  >
                    {isAr ? cat.nameAr : cat.nameEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Pages */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#FAF7F2] tracking-wide">
              {t.footer.customerCareTitle}
            </h3>
            <ul className="space-y-2 text-sm text-[#CBBCA5]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'custom-request' })}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {t.nav.custom}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'appointments' })}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {t.nav.appointments}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'track' })}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {t.nav.track}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'faq' })}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {t.nav.faq}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact' })}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </li>
            </ul>
          </div>

          {/* Showroom */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#FAF7F2] tracking-wide">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-3 text-sm text-[#CBBCA5]">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#C4A574]" />
                <span>{isAr ? settings.addressAr : settings.addressEn}</span>
              </p>
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center gap-2.5 tabular-nums hover:text-[#FAF7F2] transition-colors"
                dir="ltr"
              >
                <Phone className="w-4 h-4 shrink-0 text-[#C4A574]" />
                <span>{settings.phone}</span>
              </a>
              <p className="flex items-center gap-2.5" dir="ltr">
                <Mail className="w-4 h-4 shrink-0 text-[#C4A574]" />
                <span>{settings.email}</span>
              </p>
              <p className="text-xs text-[#A89681] pt-1">
                {isAr ? settings.hoursAr : settings.hoursEn}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#3E2A1E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A89681]">
          <div className="space-y-1">
            <p>
              © {new Date().getFullYear()} {t.footer.copyright}
            </p>
            <p>{t.footer.universityNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigate({ page: 'privacy' })}
              className="hover:text-[#FAF7F2] cursor-pointer"
            >
              {t.nav.privacy}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'terms' })}
              className="hover:text-[#FAF7F2] cursor-pointer"
            >
              {t.nav.terms}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
