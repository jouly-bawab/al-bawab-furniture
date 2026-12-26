import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  Compass,
  Hammer,
  Layers,
  MapPin,
  Phone,
  Ruler,
  ShoppingBag,
} from 'lucide-react';
import { FurnitureArtwork } from '../components/FurnitureArtwork';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  CUSTOM_FURNITURE_SERVICES,
  HERO_IMAGE,
  OFFICIAL_ESTABLISHED_YEAR,
  SAMPLE_TESTIMONIALS,
  WORKSHOP_IMAGE,
} from '../data/demoCatalog';
import { getText } from '../lib/i18n';
import { sanitizeImageUrl } from '../lib/validation';
import { ButtonTarget } from '../types/store';

export function HomePage() {
  const { locale, navigate, settings, homepage, categories, products, catalogLoading } = useStore();
  const t = getText(locale);
  const DirArrow = locale === 'ar' ? ArrowLeft : ArrowRight;
  const estYear = settings.establishedYear || OFFICIAL_ESTABLISHED_YEAR;
  const heroImg = sanitizeImageUrl(homepage.heroImageUrl) || HERO_IMAGE;
  const aboutImg = sanitizeImageUrl(homepage.aboutImageUrl) || WORKSHOP_IMAGE;
  const customBannerImg = sanitizeImageUrl(homepage.customSectionImageUrl);
  const promoImg = sanitizeImageUrl(homepage.promoBannerImageUrl);

  const navigateTarget = (target: ButtonTarget) => {
    navigate({ page: target });
  };

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);
  const displayFeatured = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);

  const pillars = [
    {
      id: 'quality',
      icon: Hammer,
      titleAr: 'جودة في التصنيع',
      titleEn: 'Quality Craftsmanship',
      descAr: 'نهتم بأدق التفاصيل.',
      descEn: 'We care about every detail.',
    },
    {
      id: 'custom',
      icon: Ruler,
      titleAr: 'تفصيل حسب الطلب',
      titleEn: 'Custom-made Furniture',
      descAr: 'تصاميم تناسب ذوقك ومساحتك.',
      descEn: 'Designs that fit your style and space.',
    },
    {
      id: 'materials',
      icon: Layers,
      titleAr: 'مواد مختارة بعناية',
      titleEn: 'Carefully Selected Materials',
      descAr: 'لنتيجة متينة وجميلة.',
      descEn: 'For lasting beauty and durability.',
    },
    {
      id: 'experience',
      icon: Award,
      titleAr: `خبرة من ${estYear}`,
      titleEn: `Experience Since ${estYear}`,
      descAr: 'حرفة وإتقان وثقة.',
      descEn: 'Skill, craftsmanship, and trust.',
    },
  ];

  const consultationHighlights = locale === 'ar'
    ? [
        'زيارة المعرض والمنجرة في الحصن، إربد لمشاهدة عينات الأخشاب والتشطيبات',
        'زيارة قياس منزلية دقيقة لأخذ الأبعاد الفعلية للغرفة أو المطبخ',
        'استشارة تصميمية شاملة ومناقشة الألوان والخامات والتقسيمات الداخلية',
        'تسعير واضح ومخصص لكل مشروع بناءً على المقاسات والمتطلبات المختارة',
      ]
    : [
        'Showroom and workshop visits in Al-Husn, Irbid to inspect timber samples firsthand',
        'Accurate on-site home measurements tailored to your exact room or kitchen',
        'Design consultations covering wood species, finishes, colors, and internal layouts',
        'Individual custom pricing prepared according to your specifications and dimensions',
      ];

  const telHref = `tel:${settings.phone.replace(/\s+/g, '')}`;

  return (
    <div className="space-y-20 md:space-y-28">
      {/* 1. Architectural Hero Section */}
      <section className="relative min-h-[560px] lg:min-h-[650px] flex items-end overflow-hidden bg-[#261912]">
        <img
          src={heroImg}
          alt={locale === 'ar' ? settings.storeNameAr : settings.storeNameEn}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E140E]/92 via-[#1E140E]/50 to-[#1E140E]/20" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="max-w-2xl space-y-6 text-[#FAF7F2]">
            <p className="text-xs sm:text-sm font-medium text-[#E5C99A] tracking-wide">
              {locale === 'ar'
                ? `${settings.storeNameAr} · ${settings.addressAr} · منذ ${estYear}`
                : `${settings.storeNameEn} · ${settings.addressEn} · Est. ${estYear}`}
            </p>
            <h1 className="font-display-editorial text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.15] tracking-tight">
              {locale === 'ar' ? homepage.heroTitleAr : homepage.heroTitleEn}
            </h1>
            <p className="text-base sm:text-lg text-[#EDE4D8] leading-relaxed max-w-xl">
              {locale === 'ar' ? homepage.heroSubtitleAr : homepage.heroSubtitleEn}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigateTarget(homepage.heroPrimaryTarget)}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#FAF7F2] text-[#261912] text-sm font-bold hover:bg-[#E8DFD1] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{locale === 'ar' ? homepage.heroPrimaryBtnAr : homepage.heroPrimaryBtnEn}</span>
                <DirArrow className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTarget(homepage.heroSecondaryTarget)}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-transparent border border-[#FAF7F2]/80 text-[#FAF7F2] text-sm font-semibold hover:bg-[#FAF7F2]/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{locale === 'ar' ? homepage.heroSecondaryBtnAr : homepage.heroSecondaryBtnEn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Service Orientation Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 md:-mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 border border-[#DED3C0] shadow-sm overflow-hidden">
          <a
            href="#custom-furniture-section"
            className="bg-[#261912] text-[#FAF7F2] p-6 sm:p-7 flex items-center justify-between gap-4 hover:bg-[#332219] transition-colors"
          >
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-[#D6B98C] tracking-wide">
                {locale === 'ar' ? 'المسار الأول · مشاريع وتخطيط' : 'Service 01 · Bespoke Projects'}
              </p>
              <h2 className="text-xl font-bold">
                {locale === 'ar' ? 'تفصيل حسب الطلب' : 'Custom Furniture'}
              </h2>
              <p className="text-xs text-[#DDD0BE]">
                {locale === 'ar'
                  ? 'مطابخ، غرف نوم ومعيشة وطعام، أبواب، خزائن، ومكتبات — تُسعّر بعد القياس والاستشارة.'
                  : 'Kitchens, bedrooms, living & dining suites, doors, wardrobes, and libraries — priced per measurement.'}
              </p>
            </div>
            <DirArrow className="w-5 h-5 text-[#D6B98C] shrink-0" />
          </a>

          <a
            href="#ready-products-section"
            className="bg-white text-[#241B15] p-6 sm:p-7 flex items-center justify-between gap-4 border-t md:border-t-0 md:border-s border-[#DED3C0] hover:bg-[#FAF7F2] transition-colors"
          >
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-[#9C7847] tracking-wide">
                {locale === 'ar' ? 'المسار الثاني · شراء مباشر' : 'Service 02 · Direct Checkout'}
              </p>
              <h2 className="text-xl font-bold">
                {locale === 'ar' ? 'منتجات خشبية جاهزة' : 'Ready-to-Buy Wooden Products'}
              </h2>
              <p className="text-xs text-[#6A5B4E]">
                {locale === 'ar'
                  ? 'طاولات صغيرة، ثريات، رفوف، ديكور حائط، هدايا، ومراجيح خارجية بأسعار ثابتة وشراء فوري.'
                  : 'Small tables, chandeliers, shelves, wall decor, gifts, and outdoor swings priced in JOD.'}
              </p>
            </div>
            <DirArrow className="w-5 h-5 text-[#9C7847] shrink-0" />
          </a>
        </div>
      </section>

      {/* 2. SECTION A: CUSTOM FURNITURE — تفصيل حسب الطلب */}
      <section
        id="custom-furniture-section"
        className="bg-[#261912] text-[#FAF7F2] py-16 lg:py-24 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#4A372B] pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold text-[#E5C99A] tracking-wide">
                {locale === 'ar' ? homepage.customSectionEyebrowAr : homepage.customSectionEyebrowEn}
              </p>
              <h2 className="font-display-editorial text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                {locale === 'ar' ? homepage.customSectionTitleAr : homepage.customSectionTitleEn}
              </h2>
              <p className="text-sm sm:text-base text-[#E2D5C2] leading-relaxed max-w-2xl">
                {locale === 'ar' ? homepage.customSectionDescAr : homepage.customSectionDescEn}
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'custom-request' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FAF7F2] text-[#261912] text-sm font-bold hover:bg-[#E8DFD1] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Ruler className="w-4 h-4" />
                <span>{t.actions.requestCustom}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'appointments' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#C4A574] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3E2A1E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <CalendarDays className="w-4 h-4" />
                <span>{t.actions.bookVisit}</span>
              </button>
            </div>
          </div>

          {customBannerImg && (
            <div className="overflow-hidden border border-[#4A372B] max-h-[340px]">
              <img
                src={customBannerImg}
                alt={locale === 'ar' ? homepage.customSectionTitleAr : homepage.customSectionTitleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[340px] object-cover"
              />
            </div>
          )}

          {/* 8 Custom Furniture Services Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CUSTOM_FURNITURE_SERVICES.map((service) => (
              <div
                key={service.id}
                className="bg-[#332219] border border-[#4A372B] flex flex-col overflow-hidden group"
              >
                <div className="overflow-hidden">
                  <FurnitureArtwork
                    imageUrl={service.imageUrl}
                    artworkKey={service.artworkKey}
                    alt={locale === 'ar' ? service.titleAr : service.titleEn}
                    aspectClassName="aspect-[4/3]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#FAF7F2]">
                      {locale === 'ar' ? service.titleAr : service.titleEn}
                    </h3>
                    <p className="text-xs text-[#D6C6AE] leading-relaxed">
                      {locale === 'ar' ? service.descAr : service.descEn}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#4A372B] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#E5C99A]">
                      {locale === 'ar' ? 'تسعير حسب القياس' : 'Quoted per measurement'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'custom-request' })}
                      className="text-xs font-semibold text-[#FAF7F2] hover:text-[#E5C99A] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      {locale === 'ar' ? 'اطلب تفصيلًا' : 'Inquire'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Consultation & Planning Explanation Bar */}
          <div className="bg-[#1E140E] border border-[#4A372B] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <h3 className="font-display-editorial text-2xl sm:text-3xl font-bold text-[#FAF7F2]">
                {locale === 'ar'
                  ? 'كيف نبدأ مشروع التفصيل الخاص بك؟'
                  : 'How Custom Commissions Work'}
              </h3>
              <p className="text-sm text-[#D6C6AE] leading-relaxed">
                {locale === 'ar'
                  ? 'نحرص في منجرة البواب على مناقشة كل تفصيلة قبل البدء بالتصنيع، لضمان تطابق العمل مع مساحتك وذوقك وميزانيتك.'
                  : 'We walk through every specification before production begins so the finished woodwork fits your space, taste, and budget precisely.'}
              </p>
            </div>
            <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {consultationHighlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#EDE4D8] leading-relaxed">
                  <Check className="w-4 h-4 text-[#E5C99A] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. SECTION B: READY-TO-BUY WOODEN PRODUCTS — منتجات خشبية جاهزة */}
      <section
        id="ready-products-section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 scroll-mt-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5DCCD] pb-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold text-[#9C7847] tracking-wide">
              {locale === 'ar' ? homepage.readySectionEyebrowAr : homepage.readySectionEyebrowEn}
            </p>
            <h2 className="font-display-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B15]">
              {locale === 'ar' ? homepage.readySectionTitleAr : homepage.readySectionTitleEn}
            </h2>
            <p className="text-sm sm:text-base text-[#5A4B3E] leading-relaxed">
              {locale === 'ar' ? homepage.readySectionDescAr : homepage.readySectionDescEn}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t.actions.shopNow}</span>
            <DirArrow className="w-4 h-4" />
          </button>
        </div>

        {/* 7 Ready-to-Buy Categories Grid */}
        <div className="space-y-5">
          <h3 className="text-lg font-bold text-[#241B15]">
            {locale === 'ar' ? 'أقسام المنتجات الجاهزة' : 'Ready-to-Buy Categories'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                className={`group text-start bg-white border border-[#EAE2D6] overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="relative overflow-hidden">
                  <FurnitureArtwork
                    imageUrl={cat.imageUrl}
                    artworkKey={cat.artworkKey}
                    alt={locale === 'ar' ? cat.nameAr : cat.nameEn}
                    aspectClassName={idx === 0 ? 'aspect-[16/9] lg:aspect-[16/7]' : 'aspect-[4/3]'}
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-base font-bold text-[#241B15] group-hover:text-[#5C402E] transition-colors truncate">
                      {locale === 'ar' ? cat.nameAr : cat.nameEn}
                    </h4>
                    <p className="text-xs text-[#6A5B4E] line-clamp-1 mt-0.5">
                      {locale === 'ar' ? cat.descriptionAr : cat.descriptionEn}
                    </p>
                  </div>
                  <DirArrow className="w-4 h-4 text-[#9C7847] shrink-0 transition-transform group-hover:-translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Featured Ready-to-Buy Products */}
        <div className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h3 className="text-xl sm:text-2xl font-bold text-[#241B15]">
              {locale === 'ar' ? 'منتجات جاهزة مختارة' : 'Featured Ready-to-Buy Pieces'}
            </h3>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E2A1E] hover:text-[#9C7847] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{locale === 'ar' ? 'عرض جميع المنتجات الجاهزة' : 'View all ready-to-buy products'}</span>
              <DirArrow className="w-4 h-4" />
            </button>
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white border border-[#EAE2D6] h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {displayFeatured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Optional Promotional Banner (controlled from Admin → Homepage) */}
      {homepage.promoBannerEnabled && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#2C1F17] text-[#FAF7F2] border border-[#4A372B] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center gap-4">
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold leading-tight">
                {locale === 'ar' ? homepage.promoBannerTitleAr : homepage.promoBannerTitleEn}
              </h2>
              <p className="text-sm sm:text-base text-[#E2D5C2] leading-relaxed max-w-xl">
                {locale === 'ar' ? homepage.promoBannerDescAr : homepage.promoBannerDescEn}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigateTarget(homepage.promoBannerTarget)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#FAF7F2] text-[#261912] text-sm font-bold hover:bg-[#E8DFD1] transition-colors cursor-pointer"
                >
                  <span>{locale === 'ar' ? homepage.promoBannerBtnAr : homepage.promoBannerBtnEn}</span>
                  <DirArrow className="w-4 h-4" />
                </button>
              </div>
            </div>
            {promoImg && (
              <div className="lg:col-span-5 min-h-[240px] max-h-[380px] overflow-hidden">
                <img
                  src={promoImg}
                  alt={locale === 'ar' ? homepage.promoBannerTitleAr : homepage.promoBannerTitleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. About the Workshop & Craftsmanship */}
      <section className="bg-[#F2ECE3] border-y border-[#E5DCCD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 overflow-hidden">
              <img
                src={aboutImg}
                alt={locale === 'ar' ? 'ورشة منجرة البواب في الحصن، إربد' : 'Al-Bawab woodworking workshop in Al-Husn, Irbid'}
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[320px] max-h-[540px] object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#9C7847] tracking-wide">
                  {locale === 'ar' ? homepage.aboutEyebrowAr : homepage.aboutEyebrowEn}
                </p>
                <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-[#241B15] leading-tight">
                  {locale === 'ar' ? homepage.aboutTitleAr : homepage.aboutTitleEn}
                </h2>
                <p className="text-sm sm:text-base text-[#5A4B3E] leading-relaxed">
                  {locale === 'ar' ? homepage.aboutDescAr : homepage.aboutDescEn}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-6 border-t border-[#DED3C0]">
                {pillars.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="bg-[#FAF7F2] border border-[#E2D8C8] p-4 flex items-start gap-3.5 transition-colors hover:border-[#C4A574] hover:bg-white"
                  >
                    <div className="w-9 h-9 shrink-0 bg-[#F2ECE3] border border-[#E5DCCD] flex items-center justify-center text-[#9C7847]">
                      <pillar.icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-sm font-bold text-[#241B15] leading-snug">
                        {locale === 'ar' ? pillar.titleAr : pillar.titleEn}
                      </h3>
                      <p className="text-xs text-[#6A5B4E] leading-relaxed">
                        {locale === 'ar' ? pillar.descAr : pillar.descEn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'appointments' })}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold hover:bg-[#5C402E] transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>{t.actions.bookVisit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#3E2A1E] text-[#3E2A1E] text-sm font-semibold hover:bg-[#3E2A1E] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  <span>{t.nav.about}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Custom Furniture Process Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-[#241B15]">
            {locale === 'ar' ? 'رحلة تنفيذ الأثاث المفصّل خطوة بخطوة' : 'Our Custom Woodworking Process'}
          </h2>
          <p className="text-sm text-[#6A5B4E] leading-relaxed">
            {locale === 'ar'
              ? 'أربع خطوات واضحة لتحويل فكرتك أو مخططك إلى قطعة خشبية متقنة ومقاسة بدقة لمنزلك.'
              : 'Four transparent stages turning your sketch or reference photograph into bespoke solid wood furniture.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border border-[#E5DCCD] bg-white divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#E5DCCD]">
          {[
            {
              step: '01',
              titleAr: 'الطلب والصورة المرجعية',
              titleEn: 'Brief & Reference',
              descAr: 'أرسل وصف المشروع أو صورة مرجعية والمقاسات التقريبية عبر نموذج التفصيل الخاص.',
              descEn: 'Share your project brief, reference image, and approximate dimensions online.',
            },
            {
              step: '02',
              titleAr: 'القياس والاستشارة واختيار الخشب',
              titleEn: 'Measure & Consultation',
              descAr: 'نلتقي في المعرض بالحصن أو نزور موقعك لأخذ القياسات ومناقشة الألوان والخامات والسعر.',
              descEn: 'Meet at our Al-Husn showroom or request an on-site visit to review timber, finishes, and quote.',
            },
            {
              step: '03',
              titleAr: 'التنفيذ اليدوي بالمنجرة',
              titleEn: 'Workshop Fabrication',
              descAr: 'يعمل نجّارونا على القص والتعشيق والصنفرة والتشطيب بالزيوت والدهانات عالية الجودة.',
              descEn: 'Our craftsmen cut, join, sand, and finish each component inside our Al-Husn, Irbid workshop.',
            },
            {
              step: '04',
              titleAr: 'التوصيل والتركيب النهائي',
              titleEn: 'Delivery & Installation',
              descAr: 'ننقل الأثاث بأمان ونركبه في بيتك مع فحص شامل للأبواب والأدراج والتشطيب قبل التسليم.',
              descEn: 'Safe transport and full assembly with alignment checks on every door and drawer.',
            },
          ].map((item) => (
            <div key={item.step} className="p-6 lg:p-7 space-y-3">
              <p className="text-xs font-semibold text-[#9C7847] tabular-nums">{item.step}.</p>
              <h3 className="text-base font-bold text-[#241B15]">
                {locale === 'ar' ? item.titleAr : item.titleEn}
              </h3>
              <p className="text-sm text-[#6A5B4E] leading-relaxed">
                {locale === 'ar' ? item.descAr : item.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Client Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[#E5DCCD] pb-5 space-y-1">
          <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-[#241B15]">
            {locale === 'ar' ? 'آراء عملائنا في الأردن' : 'Words from Jordanian Homes'}
          </h2>
          <p className="text-xs text-[#7D6C5D]">
            {locale === 'ar'
              ? 'نماذج تقييمات توضيحية لأغراض عرض المشروع الجامعي.'
              : 'Sample client feedback entries displayed for university presentation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="bg-white border border-[#EAE2D6] p-7 flex flex-col justify-between gap-6"
            >
              <p className="text-sm sm:text-base text-[#3E2A1E] leading-relaxed">
                «{locale === 'ar' ? item.quoteAr : item.quoteEn}»
              </p>
              <footer className="pt-4 border-t border-[#F0EAE0] space-y-0.5">
                <p className="text-sm font-bold text-[#241B15]">
                  {locale === 'ar' ? item.nameAr : item.nameEn}
                </p>
                <p className="text-xs text-[#6A5B4E]">
                  {locale === 'ar' ? item.cityAr : item.cityEn} · {locale === 'ar' ? item.projectAr : item.projectEn}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 7. Direct Showroom & Contact Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#3E2A1E] text-[#FAF7F2] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold leading-tight">
              {locale === 'ar' ? homepage.contactStripTitleAr : homepage.contactStripTitleEn}
            </h2>
            <p className="text-sm sm:text-base text-[#E2D5C2] leading-relaxed">
              {locale === 'ar' ? homepage.contactStripDescAr : homepage.contactStripDescEn}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#D6C6AE]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#C4A574]" />
                {locale === 'ar' ? settings.addressAr : settings.addressEn}
              </span>
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 tabular-nums hover:text-[#FAF7F2] transition-colors"
                dir="ltr"
              >
                <Phone className="w-4 h-4 text-[#C4A574]" />
                {settings.phone}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'custom-request' })}
              className="px-6 py-3.5 bg-[#FAF7F2] text-[#261912] text-sm font-bold hover:bg-[#E8DFD1] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.actions.requestCustom}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'appointments' })}
              className="px-6 py-3.5 border border-[#C4A574] text-[#FAF7F2] text-sm font-semibold hover:bg-[#5C402E] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.actions.bookVisit}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
