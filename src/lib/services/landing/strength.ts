import type { Locale } from "@/components/i18n/LanguageContext";
import { blogPostPath } from "@/lib/blog/slug";
import { isPrunedBlog } from "@/lib/blog/prune";
import type { LandingKey } from "./types";

export type StrengthGuide = { slug: string; label: string };
export type StrengthPage = { key: LandingKey; label: string };

export type StrengthCopy = {
  whoHeading: string;
  who: string[];
  processHeading: string;
  process: string[];
  aftercareHeading?: string;
  aftercare?: string[];
  healingHeading: string;
  healing: string[];
  pagesHeading: string;
  pages: StrengthPage[];
  guidesHeading: string;
  guides: StrengthGuide[];
  faqs: Array<{ q: string; a: string }>;
};

const ADDRESS = {
  en: "Street address shared at booking.",
  es: "La dirección se comparte al reservar.",
  tl: "Ibinibigay ang address pag nag-book.",
  pa: "ਪਤਾ ਬੁਕਿੰਗ ਵੇਲੇ ਦੱਸਿਆ ਜਾਂਦਾ ਹੈ।",
  ar: "العنوان يُشارك عند الحجز.",
} as const;

type Pack = Record<Locale, StrengthCopy>;

const powder: Pack = {
  en: {
    whoHeading: "Who soft powder brows are for",
    who: [
      `Soft powder brows are a machine-shaded, semi-permanent fill. The healed look is soft makeup, not drawn hair strokes. Marinelle Trevino does the appointment herself. ${ADDRESS.en}`,
      "It is for brows that are sparse, uneven, or over-tweezed, and for skin oily enough that a pencil is gone before lunch. Grey or white brow hairs are matched while the shape is mapped, against your skin and the hair you still have.",
    ],
    processHeading: "The powder brow appointment, step by step",
    process: [
      "You agree shape and colour before pigment. A photo of a brow you like is useful. A photo of a brow you dislike is useful too.",
      "The outline is mapped on the skin. You look at it upright, not lying down, and you can ask for a change before any colour goes in.",
      "Numbing is discussed. The powder is then shaded in thin layers so the colour can stay soft instead of a solid block.",
      "You check both brows in the mirror, then leave with the aftercare you will actually follow for the next two weeks.",
    ],
    healingHeading: "Healing, and how long the colour lasts",
    healing: [
      "Day one looks darker and sharper than the healed brow. The skin can flake. Leave the flakes alone. Picking lifts pigment in spots and the brow heals patchy.",
      "The colour softens as the skin settles. Do not judge it in the first week. Powder brows are semi-permanent, so they fade. A later refresh is its own booking at the price in the table on this page. It is not included in the first visit.",
    ],
    pagesHeading: "Related services",
    pages: [],
    guidesHeading: "Read next",
    guides: [
      { slug: "powder-brows-cost-edmonton-2026-prices-refresh-ladder-west-edmonton", label: "How powder brow pricing in Edmonton is structured" },
      { slug: "powder-brows-west-edmonton-healing-calendar-ghost-phase", label: "The powder brow healing weeks, including the faded phase" },
      { slug: "powder-brows-edmonton-skinny-brows-are-back-put-down-the-tweezers", label: "If skinny brows left yours sparse" },
      { slug: "powder-brows-west-edmonton-galactic-atmosphere-light-selfies", label: "When you want a lighter powder brow" },
    ],
    faqs: [
      {
        q: "Is this microblading?",
        a: "No. Soft powder brows are machine shading, a filled makeup look. Hair-stroke microblading is not on the menu.",
      },
      {
        q: "When can I tell what colour I actually got?",
        a: "After the flake has passed and the skin has settled. The first week is darker than the healed brow. The healing-calendar article on this page follows those weeks.",
      },
      {
        q: "Does the first visit include a touch-up?",
        a: "No. The price in the table is this appointment. A colour refresh later is booked on its own, at whatever the menu says then.",
      },
    ],
  },
  es: {
    whoHeading: "Para quién son las cejas efecto polvo",
    who: [
      `Las cejas efecto polvo son un relleno semipermanente sombreado con máquina. El resultado curado parece maquillaje suave, no trazos de pelo. Marinelle Trevino hace la cita ella misma. ${ADDRESS.es}`,
      "Sirven si la ceja es escasa, irregular o quedó fina de tanto depilar, y si la piel es grasa y el lápiz no llega al mediodía. Las canas se igualan al diseñar la forma, mirando tu piel y el pelo que aún tienes.",
    ],
    processHeading: "La cita, paso a paso",
    process: [
      "Se acuerda forma y color antes del pigmento. Una foto de una ceja que te guste ayuda, y también una que no quieras.",
      "El contorno se dibuja en la piel. Lo miras de pie, no acostada, y se puede cambiar antes de poner color.",
      "Se habla de la anestesia. El polvo se aplica en capas finas para que no quede un bloque.",
      "Revisas las dos cejas en el espejo y te vas con el cuidado de las dos semanas siguientes.",
    ],
    healingHeading: "Curación y cuánto dura el color",
    healing: [
      "El primer día se ve más oscuro y más marcado. La piel puede descascararse. No arranques las escamas: se lleva el pigmento y la ceja cura a parches.",
      "El color se suaviza cuando la piel se asienta. No lo juzgues la primera semana. Es semipermanente y se desvanece. Un retoque posterior es otra reserva, al precio de la tabla de esta página. No viene incluido en la primera cita.",
    ],
    pagesHeading: "Servicios relacionados",
    pages: [],
    guidesHeading: "Sigue leyendo",
    guides: [
      { slug: "cejas-powder-brows-edmonton-canas-en-las-cejas-despues-de-los-50", label: "Cejas con canas después de los 50" },
      { slug: "cejas-efecto-polvo-west-edmonton-piel-grasa-ciudad-seca", label: "Cejas efecto polvo en piel grasa" },
    ],
    faqs: [
      {
        q: "¿Es microblading?",
        a: "No. Es sombreado con máquina, un relleno de maquillaje. Los trazos de pelo no están en el menú.",
      },
      {
        q: "¿Cuándo veo el color real?",
        a: "Cuando pasa la descamación y la piel se asienta. La primera semana se ve más oscura que la ceja curada.",
      },
      {
        q: "¿La primera cita incluye un retoque?",
        a: "No. El precio de la tabla es esta cita. Un refresco de color se reserva aparte.",
      },
    ],
  },
  tl: {
    whoHeading: "Para kanino ang soft powder brows",
    who: [
      `Ang soft powder brows ay semi-permanent na fill na sini-shade ng machine. Pag healed, mukhang soft makeup, hindi guhit ng buhok. Si Marinelle Trevino ang gumagawa ng appointment. ${ADDRESS.tl}`,
      "Bagay ito kung manipis, hindi pantay, o naubos na sa tini ang kilay, at kung madulas ang balat kaya nawawala ang lapis bago magtanghali. Ang uban ay tinitingnan habang mina-map ang hugis, kasama ang balat at ang buhok na natitira.",
    ],
    processHeading: "Ang appointment, sunod-sunod",
    process: [
      "Pag-uusapan muna ang hugis at kulay bago ang pigment. Nakakatulong ang larawan ng kilay na gusto mo, at ng ayaw mo.",
      "Iguhit ang outline sa balat. Titingnan mo ito nang nakatayo, at puwede pang baguhin bago lagyan ng kulay.",
      "Pag-uusapan ang numbing. Ang powder ay inilalagay nang manipis na layer para hindi maging solidong bloke.",
      "Titingnan mo ang dalawang kilay sa salamin, tapos iuwi mo ang aftercare para sa susunod na dalawang linggo.",
    ],
    healingHeading: "Paghihilom at gaano katagal ang kulay",
    healing: [
      "Mas madilim at mas matalas sa unang araw kaysa sa healed na kilay. Puwedeng mag-flake ang balat. Huwag dukutin. Kasama ng pigment ang natuklap, at tagpi-tagpi ang hihilom.",
      "Lumalambot ang kulay pag na-settle ang balat. Huwag husgahan sa unang linggo. Semi-permanent ito, kaya kumukupas. Ang susunod na refresh ay hiwalay na booking sa presyong nasa talahanayan ng pahinang ito. Hindi kasama sa unang visit.",
    ],
    pagesHeading: "Kaugnay na serbisyo",
    pages: [],
    guidesHeading: "Basahin din",
    guides: [
      { slug: "powder-brows-edmonton-manipis-na-kilay-bitawan-ang-tiyani", label: "Manipis na kilay at ang powder brows" },
    ],
    faqs: [
      {
        q: "Microblading ba ito?",
        a: "Hindi. Machine shading ito, mukhang makeup. Wala sa menu ang hair-stroke microblading.",
      },
      {
        q: "Kailan ko makikita ang tunay na kulay?",
        a: "Pagkatapos ng flake at pag na-settle na ang balat. Mas madilim ang unang linggo kaysa healed na kilay.",
      },
      {
        q: "Kasama ba ang touch-up sa unang visit?",
        a: "Hindi. Ang presyo sa talahanayan ay ang appointment na ito. Hiwalay ang susunod na refresh.",
      },
    ],
  },
  pa: {
    whoHeading: "ਨਰਮ ਪਾਊਡਰ ਬ੍ਰੋ ਕਿਸ ਲਈ ਹਨ",
    who: [
      `ਨਰਮ ਪਾਊਡਰ ਬ੍ਰੋ ਮਸ਼ੀਨ ਨਾਲ ਛਾਇਆ ਕੀਤਾ ਅਰਧ-ਸਥਾਈ ਭਰਾਅ ਹੈ। ਠੀਕ ਹੋਣ ਤੇ ਇਹ ਨਰਮ ਮੇਕਅਪ ਵਰਗਾ ਦਿਖਦਾ ਹੈ, ਵਾਲਾਂ ਦੀਆਂ ਲਕੀਰਾਂ ਨਹੀਂ। Marinelle Trevino ਅਪਾਇੰਟਮੈਂਟ ਖੁਦ ਕਰਦੀ ਹੈ। ${ADDRESS.pa}`,
      "ਇਹ ਉਹਨਾਂ ਲਈ ਹੈ ਜਿਨ੍ਹਾਂ ਦੀਆਂ ਭਵਾਂ ਘੱਟ, ਅਸਮਾਨ ਜਾਂ ਵਾਧੂ ਤੋਂ ਪਤਲੀਆਂ ਹੋ ਗਈਆਂ ਹਨ, ਅਤੇ ਜਿਨ੍ਹਾਂ ਦੀ ਚਮੜੀ ਇੰਨੀ ਤੇਲ਼ੀ ਹੈ ਕਿ ਪੈਂਸਿਲ ਦੁਪਹਿਰ ਤੋਂ ਪਹਿਲਾਂ ਉਤਰ ਜਾਂਦੀ ਹੈ। ਚਿੱਟੇ ਵਾਲ ਰੂਪ ਬਣਾਉਂਦੇ ਸਮੇਂ ਚਮੜੀ ਅਤੇ ਬਾਕੀ ਵਾਲਾਂ ਨਾਲ ਮਿਲਾਏ ਜਾਂਦੇ ਹਨ।",
    ],
    processHeading: "ਅਪਾਇੰਟਮੈਂਟ, ਕਦਮ ਦਰ ਕਦਮ",
    process: [
      "ਰੰਗ ਤੋਂ ਪਹਿਲਾਂ ਆਕਾਰ ਅਤੇ ਰੰਗ ਤੈਅ ਹੁੰਦਾ ਹੈ। ਪਸੰਦ ਅਤੇ ਨਾਪਸੰਦ ਭਵਿੱਖ ਦੀ ਫੋਟੋ ਮਦਦ ਕਰਦੀ ਹੈ।",
      "ਰੂਪਰੇਖਾ ਚਮੜੀ ਉੱਤੇ ਬਣਦੀ ਹੈ। ਤੁਸੀਂ ਇਸਨੂੰ ਖੜ੍ਹ ਕੇ ਦੇਖਦੇ ਹੋ, ਅਤੇ ਰੰਗ ਤੋਂ ਪਹਿਲਾਂ ਬਦਲਿਆ ਜਾ ਸਕਦਾ ਹੈ।",
      "ਸੁੰਨ ਕਰਨ ਬਾਰੇ ਗੱਲ ਹੁੰਦੀ ਹੈ। ਪਾਊਡਰ ਪਤਲੀਆਂ ਪਰਤਾਂ ਵਿੱਚ ਲੱਗਦਾ ਹੈ ਤਾਂ ਜੋ ਇੱਕ ਠੋਸ ਬਲਾਕ ਨਾ ਬਣੇ।",
      "ਸ਼ੀਸ਼ੇ ਵਿੱਚ ਦੋਵੇਂ ਭਵਾਂ ਦੇਖ ਕੇ ਤੁਸੀਂ ਅਗਲੇ ਦੋ ਹਫ਼ਤਿਆਂ ਦੀ ਸੰਭਾਲ ਲੈ ਕੇ ਜਾਂਦੇ ਹੋ।",
    ],
    healingHeading: "ਠੀਕ ਹੋਣਾ ਅਤੇ ਰੰਗ ਕਿੰਨੀ ਦੇਰ ਰਹਿੰਦਾ ਹੈ",
    healing: [
      "ਪਹਿਲਾ ਦਿਨ ਠੀਕ ਹੋਈ ਭਵਿੱਖ ਨਾਲੋਂ ਗੂੜ੍ਹਾ ਅਤੇ ਤਿੱਖਾ ਦਿਖਦਾ ਹੈ। ਚਮੜੀ ਝੜ ਸਕਦੀ ਹੈ। ਝੜ ਨਾ ਚੁੱਕੋ। ਰੰਗ ਉੱਠ ਜਾਂਦਾ ਹੈ ਅਤੇ ਭਵਿੱਖ ਟੁਕੜਿਆਂ ਵਿੱਚ ਠੀਕ ਹੁੰਦੀ ਹੈ।",
      "ਚਮੜੀ ਬੈਠਣ ਤੇ ਰੰਗ ਨਰਮ ਹੁੰਦਾ ਹੈ। ਪਹਿਲੇ ਹਫ਼ਤੇ ਫੈਸਲਾ ਨਾ ਕਰੋ। ਇਹ ਅਰਧ-ਸਥਾਈ ਹੈ ਅਤੇ ਫਿੱਕਾ ਪੈਂਦਾ ਹੈ। ਬਾਅਦ ਦਾ ਰਿਫ੍ਰੈਸ਼ ਇਸ ਪੰਨੇ ਦੀ ਸਾਰਣੀ ਵਾਲੀ ਕੀਮਤ ਤੇ ਵੱਖਰੀ ਬੁਕਿੰਗ ਹੈ। ਪਹਿਲੀ ਵਿਜ਼ਿਟ ਵਿੱਚ ਸ਼ਾਮਲ ਨਹੀਂ।",
    ],
    pagesHeading: "ਸਬੰਧਤ ਸੇਵਾਵਾਂ",
    pages: [],
    guidesHeading: "ਅੱਗੇ ਪੜ੍ਹੋ",
    guides: [
      { slug: "powder-brows-cost-edmonton-2026-prices-refresh-ladder-west-edmonton", label: "ਐਡਮੰਟਨ ਵਿੱਚ ਪਾਊਡਰ ਬ੍ਰੋ ਦੀ ਕੀਮਤ ਕਿਵੇਂ ਬਣਦੀ ਹੈ (English)" },
      { slug: "powder-brows-west-edmonton-healing-calendar-ghost-phase", label: "ਠੀਕ ਹੋਣ ਦੇ ਹਫ਼ਤੇ (English)" },
    ],
    faqs: [
      {
        q: "ਕੀ ਇਹ ਮਾਈਕ੍ਰੋਬਲੇਡਿੰਗ ਹੈ?",
        a: "ਨਹੀਂ। ਇਹ ਮਸ਼ੀਨ ਸ਼ੇਡਿੰਗ ਹੈ। ਵਾਲਾਂ ਵਾਲੀਆਂ ਲਕੀਰਾਂ ਮੀਨੂ ਤੇ ਨਹੀਂ।",
      },
      {
        q: "ਅਸਲੀ ਰੰਗ ਕਦੋਂ ਦਿਸਦਾ ਹੈ?",
        a: "ਝੜ ਉਤਰਨ ਅਤੇ ਚਮੜੀ ਬੈਠਣ ਤੋਂ ਬਾਅਦ। ਪਹਿਲਾ ਹਫ਼ਤਾ ਠੀਕ ਹੋਈ ਭਵਿੱਖ ਨਾਲੋਂ ਗੂੜ੍ਹਾ ਹੁੰਦਾ ਹੈ।",
      },
      {
        q: "ਕੀ ਪਹਿਲੀ ਵਿਜ਼ਿਟ ਵਿੱਚ ਟੱਚ-ਅੱਪ ਸ਼ਾਮਲ ਹੈ?",
        a: "ਨਹੀਂ। ਸਾਰਣੀ ਦੀ ਕੀਮਤ ਇਸ ਅਪਾਇੰਟਮੈਂਟ ਦੀ ਹੈ। ਬਾਅਦ ਦਾ ਰਿਫ੍ਰੈਸ਼ ਵੱਖਰਾ ਬੁੱਕ ਹੁੰਦਾ ਹੈ।",
      },
    ],
  },
  ar: {
    whoHeading: "لمن تناسب الحواجب البودرة الناعمة",
    who: [
      `الحواجب البودرة الناعمة تعبئة شبه دائمة تُظلَّل بالماكنة. بعد الشفاء تبدو مكياجاً ناعماً، لا رسم شعرات. مارينيل تريفينو تنفّذ الموعد بنفسها. ${ADDRESS.ar}`,
      "تناسب الحاجب الخفيف أو غير المتساوي أو الذي رقّ من الملقط، والبشرة الدهنية التي يختفي فيها القلم قبل الظهر. الشعر الأبيض يُختار لونه أثناء رسم الشكل، على بشرتك والشعر المتبقي.",
    ],
    processHeading: "الموعد خطوة بخطوة",
    process: [
      "يُتفق على الشكل واللون قبل الصباغ. صورة لحاجب تحبينه مفيدة، وصورة لحاجب لا تريدينه مفيدة أيضاً.",
      "يُرسم المحيط على الجلد. تنظرين إليه واقفة، لا مستلقية، ويمكن تعديله قبل أي لون.",
      "تُناقش الخدرة. تُوضع البودرة بطبقات رقيقة حتى لا تصبح كتلة واحدة.",
      "تتفقدين الحاجبين في المرآة وتغادرين ومعكِ العناية لأسبوعين.",
    ],
    healingHeading: "الشفاء ومدة بقاء اللون",
    healing: [
      "اليوم الأول أغمق وأحدّ من الحاجب بعد الشفاء. قد يتقشر الجلد. لا تقشّريه. التقشر يسحب الصباغ ويشفي الحاجب على بقع.",
      "يلين اللون حين يهدأ الجلد. لا تحكمي في الأسبوع الأول. العلاج شبه دائم فيبهت. تجديد اللون لاحقاً حجز منفصل بسعر الجدول في هذه الصفحة، وليس مشمولاً في الزيارة الأولى.",
    ],
    pagesHeading: "خدمات ذات صلة",
    pages: [],
    guidesHeading: "اقرئي أيضاً",
    guides: [
      { slug: "حواجب-بودرة-ادمونتون-الحواجب-الرفيعة-عادت-ضعي-الملقط", label: "الحواجب الرفيعة وماذا بعد الملقط" },
    ],
    faqs: [
      {
        q: "هل هذا مايكروبليدنج؟",
        a: "لا. هذا تظليل بالماكنة يشبه المكياج. رسم الشعرات ليس في القائمة.",
      },
      {
        q: "متى أرى اللون الحقيقي؟",
        a: "بعد زوال التقشر وهدوء الجلد. الأسبوع الأول أغمق من الحاجب بعد الشفاء.",
      },
      {
        q: "هل تشمل الزيارة الأولى جلسة ترميم؟",
        a: "لا. سعر الجدول هو هذا الموعد. تجديد اللون يُحجز وحده.",
      },
    ],
  },
};

const facial: Pack = {
  en: {
    whoHeading: "Who this facial menu is for",
    who: [
      `This page is the facial menu for the West Edmonton studio: Basic Facial, Deep Cleansing Facial, Anti-aging Facial, and Hydro Facial. Marinelle Trevino does every facial herself. ${ADDRESS.en}`,
      "Book a basic facial when you want a short cleanse and hydration and you do not have an hour to spare. Book deep cleansing when blackheads and congestion are the reason you came. Book anti-aging when the skin feels dry and you want it comfortable, not when you want a medical peel. Hydro Facial is the device treatment and has its own page.",
    ],
    processHeading: "What happens in the chair",
    process: [
      "You say what the skin did this week: tight from indoor heat, shiny by noon, or sore from a product you just started.",
      "The facial you booked sets the steps. A basic facial stays a cleanse, hydration, and a short massage. Deep cleansing adds time on congestion. Anti-aging stays on comfort and moisture. Hydro Facial adds the device cleanse, exfoliation, extraction, and serum.",
      "Extractions happen only where they are needed and only if you are comfortable. You can say stop.",
      "You leave with one or two things to do at home, not a new ten-step routine.",
    ],
    healingHeading: "After the facial, and how long it lasts",
    healing: [
      "A facial is not a wound and it is not a tattoo. Skin can look pink for a few hours. If it feels hot or reactive, skip a new acid and skip heavy makeup that evening.",
      "What you see that day is a cleaner, more comfortable face. It is not a permanent change. Dry indoor air and the products you use at home decide how long it feels good. The price table is one visit, not a package.",
    ],
    pagesHeading: "Pick a facial",
    pages: [
      { key: "hydra-facial", label: "Hydro Facial" },
      { key: "deep-cleansing-facial", label: "Deep cleansing facial" },
      { key: "anti-aging-facial", label: "Anti-aging facial" },
    ],
    guidesHeading: "Read next",
    guides: [
      { slug: "which-facial-should-i-book-west-edmonton-read-your-skin-like-the-forecast", label: "Which facial to book" },
      { slug: "basic-facial-edmonton-skinimalism-reading-week", label: "When you only have about 50 minutes" },
      { slug: "basic-facial-edmonton-first-winter-newcomers", label: "A first winter in Edmonton" },
      { slug: "deep-cleansing-facial-edmonton-blackheads-step-away-from-the-mirror", label: "Blackheads, pore strips, and what actually helps" },
      { slug: "anti-aging-facial-west-edmonton-edmonton-shrug-unclench-your-jaw", label: "Dryness, a tight jaw, and an anti-aging facial" },
    ],
    faqs: [
      {
        q: "Which facial should I book?",
        a: "Basic if you want a short cleanse and hydration. Deep cleansing if blackheads are the problem. Anti-aging if the skin is dry and uncomfortable. Hydro Facial if you want the device treatment. The chooser article on this page walks the same decision, and the table shows the live time and price of each.",
      },
      {
        q: "Will my face peel?",
        a: "These are not peel protocols. You may be pink for a few hours. There is no promised flake and no promised downtime.",
      },
      {
        q: "Is a series included in the price?",
        a: "No. Each row in the table is one appointment at the live menu price.",
      },
    ],
  },
  es: {
    whoHeading: "Para quién es este menú de faciales",
    who: [
      `Esta página es el menú de faciales del estudio en el oeste de Edmonton: facial básico, limpieza profunda, facial antiedad y Hydro Facial. Marinelle Trevino hace cada facial ella misma. ${ADDRESS.es}`,
      "El básico es una limpieza e hidratación corta. La limpieza profunda es para puntos negros y congestión. El antiedad es para piel seca e incómoda, no un peeling médico. El Hydro Facial es el tratamiento con aparato y tiene su propia página.",
    ],
    processHeading: "Qué pasa en la cita",
    process: [
      "Cuentas qué hizo la piel esta semana: tirante por la calefacción, brillante al mediodía, o irritada por un producto nuevo.",
      "El facial que reservaste marca los pasos. El básico se queda en limpieza, hidratación y un masaje corto. La limpieza profunda dedica tiempo a la congestión. El antiedad se queda en confort y humedad. El Hydro Facial suma el aparato: limpieza, exfoliación, extracción y sérum.",
      "Las extracciones solo donde hacen falta y solo si estás cómoda. Puedes pedir que pare.",
      "Te vas con una o dos cosas para casa, no con una rutina de diez pasos.",
    ],
    healingHeading: "Después del facial y cuánto dura",
    healing: [
      "Un facial no es una herida ni un tatuaje. La piel puede verse rosada unas horas. Si está reactiva, evita un ácido nuevo y el maquillaje pesado esa noche.",
      "Lo que ves ese día es un rostro más limpio y cómodo. No es un cambio permanente. El aire seco de casa y lo que uses después deciden cuánto dura. La tabla es una cita, no un paquete.",
    ],
    pagesHeading: "Elige un facial",
    pages: [
      { key: "hydra-facial", label: "Hydro Facial" },
      { key: "deep-cleansing-facial", label: "Limpieza profunda" },
      { key: "anti-aging-facial", label: "Facial antiedad" },
    ],
    guidesHeading: "Sigue leyendo",
    guides: [
      { slug: "limpieza-facial-basica-edmonton-skinimalismo", label: "El facial básico de unos 50 minutos" },
    ],
    faqs: [
      {
        q: "¿Qué facial reservo?",
        a: "Básico si quieres una limpieza corta. Limpieza profunda si el problema son los puntos negros. Antiedad si la piel está seca. Hydro Facial si quieres el tratamiento con aparato. La tabla muestra el tiempo y el precio en vivo.",
      },
      {
        q: "¿Se me va a pelar la piel?",
        a: "No son peelings. Puede haber rojez unas horas. No se promete descamación ni días de recuperación.",
      },
      {
        q: "¿El precio incluye una serie?",
        a: "No. Cada fila de la tabla es una cita al precio del menú.",
      },
    ],
  },
  tl: {
    whoHeading: "Para kanino ang facial menu na ito",
    who: [
      `Ito ang facial menu ng studio sa West Edmonton: Basic Facial, Deep Cleansing Facial, Anti-aging Facial, at Hydro Facial. Si Marinelle Trevino ang gumagawa ng bawat facial. ${ADDRESS.tl}`,
      "Basic kung maikli lang ang oras at gusto mo ng cleanse at hydration. Deep cleansing kung blackheads at baradong pores ang dahilan. Anti-aging kung tuyo at hindi komportable ang balat, hindi kung medical peel ang hinahanap mo. Ang Hydro Facial ay ang treatment na may device at may sariling pahina.",
    ],
    processHeading: "Ano ang nangyayari sa upuan",
    process: [
      "Sasabihin mo kung ano ang ginawa ng balat ngayong linggo: mahigpit sa init sa loob, makintab sa tanghali, o nairita ng bagong produkto.",
      "Ang na-book mong facial ang nagtatakda ng hakbang. Basic: cleanse, hydration, maikling massage. Deep cleansing: oras sa congestion. Anti-aging: ginhawa at moisture. Hydro Facial: device na cleanse, exfoliation, extraction, at serum.",
      "Extraction lang kung kailangan at kung okay sa iyo. Puwede kang magsabing tigil.",
      "Uuwi ka na may isa o dalawang gawin sa bahay, hindi sampung hakbang na routine.",
    ],
    healingHeading: "Pagkatapos ng facial, at gaano katagal",
    healing: [
      "Hindi sugat at hindi tattoo ang facial. Puwedeng mamula nang ilang oras. Kung mainit o reaktibo, iwasan ang bagong acid at ang mabigat na makeup nang gabing iyon.",
      "Ang makikita mo sa araw na iyon ay mas malinis at mas komportableng mukha. Hindi permanente. Ang tuyong hangin sa bahay at ang gamit mo ang magpapasya kung gaano katagal. Ang talahanayan ay isang visit, hindi isang package.",
    ],
    pagesHeading: "Pumili ng facial",
    pages: [
      { key: "hydra-facial", label: "Hydro Facial" },
      { key: "deep-cleansing-facial", label: "Deep cleansing facial" },
      { key: "anti-aging-facial", label: "Anti-aging facial" },
    ],
    guidesHeading: "Basahin din",
    guides: [
      { slug: "deep-cleansing-facial-edmonton-vaseline-slugging-baradong-pores", label: "Makapal na cream at baradong pores" },
    ],
    faqs: [
      {
        q: "Aling facial ang i-book ko?",
        a: "Basic kung maikling cleanse at hydration. Deep cleansing kung blackheads. Anti-aging kung tuyo. Hydro Facial kung device treatment. Ang talahanayan ang live na oras at presyo.",
      },
      {
        q: "Magpi-peel ba ang mukha ko?",
        a: "Hindi peel protocol ang mga ito. Puwedeng mamula nang ilang oras. Walang ipinapangakong flake o downtime.",
      },
      {
        q: "Kasama ba ang serye sa presyo?",
        a: "Hindi. Bawat row sa talahanayan ay isang appointment sa presyo ng menu.",
      },
    ],
  },
  pa: {
    whoHeading: "ਇਹ ਫੇਸ਼ੀਅਲ ਮੀਨੂ ਕਿਸ ਲਈ ਹੈ",
    who: [
      `ਇਹ ਪੰਨਾ ਵੈਸਟ ਐਡਮੰਟਨ ਸਟੂਡੀਓ ਦਾ ਫੇਸ਼ੀਅਲ ਮੀਨੂ ਹੈ: Basic Facial, Deep Cleansing Facial, Anti-aging Facial ਅਤੇ Hydro Facial। Marinelle Trevino ਹਰ ਫੇਸ਼ੀਅਲ ਖੁਦ ਕਰਦੀ ਹੈ। ${ADDRESS.pa}`,
      "ਬੇਸਿਕ ਉਦੋਂ ਜਦੋਂ ਛੋਟਾ ਸਮਾਂ ਹੋਵੇ ਅਤੇ ਸਫਾਈ ਤੇ ਨਮੀ ਚਾਹੀਦੀ ਹੋਵੇ। ਡੂੰਘੀ ਸਫਾਈ ਉਦੋਂ ਜਦੋਂ ਬਲੈਕਹੈਡ ਅਤੇ ਬੰਦ ਪੋਰ ਕਾਰਨ ਹੋਣ। ਐਂਟੀ-ਏਜਿੰਗ ਉਦੋਂ ਜਦੋਂ ਚਮੜੀ ਸੁੱਕੀ ਅਤੇ ਬੇਆਰਾਮ ਹੋਵੇ, ਡਾਕਟਰੀ ਪੀਲ ਲਈ ਨਹੀਂ। Hydro Facial ਡਿਵਾਈਸ ਵਾਲਾ ਇਲਾਜ ਹੈ ਅਤੇ ਇਸਦਾ ਆਪਣਾ ਪੰਨਾ ਹੈ।",
    ],
    processHeading: "ਕੁਰਸੀ ਵਿੱਚ ਕੀ ਹੁੰਦਾ ਹੈ",
    process: [
      "ਤੁਸੀਂ ਦੱਸਦੇ ਹੋ ਇਸ ਹਫ਼ਤੇ ਚਮੜੀ ਨੇ ਕੀ ਕੀਤਾ: ਅੰਦਰਲੀ ਗਰਮੀ ਨਾਲ ਕੱਸੀ, ਦੁਪਹਿਰ ਤੱਕ ਚਮਕੀ, ਜਾਂ ਨਵੇਂ ਉਤਪਾਦ ਨਾਲ ਜਲੀ।",
      "ਜੋ ਫੇਸ਼ੀਅਲ ਬੁੱਕ ਹੋਇਆ ਹੈ ਉਹ ਕਦਮ ਤੈਅ ਕਰਦਾ ਹੈ। ਬੇਸਿਕ: ਸਫਾਈ, ਨਮੀ, ਛੋਟੀ ਮਾਲਿਸ਼। ਡੂੰਘੀ ਸਫਾਈ: ਬੰਦ ਪੋਰਾਂ ਤੇ ਸਮਾਂ। ਐਂਟੀ-ਏਜਿੰਗ: ਆਰਾਮ ਅਤੇ ਨਮੀ। Hydro Facial: ਡਿਵਾਈਸ ਨਾਲ ਸਫਾਈ, ਐਕਸਫੋਲੀਏਸ਼ਨ, ਐਕਸਟ੍ਰੈਕਸ਼ਨ ਅਤੇ ਸੀਰਮ।",
      "ਐਕਸਟ੍ਰੈਕਸ਼ਨ ਸਿਰਫ਼ ਜਿੱਥੇ ਲੋੜ ਹੋਵੇ ਅਤੇ ਜੇ ਤੁਸੀਂ ਠੀਕ ਹੋਵੋ। ਤੁਸੀਂ ਰੁਕਣ ਲਈ ਕਹਿ ਸਕਦੇ ਹੋ।",
      "ਘਰ ਲਈ ਇੱਕ ਜਾਂ ਦੋ ਕੰਮ ਮਿਲਦੇ ਹਨ, ਦਸ ਕਦਮਾਂ ਦੀ ਰੁਟੀਨ ਨਹੀਂ।",
    ],
    healingHeading: "ਫੇਸ਼ੀਅਲ ਤੋਂ ਬਾਅਦ, ਅਤੇ ਕਿੰਨੀ ਦੇਰ",
    healing: [
      "ਫੇਸ਼ੀਅਲ ਜ਼ਖ਼ਮ ਨਹੀਂ ਅਤੇ ਟੈਟੂ ਨਹੀਂ। ਚਮੜੀ ਕੁਝ ਘੰਟੇ ਗੁਲਾਬੀ ਰਹਿ ਸਕਦੀ ਹੈ। ਜੇ ਗਰਮ ਜਾਂ ਸੰਵੇਦਨਸ਼ੀਲ ਲੱਗੇ ਤਾਂ ਉਸ ਸ਼ਾਮ ਨਵਾਂ ਐਸਿਡ ਅਤੇ ਭਾਰੀ ਮੇਕਅਪ ਛੱਡੋ।",
      "ਉਸ ਦਿਨ ਸਾਫ਼ ਅਤੇ ਆਰਾਮਦਾਇਕ ਚਿਹਰਾ ਦਿਖਦਾ ਹੈ। ਇਹ ਸਥਾਈ ਬਦਲਾਅ ਨਹੀਂ। ਘਰ ਦੀ ਸੁੱਕੀ ਹਵਾ ਅਤੇ ਤੁਹਾਡੇ ਉਤਪਾਦ ਤੈਅ ਕਰਦੇ ਹਨ ਕਿ ਅਹਿਸਾਸ ਕਿੰਨੀ ਦੇਰ ਰਹੇ। ਸਾਰਣੀ ਇੱਕ ਵਿਜ਼ਿਟ ਹੈ, ਪੈਕੇਜ ਨਹੀਂ।",
    ],
    pagesHeading: "ਫੇਸ਼ੀਅਲ ਚੁਣੋ",
    pages: [
      { key: "hydra-facial", label: "Hydro Facial" },
      { key: "deep-cleansing-facial", label: "ਡੂੰਘੀ ਸਫਾਈ" },
      { key: "anti-aging-facial", label: "ਐਂਟੀ-ਏਜਿੰਗ ਫੇਸ਼ੀਅਲ" },
    ],
    guidesHeading: "ਅੱਗੇ ਪੜ੍ਹੋ",
    guides: [
      { slug: "which-facial-should-i-book-west-edmonton-read-your-skin-like-the-forecast", label: "ਕਿਹੜਾ ਫੇਸ਼ੀਅਲ ਬੁੱਕ ਕਰਨਾ ਹੈ (English)" },
      { slug: "deep-cleansing-facial-edmonton-blackheads-step-away-from-the-mirror", label: "ਬਲੈਕਹੈਡ ਅਤੇ ਪੋਰ ਸਟ੍ਰਿਪ (English)" },
    ],
    faqs: [
      {
        q: "ਕਿਹੜਾ ਫੇਸ਼ੀਅਲ ਬੁੱਕ ਕਰਾਂ?",
        a: "ਬੇਸਿਕ ਛੋਟੀ ਸਫਾਈ ਲਈ। ਡੂੰਘੀ ਸਫਾਈ ਬਲੈਕਹੈਡ ਲਈ। ਐਂਟੀ-ਏਜਿੰਗ ਸੁੱਕੀ ਚਮੜੀ ਲਈ। Hydro Facial ਡਿਵਾਈਸ ਇਲਾਜ ਲਈ। ਸਾਰਣੀ ਲਾਈਵ ਸਮਾਂ ਅਤੇ ਕੀਮਤ ਦਿਖਾਉਂਦੀ ਹੈ।",
      },
      {
        q: "ਕੀ ਚਿਹਰਾ ਝੜੇਗਾ?",
        a: "ਇਹ ਪੀਲ ਨਹੀਂ। ਕੁਝ ਘੰਟੇ ਗੁਲਾਬੀ ਹੋ ਸਕਦਾ ਹੈ। ਝੜ ਜਾਂ ਡਾਊਨਟਾਈਮ ਦਾ ਵਾਅਦਾ ਨਹੀਂ।",
      },
      {
        q: "ਕੀ ਕੀਮਤ ਵਿੱਚ ਲੜੀ ਸ਼ਾਮਲ ਹੈ?",
        a: "ਨਹੀਂ। ਸਾਰਣੀ ਦੀ ਹਰ ਕਤਾਰ ਇੱਕ ਅਪਾਇੰਟਮੈਂਟ ਹੈ।",
      },
    ],
  },
  ar: {
    whoHeading: "لمن قائمة الفيشيال هذه",
    who: [
      `هذه الصفحة قائمة فيشيال استوديو غرب إدمونتون: الأساسي، التنظيف العميق، مكافحة علامات التقدم في السن، وHydro Facial. مارينيل تريفينو تنفّذ كل فيشيال بنفسها. ${ADDRESS.ar}`,
      "الأساسي تنظيف وترطيب قصير. التنظيف العميق للرؤوس السوداء والاحتقان. مكافحة التقدم في السن للبشرة الجافة غير المرتاحة، وليس تقشيراً طبياً. Hydro Facial هو العلاج بالجهاز وله صفحة خاصة.",
    ],
    processHeading: "ماذا يحدث على الكرسي",
    process: [
      "تقولين ماذا فعلت البشرة هذا الأسبوع: مشدودة من التدفئة، لامعة عند الظهر، أو متهيجة من منتج جديد.",
      "الفيشيال الذي حجزتِه يحدد الخطوات. الأساسي تنظيف وترطيب وتدليك قصير. التنظيف العميق يمضي وقتاً على الاحتقان. مكافحة التقدم في السن تبقى على الراحة والرطوبة. Hydro Facial يضيف الجهاز: تنظيف وتقشير واستخراج وسيروم.",
      "الاستخراج فقط حيث يلزم وفقط إن كنتِ مرتاحة. يمكنكِ أن تطلبي التوقف.",
      "تغادرين وبيدكِ أمر أو اثنان للبيت، لا روتين من عشر خطوات.",
    ],
    healingHeading: "بعد الفيشيال، وكم يدوم",
    healing: [
      "الفيشيال ليس جرحاً ولا وشماً. قد تحمر البشرة ساعات. إن كانت ساخنة أو متفاعلة، تجنبي حمضاً جديداً ومكياجاً ثقيلاً تلك الليلة.",
      "ما ترينه ذلك اليوم وجه أنظف وأريح. ليس تغييراً دائماً. هواء البيت الجاف وما تستخدمينه بعدها يقرران المدة. الجدول زيارة واحدة، ليس باقة.",
    ],
    pagesHeading: "اختاري فيشيال",
    pages: [
      { key: "hydra-facial", label: "Hydro Facial" },
      { key: "deep-cleansing-facial", label: "تنظيف عميق" },
      { key: "anti-aging-facial", label: "فيشيال مكافحة التقدم في السن" },
    ],
    guidesHeading: "اقرئي أيضاً",
    guides: [
      { slug: "تنظيف-البشرة-العميق-ادمونتون-الفازلين-والمسام-المسدودة", label: "الكريمات الثقيلة والمسام المسدودة" },
    ],
    faqs: [
      {
        q: "أي فيشيال أحجز؟",
        a: "الأساسي لتنظيف قصير. التنظيف العميق للرؤوس السوداء. مكافحة التقدم في السن للجفاف. Hydro Facial لعلاج الجهاز. الجدول يعرض الوقت والسعر المباشر.",
      },
      {
        q: "هل ستتقشر بشرتي؟",
        a: "هذه ليست بروتوكولات تقشير. قد يكون هناك احمرار لساعات. لا تقشر موعود ولا أيام تعافٍ موعودة.",
      },
      {
        q: "هل السعر يشمل سلسلة؟",
        a: "لا. كل صف في الجدول موعد واحد بسعر القائمة.",
      },
    ],
  },
};

const hydro: Pack = {
  en: {
    whoHeading: "Who a Hydro Facial is for",
    who: [
      `A Hydro Facial is a device facial: cleanse, exfoliate, extract, and infuse serum. The name on this page is Hydro Facial. Marinelle Trevino does it herself. ${ADDRESS.en}`,
      "It suits skin that is shiny by noon and tight by evening, skin that marks easily and should not be scrubbed hard, and a calendar that cannot spare a recovery day. Say so at booking if you scar, react, or are using a retinoid. It is not a medical peel and it is not a cure for a skin disease.",
    ],
    processHeading: "The Hydro Facial, step by step",
    process: [
      "You say what you want from this visit and what the skin cannot tolerate.",
      "A cleanse comes first, then the vortex step that loosens buildup and extracts where extraction is appropriate.",
      "Serum goes on for hydration. The choice follows what you said, not a script.",
      "Moisturizer and sunscreen finish the visit. You can see the skin before you leave.",
    ],
    healingHeading: "Downtime and how long the result lasts",
    healing: [
      "There is no multi-week heal. Most people are pink for a short while the same day. Makeup the next day is fine if the skin feels calm. Skip retinoids and strong acids for a couple of days.",
      "The glow is this visit's cleanse and water, not a permanent change. Furnace air and your home products decide how fast it fades. How often you come back is your call. The table is the live price and time for one Hydro Facial.",
    ],
    pagesHeading: "Other facials",
    pages: [
      { key: "facial-west", label: "All facials in West Edmonton" },
      { key: "deep-cleansing-facial", label: "Deep cleansing facial" },
    ],
    guidesHeading: "Read next",
    guides: [
      { slug: "hydra-facial-edmonton-oily-but-thirsty-furnace-season-skin", label: "Oily by noon and tight by supper" },
      { slug: "hydra-facial-west-edmonton-brown-skin-dark-marks-glow-dont-scrub", label: "Brown skin that marks if you scrub" },
      { slug: "hydra-facial-west-edmonton-farmfair-no-downtime", label: "When you need the glow without a recovery day" },
      { slug: "which-facial-should-i-book-west-edmonton-read-your-skin-like-the-forecast", label: "Hydro Facial or a different facial" },
    ],
    faqs: [
      {
        q: "How is a Hydro Facial different from a basic facial?",
        a: "A basic facial is a shorter cleanse and hydration. A Hydro Facial adds the device: exfoliation, extraction, and serum infusion. Both prices and times are the live rows on their pages, not a number typed into this article.",
      },
      {
        q: "Is there downtime?",
        a: "No peel and no promised flake. Skin is often pink for a few hours. If it feels calm the next day, makeup is fine. Skip strong acids and retinoids for a couple of days.",
      },
      {
        q: "Will this fix acne or melasma?",
        a: "No. It cleans and hydrates for that visit. It is not a medical treatment and it does not promise to clear a diagnosis.",
      },
    ],
  },
  es: {
    whoHeading: "Para quién es un Hydro Facial",
    who: [
      `Un Hydro Facial es un facial con aparato: limpia, exfolia, extrae e infunde sérum. El nombre en esta página es Hydro Facial. Marinelle Trevino lo hace ella misma. ${ADDRESS.es}`,
      "Sirve si la piel brilla al mediodía y tira por la tarde, si marcas con facilidad y no conviene frotar fuerte, y si no tienes un día de recuperación. Dilo al reservar si cicatrizas, reaccionas o usas retinol. No es un peeling médico ni un tratamiento de una enfermedad.",
    ],
    processHeading: "El Hydro Facial, paso a paso",
    process: [
      "Dices qué quieres de esta visita y qué no tolera la piel.",
      "Primero una limpieza, luego el paso vórtice que suelta el residuo y extrae donde corresponde.",
      "El sérum es para hidratar. Se elige según lo que contaste, no según un guion.",
      "Crema y protector solar cierran la cita. Ves la piel antes de irte.",
    ],
    healingHeading: "Recuperación y cuánto dura",
    healing: [
      "No hay semanas de curación. La mayoría se ve rosada un rato el mismo día. El maquillaje al día siguiente está bien si la piel está tranquila. Evita retinoides y ácidos fuertes un par de días.",
      "El brillo es la limpieza y el agua de esta visita, no un cambio permanente. El aire seco de casa y tus productos deciden cuánto dura. La tabla es el precio y el tiempo en vivo de un Hydro Facial.",
    ],
    pagesHeading: "Otros faciales",
    pages: [
      { key: "facial-west", label: "Todos los faciales del oeste de Edmonton" },
      { key: "deep-cleansing-facial", label: "Limpieza profunda" },
    ],
    guidesHeading: "Sigue leyendo",
    guides: [
      { slug: "hydra-facial-edmonton-oily-but-thirsty-furnace-season-skin", label: "Grasa al mediodía y tirante por la tarde (English)" },
      { slug: "hydra-facial-west-edmonton-brown-skin-dark-marks-glow-dont-scrub", label: "Piel morena que marca si la frotas (English)" },
    ],
    faqs: [
      {
        q: "¿En qué se diferencia de un facial básico?",
        a: "El básico es una limpieza e hidratación más corta. El Hydro Facial suma el aparato: exfoliación, extracción e infusión. Los precios y tiempos son las filas en vivo, no una cifra escrita en esta página.",
      },
      {
        q: "¿Hay recuperación?",
        a: "No es un peeling. Puede haber rojez unas horas. Si la piel está tranquila al día siguiente, el maquillaje está bien. Evita ácidos fuertes y retinoides un par de días.",
      },
      {
        q: "¿Cura el acné o el melasma?",
        a: "No. Limpia e hidrata esa visita. No es un tratamiento médico y no promete borrar un diagnóstico.",
      },
    ],
  },
  tl: {
    whoHeading: "Para kanino ang Hydro Facial",
    who: [
      `Ang Hydro Facial ay facial na may device: cleanse, exfoliate, extract, at serum infusion. Hydro Facial ang pangalan sa pahinang ito. Si Marinelle Trevino ang gumagawa. ${ADDRESS.tl}`,
      "Bagay kung makintab sa tanghali at mahigpit sa gabi, kung madaling mag-marka ang balat at hindi dapat kuskusin nang malakas, at kung walang araw para magpahinga. Sabihin sa booking kung madali kang mag-scar, mag-react, o gumagamit ng retinoid. Hindi ito medical peel at hindi gamot sa sakit ng balat.",
    ],
    processHeading: "Ang Hydro Facial, sunod-sunod",
    process: [
      "Sasabihin mo kung ano ang gusto mo sa visit na ito at kung ano ang hindi kaya ng balat.",
      "Cleanse muna, tapos ang vortex na lumuluwag sa buildup at nag-e-extract kung nararapat.",
      "Serum para sa hydration. Ang pipiliin ay base sa sinabi mo, hindi sa iskrip.",
      "Moisturizer at sunscreen ang pangwakas. Makikita mo ang balat bago umuwi.",
    ],
    healingHeading: "Downtime at gaano katagal ang resulta",
    healing: [
      "Walang linggong paghihilom. Madalas mamula nang sandali sa araw na iyon. Okay ang makeup kinabukasan kung kalmado ang balat. Iwasan ang retinoid at malakas na acid nang ilang araw.",
      "Ang glow ay ang cleanse at tubig ng visit na ito, hindi permanenteng pagbabago. Ang tuyong hangin sa bahay at ang produkto mo ang magpapasya kung gaano kabilis mawala. Ang talahanayan ang live na presyo at oras ng isang Hydro Facial.",
    ],
    pagesHeading: "Ibang facial",
    pages: [
      { key: "facial-west", label: "Lahat ng facial sa West Edmonton" },
      { key: "deep-cleansing-facial", label: "Deep cleansing facial" },
    ],
    guidesHeading: "Basahin din",
    guides: [
      { slug: "hydra-facial-edmonton-diwali-glow-bago-ang-ilaw", label: "Kailan mag-book ng Hydro Facial bago ang Diwali" },
    ],
    faqs: [
      {
        q: "Ano ang pinagkaiba sa basic facial?",
        a: "Mas maikli ang basic: cleanse at hydration. May device ang Hydro Facial: exfoliation, extraction, at serum. Ang presyo at oras ay ang live na row, hindi numerong nakatype sa pahinang ito.",
      },
      {
        q: "May downtime ba?",
        a: "Hindi peel. Madalas mamula nang ilang oras. Kung kalmado kinabukasan, okay ang makeup. Iwasan ang malakas na acid at retinoid nang ilang araw.",
      },
      {
        q: "Gagamot ba nito ang acne o melasma?",
        a: "Hindi. Nililinis at hinuhydrate ang visit na iyon. Hindi ito gamot at hindi nangangakong mawawala ang diagnosis.",
      },
    ],
  },
  pa: {
    whoHeading: "Hydro Facial ਕਿਸ ਲਈ ਹੈ",
    who: [
      `Hydro Facial ਡਿਵਾਈਸ ਵਾਲਾ ਫੇਸ਼ੀਅਲ ਹੈ: ਸਫਾਈ, ਐਕਸਫੋਲੀਏਸ਼ਨ, ਐਕਸਟ੍ਰੈਕਸ਼ਨ ਅਤੇ ਸੀਰਮ। ਇਸ ਪੰਨੇ ਤੇ ਨਾਮ Hydro Facial ਹੈ। Marinelle Trevino ਇਹ ਖੁਦ ਕਰਦੀ ਹੈ। ${ADDRESS.pa}`,
      "ਇਹ ਉਦੋਂ ਫਬਦਾ ਹੈ ਜਦੋਂ ਦੁਪਹਿਰ ਤੱਕ ਚਮਕ ਅਤੇ ਸ਼ਾਮ ਤੱਕ ਕਸਾਵਟ ਹੋਵੇ, ਜਦੋਂ ਚਮੜੀ ਆਸਾਨੀ ਨਾਲ ਨਿਸ਼ਾਨ ਪਾ ਲਵੇ ਅਤੇ ਸਖ਼ਤ ਰਗੜ ਨਾ ਚਾਹੀਦੀ ਹੋਵੇ, ਅਤੇ ਜਦੋਂ ਰਿਕਵਰੀ ਦਾ ਦਿਨ ਨਾ ਹੋਵੇ। ਬੁਕਿੰਗ ਤੇ ਦੱਸੋ ਜੇ ਦਾਗ ਪੈਣ, ਰਿਐਕਸ਼ਨ ਹੋਵੇ ਜਾਂ ਰੈਟਿਨੋਇਡ ਵਰਤਦੇ ਹੋ। ਇਹ ਡਾਕਟਰੀ ਪੀਲ ਨਹੀਂ ਅਤੇ ਚਮੜੀ ਦੀ ਬਿਮਾਰੀ ਦਾ ਇਲਾਜ ਨਹੀਂ।",
    ],
    processHeading: "Hydro Facial, ਕਦਮ ਦਰ ਕਦਮ",
    process: [
      "ਤੁਸੀਂ ਦੱਸਦੇ ਹੋ ਇਸ ਵਿਜ਼ਿਟ ਤੋਂ ਕੀ ਚਾਹੀਦਾ ਹੈ ਅਤੇ ਚਮੜੀ ਕੀ ਬਰਦਾਸ਼ਤ ਨਹੀਂ ਕਰਦੀ।",
      "ਪਹਿਲਾਂ ਸਫਾਈ, ਫਿਰ ਵੋਰਟੈਕਸ ਜੋ ਜਮ੍ਹਾਂ ਢਿੱਲਾ ਕਰਦਾ ਹੈ ਅਤੇ ਜਿੱਥੇ ਠੀਕ ਹੋਵੇ ਐਕਸਟ੍ਰੈਕਟ ਕਰਦਾ ਹੈ।",
      "ਸੀਰਮ ਨਮੀ ਲਈ ਹੈ। ਚੋਣ ਤੁਹਾਡੀ ਗੱਲ ਅਨੁਸਾਰ ਹੈ, ਕਿਸੇ ਲਿਪੀ ਅਨੁਸਾਰ ਨਹੀਂ।",
      "ਮੋਇਸਚਰਾਈਜ਼ਰ ਅਤੇ ਸਨਸਕ੍ਰੀਨ ਨਾਲ ਵਿਜ਼ਿਟ ਖਤਮ। ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਚਮੜੀ ਦੇਖ ਸਕਦੇ ਹੋ।",
    ],
    healingHeading: "ਡਾਊਨਟਾਈਮ ਅਤੇ ਨਤੀਜਾ ਕਿੰਨੀ ਦੇਰ",
    healing: [
      "ਕਈ ਹਫ਼ਤਿਆਂ ਦਾ ਠੀਕ ਹੋਣਾ ਨਹੀਂ। ਜ਼ਿਆਦਾਤਰ ਉਸੇ ਦਿਨ ਥੋੜ੍ਹੀ ਦੇਰ ਗੁਲਾਬੀ ਰਹਿੰਦੇ ਹਨ। ਅਗਲੇ ਦਿਨ ਮੇਕਅਪ ਠੀਕ ਹੈ ਜੇ ਚਮੜੀ ਸ਼ਾਂਤ ਹੋਵੇ। ਕੁਝ ਦਿਨ ਰੈਟਿਨੋਇਡ ਅਤੇ ਤੇਜ਼ ਐਸਿਡ ਛੱਡੋ।",
      "ਚਮਕ ਇਸ ਵਿਜ਼ਿਟ ਦੀ ਸਫਾਈ ਅਤੇ ਪਾਣੀ ਹੈ, ਸਥਾਈ ਬਦਲਾਅ ਨਹੀਂ। ਘਰ ਦੀ ਸੁੱਕੀ ਹਵਾ ਅਤੇ ਉਤਪਾਦ ਤੈਅ ਕਰਦੇ ਹਨ ਕਿ ਕਿੰਨੀ ਛੇਤੀ ਫਿੱਕੀ ਪਵੇ। ਸਾਰਣੀ ਇੱਕ Hydro Facial ਦਾ ਲਾਈਵ ਸਮਾਂ ਅਤੇ ਕੀਮਤ ਹੈ।",
    ],
    pagesHeading: "ਹੋਰ ਫੇਸ਼ੀਅਲ",
    pages: [
      { key: "facial-west", label: "ਵੈਸਟ ਐਡਮੰਟਨ ਦੇ ਸਾਰੇ ਫੇਸ਼ੀਅਲ" },
      { key: "deep-cleansing-facial", label: "ਡੂੰਘੀ ਸਫਾਈ" },
    ],
    guidesHeading: "ਅੱਗੇ ਪੜ੍ਹੋ",
    guides: [
      { slug: "hydra-facial-edmonton-oily-but-thirsty-furnace-season-skin", label: "ਦੁਪਹਿਰ ਤੱਕ ਚਮਕ, ਸ਼ਾਮ ਤੱਕ ਕਸਾਵਟ (English)" },
      { slug: "hydra-facial-west-edmonton-farmfair-no-downtime", label: "ਬਿਨਾਂ ਰਿਕਵਰੀ ਦਿਨ ਦੀ ਚਮਕ (English)" },
    ],
    faqs: [
      {
        q: "ਬੇਸਿਕ ਫੇਸ਼ੀਅਲ ਤੋਂ ਕੀ ਫਰਕ ਹੈ?",
        a: "ਬੇਸਿਕ ਛੋਟੀ ਸਫਾਈ ਅਤੇ ਨਮੀ ਹੈ। Hydro Facial ਵਿੱਚ ਡਿਵਾਈਸ ਹੈ: ਐਕਸਫੋਲੀਏਸ਼ਨ, ਐਕਸਟ੍ਰੈਕਸ਼ਨ ਅਤੇ ਸੀਰਮ। ਕੀਮਤ ਅਤੇ ਸਮਾਂ ਲਾਈਵ ਕਤਾਰਾਂ ਹਨ।",
      },
      {
        q: "ਕੀ ਡਾਊਨਟਾਈਮ ਹੈ?",
        a: "ਪੀਲ ਨਹੀਂ। ਕੁਝ ਘੰਟੇ ਗੁਲਾਬੀ ਹੋ ਸਕਦਾ ਹੈ। ਅਗਲੇ ਦਿਨ ਸ਼ਾਂਤ ਹੋਵੇ ਤਾਂ ਮੇਕਅਪ ਠੀਕ ਹੈ। ਕੁਝ ਦਿਨ ਤੇਜ਼ ਐਸਿਡ ਅਤੇ ਰੈਟਿਨੋਇਡ ਛੱਡੋ।",
      },
      {
        q: "ਕੀ ਇਹ ਮੁਹਾਸੇ ਜਾਂ ਮੇਲਾਸਮਾ ਠੀਕ ਕਰਦਾ ਹੈ?",
        a: "ਨਹੀਂ। ਇਹ ਉਸ ਵਿਜ਼ਿਟ ਲਈ ਸਾਫ਼ ਅਤੇ ਨਮ ਕਰਦਾ ਹੈ। ਡਾਕਟਰੀ ਇਲਾਜ ਨਹੀਂ।",
      },
    ],
  },
  ar: {
    whoHeading: "لمن يناسب Hydro Facial",
    who: [
      `Hydro Facial فيشيال بجهاز: تنظيف وتقشير واستخراج وإدخال سيروم. الاسم في هذه الصفحة Hydro Facial. مارينيل تريفينو تنفّذه بنفسها. ${ADDRESS.ar}`,
      "يناسب بشرة تلمع عند الظهر وتشد مساءً، وبشرة تتبقع إن فُركت بقوة، وجدول لا يحتمل يوم تعافٍ. قولي عند الحجز إن كنتِ تتندبين أو تتفاعلين أو تستخدمين ريتينويد. ليس تقشيراً طبياً وليس علاجاً لمرض جلدي.",
    ],
    processHeading: "Hydro Facial خطوة بخطوة",
    process: [
      "تقولين ماذا تريدين من هذه الزيارة وما لا تحتمله البشرة.",
      "تنظيف أولاً، ثم خطوة الدوامة التي تفك التراكم وتستخرج حيث يناسب الاستخراج.",
      "السيروم للترطيب. الاختيار يتبع ما قلته، لا نصاً جاهزاً.",
      "مرطب وواقي شمس يختمان الزيارة. ترين البشرة قبل أن تغادري.",
    ],
    healingHeading: "فترة التعافي ومدة النتيجة",
    healing: [
      "لا أسابيع شفاء. معظم الناس يحمرّون قليلاً في اليوم نفسه. المكياج في اليوم التالي مناسب إن كانت البشرة هادئة. تجنبي الريتينويد والأحماض القوية يومين.",
      "التوهج هو تنظيف وماء هذه الزيارة، لا تغييراً دائماً. هواء البيت الجاف ومنتجاتكِ يقرران سرعة زواله. الجدول هو السعر والوقت المباشر لـ Hydro Facial واحد.",
    ],
    pagesHeading: "فيشيالات أخرى",
    pages: [
      { key: "facial-west", label: "كل فيشيالات غرب إدمونتون" },
      { key: "deep-cleansing-facial", label: "تنظيف عميق" },
    ],
    guidesHeading: "اقرئي أيضاً",
    guides: [
      { slug: "hydra-facial-edmonton-oily-but-thirsty-furnace-season-skin", label: "لامعة عند الظهر ومشدودة عند العشاء (English)" },
      { slug: "hydra-facial-west-edmonton-brown-skin-dark-marks-glow-dont-scrub", label: "بشرة سمراء تتبقع إن فُركت (English)" },
    ],
    faqs: [
      {
        q: "ما الفرق عن الفيشيال الأساسي؟",
        a: "الأساسي تنظيف وترطيب أقصر. Hydro Facial يضيف الجهاز: تقشير واستخراج وسيروم. الأسعار والأوقات صفوف مباشرة، ليست رقماً مكتوباً في هذه الصفحة.",
      },
      {
        q: "هل هناك فترة تعافٍ؟",
        a: "ليس تقشيراً. قد يكون هناك احمرار لساعات. المكياج في اليوم التالي مناسب إن هدأت البشرة. تجنبي الأحماض القوية والريتينويد يومين.",
      },
      {
        q: "هل يعالج حب الشباب أو الكلف؟",
        a: "لا. ينظّف ويرطّب تلك الزيارة. ليس علاجاً طبياً ولا يعد بإزالة تشخيص.",
      },
    ],
  },
};

const volume: Pack = {
  en: {
    whoHeading: "Who volume lash extensions are for",
    who: [
      `Volume lashes are lightweight fans on your own lashes, fuller than one extension on each natural lash. Marinelle Trevino applies the set herself. ${ADDRESS.en}`,
      "They suit someone who wants that fullness and can keep the lash line dry and free of oil. If you want a lighter day-to-day look, classic or hybrid is on the lash extensions page. A lash lift is not on the menu.",
    ],
    processHeading: "The volume set, step by step",
    process: [
      "Arrive with clean lashes. No mascara, no oil, no serum on the lash line.",
      "You agree the shape and the density before the fans go on. Density on the menu is the live service name, not a promise of a heavier set than that name.",
      "You rest with your eyes closed while the fans are placed, one natural lash at a time.",
      "You check the set in the mirror before you leave.",
    ],
    aftercareHeading: "Aftercare",
    aftercare: [
      "Keep the extensions dry for the first 24 hours. No shower spray on the eyes, no steam, no sauna.",
      "After that, cleanse with an oil-free lash cleanser. Oil breaks down the bond.",
      "Do not pull, rub, or pick at a fan. Do not use a spoolie to yank them.",
      "Sleeping on your back the first night keeps them off the pillow.",
    ],
    healingHeading: "How long a volume set lasts",
    healing: [
      "The extensions do not grow. Your natural lashes shed and take the fan with them, so the set looks thinner over time. That is shedding, not a failed set.",
      "A fill replaces what shed. A new set is the right booking when too little of the original set is left. The fill card on this page is the live price, the live time, and the studio's current note on when a fill still makes sense. Nothing on this page overrides that note.",
    ],
    pagesHeading: "Other lash sets",
    pages: [],
    guidesHeading: "Read next",
    guides: [],
    faqs: [
      {
        q: "How long do volume lashes last?",
        a: "They last until the natural lash they are on sheds. A fill replaces what shed. When too little of the set is left, book a new set. The fill card on this page is the studio's current timing note, price, and appointment length.",
      },
      {
        q: "What if I want something lighter?",
        a: "Classic is one extension on each natural lash. Hybrid mixes classic and volume. Both are on the lash extensions page, with their own live prices.",
      },
    ],
  },
  es: {
    whoHeading: "Para quién son las extensiones de volumen",
    who: [
      `Las pestañas de volumen son abanicos ligeros sobre tus pestañas, más llenos que una extensión por pestaña natural. Marinelle Trevino pone el set ella misma. ${ADDRESS.es}`,
      "Sirven si quieres esa plenitud y puedes mantener la línea de las pestañas seca y sin aceite. Si quieres algo más ligero, clásicas o híbridas están en la página de extensiones. El lifting de pestañas no está en el menú.",
    ],
    processHeading: "El set de volumen, paso a paso",
    process: [
      "Llega con las pestañas limpias. Sin rímel, sin aceite, sin sérum en la línea.",
      "Se acuerda la forma y la densidad antes de poner los abanicos. La densidad es el nombre del servicio en el menú, no un set más pesado que ese nombre.",
      "Descansas con los ojos cerrados mientras se colocan los abanicos, una pestaña natural cada vez.",
      "Revisas el set en el espejo antes de irte.",
    ],
    aftercareHeading: "Cuidados",
    aftercare: [
      "Mantén las extensiones secas las primeras 24 horas. Nada de agua en los ojos, vapor ni sauna.",
      "Después, límpialas con un limpiador sin aceite. El aceite suelta la adhesión.",
      "No tires, frotes ni arranques un abanico.",
      "Dormir boca arriba la primera noche las aleja de la almohada.",
    ],
    healingHeading: "Cuánto dura un set de volumen",
    healing: [
      "Las extensiones no crecen. Tus pestañas naturales se caen y se llevan el abanico, así que el set se ve más fino. Eso es caída natural, no un set fallido.",
      "El relleno repone lo que se cayó. Un set nuevo es lo correcto cuando queda muy poco del original. La ficha del relleno en esta página es el precio en vivo, el tiempo y la nota actual del estudio sobre cuándo un relleno todavía tiene sentido.",
    ],
    pagesHeading: "Otros sets",
    pages: [],
    guidesHeading: "Sigue leyendo",
    guides: [],
    faqs: [
      {
        q: "¿Cuánto duran las pestañas de volumen?",
        a: "Duran hasta que se cae la pestaña natural que las sostiene. El relleno repone lo caído. Si queda muy poco, reserva un set nuevo. La ficha del relleno es la nota, el precio y la duración actuales.",
      },
      {
        q: "¿Y si quiero algo más ligero?",
        a: "Clásica es una extensión por pestaña. Híbrida mezcla clásica y volumen. Están en la página de extensiones, con sus precios en vivo.",
      },
    ],
  },
  tl: {
    whoHeading: "Para kanino ang volume lash extensions",
    who: [
      `Ang volume lashes ay magagaan na fan sa sarili mong pilikmata, mas puno kaysa isang extension sa bawat natural na pilikmata. Si Marinelle Trevino ang naglalagay ng set. ${ADDRESS.tl}`,
      "Bagay kung gusto mo ang punong iyon at kaya mong panatilihing tuyo at walang langis ang lash line. Kung mas magaan ang gusto mo, classic o hybrid ang nasa pahina ng lash extensions. Wala sa menu ang lash lift.",
    ],
    processHeading: "Ang volume set, sunod-sunod",
    process: [
      "Dumating nang malinis ang pilikmata. Walang mascara, langis, o serum sa lash line.",
      "Pag-uusapan ang hugis at density bago ilagay ang fan. Ang density ay ang pangalan ng serbisyo sa menu, hindi mas mabigat na set kaysa sa pangalang iyon.",
      "Pahinga nang nakapikit habang inilalagay ang fan, isa-isang natural na pilikmata.",
      "Tingnan ang set sa salamin bago umuwi.",
    ],
    aftercareHeading: "Aftercare",
    aftercare: [
      "Panatilihing tuyo ang extensions sa unang 24 oras. Walang tubig sa mata, steam, o sauna.",
      "Pagkatapos, linisin gamit ang oil-free lash cleanser. Sinisira ng langis ang bond.",
      "Huwag hilahin, kuskusin, o dukutin ang fan.",
      "Ang pagtulog nang nakatihaya sa unang gabi ay inilalayo sila sa unan.",
    ],
    healingHeading: "Gaano katagal ang volume set",
    healing: [
      "Hindi tumutubo ang extensions. Nalalagas ang natural na pilikmata at kasama ang fan, kaya unti-unting pumapayat ang set. Pagkalagas iyon, hindi bagsak na set.",
      "Ang fill ang pumapalit sa nalagas. Bagong set ang tama kapag kakaunti na ang natira. Ang fill card sa pahinang ito ang live na presyo, oras, at ang kasalukuyang tala ng studio kung kailan tama pa ang fill.",
    ],
    pagesHeading: "Ibang set",
    pages: [],
    guidesHeading: "Basahin din",
    guides: [],
    faqs: [
      {
        q: "Gaano katagal ang volume lashes?",
        a: "Hanggang malaglag ang natural na pilikmata na kinakapitan nila. Pinapalitan ng fill ang nalagas. Kapag kakaunti na, mag-book ng bagong set. Ang fill card ang kasalukuyang tala, presyo, at tagal.",
      },
      {
        q: "Paano kung mas magaan ang gusto ko?",
        a: "Classic: isang extension bawat natural na pilikmata. Hybrid: halo ng classic at volume. Nasa pahina ng lash extensions, may sariling live na presyo.",
      },
    ],
  },
  pa: {
    whoHeading: "ਵਾਲਿਊਮ ਲੈਸ਼ ਐਕਸਟੈਂਸ਼ਨ ਕਿਸ ਲਈ ਹਨ",
    who: [
      `ਵਾਲਿਊਮ ਲੈਸ਼ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਲੈਸ਼ਾਂ ਉੱਤੇ ਹਲਕੇ ਪੱਖੇ ਹਨ, ਹਰ ਕੁਦਰਤੀ ਲੈਸ਼ ਉੱਤੇ ਇੱਕ ਐਕਸਟੈਂਸ਼ਨ ਨਾਲੋਂ ਵਧੇਰੇ ਭਰੇ। Marinelle Trevino ਸੈੱਟ ਖੁਦ ਲਾਉਂਦੀ ਹੈ। ${ADDRESS.pa}`,
      "ਇਹ ਉਹਨਾਂ ਲਈ ਹੈ ਜੋ ਇਹ ਭਰਾਅ ਚਾਹੁੰਦੇ ਹਨ ਅਤੇ ਲੈਸ਼ ਲਾਈਨ ਨੂੰ ਸੁੱਕਾ ਅਤੇ ਤੇਲ ਤੋਂ ਬਿਨਾਂ ਰੱਖ ਸਕਦੇ ਹਨ। ਹਲਕਾ ਰੋਜ਼ਾਨਾ ਲੁੱਕ ਚਾਹੀਦਾ ਹੋਵੇ ਤਾਂ ਕਲਾਸਿਕ ਜਾਂ ਹਾਈਬ੍ਰਿਡ ਲੈਸ਼ ਐਕਸਟੈਂਸ਼ਨ ਪੰਨੇ ਤੇ ਹੈ। ਲੈਸ਼ ਲਿਫਟ ਮੀਨੂ ਤੇ ਨਹੀਂ।",
    ],
    processHeading: "ਵਾਲਿਊਮ ਸੈੱਟ, ਕਦਮ ਦਰ ਕਦਮ",
    process: [
      "ਸਾਫ਼ ਲੈਸ਼ਾਂ ਨਾਲ ਆਓ। ਲੈਸ਼ ਲਾਈਨ ਤੇ ਮਸਕਾਰਾ, ਤੇਲ ਜਾਂ ਸੀਰਮ ਨਾ ਹੋਵੇ।",
      "ਪੱਖੇ ਲੱਗਣ ਤੋਂ ਪਹਿਲਾਂ ਆਕਾਰ ਅਤੇ ਘਣਤਾ ਤੈਅ ਹੁੰਦੀ ਹੈ। ਘਣਤਾ ਮੀਨੂ ਤੇ ਸੇਵਾ ਦਾ ਨਾਮ ਹੈ, ਉਸ ਨਾਮ ਤੋਂ ਭਾਰੀ ਸੈੱਟ ਦਾ ਵਾਅਦਾ ਨਹੀਂ।",
      "ਅੱਖਾਂ ਬੰਦ ਕਰਕੇ ਆਰਾਮ ਕਰੋ ਜਦੋਂ ਪੱਖੇ ਲੱਗਦੇ ਹਨ, ਇੱਕ ਕੁਦਰਤੀ ਲੈਸ਼ ਇੱਕ ਵਾਰੀ।",
      "ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਸ਼ੀਸ਼ੇ ਵਿੱਚ ਸੈੱਟ ਦੇਖੋ।",
    ],
    aftercareHeading: "ਸੰਭਾਲ",
    aftercare: [
      "ਪਹਿਲੇ 24 ਘੰਟੇ ਐਕਸਟੈਂਸ਼ਨ ਸੁੱਕੀਆਂ ਰੱਖੋ। ਅੱਖਾਂ ਤੇ ਪਾਣੀ, ਭਾਫ਼ ਜਾਂ ਸੌਨਾ ਨਹੀਂ।",
      "ਉਸ ਤੋਂ ਬਾਅਦ ਤੇਲ-ਰਹਿਤ ਲੈਸ਼ ਕਲੀਨਜ਼ਰ ਨਾਲ ਸਾਫ਼ ਕਰੋ। ਤੇਲ ਬਾਂਡ ਖੋਲ੍ਹ ਦਿੰਦਾ ਹੈ।",
      "ਪੱਖਾ ਨਾ ਖਿੱਚੋ, ਨਾ ਰਗੜੋ, ਨਾ ਚੁੱਕੋ।",
      "ਪਹਿਲੀ ਰਾਤ ਪਿੱਠ ਉੱਤੇ ਸੌਣਾ ਉਹਨਾਂ ਨੂੰ ਸਿਰਹਾਣੇ ਤੋਂ ਦੂਰ ਰੱਖਦਾ ਹੈ।",
    ],
    healingHeading: "ਵਾਲਿਊਮ ਸੈੱਟ ਕਿੰਨੀ ਦੇਰ ਰਹਿੰਦਾ ਹੈ",
    healing: [
      "ਐਕਸਟੈਂਸ਼ਨ ਨਹੀਂ ਵਧਦੀਆਂ। ਕੁਦਰਤੀ ਲੈਸ਼ ਝੜਦੀ ਹੈ ਅਤੇ ਪੱਖਾ ਨਾਲ ਲੈ ਜਾਂਦੀ ਹੈ, ਇਸ ਲਈ ਸੈੱਟ ਪਤਲਾ ਦਿਖਦਾ ਹੈ। ਇਹ ਝੜਨਾ ਹੈ, ਫੇਲ੍ਹ ਸੈੱਟ ਨਹੀਂ।",
      "ਫਿੱਲ ਉਹ ਬਦਲਦੀ ਹੈ ਜੋ ਝੜ ਗਿਆ। ਨਵਾਂ ਸੈੱਟ ਉਦੋਂ ਠੀਕ ਹੈ ਜਦੋਂ ਅਸਲੀ ਸੈੱਟ ਬਹੁਤ ਘੱਟ ਰਹਿ ਜਾਵੇ। ਇਸ ਪੰਨੇ ਦਾ ਫਿੱਲ ਕਾਰਡ ਲਾਈਵ ਕੀਮਤ, ਸਮਾਂ ਅਤੇ ਸਟੂਡੀਓ ਦੀ ਮੌਜੂਦਾ ਨੋਟ ਹੈ ਕਿ ਫਿੱਲ ਕਦੋਂ ਅਜੇ ਵੀ ਠੀਕ ਹੈ।",
    ],
    pagesHeading: "ਹੋਰ ਸੈੱਟ",
    pages: [],
    guidesHeading: "ਅੱਗੇ ਪੜ੍ਹੋ",
    guides: [],
    faqs: [
      {
        q: "ਵਾਲਿਊਮ ਲੈਸ਼ ਕਿੰਨੀ ਦੇਰ ਰਹਿੰਦੀਆਂ ਹਨ?",
        a: "ਜਦ ਤੱਕ ਉਹ ਕੁਦਰਤੀ ਲੈਸ਼ ਝੜੇ ਜਿਸ ਉੱਤੇ ਲੱਗੀਆਂ ਹਨ। ਫਿੱਲ ਝੜੀ ਹੋਈ ਬਦਲਦੀ ਹੈ। ਬਹੁਤ ਘੱਟ ਰਹਿ ਜਾਵੇ ਤਾਂ ਨਵਾਂ ਸੈੱਟ ਬੁੱਕ ਕਰੋ। ਫਿੱਲ ਕਾਰਡ ਮੌਜੂਦਾ ਨੋਟ, ਕੀਮਤ ਅਤੇ ਸਮਾਂ ਹੈ।",
      },
      {
        q: "ਜੇ ਹਲਕਾ ਚਾਹੀਦਾ ਹੋਵੇ?",
        a: "ਕਲਾਸਿਕ ਹਰ ਕੁਦਰਤੀ ਲੈਸ਼ ਉੱਤੇ ਇੱਕ ਐਕਸਟੈਂਸ਼ਨ ਹੈ। ਹਾਈਬ੍ਰਿਡ ਕਲਾਸਿਕ ਅਤੇ ਵਾਲਿਊਮ ਮਿਲਾਉਂਦਾ ਹੈ। ਦੋਵੇਂ ਲੈਸ਼ ਐਕਸਟੈਂਸ਼ਨ ਪੰਨੇ ਤੇ ਹਨ, ਆਪਣੀ ਲਾਈਵ ਕੀਮਤ ਨਾਲ।",
      },
    ],
  },
  ar: {
    whoHeading: "لمن وصلات رموش الفوليوم",
    who: [
      `رموش الفوليوم مراوح خفيفة على رموشك، أكثر امتلاءً من وصلة واحدة على كل رمش طبيعي. مارينيل تريفينو تركّب المجموعة بنفسها. ${ADDRESS.ar}`,
      "تناسب من تريد هذا الامتلاء وتستطيع إبقاء خط الرموش جافاً وخالياً من الزيت. إن أردتِ أخف لليوم، الكلاسيك أو الهايبرد في صفحة وصلات الرموش. رفع الرموش ليس في القائمة.",
    ],
    processHeading: "مجموعة الفوليوم خطوة بخطوة",
    process: [
      "تعالي برموش نظيفة. بلا ماسكارا ولا زيت ولا سيروم على خط الرموش.",
      "يُتفق على الشكل والكثافة قبل وضع المراوح. الكثافة هي اسم الخدمة في القائمة، لا وعداً بمجموعة أثقل من ذلك الاسم.",
      "تستريحين وعيناكِ مغمضتان بينما تُوضع المراوح، رمش طبيعي في كل مرة.",
      "تتفقدين المجموعة في المرآة قبل المغادرة.",
    ],
    aftercareHeading: "العناية",
    aftercare: [
      "أبقِ الوصلات جافة أول 24 ساعة. لا ماء على العينين ولا بخار ولا ساونا.",
      "بعد ذلك نظّفي بمنظّف رموش بلا زيت. الزيت يفك اللاصق.",
      "لا تسحبي مروحة ولا تفركيها ولا تنزعيها.",
      "النوم على الظهر في الليلة الأولى يبعدها عن الوسادة.",
    ],
    healingHeading: "كم تدوم مجموعة الفوليوم",
    healing: [
      "الوصلات لا تنمو. رموشك الطبيعية تتساقط وتأخذ المروحة معها، فتبدو المجموعة أخف. هذا تساقط، لا مجموعة فاشلة.",
      "التعبئة تعوّض ما سقط. مجموعة جديدة هي الحجز الصحيح حين يبقى القليل من الأصلية. بطاقة التعبئة في هذه الصفحة هي السعر المباشر والوقت وملاحظة الاستوديو الحالية عن موعد ما زالت التعبئة مناسبة.",
    ],
    pagesHeading: "مجموعات أخرى",
    pages: [],
    guidesHeading: "اقرئي أيضاً",
    guides: [],
    faqs: [
      {
        q: "كم تدوم رموش الفوليوم؟",
        a: "حتى يتساقط الرمش الطبيعي الذي تحمله. التعبئة تعوّض المتساقط. إن بقي القليل فاحجزي مجموعة جديدة. بطاقة التعبئة هي الملاحظة والسعر والمدة الحالية.",
      },
      {
        q: "وإن أردت أخف؟",
        a: "الكلاسيك وصلة واحدة لكل رمش طبيعي. الهايبرد يخلط الكلاسيك والفوليوم. كلاهما في صفحة وصلات الرموش بأسعارهما المباشرة.",
      },
    ],
  },
};

const COPY: Partial<Record<LandingKey, Pack>> = {
  "powder-brows": powder,
  "facial-west": facial,
  "hydra-facial": hydro,
  "volume-lashes": volume,
};

export function getStrength(key: LandingKey, locale: Locale): StrengthCopy | null {
  const pack = COPY[key];
  if (!pack) return null;
  return pack[locale] || pack.en;
}

/** Keeper guides only. A cut slug is dropped so the page never links it. */
export function strengthGuideLinks(copy: StrengthCopy): Array<{ href: string; label: string }> {
  const seen = new Set<string>();
  const links: Array<{ href: string; label: string }> = [];
  for (const guide of copy.guides) {
    if (isPrunedBlog({ slug: guide.slug })) continue;
    const href = blogPostPath(guide.slug);
    if (seen.has(href)) continue;
    seen.add(href);
    links.push({ href, label: guide.label });
  }
  return links;
}
