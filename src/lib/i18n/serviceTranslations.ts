import type { Locale } from "@/components/i18n/LanguageContext";

export interface TranslatedService {
  name: string;
  description: string;
}

const SERVICE_FALLBACK_TRANSLATIONS: Record<string, Record<Locale, TranslatedService>> = {
  "Classic Set": {
    en: {
      name: "Classic Set",
      description: "One extension is attached to one natural lash. Gives a natural, mascara-like look."
    },
    es: {
      name: "Juego Clásico de Pestañas",
      description: "Se aplica una extensión a cada pestaña natural. Brinda un aspecto natural y definido."
    },
    tl: {
      name: "Classic Lash Set",
      description: "Isang extension sa bawat natural na pilikmata. Nagbibigay ng natural na hitsura."
    },
    pa: {
      name: "ਕਲਾਸਿਕ ਲੇਸ਼ ਸੈੱਟ",
      description: "ਇੱਕ ਕੁਦਰਤੀ ਲੇਸ਼ 'ਤੇ ਇੱਕ ਐਕਸਟੈਂਸ਼ਨ ਲਗਾਈ ਜਾਂਦੀ ਹੈ। ਸੁਭਾਵਿਕ ਦਿੱਖ ਦਿੰਦੀ ਹੈ।"
    },
    ar: {
      name: "مجموعة الرموش الكلاسيكية",
      description: "يتم تركيب رمش واحد على كل رمش طبيعي، مما يعطي مظهراً طبيعياً وجذاباً."
    }
  },
  "Classic Fill": {
    en: {
      name: "Classic Fill",
      description: "Keep your classic lash extensions looking fresh and full with a refill."
    },
    es: {
      name: "Relleno Clásico",
      description: "Mantén tus extensiones de pestañas clásicas frescas y abundantes con este mantenimiento."
    },
    tl: {
      name: "Classic Lash Fill",
      description: "Panatilihing sariwa at puno ang iyong classic lash extensions."
    },
    pa: {
      name: "ਕਲਾਸਿਕ ਫਿਲ",
      description: "ਆਪਣੀ ਲੇਸ਼ ਐਕਸਟੈਂਸ਼ਨ ਨੂੰ ਤਾਜ਼ਾ ਅਤੇ ਭਰਪੂਰ ਰੱਖੋ।"
    },
    ar: {
      name: "تعبئة الرموش الكلاسيكية",
      description: "حافظي على رموشك الكلاسيكية متألقة وممتلئة بلمسة تجديد."
    }
  },
  "Hybrid Set": {
    en: {
      name: "Hybrid Set",
      description: "A mix of classic and volume lashes. Offers a fuller yet textured appearance."
    },
    es: {
      name: "Juego Híbrido de Pestañas",
      description: "Combinación de pestañas clásicas y de volumen. Brinda un aspecto más denso y con textura."
    },
    tl: {
      name: "Hybrid Lash Set",
      description: "Pinaghalong classic at volume lashes para sa magandang balanse ng kapal."
    },
    pa: {
      name: "ਹਾਈਬ੍ਰਿਡ ਲੇਸ਼ ਸੈੱਟ",
      description: "ਕਲਾਸਿਕ ਅਤੇ ਵੋਲਿਊਮ ਲੇਸ਼ਿਜ਼ ਦਾ ਸੁਮੇਲ।"
    },
    ar: {
      name: "مجموعة الرموش الهجينة (هايبرد)",
      description: "مزيج بين الرموش الكلاسيكية ورموش الكثافة لمظهر أكثر امتلاءً وتألقاً."
    }
  },
  "Hybrid Fill": {
    en: {
      name: "Hybrid Fill",
      description: "Refill for hybrid set to maintain texture and density."
    },
    es: {
      name: "Relleno Híbrido",
      description: "Relleno para el juego híbrido para mantener la textura y la densidad deseada."
    },
    tl: {
      name: "Hybrid Lash Fill",
      description: "Retoke para sa hybrid lash set."
    },
    pa: {
      name: "ਹਾਈਬ੍ਰਿਡ ਫਿਲ",
      description: "ਹਾਈਬ੍ਰਿਡ ਲੇਸ਼ਿਜ਼ ਲਈ ਰਿਫਿਲ।"
    },
    ar: {
      name: "تعبئة الرموش الهجينة",
      description: "تعبئة رموش الهايبرد للحفاظ على الكثافة والشكل الجذاب."
    }
  },
  "Soft Volume Set (3D-5D)": {
    en: {
      name: "Soft Volume Set (3D-5D)",
      description: "Create a soft, fluffy, and fuller lash look with lightweight multi-dimensional fans."
    },
    es: {
      name: "Juego de Volumen Suave (3D-5D)",
      description: "Una mirada suave, esponjosa y más abundante con abanicos ligeros multidimensionales, incluidos estilos YY, W y UU y abanicos prehechos 4D–5D. Cada juego se adapta a la forma de tus ojos."
    },
    tl: {
      name: "Soft Volume Lash Set (3D-5D)",
      description: "Malambot, fluffy at mas makapal na pilikmata gamit ang magagaan na multi-dimensional fans, kasama ang YY, W, UU at premade na 4D–5D fans. Iniaangkop ang bawat set sa hugis ng iyong mata."
    },
    pa: {
      name: "ਸੌਫਟ ਵੋਲਿਊਮ ਲੇਸ਼ ਸੈੱਟ (3D-5D)",
      description: "ਹਲਕੇ ਮਲਟੀ-ਡਾਇਮੈਂਸ਼ਨਲ ਫੈਨਾਂ ਨਾਲ ਨਰਮ, ਫੁੱਲੀ ਅਤੇ ਭਰਪੂਰ ਲੇਸ਼ ਦਿੱਖ, ਜਿਸ ਵਿੱਚ YY, W, UU ਅਤੇ 4D–5D ਪ੍ਰੀਮੇਡ ਫੈਨ ਸ਼ਾਮਲ ਹਨ। ਹਰ ਸੈੱਟ ਤੁਹਾਡੀਆਂ ਅੱਖਾਂ ਦੀ ਸ਼ਕਲ ਮੁਤਾਬਕ ਬਣਾਇਆ ਜਾਂਦਾ ਹੈ।"
    },
    ar: {
      name: "مجموعة الفوليوم الناعم (3D-5D)",
      description: "إطلالة رموش ناعمة وكثيفة بمراوح خفيفة متعددة الأبعاد، منها أنماط YY وW وUU ومراوح جاهزة 4D–5D. تُصمَّم كل مجموعة لتناسب شكل عينيك."
    }
  },
  "Soft Volume Fill": {
    en: {
      name: "Soft Volume Fill",
      description: "Refresh your volume lash extensions by replacing lashes that have naturally shed."
    },
    es: {
      name: "Relleno de Volumen Suave",
      description: "Renueva tus extensiones de volumen reemplazando las pestañas que se cayeron de forma natural. Incluye el retiro de las extensiones crecidas, un baño de pestañas y abanicos ligeros nuevos. Se recomienda cada 2–3 semanas, llegando con al menos el 40–50% de tus extensiones; con menos del 40% o más de 4 semanas desde tu última cita, puede requerirse un juego completo."
    },
    tl: {
      name: "Soft Volume Lash Fill",
      description: "I-refresh ang iyong volume lash extensions sa pagpapalit ng mga pilikmatang natural na nalagas. Kasama ang pagtanggal ng mga humabang extension, lash bath at bagong magagaan na volume fans. Inirerekomenda tuwing 2–3 linggo, na may natitira pang hindi bababa sa 40–50% ng iyong extensions; kung mas mababa sa 40% o lampas 4 na linggo mula sa huling appointment, maaaring kailanganin ang bagong full set."
    },
    pa: {
      name: "ਸੌਫਟ ਵੋਲਿਊਮ ਫਿਲ",
      description: "ਕੁਦਰਤੀ ਤੌਰ 'ਤੇ ਝੜੀਆਂ ਲੇਸ਼ਿਜ਼ ਦੀ ਥਾਂ ਨਵੀਆਂ ਲਗਾ ਕੇ ਆਪਣੀ ਵੋਲਿਊਮ ਲੇਸ਼ ਐਕਸਟੈਂਸ਼ਨ ਨੂੰ ਤਾਜ਼ਾ ਕਰੋ। ਇਸ ਵਿੱਚ ਵਧੀਆਂ ਐਕਸਟੈਂਸ਼ਨਾਂ ਹਟਾਉਣਾ, ਲੇਸ਼ ਬਾਥ ਅਤੇ ਨਵੇਂ ਹਲਕੇ ਵੋਲਿਊਮ ਫੈਨ ਸ਼ਾਮਲ ਹਨ। ਹਰ 2–3 ਹਫ਼ਤਿਆਂ ਬਾਅਦ ਸਿਫ਼ਾਰਸ਼ ਕੀਤੀ ਜਾਂਦੀ ਹੈ, ਜਦੋਂ ਘੱਟੋ-ਘੱਟ 40–50% ਐਕਸਟੈਂਸ਼ਨਾਂ ਬਾਕੀ ਹੋਣ; 40% ਤੋਂ ਘੱਟ ਜਾਂ ਆਖਰੀ ਮੁਲਾਕਾਤ ਤੋਂ 4 ਹਫ਼ਤਿਆਂ ਤੋਂ ਵੱਧ ਹੋਣ 'ਤੇ ਪੂਰਾ ਸੈੱਟ ਲੋੜੀਂਦਾ ਹੋ ਸਕਦਾ ਹੈ।"
    },
    ar: {
      name: "تعبئة الفوليوم الناعم",
      description: "جدّدي رموش الفوليوم باستبدال الرموش التي تساقطت طبيعياً لاستعادة مظهرها الكثيف والناعم. تشمل الخدمة إزالة الامتدادات التي نمت، وتنظيف الرموش، وتركيب مراوح فوليوم خفيفة جديدة. يُنصح بها كل 2–3 أسابيع مع بقاء 40–50% على الأقل من الامتدادات؛ وإذا بقي أقل من 40% أو مرّ أكثر من 4 أسابيع على آخر موعد، فقد تحتاجين إلى مجموعة كاملة."
    }
  },
  "Volume Set 6D-10D": {
    en: {
      name: "Volume Set 6D-10D",
      description: "Full, fluffy, and glam with handmade 6D-10D fans on each natural lash."
    },
    es: {
      name: "Juego de Volumen 6D-10D",
      description: "Pestañas llenas, esponjosas y glam: abanicos hechos a mano de 6D–10D en cada pestaña natural para una línea más oscura y más densidad, con un acabado suave y ligero, sin verse pesadas. Menos natural que el clásico o el volumen suave: es tu juego más atrevido."
    },
    tl: {
      name: "Volume Lash Set (6D-10D)",
      description: "Puno, fluffy at glam: handmade na 6D–10D fans sa bawat natural na pilikmata para sa mas maitim na lash line at mas makapal na hitsura, nang hindi mabigat. Hindi kasing-natural ng Classic o Soft Volume — ito ang bold at full-glam na set."
    },
    pa: {
      name: "ਵੋਲਿਊਮ ਲੇਸ਼ ਸੈੱਟ (6D-10D)",
      description: "ਭਰਪੂਰ, ਫੁੱਲੀ ਅਤੇ ਗਲੈਮ: ਹਰ ਕੁਦਰਤੀ ਲੇਸ਼ 'ਤੇ ਹੱਥ ਨਾਲ ਬਣੇ 6D–10D ਫੈਨ, ਗੂੜ੍ਹੀ ਲੇਸ਼ ਲਾਈਨ ਅਤੇ ਵੱਧ ਘਣਤਾ ਲਈ, ਭਾਰੀ ਦਿੱਖ ਤੋਂ ਬਿਨਾਂ। ਕਲਾਸਿਕ ਜਾਂ ਸੌਫਟ ਵੋਲਿਊਮ ਜਿੰਨਾ ਕੁਦਰਤੀ ਨਹੀਂ — ਇਹ ਬੋਲਡ, ਫੁੱਲ-ਗਲੈਮ ਸੈੱਟ ਹੈ।"
    },
    ar: {
      name: "مجموعة الفوليوم 6D-10D",
      description: "رموش كثيفة وناعمة بإطلالة جريئة: مراوح 6D–10D مصنوعة يدوياً على كل رمش طبيعي لخط رموش أغمق وكثافة أكبر بلمسة ريشية خفيفة دون ثقل. أقل طبيعية من الكلاسيك أو الفوليوم الناعم، فهي مجموعتك الجريئة."
    }
  },
  "Volume Fill": {
    en: {
      name: "Volume Fill",
      description: "Maintain your fluffy volume lashes with a refill that replaces naturally shed extensions."
    },
    es: {
      name: "Relleno de Volumen",
      description: "Mantén tus pestañas de volumen esponjosas con un relleno: reemplaza las extensiones que se cayeron de forma natural y rellena los huecos para devolver densidad y equilibrio. Llega con al menos el 40–50% de tus extensiones. Solo se rellenan pestañas aplicadas originalmente por Marinelle; ven con las pestañas limpias y sin maquillaje."
    },
    tl: {
      name: "Volume Lash Fill",
      description: "Panatilihing fluffy ang iyong volume lashes sa isang retoke: pinapalitan ang mga extension na natural na nalagas at pinupunan ang mga puwang para maibalik ang kapal at balanse. Pumunta nang may natitira pang hindi bababa sa 40–50% ng iyong extensions. Para lamang sa pilikmatang orihinal na ikinabit ni Marinelle; pumunta nang malinis at walang makeup ang pilikmata."
    },
    pa: {
      name: "ਵੋਲਿਊਮ ਫਿਲ",
      description: "ਰਿਫਿਲ ਨਾਲ ਆਪਣੀਆਂ ਵੋਲਿਊਮ ਲੇਸ਼ਿਜ਼ ਨੂੰ ਫੁੱਲੀ ਰੱਖੋ: ਕੁਦਰਤੀ ਤੌਰ 'ਤੇ ਝੜੀਆਂ ਐਕਸਟੈਂਸ਼ਨਾਂ ਬਦਲੀਆਂ ਜਾਂਦੀਆਂ ਹਨ ਅਤੇ ਖਾਲੀ ਥਾਵਾਂ ਭਰੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਘੱਟੋ-ਘੱਟ 40–50% ਐਕਸਟੈਂਸ਼ਨਾਂ ਬਾਕੀ ਹੋਣ। ਸਿਰਫ਼ ਮੈਰੀਨੇਲ ਵੱਲੋਂ ਲਗਾਈਆਂ ਲੇਸ਼ਿਜ਼ ਹੀ ਫਿਲ ਲਈ ਯੋਗ ਹਨ; ਸਾਫ਼, ਬਿਨਾਂ ਮੇਕਅੱਪ ਵਾਲੀਆਂ ਲੇਸ਼ਿਜ਼ ਨਾਲ ਆਓ।"
    },
    ar: {
      name: "تعبئة الرموش الفوليوم",
      description: "حافظي على رموش الفوليوم ناعمة وكثيفة بالتعبئة: نستبدل الامتدادات التي تساقطت طبيعياً ونملأ الفراغات لاستعادة الكثافة والتوازن. احضري مع بقاء 40–50% على الأقل من امتداداتك. التعبئة متاحة فقط للرموش التي ركّبتها مارينيل؛ احضري برموش نظيفة وخالية من المكياج."
    }
  },
  "YY Set": {
    en: {
      name: "YY Set",
      description: "Soft, fluffy lashes with a little extra fullness from YY-shaped extensions."
    },
    es: {
      name: "Juego YY",
      description: "Pestañas suaves y esponjosas con un poco más de densidad. Las extensiones en forma de Y crean un look texturizado y ligero, con más volumen que las clásicas y un acabado natural para el día a día."
    },
    tl: {
      name: "YY Lash Set",
      description: "Malambot at fluffy na pilikmata na may kaunting dagdag na kapal. Ang YY-shaped extensions ay nagbibigay ng textured at wispy na hitsura — mas makapal kaysa classic pero natural pa rin araw-araw."
    },
    pa: {
      name: "YY ਲੇਸ਼ ਸੈੱਟ",
      description: "ਥੋੜ੍ਹੀ ਵਾਧੂ ਭਰਪੂਰਤਾ ਨਾਲ ਨਰਮ, ਫੁੱਲੀ ਲੇਸ਼ਿਜ਼। YY ਆਕਾਰ ਦੀਆਂ ਐਕਸਟੈਂਸ਼ਨਾਂ ਟੈਕਸਚਰ ਵਾਲੀ, ਹਲਕੀ ਦਿੱਖ ਦਿੰਦੀਆਂ ਹਨ — ਕਲਾਸਿਕ ਨਾਲੋਂ ਵੱਧ ਵੋਲਿਊਮ, ਪਰ ਰੋਜ਼ਾਨਾ ਲਈ ਕੁਦਰਤੀ।"
    },
    ar: {
      name: "مجموعة رموش YY",
      description: "رموش ناعمة وكثيفة بلمسة امتلاء إضافية. امتدادات على شكل Y تمنح مظهراً متدرجاً وخفيفاً، بكثافة أكبر من الكلاسيك مع لمسة طبيعية لكل يوم."
    }
  },
  "Lash Removal": {
    en: {
      name: "Lash Removal",
      description: "Gentle, professional removal of lash extensions with a safe cream or gel remover."
    },
    es: {
      name: "Retiro de Pestañas",
      description: "Retiro profesional y suave de tus extensiones con un removedor en crema o gel que disuelve el adhesivo, sin jalar ni dañar tus pestañas naturales. Ideal si tu set ya creció o necesitas retirar con seguridad el trabajo de otra artista."
    },
    tl: {
      name: "Lash Removal",
      description: "Maingat at propesyonal na pagtanggal ng iyong lash extensions gamit ang ligtas na cream o gel remover na tumutunaw sa adhesive — walang hila at walang pinsala sa natural mong pilikmata. Mainam kung humaba na ang set mo o kailangang ligtas na tanggalin ang gawa ng ibang artist."
    },
    pa: {
      name: "ਲੇਸ਼ ਰਿਮੂਵਲ",
      description: "ਸੁਰੱਖਿਅਤ ਕ੍ਰੀਮ ਜਾਂ ਜੈੱਲ ਰਿਮੂਵਰ ਨਾਲ ਲੇਸ਼ ਐਕਸਟੈਂਸ਼ਨਾਂ ਨੂੰ ਨਰਮੀ ਨਾਲ ਪੇਸ਼ੇਵਰ ਤੌਰ 'ਤੇ ਹਟਾਉਣਾ, ਜੋ ਗੂੰਦ ਨੂੰ ਘੋਲ ਦਿੰਦਾ ਹੈ — ਬਿਨਾਂ ਖਿੱਚੇ ਅਤੇ ਕੁਦਰਤੀ ਲੇਸ਼ਿਜ਼ ਨੂੰ ਨੁਕਸਾਨ ਤੋਂ ਬਿਨਾਂ। ਵਧੇ ਹੋਏ ਸੈੱਟ ਜਾਂ ਕਿਸੇ ਹੋਰ ਆਰਟਿਸਟ ਦਾ ਕੰਮ ਸੁਰੱਖਿਅਤ ਹਟਾਉਣ ਲਈ ਵਧੀਆ।"
    },
    ar: {
      name: "إزالة الرموش",
      description: "إزالة احترافية ولطيفة لامتدادات الرموش بمزيل كريمي أو جل آمن يذيب المادة اللاصقة، دون شد أو إضرار برموشك الطبيعية. مثالية إذا نمت مجموعتك أو احتجتِ إلى إزالة عمل فنانة أخرى بأمان."
    }
  },
  "Lip Neutralization": {
    en: {
      name: "Lip Neutralization",
      description: "Specialized color correction for cool or dark-toned lips."
    },
    es: {
      name: "Neutralización de Labios",
      description: "Corrección de color especializada para labios de tonos oscuros o fríos."
    },
    tl: {
      name: "Lip Neutralization",
      description: "Color correction para sa maitim o malamig na tono ng labi."
    },
    pa: {
      name: "ਲਿਪ ਨਿਊਟ੍ਰਲਾਈਜ਼ੇਸ਼ਨ",
      description: "ਬੁੱਲ੍ਹਾਂ ਦੇ ਰੰਗ ਨੂੰ ਸੰਤੁਲਿਤ ਕਰਨ ਲਈ ਵਿਸ਼ੇਸ਼ ਰੰਗ ਸੁਧਾਰ।"
    },
    ar: {
      name: "حياد وتفتيح الشفاه",
      description: "تصحيح لون الشفاه الداكنة وتوحيد لونها لمظهر ناعم ووردي."
    }
  },
  "Lip Blush": {
    en: {
      name: "Lip Blush",
      description: "Semi-permanent lip tattooing that enhances natural lip color and shape."
    },
    es: {
      name: "Micropigmentación de Labios (Lip Blush)",
      description: "Tatuaje semipermanente de labios que realza el color natural y define la forma."
    },
    tl: {
      name: "Lip Blush Tattoo",
      description: "Semi-permanent lip tattoo na nagpapaganda ng kulay at hugis ng labi."
    },
    pa: {
      name: "ਲਿਪ ਬਲੱਸ਼",
      description: "ਬੁੱਲ੍ਹਾਂ ਦੇ ਕੁਦਰਤੀ ਰੰਗ ਅਤੇ ਆਕਾਰ ਨੂੰ ਵਧਾਉਣ ਲਈ ਟੈਟੂ।"
    },
    ar: {
      name: "توريد الشفاه (Lip Blush)",
      description: "تتوريد الشفاه شبه الدائم الذي يعزز اللون الطبيعي ويحدد مظهر الشفاه."
    }
  },
  "Soft Powder Brows": {
    en: {
      name: "Soft Powder Brows",
      description: "Shading technique creating a soft, misty makeup finish for your eyebrows."
    },
    es: {
      name: "Cejas Polvo Suave (Soft Powder Brows)",
      description: "Técnica de sombreado que crea un acabado suave de maquillaje difuminado en tus cejas."
    },
    tl: {
      name: "Soft Powder Brows",
      description: "Shading technique para sa soft at parang makeup na kilay."
    },
    pa: {
      name: "ਸਾਫਟ ਪਾਊਡਰ ਬ੍ਰੋਜ਼",
      description: "ਆਈਬ੍ਰੋ ਲਈ ਨਰਮ ਮੇਕਅਪ ਫਿਨਿਸ਼ ਤਕਨੀਕ।"
    },
    ar: {
      name: "حواجب البودرة الناعمة",
      description: "تقنية تظليل تمنح حواجبك مظهراً ممتلئاً ومحدداً مثل المكياج الناعم."
    }
  },
  "Hydro Facial": {
    en: {
      name: "Hydro Facial",
      description: "Deep hydrating facial treatment combining cleansing, extraction, and serum infusion."
    },
    es: {
      name: "Hydro Facial",
      description: "Tratamiento facial de hidratación profunda que combina limpieza, extracción e infusión de suero."
    },
    tl: {
      name: "Hydro Facial",
      description: "Pangmalakasang hydration treatment para sa linis at ningning ng mukha."
    },
    pa: {
      name: "Hydro Facial",
      description: "ਡੂੰਘੀ ਹਾਈਡ੍ਰੇਟਿੰਗ ਚਮੜੀ ਦੀ ਸਫਾਈ ਅਤੇ ਸੇਰਮ ਇਨਫਿਊਜ਼ਨ।"
    },
    ar: {
      name: "Hydro Facial",
      description: "علاج ترطيب عميق يجمع بين التنظيف والتقشير وضخ السيروم المغذي."
    }
  },
  "Anti-aging Facial": {
    en: {
      name: "Anti-aging Facial",
      description: "Targeted facial that boosts collagen, firms skin, and reduces fine lines."
    },
    es: {
      name: "Facial Antiedad",
      description: "Facial focalizado que estimula el colágeno, reafirma la piel y reduce líneas de expresión."
    },
    tl: {
      name: "Anti-aging Facial",
      description: "Facial treatment na pampabata at pampatigas ng balat."
    },
    pa: {
      name: "ਐਂਟੀ-ਏਜਿੰਗ ਫੇਸ਼ੀਅਲ",
      description: "ਕੋਲੇਜਨ ਵਧਾਉਣ ਅਤੇ ਝੁਰੜੀਆਂ ਘਟਾਉਣ ਲਈ ਫੇਸ਼ੀਅਲ।"
    },
    ar: {
      name: "فيشيال مقاومة علامات التقدم بالسن",
      description: "جلسة العناية المركزة بالبشرة لتحفيز الكولاجين وشد البشرة وتقليل التجاعيد."
    }
  },
  "Basic Facial": {
    en: {
      name: "Basic Facial",
      description: "Essential maintenance facial including skin analysis, cleansing, and moisture restoration."
    },
    es: {
      name: "Facial Básico",
      description: "Facial esencial de mantenimiento que incluye análisis de piel, limpieza y restauración de humedad."
    },
    tl: {
      name: "Basic Facial",
      description: "Pangunahing pag-aalaga sa mukha kasama ang paglinis at pag-moisturize."
    },
    pa: {
      name: "ਬੇਸਿਕ ਫੇਸ਼ੀਅਲ",
      description: "ਚਮੜੀ ਦੀ ਸਫਾਈ ਅਤੇ ਨਮੀ ਲਈ ਜ਼ਰੂਰੀ ਫੇਸ਼ੀਅਲ।"
    },
    ar: {
      name: "فيشيال أساسي تنظيف وتغذية",
      description: "جلسة تنظيف أساسية وشاملة لتحليل البشرة وتنظيفها وتجديد رطوبتها."
    }
  },
  "Deep Cleansing Facial": {
    en: {
      name: "Deep Cleansing Facial",
      description: "Purifying treatment focusing on steam, extractions, and pore detoxification."
    },
    es: {
      name: "Facial de Limpieza Profunda",
      description: "Tratamiento purificante enfocado en vapor, extracciones y desintoxicación de poros."
    },
    tl: {
      name: "Deep Cleansing Facial",
      description: "Malalim na paglilinis ng pores gamit ang steam at extractions."
    },
    pa: {
      name: "ਡੀਪ ਕਲੀਨਜ਼ਿੰਗ ਫੇਸ਼ੀਅਲ",
      description: "ਮਸਾਮਾਂ ਦੀ ਡੂੰਘੀ ਸਫਾਈ ਲਈ ਵਿਸ਼ੇਸ਼ ਫੇਸ਼ੀਅਲ।"
    },
    ar: {
      name: "فيشيال التنظيف العميق للبشرة",
      description: "علاج تنقية تنظيف المسام وتخليص البشرة من الشوائب والزيوت الزائدة."
    }
  }
};

/** Menu name is Hydro Facial. Older copy and the stored description sometimes say Hydra Facial or HydraFacial. */
export function displayHydroFacial(text: string): string {
  return text.replace(/HydraFacial/g, "Hydro Facial").replace(/\bhydra facial\b/gi, "Hydro Facial");
}

/**
 * Stable service ids from the live menu (/api/services), so a rename in the admin keeps its translation.
 * "Soft Volume Fill" was named "Volume Fill" until Dec 9, 2026; the current "Volume Fill" is a different
 * ($90, 6D–10D tier) service with its own id, so ids win over names.
 */
const SERVICE_TRANSLATION_IDS: Record<string, string> = {
  "6a6ec8e36bbb26a316fb204d": "Classic Set",
  "6a6ec8e36bbb26a316fb2060": "Classic Fill",
  "6a6fd62761dda32cf4b924ee": "Hybrid Set",
  "6a6fe23c61dda32cf4b924f2": "Hybrid Fill",
  "6a6fdccb61dda32cf4b924f1": "Soft Volume Set (3D-5D)",
  "6a6fe50561dda32cf4b924f6": "Soft Volume Fill",
  "6b13232988824a438def2671": "Volume Set 6D-10D",
  "6b18df6d5908ffde6e0cc827": "Volume Fill",
  "6af009f7c5079fd08e16a071": "YY Set",
  "6b1329f5f6d2bb9a5e3d3d1e": "Lash Removal",
  "6a70b05fbb6115f32bac5ad6": "Lip Neutralization",
  "6a735899191b0594eab40f2e": "Lip Blush",
  "6a6ec8e36bbb26a316fb202c": "Soft Powder Brows",
  "6a735938191b0594eab40f2f": "Hydro Facial",
  "6a78d5f781a61e538cb40eb2": "Anti-aging Facial",
  "6a6ec8e36bbb26a316fb201e": "Basic Facial",
  "6a6ec8e36bbb26a316fb206a": "Deep Cleansing Facial",
};

/** Older menu names that still mean the same service. */
const SERVICE_NAME_ALIASES: Record<string, string> = {
  "Volume Set (2D-5D)": "Soft Volume Set (3D-5D)",
  "Hydra Facial": "Hydro Facial",
  HydraFacial: "Hydro Facial",
};

/** "Soft Volume Set (3D–5D)" and "soft volume set 3d-5d" compare equal. */
export function normalizeServiceKey(value: string | undefined): string {
  return (value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

const BY_NORMALIZED_NAME: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const key of Object.keys(SERVICE_FALLBACK_TRANSLATIONS)) map.set(normalizeServiceKey(key), key);
  for (const [alias, key] of Object.entries(SERVICE_NAME_ALIASES)) map.set(normalizeServiceKey(alias), key);
  return map;
})();

type TranslatableService = {
  _id?: unknown;
  id?: unknown;
  name: string;
  description: string;
  nameTranslations?: Record<string, string>;
  descriptionTranslations?: Record<string, string>;
};

function dictionaryKeyFor(service: Pick<TranslatableService, "_id" | "id" | "name">): string | undefined {
  for (const raw of [service._id, service.id]) {
    const id = raw == null ? "" : String(raw);
    if (id && SERVICE_TRANSLATION_IDS[id]) return SERVICE_TRANSLATION_IDS[id];
  }
  return BY_NORMALIZED_NAME.get(normalizeServiceKey(service.name));
}

/**
 * A real translation for this locale (admin translation first, then the built-in dictionary),
 * or undefined when only the English menu text exists. English always uses the live menu text.
 */
export function findServiceTranslation(service: TranslatableService, locale: Locale): TranslatedService | undefined {
  if (locale === "en") return undefined;
  const dbName = service.nameTranslations?.[locale];
  if (dbName && dbName.trim().length > 0) {
    const dbDesc = service.descriptionTranslations?.[locale];
    const key = dictionaryKeyFor(service);
    const fallbackDesc = key ? SERVICE_FALLBACK_TRANSLATIONS[key]?.[locale]?.description : undefined;
    return {
      name: displayHydroFacial(dbName),
      description: displayHydroFacial(
        dbDesc && dbDesc.trim().length > 0 ? dbDesc : fallbackDesc || service.description
      ),
    };
  }
  const key = dictionaryKeyFor(service);
  const row = key ? SERVICE_FALLBACK_TRANSLATIONS[key]?.[locale] : undefined;
  if (!row) return undefined;
  return { name: displayHydroFacial(row.name), description: displayHydroFacial(row.description) };
}

export function getLocalizedService(service: TranslatableService, locale: Locale): TranslatedService {
  // English: the live menu name and description (an admin-entered English override wins).
  if (locale === "en") {
    const enName = service.nameTranslations?.en;
    const enDesc = service.descriptionTranslations?.en;
    return {
      name: displayHydroFacial(enName && enName.trim() ? enName : service.name),
      description: displayHydroFacial(enDesc && enDesc.trim() ? enDesc : service.description),
    };
  }
  // Other languages: admin translation, then the dictionary (matched by id, then normalized name),
  // then the live English text.
  return (
    findServiceTranslation(service, locale) || {
      name: displayHydroFacial(service.name),
      description: displayHydroFacial(service.description),
    }
  );
}
