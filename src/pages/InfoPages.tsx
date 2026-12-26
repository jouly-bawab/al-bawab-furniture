import { useState } from 'react';
import { ChevronDown, Clock, Heart, Layers, Mail, MapPin, Phone, Ruler, Sparkles } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  OFFICIAL_ADDRESS_AR,
  OFFICIAL_ADDRESS_EN,
  OFFICIAL_ESTABLISHED_YEAR,
  QUALITY_JOINERY_IMAGE,
  WORKSHOP_IMAGE,
} from '../data/demoCatalog';
import { getText } from '../lib/i18n';
import { sanitizeImageUrl } from '../lib/validation';

export function WishlistPage() {
  const { locale, products, wishlist, navigate } = useStore();
  const t = getText(locale);
  const wishedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="border-b border-[#E5DCCD] pb-5">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {t.nav.wishlist}
        </h1>
      </div>
      {wishedProducts.length === 0 ? (
        <div className="bg-white border border-[#E5DCCD] p-14 text-center space-y-4">
          <Heart className="w-8 h-8 mx-auto text-[#9C7847]" />
          <p className="text-lg font-semibold text-[#241B15]">
            {locale === 'ar' ? 'قائمة المفضلة فارغة' : 'Your wishlist is empty'}
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="px-6 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold cursor-pointer"
          >
            {t.actions.shopNow}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AboutPage() {
  const { locale, navigate, settings, homepage } = useStore();
  const isAr = locale === 'ar';
  const estYear = settings.establishedYear || OFFICIAL_ESTABLISHED_YEAR;
  const aboutImg = sanitizeImageUrl(homepage.aboutImageUrl) || WORKSHOP_IMAGE;

  const qualityEyebrow = isAr
    ? homepage.qualityEyebrowAr || DEFAULT_HOMEPAGE_CONTENT.qualityEyebrowAr || ''
    : homepage.qualityEyebrowEn || DEFAULT_HOMEPAGE_CONTENT.qualityEyebrowEn || '';
  const qualityTitle = isAr
    ? homepage.qualityTitleAr || DEFAULT_HOMEPAGE_CONTENT.qualityTitleAr || ''
    : homepage.qualityTitleEn || DEFAULT_HOMEPAGE_CONTENT.qualityTitleEn || '';
  const qualityDesc = isAr
    ? homepage.qualityDescAr || DEFAULT_HOMEPAGE_CONTENT.qualityDescAr || ''
    : homepage.qualityDescEn || DEFAULT_HOMEPAGE_CONTENT.qualityDescEn || '';
  const qualityImg =
    sanitizeImageUrl(homepage.qualityImageUrl || '') ||
    QUALITY_JOINERY_IMAGE ||
    WORKSHOP_IMAGE;

  const craftStages = [
    {
      num: '01',
      icon: Layers,
      title: isAr ? 'اختيار الخامات' : 'Material Selection',
      desc: isAr
        ? 'أخشاب طبيعية منتقاة ومجففة بعناية'
        : 'Carefully selected, kiln-dried solid timber',
    },
    {
      num: '02',
      icon: Ruler,
      title: isAr ? 'دقة القص والتصنيع' : 'Precision Craftsmanship',
      desc: isAr
        ? 'وصلات متقنة وقياسات مضبوطة بالمليمتر'
        : 'Exact joinery and balanced structural proportions',
    },
    {
      num: '03',
      icon: Sparkles,
      title: isAr ? 'التشطيب النهائي' : 'Final Finishing',
      desc: isAr
        ? 'ملمس ناعم وحماية تحافظ على جمال القطعة'
        : 'Refined coats built for daily durability',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-14">
      <div className="space-y-3 border-b border-[#E5DCCD] pb-6">
        <h1 className="font-display-editorial text-4xl sm:text-5xl font-bold text-[#241B15]">
          {isAr ? 'عن منجرة البواب' : 'About Al-Bawab Furniture'}
        </h1>
        <p className="text-base text-[#5A4B3E] leading-relaxed max-w-3xl">
          {isAr
            ? `تأسست منجرة البواب عام ${estYear}. منجرة أردنية متخصصة في تفصيل الأثاث والأعمال الخشبية المخصصة وتصنيع المنتجات الخشبية الجاهزة في ${settings.addressAr || OFFICIAL_ADDRESS_AR}.`
            : `Established in ${estYear}. A Jordanian woodworking studio specializing in custom-made furniture and ready-to-buy solid wood pieces in ${settings.addressEn || OFFICIAL_ADDRESS_EN}.`}
        </p>
      </div>

      <img
        src={aboutImg}
        alt={isAr ? 'ورشة منجرة البواب للأثاث الخشبي' : 'Al-Bawab Furniture workshop'}
        referrerPolicy="no-referrer"
        className="w-full aspect-[16/9] object-cover border border-[#E5DCCD]"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-[#4D3F33] leading-relaxed">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[#241B15]">
            {isAr ? 'رسالتنا' : 'Our Craft Philosophy'}
          </h2>
          <p>
            {isAr
              ? 'نؤمن أن الأثاث الجيد يُصنع ليُورّث لا ليُستبدل. لذلك نختار الأخشاب الطبيعية المجففة بعناية وننفذ كل وصلة بروح الحرفيين الأوائل وأدوات العصر الدقيقة.'
              : 'Good furniture is built to be inherited, not replaced. We select kiln-dried natural hardwood and pair traditional joinery with contemporary precision.'}
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[#241B15]">
            {isAr ? 'تخصصاتنا' : 'Our Specialties'}
          </h2>
          <p>
            {isAr
              ? 'نعمل عبر مسارين واضحين: تفصيل المشاريع الكبيرة (المطابخ الخشبية، غرف النوم والمعيشة والطعام، الأبواب، الخزائن، والمكتبات) حسب القياس، ومتجر إلكتروني لمنتجات خشبية جاهزة بأسعار ثابتة.'
              : 'We operate two clear lines: custom-measured commissions (kitchens, bedrooms, living & dining suites, doors, wardrobes, and libraries) plus a direct shop for ready-to-buy wooden pieces.'}
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[#241B15]">
            {isAr ? 'التزامنا تجاه عملائنا' : 'Our Promise'}
          </h2>
          <p>
            {isAr
              ? 'وضوح تام في الأسعار بالدينار الأردني، متابعة مباشرة لحالة طلبك عبر الإنترنت، وتركيب احترافي على يد فريقنا في جميع محافظات الأردن.'
              : 'Transparent JOD pricing, live online order tracking, and professional in-home installation across all Jordanian governorates.'}
          </p>
        </div>
      </div>

      {/* Dedicated Quality Section — Editable via Admin Dashboard */}
      <section
        aria-labelledby="about-quality-heading"
        className="relative bg-[#231711] text-[#FAF7F2] border border-[#4B3626] overflow-hidden"
      >
        {/* Subtle vertical timber-grain linear texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[repeating-linear-gradient(90deg,#C4A574_0px,#C4A574_1px,transparent_1px,transparent_28px)]"
        />

        {/* Subtle architectural brass corner joinery ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 start-3 w-4 h-4 border-t border-s border-[#C4A574]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 end-3 w-4 h-4 border-t border-e border-[#C4A574]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 start-3 w-4 h-4 border-b border-s border-[#C4A574]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 end-3 w-4 h-4 border-b border-e border-[#C4A574]/60"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-6 sm:p-10 lg:p-12 items-center">
          {/* Photography Column */}
          <div className="lg:col-span-5 relative">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -top-2.5 -start-2.5 bottom-2.5 end-2.5 border border-[#C4A574]/35 pointer-events-none"
            />
            <figure className="relative border border-[#5A4230] bg-[#1A110C] overflow-hidden">
              <img
                src={qualityImg}
                alt={
                  isAr
                    ? 'تفاصيل وصلات خشب الجوز اليدوية وأدوات النجارة الدقيقة'
                    : 'Hand-cut solid walnut dovetail joinery and fine woodworking tools'
                }
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
              <figcaption className="px-4 py-2.5 border-t border-[#3E2C1F] flex items-center justify-between gap-3 text-[11px] text-[#D8C7AF]">
                <span className="truncate">
                  {isAr ? 'تفاصيل الوصلات والخشب الطبيعي' : 'Solid timber & fine joinery'}
                </span>
                <span className="tabular-nums text-[#C4A574] shrink-0">
                  {isAr ? `منذ ${estYear}` : `Est. ${estYear}`}
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Editorial Content Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              {qualityEyebrow && (
                <div className="inline-flex items-center gap-3 text-xs font-semibold tracking-wider text-[#C4A574] uppercase">
                  <span aria-hidden="true" className="w-7 h-px bg-[#C4A574]" />
                  <span>{qualityEyebrow}</span>
                </div>
              )}
              <h2
                id="about-quality-heading"
                className="font-display-editorial text-3xl sm:text-4xl font-bold text-[#FAF7F2] leading-[1.2]"
              >
                {qualityTitle}
              </h2>
            </div>

            <p className="text-[15px] sm:text-base text-[#E7DBC9] leading-[1.9] max-w-2xl">
              {qualityDesc}
            </p>

            {/* Three-Stage Woodworking Detail Strip */}
            <div className="pt-6 border-t border-[#4B3626] grid grid-cols-1 sm:grid-cols-3 gap-5">
              {craftStages.map((stage) => {
                const Icon = stage.icon;
                return (
                  <div
                    key={stage.num}
                    className="space-y-2 border-t border-[#4B3626]/70 pt-4 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0 sm:border-s sm:border-[#4B3626] sm:ps-4 sm:first:border-s-0 sm:first:ps-0"
                  >
                    <div className="flex items-center gap-2 text-[#C4A574]">
                      <span className="text-xs font-bold tabular-nums tracking-widest">
                        {stage.num}
                      </span>
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                    </div>
                    <h3 className="text-sm font-bold text-[#FAF7F2]">{stage.title}</h3>
                    <p className="text-xs text-[#CDBBA3] leading-relaxed">{stage.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'appointments' })}
          className="px-7 py-3.5 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#523929] transition-colors cursor-pointer"
        >
          {isAr ? 'احجز زيارة للمنجرة' : 'Schedule a Workshop Visit'}
        </button>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { locale, settings, navigate } = useStore();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="border-b border-[#E5DCCD] pb-6 space-y-2">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'تواصل معنا' : 'Contact Us'}
        </h1>
        <p className="text-sm text-[#6A5B4E]">
          {locale === 'ar'
            ? 'يسعد فريق منجرة البواب بالإجابة على جميع استفساراتكم حول القطع الجاهزة أو التفصيل الخاص.'
            : 'Our team is happy to answer any questions about catalog items or bespoke commissions.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5DCCD] p-7 space-y-5">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#9C7847] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-[#241B15]">
                {locale === 'ar' ? 'عنوان المعرض والمنجرة' : 'Showroom & Workshop'}
              </h2>
              <p className="text-sm text-[#5A4B3E] mt-1">
                {locale === 'ar' ? settings.addressAr : settings.addressEn}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#9C7847] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-[#241B15]">
                {locale === 'ar' ? 'الهاتف والواتساب' : 'Phone & WhatsApp'}
              </h2>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="text-sm text-[#5A4B3E] mt-1 tabular-nums hover:text-[#3E2A1E] hover:underline inline-block"
                dir="ltr"
              >
                {settings.phone}
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#9C7847] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-[#241B15]">
                {locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}
              </h2>
              <p className="text-sm text-[#5A4B3E] mt-1" dir="ltr">
                {settings.email}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#9C7847] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-[#241B15]">
                {locale === 'ar' ? 'ساعات الدوام' : 'Opening Hours'}
              </h2>
              <p className="text-sm text-[#5A4B3E] mt-1">
                {locale === 'ar' ? settings.hoursAr : settings.hoursEn}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#F2ECE3] border border-[#E5DCCD] p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h2 className="font-display-editorial text-2xl font-bold text-[#241B15]">
              {locale === 'ar' ? 'خدمات سريعة' : 'Quick Actions'}
            </h2>
            <p className="text-sm text-[#5A4B3E] leading-relaxed">
              {locale === 'ar'
                ? 'يمكنك حجز زيارة قياس أو إرسال مخطط تصميم خاص أو متابعة حالة طلبك الحالي مباشرة عبر الموقع.'
                : 'Schedule a measurement visit, send a custom design brief, or track your existing order directly online.'}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'custom-request' })}
              className="py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold cursor-pointer"
            >
              {locale === 'ar' ? 'اطلب تصميمًا خاصًا' : 'Request Custom Design'}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'appointments' })}
              className="py-3 border border-[#3E2A1E] text-[#3E2A1E] text-sm font-semibold cursor-pointer"
            >
              {locale === 'ar' ? 'احجز موعد قياس أو زيارة' : 'Book Appointment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const { locale } = useStore();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const items = [
    {
      qAr: 'هل توفرون التوصيل والتركيب خارج إربد؟',
      aAr: 'نعم، ننطلق من ورشتنا في الحصن، إربد ونوصل ونركّب جميع الطلبات في إربد وعمّان والزرقاء والسلط ومأدبا والعقبة وكافة محافظات المملكة.',
      qEn: 'Do you deliver and assemble outside Irbid?',
      aEn: 'Yes, from our workshop in Al-Husn, Irbid, we deliver and install across Irbid, Amman, Zarqa, Salt, Madaba, Aqaba, and all Jordanian governorates.',
    },
    {
      qAr: 'ما الفرق بين التفصيل حسب الطلب والمنتجات الجاهزة؟',
      aAr: 'المنتجات الخشبية الجاهزة (مثل الطاولات الصغيرة والثريات والرفوف والديكورات والهدايا والمراجيح) لها أبعاد وأسعار ثابتة وتُطلب مباشرة من المتجر. أما المشاريع الكبيرة (المطابخ وغرف النوم والأبواب والخزائن والمكتبات) فتُناقش وتُسعّر بشكل فردي بعد القياس والاستشارة.',
      qEn: 'What is the difference between custom furniture and ready-to-buy products?',
      aEn: 'Ready-to-buy items (small tables, chandeliers, shelves, wall decor, gifts, swings) have fixed dimensions and JOD prices for direct checkout. Large projects (kitchens, bedrooms, doors, wardrobes, libraries) are quoted individually after measurement and consultation.',
    },
    {
      qAr: 'ما هي طريقة الدفع المعتمدة حالياً؟',
      aAr: 'نعتمد حالياً الدفع نقداً عند الاستلام ومعاينة الطلب، بدون الحاجة لأي بطاقات بنكية أو بوابات دفع إلكترونية مدفوعة.',
      qEn: 'What payment method do you accept?',
      aEn: 'We currently offer Cash on Delivery across Jordan so you can inspect your order upon arrival with no card required.',
    },
    {
      qAr: 'كم تستغرق مدة تنفيذ الأثاث المفصّل حسب الطلب؟',
      aAr: 'تستغرق المنتجات الخشبية الجاهزة من 2 إلى 7 أيام عمل، بينما تستغرق المطابخ والخزائن والغرف والأبواب المخصصة من 15 إلى 35 يوم عمل حسب حجم المشروع.',
      qEn: 'How long does custom fabrication take?',
      aEn: 'Ready-to-buy wooden pieces deliver in 2–7 business days, while custom kitchens, wardrobes, bedrooms, and doors take 15–35 business days depending on scope.',
    },
    {
      qAr: 'كيف أتابع حالة طلبي؟',
      aAr: 'استخدم صفحة "تتبع الطلب" وأدخل رقم الطلب الفريد (مثال: ABW-2026-XXXXXX) ورقم الهاتف المستخدم عند الشراء.',
      qEn: 'How can I track my order?',
      aEn: 'Open the Track Order page and enter your unique order number (e.g., ABW-2026-XXXXXX) alongside the phone number used at checkout.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      <div className="border-b border-[#E5DCCD] pb-6 space-y-2">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
        </h1>
      </div>

      <div className="bg-white border border-[#E5DCCD] divide-y divide-[#EAE2D6]">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start font-semibold text-[#241B15] hover:bg-[#FAF7F2] cursor-pointer"
              >
                <span>{locale === 'ar' ? item.qAr : item.qEn}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[#9C7847] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#5A4B3E] leading-relaxed">
                  {locale === 'ar' ? item.aAr : item.aEn}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { locale } = useStore();
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      <div className="border-b border-[#E5DCCD] pb-5">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {isPrivacy
            ? locale === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'
            : locale === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
        </h1>
      </div>

      <div className="bg-white border border-[#E5DCCD] p-7 sm:p-9 space-y-5 text-sm text-[#4D3F33] leading-relaxed">
        {isPrivacy ? (
          locale === 'ar' ? (
            <>
              <p>تحرص منجرة البواب على حماية خصوصية عملائها وبياناتهم الشخصية وفق أفضل الممارسات الأمنية.</p>
              <p>نجمع فقط المعلومات الضرورية لتنفيذ الطلبات أو تنسيق المواعيد أو الرد على طلبات التصميم الخاص، مثل الاسم ورقم الهاتف والمدينة والعنوان.</p>
              <p>تُحفظ بيانات الطلبات والعملاء بشكل محمي داخل قاعدة البيانات ولا يمكن لأي مستخدم آخر الاطلاع عليها. صفحة تتبع الطلب تستخدم مفتاحاً مشفراً لا يعرض أي بيانات شخصية حساسة.</p>
              <p>لا نبيع أو نشارك بيانات عملائنا مع أي جهات تسويقية خارجية.</p>
            </>
          ) : (
            <>
              <p>Al-Bawab Furniture protects customer privacy and personal records with strict database access controls.</p>
              <p>We only collect details needed to fulfill orders, schedule measurements, or quote custom commissions (name, phone number, city, and address).</p>
              <p>Order tracking operates through a SHA-256 keyed status projection that exposes zero personal names, phone numbers, or street addresses.</p>
              <p>We never sell or share customer data with third-party advertisers.</p>
            </>
          )
        ) : locale === 'ar' ? (
          <>
            <p>جميع الأسعار المعروضة في المتجر هي بالدينار الأردني (JOD) وتشمل وصف المواد والأبعاد التقريبية لكل قطعة.</p>
            <p>طريقة الدفع المعتمدة هي الدفع عند الاستلام بعد استلام الطلب والتأكد من سلامته. للمشاريع المفصلة حسب الطلب قد يُطلب تأكيد نهائي للمقاسات والمواد قبل بدء التصنيع.</p>
            <p>المنتجات الموسومة بعبارة «منتج تجريبي» مخصصة لعرض المشروع الجامعي ويمكن للإدارة تعديلها أو حذفها في أي وقت.</p>
            <p>يُراعى في المنتجات المصنوعة من الخشب الطبيعي أن درجة العروق والتعرق اللوني تختلف بشكل طبيعي وجميل من لوح إلى آخر.</p>
          </>
        ) : (
          <>
            <p>All prices displayed in the store are denominated in Jordanian Dinars (JOD) alongside materials and approximate dimensions.</p>
            <p>Orders are placed with Cash on Delivery. Custom fabricated commissions require final measurement and material confirmation before workshop production begins.</p>
            <p>Items labeled as Demo are included for university demonstration and can be edited or removed at any time by the administrator.</p>
            <p>Because solid wood is a natural material, subtle grain and tone variations are inherent hallmarks of authentic craftsmanship.</p>
          </>
        )}
      </div>
    </div>
  );
}
