// All editable salon content lives here (gallery photos: src/content/gallery.ts). Team names are still placeholders.

export const site = {
  name: "Color of Love",
  owner: "by Poli",
  tagline: "The Best Journey For Your Hair",
  description:
    "Color of Love by Poli – салон за красота: коса, нокти, лице и грим в пространство, в което времето тече по-бавно.",
  city: "София",
  district: "Кръстова вада",
  copyrightYear: 2026,
  address: "София, кв. Кръстова вада, ул. Константин Коцев",
  addressLines: ["София, кв. Кръстова вада,", "ул. Константин Коцев"],
  phone: "0893 04 38 37",
  phoneHref: "tel:+359893043837",
  hours: "Понеделник – Неделя, 08:00 – 20:00",
  hoursLines: ["Понеделник – Неделя", "08:00 – 20:00"],
  instagram: "https://www.instagram.com/coloroflove22",
  instagramHandle: "@coloroflove22",
  facebook: "https://www.facebook.com/coloroflove22",
  facebookHandle: "coloroflove22",
  /** Map pin. Centre of ул. Константин Коцев (OpenStreetMap); move it onto the building once the number is known. */
  geo: { lat: 42.6496471, lng: 23.3109153 },
};

export const nav = [
  { href: "#home", label: "Начало" },
  { href: "#about", label: "За нас" },
  { href: "#team", label: "Екип" },
  { href: "#services", label: "Услуги" },
  { href: "#gallery", label: "Галерия" },
  { href: "#contact", label: "Контакти" },
] as const;

export type MenuItem = { name: string; price: string; time?: string };
export type ServiceFaq = { q: string; a: string };
/**
 * Content for the service's own page (/uslugi/<slug>). A service gets a page and a
 * "Научи повече" link on its card only when this is filled in.
 */
export type ServiceDetails = {
  /** Web address: /uslugi/<slug>. Latin letters, words joined by "-". Do not change it once the page is live. */
  slug: string;
  /** Shown as the blue link in Google. Keep it under ~60 characters. */
  seoTitle: string;
  /** Shown under the link in Google. Keep it around 140–160 characters. */
  seoDescription: string;
  /** The page's main heading (H1). */
  heading: string;
  /** First paragraph, shown large under the heading. */
  intro: string;
  /** Further paragraphs, each with an optional subheading. */
  body: { title?: string; text: string }[];
  faq: ServiceFaq[];
  /** Optional photo of your own work, in /public/images/services. */
  image?: { src: string; alt: string; width: number; height: number };
};
export type MenuSection = {
  id: string;
  title: string;
  subtitle?: string;
  /** SVG path data, 48×48 viewBox, stroked. */
  icon: string;
  items: MenuItem[];
  note?: string;
  details?: ServiceDetails;
};
/** Full price menu (IMG_5440): one 3D card per section. Prices in €, time in minutes. */
export const services: MenuSection[] = [
  {
    id: "styling",
    title: "Стайлинг",
    icon: "M6 17a10 10 0 0 1 10 -10h14a8 8 0 0 1 0 16H16M15 23l-3 19h6l3 -19M38 11h5M38 19h5",
    items: [
      { name: "Сешоар", price: "30 €", time: "45 мин." },
      { name: "Сешоар – Extra Long Hair", price: "40 €", time: "60 мин." },
      { name: "Прическа", price: "85 €", time: "90 мин." },
    ],
  },
  {
    id: "haircut",
    title: "Подстригване",
    icon: "M9 36a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M29 36a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M17 32 37 6M31 32 11 6",
    items: [
      { name: "Дамско подстригване + сешоар", price: "60 €", time: "90 мин." },
      { name: "Мъжко подстригване", price: "25 €", time: "45 мин." },
      { name: "Детско подстригване (до 5 г.)", price: "20 €", time: "45 мин." },
      { name: "Детско подстригване (над 5 г.)", price: "35 €", time: "45 мин." },
      { name: "Оформяне на брада", price: "10 €", time: "10 мин." },
      { name: "Бретон", price: "10 €", time: "10 мин." },
    ],
  },
  {
    id: "braids",
    title: "Плитки",
    icon: "M24 6 6 15l18 9 18 -9zM6 24l18 9 18 -9M6 33l18 9 18 -9",
    items: [
      { name: "Единична плитка", price: "15 €", time: "20 мин." },
      { name: "Плитки – цяла глава", price: "80 €", time: "90 мин." },
      { name: "Измиване", price: "10 €", time: "10 мин." },
      { name: "Добавка аксесоар", price: "2 €" },
      { name: "Добавка канекалон", price: "25 €" },
    ],
  },
  {
    id: "color",
    title: "Колористика",
    icon: "M30 6l12 12 -16 16 -12 -12zM14 22l-6 6c-4 4 -2 13 -2 13s9 2 13 -2l6 -6",
    items: [
      { name: "Боядисване на корен", price: "60 €", time: "75 мин." },
      { name: "Боядисване на корен и дължини", price: "85 €", time: "105 мин." },
      { name: "Боядисване – Extra Long Hair", price: "115 €", time: "150 мин." },
      { name: "Сенкиране на корен", price: "40 €", time: "40 мин." },
      { name: "Мъжко боядисване", price: "35 €", time: "15 мин." },
      { name: "Боядисване на вежди", price: "10 €", time: "15 мин." },
      { name: "Тониране", price: "60 €", time: "30 мин." },
      { name: "Speed Glaze (Wella Shinefinity) + сешоар", price: "90 €", time: "75 мин." },
    ],
    // DRAFT text – to be checked and corrected by Poli before going live.
    details: {
      slug: "boyadisvane-na-kosa",
      seoTitle: "Боядисване на коса в София, Кръстова вада | Color of Love",
      seoDescription:
        "Боядисване на корен и дължини, тониране и Speed Glaze с Wella Shinefinity в Color of Love by Poli, кв. Кръстова вада. Вижте цените и запазете час онлайн.",
      heading: "Боядисване на коса",
      intro:
        "Цветът е най-бързият начин да промените усещането за себе си. В Color of Love боядисваме корен и дължини, освежаваме цвета с тониране и добавяме блясък със Speed Glaze – винаги след разговор за това какво искате и какво ще подхожда на косата ви.",
      body: [
        {
          title: "Корен или цялата дължина?",
          text: "Ако цветът по дължините е запазен и е израснал само коренът, боядисваме само него – по-бързо, по-щадящо и по-изгодно. Когато дължините са избледнели или искате нов нюанс, боядисваме корена и дължините заедно. За много дълга коса има отделна услуга Extra Long Hair, защото изисква повече продукт и време.",
        },
        {
          title: "Тониране и Speed Glaze",
          text: "Тонирането освежава нюанса, неутрализира нежелани топли или жълти отблясъци и връща дълбочината на цвета между две боядисвания. Speed Glaze с Wella Shinefinity е гланцираща грижа без амоняк, която подчертава цвета и придава видим блясък.",
        },
        {
          title: "Сенкиране и бели коси",
          text: "Сенкирането на корен прикрива белите косми меко, без рязка граница при израстване. Предлагаме също мъжко боядисване и боядисване на вежди.",
        },
      ],
      faq: [
        {
          q: "Колко време отнема боядисването?",
          a: "Боядисване на корен е около 75 минути, на корен и дължини – около 105 минути, а при много дълга коса – около 150 минути.",
        },
        {
          q: "Колко често трябва да боядисвам корена?",
          a: "Обикновено на 4 до 8 седмици, в зависимост от това колко бързо расте косата и колко контрастен е цветът спрямо естествения ви.",
        },
        {
          q: "Мога ли да сменя цвета си драстично с едно посещение?",
          a: "Зависи от сегашния цвят на косата. Голяма промяна, особено към по-светъл цвят или от тъмна боя, понякога изисква изсветляване или корекция на цвят и се планира след консултация.",
        },
        {
          q: "Нужна ли е консултация преди боядисване?",
          a: "За поддържащо боядисване не е задължителна. Ако искате нов цвят или не сте сигурни какво ще ви отива, препоръчваме индивидуална цветова консултация.",
        },
      ],
    },
  },
  {
    id: "lightening",
    title: "Техники на изсветляване",
    icon: "M24 6l3 10 10 3 -10 3 -3 10 -3 -10 -10 -3 10 -3zM38 30l1.5 4.5L44 36l-4.5 1.5L38 42l-1.5 -4.5L32 36l4.5 -1.5z",
    items: [
      { name: "Brazilian Balayage", price: "250 €", time: "300 мин." },
      { name: "Illuminage", price: "160 €", time: "150 мин." },
      { name: "Freehand Balayage", price: "100 €", time: "150 мин." },
      { name: "AirTouch", price: "250 €", time: "300 мин." },
      { name: "Face Framing", price: "100 €", time: "120 мин." },
      { name: "Highlights – до 12 фолиа*", price: "60 €", time: "150 мин." },
      { name: "Mild Lightening – деликатно изсветляване и почистване на оттенък", price: "70 €", time: "90 мин." },
    ],
    note: "* При повече от 12 фолиа цената се увеличава с 60 € за всеки следващи започнати 12 фолиа.",
    // DRAFT text – to be checked and corrected by Poli before going live.
    details: {
      slug: "balayage-i-izsvetlyavane",
      seoTitle: "Балеаж и изсветляване на коса в София | Color of Love",
      seoDescription:
        "Brazilian Balayage, AirTouch, Freehand Balayage, Illuminage, Face Framing и кичури в Color of Love by Poli, кв. Кръстова вада, София. Консултация преди всяка техника.",
      heading: "Балеаж и техники на изсветляване",
      intro:
        "Естествено слънчево изсветляване, мек преход от корена към връхчетата или светли кичури около лицето – всяка техника на изсветляване започва с консултация, защото резултатът зависи от сегашния цвят и състоянието на косата ви.",
      body: [
        {
          title: "Кой балеаж да избера?",
          text: "Freehand Balayage се нанася на ръка, без фолио, за мек и естествен ефект. Brazilian Balayage и AirTouch дават по-изразено и равномерно изсветляване с плавен преход и изискват повече време. Illuminage добавя фини светли отблясъци, които озаряват цвета, а Face Framing изсветлява само кичурите около лицето.",
        },
        {
          title: "Кичури и деликатно изсветляване",
          text: "Класическите кичури (Highlights) се правят с фолио – цената е до 12 фолиа, а при повече се добавя по 60 € за всеки следващи започнати 12 фолиа. Mild Lightening е деликатно изсветляване, което едновременно почиства натрупан нюанс.",
        },
        {
          title: "Грижа за косата по време на изсветляване",
          text: "При обезцветяване работим с WellaPlex – система, която защитава връзките в косата по време на процеса. Като допълнение можете да изберете и терапия за руса коса.",
        },
      ],
      faq: [
        {
          q: "Колко време отнема балеажът?",
          a: "Freehand Balayage е около 150 минути, а Brazilian Balayage и AirTouch – около 300 минути. Точното време зависи от дължината и гъстотата на косата.",
        },
        {
          q: "Защо е нужна консултация и депозит?",
          a: "Цената на изсветляването зависи от количеството продукт и времето за работа, затова я определяме след консултация. Часът се потвърждава с депозит от 100 €, който се възстановява при отказ поне 3 дни предварително.",
        },
        {
          q: "Каква е разликата между балеаж и кичури?",
          a: "Кичурите се правят с фолио и дават по-равномерно изсветляване от корена. Балеажът създава мек преход – по-тъмно в корена и по-светло към връхчетата – и израства по-незабележимо.",
        },
        {
          q: "Колко често трябва да подновявам балеажа?",
          a: "Тъй като преходът от корена е мек, балеажът израства естествено. Много клиенти го подновяват на няколко месеца, а между посещенията освежават нюанса с тониране.",
        },
      ],
    },
  },
  {
    id: "bleaching",
    title: "Обезцветяване",
    subtitle: "с WellaPlex система",
    icon: "M19 6h10M21 6v12L10 38a3 3 0 0 0 3 4h22a3 3 0 0 0 3 -4L27 18V6M15 30h18",
    items: [
      { name: "Обезцветяване на корен", price: "70 €", time: "120 мин." },
      { name: "Завършваща стъпка WellaPlex №2 – 1 доза", price: "25 €" },
    ],
  },
  {
    id: "color-correction",
    title: "Корекция на цвят",
    subtitle: "Color Correction",
    icon: "M38 18A15 15 0 0 0 10 20M10 30a15 15 0 0 0 28 -2M38 10v8h-8M10 38v-8h8",
    items: [
      { name: "Цена и време", price: "След консултация" },
    ],
    note: "Сложни цветови промени, премахване на натрупани пигменти и изравняване на цвета.",
  },
  {
    id: "consultation",
    title: "Консултация",
    icon: "M8 10h32v22H20l-8 7v-7H8zM17 21h.01M24 21h.01M31 21h.01",
    items: [
      { name: "Индивидуална цветова консултация", price: "20 €", time: "30 мин." },
      { name: "Консултация + измиване и сешоар", price: "45 €", time: "60 мин." },
    ],
  },
  {
    id: "therapies",
    title: "Терапии за коса",
    subtitle: "Професионални терапии за коса и скалп",
    icon: "M24 5C24 5 11 20 11 29a13 13 0 0 0 26 0C37 20 24 5 24 5zM18 30a6 6 0 0 0 6 6",
    items: [
      { name: "Essential Therapy", price: "20 €", time: "10 мин." },
      { name: "Scalp Detox", price: "20 €", time: "15 мин." },
      { name: "Intense Therapy", price: "35 €", time: "15 мин." },
      { name: "Liquid Hair Blonde Care", price: "35 €", time: "15 мин." },
      { name: "Scalp Reborn", price: "45 €", time: "30 мин." },
      { name: "Wella Ultimate Therapy", price: "20 €", time: "10 мин." },
      { name: "Smooth Filler Treatment", price: "200 €", time: "150 мин." },
      { name: "Wellaplex Therapy", price: "60 €", time: "15 мин." },
      { name: "Масаж Блаженство – Scalp Massage", price: "15 €", time: "15 мин." },
    ],
  },
  {
    id: "extra-care",
    title: "Допълнителна грижа",
    icon: "M6 24a18 18 0 1 0 36 0a18 18 0 1 0 -36 0M24 16v16M16 24h16",
    items: [
      { name: "Допълнителна грижа – Liquid Care", price: "10 €" },
      { name: "Lipid Booster+", price: "15 €" },
      { name: "Amnyna Infusion – персонализирана грижа", price: "15 €" },
    ],
  },
  {
    id: "perm",
    title: "Перманентно къдрене",
    icon: "M6 16c6 -6 12 6 18 0s12 6 18 0M6 26c6 -6 12 6 18 0s12 6 18 0M6 36c6 -6 12 6 18 0s12 6 18 0",
    items: [
      { name: "Цялостно къдрене", price: "95 €", time: "180 мин." },
      { name: "Частично къдрене", price: "55 €", time: "120 мин." },
    ],
  },
];

export const bookingPolicy = {
  title: "Записване и депозит.",
  text: "Корекция на цвят и всички техники на изсветляване се извършват след индивидуална консултация; цената се определя според количеството продукт и времето за работа. Записването се потвърждава след консултация и депозит от 100 €. При отказ най-малко 3 дни преди часа депозитът се възстановява; при по-късен отказ – не се възстановява.",
};

/**
 * Add `photo: "/images/team/name.jpg"` once portraits exist. `id` is ours; when FitSys is
 * connected it maps to that person's FitSys `instructor_id`.
 */
export const team: { id: string; name: string; role: string; photo?: string }[] = [
  { id: "poli", name: "Поли Петкова", role: "Фризьор · колорист" },
  { id: "zhulieta", name: "Жулиета Богданова", role: "Маникюрист" },
  { id: "snezhana", name: "Снежана Фьодорова", role: "Козметик" },
  { id: "georgi", name: "Георги Пенков", role: "Гримьор" },
];
