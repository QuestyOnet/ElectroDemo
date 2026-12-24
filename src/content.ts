export const brand = "DEMO",
  model = "U2 Pro";
export const modelColors: Record<string, { id: string; name: string; swatch: string }> = {
  [model]: { id: "orange", name: "Оранжевый", swatch: "#ff812e" },
  "U2 Pro Ocean": { id: "blue", name: "Голубой", swatch: "#16baff" },
  "U2 Pro Forest": { id: "green", name: "Зелёный", swatch: "#4bce47" },
};
export const models = Object.keys(modelColors);
export const specs = [
  "60 В · 45 А·ч",
  "до 95-100 км",
  "до 65 км/ч",
  "7-8 часов",
  "60-65 кг",
];
export const rental = {
  daily: 600,
  deposit: 5000,
};
export const downPayment = 10000;
export const plans = [
  { name: "Быстрый", weeks: 20, pay: 6000 },
  { name: "Оптимальный", weeks: 25, pay: 5000 },
  { name: "Комфортный", weeks: 33, pay: 4000 },
];
export const links = ["bikes", "rates", "office", "about"];
export const photos = ["hero.webp", "detail.webp"].map(
  (name) => import.meta.env.BASE_URL + name,
);
export const content = {
  nav: ["Велосипеды", "Тарифы", "Офис и контакты", "О бренде"],
  menu: "Меню",
  city: "Москва",
  address: "Красная площадь, 1",
  pickupCoordinates: "55.755277,37.617680",
  book: "Выбрать тариф",
  explore: "Изучить модель",
  tag: "Аренда электровелосипедов",
  headline: ["Хватит", "кормить", "заправки"],
  intro: "Аренда для работы в доставке",
  down: "Листайте вниз",
  prev: "Предыдущий кадр",
  next: "Следующий кадр",
  alt: [
    "Визуализация Wenbox U2 Pro на ночном бульваре",
    "Задняя подвеска крупным планом",
  ],
  photo: "Вид спереди в три четверти",
  spec: [
    "Аккумулятор",
    "Запас хода",
    "Максимальная скорость",
    "Время зарядки",
    "Вес",
  ],
  description:
    "Низкая рама облегчает посадку при частых остановках на смене, а длинное сиденье позволяет менять положение в пути",
  why: "Почему DEMO",
  benefits: [
    [
      "Комфорт на смене",
      "На длинном сиденье можно сдвинуться ближе к рулю или дальше от него",
    ],
    ["Подвеска", "Передняя и задняя подвеска смягчают неровности дороги"],
    [
      "Широкие колёса",
      "Широкие шины помогают проезжать стыки плитки и мелкие неровности асфальта",
    ],
    ["Дата получения", "Выберите удобный день для получения велосипеда"],
  ],
  demo: "Деморежим · Данные останутся в браузере, бронь не создаётся",
  fields: [
    "Имя и фамилия",
    "Телефон",
    "Электронная почта",
    "Комментарий",
  ],
  errors: [
    "Укажите имя и фамилию",
    "Введите 11 цифр для номера с +7 или 8 либо от 10 до 15 цифр для международного номера",
    "Проверьте адрес почты",
  ],
  submit: "Проверить заявку",
  busy: "Проверяем…",
  done: "Проверка пройдена",
  edit: "Изменить заявку",
  top: "Наверх",
};
export type Copy = typeof content;
