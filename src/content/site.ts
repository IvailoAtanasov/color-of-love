// All editable salon content lives here. Team names and gallery photos are still placeholders.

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
export type MenuSection = {
  id: string;
  title: string;
  subtitle?: string;
  /** SVG path data, 48×48 viewBox, stroked. */
  icon: string;
  items: MenuItem[];
  note?: string;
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

/** Add `photo: "/images/team/name.jpg"` once portraits exist. */
export const team: { name: string; role: string; photo?: string }[] = [
  { name: "Поли Петкова", role: "Фризьор · колорист" },
  { name: "Жулиета Богданова", role: "Маникюрист" },
  { name: "Снежана Фьодорова", role: "Козметик" },
  { name: "Георги Пенков", role: "Гримьор" },
];

/** Add `src` once real work photos exist (put them in /public/images/gallery). */
export const gallery: { src?: string; alt: string; shape: "arch" | "square" | "circle" | "tall" | "archDown" }[] = [
  { alt: "Балеаж", shape: "arch" },
  { alt: "Маникюр", shape: "square" },
  { alt: "Прическа", shape: "circle" },
  { alt: "Грим", shape: "tall" },
  { alt: "Терапия за лице", shape: "square" },
  { alt: "Боядисване", shape: "archDown" },
];
