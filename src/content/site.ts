// All editable salon content lives here. Replace the [ПЛЕЙСХОЛДЪРИ] before launch.

export const site = {
  name: "Color of Love",
  owner: "by Poli",
  tagline: "The Best Journey For Your Hair",
  description:
    "Color of Love by Poli – салон за красота: коса, нокти, лице и грим в пространство, в което времето тече по-бавно.",
  city: "[ГРАД]",
  since: "[ГОДИНА]",
  copyrightYear: 2026,
  address: "[АДРЕС]",
  phone: "[ТЕЛЕФОН]",
  phoneHref: "tel:+359000000000",
  email: "[ИМЕЙЛ]",
  hours: "[ДНИ И ЧАСОВЕ]",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
};

export const nav = [
  { href: "#home", label: "Начало" },
  { href: "#about", label: "За нас" },
  { href: "#team", label: "Екип" },
  { href: "#services", label: "Услуги" },
  { href: "#gallery", label: "Галерия" },
  { href: "#contact", label: "Контакти" },
] as const;

export type ServiceCategory = {
  id: string;
  name: string;
  tone: "light" | "muted" | "sand" | "dark";
  items: { name: string; price: string }[];
};

export const services: ServiceCategory[] = [
  {
    id: "hair",
    name: "Коса",
    tone: "light",
    items: [
      { name: "Дамско подстригване", price: "[ЦЕНА]" },
      { name: "Балеаж / Airtouch", price: "[ЦЕНА]" },
      { name: "Боядисване", price: "[ЦЕНА]" },
      { name: "Терапия за коса", price: "[ЦЕНА]" },
    ],
  },
  {
    id: "nails",
    name: "Нокти",
    tone: "muted",
    items: [
      { name: "Класически маникюр", price: "[ЦЕНА]" },
      { name: "Гел лак", price: "[ЦЕНА]" },
      { name: "Педикюр", price: "[ЦЕНА]" },
      { name: "Нокътна декорация", price: "[ЦЕНА]" },
    ],
  },
  {
    id: "face",
    name: "Лице",
    tone: "sand",
    items: [
      { name: "Почистване на лице", price: "[ЦЕНА]" },
      { name: "Хидратираща терапия", price: "[ЦЕНА]" },
      { name: "Ламиниране на вежди", price: "[ЦЕНА]" },
      { name: "Удължаване на мигли", price: "[ЦЕНА]" },
    ],
  },
  {
    id: "makeup",
    name: "Грим",
    tone: "dark",
    items: [
      { name: "Дневен грим", price: "[ЦЕНА]" },
      { name: "Вечерен грим", price: "[ЦЕНА]" },
      { name: "Булчински грим", price: "[ЦЕНА]" },
      { name: "Урок по грим", price: "[ЦЕНА]" },
    ],
  },
];

/** Add `photo: "/images/team/name.jpg"` once portraits exist. */
export const team: { name: string; role: string; photo?: string }[] = [
  { name: "[Име 1]", role: "Фризьор · колорист" },
  { name: "[Име 2]", role: "Маникюрист" },
  { name: "[Име 3]", role: "Козметик" },
  { name: "[Име 4]", role: "Гримьор" },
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
